import CenterFocusStrongOutlined from "@mui/icons-material/CenterFocusStrongOutlined";
import CropFreeRounded from "@mui/icons-material/CropFreeRounded";
import FilterCenterFocusRounded from "@mui/icons-material/FilterCenterFocusRounded";
import FitScreenRounded from "@mui/icons-material/FitScreenRounded";
import FlipRounded from "@mui/icons-material/FlipRounded";
import GridOnRounded from "@mui/icons-material/GridOnRounded";
import RedoRounded from "@mui/icons-material/RedoRounded";
import RotateLeftRounded from "@mui/icons-material/RotateLeftRounded";
import RotateRightRounded from "@mui/icons-material/RotateRightRounded";
import UndoRounded from "@mui/icons-material/UndoRounded";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import ZoomInRounded from "@mui/icons-material/ZoomInRounded";
import ZoomOutRounded from "@mui/icons-material/ZoomOutRounded";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import ToggleButton from "@mui/material/ToggleButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { useT } from "../i18n";
import { actions } from "../lib/actions";
import { coverScale } from "../lib/geometry";
import { combo, IS_MAC, MOD, SHIFT } from "../lib/keys";
import { selectActive, selectTemplate, useStore } from "../lib/store";
import { MONO, SIZE, TOUCH } from "../theme";
import { labelSx } from "./Rule";

function Tool({ title, onClick, disabled, active, children }: { title: string; onClick: () => void; disabled?: boolean; active?: boolean; children: ReactNode }) {
  return (
    <Tooltip title={title}>
      <span>
        <IconButton
          aria-label={title}
          onClick={onClick}
          disabled={disabled}
          sx={active ? { bgcolor: "var(--ing-res-soft)", color: "var(--ing-res) !important", border: "1px solid var(--ing-res)" } : undefined}
        >
          {children}
        </IconButton>
      </span>
    </Tooltip>
  );
}

function ViewToggle({ title, value, onChange, children }: { title: string; value: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <Tooltip title={title}>
      <ToggleButton
        value="on"
        size="small"
        selected={value}
        onChange={onChange}
        aria-label={title}
        sx={{
          border: "1px solid transparent !important",
          p: 0,
          borderRadius: "4px",
          color: "var(--ing-ink-55)",
          "&:hover": { bgcolor: "var(--ing-hover)", color: "var(--ing-ink)" },
          "&.Mui-selected, &.Mui-selected:hover": {
            bgcolor: "var(--ing-res-soft)",
            color: "var(--ing-res)",
            borderColor: "var(--ing-res) !important",
          },
        }}
      >
        {children}
      </ToggleButton>
    </Tooltip>
  );
}

