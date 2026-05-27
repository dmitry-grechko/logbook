"use client";

interface StatTileProps {
  label: string;
  value: string | number;
  unit?: string;
  sub?: string;
  big?: boolean;
}

export function StatTile({ label, value, unit, sub, big }: StatTileProps) {
  return (
    <div className={`stat-tile ${big ? "stat-tile--big" : ""}`}>
      <div className="stat-tile__label">{label}</div>
      <div className="stat-tile__value">
        <span className="stat-tile__num">{value}</span>
        {unit && <span className="stat-tile__unit">{unit}</span>}
      </div>
      {sub && <div className="stat-tile__sub">{sub}</div>}
    </div>
  );
}
