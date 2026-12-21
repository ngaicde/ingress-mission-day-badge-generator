import CheckRounded from "@mui/icons-material/CheckRounded";
import DownloadRounded from "@mui/icons-material/DownloadRounded";
import ExpandMoreRounded from "@mui/icons-material/ExpandMoreRounded";
import FolderZipOutlined from "@mui/icons-material/FolderZipOutlined";
import RestartAltRounded from "@mui/icons-material/RestartAltRounded";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { keyframes } from "@mui/material/styles";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useT } from "../i18n";
import { actions, MAX_ZOOM, MIN_ZOOM } from "../lib/actions";
import { exportActive, exportZip, readyItems, readySelected } from "../lib/exporting";
import { areaCenter, coverScale, normalizeAngle } from "../lib/geometry";
import { fileNameFor, fitTextSize, itemChecks, textChecks } from "../lib/scene";
import { commit, resetText, selectActive, selectTemplate, setText, setTransform, TEXT_DEFAULTS, useStore } from "../lib/store";
import { DISPLAY, MONO, TOUCH } from "../theme";
import { BadgeCanvas } from "./BadgeCanvas";
import { Checks } from "./Checks";
import { LabeledSlider } from "./LabeledSlider";
import { labelSx } from "./Rule";
import { SegmentedControl } from "./SegmentedControl";
import { EyebrowPill, InsetCard, TokenChip } from "./Tray";

export type InspectorTab = "photo" | "text" | "export";

function Group({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <InsetCard sx={{ p: 1.75 }}>
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1.5,
          pb: 1,
          borderBottom: "1px solid var(--ing-border)",
          minHeight: 28,
        }}
      >
        <Typography
          sx={{
            fontFamily: DISPLAY,
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--ing-ink)",
          }}
        >
          {title}
        </Typography>
        {action}
      </Stack>
      <Stack spacing={1.75}>{children}</Stack>
    </InsetCard>
  );
}

function ColorPicker({ label, value, colors, onChange }: { label: string; value: string; colors: string[]; onChange: (v: string) => void }) {
  const t = useT();
  return (
    <Box>
      <Typography sx={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 500, color: "var(--ing-ink-75)", mb: 1 }}>{label}</Typography>
      <Stack direction="row" useFlexGap sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.875, "& > button, & > label": { flex: "none" } }}>
        {colors.map((c) => {
          const active = value.toLowerCase() === c;
          return (
            <Box
              key={c}
              component="button"
              type="button"
              aria-label={c}
              title={c}
              onClick={() => onChange(c)}
              sx={{
                width: 28,
                height: 28,
                [TOUCH]: { width: 34, height: 34 },
                p: 0,
                borderRadius: "4px",
                cursor: "pointer",
                bgcolor: c,
                border: "1px solid var(--ing-border-strong)",
                display: "grid",
                placeItems: "center",
                outline: active ? "2px solid var(--ing-res)" : "none",
                outlineOffset: 2,
                transition: "transform .12s ease",
                "&:hover": { transform: "scale(1.06)" },
              }}
            >
              {active && <CheckRounded sx={{ fontSize: 14, color: c === "#ffffff" || c === "#ffd24a" ? "#0F0F0F" : "#EEF0E3" }} />}
            </Box>
          );
        })}
        <Box
          component="label"
          title={t("color.custom")}
          sx={{
            position: "relative",
            width: 28,
            height: 28,
            [TOUCH]: { width: 34, height: 34 },
            borderRadius: "4px",
            cursor: "pointer",
            border: "1px solid var(--ing-border-strong)",
            background: "conic-gradient(#ff5f6d,#ffc371,#7cffb2,#22c3e6,#8a7dff,#ff5fd2,#ff5f6d)",
          }}
        >
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} />
        </Box>
        <TokenChip sx={{ ml: "auto" }}>{value.toUpperCase()}</TokenChip>
      </Stack>
    </Box>
  );
}

