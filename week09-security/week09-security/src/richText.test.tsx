import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderRichText } from "./richText";

afterEach(cleanup);

describe("renderRichText", () => {
  it("shows HTML from the user as text, not as elements", () => {
    const { container } = render(
      <p>{renderRichText('<img src="x" onerror="alert(1)">')}</p>,
    );

    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toBe(
      '<img src="x" onerror="alert(1)">',
    );
  });

  it("makes **text** bold", () => {
    const { container } = render(
      <p>{renderRichText("a **b** c")}</p>,
    );

    expect(container.querySelector("strong")?.textContent).toBe("b");
  });

  it("converts new lines into br elements", () => {
    const { container } = render(
      <p>{renderRichText("first line\nsecond line")}</p>,
    );

    expect(container.querySelector("br")).not.toBeNull();
    expect(container.textContent).toBe("first linesecond line");
  });

  it("keeps plain text unchanged", () => {
    const { container } = render(
      <p>{renderRichText("Just ordinary text")}</p>,
    );

    expect(container.textContent).toBe("Just ordinary text");
    expect(container.querySelector("strong")).toBeNull();
    expect(container.querySelector("br")).toBeNull();
  });

  it("makes the remaining text bold after an unmatched opening marker", () => {
    const { container } = render(
      <p>{renderRichText("a **b")}</p>,
    );

    expect(container.querySelector("strong")?.textContent).toBe("b");
  });
});
