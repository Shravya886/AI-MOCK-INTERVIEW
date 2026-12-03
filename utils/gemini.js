import { GoogleGenAI } from "@google/genai";

const MODEL = "gemini-3.5-flash-lite";

export class GeminiConfigurationError extends Error {}

export class GeminiResponseError extends Error {}

export async function generateGeminiText(contents, config) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiConfigurationError("GEMINI_API_KEY is not configured");
  }

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: MODEL,
    contents,
    config,
  });
  const text = response.text?.trim();

  if (!text) {
    throw new GeminiResponseError("Gemini returned an empty response");
  }

  return text;
}

export async function generateGeminiJson(contents) {
  const text = await generateGeminiText(contents, {
    responseMimeType: "application/json",
    temperature: 0.2,
  });

  try {
    return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/gi, "").trim());
  } catch {
    throw new GeminiResponseError("Gemini returned invalid JSON");
  }
}
