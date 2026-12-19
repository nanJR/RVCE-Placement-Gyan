"use server";

import { redirect } from "next/navigation";
import { demoLoginEnabled, homeFor, startSession } from "@/lib/auth";
import { one } from "@/lib/db";

const DEMO_IDS: Record<string, string> = { junior: "demo-junior", final: "demo-student", admin: "demo-admin" };

export async function demoSignIn(formData: FormData) {
  if (!demoLoginEnabled()) redirect("/login");
  const id = DEMO_IDS[String(formData.get("account"))] ?? "demo-junior";
  const user = await one<{ id: string; email: string; name: string; role: "student" | "admin"; batch: number | null }>(
    "select id, email, name, role, batch from users where id = $1",
    [id],
  );
  if (!user) redirect("/login?error=demo");
  await startSession({ uid: user.id, email: user.email, name: user.name });
  redirect(homeFor(user));
}
