/* 一盏灯 —— 上班陪伴 · 第一步原型（本地存储） */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ================= 常量 ================= */

  const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const LS_USERS = "one-light:users";
  const LS_SESSION = "one-light:session";
  const LS_FEEDBACK = "one-light:feedback";

  const GREETINGS = [
    { from: 0, to: 5, lines: [
      "凌晨。别再改了，明天再说。",
      "这个点还没睡的人，值得被温柔对待。",
      "天快亮了。熬过去之后，一定要好好睡一觉。"
    ]},
    { from: 5, to: 8, lines: [
      "天还没完全亮，你已经在这了。",
      "早。城市刚醒，你先醒。",
      "这个时间还醒着的人，今天会顺利的。"
    ]},
    { from: 8, to: 11, lines: [
      "上午好。咖啡还热吗？",
      "今天的第一件事，不着急也来得及。",
      "早上的光斜进来，正好落在你的桌上。"
    ]},
    { from: 11, to: 13, lines: [
      "快中午了。先别想工作，想一下待会儿吃什么。",
      "这个点，胃比脑子诚实。",
      "去吃饭吧，工作是吃不完的。"
    ]},
    { from: 13, to: 15, lines: [
      "这个点最困。揉一下眼睛，看看窗外。",
      "眼皮在打架的话，闭 90 秒也完全可以。",
      "下午两点多，是一天里最长的十分钟。"
    ]},
    { from: 15, to: 18, lines: [
      "再撑一会儿，就快到了。",
      "今天的你，已经完成了大部分。",
      "窗外天色在变，你也是。"
    ]},
    { from: 18, to: 20, lines: [
      "下班时间到了。你可以走了——真的。",
      "天要黑了。今天辛苦了。",
      "如果没有非做不可的事，就回家吧。"
    ]},
    { from: 20, to: 23, lines: [
      "还在。灯还亮着。",
      "这个点还坐着的人，我都懂。",
      "晚上的办公室很安静，只有你和屏幕。"
    ]},
    { from: 23, to: 24, lines: [
      "已经很晚了。你比大多数人都撑得久。",
      "现在这个时间，请记得，这不是你的错。",
      "别再改了。明天再看，会更好。"
    ]}
  ];

  const DONE_LINES = [
    "今天到这儿。剩下的，明天再说。",
    "灯可以先关一盏了。",
    "辛苦了。今天的时间，已经记下了。"
  ];

  const SUGAR = [
    "今天你已经做得够多了。",
    "不必每件事都做到最好，做到及格也可以。",
    "你不需要向任何人解释你的疲惫。",
    "喝水了吗？没有的话，现在就去。",
    "此刻的你已经比早上的你更靠近回家。",
    "慢一点，没人真的在计时。",
    "你不是效率工具，你是个人。",
    "休息不是奖励，是必需品。",
    "今天没有崩溃，就是成功的一天。",
    "有人在乎你过得怎么样，比如现在写这句话的我。",
    "如果今天很难，那也只是今天。",
    "你已经很努力地在生活了。",
    "允许自己发一会儿呆。",
    "不是所有消息都要立刻回。",
    "你的价值不由下午的产出决定。",
    "站起来走两步，回来世界还在。",
    "今天有好好吃一顿饭吗？",
    "累，说明你认真活过这一天。",
    "明天的事，明天再做也来得及。",
    "你不是懒，你只是需要充电。",
    "关掉几个标签页，会轻松一点。",
    "可以的话，早点下班。",
    "你在撑着的这段时间，我看得见。",
    "深呼吸。一次。再来一次。",
    "今天也辛苦了，真的。",
    "不完美的一天，也是一种一天。",
    "有人此刻也正望着屏幕发呆，你不是一个人。",
    "你那点小小的坚持，很了不起。",
    "别拿自己和别人比，你们的表不一样。",
    "今晚，对自己好一点。"
  ];

  const ARTS = [
    { name: "月亮", svg: `<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>` },
    { name: "星星", svg: `<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>` },
    { name: "云", svg: `<svg viewBox="0 0 24 24"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>` },
    { name: "咖啡", svg: `<svg viewBox="0 0 24 24"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>` },
    { name: "风", svg: `<svg viewBox="0 0 24 24"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/></svg>` },
    { name: "伞", svg: `<svg viewBox="0 0 24 24"><path d="M23 12a11.05 11.05 0 0 0-22 0zm-5 7a3 3 0 0 1-6 0v-7"/></svg>` },
    { name: "纸飞机", svg: `<svg viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>` },
    { name: "耳机", svg: `<svg viewBox="0 0 24 24"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>` },
    { name: "日出", svg: `<svg viewBox="0 0 24 24"><path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="2" x2="12" y2="9"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="1" y1="18" x2="3" y2="18"/><line x1="21" y1="18" x2="23" y2="18"/><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"/><line x1="23" y1="22" x2="1" y2="22"/><polyline points="8 6 12 2 16 6"/></svg>` },
    { name: "水滴", svg: `<svg viewBox="0 0 24 24"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>` },
    { name: "心", svg: `<svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>` },
    { name: "月亮背面", svg: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18"/></svg>` }
  ];

  const LATE_HANDLES = [
    "还在改第八版方案的人",
    "27 楼靠窗的那盏灯",
    "楼下便利店最后一个客人",
    "在会议室睡着的人",
    "显示器亮着、人已经发呆的人",
    "凌晨还在回消息的人",
    "把咖啡当晚饭的人",
    "最后一个关灯的同事"
  ];

  /* ================= 预览参数 ================= */

  const params = new URLSearchParams(window.location.search);
  const timeOverride = (() => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(params.get("t") || "");
    if (!m) return null;
    return { h: Math.min(23, Number(m[1])), min: Math.min(59, Number(m[2])) };
  })();
  if (params.has("still")) document.documentElement.dataset.still = "1";

  function nowDate(base = new Date()) {
    if (!timeOverride) return base;
    const d = new Date(base);
    d.setHours(timeOverride.h, timeOverride.min, 0, 0);
    return d;
  }

  /* ================= 云端（Supabase） ================= */

  const CONFIG = window.ONE_LIGHT_CONFIG || {};
  const forceLocal = params.has("local"); // 调试用：?local=1 强制本地模式
  let sb = null;
  let stateRef = null;
  if (!forceLocal && CONFIG.supabaseUrl && CONFIG.supabaseAnonKey && window.supabase) {
    try {
      sb = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
      });
      sb.auth.onAuthStateChange((_event, session) => {
        if (session && session.access_token && stateRef) stateRef.accessToken = session.access_token;
      });
    } catch (e) {
      console.warn("Supabase 初始化失败，退回本地模式。", e);
    }
  }
  const cloudEnabled = !!sb;

  /* ================= 状态 ================= */

  const state = {
    screen: "login",
    email: null,
    profile: null,
    pendingAuth: null,
    lastGreeting: "",
    candyKey: null,
    dotColor: "11,11,11",
    reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    cloud: cloudEnabled,
    userId: null,
    inbox: [],
    unread: 0,
    candyTotal: 0,
    boardPeriod: "day",
    boardRows: [],
    syncFailed: false,
    syncToastShown: false,
    accessToken: null,
    historyRows: [],
    lateRetryTimer: 0,
    lateRetryCount: 0,
    inboxInitialized: false,
    lastActiveAt: Date.now(),
    idleWarned: false,
    swReg: null,
    pipWin: null,
    pipTimer: 0,
    shareUrl: null,
    shareFilename: ""
  };
  stateRef = state;

  /* ================= 小工具 ================= */

  const pad = (n) => String(n).padStart(2, "0");

  function dayKey(d = new Date()) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  const pick = (list, seed) => list[seed % list.length];

  function fmtHM(d) {
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function fmtMinutes(min) {
    return `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`;
  }

  function fmtDuration(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  }

  function humanDuration(ms) {
    const mins = Math.round(ms / 60000);
    if (mins < 1) return "不到 1 分钟";
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m} 分钟`;
    return m ? `${h} 小时 ${m} 分` : `${h} 小时`;
  }

  function mdLabel(dateKeyStr) {
    const parts = String(dateKeyStr).split("-");
    return `${Number(parts[1])}月${Number(parts[2])}日`;
  }

  function minutesOfDay(d) {
    return d.getHours() * 60 + d.getMinutes();
  }

  function timeToday(hhmm, now) {
    const [h, m] = (hhmm || "00:00").split(":").map(Number);
    const d = new Date(now);
    d.setHours(h || 0, m || 0, 0, 0);
    return d.getTime();
  }

  // ---------- 跨夜班（如 22:00–次日 06:00）支持 ----------

  function isOvernight(schedule) {
    return !!(schedule && schedule.start && schedule.end && schedule.end < schedule.start);
  }

  function dateFromKey(key) {
    const [y, m, d] = String(key).split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  // 当前属于哪一天的「工作日」：夜班在次日下班时间之前，仍算前一天
  function workDateKey(now, schedule) {
    if (isOvernight(schedule)) {
      const hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
      if (hm < schedule.end) {
        const y = new Date(now);
        y.setDate(y.getDate() - 1);
        return dayKey(y);
      }
    }
    return dayKey(now);
  }

  // 某个工作日里的时间点对应的真实时间戳
  function shiftTime(hhmm, workDateStr, schedule) {
    const [h, m] = (hhmm || "00:00").split(":").map(Number);
    const d = dateFromKey(workDateStr);
    d.setHours(h || 0, m || 0, 0, 0);
    if (isOvernight(schedule) && hhmm < schedule.start) d.setDate(d.getDate() + 1);
    return d.getTime();
  }

  // 某个工作日结束的边界：夜班是次日下班时间，普通班是次日零点
  function workdayBoundary(workDateStr, schedule) {
    if (isOvernight(schedule)) return shiftTime(schedule.end, workDateStr, schedule);
    const d = dateFromKey(workDateStr);
    d.setDate(d.getDate() + 1);
    return d.getTime();
  }

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  /* ================= 存储 ================= */

  function loadUsers() {
    try { return JSON.parse(localStorage.getItem(LS_USERS) || "{}") || {}; }
    catch { return {}; }
  }
  function saveUsers(users) {
    try { localStorage.setItem(LS_USERS, JSON.stringify(users)); } catch { /* 隐私模式 */ }
  }
  function getSession() {
    try { return localStorage.getItem(LS_SESSION); } catch { return null; }
  }
  function persist() {
    if (!state.email || !state.profile) return;
    const users = loadUsers();
    users[state.email] = state.profile;
    saveUsers(users);
    queueCloudSave();
  }

  /* ================= 云端读写 ================= */

  let cloudSaveTimer = 0;
  let cloudRetryTimer = 0;

  function queueCloudSave() {
    if (!state.cloud || !state.userId) return;
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer = setTimeout(cloudSave, 300);
  }

  function setSyncState(failed) {
    state.syncFailed = failed;
    const el = $("#sync-note");
    if (el) el.hidden = !failed;
  }

  function scheduleCloudRetry() {
    if (!state.cloud || !state.userId || cloudRetryTimer) return;
    cloudRetryTimer = setTimeout(() => {
      cloudRetryTimer = 0;
      if (state.cloud && state.userId) cloudSave();
    }, 5000);
  }

  // 直接用一个「已结束/已下班」的记录行写入云端（跨天收尾、修复旧数据用）
  async function upsertCloudDay(row, tokenOverride) {
    if (!state.cloud || !state.userId) return false;
    try {
      if (tokenOverride) {
        const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/days?on_conflict=user_id,date`, {
          method: "POST",
          keepalive: true,
          headers: {
            apikey: CONFIG.supabaseAnonKey,
            Authorization: `Bearer ${tokenOverride}`,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates,return=minimal"
          },
          body: JSON.stringify(row)
        });
        return res.ok;
      }
      const { error } = await sb.from("days").upsert(row, { onConflict: "user_id,date" });
      if (error) throw error;
      return true;
    } catch (e) {
      console.warn("云端记录保存失败", e);
      return false;
    }
  }

  // 页面关闭/切到后台时，尽量把最后一次状态写入云端
  function flushCloudSave() {
    if (!state.cloud || !state.userId || !state.profile) return;
    clearTimeout(cloudSaveTimer);
    const token = state.accessToken;
    if (!token) return;
    const p = state.profile;
    const headers = {
      apikey: CONFIG.supabaseAnonKey,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal"
    };
    try {
      fetch(`${CONFIG.supabaseUrl}/rest/v1/profiles?on_conflict=user_id`, {
        method: "POST", keepalive: true, headers,
        body: JSON.stringify({
          user_id: state.userId, email: p.email, handle: p.handle || null,
          username: p.username || null, location: p.location || null,
          schedule: p.schedule, sound: !!p.sound
        })
      });
      fetch(`${CONFIG.supabaseUrl}/rest/v1/days?on_conflict=user_id,date`, {
        method: "POST", keepalive: true, headers,
        body: JSON.stringify(dayToRow(p.today))
      });
    } catch (e) { /* 尽力而为 */ }
  }

  function dayToRow(t) {
    return {
      user_id: state.userId,
      date: t.date,
      status: t.status,
      worked_ms: Math.round(t.workedMs || 0),
      lunch_ms: Math.round(t.lunchMs || 0),
      started_at: t.startedAt ? new Date(t.startedAt).toISOString() : null,
      lunch_started_at: t.lunchStartedAt ? new Date(t.lunchStartedAt).toISOString() : null,
      ended_at: t.endedAt ? new Date(t.endedAt).toISOString() : null,
      candy_claimed: !!t.candyClaimed,
      candy_given: !!t.candyGiven,
      message: t.message || "",
      message_resolved: !!t.messageResolved,
      sent_text: t.sentText || "",
      late_user: t.latePerson && t.latePerson.userId ? t.latePerson.userId : null,
      late_handle: t.latePerson ? t.latePerson.handle : null,
      late_time: t.latePerson ? t.latePerson.time : null,
      late_self: !!(t.latePerson && t.latePerson.self),
      last_break_at: t.lastBreakAt ? new Date(t.lastBreakAt).toISOString() : null,
      lunch_reminded: !!t.lunchReminded
    };
  }

  function rowToDay(r) {
    return {
      date: r.date,
      status: r.status || "idle",
      startedAt: r.started_at ? Date.parse(r.started_at) : null,
      workedMs: Number(r.worked_ms || 0),
      lunchStartedAt: r.lunch_started_at ? Date.parse(r.lunch_started_at) : null,
      lunchMs: Number(r.lunch_ms || 0),
      lastBreakAt: r.last_break_at ? Date.parse(r.last_break_at) : null,
      lunchReminded: !!r.lunch_reminded,
      endedAt: r.ended_at ? Date.parse(r.ended_at) : null,
      candyClaimed: !!r.candy_claimed,
      candyGiven: !!r.candy_given,
      message: r.message || "",
      messageResolved: !!r.message_resolved,
      sentText: r.sent_text || "",
      latePerson: r.late_handle ? {
        userId: r.late_user || null,
        handle: r.late_handle,
        time: r.late_time || "",
        self: !!r.late_self
      } : null
    };
  }

  async function cloudSave() {
    if (!state.cloud || !state.userId || !state.profile) return;
    const p = state.profile;
    try {
      const { data: { session } } = await sb.auth.getSession();
      if (session) state.accessToken = session.access_token;
      const { error: profErr } = await sb.from("profiles").upsert({
        user_id: state.userId,
        email: p.email,
        handle: p.handle || null,
        username: p.username || null,
        location: p.location || null,
        schedule: p.schedule,
        sound: !!p.sound
      }, { onConflict: "user_id" });
      if (profErr) throw profErr;

      const { error: dayErr } = await sb.from("days").upsert(dayToRow(p.today), { onConflict: "user_id,date" });
      if (dayErr) throw dayErr;

      setSyncState(false);
      state.syncToastShown = false;
    } catch (e) {
      console.warn("云端保存失败", e);
      setSyncState(true);
      if (!state.syncToastShown) {
        state.syncToastShown = true;
        toast("网络不太稳定，记录还没同步上，正在重试…", { duration: 5000 });
      }
      scheduleCloudRetry();
    }
  }

  // 修复历史遗留的「working / lunch 未结束」记录：
  // 把这些记录在当天 24:00 收尾，避免排行榜每天凭空多算 16 小时。
  function finalizeStaleDay(r, schedule) {
    const t = rowToDay(r);
    const boundary = workdayBoundary(r.date, schedule);
    let changed = false;
    if (t.status === "working" && t.startedAt) {
      const end = Math.min(boundary, t.startedAt + 16 * 3600 * 1000);
      t.workedMs = Math.min(16 * 3600 * 1000, (t.workedMs || 0) + Math.max(0, end - t.startedAt));
      t.startedAt = null;
      changed = true;
    }
    if (t.status === "lunch" && t.lunchStartedAt) {
      t.lunchMs = (t.lunchMs || 0) + Math.max(0, boundary - t.lunchStartedAt);
      t.lunchStartedAt = null;
      changed = true;
    }
    if (t.status === "working" || t.status === "lunch" || t.status === "paused") {
      t.status = "done";
      t.endedAt = boundary;
      changed = true;
    }
    return { day: t, changed };
  }

  async function loadCloudProfile(email, userId) {
    const { data: prof, error } = await sb.from("profiles")
      .select("*").eq("user_id", userId).maybeSingle();
    if (error) {
      console.warn("读取账户失败", error);
      throw error;
    }

    const profile = createProfile(email);
    profile.handle = (prof && prof.handle) || pick(LATE_HANDLES, hashString(userId));
    profile.username = (prof && prof.username) || "";
    profile.location = (prof && prof.location) || "";
    profile.schedule = (prof && prof.schedule) || null;
    profile.sound = !!(prof && prof.sound);

    if (!prof) {
      const { error: insertError } = await sb.from("profiles").insert({
        user_id: userId,
        email,
        handle: profile.handle,
        username: null,
        location: null,
        schedule: null,
        sound: false
      });
      if (insertError) console.warn("创建账户失败", insertError);
    }

    const since = new Date();
    since.setDate(since.getDate() - 29);
    const { data: rows, error: daysError } = await sb.from("days")
      .select("*").gte("date", dayKey(since)).order("date", { ascending: true });
    if (daysError) {
      console.warn("读取记录失败", daysError);
      throw daysError;
    }

    const today = workDateKey(nowDate(), profile.schedule);
    profile.history = {};
    state.historyRows = [];
    for (const r of rows || []) {
      let day;
      if (r.date < today && (r.status === "working" || r.status === "lunch" || r.status === "paused")) {
        const fixed = finalizeStaleDay(r, profile.schedule);
        day = fixed.day;
        if (fixed.changed) {
          // 回写修复后的数据；失败也不阻塞登录
          upsertCloudDay(dayToRow(day)).catch(() => {});
        }
      } else {
        day = rowToDay(r);
      }
      profile.history[r.date] = Number(day.workedMs || 0);
      state.historyRows.push({
        date: r.date,
        status: day.status,
        workedMs: day.workedMs || 0,
        startedAt: day.startedAt,
        endedAt: day.endedAt,
        lunchMs: day.lunchMs || 0,
        candyClaimed: !!day.candyClaimed
      });
      if (r.date === today) profile.today = day;
    }

    return profile;
  }

  async function loadInbox() {
    if (!state.cloud || !state.userId) return;
    const { data, error } = await sb.from("messages")
      .select("*").eq("to_user", state.userId)
      .order("created_at", { ascending: false }).limit(20);
    if (error) { console.warn("读取留言失败", error); return; }
    state.inbox = data || [];
    state.unread = state.inbox.filter((m) => !m.read).length;
    updateMenuDot();
  }

  function updateMenuDot() {
    const dot = $("#menu-dot");
    if (dot) dot.hidden = !(state.cloud && state.unread > 0);
  }

  async function pollInbox() {
    if (!state.cloud || !state.userId) return;
    const prevIds = new Set(state.inbox.map((m) => m.id));
    await loadInbox();
    const fresh = state.inbox.filter((m) => !prevIds.has(m.id));
    if (fresh.length && state.inboxInitialized && state.screen === "main") {
      const gotCandy = fresh.some((m) => m.candy);
      if (gotCandy) {
        await loadCandyTotal();
        renderCandyTotal();
        toast("有人送了你一颗糖，还留了话给你。在右上角菜单里看。", { duration: 6000 });
      } else {
        toast("有人给你留了新的留言，在右上角菜单里看。", { duration: 6000 });
      }
    }
    state.inboxInitialized = true;
  }

  async function loadCandyTotal() {
    if (!state.profile) { state.candyTotal = 0; return; }
    if (!state.cloud) {
      state.candyTotal = state.profile.candyTotal || 0;
      return;
    }
    try {
      // 累计得到 = 自己领过的糖 + 别人送来的糖（不含自己发给自己的旧数据）
      const { count: claimed, error: e1 } = await sb.from("days")
        .select("*", { count: "exact", head: true })
        .eq("user_id", state.userId)
        .eq("candy_claimed", true);
      if (e1) throw e1;
      const { count: received, error: e2 } = await sb.from("messages")
        .select("*", { count: "exact", head: true })
        .eq("to_user", state.userId)
        .eq("candy", true)
        .not("from_user", "eq", state.userId);
      if (e2) throw e2;
      state.candyTotal = (claimed || 0) + (received || 0);
    } catch (e) { /* 离线时保持旧值 */ }
  }

  async function markInboxRead() {
    if (!state.cloud || !state.unread) return;
    const ids = state.inbox.filter((m) => !m.read).map((m) => m.id);
    if (!ids.length) return;
    const { error } = await sb.from("messages").update({ read: true }).in("id", ids);
    if (error) { console.warn("标记留言已读失败", error); return; }
    state.inbox.forEach((m) => { m.read = true; });
    state.unread = 0;
  }

  async function heartbeat() {
    if (!state.cloud || !state.userId || !state.profile) return;
    try {
      await sb.from("presence").upsert({
        user_id: state.userId,
        last_seen: new Date().toISOString(),
        working: state.profile.today.status === "working"
      }, { onConflict: "user_id" });
    } catch (e) { /* 离线时忽略 */ }
  }

  async function fetchOnlineCloud() {
    if (!state.cloud) return;
    try {
      const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/rpc/online_workers`, {
        method: "POST",
        headers: {
          apikey: CONFIG.supabaseAnonKey,
          Authorization: `Bearer ${CONFIG.supabaseAnonKey}`,
          "Content-Type": "application/json"
        },
        body: "{}"
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (typeof data === "number") setOnlineText(Math.max(0, data));
    } catch (e) {
      console.warn("在线人数读取失败", e);
    }
  }

  function cloudStatusChanged() {
    if (!state.cloud) return;
    heartbeat();
    fetchOnlineCloud();
    loadBoard();
  }

  /* ================= 离线推送（Web Push） ================= */

  function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    const raw = atob(base64);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  async function ensurePushSubscription() {
    if (!state.cloud || !state.userId) return false;
    const vapid = (CONFIG.vapidPublicKey || "").trim();
    if (!vapid || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return false;
    try {
      if (Notification.permission === "denied") return false;
      if (Notification.permission !== "granted") {
        const perm = await Notification.requestPermission();
        if (perm !== "granted") return false;
      }
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapid)
        });
      }
      const json = sub.toJSON();
      if (!json.keys || !json.keys.p256dh || !json.keys.auth) return false;
      const { error } = await sb.from("push_subscriptions").upsert({
        user_id: state.userId,
        endpoint: json.endpoint,
        p256dh: json.keys.p256dh,
        auth: json.keys.auth,
        updated_at: new Date().toISOString()
      }, { onConflict: "endpoint" });
      if (error) { console.warn("保存推送订阅失败", error); return false; }
      return true;
    } catch (e) {
      console.warn("开启离线推送失败", e);
      return false;
    }
  }

  async function unsubscribePush() {
    if (!state.cloud || !state.userId) return;
    const uid = state.userId;
    try { await sb.from("push_reminders").delete().eq("user_id", uid).eq("sent", false); } catch {}
    try { await sb.from("push_subscriptions").delete().eq("user_id", uid); } catch {}
    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        const sub = reg && reg.pushManager ? await reg.pushManager.getSubscription() : null;
        if (sub) await sub.unsubscribe();
      }
    } catch {}
  }

  function buildPushReminders(p, now) {
    const t = p.today;
    const s = p.schedule;
    if (!s || !s.notify) return [];
    const nowMs = now.getTime();
    const endMs = shiftTime(s.end, t.date, s);
    const out = [];
    const add = (kind, at, body, title) => {
      if (at > nowMs + 5000 && out.length < 60) {
        out.push({
          user_id: state.userId,
          kind,
          remind_at: new Date(at).toISOString(),
          title: title || "一盏灯",
          body
        });
      }
    };
    if (t.status === "working") {
      if (!t.lunchReminded) {
        add("lunch", shiftTime(s.lunchStart, t.date, s), "午休时间到了。去吃饭吧，工作先放一边。", "一盏灯 · 午休提醒");
      }
      const every = Math.max(15, Number(s.breakEvery) || 120) * 60000;
      let at = (t.lastBreakAt || t.startedAt || nowMs) + every;
      for (let i = 0; i < 24 && at < endMs; i++) {
        add("break", at, `已经工作了 ${Math.round(every / 60000)} 分钟左右，起来走两步、喝口水吧。`, "一盏灯 · 休息提醒");
        at += every;
      }
    } else if (t.status === "lunch") {
      add("lunch-end", shiftTime(s.lunchEnd, t.date, s), "午休快结束了，准备回来吧。", "一盏灯 · 午休提醒");
    }

    // 下班提醒：到点一次，之后每 10 分钟一次，最多 2 小时（暂停中也会提醒）
    const active = t.status === "working" || t.status === "lunch" || t.status === "paused";
    const hasStarted = !!(t.startedAt || t.lunchStartedAt || (t.workedMs || 0) > 0 || (t.lunchMs || 0) > 0);
    if (active && hasStarted) {
      for (let i = 0; i * 10 * 60000 <= 2 * 3600 * 1000; i++) {
        const at = endMs + i * 10 * 60000;
        const msg = i === 0
          ? "下班时间到了。记得打开一盏灯点「下班」结束今天的计时。"
          : `已经下班时间 ${i * 10} 分钟了，记得点「下班」结束今天的计时。`;
        add("end", at, msg, "一盏灯 · 下班提醒");
      }
    }
    return out;
  }

  async function syncPushReminders() {
    if (!state.cloud || !state.userId || !state.profile) return;
    const s = state.profile.schedule;
    if (!s || !s.notify || !(CONFIG.vapidPublicKey || "").trim()) return;
    try {
      const { error: delErr } = await sb.from("push_reminders").delete().eq("user_id", state.userId).eq("sent", false);
      if (delErr) throw delErr;
      const rows = buildPushReminders(state.profile, nowDate());
      if (rows.length) {
        const { error } = await sb.from("push_reminders").insert(rows);
        if (error) throw error;
      }
    } catch (e) {
      console.warn("同步离线提醒失败", e);
    }
  }

  function clearLateRetry() {
    clearTimeout(state.lateRetryTimer);
    state.lateRetryTimer = 0;
  }

  async function resolveLateWorker(t, opts = {}) {
    if (!state.cloud || !state.userId) return;
    clearLateRetry();
    if (!opts.manual) state.lateRetryCount = 0;
    t.lateError = false;
    t.lateLoading = true;
    if (state.profile && state.profile.today === t && t.status === "done" && state.screen === "main") {
      renderDone();
    }
    try {
      const { data, error } = await sb.rpc("latest_worker", { p_date: t.date });
      if (error) throw error;
      const mine = Number(t.endedAt || 0);
      let other = null;
      if (Array.isArray(data) && data.length) {
        const row = data[0];
        const theirs = Date.parse(row.ended_at) || 0;
        // 兼容新旧两个版本的函数：旧版不返回自己，新版会返回自己
        if (row.user_id === state.userId) {
          other = null;
        } else if (theirs > mine) {
          other = { userId: row.user_id, handle: row.handle || "一个还在加班的人", time: fmtHM(new Date(row.ended_at)), self: false };
        }
      }
      if (other) {
        t.latePerson = other;
      } else {
        t.latePerson = {
          userId: state.userId,
          handle: state.profile.handle || "你",
          time: fmtHM(new Date(t.endedAt || Date.now())),
          self: true
        };
      }
      t.lateLoading = false;
      t.lateError = false;
      state.lateRetryCount = 0;
      persist();
    } catch (e) {
      console.warn("获取最晚下班的人失败", e);
      t.lateLoading = false;
      t.lateError = true;
      t.latePerson = null;
      if (state.lateRetryCount < 3) {
        state.lateRetryCount += 1;
        state.lateRetryTimer = setTimeout(() => {
          if (state.profile && state.profile.today === t && t.status === "done") {
            resolveLateWorker(t);
          }
        }, 3000 * state.lateRetryCount);
      }
    }
    if (state.profile && state.profile.today === t && t.status === "done" && state.screen === "main") {
      renderDone();
    }
  }

  async function sendCloudMessage(t, kind, text) {
    if (!state.cloud || !state.userId) return true;
    // 留给自己：不发云端消息，避免自己出现在自己的收件箱
    if (t.latePerson && t.latePerson.self) return true;
    if (!t.latePerson || !t.latePerson.userId) return false;
    const { error } = await sb.from("messages").insert({
      from_user: state.userId,
      to_user: t.latePerson.userId,
      body: text || "",
      candy: kind === "gift",
      date: t.date
    });
    if (error) {
      console.warn("留言发送失败", error);
      return false;
    }
    return true;
  }

  function defaultSchedule() {
    return { start: "09:00", end: "18:00", lunchStart: "12:00", lunchEnd: "13:00", breakEvery: 120 };
  }

  function freshDay(date) {
    return {
      date,
      status: "idle",
      startedAt: null,
      workedMs: 0,
      lunchStartedAt: null,
      lunchMs: 0,
      lastBreakAt: null,
      lunchReminded: false,
      pausedAt: null,
      endRemindAt: null,
      endedAt: null,
      candyClaimed: false,
      candyGiven: false,
      message: "",
      messageResolved: false,
      sentText: "",
      latePerson: null
    };
  }

  function createProfile(email) {
    return {
      email,
      handle: "",
      username: "",
      location: "",
      candyTotal: 0,
      createdAt: Date.now(),
      schedule: null,
      sound: false,
      history: {},
      today: freshDay(dayKey(nowDate()))
    };
  }

  function loadAccount(email) {
    const users = loadUsers();
    let p = users[email];
    if (!p) p = createProfile(email);
    p.history = p.history || {};
    if (!p.today || !p.today.date) p.today = freshDay(workDateKey(nowDate(), p.schedule));
    return p;
  }

  function ensureToday(p, now) {
    const key = workDateKey(now, p.schedule);
    if (p.today && p.today.date === key) return false;

    if (p.today) {
      const t = p.today;
      const boundary = Math.min(workdayBoundary(t.date, p.schedule), now.getTime());
      const wasActive = t.status === "working" || t.status === "lunch" || t.status === "paused";
      if (wasActive) {
        // 工作时段结束还没点下班：在边界时间自动收尾，并写回云端
        let ms = t.workedMs || 0;
        if (t.status === "working" && t.startedAt) {
          ms = Math.min(16 * 3600 * 1000, ms + Math.max(0, Math.min(boundary - t.startedAt, 16 * 3600 * 1000)));
          t.startedAt = null;
        }
        if (t.status === "lunch" && t.lunchStartedAt) {
          t.lunchMs = (t.lunchMs || 0) + Math.max(0, boundary - t.lunchStartedAt);
          t.lunchStartedAt = null;
        }
        t.workedMs = ms;
        t.status = "done";
        t.endedAt = boundary;
        t.latePerson = state.cloud ? null : lateInfo(t.date, boundary);
        const idx = state.historyRows.findIndex((r) => r.date === t.date);
        if (idx >= 0) {
          state.historyRows[idx].workedMs = ms;
          state.historyRows[idx].status = "done";
          state.historyRows[idx].endedAt = boundary;
        } else {
          state.historyRows.push({ date: t.date, status: "done", workedMs: ms, startedAt: null, endedAt: boundary, lunchMs: t.lunchMs || 0, candyClaimed: !!t.candyClaimed });
        }
        if (state.cloud && state.userId) upsertCloudDay(dayToRow(t)).catch(() => {});
      }
      const ms = t.workedMs || 0;
      if (ms > 0) p.history[t.date] = Math.max(p.history[t.date] || 0, ms);
      const keys = Object.keys(p.history).sort();
      while (keys.length > 30) delete p.history[keys.shift()];
    }

    p.today = freshDay(key);
    return true;
  }

  /* ================= 界面切换 ================= */

  function showScreen(name) {
    state.screen = name;
    $$(".screen").forEach((s) => { s.hidden = s.id !== "screen-" + name; });
    document.body.dataset.view = name;
    const menuBtn = $("#menu-btn");
    menuBtn.hidden = !(name === "main" && !!state.email);
    updateMenuDot();
    renderCandyTotal();
  }

  /* ================= 登录 ================= */

  function showLoginError(msg) {
    const el = $("#login-error");
    el.textContent = msg;
    el.hidden = false;
  }

  let resendTimer = 0;

  function stopResendCooldown() {
    clearInterval(resendTimer);
    resendTimer = 0;
    const b = $("#resend-btn");
    if (b) { b.disabled = false; b.textContent = "重新发送"; }
  }

  function startResendCooldown(sec = 60) {
    const b = $("#resend-btn");
    if (!b) return;
    clearInterval(resendTimer);
    let left = sec;
    b.disabled = true;
    b.textContent = `重新发送 (${left}s)`;
    resendTimer = setInterval(() => {
      left -= 1;
      if (left <= 0) stopResendCooldown();
      else b.textContent = `重新发送 (${left}s)`;
    }, 1000);
  }

  function authErrorText(e) {
    const msg = (e && e.message) || "";
    if (/rate limit|too many/i.test(msg)) return "发送太频繁了，过一会儿再试。";
    if (/expired|invalid.*(token|otp)|token.*expired/i.test(msg)) return "验证码不对或已过期，重新发一个吧。";
    if (/email.*(invalid|not valid)/i.test(msg)) return "这个邮箱好像不太对。";
    return msg || "出了点问题，再试一次。";
  }

  async function sendCode() {
    const email = $("#email").value.trim().toLowerCase();
    if (!isEmail(email)) { showLoginError("请输入一个有效的邮箱地址。"); return; }

    if (state.cloud) {
      const btn = $("#login-btn");
      btn.disabled = true;
      btn.textContent = "发送中…";
      $("#login-error").hidden = true;
      try {
        const { error } = await sb.auth.signInWithOtp({
          email,
          options: { shouldCreateUser: true }
        });
        if (error) throw error;

        state.pendingAuth = { email, cloud: true, expires: Date.now() + 10 * 60 * 1000 };
        $("#email").readOnly = true;
        $("#code-field").hidden = false;
        $("#code").value = "";
        $("#login-hint").hidden = false;
        $("#login-hint").textContent = `验证码已经发到 ${email}，10 分钟内有效。没收到的话，看看垃圾邮件。`;
        $("#login-btn").textContent = "验证并进入";
        $("#resend-btn").hidden = false;
        startResendCooldown(60);
        $("#code").focus();
      } catch (e) {
        showLoginError(authErrorText(e));
      } finally {
        btn.disabled = false;
        btn.textContent = $("#code-field").hidden ? "发送验证码" : "验证并进入";
      }
      return;
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    state.pendingAuth = { email, code, expires: Date.now() + 10 * 60 * 1000 };

    $("#email").readOnly = true;
    $("#code-field").hidden = false;
    $("#code").value = "";
    $("#login-error").hidden = true;
    $("#login-hint").hidden = false;
    $("#login-hint").textContent =
      `演示版：验证码是 ${code.slice(0, 3)} ${code.slice(3)}。接入后端后，验证码会发到你的邮箱。`;
    $("#login-btn").textContent = "验证并进入";
    $("#resend-btn").hidden = false;
    $("#code").focus();
  }

  async function verifyCode() {
    const pending = state.pendingAuth;
    if (!pending) return;
    const code = $("#code").value.replace(/\s+/g, "");

    if (state.cloud && pending.cloud) {
      if (!code) { showLoginError("请输入验证码。"); return; }
      const btn = $("#login-btn");
      btn.disabled = true;
      btn.textContent = "验证中…";
      try {
        let { data, error } = await sb.auth.verifyOtp({
          email: pending.email,
          token: code,
          type: "email"
        });
        if (error) {
          // 新用户第一次登录时，验证码属于 signup 类型，再试一次
          const retry = await sb.auth.verifyOtp({
            email: pending.email,
            token: code,
            type: "signup"
          });
          if (!retry.error && retry.data && retry.data.session) {
            data = retry.data;
            error = null;
          }
        }
        if (error) throw error;
        if (!data.session) throw new Error("没有拿到登录状态，请再试一次。");
        state.pendingAuth = null;
        $("#email").readOnly = false;
        await enterAccount(pending.email);
        if (state.profile) trackEvent("login");
      } catch (e) {
        showLoginError(authErrorText(e));
      } finally {
        btn.disabled = false;
        btn.textContent = "验证并进入";
      }
      return;
    }

    if (Date.now() > pending.expires) {
      showLoginError("验证码过期了，重新发一个吧。");
      return;
    }
    if (code !== pending.code) {
      showLoginError("验证码不对，再看一眼。");
      return;
    }

    state.pendingAuth = null;
    try { localStorage.setItem(LS_SESSION, pending.email); } catch {}
    $("#email").readOnly = false;
    await enterAccount(pending.email);
  }

  async function enterAccount(email) {
    let profile;

    if (state.cloud) {
      try {
        const { data: { session } } = await sb.auth.getSession();
        if (!session) {
          resetLogin();
          showScreen("login");
          return;
        }
        state.userId = session.user.id;
        state.accessToken = session.access_token || null;
        profile = await loadCloudProfile(email || session.user.email, state.userId);
        await loadInbox();
        state.inboxInitialized = true;
      } catch (e) {
        console.warn("云端登录失败", e);
        // 不要把网络抖动当成「退回本地模式」：保留会话，提示用户重试
        state.userId = null;
        state.profile = null;
        showCloudRetry(email || (state.pendingAuth && state.pendingAuth.email) || "", "连接云端失败了，请检查网络后再试一次。");
        return;
      }
    } else {
      profile = loadAccount(email);
    }

    ensureToday(profile, nowDate());

    state.email = profile.email || email;
    state.profile = profile;
    state.lastGreeting = "";
    state.candyKey = null;
    state.lastActiveAt = Date.now();
    state.pendingAuth = null;
    stopResendCooldown();
    setSyncState(false);

    persist();
    await loadCandyTotal();

    if (profile.schedule) {
      showScreen("main");
      renderMain();
    } else {
      openSetup(false);
    }

    // 云端模式下如果今天的「最晚下班的人」还没确认（比如上次没等结果就关了页面），补查一次
    if (state.cloud && profile.today.status === "done" && (!profile.today.latePerson || !profile.today.latePerson.userId)) {
      resolveLateWorker(profile.today);
    }

    loadBoard();

    if (state.cloud) {
      heartbeat();
      fetchOnlineCloud();
      if (state.unread > 0) {
        setTimeout(() => {
          toast(`有人给你留了 ${state.unread} 条话，在右上角菜单里看。`, { duration: 7000 });
        }, 900);
      }
      if (profile.schedule && profile.schedule.notify) {
        if ("Notification" in window && Notification.permission === "granted") {
          ensurePushSubscription().then(() => syncPushReminders());
        } else {
          syncPushReminders();
        }
      }
    }
  }

  function resetLogin() {
    $("#email").value = "";
    $("#email").readOnly = false;
    $("#code").value = "";
    $("#code-field").hidden = true;
    $("#login-hint").hidden = true;
    $("#login-error").hidden = true;
    $("#login-btn").textContent = "发送验证码";
    $("#login-btn").disabled = false;
    $("#resend-btn").hidden = true;
    stopResendCooldown();
    state.pendingAuth = null;
  }

  function showCloudRetry(email, msg) {
    resetLogin();
    state.pendingAuth = { retry: true, email, cloud: true };
    showScreen("login");
    if (email) {
      $("#email").value = email;
      $("#email").readOnly = true;
    }
    showLoginError(msg);
    $("#login-btn").textContent = "重试进入";
    $("#resend-btn").hidden = true;
  }

  async function logout() {
    if (state.cloud) {
      try {
        if (state.userId) {
          await sb.from("presence").upsert({
            user_id: state.userId,
            last_seen: new Date(0).toISOString(),
            working: false
          }, { onConflict: "user_id" });
        }
      } catch {}
      if (state.userId) { try { await unsubscribePush(); } catch {} }
      try { await sb.auth.signOut(); } catch {}
    } else {
      try { localStorage.removeItem(LS_SESSION); } catch {}
    }

    state.email = null;
    state.profile = null;
    state.userId = null;
    state.pendingAuth = null;
    state.lastGreeting = "";
    state.candyKey = null;
    state.inbox = [];
    state.unread = 0;
    state.inboxInitialized = false;
    state.historyRows = [];
    state.lateRetryCount = 0;
    clearLateRetry();
    clearTimeout(cloudRetryTimer);
    cloudRetryTimer = 0;
    setSyncState(false);
    updateMenuDot();
    if (state.shareUrl) { try { URL.revokeObjectURL(state.shareUrl); } catch {} state.shareUrl = null; }

    closeMenu();
    closeFeedback();
    closeHistory();
    closePrivacy();
    closeShare();
    resetLogin();
    showScreen("login");
    if (state.cloud) fetchOnlineCloud();
  }

  /* ================= 设置作息 ================= */

  function openSetup(fromMenu) {
    const p = state.profile;
    if (!p) return;
    const s = p.schedule || defaultSchedule();

    $("#sch-username").value = p.username || (p.email || "").split("@")[0] || "";
    $("#sch-location").value = p.location || "";
    setTimeField("sch-start", s.start);
    setTimeField("sch-end", s.end);
    setTimeField("sch-lunch-start", s.lunchStart);
    setTimeField("sch-lunch-end", s.lunchEnd);
    $("#sch-break").value = String(s.breakEvery || 120);
    $("#sch-sound").checked = !!p.sound;
    $("#sch-notify").checked = !!s.notify;
    $("#sch-board-hidden").checked = !!s.boardHidden;
    $("#sch-autopause").checked = s.autoPause !== false;

    $("#setup-error").hidden = true;
    $("#setup-cancel").hidden = !fromMenu;
    showScreen("setup");
  }

  async function saveSetup(e) {
    e.preventDefault();
    const p = state.profile;
    if (!p) return;

    const start = $("#sch-start").value;
    const end = $("#sch-end").value;
    const ls = $("#sch-lunch-start").value;
    const le = $("#sch-lunch-end").value;

    if (!start || !end) { showSetupError("上下班时间都要填。"); return; }
    if (start === end) { showSetupError("上班和下班时间不能相同。"); return; }
    const overnight = end < start;
    if (ls && le) {
      if (overnight ? ls === le : ls >= le) {
        showSetupError(overnight ? "午休开始和结束不能相同。" : "午休结束要晚于午休开始。");
        return;
      }
    }

    p.username = $("#sch-username").value.trim() || (p.email || "").split("@")[0] || "匿名";
    p.location = $("#sch-location").value.trim();

    const wantNotify = $("#sch-notify").checked;
    const hadNotify = !!(p.schedule && p.schedule.notify);
    if (wantNotify && "Notification" in window && Notification.permission === "default") {
      // 必须在用户点击保存的手势里申请权限
      try { await Notification.requestPermission(); } catch {}
    }

    p.schedule = {
      start,
      end,
      lunchStart: ls || "12:00",
      lunchEnd: le || "13:00",
      breakEvery: Number($("#sch-break").value) || 120,
      notify: wantNotify,
      boardHidden: $("#sch-board-hidden").checked,
      autoPause: $("#sch-autopause").checked
    };
    ensureToday(p, nowDate());
    p.sound = $("#sch-sound").checked;
    persist();

    if (state.cloud) {
      if (wantNotify) {
        ensurePushSubscription().then(() => syncPushReminders());
      } else if (hadNotify) {
        unsubscribePush();
      }
    }

    showScreen("main");
    renderMain();
    if (wantNotify && "Notification" in window && Notification.permission === "denied") {
      toast("作息存好了。不过浏览器禁止了通知，可以在地址栏左侧重新允许。", { duration: 6000 });
    } else {
      toast("作息存好了。", { duration: 3500 });
    }
  }

  function showSetupError(msg) {
    const el = $("#setup-error");
    el.textContent = msg;
    el.hidden = false;
  }

  /* ================= 时间滚轮 ================= */

  const PICK_ITEM_H = 36;
  let pickerTarget = null;

  function setTimeField(id, value) {
    const input = document.getElementById(id);
    if (input) input.value = value;
    const btn = document.querySelector(`.time-btn[data-for="${id}"]`);
    if (btn) btn.textContent = value;
  }

  function buildPickerColumn(col, count) {
    if (!col || col.childElementCount) return;
    const frag = document.createDocumentFragment();

    const top = document.createElement("div");
    top.className = "pick-spacer";
    frag.appendChild(top);

    for (let i = 0; i < count; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pick-item";
      b.dataset.v = String(i);
      b.textContent = pad(i);
      frag.appendChild(b);
    }

    const bottom = document.createElement("div");
    bottom.className = "pick-spacer";
    frag.appendChild(bottom);

    col.appendChild(frag);
  }

  function pickIndex(col) {
    const max = Math.max(0, col.querySelectorAll(".pick-item").length - 1);
    return Math.max(0, Math.min(max, Math.round(col.scrollTop / PICK_ITEM_H)));
  }

  function markPick(col) {
    const index = pickIndex(col);
    col.querySelectorAll(".pick-item").forEach((el, i) => {
      el.classList.toggle("active", i === index);
    });
    return index;
  }

  function openPicker(targetId) {
    const input = document.getElementById(targetId);
    if (!input) return;

    pickerTarget = targetId;
    const hourCol = $("#pick-hour");
    const minuteCol = $("#pick-minute");
    buildPickerColumn(hourCol, 24);
    buildPickerColumn(minuteCol, 60);

    const [h, m] = (input.value || "09:00").split(":").map(Number);
    $("#time-picker").hidden = false;

    requestAnimationFrame(() => {
      hourCol.scrollTop = (h || 0) * PICK_ITEM_H;
      minuteCol.scrollTop = (m || 0) * PICK_ITEM_H;
      markPick(hourCol);
      markPick(minuteCol);
    });
  }

  function closePicker() {
    $("#time-picker").hidden = true;
    pickerTarget = null;
  }

  function confirmPicker() {
    if (!pickerTarget) { closePicker(); return; }
    const h = markPick($("#pick-hour"));
    const m = markPick($("#pick-minute"));
    setTimeField(pickerTarget, `${pad(h)}:${pad(m)}`);
    closePicker();
  }

  /* ================= 主界面 ================= */

  function elapsedMs(p, now) {
    const t = p.today;
    let ms = t.workedMs || 0;
    if (t.status === "working" && t.startedAt) {
      ms += Math.max(0, Math.min(now.getTime() - t.startedAt, 16 * 3600 * 1000));
    }
    return ms;
  }

  function getBucket(hour) {
    for (const b of GREETINGS) {
      if (hour >= b.from && hour < b.to) return b;
    }
    return GREETINGS[GREETINGS.length - 1];
  }

  function greetingFor(now) {
    const p = state.profile;
    if (p && p.today.status === "done") {
      return pick(DONE_LINES, hashString(p.today.date + ":done:" + p.email));
    }
    const bucket = getBucket(now.getHours());
    const seed = hashString(dayKey(now) + ":greeting:" + bucket.from + ":" + (state.email || ""));
    return pick(bucket.lines, seed);
  }

  function renderGreeting() {
    const el = $("#greeting");
    const text = greetingFor(nowDate());
    if (!state.lastGreeting) el.classList.add("reveal");
    state.lastGreeting = text;
    el.textContent = text;
  }

  function renderMain() {
    const p = state.profile;
    if (!p) return;
    ensureToday(p, nowDate());

    const now = nowDate();
    const todayDate = dateFromKey(p.today.date);
    $("#today-label").textContent = `${todayDate.getMonth() + 1}月${todayDate.getDate()}日 · ${WEEKDAYS[todayDate.getDay()]}`;

    renderGreeting();
    renderScheduleLine();
    renderTimer();
    renderActions();

    const done = p.today.status === "done";
    $("#timer-block").hidden = done;
    $("#schedule-line").hidden = done;
    $("#done-block").hidden = !done;
    $("#resume-btn").hidden = !done;
    const shareBtn = $("#share-btn");
    if (shareBtn) shareBtn.hidden = !done;
    $("#main-stage").classList.toggle("done-mode", done);
    renderNotifyBanner();
    updatePipButton();
    refreshMiniWidget();

    if (done) renderDone();
  }

  function renderTimer() {
    const p = state.profile;
    if (!p) return;
    const t = p.today;
    $("#timer").textContent = fmtDuration(elapsedMs(p, nowDate()));
    const labels = { idle: "尚未开始", working: "工作中", lunch: "午休中", paused: "已自动暂停", done: "已下班" };
    let label = labels[t.status] || "";
    if (t.status === "paused" && t.pausedAt) label = `已自动暂停 · ${fmtHM(new Date(t.pausedAt))}`;
    $("#status-text").textContent = label;
    $("#status-dot").dataset.state = t.status;
  }

  function renderScheduleLine() {
    const p = state.profile;
    const s = p && p.schedule;
    if (!s) { $("#schedule-line").textContent = ""; return; }
    const every = s.breakEvery >= 60
      ? `${(s.breakEvery / 60).toFixed(s.breakEvery % 60 ? 1 : 0)} 小时`
      : `${s.breakEvery} 分钟`;
    const endLabel = isOvernight(s) ? `次日 ${s.end}` : s.end;
    $("#schedule-line").textContent =
      `${s.start} 上班 · ${endLabel} 下班 · 午休 ${s.lunchStart}–${s.lunchEnd} · 每 ${every}提醒`;
  }

  function addAction(label, fn, cls) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn" + (cls ? " " + cls : "");
    b.textContent = label;
    b.addEventListener("click", fn);
    $("#actions").appendChild(b);
  }

  function renderActions() {
    const p = state.profile;
    if (!p) return;
    const t = p.today;
    const wrap = $("#actions");
    wrap.innerHTML = "";

    if (t.status === "idle") {
      addAction("开始工作", startWork);
    } else if (t.status === "working") {
      addAction("午休", goLunch, "ghost");
      addAction("下班", endWork);
    } else if (t.status === "lunch") {
      addAction("结束午休", endLunch, "ghost");
      addAction("下班", endWork);
    } else if (t.status === "paused") {
      addAction("继续工作", startWork);
      addAction("下班", endWork, "ghost");
    }
  }

  /* ---------- 打卡动作 ---------- */

  function startWork() {
    const t = state.profile.today;
    const resumed = t.status === "paused" || (t.workedMs || 0) > 0;
    t.status = "working";
    t.startedAt = Date.now();
    t.lastBreakAt = Date.now();
    t.pausedAt = null;
    state.lastActiveAt = Date.now();
    state.idleWarned = false;
    persist();
    cloudStatusChanged();
    syncPushReminders();
    if (!resumed) trackEvent("start_work");
    renderMain();
    toast(resumed ? "继续计时。" : "开始计时。到点我会轻轻提醒你。", { duration: 4000 });
  }

  function goLunch() {
    const t = state.profile.today;
    const now = Date.now();
    if (t.status === "working" && t.startedAt) {
      t.workedMs += Math.max(0, now - t.startedAt);
      t.startedAt = null;
    }
    t.status = "lunch";
    t.lunchStartedAt = now;
    t.lunchReminded = true;
    persist();
    cloudStatusChanged();
    syncPushReminders();
    renderMain();
    toast("去吃饭吧。", { duration: 3500 });
  }

  function endLunch() {
    const t = state.profile.today;
    const now = Date.now();
    if (t.status === "lunch" && t.lunchStartedAt) {
      t.lunchMs += Math.max(0, now - t.lunchStartedAt);
      t.lunchStartedAt = null;
    }
    t.status = "working";
    t.startedAt = now;
    t.lastBreakAt = now;
    state.lastActiveAt = Date.now();
    state.idleWarned = false;
    t.lunchReminded = true;
    persist();
    cloudStatusChanged();
    syncPushReminders();
    renderMain();
  }

  function endWork() {
    const p = state.profile;
    const t = p.today;
    const now = Date.now();

    if (t.status === "working" && t.startedAt) {
      t.workedMs = Math.min(16 * 3600 * 1000, t.workedMs + Math.max(0, Math.min(now - t.startedAt, 16 * 3600 * 1000)));
      t.startedAt = null;
    }
    if (t.status === "lunch" && t.lunchStartedAt) {
      t.lunchMs += Math.max(0, now - t.lunchStartedAt);
      t.lunchStartedAt = null;
    }

    t.status = "done";
    t.endedAt = now;
    t.pausedAt = null;
    // 云端模式：真实的最晚下班者要等服务器返回，先不要写一个模拟的人进去
    t.latePerson = state.cloud ? null : lateInfo(t.date, now);
    t.lateError = false;
    t.lateLoading = state.cloud;
    t.lateResolved = false;
    p.history[t.date] = t.workedMs;

    const idx = state.historyRows.findIndex((r) => r.date === t.date);
    const row = { date: t.date, status: "done", workedMs: t.workedMs, startedAt: null, endedAt: now, lunchMs: t.lunchMs || 0, candyClaimed: !!t.candyClaimed };
    if (idx >= 0) state.historyRows[idx] = row; else state.historyRows.push(row);

    persist();
    cloudStatusChanged();
    syncPushReminders();
    renderMain();
    toast("今天到这儿。辛苦了。", { duration: 5000 });

    if (state.cloud) resolveLateWorker(t);
  }

  function resumeWork() {
    const t = state.profile.today;
    t.status = "working";
    t.startedAt = Date.now();
    t.endedAt = null;
    t.pausedAt = null;
    t.lastBreakAt = Date.now();
    state.lastActiveAt = Date.now();
    state.idleWarned = false;
    t.lunchReminded = true;
    persist();
    cloudStatusChanged();
    syncPushReminders();
    renderMain();
  }

  // ---------- 防挂机：长时间无操作自动暂停 ----------

  const AUTO_PAUSE_MS = 30 * 60 * 1000;
  const AUTO_PAUSE_WARN_MS = 25 * 60 * 1000;

  function checkAutoPause() {
    const p = state.profile;
    if (!p || !p.schedule) return;
    if (p.schedule.autoPause === false) return;
    const t = p.today;
    if (t.status !== "working") return;
    const idle = Date.now() - state.lastActiveAt;
    if (idle < AUTO_PAUSE_WARN_MS) {
      state.idleWarned = false;
      return;
    }
    if (idle >= AUTO_PAUSE_MS) {
      autoPauseWork();
      return;
    }
    if (!state.idleWarned) {
      state.idleWarned = true;
      notify("已经 25 分钟没有操作了，5 分钟后将自动暂停计时。", {
        title: "一盏灯 · 离线提醒", tag: "one-light-idle-warn", sound: true, duration: 8000
      });
    }
  }

  function autoPauseWork() {
    const p = state.profile;
    const t = p.today;
    const now = Date.now();
    if (t.status === "working" && t.startedAt) {
      t.workedMs = Math.min(16 * 3600 * 1000, t.workedMs + Math.max(0, Math.min(now - t.startedAt, 16 * 3600 * 1000)));
      t.startedAt = null;
    }
    t.status = "paused";
    t.pausedAt = now;
    persist();
    cloudStatusChanged();
    syncPushReminders();
    renderMain();
    notify("已经 30 分钟没有操作电脑，计时已自动暂停（已断线）。回到电脑前点「继续工作」接着计。", {
      title: "一盏灯 · 已自动暂停", tag: "one-light-auto-pause", sound: true, duration: 9000
    });
  }

  /* ---------- 下班总结 / 糖 / 留言 ---------- */

  function lateInfo(dateKeyStr, endedAt) {
    const seed = hashString(dateKeyStr + ":late");
    const handle = LATE_HANDLES[seed % LATE_HANDLES.length];
    let lateMin = 21 * 60 + 30 + ((seed >>> 7) % 150);
    const self = endedAt ? minutesOfDay(new Date(endedAt)) > lateMin : false;
    if (self && endedAt) lateMin = minutesOfDay(new Date(endedAt));
    return { handle, time: fmtMinutes(lateMin), self };
  }

  function renderDone() {
    const p = state.profile;
    const t = p.today;

    $("#total-time").textContent = humanDuration(t.workedMs);
    const end = t.endedAt ? fmtHM(new Date(t.endedAt)) : "--:--";
    const lunch = t.lunchMs ? ` · 午休 ${Math.round(t.lunchMs / 60000)} 分钟` : "";
    $("#total-sub").textContent = `${end} 下班${lunch}`;

    const claim = $("#claim-btn");
    const card = $("#candy-card");

    if (t.candyClaimed) {
      claim.hidden = true;
      card.hidden = false;
      renderCandy(false);
      renderCandyTotal();
      $("#note-block").hidden = false;
      renderNote();
    } else {
      claim.hidden = false;
      card.hidden = true;
      $("#candy-total").hidden = true;
      $("#note-block").hidden = true;
    }
  }

  function candyFor(p) {
    const t = p.today;
    const seed = hashString(p.email + ":" + t.date + ":sugar");
    return {
      art: ARTS[seed % ARTS.length],
      sugar: SUGAR[(seed >>> 5) % SUGAR.length]
    };
  }

  function renderCandy(animate) {
    const p = state.profile;
    const t = p.today;
    const key = p.email + ":" + t.date;
    const holder = $("#candy-art");

    if (state.candyKey !== key) {
      const candy = candyFor(p);
      holder.innerHTML = candy.art.svg;
      $("#candy-text").textContent = candy.sugar;
      $("#candy-date").textContent = `${mdLabel(t.date)} · 今日份的糖`;
      state.candyKey = key;
    }

    if (animate) drawArt(holder.querySelector("svg"), true);
  }

  function renderCandyTotal() {
    const p = state.profile;
    const header = $("#header-candy");
    const el = $("#candy-total");
    if (header) {
      header.hidden = !(p && state.screen === "main");
      if (p) header.textContent = `糖 ${state.candyTotal || 0}`;
    }
    if (!p || !el) return;
    if (p.today.candyClaimed) {
      el.hidden = false;
      el.textContent = `这是你的第 ${state.candyTotal || 1} 颗糖`;
    } else {
      el.hidden = true;
    }
  }

  function drawArt(svg, animate) {
    if (!svg || !animate || state.reduceMotion) return;
    $$("path, line, polygon, rect, circle", svg).forEach((el, i) => {
      let len = 0;
      try { len = el.getTotalLength(); } catch { len = 0; }
      if (!len) return;
      el.style.strokeDasharray = String(len);
      el.style.strokeDashoffset = String(len);
      el.getBoundingClientRect();
      el.style.transition = `stroke-dashoffset 1.1s ${(0.12 + i * 0.14).toFixed(2)}s cubic-bezier(.22,.61,.36,1)`;
      el.style.strokeDashoffset = "0";
    });
  }

  function claimCandy() {
    const p = state.profile;
    if (!p || p.today.status !== "done") return;
    p.today.candyClaimed = true;
    state.candyTotal = (state.candyTotal || 0) + 1;
    p.candyTotal = state.candyTotal;
    persist();
    trackEvent("claim_candy");

    $("#claim-btn").hidden = true;
    $("#candy-card").hidden = false;
    renderCandy(true);
    renderCandyTotal();
    $("#note-block").hidden = false;
    renderNote();
  }

  /* ---------- 今日总结分享卡片 ---------- */

  function siteAddress() {
    return `${location.host}${location.pathname}`.replace(/\/index\.html$/, "/");
  }

  function buildShareText(p) {
    const t = p.today;
    const end = t.endedAt ? fmtHM(new Date(t.endedAt)) : "";
    const dur = humanDuration(t.workedMs || 0);
    const lead = t.candyClaimed ? `今日份的糖：${candyFor(p).sugar}` : greetingFor(nowDate());
    return `今天工作了 ${dur}${end ? "，" + end + " 下班" : ""}。\n${lead}\n—— 一盏灯 ${location.origin}${location.pathname}`;
  }

  function svgArtToImage(svgHtml, color, size) {
    return new Promise((resolve, reject) => {
      const svg = svgHtml.replace(
        "<svg ",
        `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" fill="none" stroke="${color}" stroke-width="0.85" stroke-linecap="round" stroke-linejoin="round" `
      );
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const lines = [];
    let line = "";
    for (const ch of String(text)) {
      if (ch === "\n") { lines.push(line); line = ""; continue; }
      if (ctx.measureText(line + ch).width > maxWidth && line) {
        lines.push(line);
        line = ch;
      } else {
        line += ch;
      }
    }
    if (line) lines.push(line);
    let shown = lines;
    if (maxLines && shown.length > maxLines) {
      shown = shown.slice(0, maxLines);
      shown[maxLines - 1] = shown[maxLines - 1].slice(0, -1) + "…";
    }
    shown.forEach((ln, i) => ctx.fillText(ln, x, y + i * lineHeight));
    return y + shown.length * lineHeight;
  }

  async function makeShareCard(p) {
    const t = p.today;
    const W = 1080, H = 1440;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const css = getComputedStyle(document.documentElement);
    const bg = css.getPropertyValue("--bg").trim() || "#f5f5f3";
    const fg = css.getPropertyValue("--fg").trim() || "#0b0b0b";
    const muted = css.getPropertyValue("--muted").trim() || "#6b6b6b";
    const faint = css.getPropertyValue("--faint").trim() || "#a3a3a3";
    const lineCol = css.getPropertyValue("--line").trim() || "#d9d9d5";
    const mono = '"SF Mono", Menlo, Consolas, monospace';
    const sans = '-apple-system, "PingFang SC", "Microsoft YaHei", Arial, sans-serif';
    const serif = '"Songti SC", "Noto Serif SC", "SimSun", Georgia, serif';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = muted;
    ctx.font = `26px ${mono}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "8px";
    ctx.fillText("一盏灯", 110, 158);

    ctx.textAlign = "right";
    ctx.fillStyle = faint;
    ctx.font = `24px ${mono}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "4px";
    const stamp = `${mdLabel(t.date)} · ${t.candyClaimed ? "今日份的糖" : "下班了"}`;
    ctx.fillText(stamp, W - 110, 158);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

    const candy = candyFor(p);
    const art = t.candyClaimed ? candy.art : ARTS[hashString(t.date + ":share") % ARTS.length];
    try {
      const img = await svgArtToImage(art.svg, fg, 420);
      ctx.drawImage(img, W / 2 - 180, 250, 360, 360);
    } catch (e) { /* 图案加载失败时不画图案 */ }

    const lead = t.candyClaimed ? candy.sugar : greetingFor(nowDate());
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.font = `54px ${serif}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "4px";
    wrapCanvasText(ctx, lead, W / 2, 770, 820, 86, 3);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

    const end = t.endedAt ? fmtHM(new Date(t.endedAt)) : "";
    const stats = `今天工作了 ${humanDuration(t.workedMs || 0)}${end ? " · " + end + " 下班" : ""}`;
    ctx.fillStyle = muted;
    ctx.font = `30px ${sans}`;
    ctx.fillText(stats, W / 2, 1085);

    ctx.fillStyle = faint;
    ctx.font = `24px ${mono}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "3px";
    const sub = t.candyClaimed
      ? `累计得到 ${state.candyTotal || 1} 颗糖`
      : "给还在屏幕前的你";
    ctx.fillText(sub, W / 2, 1140);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(180, 1215);
    ctx.lineTo(W - 180, 1215);
    ctx.stroke();

    ctx.fillStyle = muted;
    ctx.font = `26px ${mono}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "2px";
    ctx.fillText(siteAddress(), W / 2, 1280);
    ctx.fillStyle = faint;
    ctx.font = `24px ${sans}`;
    ctx.fillText("给还在屏幕前的你。", W / 2, 1335);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png");
    });
    return {
      blob,
      text: buildShareText(p),
      filename: `一盏灯-${mdLabel(t.date)}${t.candyClaimed ? "-今日份的糖" : "-下班总结"}.png`
    };
  }

  function closeShare() {
    $("#share").hidden = true;
  }

  async function openShare() {
    const p = state.profile;
    if (!p) return;
    const btn = $("#share-btn");
    if (btn) btn.disabled = true;
    try {
      if (document.fonts && document.fonts.ready) {
        try { await document.fonts.ready; } catch {}
      }
      const { blob, text, filename } = await makeShareCard(p);
      if (state.shareUrl) URL.revokeObjectURL(state.shareUrl);
      state.shareUrl = URL.createObjectURL(blob);
      state.shareFilename = filename;
      $("#share-img").src = state.shareUrl;
      $("#share-text").value = text;
      $("#share").hidden = false;
      trackEvent("share_card");
    } catch (e) {
      console.warn("生成分享图失败", e);
      toast("生成分享图失败了，稍后再试。", { duration: 4000 });
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch { return false; }
  }

  async function copyShareText() {
    const text = $("#share-text").value;
    const ok = await copyText(text);
    toast(ok ? "文案复制好了，去粘贴分享吧。" : "复制失败了，可以手动选中上面的文字。", { duration: 3500 });
  }

  function downloadShareImage() {
    if (!state.shareUrl) return;
    const a = document.createElement("a");
    a.href = state.shareUrl;
    a.download = state.shareFilename || "一盏灯-今日分享.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast("如果没自动保存，请长按图片保存。", { duration: 3500 });
  }

  function renderNote() {
    const p = state.profile;
    if (!p) return;
    const t = p.today;
    const block = $("#note-block");

    if (!t.candyClaimed || t.status !== "done") { block.hidden = true; return; }
    block.hidden = false;

    const waiting = state.cloud && (!t.latePerson || !t.latePerson.userId);
    if (!waiting) {
      const late = t.latePerson || lateInfo(t.date, t.endedAt);
      t.latePerson = late;
    }
    renderLateLine(t, waiting);

    const noteEl = $("#note");
    const actionsEl = $("#note-block .actions");
    if (waiting) {
      noteEl.hidden = false;
      noteEl.disabled = true;
      actionsEl.hidden = true;
      $("#sent-line").hidden = true;
      return;
    }
    noteEl.disabled = false;

    const resolved = !!t.messageResolved;
    if (!resolved) noteEl.value = t.message || "";
    noteEl.hidden = resolved;
    actionsEl.hidden = resolved;
    $("#sent-line").hidden = !resolved;
    if (resolved) $("#sent-line").textContent = t.sentText || "";
  }

  function renderLateLine(t, waiting) {
    const lateLine = $("#late-line");
    if (!lateLine) return;
    if (waiting) {
      if (t.lateError) {
        lateLine.innerHTML = `今天最晚下班的人暂时没查到，<button id="late-retry" class="link mono" type="button">点这里重试</button>`;
      } else {
        lateLine.textContent = "正在找今天最晚下班的人…";
      }
      return;
    }
    const late = t.latePerson;
    if (!late) return;
    if (late.self) {
      lateLine.innerHTML = `今天最后关灯的人，<span class="late-em">是你</span>。`;
      $("#gift-btn").textContent = "把糖留给自己";
    } else {
      lateLine.innerHTML = `今天最晚下班的人：<span class="late-em">${escapeHtml(late.time)} · ${escapeHtml(late.handle)}</span>`;
      $("#gift-btn").textContent = "把糖送给他";
    }
  }

  async function sendNote(kind) {
    const p = state.profile;
    if (!p || p.today.status !== "done") return;
    const t = p.today;
    const text = $("#note").value.trim();

    if (kind === "text" && !text) {
      toast("先写一句话吧。", { duration: 3000 });
      return;
    }

    if (state.cloud && (!t.latePerson || !t.latePerson.userId)) {
      toast(t.lateError ? "还没确认今天最晚下班的人，请点上面的「重试」。" : "还在确认今天最晚下班的人，稍等一下再发。", { duration: 4000 });
      return;
    }
    const late = t.latePerson || lateInfo(t.date, t.endedAt);
    t.latePerson = late;

    if (state.cloud) {
      const ok = await sendCloudMessage(t, kind, text);
      if (!ok) {
        toast("留言没有送达，稍后再试。", { duration: 5000 });
        return;
      }
    }

    t.message = text;
    t.messageResolved = true;

    if (kind === "gift") {
      t.candyGiven = true;
      t.sentText = late.self ? "糖留给自己了。今天辛苦了。" : "糖和话，都送到了。";
    } else {
      t.sentText = late.self ? "写给自己的话，收好了。" : "话送到了。";
    }

    persist();
    renderNote();
    toast(t.sentText, { duration: 5000 });
  }

  function skipNote() {
    const t = state.profile.today;
    t.messageResolved = true;
    t.sentText = "那就明天再说。";
    persist();
    renderNote();
  }

  /* ================= 提醒 ================= */

  const END_REPEAT_MS = 10 * 60 * 1000;
  const END_REMIND_SPAN_MS = 2 * 3600 * 1000;

  function checkReminders(now) {
    const p = state.profile;
    if (!p || !p.schedule) return;
    const t = p.today;
    const active = t.status === "working" || t.status === "lunch" || t.status === "paused";
    if (!active) return;
    const nowMs = now.getTime();

    if (t.status === "working") {
      const lunchStart = shiftTime(p.schedule.lunchStart, t.date, p.schedule);
      const lunchEnd = shiftTime(p.schedule.lunchEnd, t.date, p.schedule);
      if (!t.lunchReminded && nowMs >= lunchStart && nowMs < lunchEnd) {
        t.lunchReminded = true;
        persist();
        notify("午休时间到了。去吃饭吧，工作先放一边。", {
          title: "一盏灯 · 午休提醒", tag: "one-light-lunch", sound: true, duration: 7000
        });
      }

      const every = Math.max(15, Number(p.schedule.breakEvery) || 120) * 60000;
      const last = t.lastBreakAt || t.startedAt || nowMs;
      if (nowMs - last >= every) {
        t.lastBreakAt = nowMs;
        persist();
        const worked = humanDuration(elapsedMs(p, now));
        notify(`已经工作 ${worked} 了。起来走两步，喝口水吧。`, {
          title: "一盏灯 · 休息提醒", tag: "one-light-break", sound: true, duration: 7000
        });
      }
    }

    // 下班提醒：到点提醒一次，之后每 10 分钟再提醒，最多持续 2 小时；暂停中也会提醒
    const endMs = shiftTime(p.schedule.end, t.date, p.schedule);
    const hasStarted = !!(t.startedAt || t.lunchStartedAt || (t.workedMs || 0) > 0 || (t.lunchMs || 0) > 0);
    if (hasStarted && nowMs >= endMs && nowMs - endMs <= END_REMIND_SPAN_MS) {
      const lastAt = Number(t.endRemindAt) || 0;
      if (!lastAt || nowMs - lastAt >= END_REPEAT_MS) {
        t.endRemindAt = nowMs;
        persist();
        const lateMin = Math.floor((nowMs - endMs) / 60000);
        const msg = lateMin < 1
          ? "下班时间到了。记得点「下班」结束今天的计时。"
          : `已经下班时间 ${lateMin} 分钟了，记得点「下班」结束今天的计时。`;
        notify(msg, {
          title: "一盏灯 · 下班提醒", tag: "one-light-end", sound: true, duration: 8000
        });
      }
    }
  }

  /* ================= 菜单 / 记录 ================= */

  /* ================= 排行榜 ================= */

  function boardStart(period) {
    const now = nowDate();
    let d;
    if (period === "month") d = new Date(now.getFullYear(), now.getMonth(), 1);
    else if (period === "year") d = new Date(now.getFullYear(), 0, 1);
    else return workDateKey(now, state.profile && state.profile.schedule);
    return dayKey(d);
  }

  function shortDuration(ms) {
    const mins = Math.round((ms || 0) / 60000);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    return `${h}h${m ? pad(m) : ""}`;
  }

  function updateBoardTabs() {
    $$(".board-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.period === state.boardPeriod);
    });
  }

  async function loadBoard(period) {
    if (period && period !== state.boardPeriod) state.boardPeriod = period;
    updateBoardTabs();

    if (!state.cloud) {
      state.boardRows = [];
      renderBoard();
      return;
    }
    if (!state.userId) return;

    try {
      const { data, error } = await sb.rpc("leaderboard", {
        p_start: boardStart(state.boardPeriod)
      });
      if (error) throw error;
      state.boardRows = Array.isArray(data) ? data : [];
    } catch (e) {
      console.warn("读取排行榜失败", e);
      state.boardRows = [];
    }
    renderBoard();
  }

  function renderBoard() {
    const list = $("#board-list");
    const empty = $("#board-empty");
    if (!list || !empty) return;

    if (!state.cloud) {
      list.innerHTML = "";
      empty.hidden = false;
      empty.textContent = "云端模式下显示全站排名。";
      return;
    }

    let rows = state.boardRows.filter((r) => Number(r.total_ms || 0) > 0);
    const sched = state.profile && state.profile.schedule;
    if (sched && sched.boardHidden) rows = rows.filter((r) => r.user_id !== state.userId);

    if (!rows.length) {
      list.innerHTML = "";
      empty.hidden = false;
      empty.textContent = "这个时间段还没有人开始记录。";
      return;
    }

    empty.hidden = true;
    list.innerHTML = rows.map((r, i) => {
      const name = escapeHtml(r.username || r.handle || "匿名");
      const self = r.user_id === state.userId ? " self" : "";
      const total = Number(r.total_ms || 0);
      return `<li class="board-row${self}" title="${escapeHtml(humanDuration(total))}">` +
        `<span class="board-rank mono">${i + 1}</span>` +
        `<span class="board-name">${name}</span>` +
        `<span class="board-time mono">${shortDuration(total)}</span>` +
        `</li>`;
    }).join("");
  }

  async function openMenu() {
    if (!state.profile) return;
    if (state.cloud) await loadInbox();
    renderMenu();
    $("#menu").hidden = false;
    if (state.cloud) {
      await markInboxRead();
      updateMenuDot();
      renderInbox();
    }
  }
  function closeMenu() { $("#menu").hidden = true; }

  function renderMenu() {
    const p = state.profile;
    const ms = elapsedMs(p, nowDate());
    $("#menu-name").textContent = p.username
      ? `${p.username}${p.location ? " · " + p.location : ""}`
      : (p.email || "");
    $("#menu-email").textContent = p.email;
    $("#menu-mode").textContent = state.cloud ? "云端同步 · 已连接" : "本地模式 · 数据只在这台设备";
    $("#menu-today").textContent = ms >= 60000 ? humanDuration(ms) : (ms > 0 ? "不到 1 分钟" : "还没有开始");
    $("#menu-candy").textContent = `累计得到 ${state.candyTotal || 0} 颗糖`;
    $("#inbox-section").hidden = !state.cloud;
    renderInbox();
    renderChart();
  }

  function renderInbox() {
    const box = $("#inbox");
    if (!box) return;
    const count = $("#inbox-count");
    if (count) count.textContent = state.unread ? `· ${state.unread} 条新` : "";
    if (!state.cloud) { box.innerHTML = ""; return; }

    if (!state.inbox.length) {
      box.innerHTML = `<p class="inbox-empty">还没有人给你留言。</p>`;
      return;
    }

    box.innerHTML = state.inbox.map((m) => {
      const when = m.date ? mdLabel(m.date) : "";
      const body = m.body ? escapeHtml(m.body) : (m.candy ? "（送了你一颗糖）" : "（没有留话）");
      const marks = [when, m.candy ? "附带一颗糖" : "", m.read ? "" : "新"].filter(Boolean).join(" · ");
      return `<div class="msg"><p class="msg-body">${body}</p><p class="msg-meta mono">${marks}</p></div>`;
    }).join("");
  }

  function renderChart() {
    const p = state.profile;
    const now = nowDate();
    const items = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = dayKey(d);
      let ms = p.history[key] || 0;
      if (key === p.today.date) ms = Math.max(ms, elapsedMs(p, now));
      items.push({ d, key, ms });
    }

    const max = Math.max(60 * 60 * 1000, ...items.map((it) => it.ms));
    const todayItem = items[items.length - 1];
    const readout = $("#chart-readout");
    if (readout) {
      readout.textContent = todayItem.ms
        ? `今天 · ${humanDuration(todayItem.ms)}`
        : "今天 · 还没有记录（点柱子看每天时长）";
    }
    $("#chart").innerHTML = items.map(({ d, key, ms }, i) => {
      const h = Math.max(ms > 0 ? 5 : 2, Math.round((ms / max) * 100));
      const label = "日一二三四五六"[d.getDay()];
      const classes = ["bar-col", ms === 0 ? "empty" : "", key === p.today.date ? "today" : ""]
        .filter(Boolean).join(" ");
      const title = `${d.getMonth() + 1}月${d.getDate()}日 · ${ms ? humanDuration(ms) : "没有记录"}`;
      return `<button type="button" class="${classes}" data-title="${title}" aria-label="${title}"${i === items.length - 1 ? ' aria-current="date"' : ""}>` +
             `<span class="bar-wrap"><span class="bar" style="height:${h}%"></span></span>` +
             `<span class="bar-label mono">${label}</span></button>`;
    }).join("");
  }

  /* ================= 历史记录 / 导出 ================= */

  function historyListForDisplay() {
    const p = state.profile;
    if (!p) return [];
    if (state.cloud) {
      const rows = state.historyRows.slice();
      const now = nowDate();
      const todayRow = {
        date: p.today.date,
        status: p.today.status,
        workedMs: elapsedMs(p, now),
        startedAt: p.today.startedAt,
        endedAt: p.today.endedAt,
        lunchMs: p.today.lunchMs || 0,
        candyClaimed: !!p.today.candyClaimed
      };
      const idx = rows.findIndex((r) => r.date === p.today.date);
      if (idx >= 0) rows[idx] = todayRow; else rows.push(todayRow);
      return rows
        .filter((r) => r.workedMs > 0 || r.status === "working" || r.status === "lunch")
        .sort((a, b) => String(b.date).localeCompare(String(a.date)));
    }
    return Object.keys(p.history)
      .sort().reverse()
      .map((date) => ({ date, workedMs: p.history[date], status: "done", startedAt: null, endedAt: null, lunchMs: 0, candyClaimed: false }))
      .filter((r) => r.workedMs > 0);
  }

  function openHistory() {
    closeMenu();
    renderHistory();
    $("#history").hidden = false;
  }
  function closeHistory() { $("#history").hidden = true; }

  function renderHistory() {
    const box = $("#history-list");
    if (!box) return;
    const rows = historyListForDisplay();
    if (!rows.length) {
      box.innerHTML = `<p class="inbox-empty">还没有工时记录。</p>`;
      return;
    }
    box.innerHTML = rows.map((r) => {
      const parts = String(r.date).split("-");
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      const dateLabel = `${Number(parts[1])}月${Number(parts[2])}日 · ${WEEKDAYS[d.getDay()]}`;
      const meta = [];
      if (r.status === "working") meta.push("工作中");
      else if (r.status === "lunch") meta.push("午休中");
      if (r.startedAt) meta.push(`${fmtHM(new Date(r.startedAt))} 开始`);
      if (r.endedAt) meta.push(`${fmtHM(new Date(r.endedAt))} 下班`);
      if (r.lunchMs) meta.push(`午休 ${Math.round(r.lunchMs / 60000)} 分钟`);
      if (r.candyClaimed) meta.push("已领糖");
      if (!meta.length) meta.push("本地记录");
      return `<div class="history-row">` +
        `<div class="history-head"><span class="history-date">${dateLabel}</span>` +
        `<span class="history-time mono">${humanDuration(r.workedMs || 0)}</span></div>` +
        `<p class="history-meta mono">${escapeHtml(meta.join(" · "))}</p></div>`;
    }).join("");
  }

  function exportHistoryCsv() {
    const rows = historyListForDisplay().slice().reverse();
    if (!rows.length) { toast("还没有可以导出的记录。", { duration: 3000 }); return; }
    const lines = ["日期,工作时长(分钟),开始时间,下班时间,午休(分钟),是否领糖"];
    for (const r of rows) {
      const mins = Math.round((r.workedMs || 0) / 60000);
      const st = r.startedAt ? fmtHM(new Date(r.startedAt)) : "";
      const en = r.endedAt ? fmtHM(new Date(r.endedAt)) : "";
      const lunch = Math.round((r.lunchMs || 0) / 60000);
      lines.push([r.date, mins, st, en, lunch, r.candyClaimed ? "是" : "否"].join(","));
    }
    const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `一盏灯-工时记录-${dayKey(nowDate())}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ================= 隐私 / 删除数据 ================= */

  function openPrivacy() {
    closeMenu();
    $("#privacy").hidden = false;
  }
  function closePrivacy() { $("#privacy").hidden = true; }

  async function deleteMyData() {
    const p = state.profile;
    if (!p) return;
    const ok = window.confirm(
      "确定要删除你的全部数据吗？（工时记录、留言、糖果、反馈）\n" +
      "邮箱账号会保留，下次登录会重新开始。此操作不可恢复。"
    );
    if (!ok) return;

    if (state.cloud) {
      const uid = state.userId;
      try {
        const msgRes = await sb.from("messages").delete().or(`to_user.eq.${uid},from_user.eq.${uid}`);
        if (msgRes.error) throw msgRes.error;
        const results = await Promise.all([
          sb.from("feedback").delete().eq("user_id", uid),
          sb.from("days").delete().eq("user_id", uid),
          sb.from("presence").delete().eq("user_id", uid),
          sb.from("push_reminders").delete().eq("user_id", uid),
          sb.from("push_subscriptions").delete().eq("user_id", uid),
          sb.from("profiles").delete().eq("user_id", uid)
        ]);
        const bad = results.find((r) => r.error);
        if (bad) throw bad.error;
      } catch (e) {
        console.warn("删除数据失败", e);
        window.alert(
          "删除失败：" + ((e && e.message) || "请检查网络后再试一次。") +
          "\n如果一直失败，请确认已在 Supabase 重新执行过最新版 schema.sql。"
        );
        return;
      }
    } else {
      try {
        localStorage.removeItem(LS_USERS);
        localStorage.removeItem(LS_SESSION);
        localStorage.removeItem(LS_FEEDBACK);
      } catch {}
    }

    await logout();
    toast(state.cloud ? "数据已删除。下次登录会重新开始。" : "本机数据已清空。", { duration: 5000 });
  }

  /* ================= 反馈 ================= */

  function openFeedback() {
    $("#feedback").hidden = false;
    $("#feedback-text").value = "";
    $("#feedback-text").focus();
  }
  function closeFeedback() { $("#feedback").hidden = true; }

  async function submitFeedback() {
    const text = $("#feedback-text").value.trim();
    if (!text) { toast("写点什么再提交吧。", { duration: 3000 }); return; }

    try {
      const arr = JSON.parse(localStorage.getItem(LS_FEEDBACK) || "[]");
      arr.push({ email: state.email || null, text, at: new Date().toISOString() });
      localStorage.setItem(LS_FEEDBACK, JSON.stringify(arr));
    } catch {}

    if (state.cloud && state.userId) {
      const { error } = await sb.from("feedback").insert({
        user_id: state.userId,
        email: state.email || null,
        body: text
      });
      if (error) {
        console.warn("反馈上传失败", error);
        $("#feedback").hidden = true;
        toast("反馈没上传成功，但已经记在本机了。", { duration: 5000 });
        return;
      }
    }

    $("#feedback").hidden = true;
    toast("收到了，谢谢你说这些。", { duration: 5000 });
  }

  /* ================= 提示音 ================= */

  let audioCtx = null;

  function unlockAudio() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    } catch {}
  }

  function chime() {
    if (!state.profile || !state.profile.sound) return;
    unlockAudio();
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime;
    [660, 880].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const at = t0 + i * 0.18;
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.045, at + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(at);
      osc.stop(at + 1);
    });
  }

  /* ================= Toast ================= */

  function toast(message, opts = {}) {
    const box = $("#toasts");
    if (!box) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    box.appendChild(el);
    requestAnimationFrame(() => el.classList.add("in"));
    setTimeout(() => {
      el.classList.remove("in");
      setTimeout(() => el.remove(), 350);
    }, opts.duration || 5500);
    if (opts.sound) chime();
  }

  function legacyNotify(title, body) {
    try {
      const n = new Notification(title, { body, icon: "./icon-192.png", tag: "one-light-reminder" });
      n.onclick = () => { try { window.focus(); n.close(); } catch {} };
      return true;
    } catch {
      return false;
    }
  }

  function showSystemNotification(title, body, opts = {}) {
    if (!("Notification" in window) || Notification.permission !== "granted") return false;
    const options = {
      body,
      icon: "./icon-192.png",
      badge: "./icon-192.png",
      tag: opts.tag || "one-light-reminder",
      renotify: true,
      data: { url: "./" }
    };
    const reg = state.swReg;
    if (reg && reg.showNotification) {
      try {
        reg.showNotification(title, options).catch(() => legacyNotify(title, body));
        return true;
      } catch {}
    }
    return legacyNotify(title, body);
  }

  const BASE_TITLE = "一盏灯 · 给还在屏幕前的你";

  function flashTitle(text) {
    try { document.title = `● ${text} · 一盏灯`; } catch {}
  }

  function resetTitle() {
    try { if (document.title !== BASE_TITLE) document.title = BASE_TITLE; } catch {}
  }

  function notify(message, opts = {}) {
    const p = state.profile;
    const want = !!(p && p.schedule && p.schedule.notify);
    const title = opts.title || "一盏灯";
    const away = document.hidden || !document.hasFocus();
    if (want && away && showSystemNotification(title, message, { tag: opts.tag })) {
      if (opts.sound) chime();
      flashTitle(title.replace(/^一盏灯\s*·\s*/, "") || "提醒");
      // 页面上也留一条，切回来时看得到
      toast(message, { duration: Math.max(opts.duration || 5500, 9000) });
      return;
    }
    toast(message, opts);
  }

  /* ================= 桌面提醒开关 ================= */

  const NOTIFY_DISMISS_KEY = "one-light:notifyBannerDismissed";

  function notifyBannerDismissed() {
    try { return localStorage.getItem(NOTIFY_DISMISS_KEY) === dayKey(nowDate()); } catch { return false; }
  }

  function renderNotifyBanner() {
    const box = $("#notify-banner");
    if (!box) return;
    const p = state.profile;
    const textEl = $("#notify-banner-text");
    const enableBtn = $("#notify-enable-btn");
    const dismissBtn = $("#notify-dismiss-btn");
    const show = (text, canEnable) => {
      textEl.textContent = text;
      enableBtn.hidden = !canEnable;
      dismissBtn.hidden = false;
      box.hidden = false;
    };

    if (!p || !p.schedule || p.today.status === "done" || state.screen !== "main" || params.has("demo") || !("Notification" in window)) {
      box.hidden = true;
      return;
    }
    const perm = Notification.permission;
    const enabled = perm === "granted" && !!p.schedule.notify;
    if (enabled || notifyBannerDismissed()) {
      box.hidden = true;
      return;
    }
    if (perm === "denied") {
      show("浏览器已禁止通知。点地址栏左侧的锁 / 站点设置，把「通知」改为「允许」，然后刷新这个页面。", false);
      return;
    }
    show("开启桌面提醒：到点休息、30 分钟无操作自动暂停、下班时间，都会在电脑上弹出通知（浏览器在后台或网页关着也能收到）。", true);
  }

  async function enableDesktopNotify() {
    const p = state.profile;
    if (!p) return;
    if (!("Notification" in window)) {
      toast("这个浏览器不支持桌面通知，可以换成 Chrome / Edge / Firefox 打开。", { duration: 6000 });
      return;
    }
    let perm = Notification.permission;
    if (perm === "default") {
      try { perm = await Notification.requestPermission(); } catch {}
    }
    if (perm !== "granted") {
      renderNotifyBanner();
      toast(perm === "denied"
        ? "通知被浏览器禁止了：点地址栏左侧的锁 / 站点设置，把「通知」改为「允许」，再刷新页面。"
        : "没有拿到通知权限。可以再点一次「开启桌面提醒」，或者去浏览器设置里允许本站通知。", { duration: 7000 });
      return;
    }
    p.schedule = p.schedule || defaultSchedule();
    p.schedule.notify = true;
    persist();
    if (state.cloud) ensurePushSubscription().then(() => syncPushReminders());
    else syncPushReminders();
    renderNotifyBanner();
    showSystemNotification("一盏灯 · 桌面提醒已开启", "到点休息、长时间无操作、下班时，我会在这里提醒你。", { tag: "one-light-test" });
    toast("桌面提醒已开启。到点休息、自动暂停和下班，都会弹在电脑上。", { duration: 6000 });
  }

  function dismissNotifyBanner() {
    try { localStorage.setItem(NOTIFY_DISMISS_KEY, dayKey(nowDate())); } catch {}
    const box = $("#notify-banner");
    if (box) box.hidden = true;
  }

  /* ================= 桌面悬浮小窗（Document Picture-in-Picture） ================= */

  const MINI_HTML = `
    <div class="mini" id="mini-root" data-state="idle">
      <div class="mini-head">
        <p class="mini-label">一盏灯 · 今日已工作</p>
        <button class="mini-back" id="mini-back" type="button">回到网页</button>
      </div>
      <p class="mini-time" id="mini-time">00:00:00</p>
      <p class="mini-status"><span class="mini-dot"></span><span id="mini-status-text">尚未开始</span></p>
      <div class="mini-actions">
        <button class="mini-btn" id="mini-primary" type="button">开始工作</button>
        <button class="mini-btn ghost" id="mini-end" type="button">下班</button>
      </div>
    </div>`;

  function updatePipButton() {
    const btn = $("#pip-btn");
    if (!btn) return;
    const p = state.profile;
    const show = !!p && state.screen === "main" && !!p.schedule && p.today.status !== "done" && !params.has("demo");
    btn.hidden = !show;
    const open = !!(state.pipWin && !state.pipWin.closed);
    btn.textContent = open ? "关闭悬浮小窗" : "在桌面显示悬浮小窗";
    btn.setAttribute("aria-pressed", open ? "true" : "false");
  }

  function miniPrimaryAction() {
    const p = state.profile;
    if (!p) return;
    const st = p.today.status;
    if (st === "idle" || st === "paused") startWork();
    else if (st === "lunch") endLunch();
    else if (st === "working") goLunch();
    else if (st === "done") resumeWork();
  }

  function refreshMiniWidget() {
    const pipWin = state.pipWin;
    if (!pipWin || pipWin.closed) return;
    const p = state.profile;
    if (!p) return;
    let doc;
    try { doc = pipWin.document; } catch { return; }
    const root = doc.getElementById("mini-root");
    if (!root) return;
    const t = p.today;
    const now = nowDate();

    doc.documentElement.dataset.theme = document.documentElement.dataset.theme || "day";

    const timeEl = doc.getElementById("mini-time");
    if (timeEl) timeEl.textContent = fmtDuration(elapsedMs(p, now));

    root.dataset.state = t.status;
    const labels = { idle: "尚未开始", working: "工作中", lunch: "午休中", paused: "已自动暂停", done: "已下班" };
    let label = labels[t.status] || "";
    if (t.status === "paused") {
      label = t.pausedAt ? `已自动暂停 · ${fmtHM(new Date(t.pausedAt))} 起` : "已自动暂停";
    }
    const statusText = doc.getElementById("mini-status-text");
    if (statusText) statusText.textContent = label;

    let primaryLabel = "";
    let showPrimary = true;
    let showEnd = t.status !== "done";
    let ghost = false;
    if (t.status === "idle") primaryLabel = "开始工作";
    else if (t.status === "working") { primaryLabel = "午休"; ghost = true; }
    else if (t.status === "lunch") primaryLabel = "结束午休";
    else if (t.status === "paused") primaryLabel = "继续工作";
    else if (t.status === "done") { primaryLabel = "继续工作"; showEnd = false; }
    else showPrimary = false;

    const primaryBtn = doc.getElementById("mini-primary");
    if (primaryBtn) {
      primaryBtn.hidden = !showPrimary;
      primaryBtn.textContent = primaryLabel;
      primaryBtn.className = "mini-btn" + (ghost ? " ghost" : "");
    }
    const endBtn = doc.getElementById("mini-end");
    if (endBtn) endBtn.hidden = !showEnd;
  }

  function miniTick() {
    if (state.screen === "main" && state.profile) {
      // 小窗可见时由小窗的定时器驱动，避免主网页最小化后被浏览器降频
      checkReminders(nowDate());
      checkAutoPause();
    }
    refreshMiniWidget();
  }

  async function openMiniWindow() {
    if (!("documentPictureInPicture" in window)) {
      toast("悬浮小窗需要桌面版 Chrome 或 Edge 浏览器（116 及以上版本）。", { duration: 6000 });
      return;
    }
    if (state.pipWin && !state.pipWin.closed) {
      try { state.pipWin.close(); } catch {}
      return;
    }
    try {
      const pipWin = await window.documentPictureInPicture.requestWindow({ width: 264, height: 172 });
      const doc = pipWin.document;
      doc.documentElement.lang = "zh-CN";
      doc.documentElement.dataset.theme = document.documentElement.dataset.theme || "day";
      doc.title = "一盏灯";
      [...document.querySelectorAll('link[rel="stylesheet"]')].forEach((node) => {
        const link = doc.createElement("link");
        link.rel = "stylesheet";
        link.href = node.href;
        doc.head.appendChild(link);
      });
      doc.body.className = "pip-body";
      doc.body.innerHTML = MINI_HTML;

      state.pipWin = pipWin;
      const bind = (id, fn) => {
        const el = doc.getElementById(id);
        if (el) el.addEventListener("click", fn);
      };
      bind("mini-back", () => { try { window.focus(); } catch {} });
      bind("mini-primary", miniPrimaryAction);
      bind("mini-end", endWork);
      // 点小窗也算「人在电脑前」
      const markMiniActive = () => { state.lastActiveAt = Date.now(); state.idleWarned = false; };
      ["pointerdown", "keydown"].forEach((ev) => {
        doc.addEventListener(ev, markMiniActive, { passive: true });
      });

      pipWin.addEventListener("pagehide", () => {
        if (state.pipTimer) { try { pipWin.clearInterval(state.pipTimer); } catch {} state.pipTimer = 0; }
        if (state.pipWin === pipWin) state.pipWin = null;
        updatePipButton();
      });

      state.pipTimer = pipWin.setInterval(miniTick, 1000);
      updatePipButton();
      refreshMiniWidget();
    } catch (e) {
      console.warn("打开悬浮小窗失败", e);
      toast("没有打开悬浮小窗。请再点一次，或确认浏览器没有禁用画中画。", { duration: 5000 });
    }
  }

  /* ================= 在线人数（按作息曲线模拟） ================= */

  const ONLINE_ANCHORS = [
    [0, 620], [3, 470], [6, 1150], [8, 3400], [10, 7800],
    [12, 4300], [14, 6500], [16, 7600], [18, 5400], [20, 3800],
    [22, 2500], [24, 620]
  ];

  function onlineBase(hourFloat) {
    for (let i = 0; i < ONLINE_ANCHORS.length - 1; i++) {
      const [h0, v0] = ONLINE_ANCHORS[i];
      const [h1, v1] = ONLINE_ANCHORS[i + 1];
      if (hourFloat >= h0 && hourFloat <= h1) {
        const t = (hourFloat - h0) / (h1 - h0);
        const s = t * t * (3 - 2 * t);
        return v0 + (v1 - v0) * s;
      }
    }
    return ONLINE_ANCHORS[0][1];
  }

  function setOnlineText(n) {
    const value = Math.max(0, Number(n) || 0);
    const text = value.toLocaleString("en-US");
    $$("[data-online]").forEach((el) => { el.textContent = text; });

    const loginLine = $("#login-presence");
    if (loginLine) {
      loginLine.innerHTML = value > 0
        ? `此刻，<span data-online>${text}</span> 个人正在工作——包括你这一盏。`
        : "此刻还没有人开始工作——你可以是第一个。";
    }
  }

  function renderOnline(now = nowDate()) {
    const hourFloat = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    const n = Math.round(onlineBase(hourFloat) * (1 + (Math.random() - 0.5) * 0.05));
    setOnlineText(n);
  }

  /* ================= 背景的灯 ================= */

  function initLights() {
    const canvas = $("#lights");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dots = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(26, Math.min(96, Math.round((w * h) / 26000)));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() < 0.85 ? 1 : 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.00025 + Math.random() * 0.00055,
        base: 0.05 + Math.random() * 0.1
      }));
    }

    function draw(ts) {
      const t = ts || 0;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const d of dots) {
        const breathe = 0.5 + 0.5 * Math.sin(d.phase + t * d.speed);
        const alpha = d.base + 0.055 * breathe;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${state.dotColor},${alpha.toFixed(3)})`;
        ctx.fill();
      }
      if (!state.reduceMotion) requestAnimationFrame(draw);
    }

    resize();
    draw(0);

    let timer = 0;
    window.addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        resize();
        if (state.reduceMotion) draw(0);
      }, 150);
    });
  }

  /* ================= 时钟 / 昼夜 ================= */

  function renderClock(now) {
    $("#clock").textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  }

  function applyTheme(now) {
    const h = now.getHours();
    const night = h < 7 || h >= 18;
    document.documentElement.dataset.theme = night ? "night" : "day";

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", night ? "#0b0b0b" : "#f5f5f3");

    state.dotColor = night ? "236,236,234" : "11,11,11";
  }

  /* ================= 主循环 ================= */

  function tick() {
    const now = nowDate();
    renderClock(now);
    applyTheme(now);

    if (state.profile && ensureToday(state.profile, now)) {
      persist();
      syncPushReminders();
      if (state.screen === "main") renderMain();
      toast("新的一天。把今天的节奏定一下吧。", { duration: 6000 });
    }

    if (state.screen === "main" && state.profile) {
      renderTimer();
      const text = greetingFor(now);
      if (text !== state.lastGreeting) {
        state.lastGreeting = text;
        $("#greeting").textContent = text;
      }
      checkReminders(now);
      checkAutoPause();
    }
  }

  /* ================= 匿名访问统计 ================= */

  function trackEvent(kind) {
    if (!CONFIG.supabaseUrl || !CONFIG.supabaseAnonKey) return;
    if (forceLocal || params.has("demo") || location.hostname === "localhost" || location.hostname === "127.0.0.1") return;
    try {
      let sid = "";
      try {
        sid = localStorage.getItem("one-light:sid") || "";
        if (!sid) {
          sid = Math.random().toString(36).slice(2) + Date.now().toString(36);
          localStorage.setItem("one-light:sid", sid);
        }
      } catch {}
      let ref = "";
      try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch {}
      const body = {
        kind,
        path: location.pathname.slice(0, 200),
        referrer_host: ref.slice(0, 200),
        device: window.matchMedia("(max-width: 720px)").matches ? "mobile" : "desktop",
        client_id: sid.slice(0, 64),
        user_id: state.userId || null
      };
      fetch(`${CONFIG.supabaseUrl}/rest/v1/analytics_events`, {
        method: "POST",
        keepalive: true,
        headers: {
          apikey: CONFIG.supabaseAnonKey,
          Authorization: `Bearer ${CONFIG.supabaseAnonKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify(body)
      }).catch(() => {});
    } catch {}
  }

  /* ================= 演示模式（仅预览用） ================= */

  function startDemo(mode) {
    const email = "demo@one-light.app";
    const profile = loadAccount(email);
    profile.schedule = defaultSchedule();
    profile.today = freshDay(dayKey(nowDate()));

    const now = nowDate();
    const t = profile.today;

    if (mode === "work") {
      t.status = "working";
      t.startedAt = now.getTime() - (2 * 3600 + 37 * 60 + 12) * 1000;
      t.lastBreakAt = now.getTime();
    } else if (mode === "done" || mode === "candy") {
      t.status = "done";
      const end = new Date(now);
      end.setHours(18, 42, 0, 0);
      t.endedAt = end.getTime();
      t.workedMs = (7 * 3600 + 42 * 60 + 8) * 1000;
      t.lunchMs = 60 * 60 * 1000;
      t.latePerson = lateInfo(t.date, t.endedAt);
      profile.history[t.date] = t.workedMs;
      if (mode === "candy") t.candyClaimed = true;
    } else if (mode === "setup") {
      profile.schedule = null;
    }

    profile.username = "晚间";
    profile.location = "上海 · 漕河泾";
    state.candyTotal = 8;

    state.email = email;
    state.profile = profile;
    state.lastGreeting = "";
    state.candyKey = null;

    if (mode === "setup") { openSetup(false); return; }
    showScreen("main");
    renderMain();

    // 预览模式：放几行示意数据，方便看排行榜效果（不会写入数据库）
    if (state.cloud) {
      const names = ["晚风", "阿树", "小林", "二十三楼", "泡面", "蓝", "周三", "麦子", "沉默的键盘", "一颗糖", "路灯", "慢半拍"];
      state.boardRows = names.map((name, i) => ({
        rank: i + 1,
        user_id: "preview-" + i,
        username: name,
        handle: "",
        total_ms: (9 - i * 0.55) * 3600 * 1000
      }));
      renderBoard();
    }
  }

  /* ================= 绑定 ================= */

  function bindUI() {
    $("#login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (state.pendingAuth && state.pendingAuth.retry) {
        const btn = $("#login-btn");
        btn.disabled = true;
        btn.textContent = "连接中…";
        $("#login-error").hidden = true;
        const email = state.pendingAuth.email;
        await enterAccount(email);
        if (!state.profile) {
          btn.disabled = false;
          btn.textContent = "重试进入";
        }
        return;
      }
      if (!state.pendingAuth) sendCode();
      else verifyCode();
    });
    $("#resend-btn").addEventListener("click", sendCode);
    $("#code").addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); verifyCode(); }
    });

    $("#setup-form").addEventListener("submit", saveSetup);
    $("#setup-cancel").addEventListener("click", () => {
      showScreen("main");
      renderMain();
    });

    $("#menu-btn").addEventListener("click", openMenu);
    $("#menu-close").addEventListener("click", closeMenu);
    $("#open-history").addEventListener("click", openHistory);
    $("#history-close").addEventListener("click", closeHistory);
    $("#history-export").addEventListener("click", exportHistoryCsv);
    $("#open-privacy").addEventListener("click", openPrivacy);
    $("#privacy-close").addEventListener("click", closePrivacy);
    $("#delete-data").addEventListener("click", deleteMyData);
    $("#share-btn").addEventListener("click", openShare);
    $("#share-close").addEventListener("click", closeShare);
    $("#share-download").addEventListener("click", downloadShareImage);
    $("#share-copy").addEventListener("click", copyShareText);
    $("#chart").addEventListener("click", (e) => {
      const col = e.target.closest(".bar-col");
      if (!col) return;
      $$(".bar-col", $("#chart")).forEach((b) => b.classList.toggle("selected", b === col));
      const readout = $("#chart-readout");
      if (readout) readout.textContent = col.dataset.title || "";
    });
    $("#late-line").addEventListener("click", (e) => {
      if (!e.target.closest("#late-retry")) return;
      const t = state.profile && state.profile.today;
      if (t && t.status === "done") resolveLateWorker(t, { manual: true });
    });
    $("#edit-schedule").addEventListener("click", () => {
      closeMenu();
      openSetup(true);
    });
    $("#menu-feedback").addEventListener("click", () => {
      closeMenu();
      openFeedback();
    });
    $("#logout-btn").addEventListener("click", logout);

    $("#feedback-btn").addEventListener("click", openFeedback);
    $("#feedback-close").addEventListener("click", closeFeedback);
    $("#feedback-send").addEventListener("click", submitFeedback);

    $("#claim-btn").addEventListener("click", claimCandy);
    $("#gift-btn").addEventListener("click", () => sendNote("gift"));
    $("#send-btn").addEventListener("click", () => sendNote("text"));
    $("#skip-btn").addEventListener("click", skipNote);
    $("#resume-btn").addEventListener("click", resumeWork);

    $$(".board-tab").forEach((b) => {
      b.addEventListener("click", () => loadBoard(b.dataset.period));
    });

    $("#pick-ok").addEventListener("click", confirmPicker);
    $("#pick-cancel").addEventListener("click", closePicker);

    ["pick-hour", "pick-minute"].forEach((id) => {
      const col = document.getElementById(id);
      if (!col) return;
      col.addEventListener("scroll", () => {
        markPick(col);
        clearTimeout(col._snapTimer);
        col._snapTimer = setTimeout(() => {
          const i = pickIndex(col);
          col.scrollTo({ top: i * PICK_ITEM_H, behavior: "smooth" });
          markPick(col);
        }, 220);
      });
    });

    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".time-btn");
      if (btn) { openPicker(btn.dataset.for); return; }
      const item = e.target.closest(".pick-item");
      if (item) {
        const col = item.parentElement;
        col.scrollTo({ top: Number(item.dataset.v) * PICK_ITEM_H, behavior: "smooth" });
      }
    });

    ["menu", "feedback", "history", "privacy", "share"].forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener("click", (e) => { if (e.target === el) el.hidden = true; });
    });

    document.getElementById("time-picker").addEventListener("click", (e) => {
      if (e.target.id === "time-picker") closePicker();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        $("#menu").hidden = true;
        $("#feedback").hidden = true;
        $("#history").hidden = true;
        $("#privacy").hidden = true;
        $("#share").hidden = true;
        if (pickerTarget) closePicker();
      }
    });

    document.addEventListener("click", unlockAudio, { once: true });

    // 记录用户最近一次操作时间，用于「长时间无操作自动暂停」
    const markActive = () => { state.lastActiveAt = Date.now(); state.idleWarned = false; };
    ["pointerdown", "pointermove", "keydown", "touchstart", "scroll", "wheel"].forEach((ev) => {
      document.addEventListener(ev, markActive, { passive: true });
    });

    $("#notify-enable-btn").addEventListener("click", enableDesktopNotify);
    $("#notify-dismiss-btn").addEventListener("click", dismissNotifyBanner);
    $("#pip-btn").addEventListener("click", openMiniWindow);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        resetTitle();
        renderNotifyBanner();
      }
    });
    window.addEventListener("focus", () => {
      resetTitle();
      renderNotifyBanner();
    });
  }

  /* ================= 启动 ================= */

  async function boot() {
    bindUI();

    const now = nowDate();
    renderClock(now);
    applyTheme(now);
    if (state.cloud) fetchOnlineCloud();
    else renderOnline(now);
    initLights();

    const demo = params.get("demo");
    if (!demo) trackEvent("visit");

    if (demo) {
      startDemo(demo);
    } else if (state.cloud) {
      try {
        const { data: { session } } = await sb.auth.getSession();
        if (session) await enterAccount(session.user.email);
        else { resetLogin(); showScreen("login"); }
      } catch (e) {
        console.warn("恢复登录失败", e);
        resetLogin();
        showScreen("login");
      }
    } else {
      const session = getSession();
      if (session) await enterAccount(session);
      else { resetLogin(); showScreen("login"); }
    }

    setInterval(tick, 1000);
    if (state.cloud) {
      setInterval(fetchOnlineCloud, 15000);
      setInterval(heartbeat, 30000);
      setInterval(() => { if (state.screen === "main") loadBoard(); }, 60000);
      setInterval(() => { if (state.screen === "main") pollInbox(); }, 45000);
      // 切回页面时刷新留言和排行榜
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
          if (state.screen === "main") { pollInbox(); loadBoard(); fetchOnlineCloud(); }
          if (state.cloud && state.userId && state.syncFailed) cloudSave();
        } else {
          flushCloudSave();
        }
      });
      window.addEventListener("pagehide", flushCloudSave);
      window.addEventListener("online", () => {
        if (state.cloud && state.userId) {
          if (state.syncFailed) cloudSave();
          fetchOnlineCloud();
          if (state.screen === "main") loadBoard();
        }
      });
    } else {
      setInterval(() => renderOnline(nowDate()), 4500);
    }

    // 注册 Service Worker（PWA：可安装、离线时兜底、桌面通知点击回到页面）
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      navigator.serviceWorker.register("./sw.js")
        .then((reg) => { state.swReg = reg; })
        .catch((e) => console.warn("Service Worker 注册失败", e));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
