import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Hls from "hls.js";
import {
  ArrowLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Settings,
  SkipBack,
  SkipForward,
  Subtitles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useFindTitle } from "../lib/catalog";
import { useApp } from "../context/AppContext";
import { cn, fmtTime } from "../lib/format";

// Public HLS test stream (Big Buck Bunny, multi-bitrate, CORS-enabled).
// Same stream is used for every title for demo purposes; in production
// each title would resolve to its own signed manifest URL.
const DEMO_STREAM =
  "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

type Level = { idx: number; label: string; height: number };

export default function Watch() {
  const { id = "" } = useParams();
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const findTitle = useFindTitle();
  const title = findTitle(id);

  const epId = sp.get("ep");
  const episode = useMemo(() => {
    if (!title?.seasons) return undefined;
    for (const s of title.seasons) {
      const e = s.episodes.find((x) => x.id === epId);
      if (e) return e;
    }
    return title.seasons[0]?.episodes[0];
  }, [title, epId]);

  const { progress, updateProgress } = useApp();
  const initial =
    progress.find(
      (p) =>
        p.titleId === id &&
        (episode ? p.episodeId === episode.id : !p.episodeId)
    )?.positionSec ?? 0;

  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [pos, setPos] = useState(initial);
  const [totalSec, setTotalSec] = useState(
    (episode?.durationMin ?? title?.durationMin ?? 120) * 60
  );
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [vol, setVol] = useState(0.8);
  const [showUI, setShowUI] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [levels, setLevels] = useState<Level[]>([]);
  const [currentLevel, setCurrentLevel] = useState(-1); // -1 = Auto
  const [speed, setSpeed] = useState(1);
  const [sub, setSub] = useState("Off");
  const [fs, setFs] = useState(false);
  const [buffering, setBuffering] = useState(true);

  // Attach HLS to the video element
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    setBuffering(true);

    // Native HLS support (Safari)
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = DEMO_STREAM;
      return;
    }

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hlsRef.current = hls;
      hls.loadSource(DEMO_STREAM);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        const ls: Level[] = hls.levels.map((lvl, i) => ({
          idx: i,
          height: lvl.height,
          label: `${lvl.height}p`,
        }));
        setLevels(ls);
      });
      hls.on(Hls.Events.LEVEL_SWITCHED, (_e, data) => {
        setCurrentLevel(hls.autoLevelEnabled ? -1 : data.level);
      });
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          // eslint-disable-next-line no-console
          console.warn("[hls] fatal error", data);
        }
      });

      return () => {
        hls.destroy();
        hlsRef.current = null;
      };
    }
  }, [id]);

  // Seek to remembered position once metadata is available
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onLoadedMeta = () => {
      if (initial > 0 && initial < video.duration - 5) {
        video.currentTime = initial;
      }
      setTotalSec(video.duration || totalSec);
      setBuffering(false);
    };
    video.addEventListener("loadedmetadata", onLoadedMeta);
    return () => video.removeEventListener("loadedmetadata", onLoadedMeta);
    // initial intentionally captured at mount via ref-style closure
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Video event wiring → React state
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onTime = () => setPos(video.currentTime);
    const onDuration = () => setTotalSec(video.duration);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onWait = () => setBuffering(true);
    const onPlaying = () => setBuffering(false);
    const onVolume = () => {
      setMuted(video.muted);
      setVol(video.volume);
    };
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("durationchange", onDuration);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("waiting", onWait);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("volumechange", onVolume);
    return () => {
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("durationchange", onDuration);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("waiting", onWait);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("volumechange", onVolume);
    };
  }, []);

  // Apply mute / volume / speed to the video
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = muted;
    v.volume = vol;
    v.playbackRate = speed;
  }, [muted, vol, speed]);

  // Persist progress every 5 s based on real video time
  useEffect(() => {
    if (!title) return;
    const t = setInterval(() => {
      const v = videoRef.current;
      if (!v || !v.duration) return;
      updateProgress({
        titleId: title.id,
        episodeId: episode?.id,
        positionSec: v.currentTime,
        durationSec: v.duration,
        updatedAt: new Date().toISOString(),
      });
    }, 5000);
    return () => clearInterval(t);
  }, [title, episode?.id, updateProgress]);

  // Auto-hide chrome
  const resetHide = useCallback(() => {
    setShowUI(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (playing) setShowUI(false);
    }, 3000);
  }, [playing]);

  useEffect(() => {
    resetHide();
  }, [resetHide]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const v = videoRef.current;
      if (!v) return;
      if (e.key === " ") {
        e.preventDefault();
        if (v.paused) void v.play();
        else v.pause();
      } else if (e.key === "ArrowLeft") {
        v.currentTime = Math.max(0, v.currentTime - 10);
      } else if (e.key === "ArrowRight") {
        v.currentTime = Math.min((v.duration || totalSec), v.currentTime + 10);
      } else if (e.key.toLowerCase() === "m") {
        v.muted = !v.muted;
      } else if (e.key.toLowerCase() === "f") {
        toggleFullscreen();
      } else if (e.key === "Escape") {
        navigate(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, totalSec]);

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setFs(true);
      } else {
        await document.exitFullscreen();
        setFs(false);
      }
    } catch {
      /* ignore */
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  const seekTo = (sec: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = sec;
    setPos(sec);
  };

  const setQuality = (idx: number) => {
    setCurrentLevel(idx);
    const hls = hlsRef.current;
    if (!hls) return;
    hls.currentLevel = idx; // -1 = auto
  };

  if (!title) {
    return (
      <div className="min-h-screen flex items-center justify-center text-ink-dim bg-bg">
        Title not found.{" "}
        <button type="button" onClick={() => navigate("/browse")} className="ml-2 underline">
          Go back
        </button>
      </div>
    );
  }

  const pct = totalSec > 0 ? (pos / totalSec) * 100 : 0;
  const remaining = Math.max(0, totalSec - pos);

  // Next episode
  const nextEp = (() => {
    if (!title.seasons || !episode) return null;
    for (const s of title.seasons) {
      const i = s.episodes.findIndex((e) => e.id === episode.id);
      if (i >= 0 && s.episodes[i + 1]) return s.episodes[i + 1];
    }
    return null;
  })();
  const showNextOverlay = remaining < 25 && nextEp && playing;

  return (
    <div
      ref={containerRef}
      onMouseMove={resetHide}
      onTouchStart={resetHide}
      className={cn(
        "relative w-screen h-screen bg-black overflow-hidden",
        showUI ? "cursor-default" : "cursor-none"
      )}
    >
      {/* Video */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        poster={episode?.still ?? title.backdrop}
        className="absolute inset-0 w-full h-full object-contain bg-black"
        onClick={togglePlay}
      />

      {/* Buffering indicator */}
      {buffering && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="w-12 h-12 border-2 border-white/20 border-t-white rounded-full animate-spin" />
        </div>
      )}

      {/* Centered play indicator when paused */}
      {!playing && !buffering && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="w-24 h-24 rounded-full bg-white/15 backdrop-blur flex items-center justify-center">
            <Play size={42} fill="white" />
          </span>
        </div>
      )}

      {/* Top bar */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 z-10 transition-opacity duration-300 bg-gradient-to-b from-black/80 to-transparent p-4 md:p-6 flex items-center gap-4",
          showUI ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Back"
          className="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center"
        >
          <ArrowLeft />
        </button>
        <div className="flex-1 min-w-0">
          <div className="font-semibold truncate">
            {title.title}
            {episode && (
              <span className="text-ink-dim font-normal">
                {" "}— S1·E{episode.number}: {episode.title}
              </span>
            )}
          </div>
        </div>
        <span className="text-xs text-ink-dim hidden md:inline">
          Shortcuts: Space · ← → · M · F
        </span>
      </div>

      {/* Next episode overlay */}
      {showNextOverlay && nextEp && (
        <div className="absolute right-4 md:right-8 bottom-32 md:bottom-40 z-10 w-72 md:w-80 glass rounded-lg overflow-hidden shadow-card animate-fade-up">
          <div className="aspect-video">
            <img
              src={nextEp.still}
              alt=""
              aria-hidden
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4">
            <div className="text-xs text-ink-dim uppercase tracking-wider mb-1">
              Next episode in {fmtTime(remaining)}
            </div>
            <div className="font-semibold mb-2 line-clamp-1">
              E{nextEp.number}: {nextEp.title}
            </div>
            <button
              type="button"
              onClick={() => {
                navigate(`/watch/${title.id}?ep=${nextEp.id}`);
              }}
              className="btn-white w-full"
            >
              <ChevronRight size={16} /> Play now
            </button>
          </div>
        </div>
      )}

      {/* Settings panel */}
      {showSettings && (
        <div className="absolute right-4 md:right-8 bottom-32 md:bottom-40 z-20 w-64 glass rounded-lg p-3 shadow-card animate-scale-in origin-bottom-right">
          <Section label="Quality">
            <Choice
              active={currentLevel === -1}
              onClick={() => setQuality(-1)}
            >
              Auto
            </Choice>
            {levels.map((l) => (
              <Choice
                key={l.idx}
                active={currentLevel === l.idx}
                onClick={() => setQuality(l.idx)}
              >
                {l.label}
              </Choice>
            ))}
            {levels.length === 0 && (
              <div className="text-xs text-ink-dim px-1 py-1">
                Loading qualities…
              </div>
            )}
          </Section>
          <Section label="Speed">
            <div className="grid grid-cols-3 gap-1.5">
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={cn(
                    "py-1.5 rounded text-sm",
                    speed === s ? "bg-white text-bg" : "bg-white/5 hover:bg-white/15"
                  )}
                >
                  {s}x
                </button>
              ))}
            </div>
          </Section>
          <Section label="Subtitles (demo)">
            <Choice active={sub === "Off"} onClick={() => setSub("Off")}>
              Off
            </Choice>
            <div className="text-[10px] text-ink-muted px-1 py-1 leading-snug">
              This demo stream ships without captions. In production each title
              has a WebVTT track per language.
            </div>
          </Section>
        </div>
      )}

      {/* Bottom controls */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 z-10 transition-opacity duration-300 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 md:p-6 pt-12",
          showUI ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      >
        {/* Timeline */}
        <div className="flex items-center gap-3 mb-3">
          <span className="text-xs tabular-nums w-12 text-right">{fmtTime(pos)}</span>
          <input
            type="range"
            min={0}
            max={Math.max(1, totalSec)}
            value={pos}
            onChange={(e) => seekTo(Number(e.target.value))}
            className="flex-1 h-1.5 appearance-none rounded-full bg-white/15 cursor-pointer"
            style={{
              background: `linear-gradient(to right, #e50914 ${pct}%, rgba(255,255,255,0.15) ${pct}%)`,
            }}
            aria-label="Seek"
          />
          <span className="text-xs tabular-nums w-12">-{fmtTime(remaining)}</span>
        </div>

        <div className="flex items-center gap-1 md:gap-3">
          <ControlBtn aria={playing ? "Pause" : "Play"} onClick={togglePlay}>
            {playing ? (
              <Pause size={22} fill="currentColor" />
            ) : (
              <Play size={22} fill="currentColor" />
            )}
          </ControlBtn>
          <ControlBtn aria="Back 10s" onClick={() => seekTo(Math.max(0, pos - 10))}>
            <SkipBack size={20} />
          </ControlBtn>
          <ControlBtn aria="Forward 10s" onClick={() => seekTo(Math.min(totalSec, pos + 10))}>
            <SkipForward size={20} />
          </ControlBtn>
          <div className="flex items-center gap-2 group/vol">
            <ControlBtn aria={muted ? "Unmute" : "Mute"} onClick={() => setMuted((m) => !m)}>
              {muted || vol === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </ControlBtn>
            <input
              aria-label="Volume"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : vol}
              onChange={(e) => {
                const next = Number(e.target.value);
                setVol(next);
                if (next > 0) setMuted(false);
              }}
              className="hidden md:block w-0 group-hover/vol:w-24 transition-all duration-200 h-1.5 rounded-full"
              style={{
                background: `linear-gradient(to right, #fff ${(muted ? 0 : vol) * 100}%, rgba(255,255,255,0.15) ${(muted ? 0 : vol) * 100}%)`,
              }}
            />
          </div>

          <div className="flex-1 hidden md:flex items-center justify-center text-sm font-medium">
            {episode ? `E${episode.number}: ${episode.title}` : title.title}
          </div>
          <div className="flex-1 md:hidden" />

          {nextEp && (
            <button
              type="button"
              onClick={() => navigate(`/watch/${title.id}?ep=${nextEp.id}`)}
              className="hidden md:inline-flex items-center gap-1.5 text-sm text-ink-dim hover:text-ink px-2"
            >
              <ChevronRight size={16} /> Next ep
            </button>
          )}
          <ControlBtn aria="Subtitles" onClick={() => setShowSettings((v) => !v)}>
            <Subtitles size={20} />
          </ControlBtn>
          <ControlBtn aria="Settings" onClick={() => setShowSettings((v) => !v)}>
            <Settings size={20} />
          </ControlBtn>
          <ControlBtn aria={fs ? "Exit fullscreen" : "Fullscreen"} onClick={toggleFullscreen}>
            {fs ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </ControlBtn>
        </div>
      </div>
    </div>
  );
}

function ControlBtn({
  children,
  aria,
  onClick,
}: {
  children: React.ReactNode;
  aria: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={aria}
      onClick={onClick}
      className="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center text-ink transition-transform active:scale-90"
    >
      {children}
    </button>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-3 last:mb-0">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim mb-1.5 px-1">
        {label}
      </div>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function Choice({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full text-left px-2 py-1.5 rounded text-sm flex items-center justify-between",
        active ? "bg-white text-bg" : "hover:bg-white/10"
      )}
    >
      {children}
      {active && <span className="text-bg">✓</span>}
    </button>
  );
}
