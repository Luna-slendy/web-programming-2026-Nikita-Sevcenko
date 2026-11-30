import { describe, expect, it } from "vitest";
import { validate, type FormValues } from "./validation";

const valid: FormValues = {
  title: "Portfolio",
  description: "A small portfolio site",
  category: "Frontend",
  dueDate: "2026-12-01",
  progress: "40",
};

describe("validate", () => {
  it("accepts a valid form and builds a project", () => {
    const result = validate(valid);

    expect(result.ok).toBe(true);

    if (!result.ok) {
      throw new Error("Expected valid form data");
    }

    expect(result.project.title).toBe("Portfolio");
    expect(result.project.progress).toBe(40);
    expect(result.project.status).toBe("active");
  });

  it("rejects a title shorter than 3 characters", () => {
    const result = validate({ ...valid, title: "ab" });

    expect(result).toEqual({
      ok: false,
      errors: {
        title: "Title must be at least 3 characters.",
      },
    });
  });

  it("accepts a title with exactly 3 characters", () => {
    const result = validate({ ...valid, title: "App" });

    expect(result.ok).toBe(true);
  });

  it("sets project status to done when progress is 100", () => {
    const result = validate({ ...valid, progress: "100" });

    expect(result.ok).toBe(true);

    if (!result.ok) {
      throw new Error("Expected valid form data");
    }

    expect(result.project.status).toBe("done");
    expect(result.project.progress).toBe(100);
  });

  it("rejects a description longer than 200 characters", () => {
    const result = validate({
      ...valid,
      description: "A".repeat(201),
    });

    expect(result.ok).toBe(false);

    if (result.ok) {
      throw new Error("Expected invalid form data");
    }

    expect(result.errors.description).toBe(
      "Description must not exceed 200 characters.",
    );
  });

  it("rejects an unknown category", () => {
    const result = validate({
      ...valid,
      category: "Python",
    });

    expect(result.ok).toBe(false);

    if (result.ok) {
      throw new Error("Expected invalid form data");
    }

    expect(result.errors.category).toBe(
      "Please select a valid category.",
    );
  });

  it.each(["", "-1", "101", "50.5", "abc"])(
    "rejects invalid progress value: %s",
    (progress) => {
      const result = validate({ ...valid, progress });

      expect(result.ok).toBe(false);

      if (result.ok) {
        throw new Error("Expected invalid form data");
      }

      expect(result.errors.progress).toBe(
        "Progress must be an integer from 0 to 100.",
      );
    },
  );
});
