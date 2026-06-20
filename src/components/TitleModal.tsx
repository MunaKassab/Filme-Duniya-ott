import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  ChevronDown,
  Play,
  Plus,
  ThumbsUp,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { Title } from "../types";
import { useApp } from "../context/AppContext";
import { cn, fmtDuration } from "../lib/format";
import { useSimilarTitles } from "../lib/catalog";
import { useFocusTrap } from "../hooks/useFocusTrap";

interface Props {
  title: Title | null;
  onClose: () => void;
  onOpen: (t: Title) => void;
}

export function TitleModal({ title, onClose, onOpen }: Props) {
  const [muted, setMuted] = useState(true);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [seasonIdx, setSeasonIdx] = useState(0);
  const { isInMyList, toggleMyList } = useApp();
  const navigate = useNavigate();
  const dialogRef = useFocusTrap<HTMLDivElement>(!!title);

  useEffect(() => {
    if (!title) return;
    setImgLoaded(false);
    setSeasonIdx(0);
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [title, onClose]);

  const moreLike = useSimilarTitles(title, 8);

  if (!title) return null;
  const saved = isInMyList(title.id);
  const season = title.seasons?.[seasonIdx];

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-0 cursor-default"
        onClick={onClose}
      />

      <div className="relative z-10 max-w-4xl mx-auto my-4 md:my-12 bg-bg-elev rounded-xl overflow-hidden shadow-card animate-scale-in">
        {/* Hero */}
        <div className="relative w-full aspect-[16/9] md:aspect-[16/8.5] bg-bg-card">
          {!imgLoaded && <div className="absolute inset-0 skeleton" />}
          <img
            src={title.backdrop}
            alt=""
            aria-hidden
            onLoad={() => setImgLoaded(true)}
            className={cn(
              "w-full h-full object-cover transition-opacity",
              imgLoaded ? "opacity-100" : "opacity-0"
            )}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-elev via-bg-elev/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-bg-elev/80 via-transparent to-transparent" />

          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 md:top-4 md:right-4 w-9 h-9 rounded-full bg-black/70 hover:bg-black flex items-center justify-center"
          >
            <X size={18} />
          </button>

          <button
            onClick={() => setMuted((v) => !v)}
            aria-label={muted ? "Unmute" : "Mute"}
            className="absolute bottom-4 right-4 w-10 h-10 rounded-full border border-white/50 bg-black/40 backdrop-blur flex items-center justify-center hover:border-white"
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          <div className="absolute left-4 md:left-8 bottom-4 md:bottom-8 right-4 md:right-24">
            <h2 id="modal-title" className="font-display text-3xl md:text-5xl text-shadow-lg">
              {title.title}
            </h2>
            <div className="mt-3 md:mt-5 flex flex-wrap items-center gap-2">
              <button
                onClick={() => navigate(`/watch/${title.id}`)}
                className="btn-white px-5 py-2.5"
              >
                <Play size={18} fill="currentColor" /> Play
              </button>
              <button
                onClick={() => toggleMyList(title.id)}
                aria-label={saved ? "Remove from My List" : "Add to My List"}
                className="w-10 h-10 rounded-full border-2 border-white/50 hover:border-white bg-black/30 backdrop-blur flex items-center justify-center"
              >
                {saved ? <Check size={18} /> : <Plus size={18} />}
              </button>
              <button
                aria-label="Rate"
                className="w-10 h-10 rounded-full border-2 border-white/50 hover:border-white bg-black/30 backdrop-blur flex items-center justify-center"
              >
                <ThumbsUp size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="grid md:grid-cols-3 gap-6 md:gap-8 p-5 md:p-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="text-emerald-400 font-semibold">{title.match}% Match</span>
              <span>{title.year}</span>
              <span className="px-1.5 py-0.5 border border-white/40 text-[10px] rounded">
                {title.rating}
              </span>
              <span>
                {title.type === "movie"
                  ? fmtDuration(title.durationMin)
                  : `${title.seasons?.length ?? 1} Season${(title.seasons?.length ?? 1) > 1 ? "s" : ""}`}
              </span>
              {title.qualities.includes("UHD") && (
                <span className="px-1.5 py-0.5 border border-white/40 text-[10px] rounded">
                  4K
                </span>
              )}
              {title.qualities.includes("FHD") && !title.qualities.includes("UHD") && (
                <span className="px-1.5 py-0.5 border border-white/40 text-[10px] rounded">
                  HD
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-accent-gold">★ {title.imdb}</span>
            </div>
            <p className="text-sm md:text-base text-ink leading-relaxed">{title.synopsis}</p>
          </div>
          <aside className="space-y-2 text-sm">
            <Meta label="Cast">
              {title.cast.map((c) => c.name).join(", ")}
            </Meta>
            <Meta label="Genres">{title.genres.join(", ")}</Meta>
            {title.director && <Meta label="Director">{title.director}</Meta>}
            {title.creators && <Meta label="Creators">{title.creators.join(", ")}</Meta>}
            <Meta label="Languages">{title.languages.join(", ")}</Meta>
            <Meta label="Subtitles">{title.subtitles.join(", ")}</Meta>
          </aside>
        </div>

        {/* Episodes */}
        {title.seasons && season && (
          <div className="px-5 md:px-8 pb-6 md:pb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl md:text-2xl font-semibold">Episodes</h3>
              {title.seasons.length > 1 && (
                <div className="relative">
                  <select
                    aria-label="Season"
                    value={seasonIdx}
                    onChange={(e) => setSeasonIdx(Number(e.target.value))}
                    className="appearance-none bg-bg-card border border-white/15 rounded px-3 py-1.5 pr-8 text-sm hover:border-white/30"
                  >
                    {title.seasons.map((s, i) => (
                      <option value={i} key={s.number}>
                        Season {s.number}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              )}
            </div>
            <div className="space-y-3">
              {season.episodes.map((ep) => (
                <button
                  key={ep.id}
                  onClick={() => navigate(`/watch/${title.id}?ep=${ep.id}`)}
                  className="w-full text-left flex gap-3 md:gap-4 p-2 md:p-3 rounded-lg hover:bg-white/5 transition-colors group"
                >
                  <div className="text-xl md:text-2xl font-display w-6 text-ink-dim shrink-0">
                    {ep.number}
                  </div>
                  <div className="relative shrink-0 w-32 md:w-44 aspect-video rounded-md overflow-hidden bg-bg-card">
                    <img
                      src={ep.still}
                      alt=""
                      aria-hidden
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform"
                      loading="lazy"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play size={20} fill="white" />
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="font-semibold text-sm md:text-base truncate">{ep.title}</div>
                      <div className="text-xs text-ink-dim shrink-0">{ep.durationMin}m</div>
                    </div>
                    <p className="mt-1 text-xs md:text-sm text-ink-dim line-clamp-2">{ep.synopsis}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* More like this */}
        {moreLike.length > 0 && (
          <div className="px-5 md:px-8 pb-8">
            <h3 className="text-xl md:text-2xl font-semibold mb-4">More Like This</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-3 md:gap-4">
              {moreLike.slice(0, 6).map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    onOpen(m);
                  }}
                  className="bg-bg-card rounded-md overflow-hidden text-left hover:ring-1 hover:ring-white/20 transition-all group"
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={m.backdrop}
                      alt=""
                      aria-hidden
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-card-fade" />
                  </div>
                  <div className="p-3">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-emerald-400 font-semibold">{m.match}% Match</span>
                      <span className="text-ink-dim">{m.year}</span>
                    </div>
                    <div className="font-semibold text-sm">{m.title}</div>
                    <p className="mt-1 text-xs text-ink-dim line-clamp-2">{m.synopsis}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="text-ink-muted">{label}: </span>
      <span className="text-ink">{children}</span>
    </div>
  );
}
