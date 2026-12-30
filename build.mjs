// Packages every page of galleries.json for the web and joins them into dist/.
// Usage: node build.mjs <directory holding the four checkouts> [gallery id...]
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [sources, ...only] = process.argv.slice(2);
if (!sources) throw new Error("Usage: node build.mjs <directory holding the checkouts> [gallery id...]");
const dist = resolve("dist");
const galleries = JSON.parse(readFileSync("galleries.json", "utf8"));

mkdirSync(dist, { recursive: true });
cpSync("site", dist, { recursive: true });
cpSync("galleries.json", join(dist, "galleries.json"));

for (const gallery of galleries) {
  if (only.length && !only.includes(gallery.id)) continue;
  const cwd = resolve(sources, gallery.repo, gallery.dir);
  const target = join(dist, gallery.id);
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  for (const page of gallery.pages) {
    const out = mkdtempSync(join(tmpdir(), "nsh-gallery-"));
    const run = spawnSync("nsh", ["package", "--target", "web", "--out", out, page.entry], { cwd, stdio: "inherit" });
    if (run.error) throw run.error;
    if (run.status !== 0) throw new Error(`${gallery.id}/${page.id}: nsh package exited with ${run.status}`);
    // Every other file is named by its content, so the pages of a gallery can share one directory.
    const root = siteRoot(out);
    renameSync(join(root, "index.html"), join(root, `${page.id}.html`));
    // The host compresses what it serves, so the ready-made .br and .gz copies would only double the upload.
    cpSync(root, target, { recursive: true, filter: path => !/\.(br|gz)$/.test(path) });
    rmSync(out, { recursive: true, force: true });
  }
  console.log(`${gallery.id}: ${(size(target) / 1e6).toFixed(1)} MB`);
}

function siteRoot(dir) {
  if (existsSync(join(dir, "index.html"))) return dir;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && existsSync(join(dir, entry.name, "index.html"))) return join(dir, entry.name);
  }
  throw new Error(`No index.html under ${dir}`);
}

function size(dir) {
  return readdirSync(dir, { recursive: true }).reduce((sum, name) => {
    const stat = statSync(join(dir, name));
    return sum + (stat.isFile() ? stat.size : 0);
  }, 0);
}
