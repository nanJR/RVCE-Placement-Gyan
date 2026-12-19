// Plain-code helpers for resumes: strip contact details before anything reaches an AI model,
// check that every piece of AI evidence really appears on the resume, and a rule-based
// parser used when no AI key is configured.

import { canonical, findSkillsInLine } from "./skills.ts";
import type { EvidenceType, ResumeProfile } from "./scoring.ts";

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE = /(?:\+?91[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{4,5}\b/g;
const URL = /\b(?:https?:\/\/|www\.)\S+|\b(?:linkedin|github|leetcode)\.com\/\S*/gi;
const USN = /\b1RV\d{2}[A-Z]{2}\d{3}\b/gi; // RVCE university seat numbers

/** Remove email, phone, links and USN. The name line is dropped too: the first line of a resume is almost always the name. */
export function stripContactDetails(text: string): string {
  const lines = text.split("\n");
  const firstContent = lines.findIndex((l) => l.trim().length > 0);
  if (firstContent >= 0 && lines[firstContent].trim().split(/\s+/).length <= 4) lines[firstContent] = "[name removed]";
  return lines
    .join("\n")
    .replace(EMAIL, "[email removed]")
    .replace(URL, "[link removed]")
    .replace(USN, "[USN removed]")
    .replace(PHONE, (m) => (m.replace(/\D/g, "").length >= 10 ? "[phone removed]" : m));
}

const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");

/** True if the quoted evidence appears in the resume text (ignoring spacing and punctuation). */
export function evidenceIsReal(evidence: string, resumeText: string): boolean {
  const e = squash(evidence);
  return e.length >= 3 && squash(resumeText).includes(e);
}

export function readCgpa(text: string): number | null {
  const m =
    text.match(/\b(?:c\.?g\.?p\.?a|cgpa|gpa)\b[^0-9\n]{0,15}(\d{1,2}(?:\.\d{1,2})?)\s*(?:\/\s*10)?/i) ??
    text.match(/\b(\d\.\d{1,2})\s*\/\s*10\b/);
  if (!m) return null;
  const v = parseFloat(m[1]);
  return v > 0 && v <= 10 ? v : null;
}

const SECTION_TYPES: [RegExp, EvidenceType][] = [
  [/^\s*(work\s+)?(experience|internships?|professional experience|industrial training)\b/i, "internship"],
  [/^\s*(academic\s+|personal\s+|key\s+)?projects?\b/i, "project"],
  [/^\s*(certifications?|courses|licenses)\b/i, "certification"],
  [/^\s*(technical\s+)?(skills|tools|technologies|core competencies)\b/i, "listed"],
  [/^\s*(education|achievements|awards|extra[- ]?curricular|positions of responsibility|hobbies|interests|languages)\b/i, "listed"],
];

/** Rule-based fallback: finds known skills line by line and labels them by the section they sit in. */
export function parseResumeWithRules(text: string, programmeCode: string | null): ResumeProfile {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  let section: EvidenceType = "listed";
  const best = new Map<string, { name: string; evidence: string; type: EvidenceType }>();
  const rank: Record<EvidenceType, number> = { listed: 0, certification: 1, project: 2, internship: 3 };
  const projects: ResumeProfile["projects"] = [];

  for (const line of lines) {
    const header = SECTION_TYPES.find(([re]) => re.test(line) && line.length < 40);
    if (header) {
      section = header[1];
      continue;
    }
    const skills = findSkillsInLine(line);
    for (const s of skills) {
      const prev = best.get(s);
      if (!prev || rank[section] > rank[prev.type]) best.set(s, { name: s, evidence: line.replace(/^[•\-*–]\s*/, "").slice(0, 160), type: section });
    }
    if (section === "project" && line.length < 90 && /^[A-Z•\-*]/.test(line) && skills.length === 0 && projects.length < 6) {
      projects.push({ title: line.replace(/^[•\-*]\s*/, ""), skills: [], outcome: null });
    }
  }

  const backlogMatch = text.match(/(\d+)\s+(?:active\s+)?backlogs?/i);
  return {
    cgpa: readCgpa(text),
    programme_code: programmeCode,
    backlogs: backlogMatch ? parseInt(backlogMatch[1], 10) : null,
    skills: [...best.values()].map((s) => ({ ...s, name: canonical(s.name) })),
    projects,
  };
}
