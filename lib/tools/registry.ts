export const CATEGORY = {
  seo: "SEO & Discoverability", performance: "Performance", security: "Security",
  accessibility: "Accessibility", utilities: "Developer Utilities",
  launch: "Launch Readiness", geo: "AI Search & GEO",
} as const;

const definitions = [
  ["website-seo-checker", "Website SEO Checker", "seo", "http", "Inspect title, description, canonical, headings, image alternatives and structured data in the returned HTML.", "Rendered content may differ from the original response. Check whether client-side content is available to crawlers.", "meta-tag-checker", true],
  ["website-speed-test", "Website Speed Test", "performance", "http", "Measure mobile and desktop performance with Lighthouse.", "Lab timings depend on the simulated device and network.", "website-seo-checker", false],
  ["meta-tag-checker", "Meta Tag Checker", "seo", "http", "Find missing or duplicated metadata and preview a search snippet.", "Search engines can rewrite titles and descriptions. Character counts are editorial guidance.", "meta-tag-generator", true],
  ["open-graph-preview", "Open Graph Preview", "seo", "http", "Inspect social sharing tags and edit a representative preview.", "Each platform may select, crop or cache previews differently.", "meta-tag-generator", true],
  ["broken-link-checker", "Broken Link Checker", "launch", "http", "Check a bounded sample of destinations on a single page.", "HTTP 403 and 429 are inconclusive for visitors.", "landing-page-checker", false],
  ["security-headers-checker", "Security Headers Checker", "security", "http", "Inspect browser security headers in a public HTTP response.", "Interpret optional headers in context. Their presence cannot establish that the site is secure.", "ssl-certificate-checker", true],
  ["ssl-certificate-checker", "SSL Certificate Checker", "security", "http", "Inspect the certificate and trust chain for a public HTTPS host.", "The relevant hostname and certificate expiry determine what a browser can trust.", "security-headers-checker", false],
  ["website-accessibility-checker", "Website Accessibility Checker", "accessibility", "worker", "Identify accessibility issues in rendered pages.", "Automated checks cannot establish WCAG compliance.", "heading-structure-checker", false],
  ["robots-txt-checker", "Robots.txt Checker", "geo", "http", "Read robots.txt and test a path against crawler rules.", "Robots.txt controls crawling. Use the appropriate indexing directives when you need to exclude a public page from search.", "robots-txt-generator", false],
  ["sitemap-checker", "Sitemap Checker", "seo", "http", "Inspect a sitemap or sitemap index for duplicate and invalid entries.", "A sitemap helps discovery. Listed URLs are not necessarily indexed.", "canonical-url-checker", false],
  ["website-launch-checklist", "Website Launch Checklist", "launch", "local", "Track practical checks for a new website, from core flows to recovery.", "Start with a fresh account and complete your primary flow on a real phone.", "landing-page-checker", true],
  ["landing-page-checker", "Landing Page Checker", "launch", "http", "Inspect headings, calls to action, forms and mobile metadata.", "These are HTML signals. Conversion rates require actual visit and outcome data.", "website-launch-checklist", false],
  ["robots-txt-generator", "Robots.txt Generator", "geo", "local", "Generate crawler groups with optional sitemap references.", "Rules apply to the host serving the file. An empty Disallow rule permits crawling.", "robots-txt-checker", false],
  ["meta-tag-generator", "Meta Tag Generator", "seo", "local", "Create title, canonical, robots and social metadata for a page.", "Add the generated tags to your document head and remove competing declarations.", "meta-tag-checker", false],
  ["schema-markup-generator", "Schema Markup Generator", "seo", "local", "Build JSON-LD for a product, article, organization or other real entity.", "Describe facts visible on your page. Valid JSON-LD alone does not guarantee rich results.", "website-seo-checker", false],
  ["canonical-url-checker", "Canonical URL Checker", "seo", "http", "Compare the submitted, final and declared canonical URLs.", "The canonical declaration is a signal. Search engines may choose a different URL.", "meta-tag-checker", false],
  ["redirect-checker", "Redirect Checker", "performance", "http", "Follow a bounded chain of HTTP redirects and inspect each hop.", "This reports HTTP redirects only. JavaScript and meta refresh redirects require different checks.", "canonical-url-checker", false],
  ["favicon-checker", "Favicon Checker", "seo", "http", "Find favicon, Apple touch icon and manifest declarations.", "A declaration does not prove that the browser can load or display the icon.", "meta-tag-checker", false],
  ["heading-structure-checker", "Heading Structure Checker", "accessibility", "http", "Read the H1–H6 outline in document order.", "Review skipped levels in context. Multiple H1s do not imply an automatic ranking penalty.", "website-seo-checker", false],
  ["ai-search-readiness-checker", "AI Search Readiness Checker", "geo", "http", "Review public HTML, crawler rules and machine-readable references.", "Technical evidence cannot establish visibility, citations or rankings in AI answers. The llms.txt proposal is optional.", "llms-txt-generator", true],
  ["llms-txt-generator", "llms.txt Generator", "geo", "local", "Create a Markdown index of important public pages and documentation.", "Adoption varies. Publishing the file does not guarantee indexing or citation.", "ai-search-readiness-checker", false],
  ["json-formatter", "JSON Formatter & Validator", "utilities", "local", "Validate, indent or minify JSON locally in your browser.", "Formatting changes whitespace and normalizes how JSON values are represented.", "schema-markup-generator", false],
] as const;

export const tools = definitions.map(([slug, title, category, mode, description, scope, related, featured]) => ({
  id: slug, slug, title, category, mode, description, scope, related, featured,
  primaryKeyword: title.toLowerCase(), secondaryKeywords: [CATEGORY[category].toLowerCase()],
  intent: mode === "local" ? "Generate or validate" : "Inspect a public page",
  seoTitle: `${title} | Ready for Real`, reviewed: "2026-12-01",
  capabilities: mode === "local" ? "Browser only" : mode === "http" ? "Bounded public HTTP" : "Dedicated verification required",
  cost: mode === "local" ? "No server execution" : mode === "http" ? "Bounded HTTP and admission storage" : "Unmeasured",
  source: mode === "local" ? "Your browser input" : mode === "http" ? "Public HTTP response" : "Engine not connected",
  cta: category === "launch" ? "Get a personalized launch report" : `Check ${CATEGORY[category].toLowerCase()} alongside the rest of your launch`,
  indexable: mode === "local",
  status: mode === "worker" ? "Blocked" : mode === "http" ? "Preview" : "Implemented",
}));
export type Tool = (typeof tools)[number];
export const toolBySlug = (slug: string) => tools.find((tool) => tool.slug === slug);
export const remoteToolsEnabled = () => process.env.FREE_TOOLS_HTTP_ENABLED === "1" && process.env.VERCEL_ENV !== "production";
export const speedEnabled = () => remoteToolsEnabled() && process.env.FREE_TOOLS_SPEED_ENABLED === "1";
export const publishedTools = () => tools.filter(({ mode, slug }) => mode === "local" || (mode === "http" && remoteToolsEnabled() && (slug !== "website-speed-test" || speedEnabled())));
