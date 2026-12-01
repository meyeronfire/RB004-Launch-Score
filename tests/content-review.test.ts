import { beforeEach, describe, expect, it, vi } from "vitest";
import { llmJsonCall } from "../lib/llm-call";
import { reviewContent, CONTENT_REVIEW_RESPONSE_SCHEMA } from "../lib/content-review";

vi.mock("../lib/llm-call", () => ({ llmJsonCall: vi.fn() }));

const mockCall = vi.mocked(llmJsonCall);
const validFinding = {
  category: "conversion",
  severity: "high",
  title: "The signup action is hard to discover",
  why_it_matters: "Visitors may leave without finding the primary path.",
  evidence: "Start a free trial",
  fix: "Move the signup action into the first screen.",
};
const validCopy = {
  headlines: ["Launch with confidence", "Prepare your app", "Check your launch"],
  subheadline: "Review the launch details before inviting real users.",
  cta: "Start now",
  faq: "What does this do? It helps prepare the public launch.",
  metaTitle: "Launch readiness review for founders",
  metaDescription: "Review the public launch details and prepare the website for its first real users.",
};
const response = (findings: unknown = [validFinding], copyDrafts: unknown = validCopy) => JSON.stringify({ findings, copyDrafts });
const input = { title: "Test page", description: "Test description", pageText: "Start a free trial. Plans from $12 monthly.", findings: [], desktopImage: "data:image/png;base64,abc", mobileImage: "data:image/png;base64,def" };

describe("content review model response validation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.OPENAI_API_KEY = "test-key";
  });

  it("keeps valid findings and copy from a valid response without an extra model call", async () => {
    mockCall.mockResolvedValueOnce({ text: response(), inputTokens: 100, outputTokens: 200 });

    const result = await reviewContent(input);

    expect(result.reviewed).toBe(true);
    expect(result.findings).toHaveLength(1);
    expect(result.copyDrafts.headlines).toHaveLength(3);
    expect(result.usage).toMatchObject({ inputTokens: 100, outputTokens: 200 });
    expect(mockCall).toHaveBeenCalledTimes(1);
    expect(mockCall.mock.calls[0][0]).toMatchObject({ responseSchema: CONTENT_REVIEW_RESPONSE_SCHEMA, maxOutputTokens: 2400 });
  });

  it("retries once to repair a schema-invalid finding and returns a purchasable copy draft", async () => {
    const malformedFinding = { ...validFinding, severity: "blocker" };
    mockCall
      .mockResolvedValueOnce({ text: response([malformedFinding, validFinding]), inputTokens: 80, outputTokens: 140 })
      .mockResolvedValueOnce({ text: response([validFinding]), inputTokens: 30, outputTokens: 80 });

    const result = await reviewContent(input);

    expect(mockCall).toHaveBeenCalledTimes(2);
    expect(mockCall.mock.calls[1][0]).toMatchObject({ timeoutMs: 15000, maxOutputTokens: 2000, maxAttempts: 1, fallbackModels: [], images: [] });
    expect(result.reviewed).toBe(true);
    expect(result.findings).toHaveLength(1);
    expect(result.copyDrafts.headlines).toHaveLength(3);
    expect(result.usage).toMatchObject({ inputTokens: 110, outputTokens: 220 });
  });

  it("does not silently accept malformed output and preserves individually valid findings", async () => {
    const malformedFinding = { ...validFinding, severity: "urgent" };
    mockCall
      .mockResolvedValueOnce({ text: response([validFinding, malformedFinding]), inputTokens: 50, outputTokens: 100 })
      .mockResolvedValueOnce({ text: JSON.stringify({ findings: [malformedFinding], copyDrafts: validCopy }), inputTokens: 10, outputTokens: 20 });
    const warning = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    const result = await reviewContent({ ...input, pageText: "PRIVATE PAGE TEXT Start a free trial." });

    expect(mockCall).toHaveBeenCalledTimes(2);
    expect(result.reviewed).toBe(false);
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0].evidence).toBe("Start a free trial");
    expect(result.copyDrafts.headlines).toHaveLength(3);
    expect(warning).toHaveBeenCalledTimes(2);
    const logs = JSON.stringify(warning.mock.calls);
    expect(logs).not.toContain("PRIVATE PAGE TEXT");
    expect(logs).not.toContain("Start a free trial");
    warning.mockRestore();
  });

  it("preserves valid findings when the bounded corrective request times out", async () => {
    const malformedFinding = { ...validFinding, severity: "urgent" };
    mockCall
      .mockResolvedValueOnce({ text: response([validFinding, malformedFinding]), inputTokens: 50, outputTokens: 100 })
      .mockRejectedValueOnce(new Error("network timeout with PRIVATE PAGE TEXT"));
    const warning = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    const result = await reviewContent(input);

    expect(mockCall).toHaveBeenCalledTimes(2);
    expect(result.reviewed).toBe(false);
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0].evidence).toBe("Start a free trial");
    expect(result.copyDrafts.headlines).toHaveLength(3);
    expect(result.usage).toMatchObject({ inputTokens: 50, outputTokens: 100 });
    expect(warning).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(warning.mock.calls)).not.toContain("network timeout");
    warning.mockRestore();
  });

  it("rejects evidence that is not an exact quote from visible page text", async () => {
    mockCall
      .mockResolvedValueOnce({ text: response([{ ...validFinding, evidence: "a quote not on the page" }]), inputTokens: 10, outputTokens: 20 })
      .mockResolvedValueOnce({ text: response([{ ...validFinding, evidence: "still invented evidence" }]), inputTokens: 5, outputTokens: 10 });

    const result = await reviewContent(input);

    expect(result.reviewed).toBe(false);
    expect(result.findings).toEqual([]);
    expect(mockCall).toHaveBeenCalledTimes(2);
  });

  it("keeps valid finding review status independent from a bad copy draft, preserving scoring inputs", async () => {
    const badCopy = { ...validCopy, headlines: ["Only one headline"] };
    mockCall
      .mockResolvedValueOnce({ text: response([validFinding], badCopy), inputTokens: 10, outputTokens: 20 })
      .mockResolvedValueOnce({ text: response([validFinding], badCopy), inputTokens: 5, outputTokens: 10 });

    const result = await reviewContent(input);

    expect(result.reviewed).toBe(true);
    expect(result.findings).toHaveLength(1);
    expect(result.copyDrafts.headlines).toEqual([]);
    expect(result.copyDrafts.status).toContain("incomplete");
    expect(mockCall).toHaveBeenCalledTimes(2);
  });
});
