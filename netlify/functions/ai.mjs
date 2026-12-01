// Netlify Function: the site's AI assistant backend.
// The browser posts {input, json, images, tier}; this function calls an AI model and returns {text}.
//
// Credentials (nothing to paste into the code):
//  • Netlify AI Gateway injects GEMINI_API_KEY / GOOGLE_GEMINI_BASE_URL and ANTHROPIC_API_KEY / ANTHROPIC_BASE_URL
//    automatically after the first production deploy (usage is billed to the Netlify team's credits).
//  • Or set your own GEMINI_API_KEY (free key from Google AI Studio) in Site configuration → Environment variables;
//    Netlify then does not override it and no Netlify AI credits are used.
// Optional env vars: AI_PROVIDER = gemini | anthropic, AI_MODEL = model id, AI_ALLOWED_ORIGINS = comma-separated hosts.

const SYSTEM =
  "You are the AI assistant of an educational website about perception, thinking and speech " +
  "(psychology and teaching methodology) for pupils, parents, university students and teachers. " +
  "Follow the instructions in the user's message exactly, including the answer language and the output format. " +
  "Be accurate and kind; do not invent facts, authors or sources. You are not a doctor or therapist.";

const MAX_BODY = 3_000_000;      // bytes (text + up to 5 small images)
const MAX_TEXT = 140_000;        // characters of prompt text
const MAX_OUT = 4096;            // output tokens
const PER_MIN = 20, PER_DAY = 300; // per IP, per warm function instance (basic protection only)

const hits = new Map();
function limited(ip) {
  const now = Date.now(), h = (hits.get(ip) || []).filter((t) => now - t < 86_400_000);
  h.push(now); hits.set(ip, h);
  if (hits.size > 5000) hits.clear();
  return h.filter((t) => now - t < 60_000).length > PER_MIN || h.length > PER_DAY;
}

const json = (status, obj) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

function provider() {
  const p = (process.env.AI_PROVIDER || "").toLowerCase();
  if (p === "gemini" && process.env.GEMINI_API_KEY) return "gemini";
  if (p === "anthropic" && process.env.ANTHROPIC_API_KEY) return "anthropic";
  if (process.env.GEMINI_API_KEY) return "gemini";
  if (process.env.ANTHROPIC_API_KEY) return "anthropic";
  return null;
}

/* turn list → alternating user/assistant turns that start and end with the user */
function toTurns(input) {
  let turns = typeof input === "string" ? [{ role: "user", content: input }] : Array.isArray(input) ? input : [];
  turns = turns
    .filter((t) => t && (t.role === "user" || t.role === "assistant") && typeof t.content === "string" && t.content.trim())
    .map((t) => ({ role: t.role, content: t.content }));
  const out = [];
  for (const t of turns) {
    const last = out[out.length - 1];
    if (last && last.role === t.role) last.content += "\n\n" + t.content;
    else out.push({ ...t });
  }
  while (out.length && out[0].role !== "user") out.shift();
  while (out.length && out[out.length - 1].role !== "user") out.pop();
  return out;
}

