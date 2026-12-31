import { extractText, getDocumentProxy } from "unpdf";
import type { AiConfig } from "./config";
import { AiUserError } from "./errors";
import type { GenerateInput } from "./types";

/** Chat-completions servers have no common PDF input, so send the text layer. */
async function pdfToText(pdf: Buffer) {
  const document = await getDocumentProxy(new Uint8Array(pdf));
  const { text } = await extractText(document, { mergePages: true });
  if (!text.trim()) {
    throw new AiUserError("That PDF is a scan with no selectable text, so it can't be read.", 422);
  }
  return text.slice(0, 40_000);
}

export async function generateWithOpenAi(config: AiConfig, { prompt, schema, pdf }: GenerateInput) {
  const text = pdf ? `${prompt}\n\n<resume>\n${await pdfToText(pdf)}\n</resume>` : prompt;
  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
    },
    body: JSON.stringify({
      model: config.model,
      messages: [{ role: "user", content: text }],
      ...(schema
        ? {
            response_format: {
              type: "json_schema",
              json_schema: { name: "result", strict: true, schema },
            },
          }
        : {}),
    }),
    signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok) {
    throw new Error(`AI server returned ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
  const body = await response.json();
  return String(body?.choices?.[0]?.message?.content ?? "");
}
