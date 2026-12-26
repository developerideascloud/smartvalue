import type { Context, Lang, Turn } from "./types.ts";
const WINDOW = 60_000, LIMIT = 20;
const hits = new Map<string, number[]>();
/** A sliding window for each visitor, kept in this server's memory. */
export function allowed(who: string, now = Date.now()) {
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v.at(-1)! > WINDOW) hits.delete(k);
  const recent = (hits.get(who) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return false;
  hits.set(who, [...recent, now]);
  return true;
}
export type Ask = { message: string; action: string | null; lang: Lang; context: Context; history: Turn[] };
/** Accepts only the shape the chat window sends. */
export function parseAsk(body: unknown): Ask | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const message = typeof b.message === "string" ? b.message.normalize("NFC").replace(/[\u0000-\u001f\u007f]/g, " ").trim() : "";
  const action = typeof b.action === "string" ? b.action : null;
  if ((!message && !action) || message.length > 500 || (b.lang !== "en" && b.lang !== "hi")) return null;
  const c = (b.context && typeof b.context === "object" ? b.context : {}) as Record<string, unknown>;
  const products = Array.isArray(c.products) ? c.products.filter((x): x is string => typeof x === "string" && /^[\w-]{2,100}$/.test(x)).slice(0, 20) : [];
  const topic = (["product", "branch", "compare"] as const).find((t) => t === c.topic);
  const history = (Array.isArray(b.history) ? b.history : []).slice(-6).flatMap((t): Turn[] => (t && (t.role === "user" || t.role === "assistant") && typeof t.text === "string" ? [{ role: t.role, text: t.text.slice(0, 400) }] : []));
  return { message, action, lang: b.lang, context: { ...(products.length ? { products } : {}), ...(topic ? { topic } : {}) }, history };
}
