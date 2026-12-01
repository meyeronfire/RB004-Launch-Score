import { safeFetch } from "../ssrf";
import type { Row } from "./evidence";

export type SpeedStrategy = "mobile" | "desktop";
const metrics = [
  ["Largest Contentful Paint", "largest-contentful-paint", "ms"],
  ["Cumulative Layout Shift", "cumulative-layout-shift", ""],
  ["Total Blocking Time", "total-blocking-time", "ms"],
  ["First Contentful Paint", "first-contentful-paint", "ms"],
  ["Speed Index", "speed-index", "ms"],
] as const;

export function speedRows(data: unknown, strategy: SpeedStrategy): Row[] {
  const payload = data as {
    lighthouseResult?: {
      fetchTime?: string;
      categories?: { performance?: { score?: number } };
      audits?: Record<string, { numericValue?: number; title?: string; details?: { type?: string; overallSavingsMs?: number } }>;
    };
    loadingExperience?: { metrics?: Record<string, { percentile?: number }> };
  } | null;
  const report = payload?.lighthouseResult;
  const score = report?.categories?.performance?.score;
  const rows: Row[] = [
    { label: "Source", value: `Google PageSpeed Insights · Lighthouse ${strategy} lab run` },
    { label: "Lighthouse measurement time", value: typeof report?.fetchTime === "string" ? report.fetchTime : "Unavailable" },
    { label: "Lab performance score", value: typeof score === "number" && Number.isFinite(score) && score >= 0 && score <= 1 ? `${Math.round(score * 100)}/100` : "Unavailable" },
  ];
  for (const [label, key, unit] of metrics) {
    const value = report?.audits?.[key]?.numericValue;
    rows.push({ label: `Lab · ${label}`, value: typeof value === "number" && Number.isFinite(value) ? (unit ? `${Math.round(value)} ${unit}` : value.toFixed(3)) : "Unavailable" });
  }
  const opportunities = Object.values(report?.audits ?? {}).filter(a => a.title && a.details?.type === "opportunity" && Number(a.details.overallSavingsMs) > 0)
    .sort((a, b) => Number(b.details?.overallSavingsMs) - Number(a.details?.overallSavingsMs)).slice(0, 5);
  for (const audit of opportunities) rows.push({ label: "Lab opportunity", value: `${audit.title} · estimated ${Math.round(Number(audit.details?.overallSavingsMs))} ms` });
  const field = payload?.loadingExperience?.metrics;
  const fieldMetrics = [
    ["Largest Contentful Paint", "LARGEST_CONTENTFUL_PAINT_MS", "ms"],
    ["Interaction to Next Paint", "INTERACTION_TO_NEXT_PAINT", "ms"],
    ["Cumulative Layout Shift", "CUMULATIVE_LAYOUT_SHIFT_SCORE", ""],
  ] as const;
  if (!field || !fieldMetrics.some(([, key]) => typeof field[key]?.percentile === "number")) {
    rows.push({ label: "URL-level field Core Web Vitals", value: "Unavailable from the provider" });
  } else {
    for (const [label, key, unit] of fieldMetrics) {
      const value = field[key]?.percentile;
      rows.push({ label: `Field p75 · ${label}`, value: typeof value === "number" ? (unit ? `${value} ${unit}` : (value / 100).toFixed(2)) : "Unavailable" });
    }
  }
  return rows;
}

export async function inspectSpeed(target: URL, strategy: SpeedStrategy) {
  const apiKey = process.env.PAGESPEED_API_KEY;
  if (!apiKey) throw new Error("PageSpeed Insights is not configured.");
  const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  endpoint.search = new URLSearchParams({ url: target.href, strategy, category: "performance", key: apiKey }).toString();
  const response = await safeFetch(endpoint.href, { maxRedirects: 0, maxBytes: 1_500_000, timeoutMs: 35_000 });
  if (response.status !== 200) throw new Error("The lab provider did not return a result.");
  return speedRows(JSON.parse(response.body.toString("utf8")), strategy);
}
