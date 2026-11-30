import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ProjectFilters from "./ProjectFilters";

afterEach(cleanup);

describe("ProjectFilters", () => {
  it("marks the current filter as pressed", () => {
    render(
      <ProjectFilters
        value="active"
        onChange={() => {}}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Active" }).getAttribute("aria-pressed"),
    ).toBe("true");

    expect(
      screen.getByRole("button", { name: "All projects" }).getAttribute("aria-pressed"),
    ).toBe("false");
  });

  it("calls onChange with the clicked filter", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    render(
      <ProjectFilters
        value="all"
        onChange={onChange}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Completed" }),
    );

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("done");
  });
});
