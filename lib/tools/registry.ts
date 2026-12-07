export const CATEGORY = {
  seo: "SEO & Discoverability", performance: "Performance", security: "Security",
  accessibility: "Accessibility", utilities: "Developer Utilities",
  launch: "Launch Readiness", geo: "AI Search & GEO",
} as const;

const definitions = [
  ["website-launch-checklist", "Website Launch Checklist", "launch", "local", "Track practical checks for a new website, from core flows to recovery.", "Start with a fresh account and complete your primary flow on a real phone.", "meta-tag-generator", true],
  ["robots-txt-generator", "Robots.txt Generator", "geo", "local", "Generate crawler groups with optional sitemap references.", "Rules apply to the host serving the file. An empty Disallow rule permits crawling.", "llms-txt-generator", false],
  ["meta-tag-generator", "Meta Tag Generator", "seo", "local", "Create title, canonical, robots and social metadata for a page.", "Add the generated tags to your document head and remove competing declarations.", "schema-markup-generator", false],
  ["schema-markup-generator", "Schema Markup Generator", "seo", "local", "Build JSON-LD for a product, article, organization or other real entity.", "Describe facts visible on your page. Valid JSON-LD alone does not guarantee rich results.", "meta-tag-generator", false],
  ["llms-txt-generator", "llms.txt Generator", "geo", "local", "Create a Markdown index of important public pages and documentation.", "Adoption varies. Publishing the file does not guarantee indexing or citation.", "robots-txt-generator", false],
  ["json-formatter", "JSON Formatter & Validator", "utilities", "local", "Validate, indent or minify JSON locally in your browser.", "Formatting changes whitespace and normalizes how JSON values are represented.", "schema-markup-generator", false],
] as const;

export const tools = definitions.map(([slug, title, category, mode, description, scope, related, featured]) => ({
  id: slug, slug, title, category, mode, description, scope, related, featured,
  primaryKeyword: title.toLowerCase(), secondaryKeywords: [CATEGORY[category].toLowerCase()],
  intent: "Generate or validate",
  seoTitle: slug === "website-launch-checklist" ? "Free Website Launch Tool | Ready for Real" : `${title} | Ready for Real`, reviewed: "2026-12-01",
  capabilities: "Browser only",
  cost: "No server execution",
  source: "Your browser input",
  cta: category === "launch" ? "Get a personalized launch report" : `Check ${CATEGORY[category].toLowerCase()} alongside the rest of your launch`,
  indexable: true,
  status: "Implemented",
}));
export type Tool = (typeof tools)[number];
export const toolBySlug = (slug: string) => tools.find((tool) => tool.slug === slug);
export const publishedTools = () => tools;
