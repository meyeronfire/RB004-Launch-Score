type Field = { key: string; label: string; multiline?: boolean; options?: string[]; hint?: string };
export const schemaTypes = ["Organization", "WebSite", "WebApplication", "SoftwareApplication", "Product", "Article", "BreadcrumbList", "LocalBusiness"];
export const localFields: Record<string, Field[]> = {
  "json-formatter": [{ key: "json", label: "JSON", multiline: true }, { key: "indent", label: "Indentation", options: ["2", "4", "Tab", "Minify"] }],
  "meta-tag-generator": [
    { key: "name", label: "Page title" }, { key: "description", label: "Description", multiline: true },
    { key: "url", label: "Canonical URL" }, { key: "site", label: "Site name" }, { key: "image", label: "Social image URL" },
    { key: "type", label: "Page type", options: ["website", "article"] }, { key: "robots", label: "Indexing", options: ["index, follow", "noindex, follow", "noindex, nofollow"] },
  ],
  "robots-txt-generator": [
    { key: "agent", label: "User agent", options: ["*", "Googlebot", "Bingbot", "OAI-SearchBot", "GPTBot", "Claude-SearchBot", "ClaudeBot", "PerplexityBot"] },
    { key: "allow", label: "Allow paths", multiline: true, hint: "One path per line. Leave empty to apply no explicit allow rules." },
    { key: "disallow", label: "Disallow paths", multiline: true, hint: "Leave empty to allow crawling. A single slash blocks the entire site for this group." },
    { key: "sitemap", label: "Sitemap URL" },
  ],
  "schema-markup-generator": [
    { key: "type", label: "Schema type", options: schemaTypes }, { key: "name", label: "Name or article headline" },
    { key: "url", label: "Page URL" }, { key: "description", label: "Description", multiline: true },
    { key: "image", label: "Image URL" }, { key: "author", label: "Article author name" },
    { key: "crumbs", label: "Breadcrumb items", multiline: true, hint: "For BreadcrumbList, enter one Name | https://example.com/page per line." },
  ],
  "llms-txt-generator": [
    { key: "name", label: "Website name" }, { key: "description", label: "Short description", multiline: true },
    ...[["pages", "Important pages"], ["docs", "Documentation"], ["products", "Products"], ["optional", "Optional"]].map(([key, label]) => ({ key, label, multiline: true, hint: "One Title | https://example.com/page | Optional summary per line." })),
  ],
};
export const launchTasks = [
  ["Core functionality", "Complete the main task as a new user and check the confirmation."],
  ["Mobile experience", "Complete the same task on a phone with the keyboard open."],
  ["SEO", "Check public pages for unique titles, canonicals and intended indexing rules."],
  ["Performance", "Open the heaviest page over a slow mobile connection."],
  ["Accessibility", "Complete the primary flow using only a keyboard and check visible focus."],
  ["Security", "Verify production HTTPS and review data and access boundaries."],
  ["Authentication", "Verify sign-up, reset, sign-out and access to an ordinary account’s own data."],
  ["Payments", "Use test mode to verify success, cancellation, receipts and refunds."],
  ["Legal and privacy", "Publish accurate privacy, contact and terms information where applicable."],
  ["Analytics", "Check that important actions are recorded once without private inputs."],
  ["Error handling", "Interrupt the main flow and verify users can recover without losing work."],
  ["Deployment", "Confirm production settings and document how to roll back."],
  ["Monitoring", "Confirm who receives error alerts and how they investigate them."],
] as const;

