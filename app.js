'use strict';
/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const at = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const add = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
const gap = (a, b) => Math.round((at(b) - at(a)) / 864e5);
const today = () => iso(new Date());
const monday = (s) => add(s, -((at(s).getDay() + 6) % 7));
const DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dn = (s) => DN[at(s).getDay()];
const long = (s) => at(s).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : null; };
const r1 = (n) => Math.round(n * 10) / 10;
const fmt = (n) => Math.round(n).toLocaleString('en-GB');
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const hm = (h) => { const m = Math.round(h * 60); return Math.floor(m / 60) + 'h ' + pad(m % 60) + 'm'; };
const hmFields = (k, l, h) => { const m = h == null ? null : Math.round(h * 60); return `<div class="field">${l}<div class="hm"><input id="${k}-h" data-c="${k}" inputmode="numeric" aria-label="${l}, hours" value="${m == null ? '' : Math.floor(m / 60)}"><span>h</span><input id="${k}-m" data-c="${k}" inputmode="numeric" aria-label="${l}, minutes" value="${m == null ? '' : m % 60}"><span>min</span></div></div>`; };
const LB = 0.45359237;
const CHECK = '<svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M2 7.5 5.5 11 12 3.5"/></svg>';

/* ---------- exercise library: name, main muscles, helper muscles, mode (w weight, b bodyweight, t seconds) ---------- */
const MG = ['chest', 'shoulders', 'arms', 'back', 'core', 'glutes', 'quads', 'hamstrings', 'calves'];
const LIB = {
  floorpress: ['Dumbbell floor press', 'chest', 'arms', 'w'], benchdb: ['Dumbbell bench press', 'chest', 'arms shoulders', 'w'], bench: ['Barbell bench press', 'chest', 'arms shoulders', 'w'],
  chestpress: ['Machine chest press', 'chest', 'arms', 'w'], pecdeck: ['Pec deck', 'chest', '', 'w'], fly1: ['Single-arm cable fly', 'chest', '', 'w'], fly: ['Cable fly', 'chest', '', 'w'], flylow: ['Low cable fly', 'chest', 'shoulders', 'w'],
  pushup: ['Weighted push-up', 'chest', 'arms core', 'w'], ringpush: ['Ring push-up', 'chest', 'arms core', 'b'], pushupb: ['Push-up', 'chest', 'arms core', 'b'],
  pressdb: ['Dumbbell shoulder press', 'shoulders', 'arms', 'w'], presskb: ['Kettlebell shoulder press', 'shoulders', 'arms', 'w'], front: ['Dumbbell front raise', 'shoulders', '', 'w'], lateral: ['Dumbbell lateral raise', 'shoulders', '', 'w'], latcable: ['Cable lateral raise', 'shoulders', '', 'w'], facepull: ['Face pull', 'shoulders', 'back', 'w'],
  pushdown: ['Triceps pushdown', 'arms', '', 'w'], rope: ['Triceps rope pushdown', 'arms', '', 'w'], triext: ['Dumbbell triceps extension', 'arms', '', 'w'], tripress: ['Seated triceps press', 'arms', '', 'w'], tridip: ['Seated triceps dip machine', 'arms', '', 'w'], trimach: ['Machine triceps extension', 'arms', '', 'w'],
  curl: ['Cable biceps curl', 'arms', '', 'w'], curlback: ['Behind-the-back cable curl', 'arms', '', 'w'], curlback2: ['Behind-the-back cable curl (old log)', 'arms', '', 'w'], curlrope: ['Rope biceps curl', 'arms', '', 'w'], curldb: ['Dumbbell biceps curl', 'arms', '', 'w'], conc: ['Concentration curl', 'arms', '', 'w'], preacher: ['Barbell preacher curl', 'arms', '', 'w'], preachm: ['Machine preacher curl', 'arms', '', 'w'],
  row: ['Seated cable row', 'back', 'arms', 'w'], rowdb: ['Dumbbell row', 'back', 'arms', 'w'], rowm: ['Converging machine row', 'back', 'arms', 'w'], gorilla: ['Gorilla row', 'back', 'arms', 'w'], lat: ['Lat pulldown', 'back', 'arms', 'w'], latm: ['Machine lat pulldown', 'back', 'arms', 'w'], latclose: ['Close-grip lat pulldown', 'back', 'arms', 'w'], vert: ['Vertical traction machine', 'back', 'arms', 'w'], straight: ['Straight-arm pulldown', 'back', '', 'w'], straightrope: ['Rope straight-arm pulldown', 'back', '', 'w'],
  pullup: ['Pull-up', 'back', 'arms', 'b'], pullwide: ['Wide-grip pull-up', 'back', 'arms', 'b'], chinup: ['Chin-up', 'back', 'arms', 'b'], shrug: ['Dumbbell shrug', 'back', '', 'w'],
  legraise: ['Leg raise on parallel bars', 'core', '', 'b'], plank: ['Plank', 'core', '', 't'], revplank: ['Reverse plank', 'core', 'glutes', 't'], crunch: ['Crunch', 'core', '', 'b'], crunchm: ['Machine crunch', 'core', '', 'w'], cablecrunch: ['Cable crunch', 'core', '', 'w'], heel: ['Heel touches', 'core', '', 'b'], scissor: ['Scissor kicks', 'core', '', 'b'],
  legext: ['Leg extension', 'quads', '', 'w'], legcurl: ['Seated leg curl', 'hamstrings', '', 'w'], legpress: ['Horizontal leg press', 'quads', 'glutes', 'w'], squat: ['Barbell squat', 'quads', 'glutes hamstrings', 'w'], goblet: ['Goblet squat', 'quads', 'glutes', 'w'], rdl: ['Dumbbell Romanian deadlift', 'hamstrings', 'glutes back', 'w'], bulgarian: ['Bulgarian split squat', 'quads glutes', 'hamstrings', 'w'],
  thrust: ['Barbell hip thrust', 'glutes', 'hamstrings', 'w'], thrustsm: ['Smith machine hip thrust', 'glutes', 'hamstrings', 'w'], abd: ['Hip abduction', 'glutes', '', 'w'], adduct: ['Hip adduction', 'quads', '', 'w'], calfdb: ['Standing dumbbell calf raise', 'calves', '', 'w'], calfm: ['Machine calf raise', 'calves', '', 'w'],
};
const ex = (id) => LIB[id] || [id, '', '', 'w'];
const TPL = {
  push: [['floorpress', 4, 8], ['fly1', 4, 12], ['lateral', 3, 12], ['pushdown', 4, 10], ['cablecrunch', 3, 15]],
  pull: [['row', 4, 10], ['lat', 4, 10], ['facepull', 3, 12], ['pullup', 3, 5], ['curl', 4, 10], ['legraise', 3, 15]],
  legs: [['legext', 4, 11], ['legcurl', 4, 11], ['goblet', 3, 10], ['rdl', 3, 10], ['thrustsm', 3, 15], ['calfdb', 4, 16]],
  upper: [['lat', 3, 10], ['fly', 3, 12], ['facepull', 3, 12], ['shrug', 3, 16], ['conc', 3, 10], ['rope', 3, 10], ['plank', 3, 60]],
};
const TYPES = { walk: ['Walk', 45], push: ['Push day', 75], pull: ['Pull day', 80], legs: ['Leg day', 80], upper: ['Upper body', 70], run: ['Run', 0], soccer: ['Soccer', 90], bike: ['Bike', 60], rest: ['Rest day', 0] };
const SHORT = { push: 'Push', pull: 'Pull', legs: 'Legs', upper: 'Upper', run: 'Run', soccer: 'Soccer', bike: 'Bike', walk: 'Walk', rest: 'Rest' };
const GYM = ['push', 'pull', 'legs', 'upper'];
const isGym = (t) => GYM.includes(t);
const PROFILE = { start: null, base: 2400, deficit: 200, protein: 180, km: 8, sleep: 8, water: 2500, fast: 14, unit: 'kg', gymUnit: 'lb', gym: '', protect: [], restSec: 90, week: ['push', 'run', 'pull', 'legs', 'rest', 'run', 'upper'], runs: [4, 6],
  targets: { chest: 12, shoulders: 8, arms: 14, back: 14, core: 10, glutes: 8, quads: 10, hamstrings: 10, calves: 8 }, goal: { kg: null, fat: null, by: null } };

/* ---------- storage: everything works offline, then syncs ---------- */
const mem = {};
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } }, set: (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch { flash = 'This device is out of storage, so new entries may not be kept offline.'; } }, del: (k) => { delete mem[k]; try { localStorage.removeItem(k); } catch { /* memory only */ } } };
const load = (k, d) => { try { return JSON.parse(store.get(k)) ?? d; } catch { return d; } };
let flash = '';
let D = load('hc.docs', {});
let conn = load('hc.conn', null);
let cursor = load('hc.cursor', null);
let draft = load('hc.draft', null);
let clock = 0;
const saveDocs = () => { cache = {}; store.set('hc.docs', JSON.stringify(D)); };
let cache = {};
const get = (k, id) => { const x = D[k + '/' + id]; return x && !x.x ? x.d : null; };
const all = (k) => cache[k] || (cache[k] = Object.entries(D).filter(([key, v]) => key.startsWith(k + '/') && !v.x).map(([key, v]) => ({ id: key.slice(k.length + 1), ...v.d })).sort((a, b) => (a.id < b.id ? -1 : 1)));
const put = (k, id, d) => { D[k + '/' + id] = { d, u: Date.now() + (++clock) / 1000, s: 1 }; saveDocs(); later(); };
const drop = (k, id) => { const o = D[k + '/' + id]; if (o) { D[k + '/' + id] = { d: o.d, x: 1, u: Date.now() + (++clock) / 1000, s: 1 }; saveDocs(); later(); } };
const saveDraft = () => { if (draft) store.set('hc.draft', JSON.stringify(draft)); else store.del('hc.draft'); };
const P = () => { const p = get('profile', 'me') || {}; return { ...PROFILE, ...p, targets: { ...PROFILE.targets, ...p.targets }, goal: { ...PROFILE.goal, ...p.goal } }; };
const setP = (o) => put('profile', 'me', { ...(get('profile', 'me') || {}), ...o });

/* ---------- Supabase ---------- */
let state = '', timer = 0, busy = false, again = false;
const later = () => { clearTimeout(timer); timer = setTimeout(sync, 1200); };
async function api(path, opt = {}, auth = true) {
  const h = { apikey: conn.key, 'Content-Type': 'application/json', ...opt.headers };
  if (auth) h.Authorization = 'Bearer ' + conn.token;
  const r = await fetch(conn.url + path, { ...opt, headers: h });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { /* not json */ }
  if (!r.ok) { const e = new Error(j?.msg || j?.message || j?.error_description || 'Error ' + r.status); e.status = r.status; throw e; }
  return j;
}
const keep = (j) => { conn = { ...conn, token: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000, uid: j.user?.id || conn.uid }; store.set('hc.conn', JSON.stringify(conn)); };
async function signIn(url, key, email, password) {
  const old = conn; conn = { url: url.trim().replace(/\/(rest|auth)\/v1.*$/, '').replace(/\/+$/, ''), key: key.trim() };
  if (!/^(https:|http:..localhost)/.test(conn.url)) { conn = old; throw new Error("The project URL starts with https://"); }
  if (/^sb_secret_/.test(conn.key)) { conn = old; throw new Error('That is the secret key. Use the publishable key instead.'); }
  try { keep(await api('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: email.trim(), password }) }, false)); } catch (e) { conn = old; throw e; }
  cursor = null; store.del('hc.cursor');
  await sync();
}
async function sync() {
  if (!conn?.refresh) return;
  if (busy) { again = true; return; }
  busy = true;
  try {
    if (Date.now() > conn.exp) keep(await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: conn.refresh }) }, false));
    // On a new device, pull first so an empty profile never replaces a real one.
    if (!cursor) await pull();
    const dirty = Object.entries(D).filter(([, v]) => v.s);
    for (let i = 0; i < dirty.length; i += 200) {
      const part = dirty.slice(i, i + 200);
      await api('/rest/v1/docs?on_conflict=user_id,kind,id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(part.map(([k, v]) => ({ kind: k.slice(0, k.indexOf('/')), id: k.slice(k.indexOf('/') + 1), data: v.d, deleted: !!v.x }))) });
      part.forEach(([k, v]) => { if (D[k].u === v.u) delete D[k].s; });
    }
    if (dirty.length) saveDocs();
    await pull();
    state = 'Synced ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    state = e instanceof TypeError ? 'Offline, will retry' : 'Sync problem: ' + e.message;
    if (e.status === 400 && /refresh/i.test(e.message)) { conn = { ...conn, refresh: null }; store.set('hc.conn', JSON.stringify(conn)); state = 'Please sign in again'; }
  }
  busy = false;
  if (tab === 'coach') { const s = $('#syncstate'); if (s) s.textContent = state; }
  if (again) { again = false; later(); }
}
async function pull() {
  const since = cursor ? new Date(new Date(cursor) - 5000).toISOString() : null;
  let last = cursor, changed = false;
  for (let off = 0; ; off += 1000) {
    const rows = await api('/rest/v1/docs?select=kind,id,data,deleted,updated_at&order=updated_at,kind,id&limit=1000&offset=' + off + (since ? '&updated_at=gt.' + encodeURIComponent(since) : ''));
    for (const r of rows) {
      const k = r.kind + '/' + r.id, o = D[k];
      if (!last || r.updated_at > last) last = r.updated_at;
      if (o?.s) continue;
      if (!o || !!o.x !== r.deleted || JSON.stringify(o.d) !== JSON.stringify(r.data)) { D[k] = { d: r.data, u: 0, ...(r.deleted ? { x: 1 } : {}) }; changed = true; }
    }
    if (rows.length < 1000) break;
  }
  cursor = last || new Date(0).toISOString(); store.set('hc.cursor', JSON.stringify(cursor));
  if (changed) { saveDocs(); if (!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) render(); }
}

