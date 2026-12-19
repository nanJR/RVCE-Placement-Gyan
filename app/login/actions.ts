"use server";

import { redirect } from "next/navigation";
import { demoLoginEnabled, startSession } from "@/lib/auth";
import { one } from "@/lib/db";

export async function demoSignIn(formData: FormData) {
  if (!demoLoginEnabled()) redirect("/login");
  const id = formData.get("account") === "admin" ? "demo-admin" : "demo-student";
  const user = await one<{ id: string; email: string; name: string }>("select id, email, name from users where id = $1", [id]);
  if (!user) redirect("/login?error=demo");
  await startSession({ uid: user.id, email: user.email, name: user.name });
  redirect(id === "demo-admin" ? "/admin" : "/");
}
