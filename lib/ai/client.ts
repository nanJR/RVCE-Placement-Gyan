import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { ApiError, GoogleGenAI, ThinkingLevel } from "@google/genai";
import { z } from "zod";

// One place that talks to the language model. Every feature that uses it has a
// plain-code fallback, so the portal still works (with simpler results) when no key is set.
// Provider order: GEMINI_API_KEY, then ANTHROPIC_API_KEY, then the rules. A failed call goes
// straight to the rules; it does not try the other provider.

export const AI_MODEL = process.env.AI_MODEL || "claude-opus-5-5";
export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const geminiEnabled = () => Boolean(process.env.GEMINI_API_KEY);
export const aiEnabled = () => geminiEnabled() || Boolean(process.env.ANTHROPIC_API_KEY);

type Effort = "low" | "medium" | "high";

let client: Anthropic | null = null;
const getClient = () => (client ??= new Anthropic());

let gemini: GoogleGenAI | null = null;
// No retries: on a quota error the caller should fall back at once. The timeout stays well under
// the pages' 60-second limit so there is still time to run the rules.
const getGemini = () =>
  (gemini ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { timeout: 20_000, retryOptions: { attempts: 1 } } }));

const THINKING: Record<Effort, ThinkingLevel> = { low: ThinkingLevel.LOW, medium: ThinkingLevel.MEDIUM, high: ThinkingLevel.HIGH };

async function geminiStructured<S extends z.ZodType>(schema: S, system: string, user: string, effort: Effort): Promise<z.infer<S> | null> {
  const { $schema: _, ...jsonSchema } = z.toJSONSchema(schema);
  try {
    const res = await getGemini().models.generateContent({
      model: GEMINI_MODEL,
      contents: user,
      config: {
        systemInstruction: system,
        responseMimeType: "application/json",
        responseJsonSchema: jsonSchema,
        maxOutputTokens: 8192, // includes thinking tokens, so a tighter cap would cut the JSON off
        thinkingConfig: { thinkingLevel: THINKING[effort] },
      },
    });
    const reason = res.candidates?.[0]?.finishReason;
    if (reason !== "STOP" || !res.text) {
      console.error(`Gemini returned no usable answer (${reason ?? "blocked"}); using rule-based fallback`);
      return null;
    }
    const parsed = schema.safeParse(JSON.parse(res.text));
    if (!parsed.success) console.error("Gemini answer did not match the schema; using rule-based fallback");
    return parsed.success ? parsed.data : null;
  } catch (err) {
    if (err instanceof ApiError && err.status === 429) console.error("Gemini quota or rate limit reached; using rule-based fallback");
    else if (err instanceof ApiError) console.error(`Gemini error ${err.status}; using rule-based fallback`);
    else console.error("Gemini call failed; using rule-based fallback:", err instanceof Error ? err.name : "unknown error");
    return null;
  }
}

/**
 * Ask for JSON that matches `schema`. Returns null when the AI is off, the call fails,
 * or the model declines, and the caller then uses its rule-based path.
 */
export async function structured<S extends z.ZodType>(
  schema: S,
  system: string,
  user: string,
  effort: Effort = "low",
): Promise<z.infer<S> | null> {
  if (geminiEnabled()) return geminiStructured(schema, system, user, effort);
  if (!aiEnabled()) return null;
  try {
    const res = await getClient().messages.parse({
      model: AI_MODEL,
      max_tokens: 16000,
      system,
      messages: [{ role: "user", content: user }],
      output_config: { format: zodOutputFormat(schema), effort },
    });
    if (res.stop_reason === "refusal" || res.stop_reason === "max_tokens") return null;
    return (res.parsed_output as z.infer<S> | null) ?? null;
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) console.error("AI rate limited; using rule-based fallback");
    else if (err instanceof Anthropic.APIError) console.error(`AI error ${err.status}; using rule-based fallback`);
    else console.error("AI call failed; using rule-based fallback", err);
    return null;
  }
}
