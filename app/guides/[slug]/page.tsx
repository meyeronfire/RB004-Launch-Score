import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guidePages } from "@/lib/content/organic-content";
import { SITE_URL } from "@/config/release";

export function generateStaticParams() { return Object.keys(guidePages).map((slug) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = guidePages[slug as keyof typeof guidePages];
  if (!page) notFound();
  const title = `${page.title} | Ready for Real`;
  return {
    title,
    description: page.description,
    alternates: { canonical: `/guides/${slug}` },
    openGraph: { title, description: page.description, url: `/guides/${slug}`, type: "article", images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Ready for Real launch readiness check" }] },
    twitter: { card: "summary_large_image", title, description: page.description, images: ["/opengraph-image"] },
  };
}

function jsonLd(value: unknown) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(value).replace(/</g, "\\u003c") }} />;
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = guidePages[slug as keyof typeof guidePages];
  if (!page) notFound();
  const sources = "sources" in page ? page.sources : undefined;
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page.title,
    description: page.description,
    mainEntityOfPage: `${SITE_URL}/guides/${slug}`,
    author: { "@type": "Organization", name: "Ready for Real", url: `${SITE_URL}/` },
    publisher: { "@type": "Organization", name: "Ready for Real", url: `${SITE_URL}/` },
  };
  return <main className="wrap editorial" style={{ paddingTop: "3rem", maxWidth: 900 }}>
    {jsonLd(article)}
    <p className="mono">READY FOR REAL · FIELD GUIDE</p>
    <article><h1>{page.title}</h1><p>{page.intro}</p>{page.sections.map(([heading, body]) => <section key={heading} style={{ marginTop: "2.5rem" }}><h2>{heading}</h2><p>{body}</p></section>)}</article>
    {sources && <section><h2>Authoritative documentation</h2><ul>{sources.map((source) => <li key={source.url}><a href={source.url} rel="noreferrer">{source.label} ↗</a></li>)}</ul></section>}
    <p style={{ marginTop: "3rem" }}><Link href="/">Scan your app for free →</Link></p><p><Link href="/checklists">Use the launch checklist</Link> · <Link href="/methodology">How the scan works</Link></p>
  </main>;
}
