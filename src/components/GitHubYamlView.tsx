import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  GitBranch,
  KeyRound,
  Lock,
  PencilLine,
  Play,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Workflow,
} from "lucide-react";
import { PROJECT_FILES } from "../data/catalog";
import { downloadTextFile, renderHighlightedLine, validateGithubYaml } from "../utils/highlight";

type PresetId = "web" | "android" | "release" | "dependabot" | "custom";

interface CustomConfig {
  name: string;
  branch: string;
  nodeVersion: "20" | "22";
  javaVersion: "17" | "21";
  onPush: boolean;
  onPR: boolean;
  onManual: boolean;
  onTag: boolean;
  concurrency: boolean;
  includeWeb: boolean;
  includeTypecheck: boolean;
  deployPages: boolean;
  includeAndroid: boolean;
  runTests: boolean;
  runLint: boolean;
  signRelease: boolean;
  sha256: boolean;
  retentionDays: number;
}

const DEFAULT_CUSTOM: CustomConfig = {
  name: "NOVA HD Player — Full CI/CD",
  branch: "main",
  nodeVersion: "22",
  javaVersion: "17",
  onPush: true,
  onPR: true,
  onManual: true,
  onTag: false,
  concurrency: true,
  includeWeb: true,
  includeTypecheck: true,
  deployPages: true,
  includeAndroid: true,
  runTests: true,
  runLint: true,
  signRelease: false,
  sha256: true,
  retentionDays: 14,
};

