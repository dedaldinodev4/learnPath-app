import { describe, expect, it } from "vitest";

import { catalogIndex } from "@/data/catalog";
import { DEFAULT_DISCOVERY_FILTERS } from "./discovery";

import {
  MAX_QUERY_LENGTH,
  parseDiscoveryParams,
  serializeDiscoveryParams,
} from "./discovery-params";

const parse = (params: Parameters<typeof parseDiscoveryParams>[0]) =>
  parseDiscoveryParams(params, catalogIndex);

describe("parseDiscoveryParams", () => {
  it("returns the defaults for an empty URL", () => {
    expect(parse({})).toEqual({ filters: DEFAULT_DISCOVERY_FILTERS, sort: "recommended" });
  });

  it("reads single and repeated values", () => {
    const { filters, sort } = parse({
      q: "web",
      category: ["design", "software-development"],
      difficulty: "beginner",
      duration: "under-2h",
      sort: "shortest",
    });
    expect(filters.query).toBe("web");
    expect(filters.categoryIds).toEqual(["software-development", "design"]);
    expect(filters.difficulties).toEqual(["beginner"]);
    expect(filters.durations).toEqual(["under-2h"]);
    expect(sort).toBe("shortest");
  });

  it("ignores unknown categories, difficulties, durations, and sorts", () => {
    const { filters, sort } = parse({
      category: ["nope", "design"],
      difficulty: ["expert"],
      duration: ["forever"],
      sort: "random",
    });
    expect(filters.categoryIds).toEqual(["design"]);
    expect(filters.difficulties).toEqual([]);
    expect(filters.durations).toEqual([]);
    expect(sort).toBe("recommended");
  });

  it("deduplicates values and puts them in canonical order", () => {
    const { filters } = parse({ difficulty: ["advanced", "beginner", "advanced"] });
    expect(filters.difficulties).toEqual(["beginner", "advanced"]);
  });

  it("trims the query, caps its length, and uses the first of repeated values", () => {
    expect(parse({ q: "  react  " }).filters.query).toBe("react");
    expect(parse({ q: ["first", "second"] }).filters.query).toBe("first");
    expect(parse({ q: "a".repeat(500) }).filters.query).toHaveLength(MAX_QUERY_LENGTH);
  });

  it("keeps odd text as plain text", () => {
    expect(parse({ q: "<script>alert(1)</script>" }).filters.query).toBe("<script>alert(1)</script>");
  });
});

describe("serializeDiscoveryParams", () => {
  it("produces an empty string for defaults", () => {
    expect(serializeDiscoveryParams(DEFAULT_DISCOVERY_FILTERS, "recommended").toString()).toBe("");
  });

  it("writes only what is set, repeating multi-value filters", () => {
    const qs = serializeDiscoveryParams(
      { query: "web dev", categoryIds: ["design", "data-ai"], difficulties: ["beginner"], durations: [] },
      "title",
    ).toString();
    expect(qs).toBe("q=web+dev&category=design&category=data-ai&difficulty=beginner&sort=title");
  });

  it("omits a blank query", () => {
    expect(serializeDiscoveryParams({ ...DEFAULT_DISCOVERY_FILTERS, query: "   " }).has("q")).toBe(false);
  });

  it("round-trips through parse", () => {
    const original = parse({
      q: "data",
      category: ["data-ai", "design"],
      difficulty: ["intermediate", "beginner"],
      duration: "2h-plus",
      sort: "newest",
    });
    const qs = serializeDiscoveryParams(original.filters, original.sort);
    const params: Record<string, string[]> = {};
    for (const [key, value] of qs) (params[key] ??= []).push(value);
    expect(parse(params)).toEqual(original);
  });
});