export function EditorToolbar() {
  const t = useT();
  const active = useStore(selectActive);
  const tpl = useStore(selectTemplate);
  const ghost = useStore((s) => s.ghost);
  const guides = useStore((s) => s.guides);
  const snap = useStore((s) => s.snap);
  const ready = active?.status === "ready";
  const zoom = ready && tpl ? `${Math.round((active.transform.scale / coverScale(active, tpl.imageArea, 0)) * 100)}%` : "—";
  const set = useStore.setState;

  return (
    <Stack sx={{ alignItems: "center", gap: 0.75, flex: "none" }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: { xs: 0.25, lg: 0.125, xl: 0.25 },
          px: 0.75,
          py: 0.5,
          maxWidth: "100%",
          flexWrap: "wrap",
          justifyContent: "center",
          borderRadius: "4px",
          bgcolor: "var(--ing-well)",
          border: "1px solid var(--ing-border-strong)",
          color: "var(--ing-ink-75)",
          "& .MuiIconButton-root, & .MuiToggleButton-root": {
            p: 0,
            width: { xs: 32, lg: 30, xl: SIZE.pill },
            height: SIZE.pill,
            minHeight: 0,
            [TOUCH]: { width: SIZE.touch, height: SIZE.touch },
          },
          "& .MuiSvgIcon-root": { fontSize: 18 },
          "& .MuiIconButton-root": {
            color: "var(--ing-ink-75)",
            borderRadius: "4px",
            "&:hover": { bgcolor: "var(--ing-hover)", color: "var(--ing-ink)" },
            "&.Mui-disabled": { color: "var(--ing-ink-55)", opacity: 0.32 },
          },
          "& .MuiDivider-root": { borderColor: "var(--ing-border)" },
          // Phones: 8-column tactical keypad grid so the 15 controls sit in two clean rows (8 + 7).
          "@media (max-width: 599.95px)": {
            display: "grid",
            gridTemplateColumns: "repeat(8, minmax(0, 1fr))",
            justifyItems: "center",
            gap: "4px 2px",
            width: "100%",
            p: 0.75,
            "& .MuiDivider-root": { display: "none" },
            "& > span": { display: "grid", placeItems: "center", width: "100%" },
            "& .MuiIconButton-root, & .MuiToggleButton-root": { width: "100%", maxWidth: SIZE.touch, height: "auto", aspectRatio: "1" },
          },
          "& > *": { flex: "none" },
        }}
        role="toolbar"
        aria-label={t("toolbar.label")}
      >
        <Tool title={t("toolbar.zoomOut")} onClick={() => actions.zoom(1 / 1.15)} disabled={!ready}>
          <ZoomOutRounded />
        </Tool>
        <Typography
          sx={{
            fontFamily: MONO,
            fontSize: 11.5,
            fontWeight: 700,
            width: 44,
            textAlign: "center",
            color: "var(--ing-ink)",
            fontVariantNumeric: "tabular-nums",
          }}
          aria-live="polite"
        >
          {zoom}
        </Typography>
        <Tool title={t("toolbar.zoomIn")} onClick={() => actions.zoom(1.15)} disabled={!ready}>
          <ZoomInRounded />
        </Tool>
        <Divider orientation="vertical" flexItem sx={{ mx: { xs: 0, xl: 0.5 }, my: 0.75 }} />
        <Tool title={t("toolbar.rotateLeft", { key: combo(SHIFT, "[") })} onClick={() => actions.rotate(-90)} disabled={!ready}>
          <RotateLeftRounded />
        </Tool>
        <Tool title={t("toolbar.rotateRight", { key: combo(SHIFT, "]") })} onClick={() => actions.rotate(90)} disabled={!ready}>
          <RotateRightRounded />
        </Tool>
        <Tool title={t("toolbar.flipH")} onClick={() => actions.flip("h")} disabled={!ready} active={!!active?.transform.flipH}>
          <FlipRounded />
        </Tool>
        <Tool title={t("toolbar.flipV")} onClick={() => actions.flip("v")} disabled={!ready} active={!!active?.transform.flipV}>
          <FlipRounded sx={{ transform: "rotate(90deg)" }} />
        </Tool>
        <Divider orientation="vertical" flexItem sx={{ mx: { xs: 0, xl: 0.5 }, my: 0.75 }} />
        <Tool title={t("toolbar.fill")} onClick={actions.fill} disabled={!ready}>
          <CropFreeRounded />
        </Tool>
        <Tool title={t("toolbar.fit")} onClick={actions.fit} disabled={!ready}>
          <FitScreenRounded />
        </Tool>
        <Tool title={t("toolbar.center")} onClick={actions.center} disabled={!ready}>
          <FilterCenterFocusRounded />
        </Tool>
        <Divider orientation="vertical" flexItem sx={{ mx: { xs: 0, xl: 0.5 }, my: 0.75 }} />
        <Tool title={t("toolbar.undo", { key: combo(MOD, "Z") })} onClick={actions.undo} disabled={!active?.canUndo}>
          <UndoRounded />
        </Tool>
        <Tool title={t("toolbar.redo", { key: IS_MAC ? combo(SHIFT, MOD, "Z") : combo(MOD, "Y") })} onClick={actions.redo} disabled={!active?.canRedo}>
          <RedoRounded />
        </Tool>
        <Divider orientation="vertical" flexItem sx={{ mx: { xs: 0, xl: 0.5 }, my: 0.75 }} />
        <ViewToggle title={t("toolbar.ghost")} value={ghost} onChange={() => set({ ghost: !ghost })}>
          <VisibilityOutlined />
        </ViewToggle>
        <ViewToggle title={t("toolbar.guides")} value={guides} onChange={() => set({ guides: !guides })}>
          <GridOnRounded />
        </ViewToggle>
        <ViewToggle title={t("toolbar.snap", { alt: IS_MAC ? "⌥ Option" : "Alt" })} value={snap} onChange={() => set({ snap: !snap })}>
          <CenterFocusStrongOutlined />
        </ViewToggle>
      </Box>
      {ready && (
        <Typography
          sx={{
            ...labelSx,
            fontSize: 11,
            fontWeight: 400,
            color: "var(--ing-ink-55)",
            textAlign: "center",
            textWrap: "balance",
            display: { xs: "none", md: "block" },
          }}
        >
          {t("toolbar.hint", { alt: IS_MAC ? "⌥ Option" : "Alt" })}
        </Typography>
      )}
    </Stack>
  );
}
