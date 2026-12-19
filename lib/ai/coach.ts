import { z } from "zod";
import { structured } from "./client";
import type { Drive, FitResult, ResumeProfile } from "../scoring.ts";

export type Tweak = { title: string; detail: string };

const TweakSchema = z.object({
  tweaks: z
    .array(z.object({ title: z.string().describe("Under 12 words"), detail: z.string().describe("One or two sentences") }))
    .describe("Two to four suggestions, most useful first"),
});

const SYSTEM = `You are a blunt, honest placement mentor for engineering students. You suggest small resume changes for one specific role.

Rules:
- Never suggest adding a skill, tool or result the student has not shown. If a required skill is missing, say so plainly and suggest learning it or being ready to explain the gap.
- Prefer moving relevant projects higher, naming the tool used, and stating a measurable result the student already has.
- If a skill appears only in a skills list with no project behind it, tell them to add the project line where they used it or be ready to defend it in the interview.
- Talk to the student as "you". No praise, no filler, no emojis.`;

export async function tweakSuggestions(profile: ResumeProfile, drive: Drive, fit: FitResult): Promise<{ tweaks: Tweak[]; method: "ai" | "rules" }> {
  const lines = [
    `Role: ${drive.role} at ${drive.company} (${drive.category})`,
    drive.summary ? `About the role: ${drive.summary}` : "",
    "Required skills:",
    ...fit.must.map((m) => `- ${m.skill}: ${m.status}${m.evidence ? ` (resume says: "${m.evidence}", from ${m.type})` : ""}`),
    "Preferred skills:",
    ...fit.nice.map((m) => `- ${m.skill}: ${m.status}${m.evidence ? ` (resume says: "${m.evidence}", from ${m.type})` : ""}`),
    "Projects on the resume:",
    ...profile.projects.map((p) => `- ${p.title}${p.outcome ? ` (result: ${p.outcome})` : ""}${p.skills.length ? ` [${p.skills.join(", ")}]` : ""}`),
  ].filter(Boolean);

  const ai = await structured(TweakSchema, SYSTEM, lines.join("\n"), "medium");
  if (ai && ai.tweaks.length) return { tweaks: ai.tweaks.slice(0, 4), method: "ai" };
  return { tweaks: ruleTweaks(fit), method: "rules" };
}

/** Plain-code suggestions straight from the match table. */
export function ruleTweaks(fit: FitResult): Tweak[] {
  const out: Tweak[] = [];
  for (const m of fit.must.filter((x) => x.status === "missing").slice(0, 2))
    out.push({ title: `${m.skill} is not on your resume`, detail: `This role requires ${m.skill}. If you have used it, add the project line that shows it. If not, learn the basics before the drive and be ready to say so honestly.` });
  for (const m of [...fit.must, ...fit.nice].filter((x) => x.type === "listed").slice(0, 2))
    out.push({ title: `Back up ${m.skill} with a project`, detail: `${m.skill} only appears in your skills list. Add the project or internship where you used it, or be ready to defend it in the interview.` });
  for (const m of fit.must.filter((x) => x.status === "partial" && x.via && x.via !== x.skill).slice(0, 1))
    out.push({ title: `Name ${m.skill} explicitly`, detail: `You show ${m.via}, which is close to ${m.skill}. If the work really involved ${m.skill}, say so in that line.` });
  if (!out.length) out.push({ title: "Lead with your strongest matching project", detail: "Your resume already covers what this role asks for. Put the most relevant project first and state its result in numbers." });
  return out.slice(0, 4);
}
