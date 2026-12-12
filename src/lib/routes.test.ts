import { describe, expect, it } from "vitest";
import { routes } from "./routes";

describe("routes", () => {
  it("builds course and lesson URLs", () => {
    expect(routes.course("web-foundations")).toBe("/courses/web-foundations");
    expect(routes.lesson("web-foundations", "web-foundations-m1-l1")).toBe(
      "/learn/web-foundations/web-foundations-m1-l1",
    );
  });
}); 