const lines = (value = "") => value.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
function url(value = "") {
  const parsed = new URL(value);
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error("Use a complete HTTP or HTTPS URL without credentials.");
  return parsed.href;
}
const oneLine = (value = "") => value.trim().replace(/\s+/g, " ");
const markdown = (value: string) => oneLine(value).replace(/[\\[\]<>*_]/g, "\\$&");
export function generateLocal(slug: string, values: Record<string, string>, extraRobots: Record<string, string>[] = []) {
  const v = values;
  if (slug === "json-formatter") {
    const data: unknown = JSON.parse(v.json ?? "");
    return JSON.stringify(data, null, v.indent === "Tab" ? "\t" : v.indent === "Minify" ? 0 : v.indent === "4" ? 4 : 2);
  }
  if (slug === "robots-txt-generator") {
    const groups = [v, ...extraRobots].map(group => {
      const agent = group.agent || "*";
      if (!/^(\*|[A-Za-z][A-Za-z0-9_-]*)$/.test(agent)) throw new Error("Choose a valid user agent.");
      const rules = (key: "allow" | "disallow") => lines(group[key]).map(path => {
        if (!/^\/[^#\s]*$/.test(path)) throw new Error("Paths must begin with / and contain no spaces or #.");
        return `${key === "allow" ? "Allow" : "Disallow"}: ${path}`;
      });
      const directives = [...rules("allow"), ...rules("disallow")];
      return [`User-agent: ${agent}`, ...(directives.length ? directives : ["Disallow:"])].join("\n");
    });
    return [...groups, ...(v.sitemap ? [`Sitemap: ${url(v.sitemap)}`] : [])].join("\n\n") + "\n";
  }
  if (slug === "schema-markup-generator") {
    const type = v.type || schemaTypes[0];
    if (!schemaTypes.includes(type)) throw new Error("Choose a supported schema type.");
    const data: Record<string, unknown> = { "@context": "https://schema.org", "@type": type };
    if (type === "BreadcrumbList") {
      const crumbs = lines(v.crumbs);
      if (!crumbs.length) throw new Error("Add at least one breadcrumb.");
      data.itemListElement = crumbs.map((line, i) => {
        const [name, link] = line.split("|").map(x => x.trim());
        if (!name || !link) throw new Error("Each breadcrumb needs a name and a URL.");
        return { "@type": "ListItem", position: i + 1, name, item: url(link) };
      });
    } else {
      if (!v.name?.trim()) throw new Error("Enter a name or headline.");
      data[type === "Article" ? "headline" : "name"] = v.name.trim();
      if (v.url) data.url = url(v.url);
      if (v.image) data.image = url(v.image);
      if (v.description) data.description = v.description.trim();
      if (type === "Article" && v.author?.trim()) data.author = { "@type": "Person", name: v.author.trim() };
    }
    return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/</g, "\\u003c")}\n</script>`;
  }
  if (slug === "llms-txt-generator") {
    if (!v.name?.trim()) throw new Error("Enter a website name.");
    const sections = [["pages", "Important pages"], ["docs", "Documentation"], ["products", "Products"], ["optional", "Optional"]].flatMap(([key, title]) => {
      const items = lines(v[key]).map(line => {
        const [label, link, description] = line.split("|").map(x => x.trim());
        if (!label || !link) throw new Error("Each entry needs a title and a URL.");
        const destination = url(link).replace(/\(/g, "%28").replace(/\)/g, "%29");
        return `- [${markdown(label)}](${destination})${description ? `: ${markdown(description)}` : ""}`;
      });
      return items.length ? [`## ${title}\n${items.join("\n")}`] : [];
    });
    return [`# ${markdown(v.name)}`, ...(oneLine(v.description) ? [`> ${markdown(v.description)}`] : []), ...sections].join("\n\n") + "\n";
  }
  if (slug !== "meta-tag-generator") throw new Error("This generator is unavailable.");
  if (!v.name?.trim()) throw new Error("Enter a page title.");
  const tag = (attr: string, key: string, content: string) => `<meta ${attr}="${key}" content="${escapeHtml(content)}">`;
  const result = [`<title>${escapeHtml(v.name.trim())}</title>`, tag("name", "robots", v.robots || "index, follow"), tag("property", "og:type", v.type || "website"), tag("property", "og:title", v.name), tag("name", "twitter:title", v.name), tag("name", "twitter:card", v.image ? "summary_large_image" : "summary")];
  if (v.description) result.push(tag("name", "description", v.description), tag("property", "og:description", v.description), tag("name", "twitter:description", v.description));
  if (v.site) result.push(tag("property", "og:site_name", v.site));
  if (v.url) result.push(`<link rel="canonical" href="${escapeHtml(url(v.url))}">`, tag("property", "og:url", url(v.url)));
  if (v.image) result.push(tag("property", "og:image", url(v.image)), tag("name", "twitter:image", url(v.image)));
  return result.join("\n");
}
