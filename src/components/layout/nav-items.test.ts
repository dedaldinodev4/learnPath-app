import { describe, expect, it } from "vitest";
import { NAV_ITEMS, isActiveRoute } from "./nav-items";

const item = (label: string) => NAV_ITEMS.find((i) => i.label === label)!;

describe("isActiveRoute", () => {
  it("matches the exact route", () => {
    expect(isActiveRoute("/dashboard", item("Dashboard"))).toBe(true);
  });

  it("matches nested routes", () => {
    expect(isActiveRoute("/paths/frontend-starter", item("Paths"))).toBe(true);
  });

  it("only matches on a path boundary", () => {
    expect(isActiveRoute("/dashboards", item("Dashboard"))).toBe(false);
    expect(isActiveRoute("/pathsfoo", item("Paths"))).toBe(false);
  });

  it("highlights Explore for course pages and My Learning for the lesson player", () => {
    expect(isActiveRoute("/courses/web-foundations", item("Explore"))).toBe(true);
    expect(isActiveRoute("/learn/web-foundations/web-foundations-m1-l1", item("My Learning"))).toBe(true);
  });

  it("does not highlight unrelated items", () => {
    expect(isActiveRoute("/notes", item("Paths"))).toBe(false);
    expect(isActiveRoute("/courses/web-foundations", item("My Learning"))).toBe(false);
  });
});

describe("NAV_ITEMS", () => {
  it("has unique hrefs and labels", () => {
    expect(new Set(NAV_ITEMS.map((i) => i.href)).size).toBe(NAV_ITEMS.length);
    expect(new Set(NAV_ITEMS.map((i) => i.label)).size).toBe(NAV_ITEMS.length);
  });

  it("has at least one available item", () => {
    expect(NAV_ITEMS.some((i) => i.available)).toBe(true);
  });
});
