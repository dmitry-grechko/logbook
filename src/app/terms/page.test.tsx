import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import TermsPage from "./page";

describe("TermsPage", () => {
  it("renders terms content for SEO", () => {
    render(<TermsPage />);
    expect(screen.getByRole("heading", { level: 1, name: /A short, friendly contract/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /1\. Who's agreeing to what/i })).toBeInTheDocument();
  });
});
