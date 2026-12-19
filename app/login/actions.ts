"use server";

import { redirect } from "next/navigation";
import { demoLoginEnabled, homeFor, startSession } from "@/lib/auth";
import { one } from "@/lib/db";
import { dummyHash, verifyPassword } from "@/lib/password";

const ROLES = new Set(["junior", "final", "admin"]);

export async function passwordSignIn(formData: FormData) {
  const as = ROLES.has(String(formData.get("as"))) ? String(formData.get("as")) : "junior";
  if (!demoLoginEnabled()) redirect("/login");
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  if (!email || !password) redirect(`/login?as=${as}&error=missing`);

  const user = await one<{ id: string; email: string; name: string; role: "student" | "admin"; batch: number | null; password_hash: string | null }>(
    "select id, email, name, role, batch, password_hash from users where lower(email) = $1",
    [email],
  );
  const ok = await verifyPassword(password, user?.password_hash ?? (await dummyHash()));
  if (!user || !user.password_hash || !ok) redirect(`/login?as=${as}&error=creds`);

  await startSession({ uid: user.id, email: user.email, name: user.name });
  redirect(homeFor(user));
}
