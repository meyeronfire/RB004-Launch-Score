import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Launch Security Scanner Comparison | Ready for Real",
  description: "Compare the scope of launch-readiness checks and security scanners. Ready for Real reviews observable signals and does not perform a penetration test.",
  alternates: { canonical: "/compare/launch-security-scanners" },
  openGraph: { title: "Launch Security Scanner Comparison | Ready for Real", description: "Compare public launch-readiness review scope and limits.", url: "/compare/launch-security-scanners", type: "article", images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Ready for Real launch readiness check" }] },
  twitter: { card: "summary_large_image", title: "Launch Security Scanner Comparison | Ready for Real", description: "Compare public launch-readiness review scope and limits.", images: ["/opengraph-image"] },
};

const comparisonFaqs = [
  { question: "Can Ready for Real inspect private code?", answer: "No. It checks publicly observable page and technical signals and cannot inspect private source code or backend configuration." },
  { question: "Is the scan a penetration test?", answer: "No. It is not a penetration test, security certification, or guarantee that an app is safe for production." },
  { question: "What happens when a check is unavailable?", answer: "Unavailable checks stay unknown instead of being treated as proof that the control passed." },
];

export default function LaunchSecurityScannersPage() {
  const faqSchema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: comparisonFaqs.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) };
  return <main className="wrap editorial" style={{ paddingTop: "3rem", maxWidth: 960 }}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }} />
    <p className="mono">COMPARISON · SCOPE FIRST</p>
    <h1>Launch security scanners: compare the scope.</h1>
    <p>These products do not all answer the same question. Ready for Real reviews observable signals from a public URL and helps organize launch tasks. It does not inspect private repositories, prove backend access policies, or perform a penetration test.</p>
    <div style={{ overflowX: "auto" }}><table><thead><tr><th>Product</th><th>Scope we can state</th><th>What still needs verification</th></tr></thead><tbody>
      <tr><th>Ready for Real</th><td>Public page and technical signals, evidence-backed findings, and owner-oriented launch guidance.</td><td>Private code, database authorization, complete app-state testing, and penetration testing are outside a URL scan.</td></tr>
      <tr><th>GoForLaunch</th><td>TODO(matthias): add only after verifying the current product, scan coverage, and access requirements from its primary source.</td><td>Pricing, repository access, scan methods, and report details.</td></tr>
      <tr><th>Sentris</th><td>TODO(matthias): verify the exact product identity and current security-scanning scope before comparing.</td><td>Product identity, access requirements, methodology, and report limits.</td></tr>
      <tr><th>Vouch</th><td>TODO(matthias): verify which Vouch product is intended and document its current scope from a primary source.</td><td>Product identity, scan methods, pricing, and limits.</td></tr>
    </tbody></table></div>
    <section><h2>Choose by the question you need answered.</h2><p>If you need a review of public launch signals and a prioritized owner checklist, Ready for Real can help. For private code, database rules, or deeper security testing, use direct owner checks and an authorized specialist review.</p></section>
    <section><h2>Frequently asked questions</h2>{comparisonFaqs.map(({ question, answer }) => <details key={question} style={{ margin: "1rem 0" }}><summary>{question}</summary><p>{answer}</p></details>)}</section>
    <p><Link href="/">Run a free public launch scan →</Link> · <Link href="/methodology">Read the scan methodology</Link> · <Link href="/checklists">Open the launch checklist</Link></p>
    <SiteFooter navLabel="Regular Basis releases"><a href="https://www.getklare.com/">RB001</a><a href="https://epkay.com/">RB002</a><a href="https://urtype.app/">RB003</a><a href="https://regularbasis.studio">REGULAR BASIS</a></SiteFooter>
  </main>;
}
