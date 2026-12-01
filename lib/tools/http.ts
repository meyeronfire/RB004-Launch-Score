import { buildAiCrawlerReport } from "../ai-crawler-report";
import { getRobotsPolicy, isRobotsDisallowed } from "../robots";
import { normalizePublicUrl, safeFetch, withScanSignal, type SafeResponse } from "../ssrf";
import { inspectHtml, inspectSitemap, type Row } from "./evidence";

export class ToolInputError extends Error {}
export class ToolUnavailable extends Error {}
const settings = { maxBytes: 512_000, maxRedirects: 3, timeoutMs: 3500 };
const headers = ["content-security-policy", "strict-transport-security", "x-content-type-options", "referrer-policy", "permissions-policy", "x-frame-options", "cross-origin-opener-policy", "cross-origin-resource-policy", "cross-origin-embedder-policy"];
const userAgents = ["Googlebot", "Bingbot", "OAI-SearchBot", "GPTBot", "Claude-SearchBot", "ClaudeBot", "PerplexityBot"];
export const toolUserAgents = userAgents;
export function toolUrl(input: string) {
  try {
    const target = normalizePublicUrl(input);
    if (target.search || input.length > 2048) throw new Error();
    return target;
  } catch {
    throw new ToolInputError("Enter a public HTTP or HTTPS address without credentials or a query string.");
  }
}

function fetchTool(url: URL, options: Parameters<typeof safeFetch>[1] = {}) {
  const beforeRedirect = options.beforeRedirect;
  return safeFetch(url.href, { ...settings, ...options, beforeRedirect: async (target, status) => {
    if (target.search) throw new ToolUnavailable("A redirect includes a query string. Use the final public page address directly.");
    await beforeRedirect?.(target, status);
  } });
}

function requireOk(response: SafeResponse) {
  if (response.status < 200 || response.status >= 300) throw new ToolUnavailable(`The website returned HTTP ${response.status}. No page evidence was analyzed.`);
}

