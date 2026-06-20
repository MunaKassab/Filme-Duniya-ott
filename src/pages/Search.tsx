import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search as SearchIcon, X } from "lucide-react";
import { AppLayout } from "../components/AppLayout";
import { TitleCard } from "../components/TitleCard";
import { TitleModal } from "../components/TitleModal";
import { useGenres, useTitles } from "../lib/catalog";
import { useDebounce } from "../hooks/useDebounce";
import { useApp } from "../context/AppContext";
import type { Title } from "../types";
import { cn } from "../lib/format";

export default function Search() {
  const [sp, setSp] = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const debounced = useDebounce(q, 220);
  const [active, setActive] = useState<Title | null>(null);
  const [genre, setGenre] = useState<string | null>(null);
  const { recentSearches, addRecentSearch, clearRecentSearches } = useApp();
  const navigate = useNavigate();
  const allTitles = useTitles();
  const GENRES = useGenres();

  useEffect(() => {
    setSp(debounced ? { q: debounced } : {});
    if (debounced.trim().length >= 2) {
      const id = setTimeout(() => addRecentSearch(debounced), 600);
      return () => clearTimeout(id);
    }
  }, [debounced, addRecentSearch, setSp]);

  const results = useMemo(() => {
    const term = debounced.trim().toLowerCase();
    let list = allTitles;
    if (term) {
      list = list.filter((t) => {
        const hay = [
          t.title,
          t.synopsis,
          t.tagline ?? "",
          t.genres.join(" "),
          t.cast.map((c) => c.name).join(" "),
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(term);
      });
    }
    if (genre) list = list.filter((t) => t.genres.includes(genre));
    return list;
  }, [debounced, genre, allTitles]);

  return (
    <AppLayout>
      <div className="pt-24 md:pt-28 max-w-[1400px] mx-auto px-4 md:px-8 lg:px-12 pb-10">
        <div className="relative">
          <SearchIcon
            className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-dim"
            size={20}
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoFocus
            placeholder="Search by title, person, genre…"
            className="w-full h-14 md:h-16 pl-12 pr-12 bg-bg-card border border-white/10 rounded-xl text-lg outline-none focus:border-white/30 placeholder:text-ink-muted"
            aria-label="Search"
          />
          {q && (
            <button
              onClick={() => setQ("")}
              aria-label="Clear search"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-dim hover:text-ink"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Recent searches when empty */}
        {!debounced && recentSearches.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm uppercase tracking-widest text-ink-dim">
                Recent
              </h2>
              <button
                onClick={clearRecentSearches}
                className="text-xs text-ink-dim hover:text-ink"
              >
                Clear
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map((r) => (
                <button
                  key={r}
                  onClick={() => setQ(r)}
                  className="chip hover:bg-white/20"
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Genre chips */}
        <div className="mt-6 -mx-1 flex flex-wrap gap-2">
          <button
            onClick={() => setGenre(null)}
            className={cn(
              "chip transition-colors",
              !genre ? "bg-brand-500 text-white" : "hover:bg-white/20"
            )}
          >
            All
          </button>
          {GENRES.slice(0, 14).map((g) => (
            <button
              key={g}
              onClick={() => setGenre(g === genre ? null : g)}
              className={cn(
                "chip transition-colors",
                genre === g ? "bg-brand-500 text-white" : "hover:bg-white/20"
              )}
            >
              {g}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="mt-8">
          <div className="text-sm text-ink-dim mb-4">
            {results.length} {results.length === 1 ? "result" : "results"}
            {debounced && (
              <>
                {" "}for <span className="text-ink">"{debounced}"</span>
              </>
            )}
            {genre && (
              <>
                {" "}in <span className="text-ink">{genre}</span>
              </>
            )}
          </div>
          {results.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-2xl font-semibold mb-2">Nothing matches that.</div>
              <p className="text-ink-dim mb-6">
                Try a different keyword or browse a genre below.
              </p>
              <button
                onClick={() => navigate("/browse")}
                className="btn-secondary"
              >
                Browse all titles
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
              {results.map((t) => (
                <div key={t.id} className="w-full">
                  <TitleCard title={t} onOpen={setActive} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <TitleModal title={active} onClose={() => setActive(null)} onOpen={setActive} />
    </AppLayout>
  );
}
