import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found | Ready for Real",
  robots: { index: false, follow: true },
  alternates: {},
};

export default function NotFound() {
  return <main className="wrap editorial" style={{ paddingTop: "5rem", maxWidth: 760 }}>
    <p className="mono">404 · PAGE NOT FOUND</p>
    <h1>This page isn’t here.</h1>
    <p>The address may be out of date, or the page may have moved.</p>
    <p><Link href="/">Return to Ready for Real →</Link></p>
  </main>;
}
