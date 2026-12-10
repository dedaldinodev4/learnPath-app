import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("joins class names with a space", () => {
    expect(cn("a", "b")).toBe("a b");
  });

  it("skips false, null, undefined, and empty strings", () => {
    expect(cn("a", false, null, undefined, "", "b")).toBe("a b");
  });

  it("supports conditional classes", () => {
    const active = true;
    expect(cn("base", active && "on")).toBe("base on");
    expect(cn("base", !active && "on")).toBe("base");
  });

  it("returns an empty string for no classes", () => {
    expect(cn()).toBe("");
  });
});
