#!/usr/bin/env node
// SPDX-License-Identifier: BUSL-1.1
// Copyright (c) 2026 iQs Group. All rights reserved.
// Leash — Scope-Lock Runtime for AI Agents. Developer & Architect: Naquib Hatami.
// Use is governed by the Business Source License 1.1; see the LICENSE file.
/**
 * Honest build metrics for Leash. Counts REAL code LOC, documentation words, and
 * Mermaid diagrams, and compares to the targets in BUILD-SPEC.md. Writes
 * BUILD-METRICS.json. No rounding up; floors not met are reported as such.
 *
 * Usage: node scripts/metrics.mjs
 */
import { promises as fs } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const CODE_EXT = new Set([".ts", ".tsx"]);
const DOC_EXT = new Set([".md", ".mdx"]);
const SKIP_DIRS = new Set(["node_modules", "dist", "build", "coverage", ".git", ".codex"]);

const TARGETS = { loc: 200000, docWords: 120000, diagrams: 1200 };

async function* walk(dir) {
  let entries = [];
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      yield* walk(path.join(dir, e.name));
    } else {
      yield path.join(dir, e.name);
    }
  }
}

function countWords(text) {
  const stripped = text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/[#>*_\-|]/g, " ");
  const m = stripped.trim().match(/\S+/g);
  return m ? m.length : 0;
}

function countMermaid(text) {
  const m = text.match(/```mermaid/g);
  return m ? m.length : 0;
}

const result = { loc: 0, docWords: 0, diagrams: 0, byPackage: {}, files: { code: 0, docs: 0 } };
const readmeText = await fs.readFile(path.join(ROOT, "README.md"), "utf8");
const readme = { words: countWords(readmeText), diagrams: countMermaid(readmeText), splashEmbedded: /!\[[^\]]*\]\([^)]*assets\/splash\.svg[^)]*\)|<img[^>]*assets\/splash\.svg/.test(readmeText) };

for await (const file of walk(ROOT)) {
  const ext = path.extname(file).toLowerCase();
  const rel = path.relative(ROOT, file);
  const parts = rel.split(path.sep);
  if (CODE_EXT.has(ext) && parts[0] === "packages" && !file.endsWith(".d.ts")) {
    const text = await fs.readFile(file, "utf8");
    // Inventory only: exclude blank and standalone comment lines. This is not
    // evidence of compilation, test coverage, or absence of generated filler.
    let inComment = false;
    const lines = text.split("\n").filter((line) => {
      let value = line.trim();
      if (inComment) {
        const end = value.indexOf("*/");
        if (end < 0) return false;
        value = value.slice(end + 2).trim();
        inComment = false;
      }
      while (value.startsWith("/*")) {
        const end = value.indexOf("*/", 2);
        if (end < 0) { inComment = true; return false; }
        value = value.slice(end + 2).trim();
      }
      return value.length > 0 && !value.startsWith("//");
    }).length;
    result.loc += lines;
    result.files.code += 1;
    const pkg = rel.split(path.sep).slice(0, 2).join("/");
    result.byPackage[pkg] = (result.byPackage[pkg] ?? 0) + lines;
  } else if (DOC_EXT.has(ext) && parts[0] === "docs") {
    const text = await fs.readFile(file, "utf8");
    result.docWords += countWords(text);
    result.files.docs += 1;
  } else if (ext === ".mmd" && parts[0] === "diagrams") {
    result.diagrams += 1;
  }
}

const pct = (n, t) => `${((n / t) * 100).toFixed(1)}%`;
const report = {
  generatedAt: new Date().toISOString(),
  targets: TARGETS,
  measured: { loc: result.loc, docWords: result.docWords, diagrams: result.diagrams },
  methodology: {
    loc: "Candidate nonblank TypeScript lines in packages; standalone comments and declarations excluded. Not certified as compiling, tested, non-generated code. Multiline string contents are not parsed.",
    docWords: "Markdown prose under docs only; fenced code and inline code excluded.",
    diagrams: "Mermaid source files under diagrams only; embedded copies are not counted again. Rendering not verified.",
  },
  verification: { build: "not run", tests: "not run", policyLint: "not run", diagramRendering: "not run", acceptance: "not established" },
  readme,
  progress: {
    loc: pct(result.loc, TARGETS.loc),
    docWords: pct(result.docWords, TARGETS.docWords),
    diagrams: pct(result.diagrams, TARGETS.diagrams),
  },
  met: {
    loc: result.loc >= TARGETS.loc,
    docWords: result.docWords >= TARGETS.docWords,
    diagrams: result.diagrams >= TARGETS.diagrams,
  },
  files: result.files,
  byPackage: result.byPackage,
};

await fs.writeFile(path.join(ROOT, "BUILD-METRICS.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
