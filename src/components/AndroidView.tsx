import { useEffect, useRef, useState } from "react";
import {
  BatteryFull,
  Check,
  ChevronRight,
  CloudDownload,
  Cpu,
  Download,
  Home,
  Library,
  Moon,
  Play,
  QrCode as QrIcon,
  RotateCcw,
  RotateCw,
  Settings,
  Share2,
  ShieldCheck,
  Signal,
  Smartphone,
  Star,
  Wifi,
} from "lucide-react";
import { CATALOG, formatTime, type VideoItem } from "../data/catalog";

interface AndroidViewProps {
  toast: (msg: string) => void;
}

const CHECKS = [
  "4K HDR + Dolby Vision",
  "Gesture volume & brightness",
  "Picture-in-Picture",
  "Background playback service",
  "Offline downloads (Wi-Fi)",
  "Subtitle engine · 30+ languages",
  "Chromecast / TV casting",
  "Sleep timer & resume",
];

function QrCode({ size = 25 }: { size?: number }) {
  // deterministic pseudo-random module pattern with finder squares
  const modules: boolean[][] = [];
  for (let y = 0; y < size; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < size; x++) {
      const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      row.push(v - Math.floor(v) > 0.5);
    }
    modules.push(row);
  }
  const finder = (cx: number, cy: number) => {
    for (let dy = -1; dy <= 3; dy++)
      for (let dx = -1; dx <= 3; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || y < 0 || x >= size || y >= size) continue;
        const ring = Math.max(Math.abs(dx), Math.abs(dy));
        modules[y][x] = ring !== 2;
      }
  };
  finder(3, 3);
  finder(size - 4, 3);
  finder(3, size - 4);

  return (
    <div className="grid grid-cols-[repeat(25,1fr)] gap-0 rounded-lg bg-white p-2.5 shadow-lg" style={{ width: 148, height: 148 }}>
      {modules.flatMap((row, y) => row.map((on, x) => (
        <span key={`${x}-${y}`} className={on ? "bg-slate-900" : "bg-white"} style={{ aspectRatio: "1" }} />
      )))}
    </div>
  );
}

