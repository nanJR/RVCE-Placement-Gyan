"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { extractJd, type JdDraft } from "@/lib/ai/jd";
import { pdfToText } from "@/lib/ai/resume";
import { PROGRAMMES } from "@/lib/programmes";
import { canonical } from "@/lib/skills";

const admin = () => requireUser({ admin: true });

export async function reviewPost(id: number, formData: FormData) {
  await admin();
  const decision = formData.get("decision") === "publish" ? "published" : "rejected";
  await query("update posts set status = $2 where id = $1", [id, decision]);
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function setProgrammeStatus(code: string, formData: FormData) {
  await admin();
  const status = formData.get("status") === "live" ? "live" : "coming_soon";
  await query("update programmes set status = $2 where code = $1", [code, status]);
  revalidatePath("/admin");
}

export async function setDriveStatus(id: number, formData: FormData) {
  await admin();
  if (formData.get("delete") === "1") await query("delete from drives where id = $1", [id]);
  else await query("update drives set status = $2 where id = $1", [id, formData.get("status") === "published" ? "published" : "draft"]);
  revalidatePath("/admin");
  revalidatePath("/placements");
}

export async function readJd(formData: FormData): Promise<{ draft?: JdDraft; error?: string }> {
  await admin();
  let text = String(formData.get("text") ?? "");
  const file = formData.get("file");
  if (file instanceof File && file.size > 0) {
    if (file.size > 4 * 1024 * 1024) return { error: "That PDF is over 4 MB." };
    try {
      text = await pdfToText(new Uint8Array(await file.arrayBuffer()));
    } catch {
      return { error: "Couldn't read that PDF. Paste the JD text instead." };
    }
  }
  if (text.trim().length < 80) return { error: "Paste the full job description, or upload the JD PDF." };
  return { draft: await extractJd(text.slice(0, 30000)) };
}

export async function saveDrive(formData: FormData) {
  await admin();
  const list = (k: string) => [...new Set(String(formData.get(k) ?? "").split(",").map((s) => s.trim()).filter(Boolean).map(canonical))];
  const live = new Set(PROGRAMMES.filter((p) => p.status === "live").map((p) => p.code));
  const allowed = formData.getAll("programmes").map(String).filter((c) => live.has(c));
  const company = String(formData.get("company") ?? "").trim();
  const role = String(formData.get("role") ?? "").trim();
  const minCgpa = String(formData.get("min_cgpa") ?? "").trim();
  if (!company || !role || !allowed.length) redirect("/admin/drives/new?error=1");

  await query(
    `insert into drives (company, role, category, offer_type, ctc_band, drive_date, min_cgpa, max_backlogs, allowed_programmes, must_have, nice_to_have, summary, status)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11::jsonb, $12, $13)`,
    [
      company,
      role,
      formData.get("category") === "Internship" ? "Internship" : "Placement",
      ["Dream", "Open Dream"].includes(String(formData.get("offer_type"))) ? formData.get("offer_type") : "Regular",
      String(formData.get("ctc_band") ?? "").trim() || null,
      String(formData.get("drive_date") ?? "") || null,
      minCgpa ? Number(minCgpa) : null,
      Math.max(0, Number(formData.get("max_backlogs") ?? 0) || 0),
      JSON.stringify(allowed),
      JSON.stringify(list("must_have")),
      JSON.stringify(list("nice_to_have")),
      String(formData.get("summary") ?? "").trim() || null,
      formData.get("publish") === "1" ? "published" : "draft",
    ],
  );
  revalidatePath("/admin");
  revalidatePath("/placements");
  redirect("/admin?tab=drives");
}
