import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { launchPages } from "@/app/launch-pages";
import { TrackedScanLink } from "@/components/tracked-scan-link";
import { RelatedLaunchLinks } from "@/components/related-launch-links";
import { launchPageDetails, launchPageFaqs } from "@/app/launch-page-details";
export function generateStaticParams() { return Object.keys(launchPages).map((landing) => ({ landing })); }

export async function generateMetadata({ params }: { params: Promise<{ landing: string }> }): Promise<Metadata> {
  const { landing } = await params;
  const page = launchPages[landing as keyof typeof launchPages];
  if (!page) notFound();
  const title = `${page.title} | Ready for Real`;
  return {
    title,
    description: page.desc,
    alternates: { canonical: `/${landing}` },
    openGraph: { title, description: page.desc, url: `/${landing}`, type: "article", images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Ready for Real launch readiness check" }] },
    twitter: { card: "summary_large_image", title, description: page.desc, images: ["/opengraph-image"] },
  };
}

function jsonLd(value: unknown) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(value).replace(/</g, "\\u003c") }} />;
}

export default async function LaunchPage({ params }: { params: Promise<{ landing: string }> }) {
  const { landing } = await params;
  const page = launchPages[landing as keyof typeof launchPages];
  if (!page) notFound();
  const extendedSections = launchPageDetails[landing as keyof typeof launchPageDetails];
  const extendedPageFaqs = launchPageFaqs;
  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: page.title,
    description: page.desc,
    step: page.steps.map((text, index) => ({ "@type": "HowToStep", position: index + 1, text })),
  };
  const faqSchema = extendedPageFaqs ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: extendedPageFaqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  } : null;
  return <main className="wrap editorial" style={{ paddingTop: "3rem", maxWidth: 900 }}>
    {jsonLd(howTo)}
    {faqSchema && jsonLd(faqSchema)}
    <p className="mono">PRACTICAL LAUNCH GUIDE</p>
    <article><h1>{page.title}</h1><p>{page.intro}</p><h2>Work through these checks</h2><ol>{page.steps.map((step) => <li key={step} style={{ margin: "1rem 0" }}>{step}</li>)}</ol>
      {extendedSections?.map(([heading, body]) => <section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}
      <h2>Use a public scan for observable signals</h2><p>The Ready for Real scan reviews a public URL across clarity, conversion, design, trust, technical behavior, security, and SEO/AEO. It cannot inspect private source code, validate database rules, or certify production security.</p><p><TrackedScanLink source={`/${landing}`} /></p><p><Link href="/checklists">Open interactive launch checklist</Link> · <Link href="/methodology">Read how the scan works</Link></p>
      {extendedPageFaqs && <section aria-labelledby="launch-faq"><h2 id="launch-faq">Frequently asked questions</h2>{extendedPageFaqs.map(({ question, answer }) => <details key={question} style={{ margin: "1rem 0" }}><summary>{question}</summary><p>{answer}</p></details>)}</section>}
    </article>
    <RelatedLaunchLinks />
  </main>;
}
