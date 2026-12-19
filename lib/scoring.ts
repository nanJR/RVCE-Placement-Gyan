// Eligibility-first ranking. The AI only reads documents; this file decides the marks.
// The same resume and the same JD always give the same result, and every point can be traced
// back to a line on the resume.

import { canonical, familyOf } from "./skills.ts";

export type EvidenceType = "listed" | "project" | "internship" | "certification";

export type ResumeProfile = {
  cgpa: number | null;
  programme_code: string | null;
  backlogs: number | null;
  skills: { name: string; evidence: string; type: EvidenceType }[];
  projects: { title: string; skills: string[]; outcome: string | null }[];
};

export type Drive = {
  id: number;
  company: string;
  role: string;
  category: "Placement" | "Internship";
  offer_type: string;
  ctc_band: string | null;
  drive_date: string | null;
  min_cgpa: number | null;
  max_backlogs: number;
  allowed_programmes: string[];
  must_have: string[];
  nice_to_have: string[];
  summary: string | null;
  is_sample?: boolean;
};

export type Match = {
  skill: string;
  status: "met" | "partial" | "missing";
  credit: number;
  via?: string;
  evidence?: string;
  type?: EvidenceType;
};

export type Check = { label: string; ok: boolean | null; detail: string };

export type FitResult = {
  eligible: boolean | null; // null = we couldn't read a CGPA or backlog count
  checks: Check[];
  score: number | null; // only when eligible
  band: "Strong fit" | "Good fit" | "Stretch" | "Not eligible" | "Check eligibility";
  must: Match[];
  nice: Match[];
  parts: { must: number; nice: number; project: number; profile: number };
};

export const WEIGHTS = { must: 0.5, nice: 0.15, project: 0.2, profile: 0.15 } as const;
export const EVIDENCE_CREDIT: Record<EvidenceType, number> = { listed: 0.5, certification: 0.7, project: 0.8, internship: 1 };
const FAMILY_FACTOR = 0.5;
// Band cut-offs. Starting values: tune them against seniors' real shortlist outcomes.
export const STRONG_AT = 65;
export const GOOD_AT = 45;

function matchSkill(wanted: string, profile: ResumeProfile): Match {
  const want = canonical(wanted);
  const exact = profile.skills
    .filter((s) => canonical(s.name).toLowerCase() === want.toLowerCase())
    .sort((a, b) => EVIDENCE_CREDIT[b.type] - EVIDENCE_CREDIT[a.type])[0];
  if (exact) {
    const credit = EVIDENCE_CREDIT[exact.type];
    return { skill: want, status: credit >= 0.8 ? "met" : "partial", credit, via: canonical(exact.name), evidence: exact.evidence, type: exact.type };
  }
  const fam = familyOf(want);
  if (fam) {
    const related = profile.skills
      .filter((s) => familyOf(canonical(s.name)) === fam)
      .sort((a, b) => EVIDENCE_CREDIT[b.type] - EVIDENCE_CREDIT[a.type])[0];
    if (related) {
      return {
        skill: want,
        status: "partial",
        credit: EVIDENCE_CREDIT[related.type] * FAMILY_FACTOR,
        via: canonical(related.name),
        evidence: related.evidence,
        type: related.type,
      };
    }
  }
  return { skill: want, status: "missing", credit: 0 };
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 1);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export function eligibility(profile: ResumeProfile, drive: Drive, programmeOverride?: string | null): { eligible: boolean | null; checks: Check[] } {
  const checks: Check[] = [];
  const programme = programmeOverride ?? profile.programme_code;

  if (drive.min_cgpa != null) {
    if (profile.cgpa == null) checks.push({ label: `CGPA ${drive.min_cgpa}+`, ok: null, detail: "No CGPA found on your resume" });
    else checks.push({ label: `CGPA ${drive.min_cgpa}+`, ok: profile.cgpa >= drive.min_cgpa, detail: `You: ${profile.cgpa}` });
  }
  if (programme) {
    checks.push({
      label: "Programme",
      ok: drive.allowed_programmes.includes(programme),
      detail: drive.allowed_programmes.includes(programme) ? `${programme} is eligible` : `Open to ${drive.allowed_programmes.join(", ")}`,
    });
  } else {
    checks.push({ label: "Programme", ok: null, detail: "Set your programme in your profile" });
  }
  const backlogs = profile.backlogs ?? 0;
  checks.push({
    label: drive.max_backlogs === 0 ? "No active backlogs" : `At most ${drive.max_backlogs} backlogs`,
    ok: backlogs <= drive.max_backlogs,
    detail: profile.backlogs == null ? "None listed on your resume" : `You: ${backlogs}`,
  });

  const eligible = checks.some((c) => c.ok === false) ? false : checks.some((c) => c.ok === null) ? null : true;
  return { eligible, checks };
}

export function scoreDrive(profile: ResumeProfile, drive: Drive, programmeOverride?: string | null): FitResult {
  const { eligible, checks } = eligibility(profile, drive, programmeOverride);
  const must = drive.must_have.map((s) => matchSkill(s, profile));
  const nice = drive.nice_to_have.map((s) => matchSkill(s, profile));

  const matched = [...must, ...nice].filter((m) => m.status !== "missing");
  const project = matched.length ? matched.filter((m) => m.type === "project" || m.type === "internship").length / matched.length : 0;
  const hasInternship = profile.skills.some((s) => s.type === "internship");
  const headroom = profile.cgpa == null ? 0.5 : clamp01((profile.cgpa - (drive.min_cgpa ?? 6)) / 2);
  const profileSignal = 0.6 * headroom + 0.4 * (hasInternship ? 1 : 0);

  const parts = { must: avg(must.map((m) => m.credit)), nice: avg(nice.map((m) => m.credit)), project, profile: profileSignal };
  const raw = 100 * (WEIGHTS.must * parts.must + WEIGHTS.nice * parts.nice + WEIGHTS.project * parts.project + WEIGHTS.profile * parts.profile);
  const score = Math.round(raw);

  if (eligible === false) return { eligible, checks, score: null, band: "Not eligible", must, nice, parts };
  const band = eligible === null ? "Check eligibility" : score >= STRONG_AT ? "Strong fit" : score >= GOOD_AT ? "Good fit" : "Stretch";
  return { eligible, checks, score, band, must, nice, parts };
}

/** Eligible drives first (best fit on top), then ones we couldn't check, then ineligible ones. */
export function rankDrives(profile: ResumeProfile, drives: Drive[], programmeOverride?: string | null) {
  const order = (r: FitResult) => (r.eligible === true ? 0 : r.eligible === null ? 1 : 2);
  return drives
    .map((d) => ({ drive: d, fit: scoreDrive(profile, d, programmeOverride) }))
    .sort((a, b) => order(a.fit) - order(b.fit) || (b.fit.score ?? -1) - (a.fit.score ?? -1) || a.drive.company.localeCompare(b.drive.company));
}
