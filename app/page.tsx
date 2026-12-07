import Link from "next/link";
import Image from "next/image";
import { PRODUCT_NAME, PRICE_FIX_PROMPT_USD } from "@/config/release";
import { SiteFooter } from "@/components/site-footer";
import { ScanForm } from "@/components/scan-form";
import { exampleReport } from "@/lib/example";
import { HeroReportPreview } from "@/components/hero-report-preview";
import { PricingActions } from "@/components/landing-actions";
import { GlassCard } from "@/components/glass-card";

import { ChromeRibbon } from "@/components/chrome-ribbon";
import { ScrollReveal } from "@/components/scroll-reveal";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ready for Real — Launch Readiness Check for AI-Built Apps",
  description: "Run a free launch readiness check for your AI-built app. Review clarity, conversion, accessibility, and security signals before real users arrive.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Ready for Real — Launch Readiness Check for AI-Built Apps",
    description: "Run a free, evidence-based launch readiness check for your AI-built app or website.",
    url: "/",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Ready for Real launch readiness check" }],
  },
  twitter: { card: "summary_large_image", images: ["/opengraph-image"] },
};

const checks = [
  ["Clarity", "Offer, audience, headline, and the first action", "Can a new visitor tell what the product does and why it matters?"],
  ["Conversion", "Calls to action, forms, and mobile interactions", "Are the next steps clear, reachable, and usable?"],
  ["Design & Brand", "Visual hierarchy, spacing, typography, and contrast", "Does the page feel coherent and readable across screen sizes?"],
  ["Trust", "Proof, pricing, FAQs, and contact paths", "Can visitors find the details they need before they commit?"],
  ["Technical", "Performance, page response, links, and mobile fit", "What do the browser capture and available Lighthouse measurements show?"],
  ["Security", "HTTPS, response headers, exposed files, and public bundles", "Which visible baseline protections could be confirmed?"],
  ["SEO / AEO", "Indexing, metadata, canonical URL, sitemap, and structured data", "Can search and answer engines discover and interpret the page?"],
];

const reportDetails = [
  { title: "Search & answer readiness", text: "See recorded title and description signals, canonical alignment, robots directives, sitemap checks, structured data, and answer-ready content." },
  { title: "Linked pages sampled", text: "The scan checks up to four prioritized same-site links for basic page signals. It is a useful sample, not a full site crawl." },
  { title: "Performance evidence", text: "Review browser capture timings and, when available, separate mobile and desktop Lighthouse results with their limits clearly labeled." },
  { title: "AI crawler access", text: "See robots.txt policies and selected crawler reachability signals where the scan can verify them. Training preferences stay separate from access." },
];

const homeFaqs = [
  { question: "Why not just ask ChatGPT?", answer: `${PRODUCT_NAME} renders the live page, measures what it can, and checks the experience on desktop and mobile. The paid launch plan turns scan evidence into ordered fixes and a complete agent prompt.` },
  { question: "What does the score mean?", answer: "It combines clarity, conversion, design, trust, technical, security, and SEO/AEO signals. Every score is based on findings we could verify; unavailable checks stay unknown." },
  { question: "Do I need an account?", answer: "You get one free scan without an account. An email link can unlock up to two more free scans. The personalized launch plan and full agent brief are a separate one-time purchase for the URL you scanned." },
  { question: "Can every page be checked?", answer: "The page must be publicly accessible. Private, sign-in protected, or blocked pages cannot be scanned." },
  { question: `What do I get for $${PRICE_FIX_PROMPT_USD}?`, answer: "A personalized launch checklist, manual owner checks, the complete report with recommended fixes, page-copy options, and a full prompt for your coding agent. One payment also includes two fresh re-scans of that URL within seven days." },
  { question: "Can I re-scan after fixing?", answer: "Yes. Your purchase includes two fresh checks of the same URL within seven days, so you can review your score and findings after applying fixes." },
];

