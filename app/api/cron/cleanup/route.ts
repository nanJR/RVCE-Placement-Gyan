import { NextResponse, type NextRequest } from "next/server";
import { query } from "@/lib/db";

// Runs daily (see vercel.json). Deletes resume data past its expiry date.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return new NextResponse("Unauthorized", { status: 401 });
  const rows = await query<{ user_id: string }>("delete from resume_profiles where expires_at < now() returning user_id");
  return NextResponse.json({ deleted: rows.length });
}
