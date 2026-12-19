import { requireUser } from "@/lib/auth";
import { aiEnabled } from "@/lib/ai/client";
import { PROGRAMMES } from "@/lib/programmes";
import { PageTitle } from "@/components/ui";
import { WriteForm } from "./WriteForm";

export const metadata = { title: "Write a post" };
export const maxDuration = 60;

export default async function WritePage() {
  const user = await requireUser({ finalYear: true });
  return (
    <>
      <PageTitle
        eyebrow="For seniors"
        title="Write a"
        mark="post"
        lead="Paste your notes the way you'd send them to a junior on WhatsApp. The AI sorts them into sections, you check them, and the placement cell reviews the post before it goes live."
      />
      <WriteForm
        aiOn={aiEnabled()}
        defaultProgramme={user.programme_code ?? ""}
        programmes={PROGRAMMES.filter((p) => p.status === "live").map((p) => ({ code: p.code, name: p.name }))}
        userName={user.name}
      />
    </>
  );
}
