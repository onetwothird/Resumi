import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const geminiCall = vi.fn();
const anthropicStream = vi.fn();

vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    models = { generateContent: geminiCall };
  },
}));
vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    beta = { messages: { stream: anthropicStream } };
  },
}));
vi.mock("unpdf", () => ({
  getDocumentProxy: vi.fn(async () => ({})),
  extractText: vi.fn(async () => ({ text: "Jane Doe, Nurse" })),
}));

import { getAiConfig } from "@/lib/ai/config";
import { AiNotConfiguredError, generate, parseJson } from "@/lib/ai";

const env = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv;
const schema = { type: "object", properties: {}, required: [], additionalProperties: false };

describe("getAiConfig", () => {
  it("is null with nothing set", () => expect(getAiConfig(env({}))).toBeNull());
  it("keeps Gemini as the default when several keys exist", () => {
    expect(getAiConfig(env({ GEMINI_API_KEY: "g", ANTHROPIC_API_KEY: "a" }))).toMatchObject({
      provider: "gemini",
      model: "gemini-2.5-flash",
    });
  });
  it("lets AI_PROVIDER and AI_MODEL override", () => {
    expect(
      getAiConfig(env({ GEMINI_API_KEY: "g", ANTHROPIC_API_KEY: "a", AI_PROVIDER: "anthropic" }))
    ).toMatchObject({ provider: "anthropic", model: "claude-opus-5-6" });
    expect(getAiConfig(env({ GEMINI_API_KEY: "g", AI_MODEL: "x" }))?.model).toBe("x");
  });
  it("accepts a keyless local server such as Ollama", () => {
    expect(getAiConfig(env({ OPENAI_BASE_URL: "http://localhost:11434/v1/", AI_MODEL: "llama" }))).toMatchObject({
      provider: "openai",
      baseUrl: "http://localhost:11434/v1",
    });
  });
  it("is null when the chosen provider is incomplete or unknown", () => {
    expect(getAiConfig(env({ AI_PROVIDER: "anthropic", GEMINI_API_KEY: "g" }))).toBeNull();
    expect(getAiConfig(env({ OPENAI_API_KEY: "o" }))).toBeNull();
    expect(getAiConfig(env({ AI_PROVIDER: "nope", GEMINI_API_KEY: "g" }))).toBeNull();
  });
});

describe("generate", () => {
  beforeEach(() => {
    for (const name of ["AI_PROVIDER", "AI_MODEL", "GEMINI_API_KEY", "ANTHROPIC_API_KEY", "OPENAI_API_KEY", "OPENAI_BASE_URL"]) {
      vi.stubEnv(name, "");
    }
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("throws AiNotConfiguredError without a provider", async () => {
    await expect(generate({ prompt: "hi" })).rejects.toBeInstanceOf(AiNotConfiguredError);
  });

  it("sends Gemini the PDF and schema", async () => {
    vi.stubEnv("GEMINI_API_KEY", "g");
    geminiCall.mockResolvedValue({ text: " {} " });
    await expect(generate({ prompt: "p", schema, pdf: Buffer.from("%PDF-") })).resolves.toBe("{}");
    const request = geminiCall.mock.calls[0][0];
    expect(request.config.responseJsonSchema).toBe(schema);
    expect(request.contents[1].inlineData.mimeType).toBe("application/pdf");
  });

  it("sends Claude a document block and structured output format", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "a");
    anthropicStream.mockReturnValue({
      finalMessage: async () => ({ stop_reason: "end_turn", content: [{ type: "text", text: "ok" }] }),
    });
    await expect(generate({ prompt: "p", schema, pdf: Buffer.from("%PDF-") })).resolves.toBe("ok");
    const request = anthropicStream.mock.calls[0][0];
    expect(request.messages[0].content[0].type).toBe("document");
    expect(request.output_config.format).toEqual({ type: "json_schema", schema });
  });

  it("reports a Claude refusal instead of returning partial text", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "a");
    anthropicStream.mockReturnValue({
      finalMessage: async () => ({ stop_reason: "refusal", content: [] }),
    });
    await expect(generate({ prompt: "p" })).rejects.toThrow(/declined/);
  });

  it("sends an OpenAI-compatible server extracted PDF text", async () => {
    vi.stubEnv("OPENAI_BASE_URL", "http://localhost:11434/v1");
    vi.stubEnv("AI_MODEL", "llama");
    const fetchMock = vi.fn(async () => Response.json({ choices: [{ message: { content: "yes" } }] }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(generate({ prompt: "p", pdf: Buffer.from("%PDF-") })).resolves.toBe("yes");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("http://localhost:11434/v1/chat/completions");
    expect(String(init.body)).toContain("Jane Doe, Nurse");
    expect(init.headers).not.toHaveProperty("Authorization");
  });
});

describe("parseJson", () => {
  it("accepts fenced or prefaced JSON", () => {
    expect(parseJson('Sure:\n```json\n{"a":1}\n```')).toEqual({ a: 1 });
  });
});