function PhotoTab() {
  const t = useT();
  const item = useStore(selectActive);
  const tpl = useStore(selectTemplate);
  const s = useStore();
  const background = useStore((st) => st.background);
  const base = useMemo(() => (item && tpl && item.status === "ready" ? coverScale(item, tpl.imageArea, 0) : 1), [item, tpl]);
  const center = areaCenter(tpl?.imageArea ?? { x: 0, y: 0, w: 800, h: 460 });

  const setZoom = (logZoom: number) => {
    if (!item) return;
    const target = base * Math.exp(logZoom);
    const f = target / item.transform.scale;
    setTransform(item.id, { scale: target, cx: center.x + (item.transform.cx - center.x) * f, cy: center.y + (item.transform.cy - center.y) * f });
  };

  return (
    <>
      <Group title={t("photo.placement")}>
        {!item || item.status !== "ready" ? (
          <Typography sx={{ fontFamily: MONO, fontSize: 12, color: "var(--ing-ink-55)" }}>{t("photo.empty")}</Typography>
        ) : (
          <>
            <Box
              sx={{
                px: 1.25,
                py: 0.875,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1.25,
                borderRadius: "4px",
                bgcolor: "var(--ing-well)",
                border: "1px solid var(--ing-border)",
              }}
            >
              <Typography noWrap sx={{ fontFamily: MONO, fontWeight: 600, fontSize: 12, color: "var(--ing-ink)" }}>
                {item.name}
              </Typography>
              <TokenChip sx={{ bgcolor: "var(--ing-panel-elevated)", flex: "none" }}>
                {item.width}×{item.height}
                {item.via && item.via !== "browser" ? ` · ${item.via.toUpperCase()}` : ""}
              </TokenChip>
            </Box>
            <LabeledSlider
              label={t("photo.zoom")}
              min={Math.log(MIN_ZOOM)}
              max={Math.log(MAX_ZOOM)}
              step={0.001}
              value={Math.log(item.transform.scale / base)}
              display={(v) => String(Math.round(Math.exp(v) * 100))}
              parse={(v) => Math.log(Number(v) / 100)}
              suffix="%"
              onChange={setZoom}
              onCommit={() => commit(item.id)}
              onReset={() => (setZoom(0), commit(item.id))}
            />
            <LabeledSlider
              label={t("photo.rotation")}
              min={-180}
              max={180}
              step={0.5}
              value={item.transform.rotation}
              suffix="°"
              onChange={(v) => setTransform(item.id, { rotation: normalizeAngle(v) })}
              onCommit={() => commit(item.id)}
              onReset={() => (setTransform(item.id, { rotation: 0 }), commit(item.id))}
            />
            <Stack direction="row" spacing={1.5}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <LabeledSlider
                  label="X"
                  min={-800}
                  max={800}
                  value={Math.round(item.transform.cx - center.x)}
                  onChange={(v) => setTransform(item.id, { cx: center.x + v })}
                  onCommit={() => commit(item.id)}
                  onReset={() => (setTransform(item.id, { cx: center.x }), commit(item.id))}
                />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <LabeledSlider
                  label="Y"
                  min={-800}
                  max={800}
                  value={Math.round(item.transform.cy - center.y)}
                  onChange={(v) => setTransform(item.id, { cy: center.y + v })}
                  onCommit={() => commit(item.id)}
                  onReset={() => (setTransform(item.id, { cy: center.y }), commit(item.id))}
                />
              </Box>
            </Stack>
            {/* Four equal-width tactical framed actions, 2 × 2 on phones */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(4, minmax(0, 1fr))" },
                gap: 0.75,
                "& .MuiButton-root": { whiteSpace: "nowrap", paddingInline: 0.75, fontSize: 11 },
              }}
            >
              <Button variant="outlined" size="small" onClick={actions.fill}>
                {t("photo.fill")}
              </Button>
              <Button variant="outlined" size="small" onClick={actions.fit}>
                {t("photo.fit")}
              </Button>
              <Button variant="outlined" size="small" onClick={actions.center}>
                {t("photo.center")}
              </Button>
              <Button variant="outlined" size="small" onClick={actions.reset} startIcon={<RestartAltRounded sx={{ fontSize: "14px !important" }} />}>
                {t("common.reset")}
              </Button>
            </Box>
            <Checks checks={itemChecks(s, item)} />
          </>
        )}
      </Group>

      <Group title={t("photo.background")}>
        <ColorPicker
          label={t("photo.backgroundHint")}
          value={background}
          colors={["#000000", "#ffffff", "#10182a", "#0991fd", "#3ad45a"]}
          onChange={(v) => useStore.setState({ background: v })}
        />
      </Group>
    </>
  );
}

