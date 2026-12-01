import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FreeTool } from "@/components/free-tool";
import { SITE_URL } from "@/config/release";
import { CATEGORY, publishedTools } from "@/lib/tools/registry";

type Props = { params: Promise<{ slug: string }> };
const getTool = (slug: string) => publishedTools().find(tool => tool.slug === slug);
const pathOf = (slug: string) => `/tools/${slug}`;
const image = { url: "/opengraph-image", width: 1200, height: 630, alt: "Ready for Real launch readiness tools" };
export function generateStaticParams() { return publishedTools().map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = getTool((await params).slug);
  if (!tool) notFound();
  const url = pathOf(tool.slug);
  const index = tool.indexable && process.env.VERCEL_ENV !== "preview";
  return {
    title: tool.seoTitle, description: tool.description, alternates: { canonical: url },
    robots: { index, follow: true },
    openGraph: { title: tool.seoTitle, description: tool.description, url, type: "website", images: [image] },
    twitter: { card: "summary_large_image", title: tool.seoTitle, description: tool.description, images: [image.url] },
  };
}

export default async function ToolPage({ params }: Props) {
  const tool = getTool((await params).slug);
  if (!tool) notFound();
  const url = `${SITE_URL}${pathOf(tool.slug)}`;
  const available = publishedTools().filter(item => item.slug !== tool.slug);
  const related = [...available].sort((a, b) => Number(b.slug === tool.related) - Number(a.slug === tool.related) || Number(b.category === tool.category) - Number(a.category === tool.category)).slice(0, 3);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebApplication", name: tool.title, url, description: tool.description, browserRequirements: "Requires JavaScript", applicationCategory: "DeveloperApplication", isAccessibleForFree: true },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Free tools", item: `${SITE_URL}/tools` },
        { "@type": "ListItem", position: 3, name: tool.title, item: url },
      ] },
    ],
  };
  return <main className="wrap tool-page">
    <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/tools">Free tools</Link> / <span aria-current="page">{CATEGORY[tool.category]}</span></nav>
    <header className="tool-heading"><h1>{tool.title}</h1><p>{tool.description}</p></header>
    <div data-clarity-mask="true"><FreeTool tool={tool} /></div>
    <section className="tool-context"><h2>How to use the result</h2><p>{tool.scope}</p><p>Source: {tool.source}.</p>
      {tool.slug === "llms-txt-generator" && <a href="https://llmstxt.org/">Read the llms.txt proposal</a>}
      {tool.slug.startsWith("robots-txt") && <a href="https://developers.google.com/search/docs/crawling-indexing/robots/intro">Google’s robots.txt guide</a>}
      {tool.slug === "security-headers-checker" && <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy">Read MDN’s CSP guidance</a>}
    </section>
    <section className="tool-context"><h2>Review the whole launch</h2><p>The full Ready for Real scan connects findings across accessibility, conversion, search and technical readiness.</p><Link className="tool-link" href={`/?tool=${tool.slug}#hero-title`}>{tool.cta} →</Link></section>
    <nav className="tool-context" aria-label="Related tools"><h2>Related tools</h2><ul>{related.map(item => <li key={item.slug}><Link href={pathOf(item.slug)}>{item.title}</Link></li>)}</ul></nav>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
  </main>;
}
