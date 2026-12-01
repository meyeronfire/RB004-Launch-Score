import { parse, type DefaultTreeAdapterTypes as Tree } from "parse5";
import { SaxesParser } from "saxes";

export type Row = { label: string; value: string; state?: "missing" | "review" | "observed" };
const clean = (value: string) => value.replace(/\s+/g, " ").trim();

export function inspectHtml(html: string) {
  type Node = Tree.Node;
  const text = (node: Node): string => {
    const stack = [node];
    const parts: string[] = [];
    while (stack.length) {
      const current = stack.pop()!;
      if ("value" in current && current.nodeName === "#text") parts.push(current.value);
      else if ("childNodes" in current) for (let i = current.childNodes.length - 1; i >= 0; i--) stack.push(current.childNodes[i]);
    }
    return clean(parts.join("")).slice(0, 1000);
  };
  const tags = new Map<string, string[]>();
  const add = (name: string, value: string) => {
    const values = tags.get(name) ?? [];
    if (values.length < 20) values.push(value.slice(0, 1500));
    tags.set(name, values);
  };
  const headings: { level: number; text: string }[] = [];
  let images = 0, missingAlt = 0, links = 0, forms = 0, buttons = 0, schemas = 0;
  const stack: Node[] = [parse(html)];
  while (stack.length) {
    const node = stack.pop()!;
    if ("tagName" in node) {
      const tag = node.tagName;
      const attr = (name: string) => node.attrs.find(item => item.name === name)?.value;
      if (tag === "template" || tag === "noscript") continue;
      if (tag === "title" && node.parentNode?.nodeName === "head") add("title", text(node));
      if (tag === "meta") {
        const name = (attr("name") ?? attr("property") ?? "").toLowerCase();
        if (["description", "viewport", "robots", "googlebot", "author"].includes(name) || /^(og:|twitter:)[\w:-]{1,60}$/.test(name)) add(name, attr("content") ?? "");
      }
      if (tag === "link") for (const rel of (attr("rel") ?? "").toLowerCase().split(/\s+/)) {
        if (["canonical", "icon", "apple-touch-icon", "manifest"].includes(rel)) add(rel, attr("href") ?? "");
      }
      if (/^h[1-6]$/.test(tag) && headings.length < 120) headings.push({ level: Number(tag[1]), text: text(node) });
      if (tag === "img") { images++; if (attr("alt") === undefined) missingAlt++; }
      if (tag === "a" && attr("href")) links++;
      if (tag === "form") forms++;
      if (tag === "button") buttons++;
      if (tag === "script" && attr("type")?.toLowerCase() === "application/ld+json") schemas++;
    }
    if ("childNodes" in node) for (let i = node.childNodes.length - 1; i >= 0; i--) stack.push(node.childNodes[i]);
  }
  return { tags, headings, images, missingAlt, links, forms, buttons, schemas };
}

export function inspectSitemap(xml: string) {
  const parser = new SaxesParser({ xmlns: true });
  const stack: string[] = [];
  const entries: { location: string; lastmod: string }[] = [];
  let root = "";
  let entry: (typeof entries)[number] | undefined;
  let count = 0;
  const namespace = "http://www.sitemaps.org/schemas/sitemap/0.9";
  parser.on("doctype", () => { throw new Error("DOCTYPE declarations are not supported."); });
  parser.on("opentag", tag => {
    stack.push(tag.uri === namespace ? tag.local : "");
    if (stack.length > 32) throw new Error("The XML nesting limit was exceeded.");
    if (stack.length === 1) {
      root = stack[0];
      if (!["urlset", "sitemapindex"].includes(root)) throw new Error("Expected a sitemap urlset or sitemapindex in the sitemap namespace.");
    }
    if (stack.length === 2 && stack[1] === (root === "urlset" ? "url" : "sitemap")) {
      count++;
      if (entries.length < 500) entry = { location: "", lastmod: "" };
    }
  });
  const collect = (value: string) => {
    if (!entry || stack.length !== 3) return;
    if (stack[2] === "loc") entry.location = (entry.location + value).slice(0, 2049);
    if (stack[2] === "lastmod") entry.lastmod = (entry.lastmod + value).slice(0, 80);
  };
  parser.on("text", collect);
  parser.on("cdata", collect);
  parser.on("closetag", () => {
    if (stack.length === 2 && entry) {
      entries.push({ location: entry.location.trim(), lastmod: entry.lastmod.trim() });
      entry = undefined;
    }
    stack.pop();
  });
  parser.write(xml).close();
  const invalid = entries.filter(({ location }) => {
    try { const url = new URL(location); return location.length > 2048 || !["http:", "https:"].includes(url.protocol) || Boolean(url.username || url.password); }
    catch { return true; }
  }).length;
  return { root, entries, count, invalid, duplicates: entries.length - new Set(entries.map(entry => entry.location)).size };
}
