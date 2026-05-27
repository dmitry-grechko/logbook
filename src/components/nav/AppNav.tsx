"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavIcon } from "./NavIcon";
import { useApp } from "@/components/providers/AppProvider";

const NAV = [
  { id: "overview", label: "Overview", href: "/overview" },
  { id: "map", label: "Map", href: "/map" },
  { id: "timeline", label: "Timeline", href: "/timeline" },
  { id: "wrap", label: "Year", href: "/wrap" },
  { id: "import", label: "Import", href: "/import" },
  { id: "settings", label: "Settings", href: "/settings" },
];

export function AppNav() {
  const pathname = usePathname();
  const { settings } = useApp();

  return (
    <nav className="nav" aria-label="Primary">
      <div className="nav__brand">
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M2 12 L9 9 L11 2 L13 3 L12 9 L18 12 L17 14 L11 12 L10 17 L12 18 L11 19 L7 17 L8 13 L3 14 Z" strokeLinejoin="round" />
        </svg>
        <span>Logbook</span>
      </div>
      <div className="nav__list" role="tablist">
        {NAV.map((n) => {
          const active = pathname === n.href;
          return (
            <Link
              key={n.id}
              href={n.href}
              role="tab"
              aria-selected={active}
              className={"nav__item" + (active ? " nav__item--active" : "")}
            >
              <NavIcon id={n.id} />
              <span>{n.label}</span>
            </Link>
          );
        })}
      </div>
      <div className="nav__foot">v0.4 · {settings.theme}</div>
    </nav>
  );
}