export async function inspectPublicTool(slug: string, input: string, agent = "Googlebot") {
  return withScanSignal(AbortSignal.timeout(11_000), async () => {
    const target = toolUrl(input);
    const rows: Row[] = [];
    const show = (label: string, value: string | number, state?: Row["state"]) => rows.push({ label, value: String(value).slice(0, 16_000), state });
    const robotsByOrigin = new Map<string, Promise<string>>();
    async function robots(url: URL) {
      if (!robotsByOrigin.has(url.origin)) {
        if (robotsByOrigin.size >= 4) throw new ToolUnavailable("The request crossed too many origins.");
        robotsByOrigin.set(url.origin, (async () => {
          const response = await fetchTool(new URL("/robots.txt", url.origin), { maxBytes: 64_000 });
          if (response.status === 404 || response.status === 410) return "";
          requireOk(response);
          const mime = String(response.headers["content-type"] ?? "");
          if (/html/i.test(mime) || /<html|<!doctype\s+html/i.test(response.body.toString("utf8", 0, 200))) throw new ToolUnavailable("The robots.txt address returned HTML. Crawl rules could not be confirmed.");
          return response.body.toString("utf8");
        })());
      }
      return robotsByOrigin.get(url.origin)!;
    }
    async function allowed(url: URL) {
      if (isRobotsDisallowed(await robots(url), url.pathname + url.search)) throw new ToolUnavailable("The website’s robots.txt disallows this automated check.");
    }
    async function publicResponse(url: URL, statusOnly = false) {
      await allowed(url);
      return fetchTool(url, { statusOnly, beforeRedirect: allowed });
    }
    if (slug === "robots-txt-checker") {
      const text = await robots(target);
      const effective = getRobotsPolicy(text, userAgents.includes(agent) ? agent : "Googlebot", target.pathname).effective;
      show("Path tested", target.pathname);
      show("Applicable rule", effective ? `${effective.directive}: ${effective.path}` : "No applicable rule found");
      const directives = text.split(/\r?\n/).flatMap(line => {
        const directive = line.split("#")[0].trim();
        return /^(user-agent|allow|disallow|sitemap)\s*:/i.test(directive) ? [directive] : [];
      });
      show("Recognized declarations in file order", directives.join("\n") || "None returned");
      show("Raw robots.txt", text || "No rules returned");
      return rows;
    }
    if (slug === "sitemap-checker") {
      const rules = await robots(target);
      const declared = [...rules.matchAll(/^\s*sitemap\s*:\s*(\S+)/gim)].map(match => match[1]).slice(0, 10);
      if (declared.length) show("Sitemaps declared in robots.txt", declared.join("\n"));
      const sitemap = target.pathname === "/" ? toolUrl(declared[0] ?? new URL("/sitemap.xml", target.origin).href) : target;
      const response = await publicResponse(sitemap);
      requireOk(response);
      const result = (() => {
        try { return inspectSitemap(response.body.toString("utf8")); }
        catch { throw new ToolUnavailable("The response is not a supported, well-formed sitemap XML document."); }
      })();
      show("Sitemap URL", response.finalUrl);
      show("Document type", result.root);
      show("Entries found", result.count);
      show("Entries inspected for validity and duplicates", result.entries.length);
      show("Invalid URLs in sample", result.invalid, result.invalid ? "review" : "observed");
      show("Duplicates in sample", result.duplicates, result.duplicates ? "review" : "observed");
      show("First 20 entries", result.entries.slice(0, 20).map(entry => [entry.location, entry.lastmod].filter(Boolean).join(" · ")).join("\n"));
      show("Scope", "Nested sitemaps and listed URLs were not fetched.");
      return rows;
    }
    const headerOnly = slug === "redirect-checker" || slug === "security-headers-checker";
    const hops: string[] = [];
    let response: SafeResponse;
    if (slug === "redirect-checker") {
      const visited = new Set([target.href]);
      await allowed(target);
      response = await fetchTool(target, { statusOnly: true, beforeRedirect: async (destination, status) => {
        if (visited.has(destination.href)) throw new ToolUnavailable("An HTTP redirect loop was detected.");
        visited.add(destination.href);
        await allowed(destination);
        hops.push(`${status} · ${status === 301 || status === 308 ? "Permanent" : "Temporary"} · ${destination.href}`);
      } });
    } else response = await publicResponse(target, headerOnly);
    show("Submitted URL", target.href);
    show("Final URL", response.finalUrl);
    show("HTTP status", response.status, response.status >= 400 ? "review" : "observed");
    if (slug === "redirect-checker") {
      show("Redirect count", response.redirects.length);
      show("HTTP redirect destinations in order", hops.join("\n") || "No HTTP redirects");
      return rows;
    }
    if (slug === "security-headers-checker") {
      for (const key of headers) show(key, String(response.headers[key] ?? "Not returned"), response.headers[key] ? "observed" : "missing");
      show("Frame protection", /(?:^|;)\s*frame-ancestors\b/i.test(String(response.headers["content-security-policy"] ?? "")) || response.headers["x-frame-options"] ? "A frame policy was declared" : "No frame policy was returned", "review");
      return rows;
    }
    requireOk(response);
    if (!/^(text\/html|application\/xhtml\+xml)\b/i.test(String(response.headers["content-type"] ?? ""))) throw new ToolUnavailable("The response was not served as HTML.");
    const evidence = inspectHtml(response.body.toString("utf8"));
    const { tags, headings } = evidence;
    function tag(key: string) {
      const values = tags.get(key);
      show(key, values?.filter(Boolean).join("\n") || "Not declared", !values?.some(Boolean) ? "missing" : values.length > 1 ? "review" : "observed");
      if (values && values.length > 1) show(`${key} declarations`, values.length, "review");
    }
    if (["website-seo-checker", "meta-tag-checker", "ai-search-readiness-checker"].includes(slug)) {
      for (const key of ["title", "description", "robots", "canonical", "viewport", "og:title", "og:description", "og:image"]) tag(key);
      show("X-Robots-Tag", String(response.headers["x-robots-tag"] ?? "Not returned"));
    }
    if (slug === "meta-tag-checker" || slug === "open-graph-preview") {
      const defaults = slug === "open-graph-preview" ? ["og:title", "og:description", "og:image", "og:site_name", "og:type"] : [];
      for (const key of new Set([...defaults, ...[...tags.keys()].filter(key => key.startsWith("twitter:") || key.startsWith("og:") && !["og:title", "og:description", "og:image"].includes(key))])) tag(key);
    }
    if (slug === "canonical-url-checker") {
      tag("canonical");
      const canonical = tags.get("canonical")?.[0];
      if (canonical) {
        try {
          const resolved = new URL(canonical, response.finalUrl);
          show("Canonical after resolution", resolved.href);
          show("Canonical comparison", resolved.href === response.finalUrl ? "Matches the final URL" : "Differs from the final URL", "review");
          if (!/^https?:\/\//i.test(canonical)) show("Reference format", "Relative or non-HTTP reference", "review");
        } catch { show("Canonical format", "Invalid URL", "review"); }
      }
      show("Canonical target status", "Not requested");
    }
    if (slug === "favicon-checker") for (const key of ["icon", "apple-touch-icon", "manifest"]) tag(key);
    if (["website-seo-checker", "heading-structure-checker", "ai-search-readiness-checker", "landing-page-checker"].includes(slug)) {
      show("Heading outline (first 120)", headings.map(heading => `${"  ".repeat(heading.level - 1)}H${heading.level} ${heading.text || "(empty)"}`).join("\n") || "No headings found", headings.length ? "observed" : "missing");
      show("Skipped levels in outline", headings.filter((heading, i) => heading.level > (headings[i - 1]?.level ?? 0) + 1).length);
      show("Empty headings in outline", headings.filter(heading => !heading.text).length);
    }
    if (slug === "landing-page-checker") {
      tag("viewport");
      show("Buttons in response HTML", evidence.buttons);
      show("Forms in response HTML", evidence.forms);
    }
    if (["website-seo-checker", "ai-search-readiness-checker"].includes(slug)) {
      show("Images without an alt attribute", `${evidence.missingAlt} of ${evidence.images}`);
      show("Linked anchors in HTML", evidence.links);
      show("Declared JSON-LD script blocks", evidence.schemas);
      const final = new URL(response.finalUrl);
      const rules = await robots(final);
      show("Sitemaps declared in robots.txt", [...rules.matchAll(/^\s*sitemap\s*:\s*(\S+)/gim)].map(match => match[1]).slice(0, 10).join("\n") || "None declared");
      if (slug === "ai-search-readiness-checker") {
        tag("author");
        const report = buildAiCrawlerReport({ robotsText: rules, robotsUrl: new URL("/robots.txt", final).href, pagePath: final.pathname, fetchedAt: new Date().toISOString() });
        for (const policy of report.policies) show(policy.name, policy.policy.replaceAll("_", " "));
        try { show("llms.txt HTTP status", (await publicResponse(new URL("/llms.txt", final), true)).status); }
        catch { show("llms.txt", "Status unavailable"); }
      }
    }
    return rows;
  });
}
