import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { usePathname } from "next/navigation";
import { AppProvider } from "@/components/providers/AppProvider";
import { AppNav } from "./AppNav";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className} {...rest}>
      {children}
    </a>
  ),
}));

function renderNav(pathname = "/") {
  vi.mocked(usePathname).mockReturnValue(pathname);
  return render(
    <AppProvider>
      <AppNav />
    </AppProvider>,
  );
}

describe("AppNav", () => {
  it("renders navigation links", () => {
    renderNav();
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(screen.getByText("Map")).toBeInTheDocument();
    expect(screen.getByText("Timeline")).toBeInTheDocument();
    expect(screen.getByText("Year")).toBeInTheDocument();
    expect(screen.getByText("Import")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();
  });

  it("marks active link based on pathname", () => {
    renderNav("/map");
    const mapLink = screen.getByText("Map").closest("a");
    expect(mapLink).toHaveClass("nav__item--active");
    const overviewLink = screen.getByText("Overview").closest("a");
    expect(overviewLink).not.toHaveClass("nav__item--active");
  });
});
