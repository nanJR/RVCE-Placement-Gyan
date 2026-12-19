import { requireUser } from "@/lib/auth";
import { aiEnabled } from "@/lib/ai/client";
import { PROGRAMMES } from "@/lib/programmes";
import { PageTitle } from "@/components/ui";
import { JdForm } from "./JdForm";

export const metadata = { title: "Add a drive" };
export const maxDuration = 60;

export default async function NewDrivePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireUser({ admin: true });
  const { error } = await searchParams;
  return (
    <>
      <PageTitle eyebrow="Placement cell" title="Add a" mark="drive" lead="Paste the JD or upload its PDF. The AI fills in the eligibility rules and skills; you check every field before students see it." />
      {error && <p role="alert" className="mb-4 font-semibold text-[var(--rose)]">Add the company, role and at least one eligible programme.</p>}
      <JdForm aiOn={aiEnabled()} programmes={PROGRAMMES.filter((p) => p.status === "live").map((p) => ({ code: p.code, name: p.name }))} />
    </>
  );
}
