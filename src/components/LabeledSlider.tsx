import Box from "@mui/material/Box";
import InputBase from "@mui/material/InputBase";
import Slider from "@mui/material/Slider";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";
import { useT } from "../i18n";
import { MONO } from "../theme";

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  display?: (v: number) => string;
  parse?: (s: string) => number;
  onChange: (v: number) => void;
  onCommit?: () => void;
  onReset?: () => void;
};

/** Tactical slider with mono label and 4px framed editable numeric readout. Double-click label to reset. */
export function LabeledSlider(p: Props) {
  const t = useT();
  const fmt = (v: number) => (p.display ? p.display(v) : String(Math.round(v * 100) / 100));
  const [draft, setDraft] = useState(fmt(p.value));
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (!editing) setDraft(fmt(p.value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.value, editing]);

  const commitDraft = () => {
    setEditing(false);
    const n = p.parse ? p.parse(draft) : Number(draft);
    if (Number.isFinite(n)) {
      p.onChange(Math.min(p.max, Math.max(p.min, n)));
      p.onCommit?.();
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
        <Typography
          onDoubleClick={p.onReset}
          title={p.onReset ? t("slider.resetHint") : undefined}
          sx={{
            fontFamily: MONO,
            fontSize: 11.5,
            fontWeight: 500,
            color: "var(--ing-ink-75)",
            userSelect: "none",
            cursor: p.onReset ? "pointer" : "default",
            "&:hover": p.onReset ? { color: "var(--ing-ink)" } : undefined,
          }}
        >
          {p.label}
        </Typography>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.375,
            px: 1,
            height: 26,
            borderRadius: "4px",
            bgcolor: "var(--ing-well)",
            border: "1px solid var(--ing-border-strong)",
            transition: "border-color .16s ease",
            "&:focus-within": { borderColor: "var(--ing-res)" },
          }}
        >
          <InputBase
            value={draft}
            onFocus={() => setEditing(true)}
            onChange={(e) => setDraft(e.target.value.replace(/[^\d.\-]/g, ""))}
            onBlur={commitDraft}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
            slotProps={{ input: { "aria-label": t("slider.value", { label: p.label }), inputMode: "decimal", style: { textAlign: "right", padding: 0 } } }}
            sx={{ width: 44, fontFamily: MONO, fontSize: 11.5, fontWeight: 600, color: "var(--ing-ink)", fontVariantNumeric: "tabular-nums" }}
          />
          {p.suffix && (
            <Typography sx={{ fontFamily: MONO, fontSize: 10.5, color: "var(--ing-ink-55)" }}>{p.suffix}</Typography>
          )}
        </Box>
      </Box>
      <Slider
        value={p.value}
        min={p.min}
        max={p.max}
        step={p.step ?? 1}
        onChange={(_, v) => p.onChange(v as number)}
        onChangeCommitted={() => p.onCommit?.()}
        aria-label={p.label}
        sx={{ mt: 0.25 }}
      />
    </Box>
  );
}
