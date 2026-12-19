"use server";

import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { PROGRAMMES } from "@/lib/programmes";
import { checkConfidentiality, structureNotes, SECTION_KEYS, type Flag, type PostDraft, type Sections } from "@/lib/ai/post";

export async function draftFromNotes(notes: string): Promise<{ draft?: PostDraft; error?: string }> {
  await requireUser({ finalYear: true });
  if (notes.trim().length < 40) return { error: "Paste a bit more: at least a few sentences about the rounds and your preparation." };
  if (notes.length > 12000) return { error: "That's very long. Paste the part about this one company." };
  const draft = await structureNotes(notes);
  if (!draft) return { error: "The AI couldn't sort these notes right now. Fill the sections below yourself." };
  return { draft };
}

export type PostInput = {
  category: "Placement" | "Internship";
  company: string;
  role: string;
  location: string;
  year: number;
  programme: string;
  anonymous: boolean;
  cgpa: string;
  sections: Sections;
};

export type SubmitResult = { ok?: true; flags?: Flag[]; method?: "ai" | "rules"; error?: string };

export async function submitPost(input: PostInput, sendAnyway: boolean): Promise<SubmitResult> {
  const user = await requireUser({ finalYear: true });
  const company = input.company.trim();
  const role = input.role.trim();
  const sections = Object.fromEntries(SECTION_KEYS.map((k) => [k, (input.sections[k] ?? "").trim().slice(0, 6000)])) as Sections;
  const year = Number(input.year);
  const cgpa = input.cgpa.trim() ? Number(input.cgpa) : null;

  if (!company || !role) return { error: "Add the company and role." };
  if (!["Placement", "Internship"].includes(input.category)) return { error: "Choose placement or internship." };
  if (!(year >= 2015 && year <= new Date().getFullYear() + 1)) return { error: "Check the year." };
  if (!PROGRAMMES.some((p) => p.code === input.programme && p.status === "live")) return { error: "Choose your programme." };
  if (cgpa != null && !(cgpa > 0 && cgpa <= 10)) return { error: "CGPA should be between 0 and 10, or left empty." };
  if (sections.selection.length < 30) return { error: "Describe the selection procedure in at least a sentence or two." };

  const { flags, method } = await checkConfidentiality(sections);
  if (flags.length && !sendAnyway) return { flags, method };

  await query(
    `insert into posts (author_id, author_name, anonymous, category, company, role, location, year, programme_code, cgpa, sections, status, flags)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, 'pending', $12::jsonb)`,
    [user.id, input.anonymous ? "Anonymous" : user.name, input.anonymous, input.category, company, role, input.location.trim() || null, year, input.programme, cgpa, JSON.stringify(sections), JSON.stringify(flags)],
  );
  return { ok: true };
}
