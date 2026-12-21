import type { AvailabilityFilter, CollectionCategory } from "@/data/catalogue";

export interface FilterableShawlItem {
  category: CollectionCategory;
  availabilityStatus: "available" | "out_of_stock";
  colors: string[];
  dimensionsText?: string | undefined;
}

export interface ShawlFilterCriteria {
  category: CollectionCategory | "all";
  size: string;
  color: string;
  availability: AvailabilityFilter;
}

/**
 * Extracts distinct sorted size and colour filter options from the active category's shawls.
 */
export function extractFilterOptions<T extends FilterableShawlItem>(
  items: T[],
  category: CollectionCategory | "all",
): { sizes: string[]; colors: string[] } {
  const scoped = category === "all" ? items : items.filter((item) => item.category === category);

  const sizeSet = new Set<string>();
  const colorMap = new Map<string, string>();

  for (const item of scoped) {
    const dim = item.dimensionsText?.trim();
    if (dim) sizeSet.add(dim);
    for (const c of item.colors) {
      const trimmed = c.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!colorMap.has(key)) {
        colorMap.set(key, trimmed);
      }
    }
  }

  return {
    sizes: Array.from(sizeSet).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
    colors: Array.from(colorMap.values()).sort((a, b) => a.localeCompare(b)),
  };
}

export function applyShawlFilters<T extends FilterableShawlItem>(
  items: T[],
  criteria: ShawlFilterCriteria,
): T[] {
  return items.filter((item) => {
    if (criteria.category !== "all" && item.category !== criteria.category) {
      return false;
    }
    if (criteria.availability !== "all" && item.availabilityStatus !== criteria.availability) {
      return false;
    }
    if (criteria.size !== "all" && item.dimensionsText?.trim() !== criteria.size) {
      return false;
    }
    if (criteria.color !== "all") {
      const target = criteria.color.toLowerCase();
      const hasColor = item.colors.some((c) => c.trim().toLowerCase() === target);
      if (!hasColor) return false;
    }
    return true;
  });
}

export function pickInitialCategory<T extends FilterableShawlItem>(items: T[]): CollectionCategory {
  if (items.some((i) => i.category === "traditional-choices")) return "traditional-choices";
  if (items.some((i) => i.category === "masterworks")) return "masterworks";
  if (items.some((i) => i.category === "collectors-pieces")) return "collectors-pieces";
  return "traditional-choices";
}
