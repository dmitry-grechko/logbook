import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AppLayout from "./layout";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

describe("AppLayout", () => {
  it("renders nav and children", async () => {
    render(
      <AppLayout>
        <div>Page content</div>
      </AppLayout>,
    );
    await screen.findByText("Page content");
    expect(screen.getByText("Logbook")).toBeInTheDocument();
    expect(screen.getByText("Overview")).toBeInTheDocument();
  });
});
