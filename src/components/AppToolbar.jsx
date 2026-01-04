import React from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useI18n } from "../contexts/I18nContext";
import { useUser } from "../contexts/UserContext";

export default function AppToolbar({ rightSlot }) {
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useI18n();
  const { currentUserId, setCurrentUserId, knownUsers } = useUser();

  return (
    <div className="app-toolbar">
      <div className="app-toolbar-left" />
      <div className="app-toolbar-right">
        {rightSlot}

        <div className="toolbar-controls">
          <label className="toolbar-label">
            {t("user_label")}:&nbsp;
            <select
              className="toolbar-select"
              value={currentUserId}
              onChange={(e) => setCurrentUserId(e.target.value)}
              aria-label={t("user_label")}
            >
              {knownUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </label>

          <label className="toolbar-label">
            {t("language")}:&nbsp;
            <select
              className="toolbar-select"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              aria-label={t("language")}
            >
              <option value="cs">CZ</option>
              <option value="en">EN</option>
            </select>
          </label>

          <button
            type="button"
            className="btn small"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={theme === "dark" ? t("theme_light") : t("theme_dark")}
          >
            {theme === "dark" ? t("theme_light") : t("theme_dark")}
          </button>
        </div>
      </div>
    </div>
  );
}
