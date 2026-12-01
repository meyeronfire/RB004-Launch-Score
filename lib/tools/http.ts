import { inspectSpeed } from "./speed";
import { imageSize } from "image-size";
import { ScanRequestBudget, withRequestBudget } from "../request-budget";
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
  return withScanSignal(AbortSignal.timeout(slug === "website-speed-test" ? 43_000 : 11_000), () => withRequestBudget(new ScanRequestBudget(), async () => {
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
    async function publicResponse(url: URL, statusOnly = false, maxBytes = settings.maxBytes) {
      await allowed(url);
      return fetchTool(url, { statusOnly, maxBytes, beforeRedirect: allowed });
    }
    if (slug === "ssl-certificate-checker") {
      const https = new URL(target); https.protocol = "https:";
      show("Submitted URL", target.href);
      show("HTTPS address checked", https.href);
      try {
        const response = await fetchTool(https, { maxRedirects: 0, followRedirects: false, statusOnly: true, includeCertificate: true });
        show("HTTPS response", `HTTP ${response.status}`);
        if (response.certificate) {
          const certificate = response.certificate;
          show("Certificate chain and hostname", "Accepted by the Node.js TLS trust store");
          show("Issuer", certificate.issuer || "Not supplied");
          show("Valid from", certificate.validFrom);
          show("Expires", certificate.validTo);
          show("Days until expiry", Math.floor((Date.parse(certificate.validTo) - Date.now()) / 86_400_000));
          show("TLS protocol", certificate.protocol ?? "Unknown");
        } else show("Certificate inspection", "Certificate details were unavailable");
      } catch (error) {
        const code = error instanceof Error ? (error as NodeJS.ErrnoException).code : undefined;
        const reason = code === "CERT_HAS_EXPIRED" ? "The certificate has expired"
          : code === "ERR_TLS_CERT_ALTNAME_INVALID" ? "The certificate did not match the hostname"
          : code && /CERT|SELF_SIGNED|VERIFY_LEAF|CRL/.test(code) ? "The certificate chain could not be verified"
          : "A verified HTTPS response could not be obtained";
        show("HTTPS verification", reason, "review");
      }
      try {
        const http = new URL(https); http.protocol = "http:";
        const redirects: URL[] = [];
        await allowed(http);
        await fetchTool(http, { statusOnly: true, beforeRedirect: async url => { await allowed(url); redirects.push(url); } });
        show("HTTP to HTTPS", redirects.at(-1)?.protocol === "https:" ? "HTTP redirected to HTTPS" : "No final HTTPS redirect observed");
      } catch { show("HTTP to HTTPS", "Redirect check unavailable"); }
      return rows;
    }
    if (slug === "robots-txt-checker") {
      const text = await robots(target);
      const effective = getRobotsPolicy(text, userAgents.includes(agent) ? agent : "Googlebot", target.pathname).effective;
      show("Submitted URL", target.href);
      show("Path tested", target.pathname);
      const issues = text.split(/\r?\n/).flatMap((raw, i) => {
        const line = raw.split("#")[0].trim();
        if (!line) return [];
        const match = /^([\w-]+)\s*:\s*(.*)$/.exec(line);
        if (!match) return [`Line ${i + 1}: missing directive separator`];
        if (/^(allow|disallow)$/i.test(match[1]) && match[2] && !match[2].startsWith("/")) return [`Line ${i + 1}: expected a path beginning with /`];
        if (/^user-agent$/i.test(match[1]) && !match[2]) return [`Line ${i + 1}: missing user agent`];
        return [];
      }).slice(0, 20);
      show("Syntax hints", issues.join("\n") || "No common syntax issues detected");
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
      show("Submitted URL", target.href);
      show("Sitemap URL", response.finalUrl);
      show("Document type", result.root);
      show("Entries found", result.count);
      show("Entries inspected for validity and duplicates", result.entries.length);
      show("Invalid URLs in sample", result.invalid, result.invalid ? "review" : "observed");
      show("Duplicates in sample", result.duplicates, result.duplicates ? "review" : "observed");
      show("First 20 entries", result.entries.slice(0, 20).map(entry => [entry.location, entry.lastmod].filter(Boolean).join(" · ")).join("\n"));
      const sample = result.root === "urlset" ? [...new Set(result.entries.slice(0, 20).map(entry => entry.location))]
        .flatMap(location => {
          try { const url = toolUrl(location); return url.origin === new URL(response.finalUrl).origin ? [url] : []; }
          catch { return []; }
        }).slice(0, 3) : [];
      for (const url of sample) {
        try {
          const checked = await publicResponse(url, true);
          show("Sampled URL", `${url.href} · HTTP ${checked.status}`, checked.status >= 400 ? "review" : undefined);
        } catch { show("Sampled URL", `${url.href} · unavailable within check limits`); }
      }
      show("Scope", `${sample.length} same-origin URL(s) attempted. Nested sitemaps were not fetched.`);
      return rows;
    }
    if (slug === "website-speed-test") {
      const response = await publicResponse(target, true);
      requireOk(response);
      const measured = new URL(response.finalUrl);
      show("Submitted URL", target.href);
      show("Measured URL", measured.href);
      try { rows.push(...await inspectSpeed(measured, agent === "desktop" ? "desktop" : "mobile")); }
      catch { show("Lighthouse lab measurements", "Unavailable from PageSpeed Insights", "review"); }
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
    const final = new URL(response.finalUrl);
    const base = resolveReference(evidence.baseHref, final) ?? final;
    const links = [...new Set(evidence.destinations.flatMap(href => {
      const url = resolveReference(href, base);
      return url && url.href !== final.href ? [url.href] : [];
    }))].map(href => new URL(href));
    async function checkLink(url: URL) {
      try {
        const result = await publicResponse(url, true);
        const outcome = result.status === 404 || result.status === 410 ? "Broken"
          : result.status >= 400 ? "Inconclusive" : result.redirects.length ? "Redirect" : "Response";
        return { label: outcome, value: `${url.href} · HTTP ${result.status}${result.redirects.length ? ` → ${result.finalUrl}` : ""}` };
      } catch (error) {
        const detail = error instanceof Error && /time|deadline/i.test(error.message) ? "Timed out" : "Unavailable under public access or crawl limits";
        return { label: "Inconclusive", value: `${url.href} · ${detail}` };
      }
    }
    if (slug === "broken-link-checker") {
      const sample = [...links.filter(url => url.origin === final.origin).slice(0, 5), ...links.filter(url => url.origin !== final.origin).slice(0, 3)];
      const results = [];
      for (let i = 0; i < sample.length; i += 2) results.push(...await Promise.all(sample.slice(i, i + 2).map(checkLink)));
      show("Source", final.href);
      show("Unique destinations in the first 120 references", links.length);
      show("Destinations attempted", `${results.length} of at most 8`);
      show("Confirmed broken destinations", results.filter(item => item.label === "Broken").length);
      for (const [i, result] of results.entries()) show(`${result.label} · ${sample[i].origin === final.origin ? "Internal" : "External"}`, result.value, result.label === "Broken" ? "review" : undefined);
      return rows;
    }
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
          const resolved = resolveReference(canonical, base);
          if (!resolved) throw new Error();
          show("Canonical after resolution", resolved.href);
          show("Canonical comparison", resolved.href === response.finalUrl ? "Matches the final URL" : "Differs from the final URL", "review");
          const result = resolved.href === final.href ? { value: `HTTP ${response.status}` } : await checkLink(resolved);
          show("Canonical target status", result.value);
          if (!/^https?:\/\//i.test(canonical)) show("Reference format", "Relative or non-HTTP reference", "review");
        } catch { show("Canonical format", "Invalid URL", "review"); }
      }
      if (!canonical) show("Canonical target status", "Unavailable without a canonical declaration");
    }
    if (slug === "favicon-checker" || slug === "open-graph-preview") {
      const kind = slug === "favicon-checker" ? "icon" : "og:image";
      if (kind === "icon") for (const key of ["icon", "apple-touch-icon", "manifest"]) tag(key);
      const references = kind === "icon"
        ? [...(tags.get("icon") ?? []), ...(tags.get("apple-touch-icon") ?? [])].slice(0, 2)
        : (tags.get("og:image") ?? []).slice(0, 1);
      if (kind === "icon") {
        const manifestReference = tags.get("manifest")?.[0];
        if (manifestReference) {
          const manifestUrl = resolveReference(manifestReference, base);
          if (!manifestUrl) show("Web manifest", "The declared manifest is not a public HTTP URL.", "review");
          else {
            try {
              const manifest = await publicResponse(manifestUrl, false, 64_000);
              requireOk(manifest);
              const parsed: unknown = JSON.parse(manifest.body.toString("utf8"));
              const icons = parsed && typeof parsed === "object" && "icons" in parsed && Array.isArray(parsed.icons)
                ? parsed.icons.slice(0, 2).flatMap(icon => icon && typeof icon === "object" && "src" in icon && typeof icon.src === "string" ? [icon.src] : [])
                : [];
              show("Web manifest icons", icons.length ? `${icons.length} icon source(s) in the inspected sample` : "No usable icons found in the inspected sample", icons.length ? "observed" : "review");
              for (const source of icons) {
                const iconUrl = resolveReference(source, new URL(manifest.finalUrl));
                if (iconUrl) references.push(iconUrl.href);
              }
            } catch {
              show("Web manifest icons", "The manifest could not be read as bounded JSON.", "review");
            }
          }
        }
      }
      if (kind === "icon" && !references.length) references.push(new URL("/favicon.ico", final.origin).href);
      for (const reference of [...new Set(references)].slice(0, 4)) {
        const url = resolveReference(reference, base);
        if (!url) { show("Image reference", "Not a supported public HTTP URL.", "review"); continue; }
        try {
          const image = await publicResponse(url, false, 128_000);
          requireOk(image);
          if (/svg/i.test(String(image.headers["content-type"]))) {
            show("Image evidence", `${url.href} · SVG (dimensions and preview omitted)`);
          } else {
            const size = imageSize(image.body);
            show("Image evidence", `${url.href} · ${size.width} × ${size.height} · ${size.type}`);
            const mime = ({ png: "png", jpg: "jpeg", webp: "webp", gif: "gif" } as Record<string, string>)[size.type ?? ""];
            if (mime && size.width * size.height <= 4_000_000) {
              rows[rows.length - 1].imagePreview = `data:image/${mime};base64,${image.body.toString("base64")}`;
            }
          }
        } catch { show("Image evidence", `${url.href} · unavailable within check limits`, "review"); }
      }
    }
    if (["website-seo-checker", "heading-structure-checker", "ai-search-readiness-checker", "landing-page-checker"].includes(slug)) {
      show("Heading outline (first 120)", headings.map(heading => `${"  ".repeat(heading.level - 1)}H${heading.level} ${heading.text || "(empty)"}`).join("\n") || "No headings found", headings.length ? "observed" : "missing");
      const countByText = new Map<string, number>();
      for (const heading of headings) if (heading.text) countByText.set(heading.text, (countByText.get(heading.text) ?? 0) + 1);
      const repeated = [...countByText].filter(([, count]) => count > 1).map(([label, count]) => `${label} · ${count} occurrences`);
      show("Repeated heading text", repeated.join("\n") || "None in this sample");
      show("Skipped levels in outline", headings.filter((heading, i) => heading.level > (headings[i - 1]?.level ?? 0) + 1).length);
      show("Empty headings in outline", headings.filter(heading => !heading.text).length);
    }
    if (slug === "landing-page-checker") {
      tag("viewport");
      show("Buttons in response HTML", evidence.buttons);
      show("Forms in response HTML", evidence.forms);
      show("Main landmarks and sections", `${evidence.main} main · ${evidence.sections} sections`);
      show("Form fields without common HTML naming hints", evidence.unnamedFields, evidence.unnamedFields ? "review" : undefined);
      show("Action-like links (label heuristic)", evidence.callsToAction.map(action => action.label).join("\n") || "No common action wording found");
      for (const action of evidence.callsToAction.slice(0, 2)) {
        const destination = resolveReference(action.href, base);
        if (destination) show(`Action destination · ${action.label}`, (await checkLink(destination)).value);
      }
      show("Rendered accessibility and timing", "Unavailable in this HTML-only check");
    }
    if (["website-seo-checker", "ai-search-readiness-checker"].includes(slug)) {
      show("Images without an alt attribute", `${evidence.missingAlt} of ${evidence.images}`);
      show("Linked anchors in HTML", evidence.links);
      show("Declared JSON-LD script blocks", evidence.schemas);
      show("Internal destinations in the bounded HTML sample", links.filter(url => url.origin === final.origin).length);
      const rules = await robots(final);
      show("Sitemaps declared in robots.txt", [...rules.matchAll(/^\s*sitemap\s*:\s*(\S+)/gim)].map(match => match[1]).slice(0, 10).join("\n") || "None declared");
      if (slug === "ai-search-readiness-checker") {
        tag("author");
        const about = links.filter(url => url.origin === final.origin && /\/(?:about|contact)(?:[/-]|$)/i.test(url.pathname)).slice(0, 6);
        show("About and contact links", about.map(url => url.href).join("\n") || "None detected in the HTML sample");
        show("Headings returned in original HTML", headings.length);
        const report = buildAiCrawlerReport({ robotsText: rules, robotsUrl: new URL("/robots.txt", final).href, pagePath: final.pathname, fetchedAt: new Date().toISOString() });
        for (const policy of report.policies) show(policy.name, policy.policy.replaceAll("_", " "));
        try { show("llms.txt HTTP status", (await publicResponse(new URL("/llms.txt", final), true)).status); }
        catch { show("llms.txt", "Status unavailable"); }
      }
    }
    return rows;
  }));
}

function resolveReference(reference: string, base: URL) {
  if (!reference.trim() || reference.startsWith("#")) return undefined;
  try { return toolUrl(new URL(reference, base).href); }
  catch { return undefined; }
}
