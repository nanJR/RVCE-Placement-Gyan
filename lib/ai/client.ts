import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";

// One place that talks to the language model. Every feature that uses it has a
// plain-code fallback, so the portal still works (with simpler results) when no key is set.

export const AI_MODEL = process.env.AI_MODEL || "claude-opus-5-5";
export const aiEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);

let client: Anthropic | null = null;
const getClient = () => (client ??= new Anthropic());

/**
 * Ask for JSON that matches `schema`. Returns null when the AI is off, the call fails,
 * or the model declines, and the caller then uses its rule-based path.
 */
export async function structured<S extends z.ZodType>(
  schema: S,
  system: string,
  user: string,
  effort: "low" | "medium" | "high" = "low",
): Promise<z.infer<S> | null> {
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
