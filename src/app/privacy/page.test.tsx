import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PrivacyPage from "./page";

describe("PrivacyPage", () => {
  it("renders privacy content for SEO", () => {
    render(<PrivacyPage />);
    expect(screen.getByRole("heading", { level: 1, name: /What we see, what we don't/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /2\. How Gmail access works/i })).toBeInTheDocument();
  });
});