function generateCustomYaml(cfg: CustomConfig): string {
  const lines: string[] = [];
  const branch = cfg.branch.trim() || "main";

  lines.push(`name: ${cfg.name || "CI/CD Workflow"}`);
  lines.push("");
  lines.push("on:");
  if (cfg.onPush) {
    lines.push("  push:");
    lines.push(`    branches: ["${branch}"]`);
    if (cfg.onTag) {
      lines.push('    tags: ["v*.*.*"]');
    }
  } else if (cfg.onTag) {
    lines.push("  push:");
    lines.push('    tags: ["v*.*.*"]');
  }
  if (cfg.onPR) {
    lines.push("  pull_request:");
    lines.push(`    branches: ["${branch}"]`);
  }
  if (cfg.onManual) {
    lines.push("  workflow_dispatch:");
  }
  if (!cfg.onPush && !cfg.onPR && !cfg.onManual && !cfg.onTag) {
    lines.push("  workflow_dispatch:");
  }

  lines.push("");
  lines.push("permissions:");
  lines.push("  contents: read");
  if (cfg.includeWeb && cfg.deployPages) {
    lines.push("  pages: write");
    lines.push("  id-token: write");
  }

  if (cfg.concurrency) {
    lines.push("");
    lines.push("concurrency:");
    lines.push('  group: "nova-ci-${{ github.ref }}"');
    lines.push("  cancel-in-progress: true");
  }

  lines.push("");
  lines.push("jobs:");

  if (cfg.includeWeb) {
    lines.push("  web-build:");
    lines.push("    name: Build Web Player");
    lines.push("    runs-on: ubuntu-latest");
    lines.push("    steps:");
    lines.push("      - name: Checkout repository");
    lines.push("        uses: actions/checkout@v4");
    lines.push("");
    lines.push(`      - name: Setup Node.js ${cfg.nodeVersion}`);
    lines.push("        uses: actions/setup-node@v4");
    lines.push("        with:");
    lines.push(`          node-version: "${cfg.nodeVersion}"`);
    lines.push('          cache: "npm"');
    lines.push("");
    lines.push("      - name: Install dependencies");
    lines.push("        run: npm ci");
    if (cfg.includeTypecheck) {
      lines.push("");
      lines.push("      - name: TypeScript type check");
      lines.push("        run: npx tsc --noEmit");
    }
    lines.push("");
    lines.push("      - name: Build production bundle");
    lines.push("        run: npm run build");
    lines.push("");
    lines.push("      - name: Upload Web dist artifact");
    lines.push("        uses: actions/upload-artifact@v4");
    lines.push("        with:");
    lines.push("          name: nova-web-dist");
    lines.push("          path: dist/");
    lines.push(`          retention-days: ${cfg.retentionDays}`);
    if (cfg.deployPages) {
      lines.push("");
      lines.push("      - name: Upload GitHub Pages artifact");
      lines.push("        if: github.event_name != 'pull_request'");
      lines.push("        uses: actions/upload-pages-artifact@v3");
      lines.push("        with:");
      lines.push("          path: dist");
      lines.push("");
      lines.push("  web-deploy:");
      lines.push("    name: Deploy to GitHub Pages");
      lines.push("    needs: web-build");
      lines.push(`    if: github.event_name == 'push' && github.ref == 'refs/heads/${branch}'`);
      lines.push("    runs-on: ubuntu-latest");
      lines.push("    environment:");
      lines.push("      name: github-pages");
      lines.push("      url: ${{ steps.deployment.outputs.page_url }}");
      lines.push("    steps:");
      lines.push("      - name: Deploy to Pages");
      lines.push("        id: deployment");
      lines.push("        uses: actions/deploy-pages@v4");
    }
  }

  if (cfg.includeAndroid) {
    if (cfg.includeWeb) lines.push("");
    lines.push("  android-build:");
    lines.push("    name: Build Android APK");
    lines.push("    runs-on: ubuntu-latest");
    lines.push("    timeout-minutes: 25");
    lines.push("    steps:");
    lines.push("      - name: Checkout repository");
    lines.push("        uses: actions/checkout@v4");
    lines.push("");
    lines.push(`      - name: Setup JDK ${cfg.javaVersion} (Temurin)`);
    lines.push("        uses: actions/setup-java@v4");
    lines.push("        with:");
    lines.push('          distribution: "temurin"');
    lines.push(`          java-version: "${cfg.javaVersion}"`);
    lines.push("");
    lines.push("      - name: Setup Gradle cache");
    lines.push("        uses: gradle/actions/setup-gradle@v4");
    lines.push("");
    lines.push("      - name: Make gradlew executable");
    lines.push("        run: chmod +x gradlew");
    if (cfg.runTests) {
      lines.push("");
      lines.push("      - name: Run unit tests");
      lines.push("        run: ./gradlew testDebugUnitTest --stacktrace");
    }
    if (cfg.runLint) {
      lines.push("");
      lines.push("      - name: Run Android Lint");
      lines.push("        run: ./gradlew lintDebug");
    }
    if (cfg.signRelease) {
      lines.push("");
      lines.push("      - name: Decode signing keystore");
      lines.push("        env:");
      lines.push("          KEYSTORE_BASE64: ${{ secrets.ANDROID_KEYSTORE_BASE64 }}");
      lines.push('        run: echo "$KEYSTORE_BASE64" | base64 --decode > app/release.jks');
      lines.push("");
      lines.push("      - name: Assemble signed Release APK & AAB");
      lines.push("        env:");
      lines.push("          KEYSTORE_PASSWORD: ${{ secrets.KEYSTORE_PASSWORD }}");
      lines.push("          KEY_ALIAS: ${{ secrets.KEY_ALIAS }}");
      lines.push("          KEY_PASSWORD: ${{ secrets.KEY_PASSWORD }}");
      lines.push("        run: |");
      lines.push("          ./gradlew assembleRelease bundleRelease \\");
      lines.push("            -Pandroid.injected.signing.store.file=release.jks \\");
      lines.push('            -Pandroid.injected.signing.store.password="$KEYSTORE_PASSWORD" \\');
      lines.push('            -Pandroid.injected.signing.key.alias="$KEY_ALIAS" \\');
      lines.push('            -Pandroid.injected.signing.key.password="$KEY_PASSWORD"');
    } else {
      lines.push("");
      lines.push("      - name: Assemble Debug APK");
      lines.push("        run: ./gradlew assembleDebug");
    }
    if (cfg.sha256) {
      lines.push("");
      lines.push("      - name: Generate SHA-256 checksum");
      lines.push(
        cfg.signRelease
          ? "        run: sha256sum app/build/outputs/apk/release/*.apk > SHA256SUMS.txt"
          : "        run: sha256sum app/build/outputs/apk/debug/*.apk > SHA256SUMS.txt"
      );
    }
    lines.push("");
    lines.push("      - name: Upload APK artifact");
    lines.push("        uses: actions/upload-artifact@v4");
    lines.push("        with:");
    lines.push(cfg.signRelease ? "          name: nova-hd-release-apk" : "          name: nova-hd-debug-apk");
    lines.push("          path: |");
    lines.push(
      cfg.signRelease
        ? "            app/build/outputs/apk/release/*.apk"
        : "            app/build/outputs/apk/debug/*.apk"
    );
    if (cfg.signRelease) {
      lines.push("            app/build/outputs/bundle/release/*.aab");
    }
    if (cfg.sha256) {
      lines.push("            SHA256SUMS.txt");
    }
    lines.push(`          retention-days: ${cfg.retentionDays}`);
    if (cfg.signRelease) {
      lines.push("");
      lines.push("      - name: Cleanup keystore");
      lines.push("        if: always()");
      lines.push("        run: rm -f app/release.jks");
    }
  }

  return lines.join("\n");
}