function TextTab() {
  const t = useT();
  const s = useStore();
  const { text } = s;
  const tpl = selectTemplate(s);
  const weights = s.assets?.fonts.fonts ?? [];
  const checks = textChecks(s);
  const overflow = checks.some((c) => c.id === "overflow");
  const centerY = tpl?.text.centerY ?? 516.5;

  return (
    <Group
      title={t("text.title")}
      action={
        <Button size="small" variant="text" onClick={resetText} startIcon={<RestartAltRounded sx={{ fontSize: "14px !important" }} />} sx={{ minHeight: 26, px: 1, fontSize: 11 }}>
          {t("common.reset")}
        </Button>
      }
    >
      <Box>
        <Typography component="label" htmlFor="event-name" sx={{ display: "block", fontFamily: MONO, fontSize: 11.5, fontWeight: 500, color: "var(--ing-ink-75)", mb: 0.75 }}>
          {t("text.eventName")}
        </Typography>
        <TextField
          id="event-name"
          placeholder="BEIJING 2027"
          value={text.content}
          onChange={(e) => setText({ content: e.target.value })}
          fullWidth
          size="small"
          autoComplete="off"
          slotProps={{
            htmlInput: { maxLength: 48, spellCheck: false, style: { fontWeight: 600, fontSize: 14.5, letterSpacing: "0.04em", padding: "9px 11px" } },
          }}
        />
      </Box>
      <FormControlLabel
        sx={{ mx: 0, gap: 1.25, "& .MuiFormControlLabel-label": { fontFamily: MONO, fontSize: 12, fontWeight: 600, letterSpacing: "0.04em", color: "var(--ing-ink)" } }}
        control={<Switch checked={text.uppercase} onChange={(e) => setText({ uppercase: e.target.checked })} />}
        label={t("text.allCaps")}
      />
      <Box>
        <Typography sx={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 500, color: "var(--ing-ink-75)", mb: 0.75 }}>{t("text.weight")}</Typography>
        <SegmentedControl
          size="sm"
          fullWidth
          aria-label={t("text.weight")}
          value={String(text.weight)}
          onChange={(v) => setText({ weight: Number(v) })}
          options={weights.map((f) => ({ value: String(f.weight), label: f.name }))}
        />
      </Box>
      <LabeledSlider
        label={t("text.size")}
        min={14}
        max={64}
        step={0.25}
        value={text.size}
        suffix="px"
        onChange={(v) => setText({ size: v })}
        onReset={() => setText({ size: TEXT_DEFAULTS.size })}
      />
      <LabeledSlider
        label={t("text.letterSpacing")}
        min={0}
        max={24}
        step={0.5}
        value={text.letterSpacing}
        suffix="px"
        onChange={(v) => setText({ letterSpacing: v })}
        onReset={() => setText({ letterSpacing: TEXT_DEFAULTS.letterSpacing })}
      />
      <LabeledSlider
        label={t("text.verticalPosition")}
        min={tpl?.text.minY ?? 478}
        max={tpl?.text.maxY ?? 548}
        step={0.5}
        value={text.centerY}
        display={(v) => String(Math.round((v - centerY) * 10) / 10)}
        parse={(v) => Number(v) + centerY}
        onChange={(v) => setText({ centerY: v })}
        onReset={() => setText({ centerY })}
      />
      <ColorPicker label={t("text.color")} value={text.color} colors={["#ffffff", "#0991fd", "#3ad45a", "#ffd24a"]} onChange={(v) => setText({ color: v })} />
      <Checks checks={checks} />
      {overflow && (
        <Button variant="outlined" size="small" onClick={() => setText({ size: fitTextSize(s) })}>
          {t("text.autoFit")}
        </Button>
      )}
    </Group>
  );
}

function Preview() {
  const t = useT();
  const item = useStore(selectActive);
  return (
    <Group title={t("preview.title")}>
      <Stack direction="row" spacing={1.75} sx={{ alignItems: "flex-end" }}>
        <Stack spacing={0.75} sx={{ alignItems: "center" }}>
          <Box sx={{ borderRadius: "4px", overflow: "hidden", lineHeight: 0, border: "1px solid var(--ing-border-strong)" }}>
            <BadgeCanvas item={item} size={184} radius={0} label={t("preview.output")} />
          </Box>
          <TokenChip>{t("preview.outputCaption")}</TokenChip>
        </Stack>
        <Stack spacing={1} sx={{ alignItems: "center" }}>
          <Box sx={{ borderRadius: "4px", overflow: "hidden", lineHeight: 0, border: "1px solid var(--ing-border-strong)" }}>
            <BadgeCanvas item={item} size={80} radius={0} label={t("preview.at", { n: 84 })} />
          </Box>
          <TokenChip>84 px</TokenChip>
          <Box sx={{ borderRadius: "3px", overflow: "hidden", lineHeight: 0, border: "1px solid var(--ing-border-strong)" }}>
            <BadgeCanvas item={item} size={42} radius={0} label={t("preview.at", { n: 42 })} />
          </Box>
          <TokenChip>42 px</TokenChip>
        </Stack>
      </Stack>
    </Group>
  );
}

const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(5px); }
  60% { transform: translateX(-3px); }
  80% { transform: translateX(2px); }
