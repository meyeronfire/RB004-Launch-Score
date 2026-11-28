import "@fontsource-variable/inter";
import "@fontsource-variable/geist-mono";
import "./globals.css";
import type { Metadata } from "next";
import { PRODUCT_NAME, SITE_URL } from "@/config/release";
import { PlausibleScript } from "@/components/plausible";
import { ClarityScript } from "@/components/clarity";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: PRODUCT_NAME,
  url: SITE_URL,
  description: "Launch readiness reviews for publicly accessible AI-built apps and websites.",
  brand: { "@type": "Brand", name: "Regular Basis" },
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${PRODUCT_NAME} — Launch Readiness Check for AI-Built Apps`,
  description: "Run a free launch readiness check for your AI-built app. Get an evidence-based review of your landing page, conversion, accessibility, security, and technical setup.",
  robots: { index: true, follow: true },
  openGraph: {
    title: `${PRODUCT_NAME} — Launch Readiness Check for AI-Built Apps`,
    description: "A free, evidence-based launch readiness check for AI-built apps.",
    siteName: PRODUCT_NAME,
    type: "website",
    url: SITE_URL,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Ready for Real launch readiness check" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PRODUCT_NAME} — Launch Readiness Check for AI-Built Apps`,
    description: "A free, evidence-based launch readiness check for AI-built apps.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c") }} /><PlausibleScript /><ClarityScript /></body></html>;
}
