import { describe, expect, it } from "vitest";
import { clampPercent } from "./percent";

describe("clampPercent", () => {
  it("passes whole numbers from 0 to 100 through", () => {
    expect(clampPercent(0)).toBe(0);
    expect(clampPercent(42)).toBe(42);
    expect(clampPercent(100)).toBe(100);
  });

  it("clamps out-of-range values", () => {
    expect(clampPercent(-5)).toBe(0);
    expect(clampPercent(150)).toBe(100);
    expect(clampPercent(Infinity)).toBe(100);
    expect(clampPercent(-Infinity)).toBe(0);
  });

  it("floors decimals so it never overstates", () => {
    expect(clampPercent(33.9)).toBe(33);
    expect(clampPercent(99.99)).toBe(99);
  }); 

  it("treats NaN as 0", () => {
    expect(clampPercent(Number.NaN)).toBe(0);
  });
});
