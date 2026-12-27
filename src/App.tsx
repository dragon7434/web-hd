import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Download,
  GitBranch,
  Heart,
  MonitorPlay,
  Play,
  Share2,
  Smartphone,
  Sparkles,
  Star,
  Tags,
  ThumbsUp,
  Workflow,
  X,
} from "lucide-react";
import Player from "./components/Player";
import PlaylistPanel from "./components/PlaylistPanel";
import AndroidView from "./components/AndroidView";
import FeaturesView from "./components/FeaturesView";
import ProjectView from "./components/ProjectView";
import GitHubYamlView from "./components/GitHubYamlView";
import { CATALOG, type VideoItem } from "./data/catalog";

type Tab = "player" | "android" | "features" | "project" | "cicd";

const NAV: { id: Tab; label: string; icon: typeof Play }[] = [
  { id: "player", label: "Web Player", icon: MonitorPlay },
  { id: "android", label: "Android App", icon: Smartphone },
  { id: "features", label: "Features", icon: Sparkles },
  { id: "project", label: "Project", icon: GitBranch },
  { id: "cicd", label: "GitHub YAML", icon: Workflow },
];

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [tab, setTab] = useState<Tab>("cicd");
  const [videos, setVideos] = useState<VideoItem[]>(CATALOG);
  const [activeId, setActiveId] = useState(() => load("nova-last", CATALOG[0].id));
  const [favorites, setFavorites] = useState<string[]>(() => load("nova-favorites", []));
  const [liked, setLiked] = useState<string[]>(() => load("nova-liked", []));
  const [theater, setTheater] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const toast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2800);
  };

  useEffect(() => {
    localStorage.setItem("nova-favorites", JSON.stringify(favorites));
  }, [favorites]);
  useEffect(() => {
    localStorage.setItem("nova-liked", JSON.stringify(liked));
  }, [liked]);

  const activeIndex = videos.findIndex((v) => v.id === activeId);
  const active = videos[activeIndex] ?? videos[0];

  const select = (id: string) => {
    setActiveId(id);
    localStorage.setItem("nova-last", JSON.stringify(id));
  };

  const step = (d: number) => {
    const next = videos[(activeIndex + d + videos.length) % videos.length];
    if (next) select(next.id);
  };

  const toggleFavorite = (id: string) =>
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  const addLocal = (items: VideoItem[]) => {
    setVideos((v) => [...v, ...items]);
    if (items.length) select(items[0].id);
  };

  const resume = useMemo(() => {
    const played = videos.filter((v) => v.id !== active.id).slice(0, 4);
    return played;
  }, [videos, active]);

  const isFav = favorites.includes(active.id);
  const isLiked = liked.includes(active.id);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-void font-sans text-white">
      {/* ambient background */}
      <div className="pointer-events-none fixed inset-0">
        <img src="/images/nebula.jpg" alt="" className="h-full w-full object-cover opacity-[0.16]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#04060d]/60 via-[#04060d]/85 to-[#04060d]" />
        <div className="absolute -left-32 top-24 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute -right-32 top-64 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />
      </div>

      {/* ---------- header ---------- */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#04060d]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <button onClick={() => setTab("player")} className="flex items-center gap-2.5">
            <span className="anim-ring flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 shadow-lg shadow-violet-500/40">
              <Play className="ml-0.5 h-4.5 w-4.5 fill-white text-white" />
            </span>
            <span className="text-left leading-none">
              <span className="block font-display text-base font-black tracking-wider">
                NOVA <span className="text-cyan-300">HD</span>
              </span>
              <span className="block text-[9px] font-semibold uppercase tracking-[0.28em] text-white/45">Media Player</span>
            </span>
          </button>

          <nav className="ml-4 hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => setTab(n.id)}
                className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                  tab === n.id
                    ? "bg-gradient-to-r from-violet-500 to-cyan-500 text-white shadow-lg shadow-violet-500/30"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <n.icon className="h-4 w-4" /> {n.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setTab("cicd")}
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/70 transition hover:bg-white/10 hover:text-white sm:flex"
              title="GitHub Actions YAML"
            >
              <GitBranch className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={() => setTab("android")}
              className="hidden items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/30 transition hover:opacity-90 sm:flex"
            >
              <Download className="h-4 w-4" /> Get Android App
            </button>
          </div>
        </div>
        {/* mobile nav */}
        <nav className="flex gap-1 overflow-x-auto px-4 pb-3 md:hidden">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => setTab(n.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                tab === n.id ? "bg-gradient-to-r from-violet-500 to-cyan-500 text-white" : "bg-white/5 text-white/60 ring-1 ring-white/10"
              }`}
            >
              <n.icon className="h-3.5 w-3.5" /> {n.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        {tab === "player" && (
          <>
            {/* hero strip */}
            <div className="anim-fade-up mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">Web Player · v3.2.1</p>
                <h1 className="mt-1 font-display text-3xl font-bold leading-tight sm:text-4xl">
                  Watch in <span className="shimmer-text">true HD</span>, right now.
                </h1>
                <p className="mt-1.5 max-w-xl text-sm text-white/55">
                  Stream the built-in library, drop in your own files, and use the keyboard —{" "}
                  <span className="font-mono text-white/75">K</span> play ·{" "}
                  <span className="font-mono text-white/75">J/L</span> ±10s ·{" "}
                  <span className="font-mono text-white/75">F</span> fullscreen.
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Engine online · {videos.length} videos
              </div>
            </div>

            <div className={`grid items-start gap-5 ${theater ? "xl:grid-cols-1" : "xl:grid-cols-[1fr_380px]"}`}>
              <div className="min-w-0 space-y-5">
                <Player
                  key={active.id}
                  video={active}
                  theater={theater}
                  onToggleTheater={() => setTheater((t) => !t)}
                  onNext={() => step(1)}
                  onPrev={() => step(-1)}
                  toast={toast}
                />

                {/* now playing info */}
                <section className="anim-fade-up rounded-2xl border border-white/10 bg-[#0a0f1e]/80 p-5 [animation-delay:0.05s]">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="font-display text-xl font-bold text-white sm:text-2xl">{active.title}</h2>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/50">
                        <span>{active.director}</span>
                        <span>{active.year}</span>
                        <span className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" /> 4.8
                        </span>
                        <span>{active.views} views</span>
                        <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[11px] font-bold text-violet-300 ring-1 ring-violet-400/30">
                          {active.quality}
                        </span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setLiked((l) => (isLiked ? l.filter((x) => x !== active.id) : [...l, active.id]))}
                        className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                          isLiked ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/30" : "bg-white/5 text-white/80 ring-1 ring-white/10 hover:bg-white/10"
                        }`}
                      >
                        <ThumbsUp className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} /> {isLiked ? "Liked" : "Like"}
                      </button>
                      <button
                        onClick={() => toggleFavorite(active.id)}
                        className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                          isFav ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30" : "bg-white/5 text-white/80 ring-1 ring-white/10 hover:bg-white/10"
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? "fill-current" : ""}`} /> {isFav ? "Favorited" : "Favorite"}
                      </button>
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(`${window.location.origin}/watch/${active.id}`).catch(() => {});
                          toast("Watch link copied to clipboard");
                        }}
                        className="flex items-center gap-2 rounded-full bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/80 ring-1 ring-white/10 transition hover:bg-white/10"
                      >
                        <Share2 className="h-4 w-4" /> Share
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 leading-relaxed text-white/65">{active.description}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/40">
                      <Tags className="h-3.5 w-3.5" /> Tags
                    </span>
                    {active.tags.map((t) => (
                      <span key={t} className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-white/70 ring-1 ring-white/10">
                        {t}
                      </span>
                    ))}
                    <span className="ml-auto font-mono text-xs text-white/40">
                      {active.codec} · {active.size ?? "Adaptive stream"}
                    </span>
                  </div>
                </section>

                {/* continue watching */}
                {resume.length > 0 && (
                  <section>
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="font-display text-sm font-bold uppercase tracking-widest text-white">Up next in library</h3>
                      <span className="text-xs text-white/45">Autoplay continues when a video ends</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {resume.map((v) => (
                        <button
                          key={v.id}
                          onClick={() => select(v.id)}
                          className="group overflow-hidden rounded-2xl border border-white/10 bg-[#0a0f1e]/80 text-left transition hover:-translate-y-0.5 hover:border-cyan-400/50"
                        >
                          <span className="relative block aspect-video overflow-hidden">
                            {v.poster ? (
                              <img src={v.poster} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
                            ) : (
                              <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-600/50 to-cyan-500/30">
                                <Play className="h-6 w-6 fill-white text-white" />
                              </span>
                            )}
                            <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                              <Play className="h-8 w-8 fill-white text-white" />
                            </span>
                            <span className="absolute bottom-1.5 right-1.5 rounded bg-black/75 px-1.5 py-px text-[11px] font-semibold tabular-nums text-white">
                              {v.duration}
                            </span>
                          </span>
                          <span className="block truncate px-3 py-2.5 text-sm font-medium text-white/90">{v.title}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              {!theater && (
                <div className="xl:sticky xl:top-24">
                  <PlaylistPanel
                    videos={videos}
                    activeId={active.id}
                    favorites={favorites}
                    onSelect={select}
                    onToggleFavorite={toggleFavorite}
                    onAddLocal={addLocal}
                    toast={toast}
                  />
                </div>
              )}
            </div>
          </>
        )}

        {tab === "android" && <AndroidView toast={toast} />}
        {tab === "features" && <FeaturesView toast={toast} />}
        {tab === "project" && <ProjectView toast={toast} onOpenCicd={() => setTab("cicd")} />}
        {tab === "cicd" && <GitHubYamlView toast={toast} />}
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-black/30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-6 sm:px-6 lg:px-8">
          <span className="flex items-center gap-2 font-display text-sm font-bold tracking-wider">
            <Play className="h-4 w-4 fill-cyan-300 text-cyan-300" /> NOVA <span className="text-cyan-300">HD</span>
          </span>
          <p className="text-sm text-white/45">Web + Android media player · Kotlin / Media3 · React / TypeScript · GitHub Actions YAML · v3.2.1</p>
          <div className="ml-auto flex items-center gap-2 text-xs text-white/45">
            <span className="flex items-center gap-1">
              <Check className="h-3.5 w-3.5 text-emerald-400" /> All systems operational
            </span>
            <span>·</span>
            <span>© 2026 NOVA Labs</span>
          </div>
        </div>
      </footer>

      {/* toast */}
      {toastMsg && (
        <div className="anim-pop fixed bottom-6 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-3 rounded-full border border-cyan-400/40 bg-[#070b16] py-3 pl-4 pr-5 shadow-[0_20px_50px_rgba(0,0,0,0.6)] ring-1 ring-white/10">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20">
            <Check className="h-3.5 w-3.5 text-emerald-300" />
          </span>
          <p className="whitespace-nowrap text-sm font-medium text-white">{toastMsg}</p>
          <button
            onClick={() => setToastMsg(null)}
            className="text-white/50 transition hover:text-white"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
