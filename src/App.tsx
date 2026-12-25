import CheckRounded from "@mui/icons-material/CheckRounded";
import DownloadRounded from "@mui/icons-material/DownloadRounded";
import UploadFileRounded from "@mui/icons-material/UploadFileRounded";
import Backdrop from "@mui/material/Backdrop";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useColorScheme, useTheme } from "@mui/material/styles";
import { useEffect, useRef, useState } from "react";
import { EditorToolbar } from "./components/EditorToolbar";
import { ImageList } from "./components/ImageList";
import { Inspector, type InspectorTab } from "./components/Inspector";
import { LanguageSwitch } from "./components/LanguageSwitch";
import { labelSx } from "./components/Rule";
import { Stage } from "./components/Stage";
import { ThemeModeSwitch } from "./components/ThemeModeSwitch";
import { Toasts } from "./components/Toasts";
import { EyebrowPill, InsetCard, TokenChip, Tray } from "./components/Tray";
import { useT } from "./i18n";
import { actions } from "./lib/actions";
import { loadAssets } from "./lib/assets";
import { ACCEPT } from "./lib/decode";
import { exportActive } from "./lib/exporting";
import { addFiles, loadSample, moveActive, removeItems, selectActive, selectAll, selectTemplate, useStore } from "./lib/store";
import { DISPLAY, MONO, SIZE } from "./theme";

const BASE = import.meta.env.BASE_URL;

