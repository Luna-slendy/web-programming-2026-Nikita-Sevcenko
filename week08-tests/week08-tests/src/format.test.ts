import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { daysUntil } from "./format";

describe("daysUntil", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 16, 12, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns 0 for today", () => {
    expect(daysUntil("2026-11-16")).toBe(0);
  });

  it("counts days into the future", () => {
    expect(daysUntil("2026-11-20")).toBe(4);
  });

  it("returns a negative number for a past date", () => {
    expect(daysUntil("2026-11-14")).toBe(-2);
  });

  it("calculates days across a month boundary", () => {
    expect(daysUntil("2026-12-01")).toBe(15);
  });

  it("ignores the current time of day", () => {
    vi.setSystemTime(new Date(2026, 10, 16, 23, 59));

    expect(daysUntil("2026-11-17")).toBe(1);
  });
});
