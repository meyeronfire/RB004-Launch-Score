import type { Metadata } from "next";
import Link from "next/link";
import { InteractiveChecklist } from "@/components/interactive-checklist";
import { groups } from "@/lib/content/interactive-checklist-groups";
import { RelatedLaunchLinks } from "@/components/related-launch-links";

export const metadata: Metadata = { title: "AI App Launch Checklist Library | Ready for Real", description: "A practical pre-launch checklist for AI-built apps, covering security, SEO, performance, user experience, and deployment.", alternates: { canonical: "/checklists" }, openGraph: { title: "AI App Launch Checklist Library | Ready for Real", description: "A practical pre-launch checklist for AI-built apps.", url: "/checklists", type: "article", images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Ready for Real launch readiness check" }] }, twitter: { card: "summary_large_image", title: "AI App Launch Checklist Library | Ready for Real", images: ["/opengraph-image"] } };
export default function ChecklistPage() {
  const steps = groups.flatMap(([name, ...checks]) => checks.map((text) => ({ "@type": "HowToStep", name, text })));
  const howTo = { "@context": "https://schema.org", "@type": "HowTo", name: "AI app launch checklist", description: "Owner checks for security, SEO, reliability, user experience, and deployment before inviting real users.", step: steps };
  return <main className="wrap editorial" style={{ paddingTop: "3rem" }}><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo).replace(/</g, "\\u003c") }} /><p className="mono">FREE RESOURCE · NO ACCOUNT</p><h1>AI app launch checklist</h1><p>Work through these owner checks before inviting real users. Browser based scans can help with visible signals, but cannot confirm private code, database rules, or operational readiness.</p><InteractiveChecklist groups={groups} /><p><Link href="/">Run a free public page scan →</Link></p><RelatedLaunchLinks /></main>;
}
