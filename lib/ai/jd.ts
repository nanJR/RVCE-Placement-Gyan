import { z } from "zod";
import { structured } from "./client";
import { SKILL_NAMES, canonical, findSkillsInLine } from "../skills.ts";
import { PROGRAMMES } from "../programmes.ts";

const JdSchema = z.object({
  company: z.string(),
  role: z.string(),
  category: z.enum(["Placement", "Internship"]),
  offer_type: z.enum(["Regular", "Dream", "Open Dream"]),
  ctc_band: z.string().nullable().describe('A coarse band such as "6-10 LPA" or "Stipend 30-50k", never an exact figure'),
  min_cgpa: z.number().nullable(),
  max_backlogs: z.number().int(),
  allowed_programmes: z.array(z.string()).describe("Programme codes from the list"),
  must_have: z.array(z.string()),
  nice_to_have: z.array(z.string()),
  summary: z.string().describe("Two plain sentences on what the role involves"),
});

export type JdDraft = z.infer<typeof JdSchema> & { method: "ai" | "rules" };

const live = PROGRAMMES.filter((p) => p.status === "live");

const SYSTEM = `You turn a company's job description for an on-campus drive into eligibility rules for a college placement cell. A person will check your output before it is used.

Rules:
- Use only what the JD says. If something is not stated, use null (or 0 backlogs if the JD says "no backlogs" or says nothing).
- allowed_programmes: use these codes. Map "all branches" to every code, "circuit branches" to ECE, EEE, EIE, ETE, and "CS/IS" to CSE, ISE, CS-AI, CY, CD, AIML. Codes: ${live.map((p) => `${p.code} = ${p.name}`).join("; ")}.
- must_have holds skills the JD requires; nice_to_have holds skills it calls preferred, a plus, or good to have. Use these canonical names when one fits: ${SKILL_NAMES.join("; ")}.
- ctc_band must be a band (round outward), never the exact figure.`;

export async function extractJd(text: string): Promise<JdDraft> {
  const ai = await structured(JdSchema, SYSTEM, `Job description:\n\n${text}`);
  if (ai) {
    const codes = new Set(live.map((p) => p.code));
    return {
      ...ai,
      allowed_programmes: ai.allowed_programmes.filter((c) => codes.has(c)),
      must_have: [...new Set(ai.must_have.map(canonical))],
      nice_to_have: [...new Set(ai.nice_to_have.map(canonical))],
      method: "ai",
    };
  }
  // Rule-based fallback: skills from known names, CGPA from the first "x.x CGPA" pattern.
  const cgpa = text.match(/(\d\.\d{1,2})\s*(?:cgpa|gpa|cpi)|(?:cgpa|gpa|cpi)[^0-9\n]{0,15}(\d\.\d{1,2})/i);
  const skills = [...new Set(text.split("\n").flatMap(findSkillsInLine))];
  return {
    company: "",
    role: "",
    category: /intern/i.test(text) ? "Internship" : "Placement",
    offer_type: "Regular",
    ctc_band: null,
    min_cgpa: cgpa ? parseFloat(cgpa[1] ?? cgpa[2]) : null,
    max_backlogs: 0,
    allowed_programmes: [],
    must_have: skills,
    nice_to_have: [],
    summary: "",
    method: "rules",
  };
}
