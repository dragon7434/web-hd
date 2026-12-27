import { useCallback, useEffect, useRef, useState } from "react";
import {
  Captions,
  FastForward,
  Gauge,
  Keyboard,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  Repeat,
  Rewind,
  Settings2,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { cueFor, formatTime, type VideoItem } from "../data/catalog";

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const QUALITIES = ["Auto", "1080p HD", "720p HD", "480p", "360p"];

interface PlayerProps {
  video: VideoItem;
  theater: boolean;
  onToggleTheater: () => void;
  onNext: () => void;
  onPrev: () => void;
  toast: (msg: string) => void;
}

export default function Player({ video, theater, onToggleTheater, onNext, onPrev, toast }: PlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const seekBarRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number | null>(null);
  const clickTimer = useRef<number | null>(null);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [lastVolume, setLastVolume] = useState(0.85);
  const [rate, setRate] = useState(1);
  const [buffering, setBuffering] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPip, setIsPip] = useState(false);
  const [quality, setQuality] = useState("1080p HD");
  const [subtitles, setSubtitles] = useState(true);
  const [loop, setLoop] = useState(false);
  const [visualizer, setVisualizer] = useState(true);
  const [menu, setMenu] = useState<"settings" | "help" | null>(null);
  const [flash, setFlash] = useState<"play" | "pause" | null>(null);
  const [hoverSeek, setHoverSeek] = useState<number | null>(null);
  const [buffered, setBuffered] = useState(0);
  const [dragging, setDragging] = useState(false);

  const playingRef = useRef(false);
  playingRef.current = playing;

  /* ---------- video lifecycle ---------- */
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    setCurrentTime(0);
    setDuration(0);
    setBuffered(0);
    setPlaying(false);
    el.load();
    el.play().catch(() => {});
  }, [video.src]);

  useEffect(() => {
    const el = videoRef.current;
    if (el) el.playbackRate = rate;
  }, [rate]);

  useEffect(() => {
    const el = videoRef.current;
    if (el) {
      el.volume = muted ? 0 : volume;
      el.muted = muted;
    }
  }, [volume, muted]);

  /* ---------- controls auto-hide ---------- */
  const poke = useCallback(() => {
    setShowControls(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    if (playingRef.current) {
      hideTimer.current = window.setTimeout(() => setShowControls(false), 3000);
    }
  }, []);

  useEffect(() => {
    if (playing) {
      hideTimer.current = window.setTimeout(() => setShowControls(false), 3000);
    } else if (hideTimer.current) {
      window.clearTimeout(hideTimer.current);
    }
    return () => {
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, [playing, video.id]);

  /* ---------- fullscreen / pip state ---------- */
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    const onPip = () => setIsPip(Boolean(document.pictureInPictureElement));
    document.addEventListener("fullscreenchange", onFs);
    document.addEventListener("enterpictureinpicture", onPip);
    document.addEventListener("leavepictureinpicture", onPip);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      document.removeEventListener("enterpictureinpicture", onPip);
      document.removeEventListener("leavepictureinpicture", onPip);
    };
  }, []);

  /* ---------- actions ---------- */
  const togglePlay = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setFlash("play");
    } else {
      el.pause();
      setFlash("pause");
    }
    window.setTimeout(() => setFlash(null), 480);
  }, []);

  const seekBy = useCallback((delta: number) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = Math.min(Math.max(el.currentTime + delta, 0), el.duration || Infinity);
  }, []);

  const seekToRatio = useCallback((ratio: number) => {
    const el = videoRef.current;
    if (!el || !el.duration) return;
    el.currentTime = ratio * el.duration;
    setCurrentTime(el.currentTime);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await containerRef.current?.requestFullscreen();
    } catch {
      toast("Fullscreen blocked by browser");
    }
  }, [toast]);

  const togglePip = useCallback(async () => {
    const el = videoRef.current;
    if (!el) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else if (document.pictureInPictureEnabled) await el.requestPictureInPicture();
      else toast("Picture-in-Picture not supported");
    } catch {
      toast("Picture-in-Picture blocked");
    }
  }, [toast]);

  const toggleMute = () => {
    if (muted) {
      setMuted(false);
      if (volume === 0) setVolume(lastVolume || 0.85);
    } else {
      setLastVolume(volume);
      setMuted(true);
    }
  };

  const changeVolume = (v: number) => {
    setVolume(v);
    if (v > 0) setMuted(false);
    if (v > 0) setLastVolume(v);
  };

  /* ---------- keyboard shortcuts ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      switch (e.key) {
        case " ":
        case "k":
        case "K":
          e.preventDefault();
          togglePlay();
          break;
        case "ArrowRight":
        case "l":
        case "L":
          e.preventDefault();
          seekBy(10);
          break;
        case "ArrowLeft":
        case "j":
        case "J":
          e.preventDefault();
          seekBy(-10);
          break;
        case "ArrowUp":
          e.preventDefault();
          changeVolume(Math.min(1, volume + 0.1));
          break;
        case "ArrowDown":
          e.preventDefault();
          changeVolume(Math.max(0, volume - 0.1));
          break;
        case "f":
        case "F":
          toggleFullscreen();
          break;
        case "m":
        case "M":
          toggleMute();
          break;
        case "c":
        case "C":
          setSubtitles((s) => !s);
          break;
        case "i":
        case "I":
          togglePip();
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [togglePlay, seekBy, toggleFullscreen, togglePip, volume, muted]);

  /* ---------- seek bar interactions ---------- */
  const ratioFromEvent = (clientX: number) => {
    const bar = seekBarRef.current;
    if (!bar) return 0;
    const rect = bar.getBoundingClientRect();
    return Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
  };

  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => seekToRatio(ratioFromEvent(e.clientX));
    const up = () => setDragging(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging]);

  const handleSeekDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    setDragging(true);
    seekToRatio(ratioFromEvent(e.clientX));
  };

  const handleSeekHover = (e: React.PointerEvent) => {
    setHoverSeek(ratioFromEvent(e.clientX) * duration);
  };

  /* ---------- visualizer ---------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !visualizer) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let t = 0;
    const draw = () => {
      t += 0.045;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const bars = Math.max(28, Math.floor(w / 9));
      const gap = 3;
      const bw = (w - gap * (bars - 1)) / bars;
      const active = playingRef.current;
      for (let i = 0; i < bars; i++) {
        const wave =
          Math.abs(Math.sin(t * 1.7 + i * 0.55)) * 0.55 +
          Math.abs(Math.sin(t * 2.9 + i * 1.15)) * 0.3 +
          Math.abs(Math.sin(t * 5.1 + i * 2.1)) * 0.15;
        const target = active ? 0.18 + wave * 0.82 : 0.06;
        const bh = target * h;
        const grad = ctx.createLinearGradient(0, h - bh, 0, h);
        grad.addColorStop(0, "#22d3ee");
        grad.addColorStop(1, "#8b5cf6");
        ctx.globalAlpha = active ? 0.9 : 0.35;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(i * (bw + gap), h - bh, bw, bh, 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [visualizer, video.id]);

  const progress = duration ? (currentTime / duration) * 100 : 0;
  const cue = subtitles ? cueFor(video, currentTime) : null;
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div
      ref={containerRef}
      onMouseMove={poke}
      className={`group relative select-none overflow-hidden bg-black shadow-[0_30px_80px_-20px_rgba(139,92,246,0.45)] ${
        isFullscreen ? "h-full w-full" : "aspect-video rounded-2xl border border-white/10"
      }`}
    >
      <video
        ref={videoRef}
        src={video.src}
        poster={video.poster}
        loop={loop}
        onClick={() => {
          if (clickTimer.current) window.clearTimeout(clickTimer.current);
          clickTimer.current = window.setTimeout(() => {
            togglePlay();
            poke();
          }, 260);
        }}
        onDoubleClick={() => {
          if (clickTimer.current) window.clearTimeout(clickTimer.current);
          toggleFullscreen();
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onWaiting={() => setBuffering(true)}
        onPlaying={() => setBuffering(false)}
        onCanPlay={() => setBuffering(false)}
        onProgress={(e) => {
          const el = e.currentTarget;
          try {
            if (el.buffered.length && el.duration) setBuffered((el.buffered.end(el.buffered.length - 1) / el.duration) * 100);
          } catch {}
        }}
        onEnded={() => {
          if (!loop) onNext();
        }}
        className="h-full w-full cursor-pointer object-contain"
      />

      {/* buffering spinner */}
      {buffering && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-white/15 border-t-cyan-400" />
        </div>
      )}

      {/* center flash */}
      {flash && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div className="anim-pop flex h-20 w-20 items-center justify-center rounded-full bg-black/55 text-white ring-1 ring-white/20 backdrop-blur-sm">
            {flash === "play" ? <Play className="ml-1 h-9 w-9 fill-current" /> : <Pause className="h-9 w-9 fill-current" />}
          </div>
        </div>
      )}

      {/* subtitles */}
      {cue && (
        <div className="pointer-events-none absolute inset-x-0 bottom-32 z-10 flex justify-center px-8">
          <p className="max-w-2xl rounded-md bg-black/70 px-4 py-2 text-center text-[15px] font-medium leading-snug text-white sm:text-base">
            {cue}
          </p>
        </div>
      )}

      {/* skip intro */}
      {currentTime > 8 && currentTime < 22 && duration > 60 && (
        <button
          onClick={() => {
            const el = videoRef.current;
            if (el) el.currentTime = 22;
            toast("Intro skipped");
          }}
          className="absolute right-5 top-20 z-20 flex items-center gap-2 rounded-full border border-white/20 bg-black/60 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:border-cyan-400/60 hover:text-cyan-300"
        >
          Skip Intro <FastForward className="h-4 w-4" />
        </button>
      )}

      {/* top bar */}
      <div
        className={`absolute inset-x-0 top-0 z-20 flex items-start justify-between bg-gradient-to-b from-black/80 to-transparent px-5 pb-10 pt-4 transition-opacity duration-300 ${
          showControls || !playing ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-red-500/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> Now Playing
            </span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-cyan-300 ring-1 ring-white/15">
              {video.quality}
            </span>
            {rate !== 1 && (
              <span className="rounded-full bg-violet-500/80 px-2 py-0.5 text-[10px] font-bold text-white">
                {rate}x
              </span>
            )}
          </div>
          <h2 className="mt-2 truncate font-display text-lg font-bold text-white sm:text-xl">{video.title}</h2>
          <p className="truncate text-sm text-white/60">
            {video.director} · {video.year} · {video.codec}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => {
              setMenu(menu === "help" ? null : "help");
              poke();
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:bg-white/20"
            title="Shortcuts ( ? )"
          >
            <Keyboard className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={() => {
              onToggleTheater();
              toast(theater ? "Exit theater mode" : "Theater mode — cinema view");
            }}
            className="flex h-9 items-center gap-2 rounded-full bg-white/10 px-3 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20"
          >
            <Zap className="h-4 w-4 text-cyan-300" />
            <span className="hidden sm:inline">{theater ? "Exit Theater" : "Theater"}</span>
          </button>
        </div>
      </div>

      {/* big play button when paused */}
      {!playing && !buffering && (
        <button
          onClick={togglePlay}
          className="anim-pop absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 p-5 text-white shadow-[0_0_50px_rgba(139,92,246,0.7)] transition hover:scale-110"
          aria-label="Play"
        >
          <Play className="ml-1 h-10 w-10 fill-current" />
        </button>
      )}

      {/* visualizer */}
      {visualizer && (
        <div className="pointer-events-none absolute inset-x-0 bottom-24 z-10 hidden h-8 px-6 opacity-80 sm:block">
          <canvas ref={canvasRef} className="h-full w-full" />
        </div>
      )}

      {/* bottom controls */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 pb-3 pt-12 transition-opacity duration-300 sm:px-5 ${
          showControls || !playing ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* seek bar */}
        <div
          ref={seekBarRef}
          onPointerDown={handleSeekDown}
          onPointerMove={handleSeekHover}
          onPointerLeave={() => setHoverSeek(null)}
          className="group/seek relative flex h-6 cursor-pointer items-center"
        >
          {hoverSeek !== null && (
            <div
              className="pointer-events-none absolute -top-8 z-30 -translate-x-1/2 rounded-md bg-white px-2 py-0.5 text-xs font-bold text-black shadow-lg"
              style={{ left: `${(hoverSeek / (duration || 1)) * 100}%` }}
            >
              {formatTime(hoverSeek)}
            </div>
          )}
          <div className="relative h-1.5 w-full overflow-visible rounded-full bg-white/20 transition-all group-hover/seek:h-2.5">
            <div className="absolute inset-y-0 left-0 rounded-full bg-white/30" style={{ width: `${buffered}%` }} />
            <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-cyan-400 to-violet-500" style={{ width: `${progress}%` }} />
            {[25, 50, 75].map((p) => (
              <span key={p} className="absolute top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-white/70 ring-1 ring-black/40" style={{ left: `${p}%` }} />
            ))}
            <span
              className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_rgba(34,211,238,0.9)] ring-2 ring-cyan-400 transition-transform group-hover/seek:scale-125"
              style={{ left: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mt-1 flex items-center gap-1 sm:gap-2">
          <button onClick={togglePlay} className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15 hover:text-cyan-300" title="Play / Pause (K)">
            {playing ? <Pause className="h-6 w-6 fill-current" /> : <Play className="ml-0.5 h-6 w-6 fill-current" />}
          </button>
          <button onClick={() => seekBy(-10)} className="hidden h-10 w-10 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 sm:flex" title="Back 10s (J)">
            <Rewind className="h-5 w-5" />
          </button>
          <button onClick={onPrev} className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15" title="Previous">
            <SkipBack className="h-5 w-5 fill-current" />
          </button>
          <button onClick={onNext} className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15" title="Next">
            <SkipForward className="h-5 w-5 fill-current" />
          </button>
          <button onClick={() => seekBy(10)} className="hidden h-10 w-10 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 sm:flex" title="Forward 10s (L)">
            <FastForward className="h-5 w-5" />
          </button>

          <div className="ml-2 hidden items-center gap-1.5 text-sm tabular-nums text-white/90 sm:flex">
            <span className="font-semibold">{formatTime(currentTime)}</span>
            <span className="text-white/50">/ {formatTime(duration)}</span>
          </div>

          {/* volume */}
          <div className="ml-auto flex items-center gap-2">
            <button onClick={toggleMute} className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15" title="Mute (M)">
              <VolumeIcon className="h-5 w-5" />
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : volume}
              onChange={(e) => changeVolume(Number(e.target.value))}
              className="nova-range hidden w-24 lg:block"
              style={{ ["--fill" as string]: `${(muted ? 0 : volume) * 100}%` }}
              aria-label="Volume"
            />
          </div>

          <button
            onClick={() => setSubtitles((s) => !s)}
            className={`flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition ${
              subtitles ? "bg-cyan-500/25 text-cyan-300 ring-1 ring-cyan-400/50" : "text-white/80 hover:bg-white/15"
            }`}
            title="Subtitles (C)"
          >
            <Captions className="h-4.5 w-4.5" />
            <span className="hidden md:inline">CC</span>
          </button>
          <button
            onClick={togglePip}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/15 ${isPip ? "text-cyan-300" : "text-white"}`}
            title="Picture-in-Picture (I)"
          >
            <PictureInPicture2 className="h-5 w-5" />
          </button>
          <button
            onClick={() => {
              setMenu(menu === "settings" ? null : "settings");
              poke();
            }}
            className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15"
            title="Settings"
          >
            <Settings2 className="h-5 w-5" />
          </button>
          <button onClick={toggleFullscreen} className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15" title="Fullscreen (F)">
            {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
          </button>
        </div>

        {/* settings popover */}
        {menu === "settings" && (
          <div className="anim-fade-in absolute bottom-24 right-4 z-30 w-72 overflow-hidden rounded-2xl glass-strong p-4 shadow-2xl sm:right-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-xs font-bold uppercase tracking-widest text-cyan-300">Playback</span>
              <button onClick={() => setMenu(null)} className="text-white/60 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">Quality</p>
            <div className="mb-4 flex flex-wrap gap-2">
              {QUALITIES.map((q) => (
                <button
                  key={q}
                  onClick={() => {
                    setQuality(q);
                    toast(`Quality set to ${q}`);
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    quality === q ? "bg-violet-500 text-white" : "bg-white/10 text-white/80 hover:bg-white/20"
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">Speed</p>
            <div className="mb-4 flex flex-wrap gap-2">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  onClick={() => setRate(s)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    rate === s ? "bg-cyan-500 text-white" : "bg-white/10 text-white/80 hover:bg-white/20"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
            <div className="space-y-1 border-t border-white/10 pt-3">
              {[
                { label: "Subtitles", icon: Captions, on: subtitles, fn: () => setSubtitles(!subtitles) },
                { label: "Audio visualizer", icon: Gauge, on: visualizer, fn: () => setVisualizer(!visualizer) },
                { label: "Loop video", icon: Repeat, on: loop, fn: () => setLoop(!loop) },
              ].map((row) => (
                <button key={row.label} onClick={row.fn} className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm text-white/85 transition hover:bg-white/10">
                  <span className="flex items-center gap-2.5">
                    <row.icon className="h-4 w-4 text-cyan-300" /> {row.label}
                  </span>
                  <span className={`relative h-5 w-9 rounded-full transition ${row.on ? "bg-cyan-500" : "bg-white/20"}`}>
                    <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${row.on ? "left-[18px]" : "left-0.5"}`} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* help popover */}
        {menu === "help" && (
          <div className="anim-fade-in absolute bottom-24 right-4 z-30 w-72 overflow-hidden rounded-2xl glass-strong p-4 shadow-2xl sm:right-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-xs font-bold uppercase tracking-widest text-cyan-300">Keyboard Shortcuts</span>
              <button onClick={() => setMenu(null)} className="text-white/60 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <dl className="space-y-2 text-sm">
              {[
                ["K / Space", "Play · Pause"],
                ["J / L", "Back / Forward 10s"],
                ["↑ / ↓", "Volume up / down"],
                ["F", "Fullscreen"],
                ["M", "Mute"],
                ["C", "Subtitles"],
                ["I", "Picture-in-Picture"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between">
                  <dt className="rounded-md bg-white/10 px-2 py-1 font-mono text-xs font-semibold text-white">{k}</dt>
                  <dd className="text-white/70">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
