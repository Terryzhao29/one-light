/* =========================================================
   一盏灯 · 云端配置

   填好下面两个值，应用会自动从「本地模式」切换到「云端模式」：
   真邮箱验证码、真实在线人数、留言、云端工时记录。

   去哪里找（Supabase 控制台）：
   - Project URL：Project Settings → Data API → Project URL
   - anon key：  Project Settings → API Keys → anon public

   这两个都是公开值，放在前端是安全的（权限由数据库 RLS 控制）。
   ========================================================= */

window.ONE_LIGHT_CONFIG = {
  supabaseUrl: "https://przwafgipwbwhwnydjol.supabase.co",
  supabaseAnonKey: "sb_publishable_MQzDKr96bpzGYCCPqRPVAw_VPoMvGAd",
  // Web Push 公钥（离线推送用；私钥只存在 Supabase Edge Function 的密钥里）
  vapidPublicKey: "BO19oLJv4TjCpS3-EzHZm9H5zunp4hfy2T9mXUO-uXWuXoFOhudu1b31uLe2gpE7y8z8HSzh-Iu0sHO9GX_yy7Q"
};
