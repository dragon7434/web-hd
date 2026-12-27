import type { ReactNode } from "react";

export function downloadTextFile(filename: string, content: string, mime = "text/yaml;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Highlight inline YAML scalar values (expressions, strings, booleans, numbers, comments) */
function renderYamlScalar(raw: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // split off trailing comment if preceded by whitespace and not inside quotes
  let body = raw;
  let comment = "";
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === "#" && !inSingle && !inDouble && (i === 0 || /\s/.test(raw[i - 1]))) {
      body = raw.slice(0, i);
      comment = raw.slice(i);
      break;
    }
  }

  // Highlight GitHub Actions expressions ${{ ... }} inside body
  const exprRegex = /(\$\{\{[^}]*\}\})/g;
  const parts = body.split(exprRegex);

  parts.forEach((part, idx) => {
    if (!part) return;
    if (part.startsWith("${{") && part.endsWith("}}")) {
      nodes.push(
        <span key={`${keyPrefix}-e${idx}`} className="rounded bg-fuchsia-500/15 px-1 font-semibold text-fuchsia-300">
          {part}
        </span>
      );
      return;
    }
    const trimmed = part.trim();
    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))
    ) {
      const lead = part.slice(0, part.indexOf(trimmed));
      const trail = part.slice(part.indexOf(trimmed) + trimmed.length);
      nodes.push(
        <span key={`${keyPrefix}-s${idx}`}>
          {lead}
          <span className="text-emerald-300">{trimmed}</span>
          {trail}
        </span>
      );
    } else if (/^(true|false|yes|no|null)$/i.test(trimmed)) {
      nodes.push(
        <span key={`${keyPrefix}-b${idx}`} className="font-semibold text-amber-300">
          {part}
        </span>
      );
    } else if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
      nodes.push(
        <span key={`${keyPrefix}-n${idx}`} className="text-amber-300">
          {part}
        </span>
      );
    } else if (trimmed === "|" || trimmed === ">") {
      nodes.push(
        <span key={`${keyPrefix}-p${idx}`} className="font-bold text-cyan-300">
          {part}
        </span>
      );
    } else {
      nodes.push(
        <span key={`${keyPrefix}-t${idx}`} className="text-slate-200">
          {part}
        </span>
      );
    }
  });

  if (comment) {
    nodes.push(
      <span key={`${keyPrefix}-c`} className="italic text-slate-500">
        {comment}
      </span>
    );
  }
  return nodes;
}

