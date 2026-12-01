import { readScanAttribution } from "./analytics-client";
import { toolBySlug } from "./tools/registry";
import { PRICE_FIX_PROMPT_USD, RELEASE_CODE, SITE_URL } from "../config/release";

/** Optional telemetry runs after payment commit and never changes the purchase outcome. */
export async function trackPurchased(metadata?: Record<string, string | undefined>) {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  if (!domain) return;
  const attribution = readScanAttribution({ path: metadata?.sourcePath, source: metadata?.utmSource, medium: metadata?.utmMedium, campaign: metadata?.utmCampaign });
  const tool = attribution?.source === "free_tools" && attribution.path.startsWith("/tools/") ? toolBySlug(attribution.path.slice(7)) : undefined;
  try {
    await fetch("https://plausible.io/api/event", {
      method: "POST",
      headers: { "content-type": "application/json", "user-agent": `${RELEASE_CODE}-Launch-Score-Server/1.0` },
      body: JSON.stringify({ name: "purchased", domain, url: `${SITE_URL}${attribution?.path ?? "/"}`, props: { price_usd: PRICE_FIX_PROMPT_USD, ...(tool ? { tool_slug: tool.slug, category: tool.category, tier: tool.mode } : {}), ...(attribution?.source ? { utm_source: attribution.source } : {}), ...(attribution?.medium ? { utm_medium: attribution.medium } : {}), ...(attribution?.campaign ? { utm_campaign: attribution.campaign } : {}) } }),
      signal: AbortSignal.timeout(2000),
    });
  } catch { /* Analytics must not make Stripe retry a successfully committed purchase. */ }
}
