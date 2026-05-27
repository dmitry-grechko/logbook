const common = {
  width: 18,
  height: 18,
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function NavIcon({ id }: { id: string }) {
  if (id === "overview")
    return (
      <svg viewBox="0 0 20 20" {...common}>
        <rect x="2" y="2" width="7" height="9" />
        <rect x="11" y="2" width="7" height="5" />
        <rect x="11" y="9" width="7" height="9" />
        <rect x="2" y="13" width="7" height="5" />
      </svg>
    );
  if (id === "map")
    return (
      <svg viewBox="0 0 20 20" {...common}>
        <circle cx="10" cy="10" r="8" />
        <path d="M2 10h16M10 2c2.5 2.5 2.5 13.5 0 16M10 2c-2.5 2.5-2.5 13.5 0 16" />
      </svg>
    );
  if (id === "timeline")
    return (
      <svg viewBox="0 0 20 20" {...common}>
        <path d="M4 5h12M4 10h12M4 15h7" />
      </svg>
    );
  if (id === "wrap")
    return (
      <svg viewBox="0 0 20 20" {...common}>
        <path d="M10 2v3M10 15v3M2 10h3M15 10h3M4.5 4.5l2 2M13.5 13.5l2 2M4.5 15.5l2-2M13.5 6.5l2-2" />
        <circle cx="10" cy="10" r="3" />
      </svg>
    );
  if (id === "import")
    return (
      <svg viewBox="0 0 20 20" {...common}>
        <rect x="2" y="4" width="16" height="12" rx="1" />
        <path d="M2 6l8 6 8-6" />
      </svg>
    );
  if (id === "settings")
    return (
      <svg viewBox="0 0 20 20" {...common}>
        <circle cx="10" cy="10" r="2.5" />
        <path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.5 1.5M14.5 14.5L16 16M4 16l1.5-1.5M14.5 5.5L16 4" />
      </svg>
    );
  return null;
}