const PRESETS: {
  id: PresetId;
  title: string;
  file: string;
  badge: string;
  summary: string;
  stages: string[];
}[] = [
  {
    id: "web",
    title: "Web CI/CD",
    file: ".github/workflows/web-ci-cd.yml",
    badge: "Pages",
    summary: "Type-check, Vite build, upload dist artifact, and deploy to GitHub Pages.",
    stages: ["push / PR", "Node 22", "tsc", "vite build", "GitHub Pages"],
  },
  {
    id: "android",
    title: "Android Build",
    file: ".github/workflows/android-build.yml",
    badge: "Gradle",
    summary: "JDK 17, Gradle caching, Kotlin unit tests, Lint, Debug APK & Release AAB.",
    stages: ["push / PR", "JDK 17", "Tests & Lint", "APK / AAB", "Artifacts"],
  },
  {
    id: "release",
    title: "Release Pipeline",
    file: ".github/workflows/release.yml",
    badge: "Tags v*",
    summary: "Signs release APK with GitHub Secrets, zips web dist, writes SHA-256 & publishes.",
    stages: ["tag v*.*.*", "Web Zip", "Signed APK", "SHA-256", "GH Release"],
  },
  {
    id: "dependabot",
    title: "Dependabot",
    file: ".github/dependabot.yml",
    badge: "Weekly",
    summary: "Automated pull requests keeping npm, Gradle, and GitHub Actions up to date.",
    stages: ["Schedule", "npm", "gradle", "actions", "Auto PRs"],
  },
  {
    id: "custom",
    title: "Custom Builder",
    file: ".github/workflows/custom-ci.yml",
    badge: "Live",
    summary: "Configure triggers, Node/JDK versions, signing & deploy options to generate YAML.",
    stages: ["Configure", "Generate", "Validate", "Copy", "Download"],
  },
];

const SECRETS = [
  { name: "ANDROID_KEYSTORE_BASE64", desc: "Base64-encoded release.jks keystore file" },
  { name: "KEYSTORE_PASSWORD", desc: "Password protecting the keystore archive" },
  { name: "KEY_ALIAS", desc: "Alias name of the signing key inside the keystore" },
  { name: "KEY_PASSWORD", desc: "Password for the signing key alias" },
];

