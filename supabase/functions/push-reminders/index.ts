// 一盏灯 · 离线推送提醒（Supabase Edge Function）
// 由 pg_cron 每分钟调用一次：查出到点的提醒，用 Web Push 推给已订阅的设备。
// 如果用户此刻正开着网页（presence 心跳在 2 分钟内），跳过推送，交给页面里的本地提醒。

import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json(obj: unknown, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...CORS },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const vapidPublic = Deno.env.get("VAPID_PUBLIC_KEY") || "";
  const vapidPrivate = Deno.env.get("VAPID_PRIVATE_KEY") || "";
  const vapidSubject = Deno.env.get("VAPID_SUBJECT") || "mailto:admin@example.com";

  if (!vapidPublic || !vapidPrivate) {
    return json({ ok: false, error: "VAPID keys not configured" }, 500);
  }

  webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);
  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const nowIso = new Date().toISOString();
  const { data: due, error } = await supabase
    .from("push_reminders")
    .select("id, user_id, kind, remind_at, title, body")
    .eq("sent", false)
    .lte("remind_at", nowIso)
    .order("remind_at", { ascending: true })
    .limit(100);

  if (error) return json({ ok: false, error: error.message }, 500);

  let sent = 0, skipped = 0, failed = 0, removed = 0;

  for (const rem of due || []) {
    const { data: pres } = await supabase
      .from("presence")
      .select("last_seen")
      .eq("user_id", rem.user_id)
      .maybeSingle();
    const lastSeen = pres && pres.last_seen ? Date.parse(pres.last_seen) : 0;
    const pageOpen = Date.now() - lastSeen < 2 * 60 * 1000;

    if (pageOpen) {
      // 页面开着，本地提醒已经会弹，不重复推送
      skipped++;
      await supabase.from("push_reminders").update({ sent: true }).eq("id", rem.id);
      continue;
    }

    const { data: subs } = await supabase
      .from("push_subscriptions")
      .select("endpoint, p256dh, auth")
      .eq("user_id", rem.user_id);

    if (!subs || !subs.length) {
      await supabase.from("push_reminders").update({ sent: true }).eq("id", rem.id);
      continue;
    }

    const payload = JSON.stringify({
      title: rem.title || "一盏灯",
      body: rem.body || "",
      tag: `one-light-${rem.kind}-${rem.id}`,
      url: "./",
    });

    for (const s of subs) {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          payload,
          { TTL: 600 },
        );
        sent++;
      } catch (e: any) {
        const code = e && (e.statusCode || e.status);
        if (code === 404 || code === 410) {
          // 订阅已失效，删掉
          await supabase.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
          removed++;
        } else {
          failed++;
          console.warn("web push failed", code, e && e.message);
        }
      }
    }
    await supabase.from("push_reminders").update({ sent: true }).eq("id", rem.id);
  }

  // 清理 7 天前已发送的提醒记录
  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  await supabase.from("push_reminders").delete().eq("sent", true).lt("created_at", weekAgo);

  return json({ ok: true, due: (due || []).length, sent, skipped, failed, removed });
});
