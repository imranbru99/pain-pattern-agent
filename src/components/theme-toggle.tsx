"use client";

import { useEffect, useState } from "react";

const KEY = "hourmark-theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    setTheme(current);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(KEY, next);
    setTheme(next);
  }

  return (
    <button type="button" className="btn btn-ghost" onClick={toggle} aria-pressed={theme === "dark"}>
      {theme === "dark" ? "Newsprint" : "Ink"}
    </button>
  );
}
