-- 一盏灯 · 离线推送定时任务（部署好 push-reminders 函数、设置好 VAPID 密钥后再执行）
-- 用法：Supabase 控制台 → SQL Editor → 粘贴全部内容 → Run。可重复执行。

-- 让 Edge Function（service_role）有权限读写推送队列与在线状态表
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

create extension if not exists pg_cron;
create extension if not exists pg_net;

do $$
begin
  perform cron.unschedule('one-light-push-reminders');
exception when others then
  null;
end $$;

select cron.schedule(
  'one-light-push-reminders',
  '* * * * *',
  $$
  select net.http_post(
    url := 'https://przwafgipwbwhwnydjol.supabase.co/functions/v1/push-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', 'sb_publishable_MQzDKr96bpzGYCCPqRPVAw_VPoMvGAd'
    ),
    body := '{}'::jsonb
  );
  $$
);