/* ---------- training logic ---------- */
const template = (t) => get('template', t)?.ex || TPL[t] || [];
const workouts = () => all('workout');
// A planned walk is done when Apple Health reaches the distance target. Nothing is logged by hand.
const walked = (d) => { const m = get('move', d); return m?.km >= P().km && planFor(d).type === 'walk' ? [{ date: d, type: 'walk', km: r1(m.km), min: Math.round(m.km * 12) }] : []; };
const doneOn = (d) => { const a = workouts().filter((w) => w.date === d); return a.length ? a : walked(d); };
// A walk never hides or replaces the session planned that day.
const sess = (d) => { const a = doneOn(d), b = a.filter((w) => w.type !== 'walk'); return b.length || !['rest', 'walk'].includes(planFor(d).type) ? b : a; };
const isDone = (d, t) => doneOn(d).some((w) => w.type === t || (isGym(t) && w.ex));
function planFor(d) {
  const o = get('plan', d); if (o) return o;
  const p = P(); if (!p.start || d < p.start) return { type: 'rest', before: true };
  const type = p.week[(at(d).getDay() + 6) % 7];
  if (type !== 'run') return { type };
  const wk = Math.floor(gap(monday(p.start), monday(d)) / 7), blk = Math.floor(wk / 4), s = wk % 4;
  const longRun = p.week.lastIndexOf('run') === (at(d).getDay() + 6) % 7;
  return { type, km: Math.min(longRun ? 18 : 8, (longRun ? p.runs[1] + blk * 1.5 : p.runs[0] + blk) + (s < 3 ? s * 0.5 : 0)) };
}
const minutes = (p) => p.type === 'run' ? Math.round(p.km * 6.7) : p.type === 'rest' ? 0 : Math.round(TYPES[p.type][1] * (p.light ? 0.75 : 1));
const hits = (t) => t === 'run' ? ['quads', 'hamstrings', 'calves'] : t === 'soccer' || t === 'bike' ? ['quads', 'hamstrings', 'calves'] : isGym(t) ? [...new Set(template(t).flatMap(([id]) => ex(id)[1].split(' ')))] : [];
// The automatic coach: moves missed sessions, protects sore muscles, eases off after bad sleep.
function adapt() {
  const p = P(), t = today(); if (!p.start || t < p.start || draft) return;
  const mon = monday(t), days = [...Array(7)].map((_, i) => add(mon, i));
  const past = days.filter((d) => d < t && d >= p.start), left = days.filter((d) => d >= t);
  const missed = past.filter((d) => { const q = planFor(d); return !['rest', 'walk'].includes(q.type) && !isDone(d, q.type); }).sort((a, b) => isGym(planFor(b).type) - isGym(planFor(a).type));
  for (const d of missed) {
    const q = planFor(d), free = left.find((x) => planFor(x).type === 'rest' && !planFor(x).fixed);
    if (free) put('plan', free, { type: q.type, km: q.km, note: 'Moved from ' + dn(d), fixed: 1 });
    put('plan', d, { type: 'rest', note: TYPES[q.type][0] + (free ? ' moved to ' + dn(free) : ' missed'), fixed: 1 });
  }
  const q = planFor(t), di = get('diary', t) || {}, y = get('diary', add(t, -1)) || {};
  if (q.type === 'rest' || q.checked || isDone(t, q.type)) return;
  const sore = di.sore?.length ? di.sore : di.sore ? [] : y.sore || [];
  const clash = (type) => hits(type).filter((m) => sore.includes(m));
  if (clash(q.type).length > (isGym(q.type) && q.type !== 'legs' ? 1 : 0)) {
    const swap = left.slice(1).find((d) => { const z = planFor(d); return z.type !== 'rest' && !z.fixed && !clash(z.type).length; });
    if (swap) { const z = planFor(swap); put('plan', t, { ...z, note: TYPES[q.type][0] + ' moved to ' + dn(swap) + ', ' + clash(q.type)[0] + ' sore', checked: 1 }); put('plan', swap, { ...q, note: 'Moved from ' + dn(t) }); return; }
    put('plan', t, { ...q, light: true, note: 'Lighter, ' + clash(q.type)[0] + ' sore', checked: 1 }); return;
  }
  if (di.sleep && di.sleep < 6) put('plan', t, { ...q, light: true, km: q.km && r1(q.km * 0.75), note: 'Lighter after ' + hm(di.sleep) + ' of sleep', checked: 1 });
}
const history = (id) => workouts().filter((w) => w.ex).flatMap((w) => w.ex.filter((e) => e.id === id && e.sets.length).map((e) => ({ date: w.date, sets: e.sets }))).reverse().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
const topW = (sets) => Math.max(0, ...sets.map((s) => s[0] || 0));
const gu = () => P().gymUnit;
const show = (kg) => kg == null ? '' : String(gu() === 'lb' ? Math.round(kg / LB * 2) / 2 : Math.round(kg * 4) / 4);
const toKg = (v) => { const n = num(v); return n == null ? null : gu() === 'lb' ? n * LB : n; };
const stepKg = () => gu() === 'lb' ? 5 * LB : 2.5;
function suggest(id, n, reps) {
  const [, main, , mode] = ex(id), h = history(id), out = [];
  let t = null;
  if (mode === 'w' && h.length) {
    const lastTop = topW(h[0].sets), since = gap(h[0].date, today()), best = Math.max(...h.filter((x) => gap(x.date, today()) <= 120).map((x) => topW(x.sets)), 0);
    const hard = h[0].sets.filter((s) => (s[0] || 0) >= lastTop * 0.98), hit = hard.every((s) => (s[1] || 0) >= reps);
    const careful = P().protect.some((m) => main.includes(m));
    if (since > 90) t = lastTop * 0.7; else if (since >= 21) t = lastTop * 0.85; else if (since >= 12) t = lastTop * 0.92;
    else if (!hit || careful) t = lastTop; else if (lastTop < best * 0.97) t = Math.min(best, lastTop * 1.08); else t = lastTop + stepKg();
  }
  const ramp = n >= 4 ? [0.6, 0.8] : n === 3 ? [0.75] : [];
  for (let i = 0; i < n; i++) {
    const w = t ? Math.max(stepKg(), Math.round(t * (ramp[i] || 1) / stepKg()) * stepKg()) : null;
    out.push({ w, r: mode === 't' ? null : reps, s: mode === 't' ? reps : null, on: false });
  }
  return { id, reps, open: false, sets: out };
}
function makeSession(type, light) {
  return { type, date: today(), t0: null, ex: template(type).map(([id, n, r]) => suggest(id, Math.max(2, n - (light ? 1 : 0)), r)) };
}
let preview = null;
const session = () => { if (draft) return draft; const p = planFor(today()); const k = p.type + (p.light || '') + today() + workouts().length + gu(); if (preview?.k !== k) preview = { k, s: makeSession(p.type, p.light) }; return preview.s; };
const begin = () => { if (!draft) { draft = session(); preview = null; } if (!draft.t0) draft.t0 = Date.now(); saveDraft(); };
function volume(days) {
  const v = Object.fromEntries(MG.map((m) => [m, 0])), from = add(today(), 1 - days);
  for (const w of workouts()) if (w.ex && w.date >= from && w.date <= today()) for (const e of w.ex) {
    const t = topW(e.sets), n = e.sets.filter((s) => !t || (s[0] || 0) >= t * 0.75).length, [, a, b] = ex(e.id);
    a.split(' ').forEach((m) => { if (m in v) v[m] += n; }); b.split(' ').forEach((m) => { if (m in v) v[m] += n / 2; });
  }
  return v;
}
/* ---------- body and food numbers ---------- */
function weights() {
  if (cache._w) return cache._w;
  const a = all('weight').filter((x) => x.kg);
  // A one-off body fat reading more than 2 points from its neighbours is ignored.
  const f = a.filter((x) => x.fat);
  f.forEach((x, i) => { const n = f.slice(Math.max(0, i - 5), i + 6).map((y) => y.fat).sort((p, q) => p - q); x.ok = Math.abs(x.fat - n[n.length >> 1]) <= 2; });
  return (cache._w = a);
}
const avg = (d, key = 'kg', days = 7) => { const v = weights().filter((x) => x.id > add(d, -days) && x.id <= d && (key === 'kg' || x.ok)).map((x) => x[key]); return v.length ? mean(v) : null; };
const lastW = () => { const w = weights(); return w.length ? avg(w[w.length - 1].id) : null; };
const lastF = () => { const f = weights().filter((x) => x.ok); return f.length ? avg(f[f.length - 1].id, 'fat') : null; };
const kg = (v, d = 1) => v == null ? '' : (P().unit === 'lb' ? v / LB : v).toFixed(d);
function burn(d) {
  const w = lastW() || 85, done = doneOn(d), p = planFor(d);
  const one = (x) => x.type === 'run' ? (x.km || 0) * w * 0.7 : x.type === 'walk' ? (x.km || (x.min || minutes(x)) / 12) * w * 0.5 : (x.min || minutes(x)) * (x.ex || isGym(x.type) ? 3.3 : 6);
  if (done.length) return done.reduce((s, x) => s + one(x), 0);
  return p.type === 'rest' ? 0 : one({ ...p, min: minutes(p) });
}
// Whole-day burn from the watch: resting plus active. Today is completed with your recent averages, then settles on the real number.
function dayBurn(d) {
  const m = get('move', d), t = today(); if (!m?.resting) return null;
  const a = m.active || 0; if (d < t) return { rest: m.resting, act: a, total: m.resting + a };
  const past = all('move').filter((x) => x.id < d && x.id >= add(d, -14) && x.resting > 900), n = m.at && iso(new Date(m.at)) === d ? new Date(m.at) : new Date(), f = Math.min(1, (n.getHours() + n.getMinutes() / 60) / 24);
  const r = past.length ? Math.max(m.resting, mean(past.map((x) => x.resting))) : f > 0.25 ? m.resting / f : null; if (!r) return null;
  const more = past.length ? mean(past.map((x) => x.active || 0)) * (1 - f) : doneOn(d).length ? 0 : burn(d);
  return { rest: m.resting, act: a, total: r + a + more, est: 1 };
}
const kcalTarget = (d) => { const p = P(), b = dayBurn(d); return Math.round(((b ? b.total : p.base + burn(d)) - p.deficit) / 10) * 10; };
function measured() {
  const t = today(), f = all('food').filter((x) => x.kcal > 800 && x.id < t && x.id >= add(t, -28));
  if (f.length < 14) return { n: f.length };
  const a = f[0].id, b = f[f.length - 1].id, w0 = avg(add(a, 3)), w1 = avg(b), span = gap(add(a, 3), b);
  if (!w0 || !w1 || span < 10) return { n: f.length };
  return { n: f.length, kcal: Math.round((mean(f.map((x) => x.kcal)) - (w1 - w0) / span * 7700) / 10) * 10 };
}