async function callGemini(turns, images, wantJson) {
  const base = (process.env.GOOGLE_GEMINI_BASE_URL || "https://generativelanguage.googleapis.com").replace(/\/+$/, "");
  const model = process.env.AI_MODEL && !/^claude/i.test(process.env.AI_MODEL) ? process.env.AI_MODEL : "gemini-2.5-flash";
  const contents = turns.map((t, i) => {
    const parts = [{ text: t.content }];
    if (i === turns.length - 1) for (const im of images) parts.push({ inlineData: { mimeType: im.mime, data: im.data } });
    return { role: t.role === "assistant" ? "model" : "user", parts };
  });
  const generationConfig = { maxOutputTokens: MAX_OUT, temperature: wantJson ? 0.4 : 0.7 };
  if (wantJson) generationConfig.responseMimeType = "application/json";
  if (/^gemini-2\.5-flash/.test(model)) generationConfig.thinkingConfig = { thinkingBudget: 0 };
  const r = await fetch(`${base}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents, generationConfig }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw { status: r.status, message: j?.error?.message || "gemini error" };
  if (j?.promptFeedback?.blockReason) throw { status: 422, code: "refused" };
  const c = j?.candidates?.[0];
  if (c?.finishReason === "SAFETY") throw { status: 422, code: "refused" };
  const text = (c?.content?.parts || []).map((p) => p.text || "").join("");
  return { text, truncated: c?.finishReason === "MAX_TOKENS" };
}

async function callAnthropic(turns, images, wantJson) {
  const base = (process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com").replace(/\/+$/, "");
  const model = process.env.AI_MODEL && /^claude/i.test(process.env.AI_MODEL) ? process.env.AI_MODEL : "claude-haiku-4-5";
  const messages = turns.map((t, i) => {
    if (i !== turns.length - 1 || !images.length) return { role: t.role, content: t.content };
    return {
      role: t.role,
      content: [
        ...images.map((im) => ({ type: "image", source: { type: "base64", media_type: im.mime, data: im.data } })),
        { type: "text", text: t.content + (wantJson ? "\n\nReply with only valid JSON." : "") },
      ],
    };
  });
  if (wantJson && !images.length) messages[messages.length - 1].content += "\n\nReply with only valid JSON.";
  const r = await fetch(`${base}/v1/messages`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model, max_tokens: MAX_OUT, system: SYSTEM, messages }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw { status: r.status, message: j?.error?.message || "anthropic error" };
  const text = (j.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
  return { text, truncated: j.stop_reason === "max_tokens" };
}

export default async (req, context) => {
  const p = provider();

  if (req.method === "GET") return json(p ? 200 : 503, { ok: !!p, provider: p });
  if (req.method !== "POST") return json(405, { error: "method" });
  if (!p) return json(503, { error: "not_configured", message: "No AI credentials. Deploy to production once (AI Gateway) or set GEMINI_API_KEY." });

  // same-site use only (basic protection against other sites using this endpoint)
  const origin = req.headers.get("origin");
  if (origin) {
    const host = new URL(req.url).host, oh = new URL(origin).host;
    const allowed = (process.env.AI_ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (oh !== host && !allowed.includes(oh)) return json(403, { error: "forbidden" });
  }

  const ip = context?.ip || req.headers.get("x-nf-client-connection-ip") || "anon";
  if (limited(ip)) return json(429, { error: "rate_limited" });

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json(413, { error: "prompt_too_large" });
  let body;
  try { body = JSON.parse(raw); } catch { return json(400, { error: "invalid_request" }); }

  const turns = toTurns(body.input);
  if (!turns.length) return json(400, { error: "invalid_request" });
  if (turns.reduce((n, t) => n + t.content.length, 0) > MAX_TEXT) return json(413, { error: "prompt_too_large" });
  const images = (Array.isArray(body.images) ? body.images : [])
    .slice(0, 5)
    .filter((im) => im && /^image\/(jpeg|png|webp|gif)$/.test(im.mime) && typeof im.data === "string");

  const order = p === "gemini" ? ["gemini", "anthropic"] : ["anthropic", "gemini"];
  let lastErr = null;
  for (const prov of order) {
    if (prov === "gemini" && !process.env.GEMINI_API_KEY) continue;
    if (prov === "anthropic" && !process.env.ANTHROPIC_API_KEY) continue;
    try {
      const out = prov === "gemini" ? await callGemini(turns, images, !!body.json) : await callAnthropic(turns, images, !!body.json);
      if (!out.text.trim()) return json(502, { error: "empty_completion" });
      return json(200, { text: out.text, truncated: out.truncated, provider: prov });
    } catch (e) {
      lastErr = e;
      if (e?.code === "refused") return json(422, { error: "refused" });
      if (e?.status === 429) return json(429, { error: "rate_limited" });
      console.error(prov, e?.status, e?.message);
    }
  }
  return json(502, { error: "upstream_error", message: lastErr?.message || "" });
};

export const config = { path: "/api/ai" };