`;

function ExportTab() {
  const t = useT();
  const s = useStore();
  const item = selectActive(s);
  const ready = readyItems(s);
  const sel = readySelected(s);
  const [nudge, setNudge] = useState(false);
  useEffect(() => {
    if (!s.consentNudge) return;
    setNudge(true);
    const timer = setTimeout(() => setNudge(false), 700);
    return () => clearTimeout(timer);
  }, [s.consentNudge]);

  return (
    <Group title={t("export.title")} action={<EyebrowPill tone="enl">PNG</EyebrowPill>}>
      <Box
        sx={{
          px: 2,
          py: 1.75,
          borderRadius: "4px",
          bgcolor: "var(--ing-well)",
          border: "1px solid var(--ing-border)",
          display: "flex",
          alignItems: "baseline",
          gap: 1.25,
        }}
      >
        <Typography
          sx={{
            fontFamily: DISPLAY,
            fontSize: 38,
            fontWeight: 700,
            letterSpacing: "0.02em",
            lineHeight: 1,
            color: "var(--ing-ink)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          512
        </Typography>
        <Typography sx={{ fontFamily: MONO, fontSize: 13, fontWeight: 500, color: "var(--ing-ink-75)" }}>× 512 PX · PNG</Typography>
      </Box>

      <Box
        sx={{
          px: 1.25,
          py: 0.875,
          borderRadius: "4px",
          bgcolor: "var(--ing-well)",
          border: nudge ? "1.5px solid var(--ing-res)" : "1px solid var(--ing-border-strong)",
          animation: nudge ? `${shake} .5s` : undefined,
          transition: "border-color .16s ease",
        }}
      >
        <FormControlLabel
          sx={{ m: 0, alignItems: "flex-start" }}
          control={<Checkbox size="small" checked={s.rights} onChange={(e) => useStore.setState({ rights: e.target.checked })} sx={{ pt: 0.25 }} />}
          label={
            <Typography sx={{ fontFamily: MONO, fontSize: 12, lineHeight: 1.5, color: "var(--ing-ink)", pt: 0.25 }}>
              {t("export.permission")}
            </Typography>
          }
        />
      </Box>

      <Button
        variant="contained"
        size="large"
        startIcon={<DownloadRounded />}
        endIcon={
          <Box component="span" aria-hidden="true" sx={{ fontFamily: MONO, fontSize: 15, lineHeight: 1 }}>
            »
          </Box>
        }
        disabled={!item || item.status !== "ready" || s.busy}
        onClick={exportActive}
      >
        {s.busy ? t("export.rendering") : t("app.downloadPng")}
      </Button>

      {sel.length > 1 && (
        <Button variant="outlined" startIcon={<FolderZipOutlined />} disabled={s.busy} onClick={() => exportZip(sel)}>
          {t("export.selectedZip", { n: sel.length })}
        </Button>
      )}
      {ready.length > 1 && (
        <Button variant="outlined" startIcon={<FolderZipOutlined />} disabled={s.busy} onClick={() => exportZip(ready)}>
          {t("export.allZip", { n: ready.length })}
        </Button>
      )}

      <Typography sx={{ fontFamily: MONO, fontSize: 11.5, color: "var(--ing-ink-55)", lineHeight: 1.5 }}>
        {t("export.review")}
      </Typography>

      {ready.length > 1 && (
        <Accordion disableGutters>
          <AccordionSummary expandIcon={<ExpandMoreRounded fontSize="small" />}>
            <Typography sx={labelSx}>{t("export.zipNames")}</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Box component="ol" sx={{ m: 0, pl: 2.25, fontFamily: MONO, fontSize: 11, color: "var(--ing-ink-75)", wordBreak: "break-all" }}>
              {ready.map((i, n) => (
                <li key={i.id}>{fileNameFor(s, i, n, ready.length)}</li>
              ))}
            </Box>
          </AccordionDetails>
        </Accordion>
      )}
    </Group>
  );
}

export function Inspector({ tab, onTab }: { tab: InspectorTab; onTab: (t: InspectorTab) => void }) {
  const t = useT();
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0, gap: 1 }}>
      <Box sx={{ flex: "none" }}>
        <SegmentedControl
          fullWidth
          aria-label={t("tab.label")}
          value={tab}
          onChange={onTab}
          options={[
            { value: "photo", label: t("tab.photo") },
            { value: "text", label: t("tab.text") },
            { value: "export", label: t("tab.export") },
          ]}
        />
      </Box>
      <Stack spacing={1} sx={{ flex: 1, minHeight: 0, overflow: "auto" }} role="tabpanel">
        {tab === "photo" && <PhotoTab />}
        {tab === "text" && (
          <>
            <TextTab />
            <Preview />
          </>
        )}
        {tab === "export" && (
          <>
            <ExportTab />
            <Preview />
          </>
        )}
      </Stack>
    </Box>
  );
}
