import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { DemoBanner } from "./DemoBanner";

describe("DemoBanner", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("renders nothing outside demo mode", () => {
    const { container } = render(<DemoBanner />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders banner in demo mode", () => {
    vi.stubEnv("NEXT_PUBLIC_LOGBOOK_DEMO", "true");
    render(<DemoBanner />);
    expect(screen.getByRole("status")).toHaveTextContent("Demo mode");
  });
});
