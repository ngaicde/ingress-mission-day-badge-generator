import { createTheme } from "@mui/material/styles";

/**
 * Design system modeled directly on https://ingress.com/:
 * - Dark mode: obsidian #0F0F0F canvas, #161616 / #1B1B1B tactical panels, phosphor bone #EEF0E3 ink,
 *   1px framed borders (#eef0e340 / #eef0e366), sharp 4px–6px architectural corners,
 *   Resistance cyan-blue (#0991FD) and Enlightened green (#3AD45A) faction accents.
 * - Light mode: inverse tactical field-manual palette using #EEF0E3 phosphor paper canvas,
 *   #F6F7EE lifted panels, #0F0F0F obsidian ink, and high-contrast RES (#0074D9) / ENL (#1B9E3A) accents.
 * - Typography: JetBrains Mono for technical UI/labels/buttons (echoing ingress.com's Manolo Mono),
 *   bundled Orbitron for display headings, and Inter + per-language Noto Sans JP/HK/SC for body & CJK.
 */
const CJK = {
  ja: '"Noto Sans JP", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Meiryo UI", Meiryo, "Noto Sans CJK JP"',
  "zh-Hant": '"Noto Sans HK", "PingFang HK", "PingFang TC", "Microsoft JhengHei UI", "Microsoft JhengHei", "Noto Sans CJK HK", "Noto Sans TC"',
  "zh-Hans": '"Noto Sans SC", "PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans CJK SC"',
} as const;
const CJK_EN = `${CJK.ja}, ${CJK["zh-Hant"]}, ${CJK["zh-Hans"]}`;

export const SANS = '"Inter", var(--cjk), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
export const MONO = '"JetBrains Mono", var(--cjk), ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
export const DISPLAY = '"Orbitron", "JetBrains Mono", var(--cjk), sans-serif';
const forLang = (l: string) => `html:lang(${l}), body [lang]:lang(${l})`;

export const SIZE = { control: 36, pill: 34, touch: 40 } as const;
export const TOUCH = "@media (pointer: coarse)";

export const COLORS = {
  dark: {
    bg: "#0F0F0F",
    panel: "#151515",
    panelElevated: "#1B1B1B",
    well: "#0B0B0B",
    hover: "#242424",
    ink: "#EEF0E3",
    onInk: "#0F0F0F",
    ink75: "rgba(238, 240, 227, 0.74)",
    ink55: "rgba(238, 240, 227, 0.56)",
    border: "rgba(238, 240, 227, 0.16)",
    borderStrong: "rgba(238, 240, 227, 0.38)",
    borderSolid: "#EEF0E3",
    gridDot: "rgba(238, 240, 227, 0.09)",
    res: "#1DA0FF",
    resStrong: "#0991FD",
    resSoft: "rgba(9, 145, 253, 0.16)",
    resRgb: "29,160,255",
    enl: "#3AD45A",
    enlSoft: "rgba(58, 212, 90, 0.14)",
    xm: "#9BA1FF",
    xmSoft: "rgba(108, 114, 206, 0.16)",
    warning: "#FFB84D",
    warningSoft: "rgba(255, 184, 77, 0.13)",
    error: "#FF6B6B",
    errorSoft: "rgba(255, 107, 107, 0.14)",
    disabled: "rgba(238, 240, 227, 0.34)",
  },
  light: {
    bg: "#EEF0E3",
    panel: "#F7F8F0",
    panelElevated: "#FFFFFF",
    well: "#E4E7D8",
    hover: "#DCDFD0",
    ink: "#0F0F0F",
    onInk: "#EEF0E3",
    ink75: "rgba(15, 15, 15, 0.72)",
    ink55: "rgba(15, 15, 15, 0.54)",
    border: "rgba(15, 15, 15, 0.16)",
    borderStrong: "rgba(15, 15, 15, 0.38)",
    borderSolid: "#0F0F0F",
    gridDot: "rgba(15, 15, 15, 0.10)",
    res: "#0074D9",
    resStrong: "#0062B8",
    resSoft: "rgba(0, 116, 217, 0.11)",
    resRgb: "0,116,217",
    enl: "#1B9E3A",
    enlSoft: "rgba(27, 158, 58, 0.11)",
    xm: "#555BB8",
    xmSoft: "rgba(85, 91, 184, 0.12)",
    warning: "#9A5B00",
    warningSoft: "rgba(154, 91, 0, 0.10)",
    error: "#C92A2A",
    errorSoft: "rgba(201, 42, 42, 0.10)",
    disabled: "rgba(15, 15, 15, 0.34)",
  },
} as const;

export const GUIDE_RGB = COLORS.light.resRgb;
export const GUIDE_RGB_DARK = COLORS.dark.resRgb;

