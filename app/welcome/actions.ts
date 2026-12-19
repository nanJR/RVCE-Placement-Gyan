"use server";

import { redirect } from "next/navigation";
import { currentUser, homeFor, setProfile } from "@/lib/auth";
import { PROGRAMMES } from "@/lib/programmes";

export async function saveProfile(formData: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const programme = String(formData.get("programme") || "");
  const batch = Number(formData.get("batch"));
  const consent = formData.get("consent") === "on";
  const valid = PROGRAMMES.some((p) => p.code === programme && p.status === "live") && batch >= 2020 && batch <= 2035;
  if (!valid || !consent) redirect("/welcome?error=1");
  await setProfile(user.id, programme, batch);
  redirect(homeFor({ role: user.role, batch }));
}
