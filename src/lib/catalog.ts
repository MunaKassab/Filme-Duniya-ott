/**
 * Catalog data access layer.
 *
 * Pages and components import from here, not from /data/*. This is the
 * seam where a real backend would be wired in: replace the synchronous
 * returns with async fetches against /api/v1/... and the hooks would
 * gain `loading` / `error` shapes that pages already destructure.
 *
 * Today everything is synchronous because the catalog is in-memory
 * mock data, so pages don't have loading states to handle.
 */
import { useMemo } from "react";
import { TITLES } from "../data/titles";
import { HOME_ROWS, KIDS_ROWS, GENRES } from "../data/rows";
import type { Title, Row } from "../types";

export function useTitles(): Title[] {
  // Stable reference; mock data is module-level constant.
  return TITLES;
}

export function useFindTitle() {
  return useMemo(() => {
    const byId = new Map(TITLES.map((t) => [t.id, t]));
    return (id: string): Title | undefined => byId.get(id);
  }, []);
}

export function useHomeRows(opts: { kids?: boolean } = {}): Row[] {
  return opts.kids ? KIDS_ROWS : HOME_ROWS;
}

export function useGenres(): string[] {
  return GENRES;
}

/**
 * Build a "More like this" list for a title by intersecting genres.
 * Returns up to `limit` titles, deduped, excluding the source.
 */
export function useSimilarTitles(source: Title | null, limit = 8): Title[] {
  return useMemo(() => {
    if (!source) return [];
    const seen = new Set<string>([source.id]);
    const out: Title[] = [];
    for (const g of source.genres) {
      for (const t of TITLES) {
        if (seen.has(t.id)) continue;
        if (t.genres.includes(g)) {
          out.push(t);
          seen.add(t.id);
          if (out.length >= limit) return out;
        }
      }
    }
    return out;
  }, [source, limit]);
}
