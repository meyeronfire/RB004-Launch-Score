import { beforeEach, describe, expect, it, vi } from "vitest";
import { inspectPublicTool } from "../lib/tools/http";
import { normalizePublicUrl, safeFetch } from "../lib/ssrf";

vi.mock("../lib/ssrf", async original => {
  const actual = await original<typeof import("../lib/ssrf")>();
  return { ...actual, safeFetch: vi.fn() };
});
const fetchMock = vi.mocked(safeFetch);
const html = "<title>Fixture</title><link rel=canonical href=/final><h1>Launch</h1><h3>Details</h3><main><a href=/missing>Get started</a><a href=https://other.example/locked>Access</a><input><img src=x></main>";
function fixture(target: string, status = 200, text = "", mime = "text/html") {
  return { status, body: Buffer.from(text), finalUrl: target, redirects: [], headers: { "content-type": mime } };
}
beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async (target, options) => {
    const url = new URL(target);
    if (url.pathname === "/robots.txt") return fixture(target, 200, "User-agent: *\nDisallow: /private\nSitemap: https://fixture.example/sitemap.xml", "text/plain");
    if (url.pathname === "/missing") return fixture(target, 404);
    if (url.pathname === "/locked") return fixture(target, 403);
    if (url.pathname === "/loop") { await options?.beforeRedirect?.(url, 302); throw new Error("Unreachable"); }
    if (url.pathname === "/final") return fixture(target, 200, html);
    if (url.pathname === "/sitemap.xml") return fixture(target, 200, '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://fixture.example/</loc></url></urlset>', "application/xml");
    return fixture(target, 200, html);
  });
});

describe("Scoped HTTP evidence with controlled transport", () => {
  const domain = "https://fixture.example";
  it("reports broken and blocked destinations separately", async () => {
    const rows = await inspectPublicTool("broken-link-checker", domain);
    expect(rows).toContainEqual(expect.objectContaining({ label: "Broken · Internal", value: expect.stringContaining("404") }));
    expect(rows).toContainEqual(expect.objectContaining({ label: "Inconclusive · External", value: expect.stringContaining("403") }));
  });
  it("reports original HTML evidence and validates the canonical destination", async () => {
    const seo = await inspectPublicTool("website-seo-checker", domain);
    expect(seo).toContainEqual(expect.objectContaining({ label: "Images without an alt attribute", value: "1 of 1" }));
    expect(seo).toContainEqual(expect.objectContaining({ label: "Internal destinations in the bounded HTML sample", value: "1" }));
    const result = await inspectPublicTool("canonical-url-checker", domain);
    expect(result).toContainEqual(expect.objectContaining({ label: "Canonical target status", value: expect.stringContaining("/final · HTTP 200") }));
  });
  it("blocks robots disallow and refuses redirect loops", async () => {
    await expect(inspectPublicTool("website-seo-checker", domain + "/private")).rejects.toThrow(/robots.txt disallows/);
    expect(fetchMock.mock.calls.every(([url]) => url.endsWith("/robots.txt"))).toBe(true);
    await expect(inspectPublicTool("redirect-checker", domain + "/loop")).rejects.toThrow(/redirect loop/);
  });
  it("reads a referenced bounded sitemap", async () => {
    const rows = await inspectPublicTool("sitemap-checker", domain);
    expect(rows).toContainEqual(expect.objectContaining({ label: "Entries found", value: "1" }));
  });
  it("follows a bounded web manifest to inspect declared favicon assets", async () => {
    fetchMock.mockImplementation(async target => {
      const url = new URL(target);
      if (url.pathname === "/robots.txt") return fixture(target, 200, "User-agent: *\nDisallow:", "text/plain");
      if (url.pathname === "/") return fixture(target, 200, '<head><link rel="manifest" href="/site.webmanifest"></head><h1>Launch</h1>');
      if (url.pathname === "/site.webmanifest") return fixture(target, 200, JSON.stringify({ icons: [{ src: "/icons/app.svg", sizes: "any", type: "image/svg+xml" }] }), "application/manifest+json");
      if (url.pathname === "/icons/app.svg") return fixture(target, 200, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"></svg>', "image/svg+xml");
      return fixture(target, 404, "Not found", "text/plain");
    });
    const rows = await inspectPublicTool("favicon-checker", domain);
    expect(rows).toContainEqual(expect.objectContaining({ label: "Web manifest icons", value: "1 icon source(s) in the inspected sample" }));
    expect(rows).toContainEqual(expect.objectContaining({ label: "Image evidence", value: expect.stringContaining("/icons/app.svg · SVG") }));
  });
  it("reports missing certificate details as unavailable", async () => {
    const rows = await inspectPublicTool("ssl-certificate-checker", domain);
    expect(rows).toContainEqual(expect.objectContaining({ label: "Certificate inspection", value: expect.stringContaining("unavailable") }));
    expect(normalizePublicUrl(rows.find(row => row.label === "HTTPS address checked")!.value).protocol).toBe("https:");
  });
});

it("reports Lighthouse TBT as a lab metric and keeps missing field INP unavailable", async () => {
  const { speedRows } = await import("../lib/tools/speed");
  const rows = speedRows({ lighthouseResult: { categories: { performance: { score: 0.9 } }, audits: { "total-blocking-time": { numericValue: 135 } } } }, "mobile");
  expect(rows).toContainEqual({ label: "Lab · Total Blocking Time", value: "135 ms" });
  expect(rows).toContainEqual({ label: "URL-level field Core Web Vitals", value: "Unavailable from the provider" });
  expect(rows.some(row => row.label.includes("Interaction to Next Paint"))).toBe(false);
});
