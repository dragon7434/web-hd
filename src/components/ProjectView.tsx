import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  FileCode2,
  Folder,
  FolderOpen,
  GitBranch,
  Search,
} from "lucide-react";
import { PROJECT_FILES } from "../data/catalog";

export default function ProjectView({ toast }: { toast: (msg: string) => void }) {
  const [selected, setSelected] = useState(PROJECT_FILES[0]);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [openDirs, setOpenDirs] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    if (!q) return PROJECT_FILES;
    return PROJECT_FILES.filter((f) => f.path.toLowerCase().includes(q));
  }, [query]);

  const visibleGroups = useMemo(() => {
    const map = new Map<string, typeof PROJECT_FILES>();
    for (const f of filtered) {
      const dir = f.path.includes("/") ? f.path.slice(0, f.path.lastIndexOf("/")) : ".";
      if (!map.has(dir)) map.set(dir, []);
      map.get(dir)!.push(f);
    }
    return [...map.entries()];
  }, [filtered]);

  const toggleDir = (dir: string) => setOpenDirs((o) => ({ ...o, [dir]: o[dir] === false ? true : o[dir] === undefined ? false : true }));
  const isOpen = (dir: string) => openDirs[dir] !== false;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(selected.content);
      setCopied(true);
      toast("File copied to clipboard");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast("Clipboard unavailable in this browser");
    }
  };

  const totalLines = PROJECT_FILES.reduce((n, f) => n + f.content.split("\n").length, 0);
  const langs = [
    { name: "Kotlin", pct: 46, color: "bg-violet-500" },
    { name: "TypeScript", pct: 32, color: "bg-cyan-400" },
    { name: "Gradle / XML", pct: 22, color: "bg-amber-400" },
  ];

  return (
    <div className="space-y-5">
      <div className="anim-fade-up flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
            <GitBranch className="h-4 w-4" /> Source code
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">
            The whole project, <span className="shimmer-text">right here.</span>
          </h2>
          <p className="mt-2 max-w-xl text-white/60">
            A monorepo: the Android app (Kotlin + Media3) and the web player (React + TypeScript) share one catalog,
            one design system and one sync layer.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="rounded-2xl border border-white/10 bg-[#0a0f1e]/80 px-4 py-3 text-center">
            <p className="font-display text-xl font-bold text-white">{PROJECT_FILES.length}</p>
            <p className="text-[11px] uppercase tracking-wider text-white/45">Files</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0a0f1e]/80 px-4 py-3 text-center">
            <p className="font-display text-xl font-bold text-white">{totalLines.toLocaleString()}</p>
            <p className="text-[11px] uppercase tracking-wider text-white/45">Lines</p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
        {/* file tree */}
        <aside className="anim-fade-up rounded-2xl border border-white/10 bg-[#0a0f1e]/80 p-3">
          <div className="relative px-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter files…"
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-white/35 focus:border-cyan-400/60 focus:outline-none"
            />
          </div>
          <div className="mt-3 space-y-0.5">
            {visibleGroups.map(([dir, files]) => {
              const open = isOpen(dir);
              return (
                <div key={dir}>
                  <button onClick={() => toggleDir(dir)} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-semibold text-white/75 transition hover:bg-white/5">
                    {open ? <ChevronDown className="h-4 w-4 text-white/40" /> : <ChevronRight className="h-4 w-4 text-white/40" />}
                    {open ? <FolderOpen className="h-4 w-4 text-amber-300" /> : <Folder className="h-4 w-4 text-amber-300" />}
                    <span className="truncate font-mono text-xs">{dir}</span>
                  </button>
                  {open &&
                    files.map((f) => (
                      <button
                        key={f.path}
                        onClick={() => setSelected(f)}
                        className={`flex w-full items-center gap-2 rounded-lg py-2 pl-9 pr-2.5 text-left text-sm transition ${
                          selected.path === f.path ? "bg-violet-500/20 text-white ring-1 ring-violet-400/40" : "text-white/60 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <FileCode2 className="h-4 w-4 shrink-0 text-cyan-300" />
                        <span className="truncate font-mono text-xs">{f.name}</span>
                      </button>
                    ))}
                </div>
              );
            })}
            {filtered.length === 0 && <p className="px-3 py-6 text-center text-sm text-white/40">No files match “{query}”.</p>}
          </div>

          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="px-1 text-[11px] font-bold uppercase tracking-widest text-white/45">Languages</p>
            <div className="mt-3 space-y-3 px-1">
              {langs.map((l) => (
                <div key={l.name}>
                  <div className="mb-1 flex justify-between text-xs text-white/60">
                    <span>{l.name}</span>
                    <span className="font-semibold text-white">{l.pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div className={`h-full rounded-full ${l.color}`} style={{ width: `${l.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* code viewer */}
        <div className="anim-fade-up overflow-hidden rounded-2xl border border-white/10 bg-[#070b16] [animation-delay:0.06s]">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex gap-1.5">
                <span className="h-3 w-3 rounded-full bg-rose-400/80" />
                <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
              </span>
              <p className="truncate font-mono text-xs text-white/70">{selected.path}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="rounded-full bg-cyan-500/15 px-2.5 py-1 text-[11px] font-bold text-cyan-300 ring-1 ring-cyan-400/30">
                {selected.lang}
              </span>
              <button
                onClick={copy}
                className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/80 ring-1 ring-white/15 transition hover:bg-white/10 hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
          <div className="max-h-[560px] overflow-auto">
            <table className="w-full border-collapse font-mono text-[13px] leading-6">
              <tbody>
                {selected.content.split("\n").map((line, i) => (
                  <tr key={i} className="hover:bg-white/[0.03]">
                    <td className="w-12 select-none pr-4 text-right text-white/25">{i + 1}</td>
                    <td className="whitespace-pre px-2 text-white/85">{line || " "}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-white/10 px-4 py-2.5 text-xs text-white/45">
            {selected.content.split("\n").length} lines · UTF-8 · LF
          </div>
        </div>
      </div>
    </div>
  );
}
