import { GoogleGenAI } from "@google/genai";
import type { AiConfig } from "./config";
import type { GenerateInput } from "./types";

export async function generateWithGemini(config: AiConfig, { prompt, schema, pdf }: GenerateInput) {
  const ai = new GoogleGenAI({ apiKey: config.apiKey });
  const response = await ai.models.generateContent({
    model: config.model,
    contents: pdf
      ? [prompt, { inlineData: { data: pdf.toString("base64"), mimeType: "application/pdf" } }]
      : prompt,
    config: schema
      ? { responseMimeType: "application/json", responseJsonSchema: schema }
      : undefined,
  });
  return response.text ?? "";
}