export default function App() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState<InspectorTab>("photo");
  const [savedFlash, setSavedFlash] = useState(false);
  const savedTimer = useRef<number | undefined>(undefined);
  const assets = useStore((s) => s.assets);
  const busy = useStore((s) => s.busy);
  const active = useStore(selectActive);
  const activeReady = active?.status === "ready";
  const theme = useTheme();
  // The tab icon follows the theme in use: sunset by day, moonrise at night.
  const { mode, systemMode } = useColorScheme();
  const dark = (mode === "system" ? systemMode : mode) === "dark";
  useEffect(() => {
    document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]').forEach((link) => {
      const png = link.type === "image/png";
      link.href = `${dark ? (png ? "/brand/favicon-48-dark.png" : "/favicon-dark.ico") : png ? "/brand/favicon-48.png" : "/favicon.ico"}?v=4`;
    });
  }, [dark]);
  const t = useT();
  // Three columns and full tactical text buttons from lg (1200px).
  const large = useMediaQuery(theme.breakpoints.up("lg"));

  const browse = () => fileInput.current?.click();
  const download = async () => {
    if (!useStore.getState().rights) setTab("export");
    const ok = await exportActive();
    if (ok) {
      setSavedFlash(true);
      window.clearTimeout(savedTimer.current);
      savedTimer.current = window.setTimeout(() => setSavedFlash(false), 1800);
    }
    return ok;
  };

  useEffect(() => () => window.clearTimeout(savedTimer.current), []);

  // Template, fonts and metadata.
  useEffect(() => {
    loadAssets()
      .then((a) => {
        useStore.setState((s) => ({ assets: a, templateId: a.templates.some((t) => t.id === s.templateId) ? s.templateId : a.templates[0].id }));
        const s = useStore.getState();
        const tpl = selectTemplate(s);
        if (tpl && (s.text.centerY < tpl.text.minY || s.text.centerY > tpl.text.maxY)) useStore.setState({ text: { ...s.text, centerY: tpl.text.centerY } });
        // https://md.ingress.observer/?sample opens the editor with the sample photo loaded.
        const url = new URL(location.href);
        if (url.searchParams.has("sample")) {
          url.searchParams.delete("sample");
          history.replaceState(null, "", url.pathname + url.search + url.hash);
          if (!s.items.length) void loadSample();
        }
      })
      .catch((e) => setLoadError(e instanceof Error ? e.message : String(e)));
  }, []);

  // Drag & drop anywhere, and paste.
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e: DragEvent) => !!e.dataTransfer && Array.from(e.dataTransfer.types).includes("Files");
    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth++;
      setDragging(true);
    };
    const over = (e: DragEvent) => {
      if (hasFiles(e)) e.preventDefault();
    };
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (!depth) setDragging(false);
    };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      void addFiles(e.dataTransfer!.files);
    };
    const paste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []);
      if (files.length) {
        e.preventDefault();
        void addFiles(files);
      }
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    window.addEventListener("paste", paste);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
      window.removeEventListener("paste", paste);
    };
  }, []);

  // Keyboard shortcuts (ignored while typing).
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
      if (typing && !(el instanceof HTMLInputElement && (el.type === "range" || el.type === "checkbox"))) return;
      if (el?.getAttribute("role") === "slider" && e.key.startsWith("Arrow")) return;
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key;
      let handled = true;
      if (mod && k.toLowerCase() === "z") e.shiftKey ? actions.redo() : actions.undo();
      else if (mod && k.toLowerCase() === "y") actions.redo();
      else if (mod && k.toLowerCase() === "o") browse();
      else if (mod && k.toLowerCase() === "s") void download();
      else if (mod && k.toLowerCase() === "a") selectAll(true);
      else if (mod) handled = false;
      else if (k === "Delete" || k === "Backspace") removeItems([...useStore.getState().selected]);
      else if (e.altKey && k === "ArrowUp") moveActive(-1);
      else if (e.altKey && k === "ArrowDown") moveActive(1);
      else if (k === "ArrowLeft") actions.move(e.shiftKey ? -10 : -1, 0);
      else if (k === "ArrowRight") actions.move(e.shiftKey ? 10 : 1, 0);
      else if (k === "ArrowUp") actions.move(0, e.shiftKey ? -10 : -1);
      else if (k === "ArrowDown") actions.move(0, e.shiftKey ? 10 : 1);
      else if (k === "+" || k === "=") actions.zoom(1.1);
      else if (k === "-" || k === "_") actions.zoom(1 / 1.1);
      else if (k === "[" || k === "{") actions.rotate(e.shiftKey ? -90 : -1);
      else if (k === "]" || k === "}") actions.rotate(e.shiftKey ? 90 : 1);
      else if (k.toLowerCase() === "f") actions.fill();
      else if (k.toLowerCase() === "g") actions.fit();
      else if (k.toLowerCase() === "c") actions.center();
      else if (k.toLowerCase() === "h") actions.flip("h");
      else if (k.toLowerCase() === "v") actions.flip("v");
      else handled = false;
      if (handled) e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: { md: "100dvh" },
        minHeight: "100dvh",
        bgcolor: "var(--ing-bg)",
      }}
    >
      {/* Razor-thin Resistance → Enlightened faction horizon line at top of viewport */}
      <Box aria-hidden="true" sx={{ height: 2, flex: "none", background: "var(--ing-faction-bar)" }} />

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          px: { xs: 1.5, md: 2.5 },
          py: { xs: 1.25, md: 1.75 },
          gap: { xs: 1.5, md: 1.75 },
        }}
      >
        {/* Top bar — ingress.com uppercase Orbitron wordmark + framed tactical actions */}
        <Box
          component="header"
          sx={{
            flex: "none",
            display: "flex",
            flexWrap: { xs: "wrap", sm: "nowrap" },
            alignItems: "center",
            columnGap: { xs: 1, sm: 1.5 },
            rowGap: 1.25,
            minHeight: 44,
            pb: { xs: 0.75, md: 1 },
            borderBottom: "1px solid var(--ing-border)",
          }}
        >
          <Box
            component="img"
            src={`${BASE}brand/logo-256.webp`}
            alt=""
            sx={(th) => ({ width: 32, height: 32, flex: "none", borderRadius: "4px", ...th.applyStyles("dark", { display: "none" }) })}
          />
          <Box
            component="img"
            src={`${BASE}brand/logo-256-dark.webp`}
            alt=""
            sx={(th) => ({ display: "none", width: 32, height: 32, flex: "none", borderRadius: "4px", ...th.applyStyles("dark", { display: "block" }) })}
          />
          <Box sx={{ minWidth: 0, flex: 1, flexBasis: { xs: "calc(100% - 44px)", sm: "auto" } }}>
            <Typography
              component="h1"
              sx={{
                fontFamily: DISPLAY,
                fontSize: { xs: 14, sm: 15, md: 16 },
                fontWeight: 700,
                lineHeight: 1.25,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--ing-ink)",
                whiteSpace: { sm: "nowrap" },
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              Ingress Mission Day Badge Generator
            </Typography>
            <Typography
              noWrap
              sx={{
                display: { xs: "none", lg: "block" },
                fontFamily: MONO,
                fontSize: 11.5,
                color: "var(--ing-ink-55)",
                letterSpacing: "0.02em",
                mt: 0.25,
              }}
            >
              {t("app.subtitle")}
            </Typography>
          </Box>

          <Box sx={{ flex: { xs: 1, sm: "none" } }} />

          <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.75, sm: 1 }, flex: "none", "& .MuiButton-root": { whiteSpace: "nowrap" } }}>
            <LanguageSwitch />
            <ThemeModeSwitch />
            {large ? (
              <Button
                variant="outlined"
                onClick={browse}
                startIcon={<UploadFileRounded sx={{ fontSize: "17px !important" }} />}
                sx={{ height: SIZE.control, minHeight: SIZE.control, px: 1.75 }}
              >
                {t("app.addImages")}
              </Button>
            ) : (
              <Tooltip title={t("app.addImages")}>
                <IconButton
                  onClick={browse}
                  aria-label={t("app.addImages")}
                  sx={{
                    width: SIZE.control,
                    height: SIZE.control,
                    border: "1px solid var(--ing-border-strong)",
                    color: "var(--ing-ink)",
                    "&:hover": { borderColor: "var(--ing-border-solid)", bgcolor: "var(--ing-hover)" },
                  }}
                >
                  <UploadFileRounded sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
            )}
            {large ? (
              <Button
                variant="contained"
                onClick={() => void download()}
                disabled={busy || !activeReady}
                startIcon={
                  busy ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : savedFlash ? (
                    <CheckRounded sx={{ fontSize: "17px !important" }} />
                  ) : (
                    <DownloadRounded sx={{ fontSize: "17px !important" }} />
                  )
                }
                endIcon={
                  !busy && !savedFlash ? (
                    <Box component="span" aria-hidden="true" sx={{ fontFamily: MONO, fontSize: 14, lineHeight: 1 }}>
                      »
                    </Box>
                  ) : undefined
                }
                sx={{ height: SIZE.control, minHeight: SIZE.control, px: 2 }}
              >
                {busy ? t("export.rendering") : savedFlash ? t("toast.savedShort") : t("app.downloadPng")}
              </Button>
            ) : (
              <Tooltip title={t("app.downloadPng")}>
                <span>
                  <IconButton
                    onClick={() => void download()}
                    disabled={busy || !activeReady}
                    aria-label={t("app.downloadPng")}
                    sx={{
                      width: SIZE.control,
                      height: SIZE.control,
                      bgcolor: "var(--ing-ink)",
                      color: "var(--ing-on-ink)",
                      border: "1px solid var(--ing-border-solid)",
                      "&:hover": { bgcolor: "var(--ing-res)", borderColor: "var(--ing-res)", color: "#FFFFFF" },
                      "&.Mui-disabled": { bgcolor: "var(--ing-well)", borderColor: "var(--ing-border)", color: "var(--ing-ink-55)", opacity: 0.6 },
                    }}
                  >
                    {savedFlash ? <CheckRounded sx={{ fontSize: 18 }} /> : <DownloadRounded sx={{ fontSize: 18 }} />}
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Box>
        </Box>

        {/* Main 3-panel scanner workspace */}
        {!assets ? (
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", justifyContent: "center", flex: 1 }}>
            {loadError ? (
              <Typography color="error" sx={{ fontFamily: MONO }}>
                {t("app.loadFailed", { error: loadError })}
              </Typography>
            ) : (
              <>
                <CircularProgress size={16} sx={{ color: "var(--ing-res)" }} />
                <Typography sx={labelSx}>{t("app.loading")}</Typography>
              </>
            )}
          </Stack>
        ) : (
          <Box
            component="main"
            sx={{
              flex: 1,
              minHeight: 0,
              display: "grid",
              gap: { xs: 1.5, md: 1.75 },
              gridTemplateColumns: { xs: "1fr", md: "minmax(0,1fr) 344px", lg: "268px minmax(0,1fr) 348px", xl: "288px minmax(0,1fr) 368px" },
              gridTemplateRows: { md: "auto minmax(0,1fr)", lg: "minmax(0,1fr)" },
              gridTemplateAreas: { xs: '"list" "stage" "inspector"', md: '"list inspector" "stage inspector"', lg: '"list stage inspector"' },
            }}
          >
            <Tray sx={{ gridArea: "list", overflow: "hidden" }}>
              <ImageList onAdd={browse} horizontal={!large} />
            </Tray>

            <Tray
              component="section"
              aria-label={t("app.editor")}
              sx={{
                gridArea: "stage",
                gap: 1,
                minHeight: { xs: "min(116vw, 76vh)", md: 0 },
                overflow: "hidden",
              }}
            >
              {/* Scanner telemetry bar */}
              <Stack
                direction="row"
                spacing={1}
                sx={{
                  alignItems: "center",
                  justifyContent: "space-between",
                  px: 0.25,
                  flex: "none",
                }}
              >
                <EyebrowPill tone={active?.status === "ready" ? "enl" : "res"} sx={{ maxWidth: "68%", overflow: "hidden" }}>
                  <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                    {active?.status === "ready" ? active.name : t("app.editor")}
                  </Box>
                </EyebrowPill>
                <TokenChip>512 × 512 PNG</TokenChip>
              </Stack>

              <InsetCard
                className="ingress-grid-bg"
                sx={{
                  flex: 1,
                  minHeight: 0,
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  bgcolor: "var(--ing-well)",
                }}
              >
                {/* Subtle tactical corner reticle marks */}
                <Box
                  aria-hidden="true"
                  sx={{
                    position: "absolute",
                    inset: 8,
                    pointerEvents: "none",
                    zIndex: 1,
                    "& > span": { position: "absolute", width: 10, height: 10, borderColor: "var(--ing-border-strong)", borderStyle: "solid", borderWidth: 0 },
                  }}
                >
                  <span style={{ top: 0, left: 0, borderTopWidth: 1.5, borderLeftWidth: 1.5 }} />
                  <span style={{ top: 0, right: 0, borderTopWidth: 1.5, borderRightWidth: 1.5 }} />
                  <span style={{ bottom: 0, left: 0, borderBottomWidth: 1.5, borderLeftWidth: 1.5 }} />
                  <span style={{ bottom: 0, right: 0, borderBottomWidth: 1.5, borderRightWidth: 1.5 }} />
                </Box>
                <Stage onEmptyClick={browse} />
              </InsetCard>

              <EditorToolbar />
            </Tray>

            <Tray sx={{ gridArea: "inspector", overflow: "hidden" }}>
              <Inspector tab={tab} onTab={setTab} />
            </Tray>
          </Box>
        )}

        {/* Footer — ingress.com hairline legal & telemetry row */}
        <Stack
          component="footer"
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          sx={{
            flex: "none",
            pt: 1,
            borderTop: "1px solid var(--ing-border)",
            alignItems: { sm: "center" },
            justifyContent: "space-between",
          }}
        >
          <Typography sx={{ ...labelSx, fontSize: 11.5, fontWeight: 400 }}>
            {t("app.trademark")}
          </Typography>
          <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", flex: "none" }}>
            <Link
              href={`https://github.com/imisshoenn/ingress-mission-day-badge-generator/releases/tag/v${__APP_VERSION__}`}
              target="_blank"
              rel="noopener"
              underline="none"
            >
              <TokenChip sx={{ "&:hover": { color: "var(--ing-ink)", borderColor: "var(--ing-border-solid)" } }}>
                v{__APP_VERSION__}
              </TokenChip>
            </Link>
            <Link
              href="https://github.com/imisshoenn/ingress-mission-day-badge-generator"
              target="_blank"
              rel="noopener"
              underline="hover"
              sx={{
                ...labelSx,
                fontSize: 11.5,
                textTransform: "uppercase",
                color: "var(--ing-ink-75)",
                "&:hover": { color: "var(--ing-res)" },
                flex: "none",
              }}
            >
              {t("app.source")}
            </Link>
          </Stack>
        </Stack>
      </Box>

      <input
        ref={fileInput}
        type="file"
        accept={ACCEPT}
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) void addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <Backdrop open={dragging} sx={{ zIndex: (th) => th.zIndex.modal, pointerEvents: "none", bgcolor: "rgba(15,15,15,.72)", backdropFilter: "blur(6px)" }}>
        <Tray sx={{ p: 1.5, maxWidth: 440, mx: 2, borderColor: "var(--ing-res)" }}>
          <InsetCard sx={{ px: 5, py: 4, textAlign: "center", bgcolor: "var(--ing-bg)" }}>
            <EyebrowPill sx={{ mb: 1.5 }}>// INCOMING MEDIA</EyebrowPill>
            <Box sx={{ display: "grid", placeItems: "center", my: 0.75 }}>
              <UploadFileRounded sx={{ fontSize: 36, color: "var(--ing-res)" }} />
            </Box>
            <Typography variant="h4" sx={{ mt: 1, fontSize: 24, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {t("app.dropToAdd")}
            </Typography>
            <Typography sx={{ fontFamily: MONO, fontSize: 12, color: "var(--ing-ink-55)", mt: 1 }}>
              {t("app.dropFormats")}
            </Typography>
          </InsetCard>
        </Tray>
      </Backdrop>
      <Toasts />
    </Box>
  );
}
