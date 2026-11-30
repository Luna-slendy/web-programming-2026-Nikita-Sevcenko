import { describe, expect, it } from "vitest";
import { filterProjects } from "./projectFilter";
import type { Project } from "./types";

function project(id: string, status: Project["status"]): Project {
  return {
    id,
    title: `Project ${id}`,
    description: "Test project",
    category: "Frontend",
    status,
    dueDate: "2026-12-01",
    progress: 50,
  };
}

const projects = [
  project("a", "active"),
  project("b", "done"),
  project("c", "active"),
];

describe("filterProjects", () => {
  it("returns every project for 'all'", () => {
    expect(filterProjects(projects, "all")).toHaveLength(3);
  });

  it("returns only active projects for 'active'", () => {
    expect(
      filterProjects(projects, "active").map((item) => item.id),
    ).toEqual(["a", "c"]);
  });

  it("returns only completed projects for 'done'", () => {
    expect(
      filterProjects(projects, "done").map((item) => item.id),
    ).toEqual(["b"]);
  });

  it("returns an empty array when there are no matching projects", () => {
    const activeProjects = [project("a", "active")];

    expect(filterProjects(activeProjects, "done")).toEqual([]);
  });

  it("returns an empty array when the input is empty", () => {
    expect(filterProjects([], "all")).toEqual([]);
  });
});
