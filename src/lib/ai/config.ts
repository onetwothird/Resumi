export type AiProvider = "gemini" | "anthropic" | "openai";

export interface AiConfig {
  provider: AiProvider;
  model: string;
  apiKey: string;
  /** OpenAI-compatible servers only. */
  baseUrl?: string;
}

export const PROVIDER_NAMES: Record<AiProvider, string> = {
  gemini: "Google Gemini",
  anthropic: "Anthropic Claude",
  openai: "OpenAI-compatible",
};

function configFor(provider: AiProvider, env: NodeJS.ProcessEnv): AiConfig | null {
  const model = env.AI_MODEL?.trim();
  if (provider === "gemini") {
    const apiKey = env.GEMINI_API_KEY?.trim();
    return apiKey ? { provider, apiKey, model: model || "gemini-2.5-flash" } : null;
  }
  if (provider === "anthropic") {
    const apiKey = env.ANTHROPIC_API_KEY?.trim();
    return apiKey ? { provider, apiKey, model: model || "claude-opus-5-6" } : null;
  }
  const apiKey = env.OPENAI_API_KEY?.trim() ?? "";
  const baseUrl = env.OPENAI_BASE_URL?.trim().replace(/\/+$/, "");
  // No safe default model exists across OpenAI-compatible servers.
  if ((!apiKey && !baseUrl) || !model) return null;
  return { provider, apiKey, model, baseUrl: baseUrl || "https://api.openai.com/v1" };
}

/** The configured provider, or null when AI features are switched off. */
export function getAiConfig(env: NodeJS.ProcessEnv = process.env): AiConfig | null {
  const chosen = env.AI_PROVIDER?.trim().toLowerCase();
  if (chosen) {
    return chosen === "gemini" || chosen === "anthropic" || chosen === "openai"
      ? configFor(chosen, env)
      : null;
  }
  return configFor("gemini", env) ?? configFor("anthropic", env) ?? configFor("openai", env);
}
