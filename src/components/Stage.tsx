import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import { useColorScheme } from "@mui/material/styles";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useT } from "../i18n";
import { MAX_ZOOM, MIN_ZOOM } from "../lib/actions";
import { areaCenter, clamp, coverScale, fillTransform, rotateAt, zoomAt } from "../lib/geometry";
import { combo, IS_MAC, MOD } from "../lib/keys";
import { clipRect, drawPicture, drawScene } from "../lib/render";
import { sceneFor } from "../lib/scene";
import { commit, loadSample, selectActive, selectTemplate, setTransform, useStore, type Item } from "../lib/store";
import type { Point, Transform } from "../lib/types";
import { DISPLAY, GUIDE_RGB, GUIDE_RGB_DARK, MONO } from "../theme";
import { EyebrowPill } from "./Tray";

/** Template units of pasteboard around the badge, so parts of the photo outside it stay visible and grabbable. */
const PAD = 64;

type Gesture = { start: Transform; pointers: Map<number, Point>; origin: Map<number, Point> };

export function Stage({ onEmptyClick }: { onEmptyClick: () => void }) {
  const t = useT();
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [cssSize, setCssSize] = useState(560);
  const [interacting, setInteracting] = useState(false);
  const [snapped, setSnapped] = useState({ x: false, y: false });

  const active = useStore(selectActive);
  const tpl = useStore(selectTemplate);
  const assets = useStore((s) => s.assets);
  const text = useStore((s) => s.text);
  const background = useStore((s) => s.background);
  const ghost = useStore((s) => s.ghost);
  const guides = useStore((s) => s.guides);
  const pictureVersion = useStore((s) => s.pictureVersion);
  const { mode, systemMode } = useColorScheme();
  const dark = (mode === "system" ? systemMode : mode) !== "light";
  const size = assets?.canvas ?? 800;
  const view = size + PAD * 2;

  // ---- sizing ------------------------------------------------------------------
  useLayoutEffect(() => {
    const el = wrap.current!;
    const ro = new ResizeObserver(([e]) => setCssSize(Math.max(160, Math.floor(Math.min(e.contentRect.width, e.contentRect.height)))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ---- drawing -------------------------------------------------------------------
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const c = canvas.current;
      const scene = sceneFor(useStore.getState(), active);
      if (!c || !scene) return;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      const px = Math.round(cssSize * dpr);
      if (c.width !== px) c.width = px;
      if (c.height !== px) c.height = px;
      const ctx = c.getContext("2d")!;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, px, px);
      const k = px / (scene.size + PAD * 2);
      ctx.setTransform(k, 0, 0, k, PAD * k, PAD * k);
      const { picture, transform: tr, template } = scene;
      const S = scene.size;
      const unit = 1 / k;
      const ink = dark ? "238,240,227" : "15,15,15";
      const acc = dark ? GUIDE_RGB_DARK : GUIDE_RGB;

      if (picture && tr && ghost) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(-PAD, -PAD, S + PAD * 2, S + PAD * 2);
        ctx.rect(0, 0, S, S);
        ctx.clip("evenodd");
        ctx.globalAlpha = 0.3;
        drawPicture(ctx, picture, tr, k);
        ctx.restore();
      }

      ctx.save();
      clipRect(ctx, { x: 0, y: 0, w: S, h: S });
      drawScene(ctx, scene, k);
      ctx.restore();

      if (picture && tr && ghost && interacting) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, S, S);
        const a = template.imageArea;
        ctx.rect(a.x, a.y, a.w, a.h);
        ctx.clip("evenodd");
        ctx.globalAlpha = 0.28;
        drawPicture(ctx, picture, tr, k);
        ctx.restore();
      }

      ctx.lineWidth = unit;
      ctx.strokeStyle = `rgba(${ink},0.3)`;
      ctx.strokeRect(0, 0, S, S);

      if (guides) {
        const a = template.imageArea;
        const c0 = areaCenter(a);
        ctx.save();
        ctx.setLineDash([6 * unit, 6 * unit]);
        ctx.strokeStyle = `rgba(${ink},0.35)`;
        ctx.strokeRect(a.x + unit / 2, a.y + unit / 2, a.w - unit, a.h - unit);
        ctx.setLineDash([]);
        ctx.strokeStyle = snapped.x ? `rgba(${acc},1)` : `rgba(${ink},0.16)`;
        ctx.beginPath();
        ctx.moveTo(c0.x, a.y);
        ctx.lineTo(c0.x, a.y + a.h);
        ctx.stroke();
        ctx.strokeStyle = snapped.y ? `rgba(${acc},1)` : `rgba(${ink},0.16)`;
        ctx.beginPath();
        ctx.moveTo(a.x, c0.y);
        ctx.lineTo(a.x + a.w, c0.y);
        ctx.stroke();
        ctx.strokeStyle = `rgba(${ink},0.16)`;
        ctx.setLineDash([3 * unit, 5 * unit]);
        ctx.beginPath();
        ctx.moveTo(40, scene.text.centerY);
        ctx.lineTo(S - 40, scene.text.centerY);
        ctx.stroke();
        ctx.restore();
      }

      if (picture && tr && interacting) {
        ctx.save();
        ctx.translate(tr.cx, tr.cy);
        ctx.rotate((tr.rotation * Math.PI) / 180);
        ctx.strokeStyle = interacting ? `rgba(${acc},0.95)` : `rgba(${acc},0.4)`;
        ctx.lineWidth = unit * 1.5;
        const w = picture.width * tr.scale;
        const h = picture.height * tr.scale;
        ctx.strokeRect(-w / 2, -h / 2, w, h);
        ctx.restore();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [active, tpl, assets, text, background, ghost, guides, pictureVersion, interacting, snapped, cssSize, dark]);

  // ---- interaction (reads live state from the store to avoid stale closures) -----
  const gesture = useRef<Gesture | null>(null);
  const wheelTimer = useRef(0);

  const toTemplate = (e: { clientX: number; clientY: number }): Point => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * view - PAD, y: ((e.clientY - r.top) / r.height) * view - PAD };
  };
  const live = () => {
    const s = useStore.getState();
    const item = selectActive(s);
    const template = selectTemplate(s);
    return item && template && item.status === "ready" ? { s, item, template } : null;
  };
  const clampZoom = (item: Item, area: { x: number; y: number; w: number; h: number }, tr: Transform, anchor: Point, factor: number) => {
    const base = coverScale(item, area, 0);
    const f = clamp(tr.scale * factor, base * MIN_ZOOM, base * MAX_ZOOM) / tr.scale;
    return zoomAt(tr, anchor, f);
  };

  const snapTransform = (tr: Transform, item: Item, area: { x: number; y: number; w: number; h: number }, threshold: number): Transform => {
    const c = areaCenter(area);
    const right = Math.abs(((tr.rotation % 90) + 90) % 90) < 0.01;
    const quarter = Math.abs((((tr.rotation % 180) + 180) % 180) - 90) < 0.01;
    const hx = ((quarter ? item.height : item.width) * tr.scale) / 2;
    const hy = ((quarter ? item.width : item.height) * tr.scale) / 2;
    const xs = [c.x, ...(right ? [area.x + hx, area.x + area.w - hx] : [])];
    const ys = [c.y, ...(right ? [area.y + hy, area.y + area.h - hy] : [])];
    const pick = (v: number, cands: number[]) => {
      let best: number | null = null;
      for (const cand of cands) if (Math.abs(v - cand) <= threshold && (best === null || Math.abs(v - cand) < Math.abs(v - best))) best = cand;
      return best;
    };
    const sx = pick(tr.cx, xs);
    const sy = pick(tr.cy, ys);
    setSnapped((prev) => (prev.x === (sx === c.x) && prev.y === (sy === c.y) ? prev : { x: sx === c.x, y: sy === c.y }));
    return { ...tr, cx: sx ?? tr.cx, cy: sy ?? tr.cy };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const l = live();
    if (!l || (e.button !== 0 && e.pointerType === "mouse")) return;
    canvas.current!.setPointerCapture(e.pointerId);
    const g = (gesture.current ??= { start: { ...l.item.transform }, pointers: new Map(), origin: new Map() });
    g.pointers.set(e.pointerId, toTemplate(e));
    g.start = { ...l.item.transform };
    g.origin = new Map(g.pointers);
    setInteracting(true);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    const l = live();
    if (!g || !l || !g.pointers.has(e.pointerId)) return;
    g.pointers.set(e.pointerId, toTemplate(e));
    const ids = [...g.pointers.keys()];
    if (ids.length === 1) {
      const p = g.pointers.get(ids[0])!;
      const o = g.origin.get(ids[0])!;
      let tr: Transform = { ...g.start, cx: g.start.cx + (p.x - o.x), cy: g.start.cy + (p.y - o.y) };
      if (l.s.snap && !e.altKey) tr = snapTransform(tr, l.item, l.template.imageArea, (8 / cssSize) * view);
      else setSnapped({ x: false, y: false });
      setTransform(l.item.id, tr);
    } else {
      const [a, b] = ids;
      const p1 = g.pointers.get(a)!, p2 = g.pointers.get(b)!, o1 = g.origin.get(a)!, o2 = g.origin.get(b)!;
      const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      const mid0 = { x: (o1.x + o2.x) / 2, y: (o1.y + o2.y) / 2 };
      const d = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const d0 = Math.max(1, Math.hypot(o2.x - o1.x, o2.y - o1.y));
      const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x) - Math.atan2(o2.y - o1.y, o2.x - o1.x);
      let tr: Transform = { ...g.start, cx: g.start.cx + (mid.x - mid0.x), cy: g.start.cy + (mid.y - mid0.y) };
      tr = clampZoom(l.item, l.template.imageArea, tr, mid, d / d0);
      tr = rotateAt(tr, mid, (ang * 180) / Math.PI);
      setTransform(l.item.id, tr);
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g) return;
    g.pointers.delete(e.pointerId);
    const item = selectActive(useStore.getState());
    if (g.pointers.size === 0) {
      gesture.current = null;
      setInteracting(false);
      setSnapped({ x: false, y: false });
      if (item) commit(item.id);
    } else if (item) {
      g.start = { ...item.transform };
      g.origin = new Map(g.pointers);
    }
  };

  // Non-passive wheel listener so the page does not scroll while zooming.
  useEffect(() => {
    const el = canvas.current!;
    const onWheel = (e: WheelEvent) => {
      const l = live();
      if (!l) return;
      e.preventDefault();
      const p = toTemplate(e);
      const lines = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      if (e.altKey) setTransform(l.item.id, rotateAt(l.item.transform, p, (e.deltaY || e.deltaX) * lines * 0.15));
      else setTransform(l.item.id, clampZoom(l.item, l.template.imageArea, l.item.transform, p, Math.exp(-e.deltaY * lines * (e.ctrlKey ? 0.01 : 0.0015))));
      setInteracting(true);
      clearTimeout(wheelTimer.current);
      wheelTimer.current = window.setTimeout(() => {
        setInteracting(false);
        commit(l.item.id);
      }, 350);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  const onDoubleClick = () => {
    const l = live();
    if (!l) return;
    setTransform(l.item.id, fillTransform(l.item, l.template.imageArea, l.item.transform));
    commit(l.item.id);
  };

  const area = tpl?.imageArea ?? { x: 0, y: 0, w: 800, h: 460 };
  const pct = (n: number) => `${(n / view) * 100}%`;
  const ready = active?.status === "ready";

  return (
    <Box ref={wrap} sx={{ flex: 1, minHeight: 0, display: "grid", placeItems: "center", p: { xs: 1, md: 2 } }}>
      <Box sx={{ position: "relative", width: cssSize, height: cssSize }}>
        <canvas
          ref={canvas}
          className={`stage-canvas${interacting ? " grabbing" : ready ? " grab" : ""}`}
          style={{ width: cssSize, height: cssSize }}
          role="img"
          aria-label={t("stage.aria", { alt: IS_MAC ? "Option" : "Alt" })}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={onDoubleClick}
        />
        {!active && (
          // Ingress.com tactical hero dropzone inside the badge aperture
          <Box
            data-layer="overlay"
            onClick={onEmptyClick}
            sx={{
              position: "absolute",
              left: pct(area.x + PAD),
              top: pct(area.y + PAD),
              width: pct(area.w),
              height: pct(area.h),
              containerType: "size",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1.25,
              p: 2,
              overflow: "hidden",
              textAlign: "center",
              cursor: "pointer",
              borderRadius: "4px",
              border: "1px dashed var(--ing-border-strong)",
              bgcolor: "var(--ing-panel)",
              transition: "border-color .18s ease, background-color .18s ease",
              "&:hover": { borderColor: "var(--ing-res)" },
              "@container (max-height: 250px)": { "& .opt-tall": { display: "none" } },
              "@container (max-height: 150px)": { "& .opt-mid": { display: "none" } },
              "@container (max-width: 320px)": { "& .opt-wide": { display: "none" } },
            }}
          >
            <EyebrowPill className="opt-tall">{t("stage.startHere")}</EyebrowPill>
            <Typography
              variant="h3"
              sx={{
                fontFamily: DISPLAY,
                fontSize: "clamp(18px, 6.2cqw, 30px)",
                fontWeight: 700,
                lineHeight: 1.15,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: "var(--ing-ink)",
              }}
            >
              {t("stage.dropPhoto")}
            </Typography>
            <Typography className="opt-mid" sx={{ fontFamily: MONO, color: "var(--ing-ink-75)", fontSize: 12.5 }}>
              {t("stage.orPaste", { key: combo(MOD, "V") })}
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridAutoFlow: "column",
                gridAutoColumns: "1fr",
                gap: 1,
                mt: 0.5,
                "& .MuiButton-root": { whiteSpace: "nowrap" },
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <Button className="opt-wide" variant="contained" size="small" onClick={onEmptyClick}>
                {t("stage.choose")}
              </Button>
              <Button variant="outlined" size="small" onClick={() => void loadSample()}>
                {t("stage.trySample")}
              </Button>
            </Box>
            <Typography
              className="opt-tall"
              sx={{ fontFamily: MONO, fontSize: 10.5, color: "var(--ing-ink-55)", px: 1.5, letterSpacing: "0.04em" }}
            >
              JPEG · PNG · WEBP · AVIF · GIF · TIFF · BMP · SVG · PSD
            </Typography>
          </Box>
        )}
        {active?.status === "loading" && (
          <Box
            sx={{
              position: "absolute",
              left: "50%",
              top: "30%",
              transform: "translate(-50%,-50%)",
              display: "flex",
              gap: 1.25,
              alignItems: "center",
              px: 1.75,
              py: 0.875,
              borderRadius: "4px",
              bgcolor: "var(--ing-ink)",
              color: "var(--ing-on-ink)",
              border: "1px solid var(--ing-border-solid)",
              fontFamily: MONO,
              fontSize: 12,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            <CircularProgress size={13} color="inherit" /> {t("images.decoding")}
          </Box>
        )}
      </Box>
    </Box>
  );
}
