import { getAiConfig } from "./config";
import { AiNotConfiguredError, AiUserError } from "./errors";
import { generateWithAnthropic } from "./anthropic";
import { generateWithGemini } from "./gemini";
import { generateWithOpenAi } from "./openai";
import type { GenerateInput } from "./types";

export { AiNotConfiguredError, AiUserError } from "./errors";
export { getAiConfig, PROVIDER_NAMES, type AiProvider } from "./config";
export type { GenerateInput } from "./types";

const ADAPTERS = {
  gemini: generateWithGemini,
  anthropic: generateWithAnthropic,
  openai: generateWithOpenAi,
};

export async function generate(input: GenerateInput): Promise<string> {
  const config = getAiConfig();
  if (!config) throw new AiNotConfiguredError();
  const text = (await ADAPTERS[config.provider](config, input)).trim();
  if (!text) throw new AiUserError("The AI sent back nothing. Try again in a moment.");
  return text;
}

/** Some smaller models wrap JSON in prose or code fences despite the schema. */
export function parseJson(raw: string): unknown {
  const match = raw.match(/\{[\s\S]*\}/);
  return JSON.parse(match ? match[0] : raw);
}
