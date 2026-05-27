import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LoginLayout from "./layout";

describe("LoginLayout", () => {
  it("renders children", () => {
    render(
      <LoginLayout>
        <div>Sign in form</div>
      </LoginLayout>,
    );
    expect(screen.getByText("Sign in form")).toBeInTheDocument();
  });
});
