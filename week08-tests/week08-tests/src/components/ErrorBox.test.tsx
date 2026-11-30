import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ErrorBox } from "./StateBox";

afterEach(cleanup);

describe("ErrorBox", () => {
  it("displays the error message", () => {
    render(
      <ErrorBox
        message="Failed to load projects"
        onRetry={() => {}}
      />,
    );

    expect(screen.getByRole("alert").textContent).toContain(
      "Failed to load projects",
    );
  });

  it("calls onRetry when Try again is clicked", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();

    render(
      <ErrorBox
        message="Failed to load projects"
        onRetry={onRetry}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Try again" }),
    );

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
