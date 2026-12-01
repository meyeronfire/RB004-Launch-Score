"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toolBySlug } from "@/lib/tools/registry";
import { readScanAttribution, toolAnalyticsAllowed, track } from "@/lib/analytics-client";

export function ScanForm({ initialUrl = "", submitLabel = "Get my score" }: { initialUrl?: string; submitLabel?: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [needsEmail, setNeedsEmail] = useState(false);
  const [waitlistMode, setWaitlistMode] = useState(false);
  const [notice, setNotice] = useState("");
  const [emailLinkSent, setEmailLinkSent] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [paidRescan, setPaidRescan] = useState(false);
  const [paidRescansRemaining, setPaidRescansRemaining] = useState<number | null>(0);
  const [ownerAccess, setOwnerAccess] = useState(false);
  const [scanAvailable, setScanAvailable] = useState<boolean | null>(null);
  const [targetUrl, setTargetUrl] = useState(initialUrl);
  const router = useRouter();
  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      const query = targetUrl ? `?url=${encodeURIComponent(targetUrl)}` : "";
      fetch(`/api/free-access${query}`, { cache: "no-store", signal: controller.signal }).then(async (response) => response.ok ? response.json() as Promise<{ remaining?: number | null; requiresEmail?: boolean; budgetPaused?: boolean; paidRescanAvailable?: boolean; paidRescansRemaining?: number | null; hostAccess?: boolean; scanAvailable?: boolean }> : undefined).then((result) => {
        if (!result) return;
        if (typeof result.scanAvailable === "boolean") setScanAvailable(result.scanAvailable);
        const hostTarget = Boolean(result.hostAccess);
        const hostEnabled = hostTarget && !Boolean(result.budgetPaused);
        const paid = Boolean(result.paidRescanAvailable);
        setOwnerAccess(hostEnabled);
        setPaidRescan(paid);
        setPaidRescansRemaining(result.paidRescansRemaining === undefined ? 0 : result.paidRescansRemaining);
        if (hostTarget) {
          setRemaining(result.remaining ?? null);
          setNeedsEmail(false);
          setWaitlistMode(!paid && Boolean(result.budgetPaused));
        } else {
          if (result.remaining !== undefined) setRemaining(result.remaining);
          setNeedsEmail(Boolean(result.requiresEmail));
          setWaitlistMode(!paid && Boolean(result.budgetPaused));
        }
      }).catch(() => undefined);
    }, 200);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [targetUrl]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true); setError("");
    const data = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const mode = submitter instanceof HTMLButtonElement ? submitter.value : "scan";
    const url = String(data.get("url") ?? "").trim();
    try {
      if (mode === "email" || (!url && (needsEmail || waitlistMode))) {
        if (!email.trim()) throw new Error("Enter your email address first.");
        const response = await fetch("/api/free-access", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, purpose: waitlistMode ? "waitlist" : "magic", website: data.get("website") }) });
        const result = await response.json(); if (!response.ok) throw new Error(result.error ?? "That email could not be saved.");
        setEmailLinkSent(!waitlistMode);
        setNotice(waitlistMode ? "You’re on the waitlist. We’ll email when free scans return." : "Sign-in link sent. Open the email to unlock two more scans. The link expires in one hour."); setPending(false); return;
      }
      if (scanAvailable === false) throw new Error("Scanning is temporarily unavailable. Please try again shortly.");
      const response = await fetch("/api/scans", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url, website: data.get("website") }) });
      const result = await response.json();
      if (!response.ok) {
        if (result.code === "email_required") setNeedsEmail(true);
        if (result.code === "free_paused") setWaitlistMode(true);
        throw new Error(result.error ?? "This page could not be scanned.");
      }
      if (typeof result.remaining === "number") setRemaining(result.remaining);
      track("scan_started");
      try {
        sessionStorage.setItem(`rb004-pending-scan:${result.id}`, "1");
        const params = new URLSearchParams(window.location.search);
        const path = window.location.pathname;
        const tool = toolBySlug(path.startsWith("/tools/") ? path.slice(7) : params.get("tool") ?? "");
        if (tool) track("full_scan_started_from_tool", { tool_slug: tool.slug, category: tool.category, tier: tool.mode });
        const attribution = tool
          ? (toolAnalyticsAllowed() ? readScanAttribution({ path: `/tools/${tool.slug}` }) : undefined)
          : readScanAttribution({ path, source: params.get("utm_source"), medium: params.get("utm_medium"), campaign: params.get("utm_campaign") });
        const key = `rb004-attribution:${result.id}`;
        if (attribution) sessionStorage.setItem(key, JSON.stringify(attribution));
        else sessionStorage.removeItem(key);
      } catch { /* Analytics are optional. */ }
      router.push(`/r/${encodeURIComponent(result.id)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "This page could not be scanned. Please try again.");
      setPending(false);
    }
  }
  return <>
    <form className={`scan-form${needsEmail ? " scan-form--access" : ""}${waitlistMode ? " scan-form--waitlist" : ""}`} onSubmit={submit}>
    <label className="sr-only" htmlFor="scan-url">Page URL</label>
    <input id="scan-url" name="url" type="text" inputMode="url" autoComplete="url" placeholder="Paste your page URL" value={targetUrl} onChange={(event) => setTargetUrl(event.currentTarget.value)} required={!(needsEmail || waitlistMode)} aria-describedby="scan-error" />
    {!(needsEmail || waitlistMode) && <input className="scan-honeypot" name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />}
    <button type="submit" name="mode" value="scan" disabled={pending || scanAvailable === false}>{pending ? "Starting…" : waitlistMode ? "Join waitlist" : scanAvailable === false ? "Scan temporarily unavailable" : submitLabel}</button>
    {(needsEmail && !waitlistMode) && <>
      <label className="sr-only" htmlFor="scan-email">Email address</label>
      <input id="scan-email" className="free-email-input" name="email" type="email" autoComplete="email" placeholder="Your email" value={email} onChange={(event) => { setEmail(event.target.value); setNotice(""); setError(""); setEmailLinkSent(false); }} />
      <button type="submit" name="mode" value="email" className="free-email-button" disabled={pending || emailLinkSent}>{emailLinkSent ? "Email sent" : "Email me a link"}</button>
      <input className="scan-honeypot" name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
    </>}
    <span id="scan-error" className="sr-only" role="alert">{error}</span>
    {error && <span className="form-error" role="alert">{error}</span>}
    </form>
    {scanAvailable === false && <p className="microcopy form-error" role="status">Scanning is temporarily unavailable. Please try again shortly.</p>}
    {(ownerAccess && !paidRescan) && <p className="microcopy free-scan-remaining">Free scanning enabled for this site</p>}
    {paidRescan && <p className="microcopy free-scan-remaining">{paidRescansRemaining === null ? "Unlimited re-scans included for this purchase" : `${paidRescansRemaining} included re-scan${paidRescansRemaining === 1 ? "" : "s"} remaining`}</p>}
    {(remaining !== null && !needsEmail && !waitlistMode && !paidRescan && !ownerAccess) && <p className="microcopy free-scan-remaining">{remaining} free scan{remaining === 1 ? "" : "s"} left</p>}
    {(needsEmail || waitlistMode) && <p className="microcopy free-access-copy">{waitlistMode ? "Free scans are paused for today, back tomorrow." : emailLinkSent ? "Open the sign-in link we sent to your inbox to unlock two more free scans." : email.trim() ? "Click “Email me a link” to verify this address and unlock two more free scans." : "Add your email to unlock two more free scans. One free scan is available without an account."}</p>}
    {notice && <p className="microcopy free-access-notice" role="status">{notice}</p>}
  </>;
}
