"use client";

import { useId, useOptimistic, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

import { cn } from "@/lib/cn";
import {
  DEFAULT_DISCOVERY_FILTERS,
  DURATION_BUCKETS,
  SORT_OPTIONS,
  countActiveFilters,
  hasActiveFilters,
  type DiscoveryFilters,
  type FacetCounts,
  type SortOption,
} from "@/domain/discovery";
import { serializeDiscoveryParams } from "@/domain/discovery-params";
import { DIFFICULTIES, type Category } from "@/domain/types";
import { DIFFICULTY_LABELS, DURATION_LABELS, SORT_LABELS } from "../utils/labels";

interface ExploreFiltersProps {
  filters: DiscoveryFilters;
  sort: SortOption;
  counts: FacetCounts;
  categories: readonly Category[];
}

interface FilterState {
  filters: DiscoveryFilters;
  sort: SortOption;
}

interface FacetOption<T extends string> {
  value: T;
  label: string;
  count: number;
}

function FacetGroup<T extends string>({
  legend,
  options,
  selected,
  onToggle,
}: {
  legend: string;
  options: readonly FacetOption<T>[];
  selected: readonly T[];
  onToggle: (value: T) => void;
}) {
  const groupId = useId();

  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-sm font-medium text-foreground">{legend}</legend>
      {options.map((option) => {
        const checked = selected.includes(option.value);
        // An option that would show nothing is disabled, unless it is already selected.
        const disabled = option.count === 0 && !checked;
        const countId = `${groupId}-${option.value}-count`;
        return (
          <div
            key={option.value}
            className={cn(
              "flex min-h-9 items-center gap-3 text-sm",
              disabled ? "text-foreground-muted" : "text-foreground-secondary",
            )}
          >
            {/* The label holds only the option name; the count is its description. */}
            <label className="flex flex-1 items-center gap-3 self-stretch">
              <input
                type="checkbox"
                className="size-4 accent-accent"
                checked={checked}
                disabled={disabled}
                aria-describedby={countId}
                onChange={() => onToggle(option.value)}
              />
              {option.label}
            </label>
            <span id={countId} className="tabular-nums text-foreground-muted">
              {option.count}
              <span className="sr-only">
                {" "}
                matching {option.count === 1 ? "course" : "courses"}
              </span>
            </span>
          </div>
        );
      })}
    </fieldset>
  );
}


export function ExploreFilters({ filters, sort, counts, categories }: ExploreFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const panelId = useId();
  const [, startTransition] = useTransition();
  const [state, setOptimistic] = useOptimistic<FilterState>({ filters, sort });
  const [panelOpen, setPanelOpen] = useState(false);


  const [text, setText] = useState(filters.query);
  const [syncedQuery, setSyncedQuery] = useState(filters.query);
  if (filters.query !== syncedQuery) {
    setSyncedQuery(filters.query);
    setText(filters.query);
  }

  function apply(next: FilterState) {
    const queryString = serializeDiscoveryParams(next.filters, next.sort).toString();
    startTransition(() => {
      setOptimistic(next);
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    });
  }

  /** Toggles a value and keeps the list in canonical order. */
  function toggle<T extends string>(current: readonly T[], value: T, all: readonly T[]): T[] {
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    return all.filter((option) => next.includes(option));
  }

  const categoryIds = categories.map((category) => category.id);
  const active = state.filters;
  const activeCount = countActiveFilters(active);

  return (
    <div className="flex flex-col gap-4">
      <Button
        variant="secondary"
        className="lg:hidden"
        aria-expanded={panelOpen}
        aria-controls={panelId}
        onClick={() => setPanelOpen((open) => !open)}
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Filters
        {activeCount > 0 && (
          <Badge variant="accent">
            {activeCount}
            <span className="sr-only"> active</span>
          </Badge>
        )}
      </Button>

      <div
        id={panelId}
        className={cn("flex-col gap-6 lg:flex", panelOpen ? "flex" : "hidden")}
      >
        <form
          role="search"
          className="flex flex-col gap-1.5"
          onSubmit={(event) => {
            event.preventDefault();
            apply({ filters: { ...active, query: text.trim() }, sort: state.sort });
          }}
        >
          <Label htmlFor="explore-search">Search courses</Label>
          <div className="flex gap-2">
            <Input
              id="explore-search"
              name="q"
              type="search"
              value={text}
              placeholder="Title or topic"
              maxLength={100}
              onChange={(event) => setText(event.target.value)}
            />
            <Button type="submit" variant="secondary">
              Search
            </Button>
          </div>
        </form>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="explore-sort">Sort by</Label>
          <Select
            id="explore-sort"
            value={state.sort}
            onChange={(event) => {
              const next = SORT_OPTIONS.find((option) => option === event.target.value);
              if (next) apply({ filters: active, sort: next });
            }}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {SORT_LABELS[option]}
              </option>
            ))}
          </Select>
        </div>

        <FacetGroup
          legend="Category"
          options={categories.map((category) => ({
            value: category.id,
            label: category.name,
            count: counts.categories[category.id] ?? 0,
          }))}
          selected={active.categoryIds}
          onToggle={(id) =>
            apply({
              filters: { ...active, categoryIds: toggle(active.categoryIds, id, categoryIds) },
              sort: state.sort,
            })
          }
        />
        <FacetGroup
          legend="Difficulty"
          options={DIFFICULTIES.map((value) => ({
            value,
            label: DIFFICULTY_LABELS[value],
            count: counts.difficulties[value],
          }))}
          selected={active.difficulties}
          onToggle={(value) =>
            apply({
              filters: { ...active, difficulties: toggle(active.difficulties, value, DIFFICULTIES) },
              sort: state.sort,
            })
          }
        />
        <FacetGroup
          legend="Duration"
          options={DURATION_BUCKETS.map((value) => ({
            value,
            label: DURATION_LABELS[value],
            count: counts.durations[value],
          }))}
          selected={active.durations}
          onToggle={(value) =>
            apply({
              filters: { ...active, durations: toggle(active.durations, value, DURATION_BUCKETS) },
              sort: state.sort,
            })
          }
        />

        {hasActiveFilters(active) && (
          <Button
            variant="ghost"
            className="self-start"
            onClick={() => {
              setText("");
              apply({ filters: DEFAULT_DISCOVERY_FILTERS, sort: state.sort });
            }}
          >
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
