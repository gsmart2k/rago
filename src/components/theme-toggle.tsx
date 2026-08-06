"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

const THEME_KEY = "rago_theme";

function applyTheme(theme: "light" | "dark") {
  document.documentElement.dataset.theme = theme;
  window.localStorage.setItem(THEME_KEY, theme);
}

export function ThemeToggle({ className }: { className?: string }) {
  // Default to dark (the brand's primary theme) until the client-only
  // bootstrap script's choice is read on mount — avoids a hydration
  // mismatch, since the actual value only lives in localStorage/the DOM.
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    // Reads the DOM attribute the no-FOUC bootstrap script (layout.tsx) set
    // before paint — this can't be the initial useState value since that
    // script runs client-only, outside React.
    const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(current);
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className={className}
    >
      {theme === "dark" ? <Sun className="h-4 w-4" strokeWidth={1.75} /> : <Moon className="h-4 w-4" strokeWidth={1.75} />}
    </button>
  );
}
