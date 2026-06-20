import { useState } from "react";
import { ChevronDown, Info, Play, Plus, Check, ThumbsUp } from "lucide-react";
import type { Title } from "../types";
import { useApp } from "../context/AppContext";
import { cn, fmtDuration } from "../lib/format";
import { useNavigate } from "react-router-dom";

type Variant = "default" | "top10" | "continue";

interface Props {
  title: Title;
  rank?: number;
  variant?: Variant;
  progressPct?: number;
  onOpen: (title: Title) => void;
}

export function TitleCard({ title, rank, variant = "default", progressPct, onOpen }: Props) {
  const [hover, setHover] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const navigate = useNavigate();
  const { isInMyList, toggleMyList } = useApp();
  const saved = isInMyList(title.id);

  if (variant === "top10" && rank) {
    return (
      <button
        onClick={() => onOpen(title)}
        className="group relative flex items-end shrink-0 w-[210px] sm:w-[260px] md:w-[320px] aspect-[16/10] outline-none"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        aria-label={`Open ${title.title}`}
      >
        <span
          className="absolute left-0 bottom-0 text-[120px] sm:text-[150px] md:text-[180px] leading-[0.8] font-display tracking-tighter select-none pointer-events-none"
          style={{
            WebkitTextStroke: "3px rgba(255,255,255,0.65)",
            color: "transparent",
            textShadow: "0 8px 32px rgba(0,0,0,0.8)",
          }}
          aria-hidden
        >
          {rank}
        </span>
        <div
          className={cn(
            "relative ml-auto w-[55%] aspect-[2/3] rounded-md overflow-hidden bg-bg-card transition-all duration-300 shadow-card",
            hover && "scale-105 shadow-hover"
          )}
        >
          {!imgLoaded && <div className="absolute inset-0 skeleton" />}
          <img
            src={title.poster}
            alt={title.title}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            className={cn(
              "absolute inset-0 w-full h-full object-cover transition-opacity duration-300",
              imgLoaded ? "opacity-100" : "opacity-0"
            )}
          />
        </div>
      </button>
    );
  }

  return (
    <button
      onClick={() => onOpen(title)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={cn(
        "group relative shrink-0 outline-none rounded-md transition-all duration-300",
        "w-[44vw] sm:w-[260px] md:w-[300px] lg:w-[320px]"
      )}
      aria-label={`Open ${title.title}`}
    >
      <div
        className={cn(
          "relative w-full aspect-video rounded-md overflow-hidden bg-bg-card shadow-card transition-all duration-300",
          hover && "ring-1 ring-white/20 scale-[1.04] shadow-hover z-10"
        )}
      >
        {!imgLoaded && <div className="absolute inset-0 skeleton" />}
        <img
          src={title.backdrop}
          alt={title.title}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          className={cn(
            "absolute inset-0 w-full h-full object-cover transition-all duration-500",
            imgLoaded ? "opacity-100" : "opacity-0",
            hover && "scale-105"
          )}
        />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-card-fade pointer-events-none" />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1.5">
          {title.isNew && (
            <span className="text-[10px] font-bold tracking-wider px-1.5 py-0.5 bg-brand-500 text-white rounded-sm uppercase">
              New
            </span>
          )}
          {title.isOriginal && (
            <span className="text-[10px] font-bold tracking-wider px-1.5 py-0.5 bg-white/20 backdrop-blur text-white rounded-sm uppercase">
              Original
            </span>
          )}
        </div>

        {/* Bottom info */}
        <div className="absolute inset-x-0 bottom-0 p-3">
          <div className="text-sm font-semibold line-clamp-1 text-shadow">
            {title.title}
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-dim">
            <span className="text-emerald-400 font-semibold">{title.match}% Match</span>
            <span className="text-ink-muted">·</span>
            <span>{title.year}</span>
            <span className="text-ink-muted">·</span>
            <span className="px-1 border border-white/30 rounded text-[9px]">
              {title.rating}
            </span>
          </div>
        </div>

        {variant === "continue" && typeof progressPct === "number" && (
          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
            <div
              className="h-full bg-brand-500"
              style={{ width: `${Math.min(100, Math.max(2, progressPct))}%` }}
            />
          </div>
        )}
      </div>

      {/* Hover quick actions */}
      <div
        className={cn(
          "absolute left-1/2 -translate-x-1/2 mt-2 flex items-center gap-2 transition-all duration-300 z-20",
          hover ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
        )}
      >
        <button
          aria-label="Play"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/watch/${title.id}`);
          }}
          className="w-8 h-8 rounded-full bg-white text-bg flex items-center justify-center hover:bg-white/90 active:scale-95 shadow-card"
        >
          <Play size={14} fill="currentColor" />
        </button>
        <button
          aria-label={saved ? "Remove from My List" : "Add to My List"}
          onClick={(e) => {
            e.stopPropagation();
            toggleMyList(title.id);
          }}
          className="w-8 h-8 rounded-full border border-white/40 bg-black/40 backdrop-blur text-white flex items-center justify-center hover:border-white"
        >
          {saved ? <Check size={14} /> : <Plus size={14} />}
        </button>
        <button
          aria-label="Rate"
          onClick={(e) => e.stopPropagation()}
          className="w-8 h-8 rounded-full border border-white/40 bg-black/40 backdrop-blur text-white flex items-center justify-center hover:border-white"
        >
          <ThumbsUp size={13} />
        </button>
        <button
          aria-label="More info"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(title);
          }}
          className="w-8 h-8 rounded-full border border-white/40 bg-black/40 backdrop-blur text-white flex items-center justify-center hover:border-white ml-auto"
        >
          <ChevronDown size={14} />
        </button>
      </div>

      <span className="sr-only">
        {title.title}, {title.year},{" "}
        {title.type === "movie" ? fmtDuration(title.durationMin) : `${title.seasons?.length ?? 1} season`}
      </span>
    </button>
  );
}

export { Info };
