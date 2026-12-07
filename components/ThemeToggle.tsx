"use client";
import { Icon } from "./Icon";

export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* Theme works without storage. */
    }
  }
  return (
    <button
      type="button"
      className="icon-button theme-toggle"
      onClick={toggle}
      aria-label="Toggle light or dark theme"
    >
      <span className="dark-icon">
        <Icon name="sun" />
      </span>
      <span className="light-icon">
        <Icon name="moon" />
      </span>
    </button>
  );
}