export default async function Home({ searchParams }: PageProps<"/">) {
  const query = await searchParams;
  const rescanUrl = typeof query.url === "string" ? query.url : "";
  const exampleUpdated = exampleReport.scoringVersion === 3 && Object.keys(exampleReport.categoryScores ?? {}).length === 7;
  return <main className="landing-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: homeFaqs.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) }).replace(/</g, "\\u003c") }} />
    <ScrollReveal selectors=".editorial, .check-list li, .price-item, .faq-item, .example-block-link" />
    <div className="landing-stage">
      <ChromeRibbon className="chrome-ribbon--stage" />
      <header className="wrap masthead">
        <Link className="brand" href="https://regularbasis.studio"><Image className="brand-icon" src="/r4r-logo.jpg" alt="" width={40} height={40} priority /><span className="brand-name">Ready for Real<span className="brand-dot">.</span></span><span className="brand-sub">Launch Readiness</span></Link>
        <nav aria-label="Site navigation"><Link href="/tools" className="tool-nav-link">Free tools</Link></nav>
      </header>
      <section className="wrap hero" aria-labelledby="hero-title">
        <div className="hero-content">
          <h1 id="hero-title">Is Your AI-Built App Ready for <em>Real Users?</em></h1>
          <p className="hero-sub">Ready for Real checks public pages for founders preparing AI-built apps and websites for real users. The free scan reviews evidence visible from a URL, including clarity, mobile behavior, security signals, and search metadata. Start by entering your public URL; private code and backend configuration still need an owner review.</p>
          <ScanForm initialUrl={rescanUrl} />
          <p className="microcopy">FREE · ABOUT 60 SECONDS · NO SIGNUP</p>
        </div>
        <HeroReportPreview />
      </section>
    </div>
    <section className="wrap editorial" aria-labelledby="checks-title">
      <div className="section-head"><h2 id="checks-title">Seven views of your launch page.</h2><p>One report connects the first impression to the details behind it, with each finding tied to recorded evidence.</p></div>
      <ol className="check-list">{checks.map(([title, signal, copy], i) => <li key={title} data-check={i}><span className="check-num" aria-hidden="true">0{i + 1}</span><div className="check-copy"><h3>{title}</h3><p className="check-signal">{signal}</p></div><p>{copy}</p></li>)}</ol>
    </section>
    <section className="wrap editorial report-depth" aria-labelledby="depth-title">
      <div className="section-head"><h2 id="depth-title">More than a score.</h2><p>Open the report to see where the result came from: page evidence, technical signals, and what still needs a human check.</p></div>
      <div className="report-depth-grid">{reportDetails.map(({ title, text }) => <GlassCard as="article" key={title} className="report-depth-card" shellClassName="report-depth-shell"><h3>{title}</h3><p>{text}</p></GlassCard>)}</div>
      <p className="report-depth-note mono">CHECKS VARY BY PAGE · UNKNOWN RESULTS STAY UNKNOWN · NO FULL-SITE CRAWL CLAIM</p>
    </section>
    <section className="wrap editorial launch-journey" aria-labelledby="journey-title">
      <div className="section-head"><h2 id="journey-title">From scan to launch.</h2><p>Use Ready for Real to find what matters, make a practical plan, then hand your coding agent a prompt built around the evidence.</p></div>
      <div className="launch-journey-grid">
        <article><span className="mono">SCAN</span><h3>See what the page shows today.</h3><p>Start with a free report and every finding the scan recorded.</p></article>
        <article><span className="mono">PLAN</span><h3>Choose what to do next.</h3><p>Get the findings prioritized, plus owner checks the public scan cannot verify.</p></article>
        <article><span className="mono">BUILD</span><h3>Give your agent the full brief.</h3><p>Copy a tool-specific prompt with evidence, acceptance criteria, and regression guidance.</p></article>
      </div>
    </section>
    <section className="wrap editorial" aria-labelledby="example-title">
      <div className="section-head"><h2 id="example-title">See What Comes Back.</h2><p>A real format preview, clearly marked as an example.</p></div>
        <GlassCard as={Link} className="example example-block-link" href="/r/example" aria-label="Read the full example report from regularbasis.studio, scanned 31 October 2026" shellClassName="example-glass-shell">
        <div className="example-score" aria-label={`Example score ${exampleReport.score} of 100`}>{exampleReport.score}<span>/100</span></div>
        <div className="example-copy"><span className="example-label">EXAMPLE REPORT · REGULARBASIS.STUDIO · 31 OCT 2026</span><h3>A real scan of the Regular Basis studio site.</h3><p>{exampleUpdated ? "See how the seven-category review connects visible evidence to practical fixes." : "This saved example predates the SEO/AEO category. New scans include it and show each check's recorded status."}</p><span className="example-link">Read the example report <span aria-hidden="true">→</span></span></div>
        </GlassCard>
    </section>
    <section className="wrap editorial" aria-labelledby="pricing-title">
      <div className="section-head"><h2 id="pricing-title">Start Free. Go Deeper When It Helps.</h2><p>Your score and findings are free. Unlock a personalized launch plan and complete coding-agent brief with one payment per URL.</p></div>
      <div className="pricing">
        <GlassCard as="article" className="price-item" shellClassName="pricing-glass-shell"><h3>Free Report</h3><p className="price">$0 · FIRST SCAN, NO SIGNUP</p><p>Get your overall score, seven category scores, and all recorded findings, with the three highest-priority items highlighted.</p><ul><li>Desktop and mobile review</li><li>Shareable score card</li><li>Evidence-backed findings</li></ul><PricingActions kind="free" /></GlassCard>
        <GlassCard as="article" className="price-item" accent shellClassName="pricing-glass-shell pricing-glass-shell--accent"><h3>Launch Plan + Agent Brief</h3><p className="price">${PRICE_FIX_PROMPT_USD} · ONE-TIME</p><p className="price-once mono">Pay once per URL. No subscription.</p><p>Turn the scan into ordered next steps, an owner checklist, and a complete coding-agent prompt grounded in your findings.</p><ul><li>Every finding, evidence, and recommended fix</li><li>Prioritized launch checklist with local progress</li><li>Owner checks for code, data, spend, and rollback</li><li>Page-copy drafts and prompts for Cursor, Claude Code, Lovable, Bolt, v0, and Codex</li><li>Two fresh re-scans of that URL within seven days</li></ul><PricingActions kind="paid" /></GlassCard>
      </div>
    </section>
    <section className="wrap editorial" aria-labelledby="faq-title">
      <div className="faq-layout">
        <div className="faq-intro"><h2 id="faq-title">A Few Useful Answers.</h2><p>Clear expectations make better reviews.</p></div>
        <div className="faq-list">
          <details className="faq-item" open><summary>Why not just ask ChatGPT?</summary><p>{PRODUCT_NAME} renders the live page, measures what it can, and checks the experience on desktop and mobile. The paid launch plan turns scan evidence into ordered fixes and a complete agent prompt.</p></details>
          <details className="faq-item"><summary>What does the score mean?</summary><p>It combines clarity, conversion, design, trust, technical, security, and SEO/AEO signals. Every score is based on findings we could verify; unavailable checks stay unknown.</p></details>
          <details className="faq-item"><summary>Do I need an account?</summary><p>You get one free scan without an account. An email link can unlock up to two more free scans. The personalized launch plan and full agent brief are a separate one-time purchase for the URL you scanned.</p></details>
          <details className="faq-item"><summary>Can every page be checked?</summary><p>The page must be publicly accessible. Private, sign-in protected, or blocked pages cannot be scanned.</p></details>
          <details className="faq-item"><summary>What do I get for ${PRICE_FIX_PROMPT_USD}?</summary><p>A personalized launch checklist, manual owner checks, the complete report with recommended fixes, page-copy options, and a full prompt for your coding agent. One payment also includes two fresh re-scans of that URL within seven days.</p></details>
          <details className="faq-item"><summary>Can I re-scan after fixing?</summary><p>Yes. Your purchase includes two fresh checks of the same URL within seven days, so you can review your score and findings after applying fixes.</p></details>
        </div>
      </div>
    </section>
    <section className="wrap editorial" aria-labelledby="resources-title"><div className="section-head"><h2 id="resources-title">Prepare before you launch.</h2><p>Use the checklist for owner tasks and learn what a public scan can verify.</p></div><div className="launch-journey-grid"><article><span className="mono">FREE RESOURCE</span><h3>Launch checklists</h3><p>Practical steps for security, SEO, SaaS operations, and AI-built apps.</p><Link href="/checklists">Open checklist →</Link></article><article><span className="mono">METHODOLOGY</span><h3>Understand your scan</h3><p>See how findings are collected and where public scan limits apply.</p><Link href="/methodology">Read methodology →</Link></article><article><span className="mono">FIELD GUIDES</span><h3>Build for real users</h3><p>Independent advice for popular AI app builders and launch workflows.</p><Link href="/guides">Browse guides →</Link></article></div></section>
    <SiteFooter navLabel="Regular Basis releases"><a href="https://www.getklare.com/">RB001</a><a href="https://epkay.com/">RB002</a><a href="https://urtype.app/">RB003</a><Link href="/terms">TERMS</Link><Link href="/privacy">PRIVACY</Link><Link href="/refund">REFUNDS</Link><Link href="/tools">TOOLS</Link><a href="https://regularbasis.studio">REGULAR BASIS</a></SiteFooter>
  </main>;
}
