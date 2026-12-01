import { expect, it, vi } from "vitest";
import sitemap from "../app/sitemap";
import { generateMetadata, generateStaticParams } from "../app/tools/[slug]/page";
import { readScanAttribution } from "../lib/analytics-client";
import { generateLocal, launchTasks } from "../lib/tools/local";
import { publishedTools } from "../lib/tools/registry";

const slugs = [
  "website-launch-checklist", "robots-txt-generator", "meta-tag-generator",
  "schema-markup-generator", "llms-txt-generator", "json-formatter",
];

it("publishes only the six static local utilities even with remote flags present", () => {
  vi.stubEnv("FREE_TOOLS_HTTP_ENABLED", "1");
  try {
    expect(publishedTools().map(x => x.slug)).toEqual(slugs);
    expect(generateStaticParams().map(x => x.slug)).toEqual(slugs);
    expect(sitemap().map(x => new URL(x.url).pathname).filter(x => x.startsWith("/tools/"))).toEqual(slugs.map(x => `/tools/${x}`));
  } finally { vi.unstubAllEnvs(); }
});

it("generates unique self-canonicals and index rules", async () => {
  const params = slugs.map(slug => ({ params: Promise.resolve({ slug }) }));
  try {
    vi.stubEnv("VERCEL_ENV", "production");
    const production = await Promise.all(params.map(generateMetadata));
    for (const [i, metadata] of production.entries()) {
      expect(metadata.alternates?.canonical).toBe(`/tools/${slugs[i]}`);
      expect(metadata.robots).toEqual({ index: true, follow: true });
    }
    expect(new Set(production.map(x => x.title)).size).toBe(6);
    vi.stubEnv("VERCEL_ENV", "preview");
    expect((await generateMetadata(params[0])).robots).toEqual({ index: false, follow: true });
  } finally { vi.unstubAllEnvs(); }
});

it("keeps local output and tool attribution bounded to the public registry", () => {
  expect(launchTasks).toHaveLength(13);
  expect(generateLocal("json-formatter", { json: '{"status":"ready"}', indent: "Minify" })).toBe('{"status":"ready"}');
  expect(generateLocal("meta-tag-generator", { name: "<title>" })).toContain("&lt;title&gt;");
  expect(generateLocal("robots-txt-generator", {})).toContain("Disallow:\n");
  expect(generateLocal("schema-markup-generator", { name: "Example" })).toContain("Organization");
  expect(generateLocal("llms-txt-generator", { name: "Example" })).toBe("# Example\n");
  expect(readScanAttribution({ path: "/tools/meta-tag-generator", campaign: "private" })).toEqual({ path: "/tools/meta-tag-generator", source: "free_tools" });
  expect(readScanAttribution({ path: "/tools/website-speed-test" })).toBeUndefined();
});
