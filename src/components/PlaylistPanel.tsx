import { useMemo, useRef, useState } from "react";
import {
  Clock,
  Eye,
  FileVideo2,
  Heart,
  ListVideo,
  Play,
  Search,
  Star,
  UploadCloud,
  X,
} from "lucide-react";
import { CATEGORIES, type VideoItem } from "../data/catalog";

interface PlaylistPanelProps {
  videos: VideoItem[];
  activeId: string;
  favorites: string[];
  onSelect: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onAddLocal: (items: VideoItem[]) => void;
  toast: (msg: string) => void;
}

export default function PlaylistPanel({
  videos,
  activeId,
  favorites,
  onSelect,
  onToggleFavorite,
  onAddLocal,
  toast,
}: PlaylistPanelProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [favOnly, setFavOnly] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    return videos.filter((v) => {
      if (favOnly && !favorites.includes(v.id)) return false;
      if (category !== "All" && v.category !== category) return false;
      if (query && !`${v.title} ${v.director} ${v.category}`.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [videos, category, query, favOnly, favorites]);

  const activeIndex = videos.findIndex((v) => v.id === activeId);
  const upNext = videos.slice(activeIndex + 1, activeIndex + 4);

  const ingest = (files: FileList | File[]) => {
    const picked = Array.from(files).filter((f) => f.type.startsWith("video/"));
    if (!picked.length) {
      toast("No video files found — try .mp4, .webm or .mov");
      return;
    }
    const items: VideoItem[] = picked.map((f) => ({
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: f.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
      src: URL.createObjectURL(f),
      poster: "",
      category: "Local",
      year: new Date().getFullYear(),
      duration: "—",
      views: "Local",
      quality: "Source",
      codec: f.type || "Unknown",
      director: "Your device",
      description: `Imported locally from ${f.name}. This file plays entirely in your browser — it never leaves your device.`,
      tags: ["Local file"],
      local: true,
      size: `${(f.size / 1024 / 1024).toFixed(1)} MB`,
    }));
    onAddLocal(items);
    toast(`${items.length} local video${items.length > 1 ? "s" : ""} added to playlist`);
  };

  return (
    <aside
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (e.dataTransfer.files.length) ingest(e.dataTransfer.files);
      }}
      className={`relative flex min-h-0 flex-col overflow-hidden rounded-2xl border bg-panel bg-[#0a0f1e]/80 transition ${
        dragging ? "border-cyan-400 shadow-[inset_0_0_60px_rgba(34,211,238,0.15)]" : "border-white/10"
      }`}
    >
      {dragging && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="anim-pop flex flex-col items-center gap-3 text-center">
            <UploadCloud className="h-12 w-12 text-cyan-300" />
            <p className="font-display text-sm font-bold uppercase tracking-widest text-white">Drop videos to add</p>
          </div>
        </div>
      )}

      <div className="border-b border-white/10 p-4">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-widest text-white">
            <ListVideo className="h-4 w-4 text-cyan-300" /> Playlist
            <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] font-bold text-violet-300 ring-1 ring-violet-400/30">
              {videos.length}
            </span>
          </h3>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg shadow-violet-500/30 transition hover:opacity-90"
          >
            <UploadCloud className="h-3.5 w-3.5" /> Add files
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="video/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) ingest(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, directors…"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-9 pr-9 text-sm text-white placeholder:text-white/35 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
          />
          {query && (
            <button onClick={() => setQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                category === c
                  ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/30"
                  : "bg-white/5 text-white/65 ring-1 ring-white/10 hover:bg-white/10 hover:text-white"
              }`}
            >
              {c}
            </button>
          ))}
          <button
            onClick={() => setFavOnly((f) => !f)}
            className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              favOnly ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30" : "bg-white/5 text-white/65 ring-1 ring-white/10 hover:bg-white/10"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${favOnly ? "fill-current" : ""}`} /> Favorites
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
        {filtered.length === 0 && (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <FileVideo2 className="h-10 w-10 text-white/20" />
            <p className="text-sm text-white/50">
              {favOnly ? "No favorites yet — tap the star on any video." : "Nothing matches your search."}
            </p>
          </div>
        )}
        {filtered.map((v) => {
          const active = v.id === activeId;
          return (
            <div
              key={v.id}
              onClick={() => onSelect(v.id)}
              className={`group flex cursor-pointer items-center gap-3 rounded-xl p-2 transition ${
                active ? "bg-gradient-to-r from-violet-500/25 to-cyan-500/15 ring-1 ring-cyan-400/40" : "hover:bg-white/5"
              }`}
            >
              <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-black">
                {v.poster ? (
                  <img src={v.poster} alt="" className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-600/50 to-cyan-500/30">
                    <FileVideo2 className="h-5 w-5 text-white/80" />
                  </div>
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100">
                  {active ? (
                    <span className="flex items-end gap-[3px]">
                      {[0, 1, 2, 3].map((i) => (
                        <span key={i} className="eq-bar w-1 rounded bg-cyan-300" style={{ height: 14, animationDelay: `${i * 0.12}s` }} />
                      ))}
                    </span>
                  ) : (
                    <Play className="h-5 w-5 fill-white text-white" />
                  )}
                </span>
                <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1 py-px text-[10px] font-semibold tabular-nums text-white">
                  {v.duration}
                </span>
                {v.local && (
                  <span className="absolute left-1 top-1 rounded bg-cyan-500 px-1 py-px text-[9px] font-bold uppercase text-white">Local</span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm font-semibold ${active ? "text-white" : "text-white/90"}`}>{v.title}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-white/45">
                  <span className="font-semibold uppercase tracking-wide text-cyan-300/80">{v.category}</span>
                  <span>{v.year}</span>
                  <span className="flex items-center gap-1">
                    <Eye className="h-3 w-3" /> {v.views}
                  </span>
                  <span className="rounded bg-white/10 px-1 py-px font-bold text-white/70">{v.quality}</span>
                </p>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(v.id);
                }}
                className={`shrink-0 rounded-full p-2 transition ${
                  favorites.includes(v.id) ? "text-rose-400" : "text-white/25 hover:text-rose-300"
                }`}
                title="Favorite"
              >
                <Star className={`h-4 w-4 ${favorites.includes(v.id) ? "fill-current" : ""}`} />
              </button>
            </div>
          );
        })}
      </div>

      {upNext.length > 0 && (
        <div className="border-t border-white/10 p-4">
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-white/45">
            <Clock className="h-3.5 w-3.5" /> Up next
          </p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {upNext.map((v) => (
              <button key={v.id} onClick={() => onSelect(v.id)} className="w-32 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/5 text-left transition hover:border-cyan-400/50">
                <div className="relative h-16">
                  {v.poster ? (
                    <img src={v.poster} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-600/50 to-cyan-500/30">
                      <FileVideo2 className="h-5 w-5 text-white/80" />
                    </div>
                  )}
                  <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1 text-[10px] font-semibold tabular-nums text-white">{v.duration}</span>
                </div>
                <p className="truncate px-2 py-1.5 text-xs font-medium text-white/85">{v.title}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
