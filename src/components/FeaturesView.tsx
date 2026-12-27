import { useEffect, useState } from "react";
import {
  Captions,
  Cast,
  Check,
  Clapperboard,
  Download,
  Gauge,
  Hand,
  Keyboard,
  MonitorPlay,
  MoonStar,
  PictureInPicture2,
  Play,
  Sparkles,
  Tv,
  X,
} from "lucide-react";

const FEATURES = [
  {
    icon: Hand,
    title: "Gesture controls",
    body: "Swipe up/down for volume, left/right for brightness, drag horizontally to scrub. No menus, no fuss — just touch.",
    accent: "text-cyan-300 bg-cyan-400/10 ring-cyan-400/30",
  },
  {
    icon: PictureInPicture2,
    title: "True picture-in-picture",
    body: "Keep watching while you browse. NOVA floats a crisp mini-player over any app, on Android and the web.",
    accent: "text-violet-300 bg-violet-400/10 ring-violet-400/30",
  },
  {
    icon: Captions,
    title: "Subtitle engine",
    body: "30+ languages, auto-sync, custom styling and offline packs. SRT, VTT, ASS and embedded tracks all supported.",
    accent: "text-amber-300 bg-amber-400/10 ring-amber-400/30",
  },
  {
    icon: Cast,
    title: "Cast to anything",
    body: "Chromecast, Android TV, Fire TV and DLNA. One tap mirrors the stage to the big screen in full 4K.",
    accent: "text-emerald-300 bg-emerald-400/10 ring-emerald-400/30",
  },
  {
    icon: MoonStar,
    title: "Night mode & sleep timer",
    body: "True-black OLED theme, adaptive dimming and a sleep timer that fades playback to silence. Built for 2 AM sessions.",
    accent: "text-indigo-300 bg-indigo-400/10 ring-indigo-400/30",
  },
  {
    icon: Gauge,
    title: "Precision playback",
    body: "0.25x to 2x speed, frame-stepping, A-B repeat, chapter bookmarks and 10-second skip — all keyboard friendly.",
    accent: "text-rose-300 bg-rose-400/10 ring-rose-400/30",
  },
  {
    icon: Download,
    title: "Offline downloads",
    body: "Save up to 4K over Wi-Fi, watch later anywhere. Smart storage caps keep your device tidy automatically.",
    accent: "text-sky-300 bg-sky-400/10 ring-sky-400/30",
  },
  {
    icon: Tv,
    title: "HDR10+ & Dolby Vision",
    body: "Hardware-accelerated decoding for H.265, AV1 and VP9. Colors stay true, blacks stay black, motion stays smooth.",
    accent: "text-fuchsia-300 bg-fuchsia-400/10 ring-fuchsia-400/30",
  },
];

function Stat({ value, suffix, label, sub, delay }: { value: number; suffix: string; label: string; sub: string; delay: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const dur = 1400;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <div className="anim-fade-up rounded-2xl border border-white/10 bg-[#0a0f1e]/80 p-5 text-center" style={{ animationDelay: delay }}>
      <p className="font-display text-4xl font-bold text-white">
        {n}
        <span className="text-cyan-300">{suffix}</span>
      </p>
      <p className="mt-1.5 text-sm font-semibold text-white/80">{label}</p>
      <p className="text-xs text-white/45">{sub}</p>
    </div>
  );
}

const COMPARE: [string, string, string][] = [
  ["Max resolution", "4K UHD (hardware)", "4K UHD (hardware)"],
  ["Playback engine", "HTML5 + adaptive HLS", "Media3 / ExoPlayer"],
  ["Picture-in-Picture", "Yes", "Yes"],
  ["Offline downloads", "Local files only", "Wi-Fi 4K downloads"],
  ["Gesture controls", "—", "Volume / brightness / seek"],
  ["Casting", "—", "Chromecast · TV · DLNA"],
  ["Keyboard shortcuts", "Full support", "Remote + voice"],
  ["Sync", "Favorites & history", "Full library sync"],
];

