import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Title } from "../types";
import type { Row } from "../types";
import { TitleCard } from "./TitleCard";
import { useFindTitle } from "../lib/catalog";
import { useApp } from "../context/AppContext";
import { cn } from "../lib/format";

interface Props {
  row: Row;
  onOpen: (t: Title) => void;
}

export function ContentRow({ row, onOpen }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);
  const { progress } = useApp();
  const findTitle = useFindTitle();

  const updateArrows = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    updateArrows();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [row.id]);

  const scroll = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  const titles = row.titleIds
    .map((id) => findTitle(id))
    .filter((t): t is Title => !!t);

  if (titles.length === 0) return null;

  const isTop10 = row.variant === "top10";
  const isContinue = row.variant === "continue";

  return (
    <section className="relative group/row mb-8 md:mb-10">
      <div className="px-4 md:px-8 lg:px-12 mb-3 flex items-baseline gap-3">
        <h2 className="text-base md:text-xl font-semibold tracking-tight">
          {row.title}
        </h2>
        {row.subtitle && (
          <p className="text-xs md:text-sm text-ink-dim hidden sm:block">
            {row.subtitle}
          </p>
        )}
      </div>

      <div className="relative">
        {/* Arrows */}
        <button
          aria-label="Scroll left"
          onClick={() => scroll(-1)}
          className={cn(
            "hidden md:flex absolute left-0 top-0 bottom-0 z-20 w-12 lg:w-16 items-center justify-center bg-gradient-to-r from-bg via-bg/70 to-transparent transition-opacity",
            canLeft ? "opacity-0 group-hover/row:opacity-100" : "opacity-0 pointer-events-none"
          )}
        >
          <span className="w-9 h-9 rounded-full bg-black/60 backdrop-blur border border-white/10 flex items-center justify-center hover:bg-black/80 hover:scale-110 transition-all">
            <ChevronLeft />
          </span>
        </button>
        <button
          aria-label="Scroll right"
          onClick={() => scroll(1)}
          className={cn(
            "hidden md:flex absolute right-0 top-0 bottom-0 z-20 w-12 lg:w-16 items-center justify-center bg-gradient-to-l from-bg via-bg/70 to-transparent transition-opacity",
            canRight ? "opacity-0 group-hover/row:opacity-100" : "opacity-0 pointer-events-none"
          )}
        >
          <span className="w-9 h-9 rounded-full bg-black/60 backdrop-blur border border-white/10 flex items-center justify-center hover:bg-black/80 hover:scale-110 transition-all">
            <ChevronRight />
          </span>
        </button>

        <div
          ref={scrollerRef}
          className="no-scrollbar overflow-x-auto scroll-smooth snap-x"
        >
          <div className="flex gap-2.5 md:gap-3 px-4 md:px-8 lg:px-12 pb-4 pt-1">
            {titles.map((t, i) => {
              const prog = isContinue
                ? progress.find((p) => p.titleId === t.id)
                : undefined;
              const pct = prog
                ? Math.round((prog.positionSec / prog.durationSec) * 100)
                : undefined;
              return (
                <div key={t.id} className="snap-start">
                  <TitleCard
                    title={t}
                    rank={isTop10 ? i + 1 : undefined}
                    variant={isTop10 ? "top10" : isContinue ? "continue" : "default"}
                    progressPct={pct}
                    onOpen={onOpen}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
