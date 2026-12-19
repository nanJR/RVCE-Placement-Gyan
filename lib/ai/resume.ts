import { z } from "zod";
import { structured } from "./client";
import { SKILL_NAMES, canonical } from "../skills.ts";
import { evidenceIsReal, parseResumeWithRules, readCgpa, stripContactDetails } from "../resume-rules.ts";
import type { ResumeProfile } from "../scoring.ts";

const ResumeSchema = z.object({
  cgpa: z.number().nullable().describe("Cumulative GPA on a 10-point scale, or null if not stated"),
  backlogs: z.number().int().nullable().describe("Active backlogs if stated, else null"),
  skills: z.array(
    z.object({
      name: z.string().describe("Canonical skill name from the list when one fits, else a short name"),
      evidence: z.string().describe("Exact words copied from the resume that show this skill"),
      type: z.enum(["listed", "project", "internship", "certification"]),
    }),
  ),
  projects: z.array(
    z.object({
      title: z.string(),
      skills: z.array(z.string()),
      outcome: z.string().nullable().describe("A measurable result if the resume states one, else null"),
    }),
  ),
});

const SYSTEM = `You read engineering students' resumes for a college placement portal and extract facts as JSON.

Rules:
- Only extract what the resume states. Never guess or add skills that are not written down.
- For every skill, "evidence" must be copied word for word from the resume (a phrase or one line). If you cannot quote it, leave the skill out.
- "type" is where the evidence sits: "internship" for work experience or internships, "project" for projects, "certification" for certificates or courses, and "listed" for skills sections or anything else.
- Map skills onto these canonical names when one fits (for example "PowerBI dashboards" maps to "Power BI", and "DMAIC project" maps to "Six Sigma"): ${SKILL_NAMES.join("; ")}.
- Contact details have already been removed; ignore placeholders like [email removed].`;

export type ResumeResult = { profile: ResumeProfile; method: "ai" | "rules"; dropped: number };

export async function extractResume(rawText: string, programmeCode: string | null): Promise<ResumeResult> {
  const text = stripContactDetails(rawText);
  const ai = await structured(ResumeSchema, SYSTEM, `Resume text:\n\n${text}`);
  if (!ai) return { profile: parseResumeWithRules(text, programmeCode), method: "rules", dropped: 0 };

  // Guard against invented skills: keep a skill only if its quote really is on the resume.
  const real = ai.skills.filter((s) => evidenceIsReal(s.evidence, text));
  const cgpa = ai.cgpa != null && ai.cgpa > 0 && ai.cgpa <= 10 ? ai.cgpa : readCgpa(text);
  return {
    profile: {
      cgpa,
      programme_code: programmeCode,
      backlogs: ai.backlogs,
      skills: real.map((s) => ({ ...s, name: canonical(s.name), evidence: s.evidence.slice(0, 200) })),
      projects: ai.projects.slice(0, 8).map((p) => ({ ...p, skills: p.skills.map(canonical) })),
    },
    method: "ai",
    dropped: ai.skills.length - real.length,
  };
}

/** Pull text out of a PDF in memory. The file is never written anywhere. */
export async function pdfToText(bytes: Uint8Array): Promise<string> {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(bytes);
  const { text } = await extractText(pdf, { mergePages: true });
  return text.replace(/\r/g, "").replace(/[ \t]+\n/g, "\n");
}
