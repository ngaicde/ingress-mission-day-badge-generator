import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlined from "@mui/icons-material/LightModeOutlined";
import SettingsBrightnessOutlined from "@mui/icons-material/SettingsBrightnessOutlined";
import { useColorScheme } from "@mui/material/styles";
import { useT } from "../i18n";
import { SegmentedControl } from "./SegmentedControl";

/** Light / System / Dark selector using StyleMoth's flat segmented pill. */
export function ThemeModeSwitch() {
  const { mode, setMode } = useColorScheme();
  const t = useT();
  if (!mode) return null;
  return (
    <SegmentedControl
      aria-label={t("theme.label")}
      size="sm"
      iconOnly
      value={mode}
      onChange={setMode}
      options={[
        { value: "light", "aria-label": t("theme.light"), title: t("theme.light"), label: <LightModeOutlined /> },
        { value: "system", "aria-label": t("theme.system"), title: t("theme.system"), label: <SettingsBrightnessOutlined /> },
        { value: "dark", "aria-label": t("theme.dark"), title: t("theme.dark"), label: <DarkModeOutlined /> },
      ]}
    />
  );
}
