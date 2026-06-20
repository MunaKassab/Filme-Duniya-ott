import { useEffect, useState } from "react";
import { Info, Play, Plus, Check, VolumeX, Volume2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Title } from "../types";
import { useApp } from "../context/AppContext";
import { cn, fmtDuration } from "../lib/format";

interface Props {
  titles: Title[];
  onOpen: (t: Title) => void;
}

export function HeroBillboard({ titles, onOpen }: Props) {
  const [idx, setIdx] = useState(0);
  const [muted, setMuted] = useState(true);
  const [imgLoaded, setImgLoaded] = useState(false);
  const { isInMyList, toggleMyList } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (titles.length < 2) return;
    const id = setInterval(() => {
      setImgLoaded(false);
      setIdx((i) => (i + 1) % titles.length);
    }, 9000);
    return () => clearInterval(id);
  }, [titles.length]);

  const t = titles[idx];
  if (!t) return null;
  const saved = isInMyList(t.id);

  return (
    <div className="relative w-full h-[75svh] min-h-[520px] md:h-[88svh] md:min-h-[640px] overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0">
        {!imgLoaded && <div className="absolute inset-0 skeleton" />}
        <img
          key={t.id}
          src={t.backdrop}
          alt=""
          aria-hidden
          onLoad={() => setImgLoaded(true)}
          className={cn(
            "w-full h-full object-cover animate-ken-burns transition-opacity duration-700",
            imgLoaded ? "opacity-100" : "opacity-0"
          )}
        />
        <div className="absolute inset-0 bg-hero-side" />
        <div className="absolute inset-0 bg-hero-fade" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(229,9,20,0.18),transparent_55%)]" />
      </div>

      {/* Content */}
      <div className="relative h-full max-w-[1920px] mx-auto px-4 md:px-8 lg:px-12 flex flex-col justify-end pb-16 md:pb-28">
        <div className="max-w-xl md:max-w-2xl animate-fade-up">
          <div className="flex items-center gap-2 mb-3 md:mb-4">
            {t.isOriginal && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.2em] text-brand-400 uppercase">
                <span className="inline-block w-1.5 h-5 bg-brand-500 rounded-sm" />
                StreamFlix Original
              </span>
            )}
            {t.top10Rank && (
              <span className="chip bg-white/15 text-white">
                #{t.top10Rank} in Top 10
              </span>
            )}
          </div>
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl leading-[0.95] tracking-tight text-shadow-lg">
            {t.title}
          </h1>
          {t.tagline && (
            <p className="mt-3 text-base md:text-lg text-ink-dim italic text-shadow">
              {t.tagline}
            </p>
          )}
          <div className="mt-4 md:mt-5 flex items-center gap-3 text-sm text-ink">
            <span className="text-emerald-400 font-bold">{t.match}% Match</span>
            <span>{t.year}</span>
            <span className="px-1.5 py-0.5 border border-white/40 text-[10px] rounded">
              {t.rating}
            </span>
            <span>{t.type === "movie" ? fmtDuration(t.durationMin) : `${t.seasons?.length ?? 1} Season`}</span>
            <span className="hidden md:inline-flex items-center gap-1 text-accent-gold">
              ★ {t.imdb}
            </span>
          </div>
          <p className="mt-4 md:mt-5 text-sm md:text-base text-ink-dim line-clamp-3 max-w-xl text-shadow">
            {t.synopsis}
          </p>

          <div className="mt-5 md:mt-7 flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate(`/watch/${t.id}`)}
              className="btn-white px-6 md:px-8 py-3 text-base"
            >
              <Play size={20} fill="currentColor" /> Play
            </button>
            <button
              onClick={() => onOpen(t)}
              className="btn-secondary px-6 md:px-8 py-3 text-base"
            >
              <Info size={20} /> More info
            </button>
            <button
              onClick={() => toggleMyList(t.id)}
              className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full border-2 border-white/60 hover:border-white text-white transition-all active:scale-95"
              aria-label={saved ? "Remove from My List" : "Add to My List"}
            >
              {saved ? <Check size={18} /> : <Plus size={18} />}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-dim">
            <span>
              <span className="text-ink-muted">Cast: </span>
              {t.cast.slice(0, 3).map((c) => c.name).join(", ")}
            </span>
            <span>
              <span className="text-ink-muted">Genres: </span>
              {t.genres.slice(0, 3).join(", ")}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom right controls */}
      <div className="absolute right-4 md:right-8 bottom-24 md:bottom-32 z-10 flex items-center gap-3">
        <button
          onClick={() => setMuted((v) => !v)}
          aria-label={muted ? "Unmute" : "Mute"}
          className="w-10 h-10 rounded-full border border-white/50 bg-black/40 backdrop-blur flex items-center justify-center hover:border-white transition-all"
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <div className="hidden md:flex items-center gap-1 pl-3 pr-4 py-2 bg-black/40 backdrop-blur border-l-4 border-white/80">
          <span className="text-xs uppercase tracking-wider text-ink-dim">
            {t.rating}
          </span>
        </div>
      </div>

      {/* Pager dots */}
      {titles.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
          {titles.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setImgLoaded(false);
                setIdx(i);
              }}
              aria-label={`Show featured ${i + 1}`}
              className={cn(
                "h-1 rounded-full transition-all duration-300",
                i === idx ? "w-8 bg-white" : "w-4 bg-white/30 hover:bg-white/50"
              )}
            />
          ))}
        </div>
      )}

      {/* fade to bg */}
      <div className="absolute -bottom-1 inset-x-0 h-32 bg-gradient-to-b from-transparent to-bg pointer-events-none" />
    </div>
  );
}
