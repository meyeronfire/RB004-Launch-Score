import { readBoundedBody } from "@/lib/http";
import { claimScopedCooldown, freeToolBudget, rateLimit } from "@/lib/rate-limit";
import { database } from "@/lib/store";
import { inspectPublicTool, toolUrl, ToolInputError, ToolUnavailable } from "@/lib/tools/http";
import { remoteToolsEnabled, speedEnabled, toolBySlug } from "@/lib/tools/registry";
import type { Row } from "@/lib/tools/evidence";

export const maxDuration = 48;

const ttl = 5 * 60_000;
const cache = new Map<string, { rows: Row[]; scannedAt: string; expiry: number }>();
const inFlight = new Map<string, ReturnType<typeof inspectPublicTool>>();
class ToolsBusy extends Error {}
class ToolsBudgetExceeded extends Error {}
const respond = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

export async function POST(request: Request) {
  if (!remoteToolsEnabled()) return respond({ error: "Public URL checks are currently unavailable." }, 404);
  if (new URL(request.url).origin !== request.headers.get("origin")) return respond({ error: "Open the tool directly to submit a check." }, 403);
  const input = await readBoundedBody(request, 4096);
  if (input.error) return respond({ error: "The request was invalid or too large." }, 400);
  try {
    const { slug, url, agent } = JSON.parse(input.body) ?? {};
    if (typeof slug !== "string" || toolBySlug(slug)?.mode !== "http" || typeof url !== "string") return respond({ error: "Choose an available tool and enter a URL." }, 400);
    const speed = slug === "website-speed-test";
    if (speed && (!speedEnabled() || !process.env.PAGESPEED_API_KEY)) return respond({ error: "The speed test is unavailable." }, 503);
    const target = toolUrl(url);
    if (process.env.NODE_ENV === "production" && !database()) return respond({ error: "Public URL checks are temporarily unavailable." }, 503);
    const limit = await rateLimit(request, "free-tools-v1", 60_000);
    if (!limit.allowed) return respond({ error: limit.misconfigured ? "Public URL checks are temporarily unavailable." : "Too many checks. Try again in a minute." }, limit.misconfigured ? 503 : 429);
    const crawler = speed ? (agent === "desktop" ? "desktop" : "mobile") : slug === "robots-txt-checker" && typeof agent === "string" && /^[A-Za-z-]{1,30}$/.test(agent) ? agent : "Googlebot";
    const key = JSON.stringify([slug, target.href, crawler]);
    const known = cache.get(key);
    if (known && known.expiry > Date.now()) return respond({ rows: known.rows, scannedAt: known.scannedAt, delivery: "cached" });
    const running = inFlight.get(key);
    if (running) {
      const rows = await running;
      return respond({ rows, scannedAt: cache.get(key)?.scannedAt ?? null, delivery: "shared" });
    }
    if (inFlight.size >= 3) return respond({ error: "The checks are busy. Try again shortly." }, 503);
    const pending = (async () => {
      if (speed) {
        if (!await claimScopedCooldown("free-tools-pagespeed-provider", 300_000)) throw new ToolsBusy();
      } else if (process.env.NODE_ENV === "production") {
        // Keep the reservation until it expires, even when the instance exits.
        // The cooldown exceeds the public HTTP deadline; the provider has its own slot.
        let admitted = false;
        for (let slot = 0; slot < 3 && !admitted; slot++) {
          admitted = await claimScopedCooldown(`free-tools-http-slot:${slot}`, 20_000);
        }
        if (!admitted) throw new ToolsBusy();
      }
      if (!await freeToolBudget(speed ? "speed" : "http").then(limit => limit.allowed)) throw new ToolsBudgetExceeded();
      return inspectPublicTool(slug, target.href, crawler);
    })();
    inFlight.set(key, pending);
    try {
      const rows = await pending;
      const scannedAt = new Date().toISOString();
      cache.set(key, { rows, scannedAt, expiry: Date.now() + ttl });
      if (cache.size > 64) cache.delete(cache.keys().next().value!);
      return respond({ rows, scannedAt, delivery: "fresh" });
    } finally { inFlight.delete(key); }
  } catch (error) {
    if (error instanceof ToolsBudgetExceeded) return respond({ error: "The free check budget has been reached. Try again later." }, 429);
    if (error instanceof ToolsBusy) return respond({ error: "The checks are busy. Try again shortly." }, 503);
    if (error instanceof ToolInputError || error instanceof SyntaxError) return respond({ error: error instanceof ToolInputError ? error.message : "The request was invalid." }, 400);
    return respond({ error: error instanceof ToolUnavailable ? error.message : "A public response could not be verified within the check limits." }, 422);
  }
}
