import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { builderPages } from "@/lib/content/organic-content";
import { builderLaunchNotes } from "@/lib/content/builder-launch-notes";
import { TrackedScanLink } from "@/components/tracked-scan-link";
import { RelatedLaunchLinks } from "@/components/related-launch-links";
import { seoDescription } from "@/lib/seo/description";

export function generateStaticParams() { return Object.keys(builderPages).map((builder) => ({ builder })); }

export async function generateMetadata({ params }: { params: Promise<{ builder: string }> }): Promise<Metadata> {
  const { builder } = await params;
  const item = builderPages[builder as keyof typeof builderPages];
  if (!item) notFound();
  const title = `${item.name} Launch Checklist for Real Users | Ready for Real`;
  const description = seoDescription(`A practical ${item.name} app launch workflow covering production access, security, deployment, and page readiness.`, "Use this free guide before your next public release.");
  return {
    title,
    description,
    alternates: { canonical: `/for/${builder}` },
    openGraph: { title, description, url: `/for/${builder}`, type: "article", images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Ready for Real launch readiness check" }] },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
  };
}

function jsonLd(value: unknown) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(value).replace(/</g, "\\u003c") }} />;
}

export default async function BuilderPage({ params }: { params: Promise<{ builder: string }> }) {
  const { builder } = await params;
  const item = builderPages[builder as keyof typeof builderPages];
  const notes = builderLaunchNotes[builder as keyof typeof builderLaunchNotes];
  if (!item || !notes) notFound();

  const steps = item.workflow.map((text, index) => ({ "@type": "HowToStep", position: index + 1, text }));
  const howTo = { "@context": "https://schema.org", "@type": "HowTo", name: `${item.name} app launch checklist`, description: item.emphasis, step: steps };
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: notes.question, acceptedAnswer: { "@type": "Answer", text: notes.answer } }] };

  return <main className="wrap editorial" style={{ paddingTop: "3rem", maxWidth: 900 }}>
    {jsonLd(howTo)}{jsonLd(faq)}
    <p className="mono">BUILDER WORKFLOW · INDEPENDENT GUIDE</p>
    <h1>{item.name} launch checklist</h1>
    <p>{item.emphasis}</p>
    <p>This is an independent launch guide, not an official integration or endorsement. Platform capabilities and settings change; check the current provider documentation for exact controls.</p>
    <section><h2>Launch issue to watch</h2><p>{notes.issue}</p><h2>What to check</h2><p>{notes.check}</p></section>
    <h2>Before you publish</h2>
    <ol>{item.workflow.map((step) => <li key={step} style={{ margin: "1rem 0" }}>{step}</li>)}</ol>
    <section><h2>{notes.question}</h2><p>{notes.answer}</p><p><a href={notes.source.url} rel="noreferrer">{notes.source.label} ↗</a></p></section>
    <h2>Check the public experience</h2>
    <p>After your deployment is public, scan its URL for page-level evidence such as metadata, mobile rendering, visible links, and response behavior. The scan cannot validate private backend code or certify security.</p>
    <p><TrackedScanLink source={`/for/${builder}`} /></p>
    <p><Link href="/checklists">Open the full launch checklist</Link> · <Link href="/methodology">Read scan methodology</Link></p>
    <RelatedLaunchLinks matchingBuilder={builder} />
  </main>;
}
