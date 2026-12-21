import CheckRounded from "@mui/icons-material/CheckRounded";
import KeyboardArrowDownRounded from "@mui/icons-material/KeyboardArrowDownRounded";
import LanguageRounded from "@mui/icons-material/LanguageRounded";
import ButtonBase from "@mui/material/ButtonBase";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Tooltip from "@mui/material/Tooltip";
import { useState } from "react";
import { LANGS, setLang, useLang, useT } from "../i18n";
import { MONO, SIZE } from "../theme";

/** Language menu framed in ingress.com's exact footer language toggle style (globe + label + chevron). */
export function LanguageSwitch() {
  const t = useT();
  const lang = useLang((s) => s.lang);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const current = LANGS.find((l) => l.value === lang)!;

  return (
    <>
      <Tooltip title={t("app.language")}>
        <ButtonBase
          onClick={(e) => setAnchor(e.currentTarget)}
          aria-label={`${t("app.language")}: ${current.label}`}
          aria-haspopup="menu"
          aria-expanded={!!anchor}
          sx={{
            height: SIZE.control,
            px: 1.25,
            gap: 0.625,
            borderRadius: "4px",
            bgcolor: "transparent",
            border: "1px solid var(--ing-border-strong)",
            color: "var(--ing-ink)",
            fontFamily: MONO,
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: "0.04em",
            transition: "background-color .16s ease, border-color .16s ease",
            "&:hover": { bgcolor: "var(--ing-hover)", borderColor: "var(--ing-border-solid)" },
          }}
        >
          <LanguageRounded sx={{ fontSize: 16, color: "var(--ing-ink-75)" }} />
          <span lang={current.tag}>{current.short}</span>
          <KeyboardArrowDownRounded sx={{ fontSize: 16, color: "var(--ing-ink-55)", ml: -0.25 }} />
        </ButtonBase>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { mt: 0.75, minWidth: 176, p: 0.5 } } }}
      >
        {LANGS.map((l) => (
          <MenuItem
            key={l.value}
            lang={l.tag}
            selected={l.value === lang}
            onClick={() => {
              setLang(l.value);
              setAnchor(null);
            }}
            sx={{
              borderRadius: "3px",
              fontFamily: MONO,
              fontSize: 13,
              fontWeight: l.value === lang ? 700 : 400,
              color: l.value === lang ? "var(--ing-ink)" : "var(--ing-ink-75)",
              "&:hover": { bgcolor: "var(--ing-hover)", color: "var(--ing-ink)" },
              "&.Mui-selected, &.Mui-selected:hover": { bgcolor: "var(--ing-res-soft)", color: "var(--ing-res)" },
            }}
          >
            <ListItemText slotProps={{ primary: { sx: { fontFamily: "inherit", fontSize: "inherit", fontWeight: "inherit" } } }}>{l.label}</ListItemText>
            <ListItemIcon sx={{ minWidth: "0 !important", ml: 2, color: "inherit" }}>{l.value === lang && <CheckRounded fontSize="small" />}</ListItemIcon>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
