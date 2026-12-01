import { afterEach, describe, expect, it, vi } from "vitest";
import { inspectPublicTool } from "../lib/tools/http";
import { POST } from "../app/api/tools/route";

vi.mock("../lib/rate-limit", () => ({ rateLimit: vi.fn(async () => ({ allowed: true })), freeToolBudget: vi.fn(async () => ({ allowed: true })) }));
vi.mock("../lib/tools/http", async importOriginal => {
  const actual = await importOriginal<typeof import("../lib/tools/http")>();
  return { ...actual, inspectPublicTool: vi.fn(async () => [{ label: "title", value: "<untrusted>" }]) };
});
const request = (url: string, origin = "https://preview.example") => new Request("https://preview.example/api/tools", {
  method: "POST", headers: { origin }, body: JSON.stringify({ slug: "meta-tag-checker", url }),
});

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });
describe("Public evidence route", () => {
  it("is unavailable unless configured", async () => {
    vi.stubEnv("FREE_TOOLS_HTTP_ENABLED", "");
    expect((await POST(request("https://example.com"))).status).toBe(404);
    expect(inspectPublicTool).not.toHaveBeenCalled();
  });
  it("does not fetch an invalid target or accept cross-origin requests", async () => {
    vi.stubEnv("FREE_TOOLS_HTTP_ENABLED", "1");
    expect((await POST(request("http://[::1]"))).status).toBe(400);
    expect((await POST(request("https://example.com", "https://different.example"))).status).toBe(403);
    expect(inspectPublicTool).not.toHaveBeenCalled();
  });
  it("deduplicates equivalent checks and labels subsequent cached responses", async () => {
    vi.stubEnv("FREE_TOOLS_HTTP_ENABLED", "1");
    const [a, b] = await Promise.all([POST(request("https://cache.example")), POST(request("https://cache.example/"))]);
    const [first, second] = await Promise.all([a.json(), b.json()]);
    expect(first.scannedAt).toEqual(second.scannedAt);
    expect(inspectPublicTool).toHaveBeenCalledTimes(1);
    const cached = await POST(request("https://cache.example/"));
    expect(cached.headers.get("x-robots-tag")).toBe("noindex");
    expect(await cached.json()).toMatchObject({ delivery: "cached", rows: [{ value: "<untrusted>" }], scannedAt: first.scannedAt });
  });
});
