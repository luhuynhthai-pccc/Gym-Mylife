// Supabase Edge Function: ai-analyze
// Nhận đoạn nhật ký từ app, kiểm tra tài khoản (đã duyệt + được bật AI + còn lượt trong ngày),
// rồi gọi Claude API. Khóa API nằm ở máy chủ (secret ANTHROPIC_API_KEY), không lộ ra trình duyệt.
//
// Secrets cần đặt (Supabase → Edge Functions → Secrets):
//   ANTHROPIC_API_KEY  (bắt buộc)  khóa API từ console.anthropic.com
//   AI_MODEL           (tùy chọn)  mặc định claude-sonnet-5-5
//   AI_DAILY_LIMIT     (tùy chọn)  số lần phân tích mỗi người mỗi ngày, mặc định 10
//   ALLOWED_ORIGIN     (tùy chọn)  ví dụ https://ten-ban.github.io  (mặc định cho phép mọi nguồn)

import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") ?? "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  try {
    const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (!apiKey) return json({ error: "not_configured" }, 500);

    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });

    const { data: { user } } = await sb.auth.getUser();
    if (!user) return json({ error: "not_signed_in" }, 401);

    const { data: prof } = await sb.from("profiles").select("status, ai_enabled").eq("id", user.id).single();
    if (!prof || prof.status !== "approved" || !prof.ai_enabled) return json({ error: "ai_not_enabled" }, 403);

    const { prompt } = await req.json().catch(() => ({ prompt: null }));
    if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 60000) return json({ error: "bad_prompt" }, 400);

    const { data: used, error: usageErr } = await sb.rpc("ai_use_today");
    if (usageErr) return json({ error: "usage" }, 500);
    const limit = Number(Deno.env.get("AI_DAILY_LIMIT") ?? "10");
    if (Number(used) > limit) return json({ error: "rate_limited" }, 429);

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: Deno.env.get("AI_MODEL") ?? "claude-sonnet-5-5",
        max_tokens: 2000,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return json({ error: "upstream", detail: d?.error?.message ?? r.status }, 502);

    const text = (d.content ?? [])
      .filter((c: { type: string }) => c.type === "text")
      .map((c: { text: string }) => c.text)
      .join("\n");
    return json({ text, truncated: d.stop_reason === "max_tokens" });
  } catch (_e) {
    return json({ error: "server" }, 500);
  }
});
