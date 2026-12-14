# 一盏灯

给还在屏幕前的你。一个极简黑白灰的上班陪伴工具。

**第一步原型**已跑通完整流程。默认是本地模式（数据存在浏览器里）；
在 `config.js` 填入 Supabase 的两个值后，自动切换为**云端模式**：真邮箱验证码、真实在线人数、留言、云端工时记录。

## 现在的流程

1. 打开页面 → 登录（邮箱 + 验证码）
2. 首次登录 → 设置**用户名、工作地点**、上班/下班时间、午休时间、休息提醒间隔、提示音
   （时间用滚轮选择，不用手动输入）
3. 点击「开始工作」→ 开始累计工时
4. 到达午休时间 / 每 N 小时 → 页面内轻提示（可开提示音）
5. 点击「午休」→ 计时暂停；「结束午休」→ 继续累计
6. 点击「下班」→ 显示今日工时
7. 「领取今日份的糖」→ 一幅线条小画 + 一句好话
8. 给今天最晚下班的人写一句话，或把糖送给他
9. 顶部右侧显示**累计得到的糖果数**
10. 页面右侧是**工作时长排行榜**（日 / 月 / 年，前 100 名，前十可见，其余滚动）
11. 右上角「菜单」→ 用户名与工作地点、今日工时、累计糖果、最近 7 天记录、收到的留言、**历史记录与导出 CSV**、修改作息、退出登录
12. 页面底部 / 菜单 → 意见与反馈

其他已实现的小功能：
- 到设定的下班时间也会提醒一次；可在「修改作息」里开启**系统通知**（页面在后台时也能弹出）
- 到点提醒 / 久坐提醒 / 午休提醒，提示音可选
- 「修改作息」里可勾选**在排行榜中隐藏我**、**30 分钟无操作自动暂停**（防挂机）
- 支持**跨夜班**作息（例如 22:00 上班、次日 06:00 下班）
- 累计糖果 = 自己领的糖 + 别人送的糖（送出本身不扣自己的）
- 菜单里有**隐私说明**与**删除我的数据**
- 留言 10 分钟最多 10 条、反馈 1 小时最多 5 条（服务端限流）
- 未读留言在「菜单」按钮上有小圆点，每 45 秒自动检查一次
- 最近 7 天柱状图可点击查看每天具体时长
- 下班后可点「生成分享图」：生成 1080×1440 的今日总结/糖卡片图片（手机长按保存、电脑一键保存），并可复制分享文案
- 支持「添加到主屏幕」（PWA，`manifest.json` + `sw.js`），断网时可打开最近缓存的页面
- 匿名访问统计：`analytics_events` 表记录 visit / login / start_work / claim_candy / share_card（不记 IP），只允许写入，在 Supabase SQL Editor 里查询
- SEO：`robots.txt`、`sitemap.xml`、canonical、结构化数据（JSON-LD）

配色随时间切换：**7:00–18:00 白底黑字，18:00–次日 7:00 黑底白字**。

## 本地运行

直接双击 `index.html`，或：

```bash
cd ~/one-light
python3 -m http.server 8080
# 打开 http://localhost:8080
```

## 用 VS Code 打开

```bash
code ~/one-light
```

想改：

- 开场白：`app.js` 的 `GREETINGS`
- 下班后的句子：`app.js` 的 `DONE_LINES`
- 每天的糖：`app.js` 的 `SUGAR`
- 小图案：`app.js` 的 `ARTS`
- 「最晚下班的人」称呼：`app.js` 的 `LATE_HANDLES`
- 配色与排版：`styles.css` 顶部的 CSS 变量

## 预览参数

方便调试和截图：

- `?t=21:30` 固定时间为 21:30（看夜间配色）
- `?local=1` 强制本地模式（调试 / 自动化测试用）
- `?demo=work` 直接进入「工作中」界面
- `?demo=done` 直接进入「已下班、未领糖」
- `?demo=candy` 直接进入「已领糖、可留言」
- `?demo=setup` 直接进入作息设置
- `&still=1` 关闭所有动画

## 第一步的模拟部分（接后端后替换）

| 现在的样子 | 接后端后 |
|---|---|
| 验证码直接显示在页面上 | 真的发到邮箱（Supabase Auth） |
| 在线人数按作息曲线模拟 | 真实心跳统计 |
| 「最晚下班的人」按日期模拟 | 全站真实最晚下班记录 |
| 留言只存在自己浏览器 | 存进数据库，对方能看到 |
| 数据仅本机、清除浏览器即丢失 | 账号云端同步，多设备可用 |

## 部署

纯静态，零依赖，可先部署看效果：

- **Vercel**：`npx vercel`，目录选当前文件夹
- **Cloudflare Pages**：把文件夹拖进控制台
- **GitHub Pages**：推到仓库，Settings → Pages 选根目录

