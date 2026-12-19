// Shared by server and browser code, so nothing here may import the AI client.

export const SECTION_KEYS = ["selection", "preparation", "experience", "advice", "tips"] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];
export type Sections = Record<SectionKey, string>;

export const SECTION_LABELS: Record<SectionKey, string> = {
  selection: "Selection procedure",
  preparation: "How I prepared",
  experience: "Overall experience",
  advice: "Advice for this company",
  tips: "General tips",
};

export type Flag = { kind: "test_questions" | "compensation" | "personal_info" | "other"; section: SectionKey | "any"; quote: string; suggestion: string };
