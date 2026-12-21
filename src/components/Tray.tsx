import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";
import type { ReactNode } from "react";
import { MONO } from "../theme";

/**
 * Ingress tactical module frame: sharp 6px obsidian/paper panel with 1px architectural hairline border.
 */
export function Tray({
  children,
  sx,
  component = "div",
  "aria-label": ariaLabel,
}: {
  children: ReactNode;
  sx?: SxProps<Theme>;
  component?: React.ElementType;
  "aria-label"?: string;
}) {
  return (
    <Box
      component={component}
      aria-label={ariaLabel}
      sx={[
        {
          bgcolor: "var(--ing-panel)",
          border: "1px solid var(--ing-border)",
          borderRadius: "6px",
          p: 1.25,
          minHeight: 0,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {children}
    </Box>
  );
}

/** Inner recessed module block inside a Tray with crisp 4px corners and hairline framing. */
export function InsetCard({ children, sx, className }: { children: ReactNode; sx?: SxProps<Theme>; className?: string }) {
  return (
    <Box
      className={className}
      sx={[
        {
          bgcolor: "var(--ing-panel-elevated)",
          borderRadius: "4px",
          border: "1px solid var(--ing-border)",
          minWidth: 0,
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {children}
    </Box>
  );
}

/** Ingress tactical status tag with optional faction indicator square (RES blue or ENL green). */
export function EyebrowPill({
  children,
  dot = true,
  tone = "res",
  className,
  sx,
}: {
  children: ReactNode;
  dot?: boolean;
  tone?: "res" | "enl";
  className?: string;
  sx?: SxProps<Theme>;
}) {
  return (
    <Box
      component="span"
      className={className}
      sx={[
        {
          display: "inline-flex",
          alignItems: "center",
          gap: 0.75,
          px: 1,
          py: 0.375,
          borderRadius: "3px",
          bgcolor: "var(--ing-well)",
          border: "1px solid var(--ing-border)",
          color: "var(--ing-ink-75)",
          fontFamily: MONO,
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          lineHeight: "15px",
          whiteSpace: "nowrap",
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {dot && (
        <Box
          component="span"
          aria-hidden="true"
          sx={{
            width: 6,
            height: 6,
            borderRadius: "1px",
            bgcolor: tone === "enl" ? "var(--ing-enl)" : "var(--ing-res)",
            flex: "none",
          }}
        />
      )}
      {children}
    </Box>
  );
}

/** Monospace telemetry / spec readout chip. */
export function TokenChip({ children, sx }: { children: ReactNode; sx?: SxProps<Theme> }) {
  return (
    <Box
      component="span"
      sx={[
        {
          display: "inline-flex",
          alignItems: "center",
          px: 0.875,
          py: 0.25,
          borderRadius: "3px",
          bgcolor: "var(--ing-well)",
          border: "1px solid var(--ing-border)",
          color: "var(--ing-ink-75)",
          fontFamily: MONO,
          fontSize: 11,
          fontWeight: 500,
          letterSpacing: "0.03em",
          lineHeight: "15px",
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {children}
    </Box>
  );
}
