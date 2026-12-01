import { afterEach, describe, expect, it, vi } from "vitest";
import { llmJsonCall, type JsonSchema } from "../lib/llm-call";

const schema: JsonSchema = { type: "object", required: ["value"], properties: { value: { type: "string" } }, additionalProperties: false };
const baseInput = { apiKey: "test-key", model: "gpt-4.1-mini", system: "system", userText: "request", temperature: 0.2, timeoutMs: 1000, responseSchema: schema, maxOutputTokens: 2000 };

afterEach(() => vi.unstubAllGlobals());

describe("structured model output requests", () => {
  it("requests strict JSON Schema from the configured OpenAI API", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ choices: [{ message: { content: "{\"value\":\"ok\"}" } }], usage: { prompt_tokens: 10, completion_tokens: 2 } }), { status: 200 }));
    vi.stubGlobal("fetch", fetch);

    const result = await llmJsonCall({ ...baseInput, baseUrl: "https://api.openai.com/v1" });

    const request = JSON.parse(fetch.mock.calls[0][1].body as string);
    expect(request.response_format).toEqual({ type: "json_schema", json_schema: { name: "content_review", strict: true, schema } });
    expect(request.max_completion_tokens).toBe(2000);
    expect(result).toMatchObject({ text: "{\"value\":\"ok\"}", inputTokens: 10, outputTokens: 2 });
  });

  it("sends Gemini's native responseJsonSchema while retaining JSON MIME mode", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "{\"value\":\"ok\"}" }] } }], usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 2 } }), { status: 200 }));
    vi.stubGlobal("fetch", fetch);

    const result = await llmJsonCall({ ...baseInput, baseUrl: "https://generativelanguage.googleapis.com/v1beta" });

    const request = JSON.parse(fetch.mock.calls[0][1].body as string);
    expect(request.generationConfig).toMatchObject({ responseMimeType: "application/json", responseJsonSchema: schema, maxOutputTokens: 2000 });
    expect(result).toMatchObject({ text: "{\"value\":\"ok\"}", inputTokens: 10, outputTokens: 2 });
  });

  it("keeps JSON-object mode for other OpenAI-compatible endpoints", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ choices: [{ message: { content: "{\"value\":\"ok\"}" } }] }), { status: 200 }));
    vi.stubGlobal("fetch", fetch);

    await llmJsonCall({ ...baseInput, baseUrl: "https://llm.example.test/v1" });

    const request = JSON.parse(fetch.mock.calls[0][1].body as string);
    expect(request.response_format).toEqual({ type: "json_object" });
  });
});
