#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sitemap = [join(root, "sitemap.xml"), join(root, "public/sitemap.xml"), join(root, "out/sitemap.xml")].find(existsSync);
if (!sitemap) throw new Error("Built sitemap.xml not found. Build the site first.");
const key = process.env.INDEXNOW_KEY;
if (!key || !/^[a-zA-Z0-9_-]{8,128}$/.test(key)) throw new Error("Set INDEXNOW_KEY in the deployment environment; the value is never committed.");
const publicDir = existsSync(join(root, "public")) ? join(root, "public") : root;
mkdirSync(publicDir, { recursive: true });
const keyFile = join(publicDir, key + ".txt");
writeFileSync(keyFile, key + "\n", { mode: 0o644 });
if (process.argv.includes("--prepare")) { console.log("Wrote " + keyFile + ". Build and deploy this verification file, then run IndexNow."); process.exit(0); }
const verification = await fetch(originForKey(key));
async function originForKey(value) { const data = readFileSync(sitemap, "utf8").match(/<loc>\s*(.*?)\s*<\/loc>/s); if (!data) throw new Error("Sitemap has no public URL."); return new URL("/" + value + ".txt", data[1]); }
if (!verification.ok || (await verification.text()).trim() !== key) throw new Error("Published IndexNow key file is not reachable yet. Run with --prepare, deploy, then retry.");
const urls = [...readFileSync(sitemap, "utf8").matchAll(/<loc>\s*(.*?)\s*<\/loc>/gs)].map((match) => match[1].replaceAll("&amp;", "&"));
let selected;
if (process.argv.includes("--all")) {
  selected = urls;
} else {
  const base = process.env.INDEXNOW_BASE_SHA || "HEAD^";
  let changed;
  try { changed = execFileSync("git", ["diff", "--name-only", base, "HEAD"], { cwd: root, encoding: "utf8" }).trim().split("\n").filter(Boolean); }
  catch { throw new Error("Could not compare changed files. Set INDEXNOW_BASE_SHA or pass --all."); }
  const routeFor = (file) => {
    let path = file.replace(/^public\//, "").replace(/^out\//, "");
    if (path === "index.html" || path === "app/page.tsx" || path === "src/routes/index.tsx") return "/";
    path = path.replace(/^app\//, "").replace(/^src\/routes\//, "").replace(/\/page\.(tsx|ts|jsx|js)$/, "").replace(/\.(html|tsx|ts|jsx|js)$/, "");
    return "/" + path.replace(/\/index$/, "");
  };
  const changedPaths = changed.map(routeFor);
  selected = urls.filter((url) => {
    const path = new URL(url).pathname.replace(/\/$/, "") || "/";
    return changedPaths.some((route) => route === "/" ? path === "/" : path === route || path.startsWith(route + "/"));
  });
  if (!selected.length) throw new Error("No changed public sitemap URLs found. Pass --all to submit the full sitemap.");
}
const origin = new URL(selected[0]).origin;
const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(origin).host, key, keyLocation: origin + "/" + key + ".txt", urlList: selected }),
});
if (![200, 202].includes(response.status)) throw new Error("IndexNow request failed: HTTP " + response.status + " " + await response.text());
console.log("IndexNow accepted " + selected.length + " URL(s) for " + new URL(origin).host + ".");
