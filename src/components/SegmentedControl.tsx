import Box from "@mui/material/Box";
import type { ReactNode } from "react";
import { MONO } from "../theme";

export type SegmentedOption<T extends string> = {
  value: T;
  label: ReactNode;
  "aria-label"?: string;
  title?: string;
};

/**
 * Ingress tactical segmented switch: crisp 4px framed track with high-contrast inverted active segment
 * (#EEF0E3 on #0F0F0F in dark mode; #0F0F0F on #EEF0E3 in light mode) and keyboard arrow navigation.
 */
export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  "aria-label": ariaLabel,
  fullWidth = false,
  size = "md",
  iconOnly = false,
}: {
  value: T;
  onChange: (v: T) => void;
  options: SegmentedOption<T>[];
  "aria-label": string;
  fullWidth?: boolean;
  size?: "sm" | "md";
  iconOnly?: boolean;
}) {
  const height = size === "sm" ? 28 : 32;

  const onKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % options.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + options.length) % options.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = options.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(options[next].value);
    const parent = (e.currentTarget as HTMLElement).parentElement;
    const buttons = parent?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    buttons?.[next]?.focus();
  };

  return (
    <Box
      role="radiogroup"
      aria-label={ariaLabel}
      sx={{
        display: fullWidth ? "flex" : "inline-flex",
        width: fullWidth ? "100%" : "auto",
        alignItems: "center",
        gap: "2px",
        p: "3px",
        borderRadius: "4px",
        bgcolor: "var(--ing-well)",
        border: "1px solid var(--ing-border-strong)",
        flex: "none",
      }}
    >
      {options.map((opt, idx) => {
        const active = opt.value === value;
        return (
          <Box
            key={opt.value}
            component="button"
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={opt["aria-label"]}
            title={opt.title}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => onKeyDown(e, idx)}
            sx={{
              flex: fullWidth ? 1 : "none",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.5,
              height,
              minWidth: iconOnly ? 32 : 0,
              px: iconOnly ? 0 : size === "sm" ? 1 : 1.5,
              border: 0,
              borderRadius: "2px",
              cursor: "pointer",
              fontFamily: MONO,
              fontSize: size === "sm" ? 11 : 12,
              fontWeight: active ? 700 : 500,
              letterSpacing: iconOnly ? 0 : "0.06em",
              textTransform: iconOnly ? "none" : "uppercase",
              lineHeight: 1,
              whiteSpace: "nowrap",
              userSelect: "none",
              bgcolor: active ? "var(--ing-ink)" : "transparent",
              color: active ? "var(--ing-on-ink)" : "var(--ing-ink-55)",
              transition: "background-color .14s ease, color .14s ease",
              "&:hover": { color: active ? "var(--ing-on-ink)" : "var(--ing-ink)" },
              "&:focus-visible": { outline: "2px solid var(--ing-res)", outlineOffset: 1 },
              "& svg": { fontSize: 16, display: "block" },
            }}
          >
            {opt.label}
          </Box>
        );
      })}
    </Box>
  );
}
