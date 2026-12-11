import type { CatalogIndex } from "./catalog";
import {
  DEFAULT_DISCOVERY_FILTERS,
  DEFAULT_SORT,
  DURATION_BUCKETS,
  SORT_OPTIONS,
  type DiscoveryFilters,
  type SortOption,
} from "./discovery";
import { DIFFICULTIES } from "./types";


export type RawSearchParams = Record<string, string | string[] | undefined>;

export const MAX_QUERY_LENGTH = 100;

function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}


function pickAllowed<T extends string>(raw: string[], allowed: readonly T[]): T[] {
  return allowed.filter((option) => raw.includes(option));
}


export function parseDiscoveryParams(
  params: RawSearchParams,
  index: CatalogIndex,
): { filters: DiscoveryFilters; sort: SortOption } {
  const query = (toArray(params.q)[0] ?? "").trim().slice(0, MAX_QUERY_LENGTH);
  const sortValue = toArray(params.sort)[0];
  const sort = SORT_OPTIONS.find((option) => option === sortValue) ?? DEFAULT_SORT;

  return {
    filters: {
      query,
      categoryIds: pickAllowed(
        toArray(params.category),
        index.catalog.categories.map((category) => category.id),
      ),
      difficulties: pickAllowed(toArray(params.difficulty), DIFFICULTIES),
      durations: pickAllowed(toArray(params.duration), DURATION_BUCKETS),
    },
    sort,
  };
}


export function serializeDiscoveryParams(
  filters: DiscoveryFilters,
  sort: SortOption = DEFAULT_SORT,
): URLSearchParams {
  const params = new URLSearchParams();
  const query = filters.query.trim();
  if (query !== DEFAULT_DISCOVERY_FILTERS.query)
    params.set("q", query);
  for (const id of filters.categoryIds) params.append("category", id);
  for (const difficulty of filters.difficulties) params.append("difficulty", difficulty);
  for (const duration of filters.durations) params.append("duration", duration);
  if (sort !== DEFAULT_SORT) 
    params.set("sort", sort);
  
  return params;
}
