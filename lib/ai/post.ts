import { z } from "zod";
import { structured } from "./client";
import { SECTION_KEYS, type Flag, type Sections } from "../post-sections.ts";

export { SECTION_KEYS, SECTION_LABELS, type Flag, type SectionKey, type Sections } from "../post-sections.ts";

// ---------- Paste-and-confirm: rough notes -> post sections ----------

const DraftSchema = z.object({
  company: z.string().nullable(),
  role: z.string().nullable(),
  location: z.string().nullable(),
  category: z.enum(["Placement", "Internship"]).nullable(),
  year: z.number().int().nullable(),
  sections: z.object({
    selection: z.string(),
    preparation: z.string(),
    experience: z.string(),
    advice: z.string(),
    tips: z.string(),
  }),
});

const DRAFT_SYSTEM = `A senior student pasted rough notes (often a chat message) about their placement or internship process. Sort the notes into a post for juniors.

Rules:
- Keep the senior's own words and facts. Fix spelling and join broken lines, but do not add facts, advice or polish that is not in the notes.
- Sections: selection = the rounds in order; preparation = what they studied or used; experience = how it went overall; advice = advice specific to this company; tips = general tips for the placement season, not about this company (handling pressure, rejections, health, staying motivated).
- If the notes say nothing for a section, return an empty string for it.
- Use null for company, role, location, category or year if the notes do not say.`;

export type PostDraft = z.infer<typeof DraftSchema>;

export async function structureNotes(notes: string): Promise<PostDraft | null> {
  return structured(DraftSchema, DRAFT_SYSTEM, `Notes:\n\n${notes}`);
}

// ---------- Confidentiality checker ----------


const FlagSchema = z.object({
  flags: z.array(
    z.object({
      kind: z.enum(["test_questions", "compensation", "personal_info", "other"]),
      section: z.enum(["selection", "preparation", "experience", "advice", "tips"]),
      quote: z.string().describe("The exact words that are a problem"),
      suggestion: z.string().describe("One short sentence on how to rewrite it"),
    }),
  ),
});

const FLAG_SYSTEM = `You review a senior's placement experience post before a placement cell moderator publishes it on a college-only portal.

Flag only these problems:
- test_questions: questions reproduced word for word from an online test or interview, so they could be reused (for example a full problem statement with numbers). Describing the topic ("two probability questions, one on Bayes") is fine.
- compensation: an exact salary, CTC, stipend or bonus figure. Saying "good stipend" is fine.
- personal_info: phone numbers, emails, or names of interviewers or other candidates.
- other: insulting remarks about named people, or anything that looks like it breaks an NDA the post mentions.

Do not flag normal advice, company names, round names or topics. If nothing is wrong, return an empty list.`;

const MONEY = /(₹|rs\.?|inr)\s?\d[\d,.]*|\b\d+(\.\d+)?\s?(lpa|lakhs?|lacs?|k\s?(per|\/)\s?month|ctc)\b|\b(stipend|ctc|salary|package)\b[^.\n]{0,25}\d/i;
const CONTACT = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|(?:\+?91[\s-]?)?\b\d{10}\b/;

/** Regex checks that always run, AI or not. */
function ruleFlags(sections: Sections): Flag[] {
  const flags: Flag[] = [];
  for (const key of SECTION_KEYS) {
    const text = sections[key];
    const money = text.match(MONEY);
    if (money) flags.push({ kind: "compensation", section: key, quote: money[0], suggestion: "Stipends and CTC figures are not shared on Gyan. Remove the number." });
    const contact = text.match(CONTACT);
    if (contact) flags.push({ kind: "personal_info", section: key, quote: contact[0], suggestion: "Remove contact details. Juniors can reach you through the placement cell." });
  }
  return flags;
}

export async function checkConfidentiality(sections: Sections): Promise<{ flags: Flag[]; method: "ai" | "rules" }> {
  const rules = ruleFlags(sections);
  const body = SECTION_KEYS.map((k) => `## ${k}\n${sections[k] || "(empty)"}`).join("\n\n");
  const ai = await structured(FlagSchema, FLAG_SYSTEM, body);
  if (!ai) return { flags: rules, method: "rules" };
  // Keep AI flags whose quote is really in the post; add rule flags the AI missed.
  const all = Object.values(sections).join("\n").toLowerCase();
  const aiFlags = ai.flags.filter((f) => f.quote && all.includes(f.quote.toLowerCase().slice(0, 40)));
  const extra = rules.filter((r) => !aiFlags.some((f) => f.kind === r.kind && f.section === r.section));
  return { flags: [...aiFlags, ...extra], method: "ai" };
}
