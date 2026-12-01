// Shared LLM JSON call supporting OpenAI-compatible chat endpoints and the
// native Google Gemini generateContent API (required for inline base64 images).
// Retries transient 429/5xx responses and walks a fallback model list.
export type JsonSchema = Record<string, unknown>;

export async function llmJsonCall(input: { baseUrl: string; apiKey: string; model: string; system: string; userText: string; images?: string[]; temperature: number; timeoutMs: number; signal?: AbortSignal; fallbackModels?: string[]; responseSchema?: JsonSchema; maxOutputTokens?: number; maxAttempts?: number }): Promise<{ text: string; inputTokens: number; outputTokens: number }> {
  const models = [input.model, ...(input.fallbackModels ?? [])];
  const maxAttempts = Math.max(1, Math.min(3, input.maxAttempts ?? 3));
  let lastError: unknown;
  for (const model of models) {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        return await llmJsonAttempt({ ...input, model });
      } catch (error) {
        lastError = error;
        const status = /HTTP (\d{3})/.exec(String(error))?.[1];
        if (input.signal?.aborted || error instanceof Error && error.name === "AbortError" || !status || !["429", "500", "502", "503"].includes(status)) throw error;
        await new Promise((resolve) => setTimeout(resolve, 3000 * (attempt + 1)));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error("LLM call failed");
}

async function llmJsonAttempt(input: { baseUrl: string; apiKey: string; model: string; system: string; userText: string; images?: string[]; temperature: number; timeoutMs: number; signal?: AbortSignal; responseSchema?: JsonSchema; maxOutputTokens?: number }): Promise<{ text: string; inputTokens: number; outputTokens: number }> {
  const base = input.baseUrl.replace(/\/$/, "");
  const isGemini = /generativelanguage\.googleapis\.com/i.test(base);
  const signal = input.signal ? AbortSignal.any([input.signal, AbortSignal.timeout(input.timeoutMs)]) : AbortSignal.timeout(input.timeoutMs);
  let response: Response;
  if (isGemini) {
    const model = input.model.replace(/^models\//, "");
    const parts: Array<Record<string, unknown>> = [{ text: input.userText }];
    for (const image of input.images ?? []) {
      const match = /^data:([^;]+);base64,(.+)$/s.exec(image);
      if (match) parts.push({ inline_data: { mime_type: match[1], data: match[2] } });
    }
    response = await fetch(`${base.replace(/\/v1beta\/openai$/, "")}/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": input.apiKey, "content-type": "application/json" },
      signal,
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        systemInstruction: { parts: [{ text: input.system }] },
        generationConfig: { temperature: input.temperature, responseMimeType: "application/json", ...(input.responseSchema ? { responseJsonSchema: input.responseSchema } : {}), ...(input.maxOutputTokens ? { maxOutputTokens: input.maxOutputTokens } : {}) },
      }),
    });
    if (!response.ok) throw new Error(`LLM returned HTTP ${response.status}`);
    const payload = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>; usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number } };
    const text = (payload.candidates?.[0]?.content?.parts ?? []).map((part) => part.text ?? "").join("");
    if (!text) throw new Error("No structured response was returned.");
    return { text, inputTokens: payload.usageMetadata?.promptTokenCount ?? 0, outputTokens: payload.usageMetadata?.candidatesTokenCount ?? 0 };
  }
  response = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { authorization: `Bearer ${input.apiKey}`, "content-type": "application/json" },
    signal,
    body: JSON.stringify({ model: input.model, temperature: input.temperature, ...(input.maxOutputTokens ? { max_completion_tokens: input.maxOutputTokens } : {}), response_format: input.responseSchema && /(^|\.)api\.openai\.com$/i.test(new URL(base).hostname)
      ? { type: "json_schema", json_schema: { name: "content_review", strict: true, schema: input.responseSchema } }
      : { type: "json_object" }, messages: [
      { role: "system", content: input.system },
      { role: "user", content: [{ type: "text", text: input.userText }, ...(input.images ?? []).map((image) => ({ type: "image_url", image_url: { url: image, detail: "low" } }))] }],
    }),
  });
  if (!response.ok) throw new Error(`LLM returned HTTP ${response.status}`);
  const payload = await response.json() as { choices?: Array<{ message?: { content?: string } }>; usage?: { prompt_tokens?: number; completion_tokens?: number } };
  const text = payload.choices?.[0]?.message?.content;
  if (!text) throw new Error("No structured response was returned.");
  return { text, inputTokens: payload.usage?.prompt_tokens ?? 0, outputTokens: payload.usage?.completion_tokens ?? 0 };
}
