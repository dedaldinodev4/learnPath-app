import { describe, expect, it } from "vitest";

import { formatDuration, pluralize } from "./format";

describe("formatDuration", () => {
  it("shows minutes under an hour", () => {
    expect(formatDuration(0)).toBe("0 min");
    expect(formatDuration(45)).toBe("45 min");
    expect(formatDuration(59)).toBe("59 min");
  });

  it("shows whole hours without minutes", () => {
    expect(formatDuration(60)).toBe("1h");
    expect(formatDuration(120)).toBe("2h");
  });

  it("shows hours and minutes", () => {
    expect(formatDuration(112)).toBe("1h 52m");
    expect(formatDuration(124)).toBe("2h 4m");
  });

  it("never shows negative time", () => {
    expect(formatDuration(-5)).toBe("0 min");
  });
});

describe("pluralize", () => {
  it("uses the singular for exactly one", () => {
    expect(pluralize(1, "lesson")).toBe("1 lesson");
  });

  it("uses the plural otherwise, including zero", () => {
    expect(pluralize(0, "course")).toBe("0 courses");
    expect(pluralize(8, "lesson")).toBe("8 lessons");
  });
});
