import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { clearKnowledge } from "@/lib/assistant/knowledge";

const digest = (s: string) => createHash("sha256").update(s).digest();
/** Forgets everything read from smartvalue.biz, so the next question reads it again. Off until ASSISTANT_REFRESH_TOKEN is set. */
export function POST(req: Request) {
  const token = process.env.ASSISTANT_REFRESH_TOKEN;
  if (!token) return new Response(null, { status: 404 });
  if (!timingSafeEqual(digest(req.headers.get("authorization") ?? ""), digest(`Bearer ${token}`))) return new Response(null, { status: 401 });
  clearKnowledge();
  revalidateTag("products", "max");
  return Response.json({ refreshed: true });
}
