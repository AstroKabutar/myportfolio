import { NextResponse } from "next/server";
import { systemPrompt } from "@/lib/persona";

// Bedrock Converse over HTTPS with a Bedrock API key (bearer token), so no
// AWS SDK or IAM role is needed on Amplify/Vercel. Everything is set by env:
//   BEDROCK_API_KEY   required, the Bedrock API key (job/cheap-infra, AWS_Services/bedrock)
//   BEDROCK_REGION    default ap-south-1
//   BEDROCK_MODEL_ID  default google.gemma-3-4b-it
//   BEDROCK_ENDPOINT  optional override of https://bedrock-runtime.<region>.amazonaws.com
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_TURNS = 10; // messages of history sent to the model
const MAX_CHARS = 500; // per visitor message
const MAX_OUTPUT_TOKENS = 300;
const RATE_LIMIT = 10; // requests per IP per window
const RATE_WINDOW_MS = 60_000;

type ChatMessage = { role: "user" | "assistant"; content: string };
type ConverseMessage = { role: "user" | "assistant"; content: { text: string }[] };

// Best effort only: each serverless instance keeps its own counts. It stops a
// single tab from hammering the key; real abuse protection is the IAM scope
// on the key plus an AWS Budgets alert (see README).
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > RATE_LIMIT;
}

function parseMessages(body: unknown): ChatMessage[] | null {
  if (!body || typeof body !== "object" || !Array.isArray((body as { messages?: unknown }).messages)) return null;
  const raw = (body as { messages: unknown[] }).messages;
  const out: ChatMessage[] = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const text = content.trim();
    if (!text) continue;
    if (role === "user" && text.length > MAX_CHARS) return null;
    out.push({ role, content: text.slice(0, 4000) });
  }
  // Keep the newest turns, starting on a user message and ending on one.
  let recent = out.slice(-MAX_TURNS);
  while (recent.length && recent[0].role !== "user") recent = recent.slice(1);
  if (!recent.length || recent[recent.length - 1].role !== "user") return null;
  return recent;
}

// Converse wants strictly alternating roles; merge any repeats.
function toConverse(messages: ChatMessage[]): ConverseMessage[] {
  const out: ConverseMessage[] = [];
  for (const m of messages) {
    const last = out[out.length - 1];
    if (last && last.role === m.role) last.content[0].text += `\n${m.content}`;
    else out.push({ role: m.role, content: [{ text: m.content }] });
  }
  return out;
}

async function converse(messages: ConverseMessage[], inlineSystem: boolean) {
  const region = process.env.BEDROCK_REGION || "ap-south-1";
  const model = process.env.BEDROCK_MODEL_ID || "google.gemma-3-4b-it";
  const base = (process.env.BEDROCK_ENDPOINT || `https://bedrock-runtime.${region}.amazonaws.com`).replace(/\/+$/, "");
  const system = systemPrompt();

  let msgs = messages;
  if (inlineSystem) {
    // For models that reject a system block: put the instructions in front
    // of the first visitor message instead.
    msgs = messages.map((m, i) => (i === 0 ? { ...m, content: [{ text: `${system}\n\nVisitor: ${m.content[0].text}` }] } : m));
  }

  return fetch(`${base}/model/${encodeURIComponent(model)}/converse`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${process.env.BEDROCK_API_KEY}`,
    },
    body: JSON.stringify({
      ...(inlineSystem ? {} : { system: [{ text: system }] }),
      messages: msgs,
      inferenceConfig: { maxTokens: MAX_OUTPUT_TOKENS, temperature: 0.4 },
    }),
    signal: AbortSignal.timeout(25_000),
  });
}

export async function POST(req: Request) {
  if (!process.env.BEDROCK_API_KEY) {
    return NextResponse.json({ error: "Chat isn't set up yet." }, { status: 503 });
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many questions at once. Try again in a minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  const messages = parseMessages(body);
  if (!messages) {
    return NextResponse.json({ error: `Send a question of up to ${MAX_CHARS} characters.` }, { status: 400 });
  }

  try {
    const converseMessages = toConverse(messages);
    let res = await converse(converseMessages, false);
    if (res.status === 400) {
      const detail = await res.text();
      if (/system/i.test(detail)) res = await converse(converseMessages, true);
      else {
        console.error("bedrock 400", detail.slice(0, 500));
        return NextResponse.json({ error: "I couldn't answer that one." }, { status: 502 });
      }
    }
    if (!res.ok) {
      console.error("bedrock error", res.status, (await res.text()).slice(0, 500));
      return NextResponse.json({ error: "The chat is having trouble right now." }, { status: 502 });
    }
    const data = (await res.json()) as { output?: { message?: { content?: { text?: string }[] } } };
    const reply = (data.output?.message?.content ?? [])
      .map((c) => c.text ?? "")
      .join("")
      .trim();
    if (!reply) return NextResponse.json({ error: "I couldn't answer that one." }, { status: 502 });
    return NextResponse.json({ reply });
  } catch (err) {
    console.error("bedrock request failed", err);
    return NextResponse.json({ error: "The chat is having trouble right now." }, { status: 502 });
  }
}