/* ---------- charts ---------- */
function line(pts, o = {}) {
  if (pts.length < 2) return '<p class="sub chartless">Not enough data for this period yet.</p>';
  const F = o.f || ((v) => v.toFixed(1)), W = 350, H = 150, R = o.r || 48, x0 = at(pts[0][0]).getTime(), x1 = at(pts[pts.length - 1][0]).getTime(), ys = pts.map((p) => p[1]);
  const g = o.goal; let lo = Math.min(...ys, g ?? Infinity), hi = Math.max(...ys, g ?? -Infinity); const m = Math.max(0.4, (hi - lo) * 0.12); lo -= m; hi += m;
  const X = (d) => (at(d).getTime() - x0) / (x1 - x0) * (W - R), Y = (v) => 14 + (hi - v) / (hi - lo) * 108;
  const path = pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('');
  const lab = (d) => at(d).toLocaleDateString('en-GB', x1 - x0 > 2e10 ? { month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' });
  const e = pts[pts.length - 1];
  const gy = g == null ? 0 : Y(g), ty = Math.abs(gy - Y(e[1])) < 17 ? Y(e[1]) + (gy >= Y(e[1]) ? 17 : -17) : gy;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label)}"><path d="${path}L${W - R} 126L0 126Z" fill="#3a1706"/><path d="${path}" fill="none" stroke="#FFC400" stroke-width="3" stroke-linejoin="round"/>${g == null ? '' : `<line x1="0" x2="${W - R}" y1="${gy}" y2="${gy}" stroke="#3ddc68" stroke-width="2" stroke-dasharray="6 5"/><text x="${W - R + 10}" y="${ty + 5}" font-size="14" font-weight="700" fill="#3ddc68">${F(g)}</text>`}<circle cx="${W - R}" cy="${Y(e[1])}" r="5" fill="#FFC400"/><text x="${W - R + 10}" y="${Y(e[1]) + 5}" font-size="16" font-weight="700" fill="#FFF">${F(e[1])}</text><text x="0" y="${Math.max(10, Math.min(...pts.filter((p) => X(p[0]) < 46).map((p) => Y(p[1]))) - 9)}" font-size="14" font-weight="600" fill="#FFF">${F(pts[0][1])}</text><text x="0" y="145" font-size="13" fill="#b9b9c6">${lab(pts[0][0])}</text><text x="${W - R}" y="145" text-anchor="end" font-size="13" fill="#b9b9c6">${lab(e[0])}</text></svg>`;
}
function bars(pts, days, o) {
  const F = o.f, W = 350, R = o.r, n = days, end = today(), g = o.goal, hi = Math.max(...pts.map((p) => p[1]), g ?? 0) * 1.08 || 1, sw = (W - R) / n, Y = (v) => 126 - v / hi * 108, v = Object.fromEntries(pts);
  const gy = g == null ? 0 : Y(g), lab = (d) => at(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `<svg class="chart" viewBox="0 0 ${W} 150" role="img" aria-label="${esc(o.label)}">${[...Array(n)].map((_, i) => { const d = add(end, i - n + 1), x = v[d], X = i * sw + sw * 0.13, w = sw * 0.74; return `${x == null ? `<rect x="${X}" y="124" width="${w}" height="2" fill="#41414d"/>` : `<rect x="${X}" y="${Y(x)}" width="${w}" height="${126 - Y(x)}" fill="#FFC400"/>${n <= 7 ? `<text x="${X + w / 2}" y="${Y(x) + (126 - Y(x) > 20 ? 15 : -4)}" text-anchor="middle" font-size="11" font-weight="700" fill="${126 - Y(x) > 20 ? '#000' : '#FFF'}">${o.s(x)}</text>` : ''}`}${n <= 7 ? `<text x="${X + w / 2}" y="145" text-anchor="middle" font-size="13" fill="#b9b9c6">${dn(d)}</text>` : ''}`; }).join('')}${g == null ? '' : `<line x1="0" x2="${W - R}" y1="${gy}" y2="${gy}" stroke="#3ddc68" stroke-width="2" stroke-dasharray="6 5"/><text x="${W - R + 6}" y="${gy + 5}" font-size="14" font-weight="700" fill="#3ddc68">${F(g)}</text>`}${n > 7 ? `<text x="0" y="145" font-size="13" fill="#b9b9c6">${lab(add(end, 1 - n))}</text><text x="${W - R}" y="145" text-anchor="end" font-size="13" fill="#b9b9c6">${lab(end)}</text>` : ''}</svg>`;
}
// Every chart has the same two switches: the period, and single days or the 7-day average.
const short = (h) => { const m = Math.round(h * 60); return Math.floor(m / 60) + ':' + pad(m % 60); }, n1 = (v) => v.toFixed(1), n0 = (v) => fmt(v);
const SER = {
  kg: { n: 'Weight', body: 1, f: n1, u: () => ' ' + P().unit }, fat: { n: 'Body fat', body: 1, f: n1, u: () => '%' }, lean: { n: 'Lean mass', body: 1, f: n1, u: () => ' ' + P().unit },
  sleep: { n: 'Time asleep', k: 'diary', v: (x) => x.sleep, f: hm, s: short, g: () => P().sleep },
  screen: { n: 'Screen time', k: 'diary', v: (x) => x.screen, f: hm, s: short },
  fast: { n: 'Fasting', f: hm, s: short, g: () => P().fast },
  water: { n: 'Water', k: 'diary', v: (x) => x.water && x.water / 1000, f: n1, s: n1, u: () => ' L', g: () => P().water / 1000 },
  km: { n: 'On foot', k: 'move', v: (x) => x.km, f: n1, s: n1, u: () => ' km', g: () => P().km },
  protein: { n: 'Protein', k: 'food', v: (x) => x.protein, f: n0, s: n0, u: () => ' g', g: () => P().protein },
  kcal: { n: 'Calories', k: 'food', v: (x) => x.kcal, f: n0, s: n0, u: () => ' kcal' },
};
const PER = [[7, '1W'], [30, '1M'], [90, '3M'], [365, '1Y'], [0, 'All']];
let CH = load('hc.charts', {});
const chs = (k) => ({ p: SER[k].body ? 365 : 7, a: SER[k].body ? 1 : 0, ...CH[k] });
const setCh = (k, o) => { CH[k] = { ...chs(k), ...o }; store.set('hc.charts', JSON.stringify(CH)); render(); };
function series(k) {
  if (k === 'fast') { const o = {}; all('fast').filter((x) => x.end).forEach((x) => { const d = iso(new Date(x.end)); o[d] = Math.max(o[d] || 0, (x.end - x.start) / 36e5); }); return Object.entries(o).sort((a, b) => (a[0] < b[0] ? -1 : 1)); }
  if (SER[k].body) { const q = k !== 'fat' && P().unit === 'lb' ? LB : 1; return weights().filter((x) => k === 'kg' || x.ok).map((x) => [x.id, (k === 'kg' ? x.kg : k === 'fat' ? x.fat : x.kg * (1 - x.fat / 100)) / q]); }
  return all(SER[k].k).map((x) => [x.id, SER[k].v(x)]).filter((x) => x[1] != null && x[1] !== '');
}
function chart(k, goal) {
  const c = SER[k], st = chs(k), raw = series(k), end = c.body && raw.length ? raw[raw.length - 1][0] : today(), from = st.p ? add(end, 1 - st.p) : '0', cut = raw.filter((x) => x[0] >= from && x[0] <= end);
  const pts = !st.a ? cut : c.body ? trend(st.p, k) : cut.map(([d]) => [d, mean(raw.filter((x) => x[0] > add(d, -7) && x[0] <= d).map((x) => x[1]))]);
  const g = goal === undefined ? c.g?.() : goal, o = { label: c.n + ', ' + (st.a ? '7-day average' : 'single days'), goal: g, f: c.f, s: c.s, r: c.f === hm ? 66 : 48 };
  const seg = (a, L, on) => `<div class="seg sm">${L.map(([v, l]) => `<button data-a="${a}" data-k="${k}" data-v="${v}" class="${on === v ? 'on' : ''}" aria-pressed="${on === v}">${l}</button>`).join('')}</div>`;
  return `${cut.length ? `<p class="avgl">Average <b>${c.f(mean(cut.map((x) => x[1])))}${c.u ? c.u() : ''}</b></p>` : ''}${!st.a && !c.body && st.p && st.p <= 30 && cut.length ? bars(cut, st.p, o) : line(pts, o)}${seg('cper', PER, st.p)}${seg('cm', [[0, 'Single days'], [1, '7-day average']], st.a)}`;
}
function trend(days, key = 'kg') {
  const w = weights().filter((x) => key === 'kg' || x.ok); if (!w.length) return [];
  const end = w[w.length - 1].id, from = days ? add(end, -days) : w[0].id;
  const pts = w.filter((x) => x.id >= from).map((x) => [x.id, key === 'lean' ? avg(x.id) * (1 - avg(x.id, 'fat') / 100) : avg(x.id, key)]);
  return pts.map(([d, v]) => [d, key !== 'fat' && P().unit === 'lb' ? v / LB : v]);
}
const SIL='M0 40 L9 42 L10 54 C20 62 36 62 44 68 C54 74 56 88 56 100 C60 116 62 130 63 142 C68 158 68 176 68 192 C72 202 70 214 65 216 C60 214 60 202 61 194 C56 176 52 160 51 146 C48 130 44 116 42 104 C40 124 34 136 32 150 C33 166 38 176 39 192 C42 220 38 250 34 272 C38 292 34 318 26 346 L30 358 L14 360 L14 344 C10 320 12 296 14 274 C10 250 4 224 2 204 L0 200 Z';
const FRONT=[['back', 'M3 55 L10 52 C16 60 26 64 33 66 L14 68 L3 67 Z'], ['shoulders', 'M36 67 C47 67 54 77 55 95 C50 99 46 95 43 89 C42 79 40 73 36 67 Z'], ['chest', 'M2 71 C14 69 26 69 35 74 C41 82 41 92 38 100 C28 108 12 108 2 103 Z'], ['arms', 'M45 100 C49 103 53 102 55 101 C59 116 60 126 59 138 C55 141 52 140 51 136 C48 122 45 112 45 100 Z'], ['arms', 'M52 146 C55 143 60 143 62 146 C66 160 67 176 66 190 L62 191 C58 176 54 162 52 146 Z'], ['core', 'M2 110 L15 111 L15 124 L2 124 Z M2 127 L15 127 L15 141 L2 141 Z M2 144 L15 144 L15 160 L2 160 Z M2 163 L15 163 C14 178 8 190 2 195 Z'], ['core', 'M18 112 C26 111 33 108 37 106 C36 122 30 136 29 150 C30 164 34 172 35 183 C26 178 18 168 18 158 Z'], ['quads', 'M9 208 C20 197 34 192 37 199 C40 222 36 248 31 264 C26 270 19 268 16 262 C12 244 8 224 9 208 Z'], ['calves', 'M17 282 C24 276 32 280 34 288 C34 308 29 326 24 338 L17 338 C14 320 14 300 17 282 Z']];
const BACK=[['back', 'M1 48 L9 52 C16 60 27 64 35 66 C24 76 12 92 1 111 Z'], ['shoulders', 'M36 67 C47 67 54 77 55 95 C50 99 46 95 43 89 C42 79 40 73 36 67 Z'], ['back', 'M14 97 C24 85 34 84 41 93 C40 112 34 130 30 146 C20 145 10 132 4 116 Z'], ['arms', 'M45 100 C49 103 53 102 55 101 C59 116 60 126 59 138 C55 141 52 140 51 136 C48 122 45 112 45 100 Z'], ['arms', 'M52 146 C55 143 60 143 62 146 C66 160 67 176 66 190 L62 191 C58 176 54 162 52 146 Z'], ['core', 'M2 121 C10 136 18 148 28 151 C30 162 31 168 32 173 C18 170 8 174 2 181 Z'], ['glutes', 'M2 185 C14 175 32 175 37 187 C40 204 34 217 22 219 C10 219 3 212 2 204 Z'], ['hamstrings', 'M8 224 C18 227 31 223 38 215 C40 236 36 254 31 268 C24 272 19 270 16 266 C12 252 8 238 8 224 Z'], ['calves', 'M15 279 C22 273 32 275 35 285 C37 302 32 316 26 326 C20 326 15 318 14 306 C13 296 13 286 15 279 Z']];
function bodySvg(col, on) {
  const half = (ms) => `<path d="${SIL}" fill="#26262f"/>` + ms.map(([m, d]) => `<path d="${d}" fill="${col(m)}" stroke="${m === on ? '#FFF' : '#000'}" stroke-width="1.6" stroke-linejoin="round" data-a="mus" data-v="${m}" style="cursor:pointer"/>`).join('');
  const fig = (x, ms) => `<g transform="translate(${x} 0)"><ellipse cy="26" rx="15" ry="20" fill="#26262f"/><g>${half(ms)}</g><g transform="scale(-1 1)">${half(ms)}</g></g>`;
  return `<svg class="chart" style="max-width:440px;margin:auto" viewBox="0 0 350 392" role="img" aria-label="Front and back body map, coloured by training against target">${fig(88, FRONT)}${fig(262, BACK)}<text x="88" y="386" text-anchor="middle" font-size="15" font-weight="600" fill="#b9b9c6">Front</text><text x="262" y="386" text-anchor="middle" font-size="15" font-weight="600" fill="#b9b9c6">Back</text></svg>`;
}
function radar(pc) {
  const cx = 175, cy = 125, R = 88, pt = (i, r) => { const a = (-90 + 40 * i) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const poly = (f) => MG.map((_, i) => pt(i, f(i)).map((n) => n.toFixed(1)).join()).join(' ');
  return `<svg class="chart" style="max-width:440px;margin:auto" viewBox="0 0 350 235" role="img" aria-label="Radar chart of training by muscle group against target">${[0.25, 0.5, 0.75].map((k) => `<polygon points="${poly(() => R * k)}" fill="none" stroke="#41414d"/>`).join('')}${MG.map((_, i) => { const p = pt(i, R); return `<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" stroke="#41414d"/>`; }).join('')}<polygon points="${poly((i) => R * Math.min(1.06, pc(MG[i])))}" fill="#FFC400" fill-opacity=".22" stroke="#FFC400" stroke-width="3" stroke-linejoin="round"/><polygon points="${poly(() => R)}" fill="none" stroke="#FFF" stroke-width="2" stroke-dasharray="5 4"/>${MG.map((m, i) => { const p = pt(i, R + 16); return `<text x="${p[0]}" y="${p[1] + (i ? 5 : 0)}" text-anchor="${i === 0 ? 'middle' : p[0] > cx ? 'start' : 'end'}" font-size="15" font-weight="600" fill="#FFF">${cap(m)}</text>`; }).join('')}</svg>`;
}


/* ---------- screens ---------- */
let tab = 'today', dday = null, period = 7, sel = null, metric = 'kg', dtrend = 'sleep', msg = '';
const TABS = [['today', 'Today'], ['plan', 'Plan'], ['diary', 'Diary'], ['body', 'Body'], ['coach', 'Coach']];
function exercises(s, live) {
  const L = gu();
  return s.ex.map((e, i) => {
    const [name, , , mode] = ex(e.id), h = history(e.id)[0], done = e.sets.filter((x) => x.on).length, full = done === e.sets.length && done > 0, open = live || e.open;
    const t = topW(e.sets.map((x) => [x.w]));
    const rows = e.sets.map((x, j) => {
      const p = h?.sets[j], prev = !p ? 'new' : mode === 'w' ? show(p[0]) + ' x ' + (p[1] ?? '') : mode === 't' ? (p[2] ?? '') + ' s' : (p[1] ?? '') + ' reps';
      const inp = (k, v, l) => `<input data-f="${k}" data-e="${i}" data-s="${j}" inputmode="decimal" autocomplete="off" aria-label="${esc(name)}, set ${j + 1}, ${l}" value="${esc(v)}">`;
      return `<div class="set${mode === 'w' ? '' : ' one'}${x.on ? ' on' : ''}"><span class="n">${j + 1}</span><span class="prev">${esc(prev)}</span>${mode === 'w' ? inp('w', show(x.w), L) : ''}${mode === 't' ? inp('s', x.s ?? '', 'seconds') : inp('r', x.r ?? '', 'reps')}<button class="tick" data-a="tick" data-e="${i}" data-s="${j}" aria-pressed="${x.on}" aria-label="Set ${j + 1} done">${CHECK}</button></div>`;
    }).join('');
    return `<div class="ex"><button class="exh" data-a="open" data-e="${i}" aria-expanded="${!!open}"><span class="box${full ? ' on' : ''}">${full ? CHECK : ''}</span><b>${esc(name)}</b><span class="sub">${done ? done + ' of ' + e.sets.length : e.sets.length + ' x ' + e.reps + (mode === 't' ? ' s' : '') + (t ? ', ' + show(t) + ' ' + L : '')}</span></button>${open ? `<div class="sets"><div class="set h${mode === 'w' ? '' : ' one'}"><span>Set</span><span>Last time</span>${mode === 'w' ? `<span>${L}</span>` : ''}<span>${mode === 't' ? 'Seconds' : 'Reps'}</span><span></span></div>${rows}<div class="tools"><button class="chip" data-a="addset" data-e="${i}">Add set</button><button class="chip" data-a="delset" data-e="${i}">Remove set</button><button class="chip" data-a="swap" data-e="${i}">Swap</button><button class="chip" data-a="delex" data-e="${i}">Remove</button></div>${picking === i ? picker('Replace with') : ''}</div>` : ''}</div>`;
  }).join('') + `<div class="tools" style="margin-top:14px"><button class="chip" data-a="addex">Add exercise</button></div>${picking === 'new' ? picker('Add') : ''}`;
}
let picking = null;
const picker = (l) => `<label class="field" style="margin-top:12px">${l}<select data-c="pick" id="pick"><option value="">Choose an exercise</option>${MG.map((m) => `<optgroup label="${cap(m)}">${Object.entries(LIB).filter(([, e]) => e[1].split(' ')[0] === m).map(([id, e]) => `<option value="${id}">${esc(e[0])}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
function weekBars() {
  const m = monday(today());
  return `<div class="week">${[...Array(7)].map((_, i) => { const d = add(m, i), dl = sess(d), p = dl.length ? dl[0] : planFor(d), min = dl.length ? dl.reduce((s, w) => s + (w.min || 0), 0) : minutes(p), n = dl.length > 1 ? dl.length + ' done' : p.type === 'run' || (p.type === 'walk' && p.km) ? r1(p.km || 0) + ' km' : p.type === 'rest' ? 'Rest' : cap(p.type || 'gym');
    const c = dl.length || d === today() ? '#FFC400' : p.type === 'run' ? '#a34a00' : p.type === 'rest' ? '#33333d' : '#8f1118';
    return `<div${d === today() ? ' class="tod"' : ''}><span>${min ? Math.round(min) + "'" : ''}</span><i style="height:${Math.max(4, Math.min(110, min * 0.9))}px;background:${c}">${dl.length && min > 25 ? CHECK : ''}</i><span>${n}</span><span>${d === today() ? 'Today' : dn(d)}</span></div>`; }).join('')}</div>`;
}
function vToday() {
  const t = today(), p = planFor(t), pr = P(), live = !!draft?.t0, type = draft ? draft.type : p.type, done = doneOn(t);
  const next = [1, 2, 3, 4, 5, 6, 7].map((i) => add(t, i)).find((d) => planFor(d).type !== 'rest');
  const fin = !draft && p.type !== 'rest' && isDone(t, p.type);
  let sub = '', act = '', main = '';
  const nx = next ? 'Next: ' + title(planFor(next)) + ', ' + dn(next) : '';
  const any = `<div class="sec"><h2>Do something else</h2><div class="tools">${[...GYM, 'run', 'soccer', 'bike'].map((x) => `<button class="chip" data-a="other" data-t="${x}">${SHORT[x]}</button>`).join('')}</div>${manual ? cardio(manual) : ''}</div>`;
  if (fin) { sub = nx; main = any; }
  else if (isGym(type)) {
    const all = session().ex, n = all.reduce((s, e) => s + e.sets.length, 0), k = all.reduce((s, e) => s + e.sets.filter((x) => x.on).length, 0);
    sub = live ? k + ' of ' + n + ' sets done, ' + Math.max(0, Math.round((Date.now() - draft.t0) / 6e4)) + ' minutes in' : minutes({ ...p, type }) + ' minutes, ' + (p.light ? 'lighter' : 'intense') + (pr.gym ? ' (' + pr.gym + ')' : '');
    act = live ? '' : '<button class="btn" data-a="start">Fight</button>';
    main = `<div style="padding-top:8px">${exercises(session(), live)}</div>` + (live ? '<div class="sec"><button class="btn" data-a="finish">Finish session</button><button class="btn alt" style="margin-top:10px" data-a="cancel">Discard</button></div>' : '');
  } else if (p.type === 'rest') { sub = p.before && pr.start ? 'Your plan starts ' + long(pr.start) : nx || 'Recover well'; main = any; }
  else if (p.type === 'walk') { sub = P().km + ' km on foot today'; main = '<div class="sec"><p class="msg">Steps and km come from Apple Health. There is nothing to log.</p></div>' + any; }
  else { sub = p.type === 'run' ? 'About ' + minutes(p) + ' minutes, easy enough to talk' : 'About ' + minutes(p) + ' minutes'; main = `<div class="sec">${cardio(p.type, p.km)}</div>`; }
  const f = get('food', t) || {}, kt = kcalTarget(t);
  const di = get('diary', t);
  const bits = di ? [di.caffeine ? di.caffeine + (di.caffeine === 1 ? ' coffee' : ' coffees') : '', di.mood ? 'mood ' + di.mood + ' of 5' : '', di.nails ? (di.nails === 'bit' ? 'bit my nails' : 'nails safe') : '', di.sore?.length ? di.sore.join(', ') + ' sore' : ''].filter(Boolean).join(', ') : '';
  return `<header class="hero main"><div><div class="top"><span>${pr.start && t >= pr.start ? `<b class="rd">Round ${gap(pr.start, t) + 1}</b>` : ''}${long(t)}</span>${di?.sleep ? `<span class="slept">Slept<b>${hm(di.sleep)}</b></span>` : ''}</div><h1>${fin ? 'Victory' : draft ? TYPES[type][0] : title(p)}</h1><p>${esc(sub)}</p>${act}</div></header>
<div class="page" style="padding-bottom:0">${rings()}</div><div class="page cols"><div>${main}</div><div>
<section class="sec"><div class="row"><h2>This week</h2><button class="sub" data-go="plan">See plan</button></div>${weekBars()}</section>
<section class="sec"><div class="row"><h2>Food</h2><span class="sub">${f.at ? 'Last updated: ' + (iso(new Date(f.at)) === t ? new Date(f.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : 'earlier') : 'Nothing yet today'}</span></div>${foodBars(f, pr.protein, kt)}${burnLine(t)}${supps(di)}</section>
<section class="sec goal" id="fast">${fastSec()}</section>
${waterSec(t)}
${footSec()}
<button class="dark" data-go="diary"><span><strong>Diary</strong>${esc(bits || 'Nothing logged today')}</span><em>Add entry</em></button>
<section class="sec"><h2>Time asleep</h2>${chart('sleep')}</section>${goalSec('kg', 'Weight')}${goalSec('fat', 'Body fat')}${goalSec('lean', 'Lean mass')}</div></div>`;
}
let manual = null;
const goalOf = (k) => { const g = P().goal; return k === 'kg' ? g.kg : k === 'fat' ? g.fat : g.lean || (g.kg && g.fat ? g.kg * (1 - g.fat / 100) : null); };
// Twelve months, the target line, and how far you have come from your furthest point that year.
function goalSec(k, name) {
  const pts = trend(365, k), u = k === 'fat' ? '%' : ' ' + P().unit, G = goalOf(k), g = G == null ? null : k !== 'fat' && P().unit === 'lb' ? G / LB : G, last = pts[pts.length - 1], old = last && gap(last[0], today()) > 7;
  let bar = '';
  if (last && g != null) { const now = last[1], ys = pts.map((x) => x[1]), up = k === 'lean', worst = up ? Math.min(...ys) : Math.max(...ys), left = up ? g - now : now - g, hit = left <= 0.05, f = hit ? 1 : Math.max(0, Math.min(1, (now - worst) / (g - worst)));
    bar = `<div class="gl"><span>Now <b>${now.toFixed(1)}${u}</b></span><span>Target <b>${g.toFixed(1)}${u}</b></span></div><div class="bar${hit ? ' ok' : ''}"><i style="width:${f * 100}%"></i></div><em class="${hit ? 'ok' : ''}">${hit ? 'Target hit' : left.toFixed(1) + u + (up ? ' to gain' : ' to lose')}</em>`; }
  else if (last) bar = '<p class="msg">Set a target in Coach to see what is missing.</p>';
  return `<section class="sec goal"><div class="row"><h2>${name}</h2><span class="sub">${old ? 'last measured ' + at(last[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''}</span></div>${chart(k, g)}${bar}</section>`;
}
// Strain: active calories plus gym sets, against your hardest day in four weeks. Sleep: time asleep against the goal.
// Recovery: heart rate variability and resting heart rate against your own average when they are available, otherwise sleep, yesterday's effort and soreness.
const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
// Lifting burns few calories for the effort, so each hard set adds points: big muscles more than arms, core and calves.
const SETP = { quads: 25, hamstrings: 25, glutes: 25, back: 25, chest: 18, shoulders: 18 };
const gymLoad = (d) => workouts().filter((w) => w.date === d && w.ex).reduce((a, w) => a + w.ex.reduce((b, e) => { const t = topW(e.sets); return b + e.sets.filter((x) => !t || (x[0] || 0) >= t * 0.75).length * Math.max(...ex(e.id)[1].split(' ').map((m) => SETP[m] || 10)); }, 0), 0);
function strain(d) {
  const load = (x) => (get('move', x)?.active || 0) + gymLoad(x); if (get('move', d)?.active == null && !gymLoad(d)) return null;
  return clamp(load(d) / Math.max(1000, ...[...Array(28)].map((_, i) => load(add(d, -1 - i)))) * 100);
}
function scores(d) {
  const di = get('diary', d) || {}, y = add(d, -1), ys = strain(y), sl = di.sleep ? clamp(di.sleep / P().sleep * 100) : null, m = get('move', d) || {};
  const base = (k) => { const v = all('move').filter((x) => x.id < d && x.id >= add(d, -28) && x[k]).map((x) => x[k]); return v.length >= 5 ? mean(v) : null; }, hb = base('hrv'), rb = base('rhr');
  const parts = [], sore = di.sore || get('diary', y)?.sore || [];
  if (sl != null) parts.push([sl, 4]);
  if (m.hrv && hb) parts.push([clamp(75 + (m.hrv / hb - 1) * 150), 4]);
  if (m.rhr && rb) parts.push([clamp(75 + (1 - m.rhr / rb) * 400), 2]);
  if (ys != null) parts.push([100 - ys * 0.5, 2]);
  parts.push([100 - Math.min(5, sore.length) * 15, 1]);
  return { strain: strain(d), sleep: sl, recovery: sl == null ? null : clamp(parts.reduce((a, [v, w]) => a + v * w, 0) / parts.reduce((a, x) => a + x[1], 0)) };
}
function rings() {
  const s = scores(today()), C = 2 * Math.PI * 42;
  const one = (l, v, a, b) => `<div><svg viewBox="0 0 100 100" role="img" aria-label="${l} ${v == null ? 'not available' : v + ' percent'}"><defs><linearGradient id="g${l}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><circle cx="50" cy="50" r="42" fill="none" stroke="#2a2a34" stroke-width="9"/>${v ? `<circle cx="50" cy="50" r="42" fill="none" stroke="url(#g${l})" stroke-width="9" stroke-dasharray="${C * v / 100} ${C}" transform="rotate(-90 50 50)"/>` : ''}<text x="50" y="60" text-anchor="middle" class="rn">${v == null ? '-' : v + '%'}</text></svg><b>${l}</b></div>`;
  return `<section class="rings" aria-label="Today at a glance">${one('Strain', s.strain, '#fff200', '#f0101a')}${one('Recovery', s.recovery, '#d7f205', '#1fae45')}${one('Sleep', s.sleep, '#7cc4ff', '#5a48e0')}</section>`;
}
const openFast = () => all('fast').filter((x) => !x.end).pop();
const clockT = (t) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const localT = (t) => { const d = new Date(t); return iso(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
function fastSec() {
  const g = P().fast, f = openFast(), last = all('fast').filter((x) => x.end).pop();
  const pick = `<div class="seg sm" style="margin-top:12px">${[12, 14, 16].map((h) => `<button data-a="fastgoal" data-v="${h}" class="${g === h ? 'on' : ''}" aria-pressed="${g === h}">${h} h</button>`).join('')}</div>`;
  if (!f) return `<div class="row"><h2>Fasting</h2><span class="sub">${last ? 'last one ' + hm((last.end - last.start) / 36e5) : ''}</span></div>${pick}<button class="btn" style="margin-top:12px" data-a="faststart">Start fast</button>`;
  const h = Math.max(0, (Date.now() - f.start) / 36e5), hit = h >= g, late = h >= g + 4;
  return `<div class="row"><h2>Fasting</h2><span class="sub">${hit ? 'goal was ' : 'ends at '}${clockT(f.start + g * 36e5)}</span></div><div class="gl"><span>Now <b>${hm(h)}</b></span><span>Goal <b>${g} h</b></span></div><div class="bar${hit ? ' ok' : ''}"><i style="width:${Math.min(100, h / g * 100)}%"></i></div><em class="${hit ? 'ok' : ''}">${late ? 'Time to eat' : hit ? 'Goal hit, you can eat' : hm(g - h) + ' to go'}</em>${pick}<label class="field" style="margin-top:12px">Started<input type="datetime-local" id="fstart" data-c="fstart" value="${localT(f.start)}" max="${localT(Date.now())}"></label><button class="btn" style="margin-top:14px" data-a="fastend">End fast</button><button class="btn alt" style="margin-top:10px" data-a="fastdrop">Discard</button>`;
}
const L1 = (ml) => r1(ml / 1000 + 1e-9) === ml / 1000 ? r1(ml / 1000).toFixed(1) : (ml / 1000).toFixed(2);
function waterSec(d) {
  const w = get('diary', d)?.water || 0, g = P().water, hit = w >= g;
  return `<section class="sec goal"><h2>Hydration</h2><div class="gl"><span>Today <b>${L1(w)} L</b></span><span>Target <b>${L1(g)} L</b></span></div><div class="bar water${hit ? ' ok' : ''}"><i style="width:${Math.min(100, w / g * 100)}%"></i></div><em class="${hit ? 'ok' : ''}">${hit ? 'Target hit' : L1(g - w) + ' L to go'}</em><div class="seg sm" style="margin-top:12px">${[[-250, '- 250'], [250, '+ 250'], [500, '+ 500']].map(([v, l]) => `<button data-a="water" data-v="${v}" aria-label="${v < 0 ? 'Remove' : 'Add'} ${Math.abs(v)} millilitres">${l} ml</button>`).join('')}</div></section>`.replace('<span>Today <b>', d === today() ? '<span>Today <b>' : '<span>That day <b>');
}
function footSec() {
  const m = get('move', today()), g = P().km, k = m?.km, hit = k >= g;
  return `<section class="sec goal"><div class="row"><h2>On foot</h2></div><div class="gl"><span>Today <b>${k == null ? 'no data yet' : r1(k) + ' km'}</b></span><span>Target <b>${g} km</b></span></div><div class="bar${hit ? ' ok' : ''}"><i style="width:${Math.min(100, (k || 0) / g * 100)}%"></i></div><em class="${hit ? 'ok' : ''}">${hit ? 'Target hit' : r1(g - (k || 0)) + ' km to go'}</em></section>`;
}
const burnLine = (d) => { const b = dayBurn(d), q = P().deficit; return b ? `<p class="msg">Burned so far: ${fmt(Math.round(b.rest))} resting + ${fmt(Math.round(b.act))} active<br>Target = full day, about ${fmt(Math.round(b.total / 10) * 10)}, minus ${q}</p>` : `<p class="msg">Target is an estimate, minus ${q}, until your watch calories arrive.</p>`; };
const CREATINE = 5, COLLAGEN = 20; // grams a day
// Protein should keep pace with the day. Calories should end close to target, neither over nor far under.
function foodBars(f, goal, kt) {
  const n = new Date(), h = n.getHours() + n.getMinutes() / 60, pace = Math.max(0, Math.min(1, (h - 8) / 13));
  const pair = (name, v, t, u, ok, word) => { const m = Math.max(v, t) || 1, H = (x) => Math.max(4, Math.round(x / m * 130));
    return `<div class="fb"><b>${name}</b><div class="pair" role="img" aria-label="${name}: ${fmt(Math.round(v))}${u} of ${fmt(Math.round(t))}${u}, ${word}"><div><span>${fmt(Math.round(v))}${u}</span><i class="${ok == null ? '' : ok ? 'ok' : 'no'}" style="height:${H(v)}px"></i><small>You</small></div><div><span>${fmt(Math.round(t))}${u}</span><i class="tg" style="height:${H(t)}px"></i><small>Target</small></div></div><em class="${ok == null ? '' : ok ? 'ok' : 'no'}">${word}</em></div>`; };
  const p = f.protein, k = f.kcal, pOk = p == null ? null : p >= goal * 0.97 || (h < 21 && p >= goal * pace * 0.8), over = k != null && k > kt * 1.05, low = k != null && h >= 21 && k < kt * 0.7;
  return '<div class="two">' + pair('Protein', p || 0, goal, ' g', pOk, p == null ? 'Nothing yet' : p >= goal * 0.97 ? 'Target hit' : pOk ? 'On track' : fmt(Math.round(goal - p)) + ' g short')
    + pair('Calories', k || 0, kt, '', k == null ? null : !over && !low, k == null ? 'Nothing yet' : over ? fmt(Math.round(k - kt)) + ' over' : low ? 'Too low' : fmt(Math.max(0, Math.round(kt - k))) + ' left') + '</div>';
}
const supp = (x, k, l, g) => `<button class="crea${x?.[k] ? ' on' : ''}" data-a="${k}" aria-pressed="${!!x?.[k]}"><span class="box">${x?.[k] ? CHECK : ''}</span><b>${l}</b><span class="sub">${x?.[k] ? 'Taken, ' : ''}${g} g${x?.[k] ? '' : ' to take'}</span></button>`;
const supps = (x) => supp(x, 'creatine', 'Creatine', CREATINE) + supp(x, 'collagen', 'Collagen', COLLAGEN);
const title = (p) => p.type === 'walk' && p.km ? 'Walk ' + p.km + ' km' : p.type === 'run' ? 'Run ' + (p.km || '') + ' km' : TYPES[p.type][0];
const cardio = (t, km) => `<h2>Log ${t === 'run' ? 'your run' : t}</h2><div class="two" style="margin-top:12px"><label class="field">Distance, km<input id="c-km" inputmode="decimal" value="${km || ''}"></label><label class="field">Time, minutes<input id="c-min" inputmode="decimal"></label></div><button class="btn" style="margin-top:14px" data-a="cardio" data-t="${t}">Save ${t}</button><p class="msg" role="status">${esc(msg)}</p>`;
function vPlan() {
  const t = today(), m = monday(t), rows = (from) => [...Array(7)].map((_, i) => { const d = add(from, i), p = planFor(d), dl = sess(d);
    const what = dl.length ? dl.map((w) => w.type === 'run' || w.type === 'walk' ? title(w) : w.title || TYPES[w.type]?.[0] || 'Workout').join(', ') : title(p);
    return `<div class="day${d === t ? ' now' : ''}"><span><b>${dn(d)}</b><br><span class="sub">${at(d).getDate()} ${at(d).toLocaleDateString('en-GB', { month: 'short' })}</span></span><span><b>${esc(what)}</b><br><span class="sub">${dl.length ? 'Done, ' + Math.round(dl.reduce((s, w) => s + (w.min || 0), 0)) + ' min' : esc(p.note || (minutes(p) ? minutes(p) + ' min' : ''))}</span></span>${d >= t && !dl.length ? `<select data-c="day" data-d="${d}" id="d${d}" aria-label="Change ${dn(d)}">${Object.keys(TYPES).map((k) => `<option value="${k}"${k === p.type ? ' selected' : ''}>${SHORT[k]}</option>`).join('')}</select>` : '<span></span>'}</div>`; }).join('');
  const rec = workouts().slice().reverse().slice(0, 8);
  return `<header class="hero"><div><div class="top"><span>Plan</span></div><h1 class="mid">${esc(planHead())}</h1><p>Missed sessions move by themselves. Change any day below.</p></div></header><div class="page cols"><div><section class="sec"><h2>This week</h2>${rows(m)}</section></div><div><section class="sec"><h2>Next week</h2>${rows(add(m, 7))}</section><section class="sec"><h2>Recent sessions</h2>${rec.map((w) => `<div class="kv"><span>${dn(w.date)} ${at(w.date).getDate()} ${at(w.date).toLocaleDateString('en-GB', { month: 'short' })}<br><span class="sub">${esc(w.title || title(w))}</span></span><b>${Math.round(w.min || 0)} min<br><span class="sub">${w.ex ? w.ex.reduce((s, e) => s + e.sets.length, 0) + ' sets' : (w.km || 0) + ' km'}</span></b></div>`).join('') || '<p class="sub">Nothing logged yet.</p>'}</section></div></div>`;
}
function planHead() { const m = monday(today()), ds = [...Array(7)].map((_, i) => add(m, i)), n = ds.filter((d) => sess(d).length).length, k = ds.filter((d) => !sess(d).length && d >= today() && planFor(d).type !== 'rest').length; return n + ' done, ' + k + ' to go this week'; }
function vDiary() {
  const d = dday || today(), x = get('diary', d) || {}, w = get('weight', d) || {}, f = get('food', d) || {};
  const step = (k, l, u) => `<div class="step"><span>${l}<small>${u}</small></span><button data-a="less" data-k="${k}" aria-label="One less, ${l}">−</button><span class="num">${x[k] || 0}</span><button data-a="more" data-k="${k}" aria-label="One more, ${l}">+</button></div>`;
  const days = [...Array(7)].map((_, i) => add(d, i - 6)), rd = days.map((q) => get('diary', q) || {});
  const line7 = (l, k) => `<div class="grid7"><b>${l}</b>${rd.map((r) => { const v = r[k], c = !v ? '#1d1d25' : k === 'nails' ? (v === 'bit' ? '#b3121a' : '#1fae45') : k === 'creatine' || k === 'collagen' ? '#1fae45' : k === 'mood' ? (v >= 4 ? '#FFC400' : v === 3 ? '#70420f' : '#b3121a') : k === 'screen' ? '#3a3a46' : k === 'sleep' ? (v < 6 ? '#b3121a' : '#70420f') : v <= 2 ? '#70420f' : '#b3121a'; return `<span style="background:${c};color:${c === '#FFC400' || c === '#1fae45' ? '#000' : '#FFF'}">${k === 'creatine' || k === 'collagen' ? (v ? CHECK : '') : k === 'nails' ? (v === 'bit' ? '✕' : v ? CHECK : '') : k === 'sleep' || k === 'screen' ? (v ? `<small>${short(v)}</small>` : '') : v ?? ''}</span>`; }).join('')}</div>`;
  const inp = (id, l, v, mode = 'decimal') => `<label class="field">${l}<input id="${id}" data-c="${id}" inputmode="${mode}" value="${esc(v ?? '')}"></label>`;
  return `<header class="hero"><div><div class="top"><button data-a="dprev" style="min-height:44px">Previous</button><span style="align-self:center">${long(d)}</span><button data-a="dnext" style="min-height:44px"${d >= today() ? ' disabled hidden' : ''}>Next</button></div><h1>Diary</h1><p>Soreness and short sleep can change today's plan.</p></div></header><div class="page cols"><div>
<section style="padding-top:12px">${step('caffeine', 'Caffeine', 'coffees or equivalent')}${step('alcohol', 'Alcohol', 'drinks')}${step('cigarettes', 'Cigarettes', 'smoked')}</section>
<section class="sec"><h2>Supplements</h2>${supps(x)}</section>
<section class="sec"><div class="row"><h2>Nails</h2><span class="sub">${x.nails === 'bit' ? 'Bad day. Hands off tomorrow.' : x.nails ? 'Good, keep it up' : 'Did you bite them?'}</span></div><div class="seg" style="margin-top:12px">${[['ok', 'Did not bite', '#1fae45', '#000'], ['bit', 'I bit them', '#b3121a', '#fff']].map(([v, l, c, k]) => `<button data-a="nails" data-v="${v}" aria-pressed="${x.nails === v}"${x.nails === v ? ` style="background:${c};color:${k}"` : ''}>${l}</button>`).join('')}</div></section>
<section class="sec"><div class="row"><h2>Mood</h2><span class="sub">${['', 'Rough', 'Low', 'Okay', 'Good', 'Great'][x.mood || 0]}</span></div><div class="five">${[1, 2, 3, 4, 5].map((v) => `<button data-a="mood" data-v="${v}" class="${x.mood === v ? 'on' : ''}" aria-pressed="${x.mood === v}" aria-label="Mood ${v} of 5">${v}</button>`).join('')}</div></section>
<section class="sec"><h2>Where are you sore?</h2><div class="tools">${MG.map((g) => `<button class="chip${x.sore?.includes(g) ? ' on' : ''}" data-a="sore" data-v="${g}" aria-pressed="${!!x.sore?.includes(g)}">${cap(g)}</button>`).join('')}</div></section></div><div>
${waterSec(d)}
<section class="sec"><h2 style="margin-bottom:12px">Numbers</h2><div class="two">${hmFields('sleep', 'Time asleep', x.sleep)}${hmFields('screen', 'Screen time', x.screen)}${inp('kg', 'Weight, ' + P().unit, w.kg ? kg(w.kg) : '')}${inp('protein', 'Protein, g', f.protein != null ? r1(f.protein) : '')}${inp('kcal', 'Calories', f.kcal != null ? Math.round(f.kcal) : '')}</div></section>
<section class="sec"><label class="field" style="font-size:22px">Note<textarea id="note" data-c="note" rows="3" placeholder="Energy, pain, travel, a busy day at work">${esc(x.note)}</textarea></label><p class="msg">Everything here saves by itself.</p></section>
<section class="sec"><h2 style="margin-bottom:12px">7 days</h2><div class="grid7"><b></b>${days.map((q) => `<span style="font-weight:400;font-size:14px;color:#b9b9c6">${dn(q)}</span>`).join('')}</div>${line7('Creatine', 'creatine')}${line7('Collagen', 'collagen')}${line7('Nails', 'nails')}${line7('Caffeine', 'caffeine')}${line7('Alcohol', 'alcohol')}${line7('Cigarettes', 'cigarettes')}${line7('Mood', 'mood')}${line7('Sleep', 'sleep')}${line7('Screen', 'screen')}</section>
<section class="sec"><h2>Trends</h2><div class="tools" style="margin-bottom:14px">${['sleep', 'screen', 'water', 'fast', 'km', 'protein', 'kcal'].map((k) => `<button class="chip${dtrend === k ? ' on' : ''}" data-a="dtrend" data-v="${k}" aria-pressed="${dtrend === k}">${SER[k].n}</button>`).join('')}</div>${chart(dtrend)}</section></div></div>`;
}
function vBody() {
  const v = volume(period), p = P(), tg = (m) => p.targets[m] * period / 7, pc = (m) => v[m] / tg(m), prot = (m) => p.protect.includes(m);
  const col = (m) => prot(m) ? '#62626f' : pc(m) >= 0.9 ? '#FFC400' : pc(m) >= 0.5 ? '#ff6a00' : '#d0101a';
  const rank = MG.filter((m) => !prot(m)).sort((a, b) => pc(a) - pc(b)).concat(MG.filter(prot)); if (!sel) sel = rank[0];
  const low = rank.filter((m) => !prot(m) && pc(m) < 0.5), any = MG.some((m) => v[m]);
  const head = !any ? 'Nothing trained in the last ' + (period === 7 ? '7 days' : '4 weeks') : !low.length ? 'Good balance' : cap(low.slice(0, 2).join(' and ')) + (low.length > 1 || /s$/.test(low[0]) ? ' are behind' : ' is behind');
  const best = Object.entries(LIB).filter(([id, e]) => e[1].split(' ').includes(sel) && history(id).length).sort((a, b) => history(b[0]).length - history(a[0]).length).slice(0, 3).map((e) => e[1][0]);
  const ml = { kg: 'Weight', fat: 'Body fat', lean: 'Lean mass' };
  return `<header class="hero"><div><div class="top"><span>Muscle balance</span></div><h1 class="mid">${head}</h1><div class="seg" style="max-width:420px">${[[7, '7 days'], [28, '4 weeks']].map(([k, l]) => `<button data-a="period" data-v="${k}" class="${period === k ? 'on' : ''}" aria-pressed="${period === k}">${l}</button>`).join('')}</div></div></header><div class="page cols"><div>
<section class="sec">${bodySvg(col, sel)}<div class="leg">${[['#FFC400', 'On target'], ['#ff6a00', 'Building'], ['#d0101a', 'Needs work'], ...(p.protect.length ? [['#62626f', 'Protected']] : [])].map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}</div></section>
<section class="sec"><div class="row"><h2>Trained vs target</h2><span class="sub">dashed line is target</span></div>${radar(pc)}</section></div><div>
<section class="sec"><div class="row"><h2>Train next</h2><span class="sub">hard sets, done of target</span></div>${rank.map((m) => `<button class="mus${m === sel ? ' on' : ''}" data-a="mus" data-v="${m}" aria-pressed="${m === sel}"><b>${cap(m)}</b><span class="bar"><i style="width:${Math.min(100, pc(m) * 100)}%;background:${col(m)}"></i></span><span>${r1(v[m])} / ${Math.round(tg(m))}</span></button>`).join('')}<p class="msg">${best.length ? 'You usually train ' + sel + ' with: ' + esc(best.join(', ').toLowerCase()) + '.' : ''}</p></section>
<section class="sec"><div class="row"><h2>${ml[metric]}</h2><span class="sub">${metric === 'fat' ? '%' : P().unit}</span></div><div class="seg" style="margin-bottom:10px">${Object.entries(ml).map(([k, l]) => `<button data-a="metric" data-v="${k}" class="${metric === k ? 'on' : ''}">${l}</button>`).join('')}</div>${chart(metric, null)}</section>${photoSec()}</div></div>`;
}
/* ---------- progress photos: private storage, opened only with your login ---------- */
const POSES = { front: 'Front', side: 'Side', back: 'Back' };
let pose = 'front', pdate = null, pa = null, pb = null, pmsg = '', pbusy = false;
const urls = {};
const photos = () => all('photo').filter((x) => x.pose === pose && x.path);
const photoUrl = (path) => conn.url + '/storage/v1/object/authenticated/photos/' + path;
async function fresh() { for (let i = 0; i < 40 && Date.now() > conn.exp; i++) { sync(); await new Promise((r) => setTimeout(r, 250)); } }
async function shrink(file) {
  const u = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = u; await im.decode();
    const k = Math.min(1, 1440 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.84)); if (!b) throw 0; return b;
  } catch { throw new Error('This photo could not be opened. Try a JPG, or add it from your iPhone.'); } finally { URL.revokeObjectURL(u); }
}
async function showPhotos() {
  for (const el of document.querySelectorAll('img[data-p]')) {
    const path = el.dataset.p; if (urls[path] || !conn?.refresh) continue;
    try {
      const store = 'caches' in window ? await caches.open('coach-photos') : null; let r = await store?.match(photoUrl(path));
      if (!r) { await fresh(); r = await fetch(photoUrl(path), { headers: { apikey: conn.key, Authorization: 'Bearer ' + conn.token } }); if (!r.ok) throw 0; await store?.put(photoUrl(path), r.clone()); }
      urls[path] = URL.createObjectURL(await r.blob());
      document.querySelectorAll(`img[data-p="${path}"]`).forEach((x) => { x.src = urls[path]; });
    } catch { el.alt = 'Could not load this photo. Check your connection.'; }
  }
}
async function addPhoto(file) {
  const d = pdate || today(), id = d + '-' + pose, was = get('photo', id), mine = pose;
  if (was && !confirm('Replace your ' + mine + ' photo from ' + long(d) + '?')) return render();
  pbusy = true; pmsg = 'Saving photo'; render();
  try {
    const b = await shrink(file), path = conn.uid + '/' + id + '-' + Date.now().toString(36) + '.jpg';
    await fresh(); await api('/storage/v1/object/photos/' + path, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: b });
    urls[path] = URL.createObjectURL(b); put('photo', id, { date: d, pose: mine, path }); pb = id; if (pa === id) pa = null; pmsg = 'Photo saved.'; pdate = null;
    if (was) await wipe(was.path).catch(() => {});
  } catch (e) { pmsg = e instanceof TypeError ? 'You are offline. The photo was not saved, try again when connected.' : 'The photo was not saved. ' + e.message; }
  pbusy = false; render();
}
async function wipe(path) { await fresh(); await api('/storage/v1/object/photos/' + path, { method: 'DELETE', body: '{}' }); if (urls[path]) { URL.revokeObjectURL(urls[path]); delete urls[path]; } if ('caches' in window) (await caches.open('coach-photos')).delete(photoUrl(path)); }
function photoSec() {
  const L = photos(), B = L.find((x) => x.id === pb) || L[L.length - 1], A1 = L.find((x) => x.id === pa && x !== B) || L.find((x) => x !== B), lab = (d) => at(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const card = (x, c, l) => `<figure class="ph"><img data-p="${x.path}" alt="${POSES[x.pose]} photo, ${lab(x.date)}"${urls[x.path] ? ` src="${urls[x.path]}"` : ''}><figcaption>${L.length > 1 ? `<select data-c="${c}" aria-label="${l} photo">${L.map((y) => `<option value="${y.id}"${y === x ? ' selected' : ''}>${lab(y.date)}</option>`).join('')}</select>` : `<b>${lab(x.date)}</b>`}<span class="sub">${avg(x.date) ? kg(avg(x.date)) + ' ' + P().unit : 'No weight that week'}</span><button class="sub" data-a="delphoto" data-v="${x.id}">Delete</button></figcaption></figure>`;
  const n = A1 && B ? Math.abs(gap(A1.date, B.date)) : 0, w = n && avg(A1.date) && avg(B.date) ? avg(B.date) - avg(A1.date) : null;
  return `<section class="sec"><div class="row"><h2>Progress photos</h2><span class="sub">private, only your login</span></div><div class="seg" style="margin-bottom:12px">${Object.entries(POSES).map(([k, l]) => `<button data-a="pose" data-v="${k}" class="${pose === k ? 'on' : ''}" aria-pressed="${pose === k}">${l}</button>`).join('')}</div>
${B ? `<div class="two phs">${A1 ? card(A1, 'pa', 'First') : ''}${card(B, 'pb', 'Second')}</div>${n ? `<p style="margin-top:12px;font-weight:600">${n < 14 ? n + (n === 1 ? ' day' : ' days') : Math.round(n / 7) + ' weeks'} apart${w == null ? '' : ', ' + (Math.abs(w) < 0.05 ? 'same weight' : kg(Math.abs(w)) + ' ' + P().unit + (w < 0 ? ' lighter' : ' heavier'))}</p>` : ''}` : `<p class="sub">No ${pose} photo yet. Use the same spot, light and distance each time, ideally every 2 to 4 weeks.</p>`}
${conn?.refresh ? `<label class="field" style="margin:16px 0 12px">Photo taken on<input type="date" data-c="pdate" max="${today()}" value="${pdate || today()}"></label><label class="btn file${pbusy ? ' off' : ''}">${pbusy ? 'Saving' : 'Add ' + pose + ' photo'}<input type="file" accept="image/*" data-c="photo"${pbusy ? ' disabled' : ''}></label>` : '<p class="msg">Sign in on the Coach tab to add photos.</p>'}<p class="msg" role="status">${esc(pmsg)}</p></section>`;
}
let code = '';
function vCoach() {
  const p = P(), m = measured(), w = lastW(), f = lastF(), t = today();
  const inp = (k, l, v, type = 'text') => `<label class="field">${l}<input data-c="p:${k}" id="p-${k}" ${type === 'date' ? 'type="date"' : 'inputmode="decimal"'} value="${esc(v ?? '')}"></label>`;
  const signed = conn?.refresh;
  return `<header class="hero"><div><div class="top"><span>Coach</span></div><h1 class="mid">${p.protein} g protein and ${fmt(kcalTarget(t))} kcal today</h1><p>${dayBurn(t) ? 'About ' + fmt(Math.round(dayBurn(t).total / 10) * 10) + ' burned today, minus ' + p.deficit : fmt(p.base) + ' base, plus ' + fmt(Math.round(burn(t))) + ' for training, minus ' + p.deficit}</p></div></header><div class="page cols"><div>
<section class="sec"><h2 style="margin-bottom:12px">Goals</h2><div class="two">${inp('gkg', 'Goal weight, ' + p.unit, p.goal.kg ? kg(p.goal.kg) : '')}${inp('gfat', 'Goal body fat, %', p.goal.fat)}${inp('glean', 'Goal lean, ' + p.unit, goalOf('lean') ? kg(goalOf('lean')) : '')}${inp('gby', 'By', p.goal.by, 'date')}${inp('km', 'On foot, km a day', p.km)}${inp('sleep', 'Sleep goal, hours', p.sleep)}${inp('water', 'Water, ml a day', p.water)}${inp('protein', 'Protein, g a day', p.protein)}${inp('base', 'Base without watch', p.base)}${inp('deficit', 'Daily deficit', p.deficit)}</div>
<div style="margin-top:12px">${w ? `<div class="kv"><span>Weight now</span><b>${kg(w)} ${p.unit}${p.goal.kg ? ', ' + kg(Math.abs(w - p.goal.kg)) + (w > p.goal.kg ? ' to lose' : ' under goal') : ''}</b></div>` : ''}${f ? `<div class="kv"><span>Body fat now</span><b>${f.toFixed(1)}%</b></div>` : ''}<div class="kv"><span>Measured maintenance<br><span class="sub">from what you eat and how your weight moves</span></span><b>${m.kcal ? fmt(m.kcal) + ' kcal' : m.n + ' of 14 days logged'}</b></div></div></section>
<section class="sec"><h2>Weekly check-in with Claude</h2><p class="sub" style="margin:6px 0 12px">Copies your last 14 days as text. Paste it into our chat.</p><button class="btn" data-a="copy">Copy my update</button><p class="msg" role="status" id="copied"></p></section>
<section class="sec"><h2 style="margin-bottom:12px">Units</h2><div class="two"><label class="field">Body weight<select data-c="p:unit" id="p-unit">${['kg', 'lb'].map((u) => `<option${p.unit === u ? ' selected' : ''}>${u}</option>`).join('')}</select></label><label class="field">Gym weights<select data-c="p:gymUnit" id="p-gymUnit">${['lb', 'kg'].map((u) => `<option${p.gymUnit === u ? ' selected' : ''}>${u}</option>`).join('')}</select></label></div></section></div><div>
<section class="sec"><h2>Sync between devices</h2>${signed ? `<p class="msg" id="syncstate" role="status">${esc(state || 'Connected')}</p><div class="tools"><button class="chip" data-a="sync">Sync now</button><button class="chip" data-a="code">Copy connect code</button><button class="chip" data-a="signout">Sign out</button></div><p class="msg">Paste the connect code on your other device, then sign in there.</p>` : `<p class="sub" style="margin:6px 0 12px">Connect your own Supabase project. See the <a href="setup.html" target="_blank" rel="noopener">setup guide</a>.</p><label class="field">Project URL, or connect code<input id="s-url" autocapitalize="off" autocomplete="off"></label><label class="field" style="margin-top:12px">Publishable key<input id="s-key" autocapitalize="off" autocomplete="off"></label><form id="login"><label class="field" style="margin-top:12px">Email<input id="s-email" type="email" autocomplete="username"></label><label class="field" style="margin-top:12px">Password<input id="s-pass" type="password" autocomplete="current-password"></label><button class="btn" style="margin-top:14px">Connect</button></form><p class="msg" role="status">${esc(msg)}</p>`}</section>
${signed ? `<section class="sec"><h2>iPhone shortcut</h2><p class="sub" style="margin:6px 0 0">Sends Yazio and scale data here. The <a href="setup.html" target="_blank" rel="noopener">setup guide</a> uses these values.</p><div class="kv"><span>Address</span><button class="chip" data-a="cp" data-v="${esc(conn.url)}/rest/v1/rpc/ingest">Copy</button></div><div class="kv"><span>apikey</span><button class="chip" data-a="cp" data-v="${esc(conn.key)}">Copy</button></div><div class="kv"><span>Sync code${code ? '<br><span class="sub">shown once, copy it now</span>' : '<br><span class="sub">a new code replaces the old one</span>'}</span>${code ? `<button class="chip on" data-a="cp" data-v="${code}">Copy</button>` : '<button class="chip" data-a="newcode">Create</button>'}</div><p class="msg" role="status" id="cpmsg">${esc(msg)}</p></section>` : ''}
<section class="sec"><h2>Your data</h2><p class="sub" style="margin:6px 0 12px">Load a starter file or backup, or save a copy of everything.</p><div class="tools"><label class="chip" style="display:grid;place-items:center;cursor:pointer">Load file<input type="file" id="file" data-c="file" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px"></label><button class="chip" data-a="backup">Save backup</button></div><p class="msg" role="status">${esc(flash)}</p></section></div></div>`;
}
function render(topScroll) {
  adapt();
  $('#view').innerHTML = { today: vToday, plan: vPlan, diary: vDiary, body: vBody, coach: vCoach }[tab]();
  $('#nav').innerHTML = TABS.map(([k, l]) => `<button data-go="${k}" class="${k === tab ? 'on' : ''}"${k === tab ? ' aria-current="page"' : ''}>${l}</button>`).join('');
  if (topScroll) scrollTo(0, 0);
  if (tab === 'body') showPhotos();
}
function report() {
  const t = today(), p = P(), L = ['Health coach update, ' + t, `Weight ${kg(lastW())} ${p.unit} (7-day average), body fat ${lastF()?.toFixed(1) ?? '?'}%`, `Goal: ${p.goal.kg ? kg(p.goal.kg) + ' ' + p.unit : 'not set'}, ${p.goal.fat ? p.goal.fat + '%' : ''} by ${p.goal.by || '?'}`, `Targets: ${p.protein} g protein, base ${p.base} kcal, deficit ${p.deficit}`, `Measured maintenance: ${measured().kcal || 'not enough data'}`, 'Hard sets in 7 days: ' + MG.map((m) => m + ' ' + r1(volume(7)[m]) + '/' + p.targets[m]).join(', '), ''];
  for (let i = 13; i >= 0; i--) { const d = add(t, -i), f = get('food', d), x = get('diary', d), w = get('weight', d), W = doneOn(d), a = [];
    if (w?.kg) a.push(kg(w.kg) + ' ' + p.unit); const mv = get('move', d); if (mv?.km) a.push(r1(mv.km) + ' km on foot'); if (mv?.resting) a.push('burned ' + fmt(Math.round(mv.resting + (mv.active || 0))) + ' kcal'); if (f?.kcal) a.push(fmt(f.kcal) + ' kcal, ' + Math.round(f.protein || 0) + ' g protein');
    W.forEach((q) => a.push(q.ex ? (q.title || TYPES[q.type]?.[0]) + ' ' + Math.round(q.min) + ' min: ' + q.ex.map((e) => ex(e.id)[0] + ' ' + e.sets.map((s) => (s[0] ? show(s[0]) + gu() + 'x' : '') + (s[1] ?? s[2] + 's')).join(' ')).join('; ') : q.type + ' ' + (q.km || '?') + ' km in ' + (q.min || '?') + ' min'));
    if (!W.length && planFor(d).note) a.push(planFor(d).note);
    if (x) { if (x.sleep) a.push('sleep ' + hm(x.sleep)); if (x.screen) a.push('screen time ' + hm(x.screen)); if (x.water) a.push('water ' + L1(x.water) + ' L'); ['mood', 'creatine', 'collagen', 'caffeine', 'alcohol', 'cigarettes'].forEach((k) => x[k] && a.push(k + ' ' + x[k])); if (x.nails) a.push(x.nails === 'bit' ? 'bit nails' : 'did not bite nails'); if (x.sore?.length) a.push('sore: ' + x.sore.join(', ')); if (x.note) a.push('note: ' + x.note); }
    L.push(dn(d) + ' ' + d + ': ' + (a.join(' | ') || 'nothing logged')); }
  return L.join('\n');
}
const copy = async (t, el) => { let ok = true; try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } const e = $(el); if (e) e.textContent = ok ? 'Copied.' : 'Copying was blocked by the browser.'; };

/* ---------- rest timer ---------- */
let restEnd = 0, restInt = 0;
function rest(sec) { restEnd = sec ? Date.now() + sec * 1000 : 0; clearInterval(restInt); const el = $('#rest'); el.hidden = !sec; if (!sec) return;
  el.innerHTML = '<span>Rest</span><b></b><button data-a="more30">+30 s</button><button data-a="skip">Skip</button>';
  const tick = () => { const s = Math.ceil((restEnd - Date.now()) / 1000); if (s <= 0) return rest(0); $('b', el).textContent = Math.floor(s / 60) + ':' + pad(s % 60); }; tick(); restInt = setInterval(tick, 500); }

/* ---------- actions ---------- */
const editDiary = (o) => { const d = dday || today(); put('diary', d, { ...(get('diary', d) || {}), ...o }); if (o.sore || o.sleep) { const q = get('plan', d); if (q?.checked && d === today() && !q.note?.includes('moved')) drop('plan', d); } };
const A = {
  start() { begin(); render(true); },
  open(b) { if (draft?.t0) return; const e = session().ex[b.dataset.e]; e.open = !e.open; render(); },
  tick(b) { const { e, s } = b.dataset; begin(); const x = draft.ex[e].sets[s]; x.on = !x.on; saveDraft(); if (x.on) rest(P().restSec); render(); },
  addset(b) { const e = session().ex[b.dataset.e], l = e.sets[e.sets.length - 1] || { w: null, r: e.reps, s: null }; e.sets.push({ ...l, on: false }); keepOpen(b.dataset.e); },
  delset(b) { const e = session().ex[b.dataset.e]; if (e.sets.length > 1) e.sets.pop(); keepOpen(b.dataset.e); },
  delex(b) { session().ex.splice(b.dataset.e, 1); keepOpen(); },
  swap(b) { picking = picking === +b.dataset.e ? null : +b.dataset.e; render(); }, addex() { picking = picking === 'new' ? null : 'new'; render(); },
  finish() {
    const ex2 = draft.ex.map((e) => ({ id: e.id, sets: e.sets.filter((x) => x.on).map((x) => [x.w == null ? null : Math.round(x.w * 1000) / 1000, x.r, x.s]) })).filter((e) => e.sets.length);
    if (!ex2.length) { alert('Tick at least one set first.'); return; }
    const now = draft.ex.map((e) => [e.id, e.sets.length, e.reps]), old = template(draft.type), diff = now.map((x) => x[0]).join() !== old.map((x) => x[0]).join();
    if (diff && confirm('Keep these exercise changes for your next ' + TYPES[draft.type][0].toLowerCase() + '?')) put('template', draft.type, { ex: now });
    put('workout', draft.date + 'T' + pad(new Date(draft.t0).getHours()) + pad(new Date(draft.t0).getMinutes()) + '-' + draft.type, { date: draft.date, type: draft.type, min: Math.max(1, Math.min(240, Math.round((Date.now() - draft.t0) / 6e4))), title: TYPES[draft.type][0], ex: ex2 });
    const td = planFor(draft.date); if (td.type !== draft.type && td.type === 'rest') put('plan', draft.date, { type: draft.type, fixed: 1 });
    draft = null; preview = null; saveDraft(); rest(0); render(true);
  },
  cancel() { if (confirm('Discard this session?')) { draft = null; preview = null; saveDraft(); rest(0); render(true); } },
  other(b) { const t = b.dataset.t; if (isGym(t)) { draft = makeSession(t); draft.t0 = Date.now(); saveDraft(); render(true); } else { manual = t; msg = ''; render(); $('#c-km')?.focus(); } },
  cardio(b) { const km = num($('#c-km').value), min = num($('#c-min').value); if (!min || (b.dataset.t === 'run' && !km)) { msg = 'Add ' + (min ? 'the distance.' : 'the time.'); manual = manual || null; const k = $('#c-km').value, n = $('#c-min').value; render(); $('#c-km').value = k; $('#c-min').value = n; return; }
    const n = new Date(); put('workout', today() + 'T' + pad(n.getHours()) + pad(n.getMinutes()) + '-' + b.dataset.t, { date: today(), type: b.dataset.t, km: km || 0, min }); msg = ''; manual = null; render(true); },
  dprev() { dday = add(dday || today(), -1); render(); }, dnext() { const d = add(dday || today(), 1); if (d <= today()) dday = d === today() ? null : d; render(); },
  more(b) { const x = get('diary', dday || today()) || {}; editDiary({ [b.dataset.k]: (x[b.dataset.k] || 0) + 1 }); render(); },
  less(b) { const x = get('diary', dday || today()) || {}; editDiary({ [b.dataset.k]: Math.max(0, (x[b.dataset.k] || 0) - 1) }); render(); },
  creatine() { editDiary({ creatine: (get('diary', dday || today()) || {}).creatine ? 0 : CREATINE }); render(); },
  collagen() { editDiary({ collagen: (get('diary', dday || today()) || {}).collagen ? 0 : COLLAGEN }); render(); },
  water(b) { const x = get('diary', dday || today()) || {}; editDiary({ water: Math.max(0, Math.min(10000, (x.water || 0) + +b.dataset.v)) }); render(); },
  faststart() { if (!openFast()) put('fast', String(Date.now()), { start: Date.now() }); render(); },
  fastend() { const f = openFast(); if (f) { const { id, ...o } = f; put('fast', id, { ...o, end: Date.now() }); } render(); },
  fastdrop() { const f = openFast(); if (f && confirm('Discard this fast?')) drop('fast', f.id); render(); },
  fastgoal(b) { setP({ fast: +b.dataset.v }); render(); },
  mood(b) { editDiary({ mood: +b.dataset.v }); render(); },
  nails(b) { const v = b.dataset.v; editDiary({ nails: (get('diary', dday || today()) || {}).nails === v ? null : v }); render(); },
  sore(b) { const s = (get('diary', dday || today()) || {}).sore || [], v = b.dataset.v; editDiary({ sore: s.includes(v) ? s.filter((x) => x !== v) : [...s, v] }); render(); },
  period(b) { period = +b.dataset.v; render(); }, mus(b) { sel = b.dataset.v; render(); }, metric(b) { metric = b.dataset.v; render(); }, cper(b) { setCh(b.dataset.k, { p: +b.dataset.v }); }, cm(b) { setCh(b.dataset.k, { a: +b.dataset.v }); }, dtrend(b) { dtrend = b.dataset.v; render(); },
  pose(b) { pose = b.dataset.v; pa = pb = null; pmsg = ''; render(); },
  async delphoto(b) { const x = get('photo', b.dataset.v); if (!x || !confirm('Delete this photo from ' + long(x.date) + '? It cannot be recovered.')) return; try { await wipe(x.path); drop('photo', b.dataset.v); pmsg = 'Photo deleted.'; } catch (e) { pmsg = e instanceof TypeError ? 'You are offline. Nothing was deleted.' : 'Could not delete it. ' + e.message; } render(); },
  copy() { copy(report(), '#copied'); }, cp(b) { copy(b.dataset.v, '#cpmsg'); },
  async sync() { $('#syncstate').textContent = 'Syncing'; await sync(); render(); },
  code(b) { copy('coach:' + btoa(conn.url + '|' + conn.key), '#syncstate'); },
  signout() { if (!confirm('Sign out and remove your data from this device? Synced data stays in your database.')) return; if (Object.values(D).some((v) => v.s) && !confirm('Some entries have not synced yet and will be lost. Continue?')) return; ['hc.conn', 'hc.docs', 'hc.cursor', 'hc.draft'].forEach(store.del); Object.keys(urls).forEach((k) => { URL.revokeObjectURL(urls[k]); delete urls[k]; }); if ('caches' in window) caches.delete('coach-photos'); pa = pb = null; pmsg = ''; conn = null; D = {}; cache = {}; cursor = null; draft = null; code = ''; msg = ''; state = ''; render(true); },
  async newcode() { const c = [...crypto.getRandomValues(new Uint8Array(24))].map((x) => x.toString(16).padStart(2, '0')).join(''); try { await sync(); await api('/rest/v1/rpc/set_sync_code', { method: 'POST', body: JSON.stringify({ code: c }) }); code = c; msg = ''; } catch (e) { msg = 'Could not create a code: ' + e.message; } render(); },
  backup() { const b = new Blob([JSON.stringify({ app: 'health-coach', v: 1, docs: Object.entries(D).filter(([, v]) => !v.x).map(([k, v]) => [k, v.d]) })], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'health-coach-backup-' + today() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
  more30() { restEnd += 30000; }, skip() { rest(0); },
};
const keepOpen = (i) => { const s = session(); if (i != null && s.ex[i]) s.ex[i].open = true; if (draft) saveDraft(); render(); };
document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-a],[data-go]'); if (!b) return; if (b.dataset.go) { tab = b.dataset.go; msg = ''; code = ''; flash = ''; picking = null; manual = null; dday = null; render(true); } else A[b.dataset.a](b); });
document.addEventListener('focusin', (ev) => { if (ev.target.matches('.set input')) ev.target.select(); });
document.addEventListener('input', (ev) => { const { f, e, s } = ev.target.dataset; if (!f) return; const x = session().ex[e].sets[s]; x[f] = f === 'w' ? toKg(ev.target.value) : num(ev.target.value); delete x.auto;
  // Typing the first weight fills the empty sets below it.
  if (f === 'w') session().ex[e].sets.forEach((y, j) => { if (j > +s && !y.on && (y.w == null || y.auto)) { y.w = x.w; y.auto = 1; const i = $(`[data-f=w][data-e="${e}"][data-s="${j}"]`); if (i) i.value = ev.target.value; } });
  if (draft) saveDraft(); });
document.addEventListener('change', async (ev) => {
  const el = ev.target, c = el.dataset.c; if (!c) return; const d = dday || today(), v = el.value;
  if (c === 'pick') { if (!v) return; const s = session(), m = ex(v)[3], n = suggest(v, 3, m === 't' ? 60 : 10); if (picking === 'new') { s.ex.push(n); picking = null; keepOpen(s.ex.length - 1); } else { const i = picking; n.open = true; s.ex[i] = suggest(v, s.ex[i].sets.length, m === 't' ? 60 : s.ex[i].reps); picking = null; keepOpen(i); } return; }
  if (c === 'day') { const old = planFor(el.dataset.d); put('plan', el.dataset.d, { type: v, fixed: 1, checked: 1, ...(v === 'run' ? { km: old.km || P().runs[0] } : {}), note: v === old.type ? old.note || '' : 'Changed by you' }); preview = null; render(); return; }
  if (c === 'sleep' || c === 'screen') { const h = num($('#' + c + '-h').value), m = num($('#' + c + '-m').value); if (h == null && m == null) { editDiary({ [c]: null }); return; } const n = Math.round(((h || 0) + (m || 0) / 60) * 100) / 100; if (n <= 24) editDiary({ [c]: n }); return; }
  if (c === 'fstart') { const f = openFast(), n = new Date(v).getTime(); if (f && n && n <= Date.now() && n > Date.now() - 1728e5) { const { id, ...o } = f; put('fast', id, { ...o, start: n }); } render(); return; }
  if (c === 'photo') { if (el.files[0]) addPhoto(el.files[0]); return; }
  if (c === 'pdate') { pdate = v && v <= today() ? v : null; render(); return; }
  if (c === 'pa') { pa = v; render(); return; } if (c === 'pb') { pb = v; render(); return; }
  if (c === 'note') { editDiary({ note: v }); return; }
  if (c === 'kg') { const n = num(v), k = n && P().unit === 'lb' ? n * LB : n, o = get('weight', d) || {}; if (k && (k < 30 || k > 300)) { el.value = ''; return; } if (k) put('weight', d, { ...o, kg: Math.round(k * 100) / 100 }); else drop('weight', d); return; }
  if (c === 'protein' || c === 'kcal') { const o = { ...(get('food', d) || {}) }, n = num(v); if (n == null) delete o[c]; else o[c] = n; put('food', d, { ...o, at: new Date().toISOString() }); return; }
  if (c === 'file') { const f = el.files[0]; if (!f) return; try { const j = JSON.parse(await f.text()); if (j.app !== 'health-coach' || !Array.isArray(j.docs)) throw 0; let n = 0; for (const [k, x] of j.docs) if (!D[k] || D[k].x || j.docs.length && !j.starter) { D[k] = { d: x, u: Date.now() + (++clock) / 1000, s: 1 }; n++; } saveDocs(); later(); preview = null; flash = n + ' entries loaded.'; } catch { flash = 'That file is not a starter file or backup from this app.'; } render(); return; }
  if (c.startsWith('p:')) { const k = c.slice(2), p = P(), n = num(v), K = (x) => x && p.unit === 'lb' ? x * LB : x;
    if (k === 'gkg') setP({ goal: { ...p.goal, kg: K(n) } }); else if (k === 'glean') setP({ goal: { ...p.goal, lean: K(n) || null } }); else if (k === 'km') { if (n >= 1 && n <= 60) setP({ km: r1(n) }); } else if (k === 'sleep') { if (n >= 5 && n <= 11) setP({ sleep: n }); } else if (k === 'gfat') setP({ goal: { ...p.goal, fat: n } }); else if (k === 'gby') setP({ goal: { ...p.goal, by: v || null } });
    else if (k === 'unit' || k === 'gymUnit') { setP({ [k]: v }); preview = null; }
    else if (n != null && ({ protein: n >= 40 && n <= 350, water: n >= 1000 && n <= 6000, base: n >= 1500 && n <= 5000, deficit: n <= 750 })[k]) setP({ [k]: Math.round(n) });
    render(); }
});
document.addEventListener('submit', async (ev) => { ev.preventDefault(); let u = $('#s-url').value.trim(), k = $('#s-key').value.trim(); const m = $('#s-email').value, w = $('#s-pass').value; if (u.startsWith('coach:')) try { [u, k] = atob(u.slice(6)).split('|'); } catch { /* checked below */ }
  const st = [...document.querySelectorAll('.msg')].find((x) => x.previousElementSibling?.id === 'login'); st.textContent = 'Connecting'; try { await signIn(u, k, m, w); msg = ''; render(true); } catch (e) { st.textContent = e instanceof TypeError ? 'Could not reach that address. Check the project URL.' : e.message; } });
let shown = today();
const wake = () => { if (document.visibilityState !== 'visible') return; if (shown !== today()) { shown = today(); preview = null; render(); } const fe = $('#fast'); if (fe && openFast() && !fe.contains(document.activeElement)) fe.innerHTML = fastSec(); sync(); };
document.addEventListener('visibilitychange', wake); addEventListener('online', sync); setInterval(wake, 30000);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
render(); sync();