const cssVars = (c: (typeof COLORS)["light"] | (typeof COLORS)["dark"]) => ({
  "--ing-bg": c.bg,
  "--ing-panel": c.panel,
  "--ing-panel-elevated": c.panelElevated,
  "--ing-well": c.well,
  "--ing-hover": c.hover,
  "--ing-ink": c.ink,
  "--ing-on-ink": c.onInk,
  "--ing-ink-75": c.ink75,
  "--ing-ink-55": c.ink55,
  "--ing-border": c.border,
  "--ing-border-strong": c.borderStrong,
  "--ing-border-solid": c.borderSolid,
  "--ing-grid-dot": c.gridDot,
  "--ing-res": c.res,
  "--ing-res-strong": c.resStrong,
  "--ing-res-soft": c.resSoft,
  "--ing-enl": c.enl,
  "--ing-enl-soft": c.enlSoft,
  "--ing-xm": c.xm,
  "--ing-xm-soft": c.xmSoft,
  "--ing-warning-soft": c.warningSoft,
  "--ing-error-soft": c.errorSoft,
  "--ing-faction-bar": `linear-gradient(90deg, ${c.res} 0%, ${c.enl} 100%)`,
});

const HEADING = { fontFamily: DISPLAY, fontWeight: 700, letterSpacing: "0.02em" };

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: COLORS.light.ink, dark: COLORS.light.res, contrastText: COLORS.light.onInk },
        secondary: { main: COLORS.light.ink75, contrastText: COLORS.light.panelElevated },
        info: { main: COLORS.light.res },
        success: { main: COLORS.light.enl },
        warning: { main: COLORS.light.warning },
        error: { main: COLORS.light.error },
        background: { default: COLORS.light.bg, paper: COLORS.light.panel },
        text: { primary: COLORS.light.ink, secondary: COLORS.light.ink75, disabled: COLORS.light.disabled },
        divider: COLORS.light.border,
        action: { hover: COLORS.light.hover, selected: COLORS.light.resSoft },
      },
    },
    dark: {
      palette: {
        primary: { main: COLORS.dark.ink, dark: COLORS.dark.res, contrastText: COLORS.dark.onInk },
        secondary: { main: COLORS.dark.ink75, contrastText: COLORS.dark.bg },
        info: { main: COLORS.dark.res },
        success: { main: COLORS.dark.enl },
        warning: { main: COLORS.dark.warning },
        error: { main: COLORS.dark.error },
        background: { default: COLORS.dark.bg, paper: COLORS.dark.panel },
        text: { primary: COLORS.dark.ink, secondary: COLORS.dark.ink75, disabled: COLORS.dark.disabled },
        divider: COLORS.dark.border,
        action: { hover: COLORS.dark.hover, selected: COLORS.dark.resSoft },
      },
    },
  },
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: SANS,
    fontSize: 14,
    h1: { ...HEADING },
    h2: { ...HEADING },
    h3: { ...HEADING },
    h4: { ...HEADING },
    h5: { ...HEADING },
    h6: { ...HEADING, fontSize: 16 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    body1: { fontFamily: SANS },
    body2: { fontFamily: SANS },
    button: { fontFamily: MONO, textTransform: "uppercase", fontWeight: 600, fontSize: 12.5, letterSpacing: "0.06em" },
    overline: { fontFamily: MONO, textTransform: "uppercase", fontWeight: 600, fontSize: 11, letterSpacing: "0.08em", lineHeight: 1.4 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: () => ({
        html: { "--cjk": CJK_EN },
        [forLang("en")]: { "--cjk": CJK_EN },
        ...Object.fromEntries(Object.entries(CJK).map(([l, stack]) => [forLang(l), { "--cjk": stack }])),
        "body [lang]": { fontFamily: MONO },
        ":root": cssVars(COLORS.light),
        ".dark": cssVars(COLORS.dark),
        body: {
          backgroundColor: "var(--ing-bg)",
          color: "var(--ing-ink)",
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
        },
        "::selection": { background: "var(--ing-res-soft)", color: "var(--ing-ink)" },
      }),
    },
    MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: "none" } } },
    MuiButtonBase: {
      defaultProps: { disableRipple: true },
      styleOverrides: {
        root: {
          "&:focus-visible": {
            outline: "2px solid var(--ing-res)",
            outlineOffset: 2,
          },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 4,
          paddingInline: 14,
          minHeight: SIZE.control,
          fontFamily: MONO,
          fontWeight: 600,
          fontSize: 12.5,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          transition: "background-color .16s ease, border-color .16s ease, color .16s ease, transform .1s ease",
          "&:active": { transform: "scale(.985)" },
        },
        // Primary tactical CTA: solid phosphor/obsidian inversion with crisp 1px frame
        contained: {
          backgroundColor: "var(--ing-ink)",
          color: "var(--ing-on-ink)",
          border: "1px solid var(--ing-border-solid)",
          "&:hover": {
            backgroundColor: "var(--ing-res)",
            borderColor: "var(--ing-res)",
            color: "#FFFFFF",
          },
          "&.Mui-disabled": {
            backgroundColor: "var(--ing-well)",
            borderColor: "var(--ing-border)",
            color: "var(--ing-ink-55)",
            opacity: 0.65,
          },
        },
        // Secondary ingress.com framed button: transparent/dark fill + 1px solid border
        outlined: {
          border: "1px solid var(--ing-border-strong)",
          color: "var(--ing-ink)",
          backgroundColor: "transparent",
          "&:hover": {
            borderColor: "var(--ing-border-solid)",
            backgroundColor: "var(--ing-hover)",
          },
        },
        text: {
          color: "var(--ing-ink-75)",
          "&:hover": { backgroundColor: "var(--ing-hover)", color: "var(--ing-ink)" },
        },
        sizeLarge: { minHeight: 44, fontSize: 13.5, paddingInline: 20 },
        sizeSmall: { minHeight: SIZE.pill, paddingInline: 11, fontSize: 11.5 },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          color: "var(--ing-ink-75)",
          transition: "background-color .16s ease, color .16s ease, border-color .16s ease",
          "&:hover": { backgroundColor: "var(--ing-hover)", color: "var(--ing-ink)" },
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          fontFamily: MONO,
          textTransform: "uppercase",
          fontWeight: 600,
          fontSize: 12,
          borderRadius: 4,
          padding: "0 12px",
          minHeight: SIZE.pill,
          border: "1px solid var(--ing-border) !important",
          color: "var(--ing-ink-55)",
          "&.Mui-selected, &.Mui-selected:hover": {
            backgroundColor: "var(--ing-res-soft)",
            color: "var(--ing-res)",
            borderColor: "var(--ing-res) !important",
          },
        },
      },
    },
    MuiTooltip: {
      defaultProps: { enterDelay: 380 },
      styleOverrides: {
        tooltip: {
          fontFamily: MONO,
          fontSize: 11.5,
          fontWeight: 500,
          borderRadius: 4,
          padding: "5px 10px",
          backgroundColor: "var(--ing-ink)",
          color: "var(--ing-on-ink)",
          border: "1px solid var(--ing-border-solid)",
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          alignItems: "center",
          fontSize: 12.5,
          fontWeight: 500,
          padding: "6px 12px",
        },
        outlined: {
          border: "1px solid var(--ing-border)",
          borderLeftWidth: 3,
          "&.MuiAlert-colorSuccess": {
            backgroundColor: "var(--ing-enl-soft)",
            borderLeftColor: "var(--ing-enl)",
          },
          "&.MuiAlert-colorWarning": {
            backgroundColor: "var(--ing-warning-soft)",
          },
          "&.MuiAlert-colorError": {
            backgroundColor: "var(--ing-error-soft)",
          },
        },
      },
    },
    MuiSlider: {
      defaultProps: { size: "small" },
      styleOverrides: {
        root: { color: "var(--ing-res)", height: 3, padding: "11px 0" },
        rail: { backgroundColor: "var(--ing-border-strong)", opacity: 1, height: 2, borderRadius: 2 },
        track: { height: 3, border: "none", borderRadius: 2 },
        thumb: {
          width: 12,
          height: 18,
          borderRadius: 3,
          backgroundColor: "var(--ing-ink)",
          border: "1.5px solid var(--ing-res)",
          boxShadow: "none",
          "&:hover, &.Mui-active": { boxShadow: "0 0 0 4px var(--ing-res-soft)" },
          "&.Mui-focusVisible": { boxShadow: "0 0 0 4px var(--ing-res-soft)" },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          backgroundColor: "var(--ing-well)",
          fontFamily: MONO,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--ing-border-strong)", transition: "border-color .16s ease" },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "var(--ing-ink)" },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "var(--ing-res)", borderWidth: 1.5 },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: { fontFamily: MONO, fontWeight: 500, "&.Mui-focused": { color: "var(--ing-res)" } } },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: "var(--ing-ink-55)",
          "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "var(--ing-res)" },
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        root: { width: 42, height: 22, padding: 0 },
        switchBase: {
          padding: 3,
          "&.Mui-checked": {
            transform: "translateX(20px)",
            color: "#FFFFFF",
            "& + .MuiSwitch-track": { backgroundColor: "var(--ing-res)", borderColor: "var(--ing-res)", opacity: 1 },
          },
        },
        thumb: { width: 16, height: 16, borderRadius: 2, boxShadow: "none" },
        track: { borderRadius: 4, backgroundColor: "var(--ing-well)", border: "1px solid var(--ing-border-strong)", opacity: 1 },
      },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: 4, fontFamily: MONO, fontWeight: 600 } } },
    MuiListItemButton: { styleOverrides: { root: { borderRadius: 4 } } },
    MuiDivider: { styleOverrides: { root: { borderColor: "var(--ing-border)" } } },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: "var(--ing-panel-elevated)",
          borderRadius: 4,
          border: "1px solid var(--ing-border-strong)",
          boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          borderRadius: "4px !important",
          border: "1px solid var(--ing-border)",
          backgroundColor: "var(--ing-well)",
          boxShadow: "none",
          "&:before": { display: "none" },
        },
      },
    },
  },
});
