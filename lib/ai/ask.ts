import { z } from "zod";
import { structured } from "./client";
import { SECTION_KEYS, SECTION_LABELS, type Sections } from "./post";

export type SourcePost = { id: number; company: string; role: string; year: number; category: string; programme_code: string; author_name: string; sections: Sections };

const AnswerSchema = z.object({
  covered: z.boolean().describe("False if the posts do not answer the question"),
  paragraphs: z.array(
    z.object({
      text: z.string(),
      post_ids: z.array(z.number().int()).describe("IDs of the posts this paragraph is based on"),
    }),
  ),
});

export type Answer = { covered: boolean; paragraphs: { text: string; post_ids: number[] }[] };

const SYSTEM = `You answer juniors' questions about placements at RVCE using only senior experience posts given to you.

Rules:
- Use only the posts. If they don't answer the question, set covered to false and say in one sentence what is missing.
- Every paragraph must list the IDs of the posts it uses. Never cite a post you did not use.
- Say which year a detail comes from when it matters (processes change between years).
- Keep it short: at most four paragraphs, plain sentences, no headings, no emojis.`;

export async function answerFromPosts(question: string, posts: SourcePost[]): Promise<Answer | null> {
  if (!posts.length) return { covered: false, paragraphs: [] };
  const docs = posts
    .map(
      (p) =>
        `<post id="${p.id}" company="${p.company}" role="${p.role}" year="${p.year}" type="${p.category}" programme="${p.programme_code}">\n` +
        SECTION_KEYS.filter((k) => p.sections[k]).map((k) => `${SECTION_LABELS[k]}: ${p.sections[k]}`).join("\n") +
        "\n</post>",
    )
    .join("\n\n");
  const ai = await structured(AnswerSchema, SYSTEM, `${docs}\n\nQuestion: ${question}`, "low");
  if (!ai) return null;
  const ids = new Set(posts.map((p) => p.id));
  return { covered: ai.covered, paragraphs: ai.paragraphs.map((p) => ({ ...p, post_ids: p.post_ids.filter((id) => ids.has(id)) })) };
}
