import Anthropic from "@anthropic-ai/sdk";
import type { AiConfig } from "./config";
import { AiUserError } from "./errors";
import type { GenerateInput } from "./types";

/** Models that accept server-side refusal fallbacks. Others reject the field. */
const FALLBACK_MODELS = /^claude-(fable-5|opus-5|sonnet-5-[56])/;

export async function generateWithAnthropic(config: AiConfig, { prompt, schema, pdf }: GenerateInput) {
  const client = new Anthropic({ apiKey: config.apiKey });
  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (pdf) {
    content.push({
      type: "document",
      source: { type: "base64", media_type: "application/pdf", data: pdf.toString("base64") },
    });
  }
  content.push({ type: "text", text: prompt });

  const message = await client.beta.messages
    .stream({
      model: config.model,
      max_tokens: 16000,
      messages: [{ role: "user", content }],
      ...(schema ? { output_config: { format: { type: "json_schema" as const, schema } } } : {}),
      ...(FALLBACK_MODELS.test(config.model)
        ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
        : {}),
    })
    .finalMessage();

  if (message.stop_reason === "refusal") {
    throw new AiUserError("The AI declined to work on this text. Edit it and try again.", 422);
  }
  if (message.stop_reason === "max_tokens") {
    throw new AiUserError("That was too long for the AI to finish. Shorten it and try again.", 422);
  }
  return message.content.map((block) => (block.type === "text" ? block.text : "")).join("");
}
