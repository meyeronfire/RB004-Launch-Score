import net from "node:net";
import { spawn } from "node:child_process";

const origin = "http://127.0.0.1";
const siteOrigin = "https://readyforreal.dev";
const serverPath = new URL("../node_modules/next/dist/bin/next", import.meta.url);
const serverFile = decodeURIComponent(serverPath.pathname);

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close((error) => error ? reject(error) : resolve(port));
    });
  });
}

function decodeHtml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function match(html, pattern) {
  return decodeHtml(html.match(pattern)?.[1]?.trim() ?? "");
}

const port = await freePort();
const localOrigin = `${origin}:${port}`;
const server = spawn(process.execPath, [serverFile, "start", "--hostname", "127.0.0.1", "--port", String(port)], {
  cwd: process.cwd(),
  stdio: "ignore",
  env: process.env,
});

try {
  let ready = false;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`next start exited with code ${server.exitCode}`);
    try {
      const response = await fetch(`${localOrigin}/sitemap.xml`);
      if (response.ok) { ready = true; break; }
    } catch { /* Wait for the local server to come up. */ }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  if (!ready) throw new Error("Could not start the built Next.js site. Run npm run build first.");

  const sitemapResponse = await fetch(`${localOrigin}/sitemap.xml`);
  const sitemap = await sitemapResponse.text();
  const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)]
    .map(([, url]) => new URL(decodeHtml(url), localOrigin).pathname)
    .filter((path) => path !== "/sitemap.xml");
  if (paths.length === 0) throw new Error("The built sitemap contains no URLs.");

  const titles = new Map();
  const descriptions = new Map();
  const errors = [];

  for (const path of paths) {
    const response = await fetch(`${localOrigin}${path}`);
    if (!response.ok) {
      errors.push(`${path}: HTTP ${response.status}`);
      continue;
    }
    const html = await response.text();
    const title = match(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
    const description = match(html, /<meta\s+name="description"\s+content="([^"]*)"/i);
    const canonical = match(html, /<link\s+rel="canonical"\s+href="([^"]*)"/i);
    const ogTitle = match(html, /<meta\s+property="og:title"\s+content="([^"]*)"/i);
    const ogDescription = match(html, /<meta\s+property="og:description"\s+content="([^"]*)"/i);
    const ogImage = match(html, /<meta\s+property="og:image"\s+content="([^"]*)"/i);
    const twitterCard = match(html, /<meta\s+name="twitter:card"\s+content="([^"]*)"/i);
    const canonicalUrl = canonical ? new URL(canonical, localOrigin).href : "";
    const expectedUrl = new URL(path, siteOrigin).href;

    if (!title) errors.push(`${path}: missing title`);
    else {
      if (title.length > 60) errors.push(`${path}: title is ${title.length} characters (max 60)`);
      const previous = titles.get(title);
      if (previous) errors.push(`${path}: duplicate title also used by ${previous}`);
      titles.set(title, path);
    }
    if (!description) errors.push(`${path}: missing meta description`);
    else {
      if (description.length < 120 || description.length > 155) errors.push(`${path}: description is ${description.length} characters (expected 120–155)`);
      const previous = descriptions.get(description);
      if (previous) errors.push(`${path}: duplicate description also used by ${previous}`);
      descriptions.set(description, path);
    }
    if (canonicalUrl !== expectedUrl) errors.push(`${path}: canonical does not point to this URL`);
    if (!ogTitle) errors.push(`${path}: missing og:title`);
    if (!ogDescription) errors.push(`${path}: missing og:description`);
    if (!ogImage) errors.push(`${path}: missing og:image`);
    if (twitterCard !== "summary_large_image") errors.push(`${path}: twitter:card must be summary_large_image`);
  }

  if (errors.length) {
    console.error(`SEO check failed for ${paths.length} sitemap URLs:`);
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
  } else {
    console.log(`SEO check passed: ${paths.length} sitemap URLs have unique titles and descriptions, self canonicals, Open Graph tags, and large-image Twitter cards.`);
  }
} finally {
  server.kill("SIGTERM");
}
