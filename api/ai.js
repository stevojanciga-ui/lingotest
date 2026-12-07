// Calls Claude for signed-in users only: reads vocabulary from photos and writes example sentences.
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@supabase/supabase-js";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT || 60);
const MEDIA = new Set(["image/jpeg", "image/png", "image/gif", "image/webp"]);

const SB_URL = process.env.SUPABASE_URL || "https://fpubxathnklmglnsmagv.supabase.co";
const SB_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || "sb_publishable_9A1aoFDdF4Ga6-iYVYtaXA_6f6ItI6N";

export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ error: "auth" });

  // Act as the signed-in user, so the usage counter is theirs.
  const sb = createClient(SB_URL, SB_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });
  const { data: who, error: authErr } = await sb.auth.getUser(token);
  if (authErr || !who?.user) return res.status(401).json({ error: "auth" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const prompt = String(body.prompt || "").slice(0, 8000);
  const images = (Array.isArray(body.images) ? body.images : []).slice(0, 4)
    .filter((i) => i && typeof i.data === "string" && i.data.length < 3_000_000)
    .map((i) => ({ type: "image", source: { type: "base64", media_type: MEDIA.has(i.type) ? i.type : "image/jpeg", data: i.data } }));
  if (!prompt) return res.status(400).json({ error: "prompt" });

  const { data: used, error: usageErr } = await sb.rpc("bump_ai_usage");
  if (usageErr) return res.status(500).json({ error: "usage" });
  if (used > DAILY_LIMIT) return res.status(429).json({ error: "daily_limit" });

  try {
    const msg = await client.beta.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 16000,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: "You are the helper inside Slovíčkovo, a vocabulary trainer for Slovak schoolchildren. Only help with language-learning content. Always answer with the JSON the user asks for and nothing else.",
      messages: [{ role: "user", content: [...images, { type: "text", text: prompt }] }],
    });
    if (msg.stop_reason === "refusal") return res.status(422).json({ error: "refused" });
    const text = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("");
    return res.status(200).json({ text });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return res.status(429).json({ error: "rate_limited" });
    console.error(e);
    return res.status(502).json({ error: "ai_failed" });
  }
}
