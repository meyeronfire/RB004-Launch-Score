import { tools } from "@/lib/tools/registry";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/release";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-07T00:00:00.000Z");
  const page = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly") => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    lastModified,
    changeFrequency,
    priority,
  });

  return [
    page("/", 1, "weekly"),
    ...tools.filter(tool => tool.indexable).map(tool => ({ url: `${SITE_URL}/tools/${tool.slug}`, lastModified: tool.reviewed })),
    ...["checklists", "methodology", "guides", "tools", "compare/lighthouse", "compare/launch-security-scanners", ...["ready-to-launch", "vibe-coding-checklist", "ai-app-security", "launch-lovable-app", "bolt-prototype-production", "supabase-checklist", "builder-defaults", "first-saas-users", "local-vs-production", "audit-ai-website"].map((slug) => `guides/${slug}`), "for/lovable", "for/bolt", "for/cursor", "for/replit", "for/v0", "for/base44"].map((path) => page(`/${path}`, path.startsWith("for/") ? 0.65 : 0.8)),
    ...["vibe-coding-launch-checklist", "ai-app-launch-checklist", "website-launch-checklist", "saas-launch-checklist", "ai-app-security-checker", "website-launch-readiness-checker"].map((path) => page(`/${path}`, 0.8)),
    page("/privacy", 0.2, "yearly"),
    page("/terms", 0.2, "yearly"),
    page("/refund", 0.2, "yearly"),
  ];
}
