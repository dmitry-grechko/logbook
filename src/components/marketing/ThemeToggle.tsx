"use client";

import { useEffect, useState } from "react";
import type { ThemeId } from "@/lib/types";

const THEMES: { id: ThemeId; title: string; color: string }[] = [
  { id: "editorial", title: "Editorial", color: "#c2603a" },
  { id: "cockpit", title: "Cockpit", color: "#0a0e14" },
  { id: "premium", title: "Premium", color: "#4a5a7c" },
];

type ThemeToggleProps = {
  className?: string;
  dotClassName?: string;
};

export function ThemeToggle({ className = "lp__theme", dotClassName = "swatch-dot" }: ThemeToggleProps) {
  const [theme, setTheme] = useState<ThemeId>("editorial");

  useEffect(() => {
    const saved = (localStorage.getItem("logbook.theme") as ThemeId | null) ?? "editorial";
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);
  }, []);

  const paint = (next: ThemeId) => {
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("logbook.theme", next);
  };

  return (
    <div className={className} role="group" aria-label="Theme">
      {THEMES.map((t) => (
        <button
          key={t.id}
          type="button"
          data-theme={t.id}
          data-on={theme === t.id ? "true" : undefined}
          title={t.title}
          onClick={() => paint(t.id)}
        >
          <span className={dotClassName} style={{ background: t.color }} />
        </button>
      ))}
    </div>
  );
}
