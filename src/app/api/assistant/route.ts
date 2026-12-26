import { QUICK, answer, quick, type Quick } from "@/lib/assistant/engine";
import { allowed, parseAsk } from "@/lib/assistant/guard";
import { knowledge } from "@/lib/assistant/knowledge";
import { aiStatus, generate, grounded, redact, systemPrompt } from "@/lib/assistant/provider";
import type { Reply } from "@/lib/assistant/types";

export const maxDuration = 30;
const headers = { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" };
const fail = (status: number, code: string) => Response.json({ type: "error", code }, { status, headers: { "cache-control": "no-store", ...(status === 429 ? { "retry-after": "60" } : {}) } });

/** Tells the chat window the service is up, and whether a language model is connected. */
export const GET = () => Response.json({ online: true, ai: aiStatus().ready }, { headers: { "cache-control": "no-store" } });

/** One JSON object per line: any number of "delta" lines, then one "reply" line that replaces them. */
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== req.headers.get("host")) return fail(403, "origin");
  const who = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  if (!allowed(who)) return fail(429, "busy");
  const raw = await req.text().catch(() => "");
  if (raw.length > 12_000) return fail(413, "size");
  let ask: ReturnType<typeof parseAsk> = null;
  try { ask = parseAsk(JSON.parse(raw)); } catch { /* handled below */ }
  if (!ask) return fail(400, "input");
  const { message, action, lang, context, history } = ask;

  const line = (o: unknown) => new TextEncoder().encode(`${JSON.stringify(o)}\n`);
  try {
    if (action) {
      if (!QUICK.includes(action as Quick)) return fail(400, "input");
      return new Response(line({ type: "reply", reply: await quick(action as Quick, lang, knowledge) }), { headers });
    }
    const plan = await answer(message, lang, context, knowledge);
    if ("reply" in plan) return new Response(line({ type: "reply", reply: plan.reply }), { headers });
    if (!aiStatus().ready) return new Response(line({ type: "reply", reply: plan.plain }), { headers });

    const stop = AbortSignal.any([req.signal, AbortSignal.timeout(20_000)]);
    const turns = [...history, { role: "user" as const, text: message }].map((t) => ({ ...t, text: redact(t.text) }));
    // Providers expect the conversation to open with the visitor.
    while (turns[0].role !== "user") turns.shift();
    const body = new ReadableStream({
      async start(out) {
        let text = "";
        let reply: Reply = plan.plain;
        try {
          for await (const piece of grounded(generate(systemPrompt(lang, plan.passages), turns, stop), `${plan.passages.map((p) => p.text).join(" ")} ${message}`)) { text += piece; out.enqueue(line({ type: "delta", text: piece })); }
          if (text.trim()) reply = { kind: "ai", text: text.trim(), sources: [...new Map(plan.passages.map((p) => [p.url, { label: p.title, url: p.url, checked: p.checked }])).values()].slice(0, 3), context };
        } catch (e) {
          // The verified answer replaces whatever was streamed. The log never carries the question or the key.
          if (!req.signal.aborted) console.error("assistant:", e instanceof Error ? e.message.slice(0, 80) : "failed");
        }
        try { out.enqueue(line({ type: "reply", reply })); out.close(); } catch { /* the visitor pressed stop */ }
      },
    });
    return new Response(body, { headers });
  } catch (e) {
    console.error("assistant:", e instanceof Error ? e.message.slice(0, 80) : "failed");
    return fail(500, "server");
  }
}
