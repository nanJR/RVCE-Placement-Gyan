"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { extractResume, pdfToText } from "@/lib/ai/resume";
import { tweakSuggestions, type Tweak } from "@/lib/ai/coach";
import { deleteProfile, getDrive, getProfile, saveProfile } from "@/lib/placements";
import { scoreDrive } from "@/lib/scoring";
import { query } from "@/lib/db";
import { SAMPLE_RESUME } from "@/lib/seed-data";

const MAX_BYTES = 4 * 1024 * 1024;

export type UploadState = { error?: string };

export async function uploadResume(_prev: UploadState, formData: FormData): Promise<UploadState> {
  const user = await requireUser({ finalYear: true });
  let text: string;
  let fileName: string;

  if (formData.get("sample") === "1") {
    text = SAMPLE_RESUME;
    fileName = "Sample_resume_IEM.pdf";
  } else {
    const file = formData.get("resume");
    if (!(file instanceof File) || file.size === 0) return { error: "Choose a PDF to upload." };
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return { error: "Upload a PDF. Export from Word or Google Docs with File > Download > PDF." };
    if (file.size > MAX_BYTES) return { error: "That file is over 4 MB. Resumes are usually under 1 MB; try exporting it again." };
    try {
      text = await pdfToText(new Uint8Array(await file.arrayBuffer()));
    } catch {
      return { error: "Couldn't read that PDF. If it's a scanned image, export the original document as PDF instead." };
    }
    if (text.replace(/\s/g, "").length < 200) return { error: "This PDF has almost no text in it, which usually means it's a scanned image. Upload a PDF exported from the original document." };
    fileName = file.name.slice(0, 120);
  }

  const { profile, method } = await extractResume(text, user.programme_code);
  await saveProfile(user.id, fileName, profile, method);
  revalidatePath("/placements");
  redirect("/placements");
}

export async function removeResume() {
  const user = await requireUser({ finalYear: true });
  await deleteProfile(user.id);
  revalidatePath("/placements");
  redirect("/placements");
}

export type CoachState = { tweaks?: Tweak[]; method?: "ai" | "rules"; error?: string };

export async function coach(driveId: number): Promise<CoachState> {
  const user = await requireUser({ finalYear: true });
  const [stored, drive] = await Promise.all([getProfile(user.id), getDrive(driveId)]);
  if (!stored || !drive) return { error: "Upload your resume first." };
  const fit = scoreDrive(stored.profile, drive, user.programme_code);
  return tweakSuggestions(stored.profile, drive, fit);
}

export async function markApplied(driveId: number, formData: FormData) {
  const user = await requireUser({ finalYear: true });
  const stored = await getProfile(user.id);
  if (!stored) return;
  if (formData.get("undo") === "1") {
    await query("delete from applications where user_id = $1 and drive_id = $2", [user.id, driveId]);
  } else {
    await query(
      `insert into applications (user_id, drive_id, file_name) values ($1, $2, $3)
       on conflict (user_id, drive_id) do update set file_name = excluded.file_name, created_at = now()`,
      [user.id, driveId, stored.file_name],
    );
  }
  revalidatePath(`/placements/${driveId}`);
  revalidatePath("/placements");
}
