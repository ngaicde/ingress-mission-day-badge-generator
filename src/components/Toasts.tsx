import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import ErrorRounded from "@mui/icons-material/ErrorRounded";
import InfoRounded from "@mui/icons-material/InfoRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Slide from "@mui/material/Slide";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useT } from "../i18n";
import { dismissToast, useStore } from "../lib/store";
import { MONO } from "../theme";

/** Stacked tactical notifications modeled on ingress.com's framed alert bar. */
export function Toasts() {
  const tr = useT();
  const toasts = useStore((s) => s.toasts);
  return (
    <Stack
      spacing={1}
      role="status"
      data-layer="toasts"
      aria-live="polite"
      sx={{ position: "fixed", zIndex: (th) => th.zIndex.snackbar, right: 16, bottom: 16, left: { xs: 16, sm: "auto" }, maxWidth: { sm: 440 } }}
    >
      {toasts.map((t) => {
        const Icon = t.kind === "error" ? ErrorRounded : t.kind === "success" ? CheckCircleRounded : InfoRounded;
        return (
          <Slide key={t.id} direction="up" in mountOnEnter>
            <Box
              sx={(th) => ({
                display: "flex",
                alignItems: "center",
                gap: 1.25,
                pl: 1.5,
                pr: 1,
                py: 0.875,
                borderRadius: "4px",
                bgcolor: "var(--ing-panel-elevated)",
                color: "var(--ing-ink)",
                border: "1px solid var(--ing-border-strong)",
                borderLeftWidth: 3,
                borderLeftColor: t.kind === "error" ? "error.main" : t.kind === "success" ? "var(--ing-enl)" : "var(--ing-res)",
                boxShadow: "0 12px 32px rgba(0,0,0,.22)",
                ...th.applyStyles("dark", { boxShadow: "0 12px 32px rgba(0,0,0,.65)" }),
              })}
            >
              <Icon sx={{ fontSize: 18, color: t.kind === "error" ? "error.main" : t.kind === "success" ? "var(--ing-enl)" : "var(--ing-res)" }} />
              <Typography sx={{ flex: 1, fontFamily: MONO, fontWeight: 500, fontSize: 12.5, py: 0.5 }}>
                {t.text}
              </Typography>
              {t.action && (
                <Button
                  size="small"
                  onClick={() => {
                    t.action!.run();
                    dismissToast(t.id);
                  }}
                  variant="contained"
                  sx={{ minHeight: 28, px: 1.25, fontSize: 11.5 }}
                >
                  {t.action.label}
                </Button>
              )}
              <IconButton size="small" aria-label={tr("toast.dismiss")} onClick={() => dismissToast(t.id)} sx={{ width: 28, height: 28 }}>
                <CloseRounded sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          </Slide>
        );
      })}
    </Stack>
  );
}
