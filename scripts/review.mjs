// Rule-based code review: fails the build on patterns that should not merge.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];
const flag = (file, msg) => problems.push(`${file}: ${msg}`);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (name === ".git" || name === "node_modules") return [];
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = walk(root).filter((f) => !f.includes(`${join("node_modules")}`));
const ALLOWED_ROOT = new Set([
  ".gitignore",
  "package.json",
  "docs",
  "tests",
  "scripts",
  ".github",
  "README.md",
  ".prettierrc.json",
  ".htmlvalidate.json",
  "package-lock.json",
]);
for (const entry of readdirSync(root)) {
  if (entry === ".git" || entry === "node_modules") continue;
  if (!ALLOWED_ROOT.has(entry))
    flag(entry, "unexpected top-level entry (leftover from old project?)");
}

const SECRET =
  /(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;
for (const file of files) {
  const rel = relative(root, file);
  const ext = extname(file);
  const size = statSync(file).size;
  if (ext === ".pdf") {
    if (size > 1024 * 1024) flag(rel, "PDF larger than 1 MB");
    continue;
  }
  if (rel.startsWith(join("docs")) && size > 100 * 1024) flag(rel, "file larger than 100 KB");
  if (
    ![".html", ".css", ".mjs", ".js", ".json", ".md", ".yml", ".yaml", ".gitignore", ""].includes(
      ext
    ) &&
    !rel.startsWith(".")
  )
    continue;
  const text = readFileSync(file, "utf8");
  if (SECRET.test(text)) flag(rel, "possible secret or private key committed");
  if (/\b(TODO|FIXME|XXX)\b/.test(text) && !rel.startsWith("scripts") && !rel.startsWith("tests"))
    flag(rel, "unresolved TODO/FIXME/XXX");
}

for (const file of files.filter((f) => f.endsWith(".html"))) {
  const rel = relative(root, file);
  const text = readFileSync(file, "utf8");
  if (/<script\b(?![^>]*\bsrc=)/i.test(text))
    flag(rel, "inline <script> block (move to a file or drop it)");
  if (/\son[a-z]+\s*=\s*"/i.test(text)) flag(rel, "inline event handler attribute");
  for (const m of text.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) {
    if (!/rel="[^"]*noopener/.test(m[0]))
      flag(rel, `target="_blank" without rel="noopener": ${m[0].slice(0, 80)}`);
  }
  for (const m of text.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\salt="/.test(m[0])) flag(rel, `<img> without alt: ${m[0].slice(0, 80)}`);
  }
}

if (problems.length) {
  console.error("Review failed:");
  for (const p of problems) console.error("  - " + p);
  process.exit(1);
}
console.log(`Review passed: ${files.length} files checked, no issues.`);