注意：第一步的「账号」只是本地身份，部署后任何人输入任意邮箱都能进，仅用于演示体验。
接完 Supabase 才是真账号。

## 第二步：接上 Supabase（云端模式）

代码已经写好，建表、填配置、改模板即可。

### 1. 建表

Supabase 控制台 → **SQL Editor** → New query → 粘贴 `schema.sql` 全部内容 → **Run**。
（可重复执行，不会丢数据。）

> 更新提示（2026-12）：`schema.sql` 里的 `latest_worker`、`leaderboard` 两个函数做过修正，并新增了留言/反馈限流与「删除我的数据」权限。已部署过的项目请到 Supabase → SQL Editor **重新执行一次 `schema.sql`**（可重复执行，不会丢数据）。

### 2. 填配置

- **Project Settings → Data API** → 复制 Project URL
- **Project Settings → API Keys** → 复制 anon public key

填进 `config.js`：

```js
window.ONE_LIGHT_CONFIG = {
  supabaseUrl: "https://xxxx.supabase.co",
  supabaseAnonKey: "eyJ..."
};
```

### 3. 改邮件模板（让邮件里显示 6 位验证码）

Supabase 控制台 → **Authentication → Email Templates → Magic Link**，
把正文改成包含 `{{ .Token }}`，例如：

```html
<p>你的验证码是：<strong>{{ .Token }}</strong></p>
<p>10 分钟内有效。</p>
```

保存。这样登录页填的是数字验证码，而不是点链接。

### 4. 说明

- 默认邮件服务每小时发送次数有限，自己测试够用；正式上线建议在 Authentication → SMTP 接 Resend / SendGrid。
- 云端模式下，在线人数只统计**真实点击过「开始工作」且 90 秒内有心跳**的人。
- 数据权限由 `schema.sql` 里的 RLS 控制，每个人只能读写自己的数据；「在线人数」和「最晚下班的人」通过两个安全函数统计。
- 不填 anon key 时，应用自动保持本地模式，一切照旧。

### 切换后变成真的

| 本地模式 | 云端模式 |
|---|---|
| 验证码显示在页面上 | 真发到邮箱 |
| 在线人数模拟 | 真实心跳统计 |
| 最晚下班的人模拟 | 全站真实记录 |
| 留言只存本机 | 对方能在「菜单 → 收到的留言」里看到 |
| 换设备数据不互通 | 云端同步 |

## 离线推送（Web Push）

手机锁屏、或网页完全关闭后，到点也能收到系统通知。代码已经写好，需要一次性部署：

1. **先在 SQL Editor 重新执行一次 `schema.sql`**（新增了 `push_subscriptions`、`push_reminders` 两张表）。
2. **部署 Edge Function 并设置 VAPID 密钥**（需要 Supabase CLI，首次会要求浏览器登录）：
   ```bash
   cd ~/one-light
   npx supabase login
   npx supabase secrets set --env-file supabase/.env --project-ref przwafgipwbwhwnydjol
   npx supabase functions deploy push-reminders --project-ref przwafgipwbwhwnydjol --no-verify-jwt
   ```
   - `supabase/.env` 里是生成好的 VAPID 公钥/私钥（已加入 `.gitignore`，不会提交到 GitHub）。
   - 公钥已经填在 `config.js` 的 `vapidPublicKey`。
3. **开启定时调用**：把 `supabase/push-cron.sql` 的内容贴进 SQL Editor 执行一次（pg_cron 每分钟调用一次函数；如果提示没有 pg_cron / pg_net，先去 Database → Extensions 里启用它们）。
4. **在网页上开启**：菜单 →「修改作息」→ 勾选「系统通知（后台/离线也提醒）」→ 保存并允许通知权限。
   - 之后每次开始工作/午休/继续工作，网页会把当天剩余的提醒时间写入 `push_reminders`。
   - 页面开着时由页面本地提醒；页面关掉或手机锁屏超过 2 分钟，由 Edge Function 推送。
   - iPhone 需要 iOS 16.4+，并先「添加到主屏幕」后从主屏幕图标打开。

## 访问统计怎么查

在 Supabase → SQL Editor 里运行（菜单 → 隐私说明里也写了统计范围说明）：

```sql
-- 每天各类事件数
select date_trunc('day', created_at)::date as day, kind, count(*)
from public.analytics_events group by 1, 2 order by 1 desc, 2;

-- 访问来源
select coalesce(nullif(referrer_host, ''), '直接访问') as src, count(*)
from public.analytics_events where kind = 'visit' group by 1 order by 2 desc;

-- 设备分布（手机 / 电脑）
select device, count(*) from public.analytics_events where kind = 'visit' group by 1;
```