export default function GitHubYamlView({ toast }: { toast: (msg: string) => void }) {
  const [preset, setPreset] = useState<PresetId>("android");
  const [config, setConfig] = useState<CustomConfig>(DEFAULT_CUSTOM);
  const [editMode, setEditMode] = useState(false);
  const [manualText, setManualText] = useState("");
  const [copied, setCopied] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState<string | null>(null);

  const presetMeta = PRESETS.find((p) => p.id === preset)!;

  const baseYaml = useMemo(() => {
    if (preset === "custom") return generateCustomYaml(config);
    const found = PROJECT_FILES.find((f) => f.path === presetMeta.file);
    return found?.content ?? "";
  }, [preset, presetMeta.file, config]);

  const activeYaml = editMode ? manualText : baseYaml;

  const issues = useMemo(() => validateGithubYaml(activeYaml), [activeYaml]);
  const errorCount = issues.filter((x) => x.severity === "error").length;
  const warnCount = issues.filter((x) => x.severity === "warn").length;

  const activeStages = useMemo(() => {
    if (preset !== "custom") return presetMeta.stages;
    const s: string[] = [];
    const trigs: string[] = [];
    if (config.onPush) trigs.push("push");
    if (config.onPR) trigs.push("PR");
    if (config.onTag) trigs.push("tag");
    if (config.onManual) trigs.push("manual");
    s.push(trigs.join(" / ") || "manual");
    if (config.includeWeb) s.push(`Node ${config.nodeVersion}`);
    if (config.includeWeb && config.includeTypecheck) s.push("tsc");
    if (config.includeWeb && config.deployPages) s.push("Pages");
    if (config.includeAndroid) s.push(`JDK ${config.javaVersion}`);
    if (config.includeAndroid && config.runTests) s.push("Test");
    if (config.includeAndroid) s.push(config.signRelease ? "Signed APK" : "Debug APK");
    return s;
  }, [preset, presetMeta.stages, config]);

  const switchPreset = (id: PresetId) => {
    setPreset(id);
    setEditMode(false);
  };

  const toggleEdit = () => {
    if (!editMode) {
      setManualText(baseYaml);
      setEditMode(true);
    } else {
      setEditMode(false);
    }
  };

  const copyYaml = async () => {
    try {
      await navigator.clipboard.writeText(activeYaml);
      setCopied(true);
      toast(`Copied ${presetMeta.file}`);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast("Clipboard unavailable in this browser");
    }
  };

  const downloadYaml = () => {
    const filename = presetMeta.file.split("/").pop() || "workflow.yml";
    downloadTextFile(filename, activeYaml);
    toast(`Downloaded ${filename}`);
  };

  const copySecret = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSecret(label);
      toast(`Copied ${label}`);
      window.setTimeout(() => setCopiedSecret(null), 1500);
    } catch {
      toast("Clipboard unavailable in this browser");
    }
  };

  const toggle = (key: keyof CustomConfig) =>
    setConfig((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="anim-fade-up flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
            <Workflow className="h-4 w-4" /> GitHub Actions · YAML
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">
            CI/CD workflows, <span className="shimmer-text">ready to push.</span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-white/60 sm:text-base">
            All four <span className="font-mono text-cyan-300">.github/*.yml</span> files are already saved in this
            repository. Inspect them below, customize your own workflow live, validate syntax, and copy or download.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold ${
              errorCount > 0
                ? "border-rose-400/40 bg-rose-500/15 text-rose-300"
                : warnCount > 0
                ? "border-amber-400/40 bg-amber-500/15 text-amber-300"
                : "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
            }`}
          >
            {errorCount > 0 ? (
              <>
                <AlertTriangle className="h-3.5 w-3.5" /> {errorCount} syntax issue{errorCount > 1 ? "s" : ""}
              </>
            ) : warnCount > 0 ? (
              <>
                <AlertTriangle className="h-3.5 w-3.5" /> Valid · {warnCount} warning{warnCount > 1 ? "s" : ""}
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" /> Valid GitHub YAML
              </>
            )}
          </span>
        </div>
      </div>

      {/* Preset selector cards */}
      <div className="anim-fade-up grid gap-3 sm:grid-cols-2 lg:grid-cols-5 [animation-delay:0.04s]">
        {PRESETS.map((p) => {
          const active = preset === p.id;
          return (
            <button
              key={p.id}
              onClick={() => switchPreset(p.id)}
              className={`group rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-cyan-400/60 bg-gradient-to-br from-violet-500/20 via-[#0a0f1e] to-cyan-500/15 shadow-[0_12px_36px_-12px_rgba(34,211,238,0.4)]"
                  : "border-white/10 bg-[#0a0f1e]/80 hover:border-white/25 hover:bg-white/[0.04]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                    active ? "bg-cyan-500/25 text-cyan-300 ring-1 ring-cyan-400/40" : "bg-white/5 text-white/60"
                  }`}
                >
                  {p.id === "custom" ? <SlidersHorizontal className="h-4 w-4" /> : <FileCode2 className="h-4 w-4" />}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    active ? "bg-cyan-500/20 text-cyan-300" : "bg-white/5 text-white/50"
                  }`}
                >
                  {p.badge}
                </span>
              </div>
              <p className="mt-3 font-semibold text-white">{p.title}</p>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/50">{p.summary}</p>
            </button>
          );
        })}
      </div>

      {/* Pipeline visualization strip */}
      <div className="anim-fade-up overflow-x-auto rounded-2xl border border-white/10 bg-[#0a0f1e]/80 px-5 py-4 [animation-delay:0.08s]">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-white/45">
          <Play className="h-3.5 w-3.5 fill-cyan-300 text-cyan-300" /> Pipeline flow
          <span className="ml-auto font-mono text-[11px] normal-case tracking-normal text-cyan-300/80">
            {presetMeta.file}
          </span>
        </div>
        <div className="mt-3 flex min-w-max items-center gap-2">
          {activeStages.map((stage, i) => (
            <div key={`${stage}-${i}`} className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/40 to-cyan-500/40 text-[10px] font-bold text-white ring-1 ring-white/15">
                  {i + 1}
                </span>
                <span className="whitespace-nowrap text-xs font-semibold text-white/90">{stage}</span>
              </div>
              {i < activeStages.length - 1 && <ArrowRight className="h-4 w-4 shrink-0 text-cyan-400/60" />}
            </div>
          ))}
        </div>
      </div>

      {/* Main split: Customizer (when custom) + Code Studio */}
      <div className={`grid items-start gap-5 ${preset === "custom" ? "lg:grid-cols-[320px_1fr]" : "grid-cols-1"}`}>
        {preset === "custom" && (
          <aside className="anim-fade-up space-y-4 rounded-2xl border border-white/10 bg-[#0a0f1e]/85 p-4">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-widest text-cyan-300">
                <Sparkles className="h-4 w-4" /> Workflow options
              </p>
              <button
                onClick={() => {
                  setConfig(DEFAULT_CUSTOM);
                  setEditMode(false);
                }}
                className="flex items-center gap-1 text-xs font-semibold text-white/50 transition hover:text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-white/45">Workflow name</label>
                <input
                  value={config.name}
                  onChange={(e) => setConfig((c) => ({ ...c, name: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-cyan-400/60 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-white/45">Branch</label>
                  <input
                    value={config.branch}
                    onChange={(e) => setConfig((c) => ({ ...c, branch: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-xs text-white focus:border-cyan-400/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-white/45">Artifact days</label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={config.retentionDays}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, retentionDays: Math.max(1, Math.min(90, Number(e.target.value) || 7)) }))
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-xs text-white focus:border-cyan-400/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/45">Triggers</p>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ["onPush", "push"],
                      ["onPR", "pull_request"],
                      ["onManual", "manual"],
                      ["onTag", "v* tags"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => toggle(key)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        config[key]
                          ? "bg-cyan-500 text-white"
                          : "bg-white/5 text-white/60 ring-1 ring-white/10 hover:bg-white/10"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-white/45">Node.js</p>
                  <div className="flex gap-1.5">
                    {(["20", "22"] as const).map((v) => (
                      <button
                        key={v}
                        onClick={() => setConfig((c) => ({ ...c, nodeVersion: v }))}
                        className={`flex-1 rounded-lg py-1.5 font-mono text-xs font-bold transition ${
                          config.nodeVersion === v ? "bg-violet-500 text-white" : "bg-white/5 text-white/60"
                        }`}
                      >
                        v{v}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-white/45">Java JDK</p>
                  <div className="flex gap-1.5">
                    {(["17", "21"] as const).map((v) => (
                      <button
                        key={v}
                        onClick={() => setConfig((c) => ({ ...c, javaVersion: v }))}
                        className={`flex-1 rounded-lg py-1.5 font-mono text-xs font-bold transition ${
                          config.javaVersion === v ? "bg-violet-500 text-white" : "bg-white/5 text-white/60"
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1 border-t border-white/10 pt-3">
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/45">Jobs & steps</p>
                {(
                  [
                    ["includeWeb", "Web build (React + Vite)"],
                    ["includeTypecheck", "TypeScript check (tsc)"],
                    ["deployPages", "Deploy to GitHub Pages"],
                    ["includeAndroid", "Android build (Gradle)"],
                    ["runTests", "Kotlin unit tests"],
                    ["runLint", "Android Lint report"],
                    ["signRelease", "Sign Release APK (secrets)"],
                    ["sha256", "Generate SHA-256 sums"],
                    ["concurrency", "Cancel stale runs"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => toggle(key)}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs text-white/80 transition hover:bg-white/5"
                  >
                    <span>{label}</span>
                    <span
                      className={`relative h-4.5 w-8 shrink-0 rounded-full transition ${
                        config[key] ? "bg-cyan-500" : "bg-white/15"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white transition-all ${
                          config[key] ? "left-[16px]" : "left-0.5"
                        }`}
                      />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}

        {/* Code Viewer / Live Editor */}
        <div className="anim-fade-up overflow-hidden rounded-2xl border border-white/10 bg-[#070b16] [animation-delay:0.1s]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex shrink-0 gap-1.5">
                <span className="h-3 w-3 rounded-full bg-rose-400/80" />
                <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
              </span>
              <p className="truncate font-mono text-xs text-white/75">{presetMeta.file}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={toggleEdit}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  editMode
                    ? "bg-violet-500 text-white"
                    : "bg-white/5 text-white/75 ring-1 ring-white/15 hover:bg-white/10 hover:text-white"
                }`}
              >
                <PencilLine className="h-3.5 w-3.5" /> {editMode ? "Preview" : "Edit & Validate"}
              </button>
              <button
                onClick={copyYaml}
                className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/85 ring-1 ring-white/15 transition hover:bg-white/10"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy YAML"}
              </button>
              <button
                onClick={downloadYaml}
                className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-violet-500/25 transition hover:opacity-90"
              >
                <Download className="h-3.5 w-3.5" /> Download .yml
              </button>
            </div>
          </div>

          {editMode ? (
            <textarea
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              spellCheck={false}
              className="h-[540px] w-full resize-none bg-[#070b16] p-4 font-mono text-[13px] leading-6 text-slate-200 focus:outline-none"
            />
          ) : (
            <div className="max-h-[560px] overflow-auto">
              <table className="w-full border-collapse font-mono text-[13px] leading-6">
                <tbody>
                  {activeYaml.split("\n").map((line, i) => (
                    <tr key={i} className="hover:bg-white/[0.03]">
                      <td className="w-12 select-none pr-4 text-right text-white/25">{i + 1}</td>
                      <td className="whitespace-pre px-2">{renderHighlightedLine(line, "YAML", i)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Validation bar */}
          <div className="border-t border-white/10 bg-white/[0.02] px-4 py-2.5">
            {issues.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/50">
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <ShieldCheck className="h-4 w-4" /> YAML syntax OK · spaces indentation · GitHub schema ready
                </span>
                <span>{activeYaml.split("\n").length} lines · UTF-8 · LF</span>
              </div>
            ) : (
              <div className="space-y-1.5">
                {issues.map((iss, idx) => (
                  <p
                    key={idx}
                    className={`flex items-center gap-2 font-mono text-xs ${
                      iss.severity === "error" ? "text-rose-300" : "text-amber-300"
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> Line {iss.line}: {iss.message}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Secrets & Quick Push Setup */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="anim-fade-up rounded-2xl border border-white/10 bg-[#0a0f1e]/80 p-5 [animation-delay:0.14s]">
          <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-widest text-white">
            <KeyRound className="h-4 w-4 text-cyan-300" /> GitHub Repository Secrets
          </h3>
          <p className="mt-1.5 text-xs text-white/55">
            Add these under <span className="font-mono text-white/80">Settings → Secrets and variables → Actions</span>{" "}
            for signed Android releases.
          </p>
          <div className="mt-4 space-y-2">
            {SECRETS.map((s) => (
              <div
                key={s.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-mono text-xs font-semibold text-violet-300">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-cyan-300" /> {s.name}
                  </p>
                  <p className="mt-0.5 text-xs text-white/50">{s.desc}</p>
                </div>
                <button
                  onClick={() => copySecret(s.name, s.name)}
                  className="shrink-0 rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/75 ring-1 ring-white/10 transition hover:bg-white/10"
                >
                  {copiedSecret === s.name ? "Copied" : "Copy"}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="anim-fade-up rounded-2xl border border-white/10 bg-[#0a0f1e]/80 p-5 [animation-delay:0.2s]">
          <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-widest text-white">
            <Terminal className="h-4 w-4 text-violet-300" /> Quick Setup Commands
          </h3>
          <p className="mt-1.5 text-xs text-white/55">
            Encode your Android keystore and push a release tag to trigger the full Web + APK pipeline.
          </p>
          <div className="mt-4 space-y-3">
            {[
              {
                label: "1. Encode Android keystore to Base64",
                cmd: "base64 -w 0 release.jks | pbcopy",
              },
              {
                label: "2. Push workflow files to GitHub",
                cmd: 'git add .github/ && git commit -m "ci: add GitHub Actions workflows" && git push origin main',
              },
              {
                label: "3. Trigger combined Web + APK release",
                cmd: 'git tag -a v3.2.2 -m "NOVA HD Player v3.2.2" && git push origin v3.2.2',
              },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-white/10 bg-[#070b16] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-white/60">{item.label}</span>
                  <button
                    onClick={() => copySecret(item.cmd, item.label)}
                    className="flex items-center gap-1 text-[11px] font-semibold text-cyan-300 transition hover:text-cyan-200"
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                </div>
                <code className="mt-1.5 block overflow-x-auto whitespace-nowrap font-mono text-xs text-emerald-300">
                  $ {item.cmd}
                </code>
              </div>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-white/45">
            <GitBranch className="h-3.5 w-3.5 text-cyan-300" /> Enable GitHub Pages → Source: <span className="text-white/75">GitHub Actions</span>
          </p>
        </section>
      </div>
    </div>
  );
}