const SHORTCUTS: [string, string][] = [
  ["K / Space", "Play · Pause"],
  ["J / L", "Back / Forward 10s"],
  ["F", "Fullscreen"],
  ["M", "Mute"],
  ["C", "Subtitles"],
  ["I", "Picture-in-Picture"],
  ["↑ / ↓", "Volume"],
  ["← / →", "Seek 5s"],
];

export default function FeaturesView({ toast }: { toast: (msg: string) => void }) {
  return (
    <div className="space-y-10">
      <div className="anim-fade-up text-center">
        <p className="flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
          <Sparkles className="h-4 w-4" /> Why NOVA
        </p>
        <h2 className="mx-auto mt-2 max-w-2xl font-display text-3xl font-bold leading-tight sm:text-4xl">
          One engine. <span className="shimmer-text">Every screen.</span>
        </h2>
        <p className="mx-auto mt-3 max-w-xl leading-relaxed text-white/60">
          The web player you are using right now shares its design language, playback model and playlist with the
          Android app — so your watchlist feels identical everywhere.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat value={4} suffix="K" label="Maximum resolution" sub="HDR10+ · Dolby Vision" delay="0s" />
        <Stat value={40} suffix="+" label="Formats supported" sub="MP4 · MKV · WebM · AV1…" delay="0.06s" />
        <Stat value={120} suffix="fps" label="Smooth playback" sub="Hardware decode path" delay="0.12s" />
        <Stat value={0} suffix="" label="Ads & trackers" sub="Private by design" delay="0.18s" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f, i) => (
          <article
            key={f.title}
            className="anim-fade-up group rounded-2xl border border-white/10 bg-[#0a0f1e]/80 p-5 transition hover:-translate-y-1 hover:border-cyan-400/40 hover:shadow-[0_20px_50px_-20px_rgba(34,211,238,0.45)]"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${f.accent}`}>
              <f.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold text-white">{f.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-white/60">{f.body}</p>
          </article>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="anim-fade-up overflow-hidden rounded-2xl border border-white/10 bg-[#0a0f1e]/80 lg:col-span-3">
          <div className="border-b border-white/10 px-5 py-4">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-widest text-white">
              <Clapperboard className="h-4 w-4 text-cyan-300" /> Web vs Android
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-white/45">
                  <th className="px-5 py-3 font-semibold">Capability</th>
                  <th className="px-5 py-3 font-semibold text-cyan-300">Web</th>
                  <th className="px-5 py-3 font-semibold text-violet-300">Android</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([label, web, android]) => (
                  <tr key={label} className="border-b border-white/5 last:border-0 transition hover:bg-white/5">
                    <td className="px-5 py-3 font-medium text-white/85">{label}</td>
                    <td className="px-5 py-3 text-white/60">{web}</td>
                    <td className="px-5 py-3 text-white/60">{android}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="anim-fade-up space-y-5 [animation-delay:0.08s] lg:col-span-2">
          <div className="rounded-2xl border border-white/10 bg-[#0a0f1e]/80 p-5">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-widest text-white">
              <Keyboard className="h-4 w-4 text-cyan-300" /> Shortcuts
            </h3>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {SHORTCUTS.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-2">
                  <dt className="rounded-md bg-white/10 px-2 py-1 font-mono text-[11px] font-semibold text-white">{k}</dt>
                  <dd className="text-right text-xs text-white/55">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="overflow-hidden rounded-2xl border border-cyan-400/25 bg-gradient-to-br from-violet-600/25 via-[#0a0f1e] to-cyan-500/20 p-5">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-widest text-white">
              <MonitorPlay className="h-4 w-4 text-cyan-300" /> Try it live
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              The Web Player tab is a real, working build — play, scrub, upload your own files and toggle PiP.
            </p>
            <button
              onClick={() => toast("Switch to the Web Player tab to try it live")}
              className="mt-4 flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/30 transition hover:opacity-90"
            >
              <Play className="h-4 w-4 fill-current" /> Open Web Player
            </button>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-white/50">
              <Check className="h-3.5 w-3.5 text-emerald-400" /> No install required
              <X className="ml-2 h-3.5 w-3.5 text-rose-400" /> No account needed
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
