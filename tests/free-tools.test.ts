import { describe, expect, it } from "vitest";
import { inspectHtml, inspectSitemap } from "../lib/tools/evidence";
import { generateLocal, launchTasks } from "../lib/tools/local";
import { publishedTools, tools } from "../lib/tools/registry";
import { toolUrl } from "../lib/tools/http";

describe("Free tools registry", () => {
  it("uses unique slugs and keeps unverified checks out of the index", () => {
    expect(new Set(tools.map(tool => tool.slug)).size).toBe(22);
    expect(tools.filter(tool => tool.indexable)).toHaveLength(6);
    expect(publishedTools().some(tool => tool.mode === "worker")).toBe(false);
  });
});

describe("Browser generators", () => {
  it("validates and formats JSON", () => {
    expect(generateLocal("json-formatter", { json: '{"hello": [1]}', indent: "Minify" })).toBe('{"hello":[1]}');
    expect(() => generateLocal("json-formatter", { json: "[" })).toThrow(SyntaxError);
  });
  it("escapes metadata and rejects non-web URLs", () => {
    expect(generateLocal("meta-tag-generator", { name: '</title><script>', description: '"quoted"' })).toContain("&lt;/title&gt;&lt;script&gt;");
    expect(() => generateLocal("meta-tag-generator", { name: "Test", url: "javascript:alert(1)" })).toThrow();
  });
  it("generates valid JSON-LD without letting a value close the script", () => {
    const markup = generateLocal("schema-markup-generator", { type: "Article", name: "</script>", author: "Jane" });
    expect(markup.match(/<\/script>/g)).toHaveLength(1);
    expect(JSON.parse(markup.split("\n").slice(1, -1).join("\n"))).toMatchObject({ headline: "</script>", author: { name: "Jane" } });
  });
  it("allows crawling by default and rejects malformed path directives", () => {
    expect(generateLocal("robots-txt-generator", {})).toBe("User-agent: *\nDisallow:\n");
    expect(generateLocal("robots-txt-generator", {}, [{ agent: "GPTBot", disallow: "/" }])).toContain("User-agent: GPTBot\nDisallow: /");
    expect(() => generateLocal("robots-txt-generator", { disallow: "bad path" })).toThrow();
  });
  it("builds a structured llms.txt and covers all launch categories", () => {
    expect(generateLocal("llms-txt-generator", { name: "Test", docs: "Guide | https://example.com/guide" })).toBe("# Test\n\n## Documentation\n- [Guide](https://example.com/guide)\n");
    expect(launchTasks).toHaveLength(13);
  });
});

describe("Passive evidence parsing", () => {
  it("handles malformed HTML, duplicates, entities and decorative images", () => {
    const result = inspectHtml('<title>A &amp; B</title><meta name="description" content="First"><meta name="description" content="Second"><h1>One<h3>Three<img alt=""><img>');
    expect(result.tags.get("title")).toEqual(["A & B"]);
    expect(result.tags.get("description")).toEqual(["First", "Second"]);
    expect(result.headings.map(item => item.level)).toEqual([1, 3]);
    expect(result.missingAlt).toBe(1);
  });
  it("counts entries and refuses doctypes and invalid XML", () => {
    const prefix = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
    const entry = '<url><loc>https://example.com/</loc><lastmod>2026-12-01</lastmod></url>';
    expect(inspectSitemap(prefix + entry.repeat(2) + '<url><loc>not-url</loc></url></urlset>')).toMatchObject({ count: 3, duplicates: 1, invalid: 1 });
    expect(() => inspectSitemap(prefix + "<url>")).toThrow();
    expect(() => inspectSitemap("<!DOCTYPE urlset>" + prefix + "</urlset>")).toThrow(/DOCTYPE/);
  });
  it("rejects private literals, credentials, query input and non-web protocols", () => {
    for (const input of ["localhost", "http://127.1", "http://2130706433", "http://[::1]", "http://169.254.169.254", "https://u:p@example.com", "https://example.com/?token=private", "ftp://example.com"]) expect(() => toolUrl(input)).toThrow();
    expect(toolUrl("example.com/intro").href).toBe("https://example.com/intro");
  });
});
