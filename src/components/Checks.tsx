import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import type { Check } from "../lib/scene";

export function Checks({ checks }: { checks: Check[] }) {
  if (!checks.length) return null;
  return (
    <Stack spacing={0.875}>
      {checks.map((c) => (
        <Alert key={c.id} severity={c.level === "ok" ? "success" : c.level === "warn" ? "warning" : "error"} variant="outlined" sx={{ fontSize: 12.5 }}>
          <strong>{c.label}</strong>
          {c.detail && <div style={{ opacity: 0.85, fontWeight: 400 }}>{c.detail}</div>}
        </Alert>
      ))}
    </Stack>
  );
}
