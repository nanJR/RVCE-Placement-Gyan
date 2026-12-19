import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { PROGRAMMES } from "@/lib/programmes";
import { Logo } from "@/components/Logo";
import { Button, Field, Select } from "@/components/ui";
import { saveProfile } from "./actions";

export const metadata = { title: "Welcome" };

export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const { error } = await searchParams;
  const year = new Date().getFullYear();
  const batches = Array.from({ length: 6 }, (_, i) => year - 1 + i);

  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-10">
      <div className="mb-6"><Logo /></div>
      <form action={saveProfile} className="rounded-xl border-2 border-line bg-surface p-6 shadow-flat-lg">
        <h1 className="text-2xl font-bold">{user.consent_at ? "Your profile" : `Welcome, ${user.name.split(" ")[0]}`}</h1>
        <p className="mt-1 text-muted">Two details so search and company eligibility work for you.</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_140px]">
          <Field label="Programme">
            <Select name="programme" required defaultValue={user.programme_code ?? ""}>
              <option value="" disabled>Choose your programme</option>
              {PROGRAMMES.map((p) => (
                <option key={p.code} value={p.code} disabled={p.status !== "live"}>
                  {p.degree} {p.name}{p.status !== "live" ? " (coming soon)" : ""}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Graduating in">
            <Select name="batch" required defaultValue={String(user.batch ?? year + 1)}>
              {batches.map((b) => <option key={b}>{b}</option>)}
            </Select>
          </Field>
        </div>

        <div className="mt-6 rounded-lg border-2 border-line-soft bg-surface-2 p-4 text-sm">
          <p className="mb-2 font-semibold">What we store, and for how long</p>
          <ul className="list-disc space-y-1 pl-5 text-muted">
            <li>Your name, college email, programme and batch, to show you the right posts and drives.</li>
            <li>If you upload a resume: only the skills, CGPA and project titles read from it. The PDF itself is never saved.</li>
            <li>Contact details are removed from resume text before it goes to the AI model, and the AI provider does not train on it.</li>
            <li>Resume data is deleted automatically 30 days after upload, or straight away when you click Delete.</li>
            <li>Resumes are never shared with companies or other students.</li>
          </ul>
          <label className="mt-3 flex items-start gap-2.5 font-semibold">
            <input type="checkbox" name="consent" required defaultChecked={Boolean(user.consent_at)} className="mt-0.5 size-5 accent-[var(--primary)]" />
            I understand and agree.
          </label>
        </div>

        {error && <p role="alert" className="mt-3 text-sm font-semibold text-[var(--rose)]">Choose a programme and batch, and tick the box to continue.</p>}
        <Button type="submit" className="mt-5 w-full">Continue</Button>
      </form>
    </main>
  );
}