export function renderHighlightedLine(line: string, lang: string, lineIndex: number): ReactNode {
  if (!line) return "\u00a0";

  if (lang === "YAML") {
    const trimmed = line.trimStart();
    const indent = line.slice(0, line.length - trimmed.length);

    if (trimmed.startsWith("#")) {
      return (
        <span>
          {indent}
          <span className="italic text-slate-500">{trimmed}</span>
        </span>
      );
    }

    // List item with optional key: value
    const listMatch = trimmed.match(/^(- )([A-Za-z0-9_.-]+)(\s*:)(.*)$/);
    if (listMatch) {
      return (
        <span>
          {indent}
          <span className="font-bold text-rose-400">{listMatch[1]}</span>
          <span className="text-cyan-300">{listMatch[2]}</span>
          <span className="text-slate-400">{listMatch[3]}</span>
          {renderYamlScalar(listMatch[4], `l${lineIndex}`)}
        </span>
      );
    }

    // Pure list item
    if (trimmed.startsWith("- ")) {
      return (
        <span>
          {indent}
          <span className="font-bold text-rose-400">- </span>
          {renderYamlScalar(trimmed.slice(2), `li${lineIndex}`)}
        </span>
      );
    }

    // Standard key: value
    const kvMatch = trimmed.match(/^([A-Za-z0-9_.*"-]+)(\s*:)(.*)$/);
    if (kvMatch) {
      const isTopLevel = indent.length === 0;
      return (
        <span>
          {indent}
          <span className={isTopLevel ? "font-semibold text-violet-300" : "text-cyan-300"}>
            {kvMatch[1]}
          </span>
          <span className="text-slate-400">{kvMatch[2]}</span>
          {renderYamlScalar(kvMatch[3], `kv${lineIndex}`)}
        </span>
      );
    }

    return (
      <span>
        {indent}
        {renderYamlScalar(trimmed, `raw${lineIndex}`)}
      </span>
    );
  }

  // XML highlight
  if (lang === "XML") {
    const trimmed = line.trimStart();
    if (trimmed.startsWith("<!--")) {
      return <span className="italic text-slate-500">{line}</span>;
    }
    const tokens = line.split(/(<\/?[A-Za-z0-9:._-]+|\/>|>|"[^"]*")/g);
    return (
      <span>
        {tokens.map((tok, i) => {
          if (/^<\/?[A-Za-z]/.test(tok) || tok === "/>" || tok === ">") {
            return (
              <span key={i} className="text-cyan-300">
                {tok}
              </span>
            );
          }
          if (/^".*"$/.test(tok)) {
            return (
              <span key={i} className="text-emerald-300">
                {tok}
              </span>
            );
          }
          if (/[a-zA-Z:]+=/.test(tok)) {
            return (
              <span key={i} className="text-violet-300">
                {tok}
              </span>
            );
          }
          return (
            <span key={i} className="text-slate-200">
              {tok}
            </span>
          );
        })}
      </span>
    );
  }

  // Kotlin / TypeScript / Gradle lightweight token highlighting
  const trimmed = line.trimStart();
  if (trimmed.startsWith("//")) {
    return <span className="italic text-slate-500">{line}</span>;
  }
  const kwPattern =
    /(\b(?:import|export|from|package|class|object|fun|override|private|lateinit|val|var|const|function|return|if|else|when|type|interface|as|new|plugins|android|defaultConfig|buildTypes|dependencies|implementation|id|true|false|null|return)\b|"[^"]*"|'[^']*'|`[^`]*`)/g;
  const parts = line.split(kwPattern);
  return (
    <span>
      {parts.map((part, i) => {
        if (!part) return null;
        if (/^["'`]/.test(part)) {
          return (
            <span key={i} className="text-emerald-300">
              {part}
            </span>
          );
        }
        if (/^(true|false|null)$/.test(part)) {
          return (
            <span key={i} className="font-semibold text-amber-300">
              {part}
            </span>
          );
        }
        if (/^(?:import|export|from|package|class|object|fun|override|private|lateinit|val|var|const|function|return|if|else|when|type|interface|as|new|plugins|android|defaultConfig|buildTypes|dependencies|implementation|id)$/.test(part)) {
          return (
            <span key={i} className="text-violet-300">
              {part}
            </span>
          );
        }
        return (
          <span key={i} className="text-slate-200">
            {part}
          </span>
        );
      })}
    </span>
  );
}

export interface YamlIssue {
  line: number;
  message: string;
  severity: "error" | "warn";
}

/** Lightweight client-side GitHub Actions YAML validator */
export function validateGithubYaml(source: string): YamlIssue[] {
  const issues: YamlIssue[] = [];
  const lines = source.split("\n");

  lines.forEach((line, i) => {
    if (line.includes("\t")) {
      issues.push({
        line: i + 1,
        message: "Tab character detected — YAML requires spaces only.",
        severity: "error",
      });
    }
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    if (/^[a-zA-Z0-9_-]+:[^\s/'"|>-]/.test(trimmed) && !trimmed.includes("://")) {
      issues.push({
        line: i + 1,
        message: "Missing space after colon in mapping key.",
        severity: "error",
      });
    }
    const doubleCount = (line.match(/(?<!\\)"/g) || []).length;
    if (doubleCount % 2 !== 0 && !trimmed.startsWith("run:") && !trimmed.startsWith("- ")) {
      issues.push({
        line: i + 1,
        message: "Potentially unclosed double quote.",
        severity: "warn",
      });
    }
  });

  const isDependabot = /^\s*version:\s*2/m.test(source) && /^\s*updates:/m.test(source);
  if (!isDependabot) {
    if (!/^on:/m.test(source)) {
      issues.push({ line: 1, message: "Missing top-level 'on:' trigger block.", severity: "error" });
    }
    if (!/^jobs:/m.test(source)) {
      issues.push({ line: 1, message: "Missing top-level 'jobs:' block.", severity: "error" });
    }
    if (!/runs-on:/m.test(source)) {
      issues.push({ line: 1, message: "No 'runs-on:' runner specified in jobs.", severity: "warn" });
    }
  }
  return issues;
}