export default function AndroidView({ toast }: AndroidViewProps) {
  const [videos] = useState<VideoItem[]>(CATALOG);
  const [activeId, setActiveId] = useState(CATALOG[0].id);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [tab, setTab] = useState<"home" | "library" | "settings">("home");
  const [expanded, setExpanded] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [quality, setQuality] = useState("1080p HD");
  const [settings, setSettings] = useState({ night: true, autoplay: true, downloads: false, cast: true });
  const videoRef = useRef<HTMLVideoElement>(null);
  const active = videos.find((v) => v.id === activeId) ?? videos[0];

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.load();
    el.play().catch(() => {});
  }, [activeId]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = speed;
  }, [speed]);

  const index = videos.findIndex((v) => v.id === activeId);
  const step = (d: number) => setActiveId(videos[(index + d + videos.length) % videos.length].id);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  const now = new Date();
  const clock = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      {/* ---------- Phone ---------- */}
      <div className="relative mx-auto w-full max-w-[420px]">
        <div className="pointer-events-none absolute -left-8 top-24 z-0 hidden animate-float rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-cyan-300 backdrop-blur sm:block">
          ExoPlayer 1.5
        </div>
        <div className="pointer-events-none absolute -right-6 top-56 z-0 hidden animate-float rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-violet-300 backdrop-blur [animation-delay:1.2s] sm:block">
          4K HDR · 120fps
        </div>
        <div className="pointer-events-none absolute -left-10 bottom-40 z-0 hidden animate-float rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-white/80 backdrop-blur [animation-delay:2.1s] sm:block">
          Kotlin · Compose
        </div>

        <div className="relative z-10 overflow-hidden rounded-[3rem] border-[10px] border-slate-800 bg-[#05070f] shadow-[0_50px_100px_-30px_rgba(139,92,246,0.5)] ring-1 ring-white/15">
          {/* punch-hole camera */}
          <div className="absolute left-1/2 top-2.5 z-40 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-slate-900 ring-1 ring-white/20" />

          {/* status bar */}
          <div className="relative z-30 flex items-center justify-between px-6 pb-1 pt-3 text-white">
            <span className="text-xs font-semibold tabular-nums">{clock}</span>
            <span className="flex items-center gap-1.5">
              <Signal className="h-3.5 w-3.5" />
              <Wifi className="h-3.5 w-3.5" />
              <BatteryFull className="h-4 w-4" />
            </span>
          </div>

          {/* app header */}
          <div className="flex items-center justify-between px-5 pb-2 pt-1">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500">
                <Play className="ml-0.5 h-3.5 w-3.5 fill-white text-white" />
              </span>
              <span className="font-display text-sm font-bold tracking-widest text-white">
                NOVA <span className="text-cyan-300">HD</span>
              </span>
            </div>
            <button onClick={() => toast("Signed in as nova@hdplayer.app")} className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 text-xs font-bold text-white">
              N
            </button>
          </div>

          {/* screen body */}
          <div className="h-[560px] overflow-hidden">
            {tab === "home" && (
              <div className="flex h-full flex-col">
                {/* mini player */}
                <div className="px-4 pt-1">
                  <div className="relative aspect-video overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
                    <video
                      ref={videoRef}
                      src={active.src}
                      poster={active.poster}
                      onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                      onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                      onPlay={() => setPlaying(true)}
                      onPause={() => setPlaying(false)}
                      onEnded={() => step(1)}
                      className="h-full w-full object-contain"
                    />
                    <span className="absolute left-2 top-2 rounded-full bg-red-500/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-white">
                      {active.quality}
                    </span>
                    <button
                      onClick={() => setExpanded((e) => !e)}
                      className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white ring-1 ring-white/20 backdrop-blur"
                    >
                      {expanded ? "Collapse" : "Expand"}
                    </button>
                    {!playing && (
                      <button onClick={togglePlay} className="anim-pop absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 shadow-[0_0_30px_rgba(139,92,246,0.7)]">
                        <Play className="ml-0.5 h-6 w-6 fill-white text-white" />
                      </button>
                    )}
                  </div>

                  <p className="mt-2.5 truncate text-sm font-semibold text-white">{active.title}</p>
                  <p className="text-xs text-white/50">
                    {active.director} · {active.year} · {active.codec}
                  </p>

                  {/* seek */}
                  <input
                    type="range"
                    min={0}
                    max={duration || 1}
                    step={0.1}
                    value={currentTime}
                    onChange={(e) => {
                      if (videoRef.current) videoRef.current.currentTime = Number(e.target.value);
                    }}
                    className="nova-range mt-3 w-full"
                    style={{ ["--fill" as string]: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                  />
                  <div className="mt-1 flex items-center justify-between text-[11px] tabular-nums text-white/55">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>

                  {/* controls */}
                  <div className="mt-2 flex items-center justify-between px-1">
                    <button onClick={() => step(-1)} className="flex h-10 w-10 items-center justify-center rounded-full text-white ring-1 ring-white/10 transition hover:bg-white/10">
                      <RotateCcw className="h-4 w-4" />
                    </button>
                    <button onClick={() => videoRef.current && (videoRef.current.currentTime -= 10)} className="flex h-10 w-10 items-center justify-center rounded-full text-white ring-1 ring-white/10 transition hover:bg-white/10">
                      <span className="text-xs font-bold">-10s</span>
                    </button>
                    <button onClick={togglePlay} className="flex h-13 w-13 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 p-4 shadow-lg shadow-violet-500/40">
                      {playing ? (
                        <span className="flex gap-1">
                          <span className="h-4 w-1.5 rounded bg-white" />
                          <span className="h-4 w-1.5 rounded bg-white" />
                        </span>
                      ) : (
                        <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
                      )}
                    </button>
                    <button onClick={() => videoRef.current && (videoRef.current.currentTime += 10)} className="flex h-10 w-10 items-center justify-center rounded-full text-white ring-1 ring-white/10 transition hover:bg-white/10">
                      <span className="text-xs font-bold">+10s</span>
                    </button>
                    <button onClick={() => step(1)} className="flex h-10 w-10 items-center justify-center rounded-full text-white ring-1 ring-white/10 transition hover:bg-white/10">
                      <RotateCw className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => setSpeed(speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1)}
                      className="flex-1 rounded-full bg-white/5 py-2 text-xs font-bold text-cyan-300 ring-1 ring-white/10 transition hover:bg-white/10"
                    >
                      Speed {speed}x
                    </button>
                    <button
                      onClick={() => setQuality(quality === "1080p HD" ? "4K UHD" : "1080p HD")}
                      className="flex-1 rounded-full bg-white/5 py-2 text-xs font-bold text-violet-300 ring-1 ring-white/10 transition hover:bg-white/10"
                    >
                      {quality}
                    </button>
                    <button onClick={() => toast("Casting to NOVA TV (Living Room)")} className="flex-1 rounded-full bg-white/5 py-2 text-xs font-bold text-white/80 ring-1 ring-white/10 transition hover:bg-white/10">
                      Cast
                    </button>
                  </div>
                </div>

                {/* queue */}
                {!expanded && (
                  <div className="mt-4 flex-1 overflow-y-auto px-4 pb-2">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-white/45">Queue</p>
                    <div className="space-y-1">
                      {videos.map((v) => (
                        <button
                          key={v.id}
                          onClick={() => setActiveId(v.id)}
                          className={`flex w-full items-center gap-3 rounded-xl p-1.5 text-left transition ${
                            v.id === activeId ? "bg-violet-500/20 ring-1 ring-violet-400/40" : "hover:bg-white/5"
                          }`}
                        >
                          <span className="relative h-11 w-20 shrink-0 overflow-hidden rounded-lg bg-black">
                            <img src={v.poster} alt="" className="h-full w-full object-cover" loading="lazy" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium text-white">{v.title}</span>
                            <span className="text-[11px] text-white/45">{v.duration} · {v.quality}</span>
                          </span>
                          {v.id === activeId && playing && (
                            <span className="flex items-end gap-[2px]">
                              {[0, 1, 2].map((i) => (
                                <span key={i} className="eq-bar w-1 rounded bg-cyan-300" style={{ height: 12, animationDelay: `${i * 0.15}s` }} />
                              ))}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === "library" && (
              <div className="h-full overflow-y-auto px-4 pb-4 pt-2">
                <p className="mb-3 text-sm font-semibold text-white">Your library</p>
                <div className="grid grid-cols-2 gap-3">
                  {videos.map((v) => (
                    <button key={v.id} onClick={() => { setActiveId(v.id); setTab("home"); }} className="overflow-hidden rounded-2xl bg-white/5 text-left ring-1 ring-white/10 transition hover:ring-cyan-400/60">
                      <span className="relative block h-24">
                        <img src={v.poster} alt="" className="h-full w-full object-cover" loading="lazy" />
                        <span className="absolute bottom-1.5 right-1.5 rounded bg-black/75 px-1.5 py-px text-[10px] font-semibold text-white">{v.duration}</span>
                      </span>
                      <span className="block truncate px-2.5 py-2 text-xs font-medium text-white/90">{v.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tab === "settings" && (
              <div className="h-full overflow-y-auto px-4 pb-4 pt-2">
                <p className="mb-3 text-sm font-semibold text-white">Settings</p>
                <div className="space-y-2">
                  {(
                    [
                      ["night", "Night mode", "Dim the interface for late sessions"],
                      ["autoplay", "Autoplay next", "Play the next video automatically"],
                      ["downloads", "Wi-Fi only downloads", "Save data on mobile networks"],
                      ["cast", "Casting enabled", "Discover TVs & Chromecast devices"],
                    ] as const
                  ).map(([key, label, sub]) => (
                    <button
                      key={key}
                      onClick={() => setSettings((s) => ({ ...s, [key]: !s[key] }))}
                      className="flex w-full items-center justify-between rounded-2xl bg-white/5 p-3.5 text-left ring-1 ring-white/10 transition hover:bg-white/10"
                    >
                      <span>
                        <span className="block text-sm font-semibold text-white">{label}</span>
                        <span className="block text-xs text-white/50">{sub}</span>
                      </span>
                      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${settings[key] ? "bg-cyan-500" : "bg-white/15"}`}>
                        <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${settings[key] ? "left-6" : "left-1"}`} />
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mb-2 mt-5 text-[11px] font-bold uppercase tracking-widest text-white/45">Default quality</p>
                <div className="flex flex-wrap gap-2">
                  {["Auto", "4K UHD", "1080p HD", "720p"].map((q) => (
                    <button
                      key={q}
                      onClick={() => setQuality(q)}
                      className={`rounded-full px-3.5 py-2 text-xs font-bold ring-1 ring-white/10 transition ${
                        quality === q ? "bg-violet-500 text-white" : "bg-white/5 text-white/70 hover:bg-white/10"
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
                <div className="mt-5 rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/10 p-4 ring-1 ring-white/10">
                  <p className="flex items-center gap-2 text-sm font-semibold text-white">
                    <ShieldCheck className="h-4 w-4 text-cyan-300" /> Synced with Web
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-white/60">
                    Favorites, history and downloads stay in sync across your phone, tablet and browser.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* bottom nav */}
          <div className="relative z-30 flex items-center justify-around border-t border-white/10 bg-[#070b16]/95 px-6 pb-5 pt-3">
            {(
              [
                ["home", Home, "Home"],
                ["library", Library, "Library"],
                ["settings", Settings, "Settings"],
              ] as const
            ).map(([t, Icon, label]) => (
              <button key={t} onClick={() => setTab(t)} className={`flex flex-col items-center gap-1 transition ${tab === t ? "text-cyan-300" : "text-white/45 hover:text-white"}`}>
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-semibold">{label}</span>
                {tab === t && <span className="h-1 w-5 rounded-full bg-cyan-400" />}
              </button>
            ))}
          </div>

          {/* home indicator */}
          <div className="relative z-30 pb-2">
            <div className="mx-auto h-1 w-28 rounded-full bg-white/30" />
          </div>
        </div>
      </div>

      {/* ---------- Build & install ---------- */}
      <div className="space-y-5">
        <div className="anim-fade-up">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
            <Smartphone className="h-4 w-4" /> Android app
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">
            Pocket cinema, <span className="shimmer-text">engineered</span> for Android.
          </h2>
          <p className="mt-3 max-w-lg leading-relaxed text-white/60">
            The same NOVA engine, rebuilt in Kotlin with Media3 / ExoPlayer. Hardware decoding, gesture controls and
            a background service keep playback flawless from phone to TV.
          </p>
        </div>

        <div className="anim-fade-up grid gap-5 sm:grid-cols-[auto_1fr] rounded-2xl border border-white/10 bg-[#0a0f1e]/80 p-5 [animation-delay:0.08s]">
          <div className="flex flex-col items-center gap-3">
            <div className="rounded-2xl bg-white p-2 shadow-lg shadow-violet-500/20">
              <QrCode />
            </div>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-white/50">
              <QrIcon className="h-3.5 w-3.5" /> Scan to install
            </p>
          </div>
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-display text-lg font-bold text-white">NOVA HD Player</p>
                <p className="mt-0.5 text-sm text-white/50">
                  v3.2.1 · <span className="font-mono text-xs">com.nova.hdplayer</span>
                </p>
              </div>
              <span className="flex items-center gap-1 rounded-full bg-amber-400/10 px-2.5 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-400/30">
                <Star className="h-3.5 w-3.5 fill-current" /> 4.8
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                ["18.4 MB", "APK size"],
                ["Android 7+", "Min SDK 24"],
                ["35", "Target SDK"],
              ].map(([v, l]) => (
                <div key={l} className="rounded-xl bg-white/5 px-2 py-2.5 ring-1 ring-white/10">
                  <p className="text-sm font-bold text-white">{v}</p>
                  <p className="text-[11px] text-white/50">{l}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => toast("NOVA-HD-v3.2.1.apk download started — 18.4 MB")}
                className="anim-ring flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/30 transition hover:opacity-90"
              >
                <Download className="h-4 w-4" /> Download APK
              </button>
              <button
                onClick={() => toast("Share sheet opened — link copied to clipboard")}
                className="flex items-center justify-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-sm font-bold text-white ring-1 ring-white/15 transition hover:bg-white/10"
              >
                <Share2 className="h-4 w-4" /> Share
              </button>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-white/45">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Signed with release key · SHA-256 verified · No ads, no trackers
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="anim-fade-up rounded-2xl border border-white/10 bg-[#0a0f1e]/80 p-5 [animation-delay:0.14s]">
            <p className="flex items-center gap-2 text-sm font-bold text-white">
              <CloudDownload className="h-4 w-4 text-cyan-300" /> Install in 4 steps
            </p>
            <ol className="mt-4 space-y-3.5">
              {[
                "Download the APK (or scan the QR code).",
                "Allow “Install unknown apps” for your browser.",
                "Open the APK and tap Install.",
                "Launch NOVA — sign in to sync your library.",
              ].map((s, i) => (
                <li key={s} className="flex items-start gap-3 text-sm text-white/70">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-xs font-bold text-cyan-300 ring-1 ring-cyan-400/40">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{s}</span>
                  {i < 3 && <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-white/25" />}
                </li>
              ))}
            </ol>
          </div>
          <div className="anim-fade-up rounded-2xl border border-white/10 bg-[#0a0f1e]/80 p-5 [animation-delay:0.2s]">
            <p className="flex items-center gap-2 text-sm font-bold text-white">
              <Cpu className="h-4 w-4 text-violet-300" /> Built with
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {["Kotlin", "Jetpack Compose", "Media3 / ExoPlayer", "MediaSession", "MVVM + Hilt", "Room", "WorkManager", "Ktor API", "GitHub Actions"].map((t) => (
                <span key={t} className="rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/75 ring-1 ring-white/10">
                  {t}
                </span>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-white/45">
              <Moon className="h-3.5 w-3.5" /> Material You · Adaptive icons · TV & Auto support
            </p>
          </div>
        </div>

        <div className="anim-fade-up rounded-2xl border border-white/10 bg-[#0a0f1e]/80 p-5 [animation-delay:0.26s]">
          <p className="text-sm font-bold text-white">Android capabilities</p>
          <ul className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {CHECKS.map((c) => (
              <li key={c} className="flex items-center gap-2.5 text-sm text-white/70">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-400/40">
                  <Check className="h-3 w-3 text-emerald-300" />
                </span>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
