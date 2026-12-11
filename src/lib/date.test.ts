import { describe, expect, it } from "vitest";
import { formatShortDate } from "./date";

const now = new Date(2026, 11, 8, 12, 0, 0);
const local = (y: number, m: number, d: number) => new Date(y, m, d, 12, 0, 0).toISOString();

describe("formatShortDate", () => {
  it("omits the year within the current year", () => {
    expect(formatShortDate(local(2026, 11, 8), now)).toBe("Dec 8");
    expect(formatShortDate(local(2026, 0, 1), now)).toBe("Jan 1");
  });

  it("includes the year for other years", () => {
    expect(formatShortDate(local(2025, 11, 31), now)).toBe("Dec 31, 2025");
    expect(formatShortDate(local(2027, 0, 2), now)).toBe("Jan 2, 2027");
  });

  it("returns an empty string for an invalid date", () => {
    expect(formatShortDate("not a date", now)).toBe("");
  }); 
});
