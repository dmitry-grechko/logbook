"use client";

import { isDemoModeClient } from "@/lib/demo/config";

export function DemoBanner() {
  if (!isDemoModeClient()) return null;

  return (
    <div className="demo-banner" role="status">
      <span className="demo-banner__dot" aria-hidden="true" />
      Demo mode — sample flight data · auth required
    </div>
  );
}
