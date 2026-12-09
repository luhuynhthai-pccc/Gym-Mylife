/* =====================================================================
   Sổ dinh dưỡng Gym — toàn bộ logic giao diện
   Cấu trúc file:
     1. Tiện ích          5. Trang chủ
     2. Lưu trữ           6. Nhật ký
     3. Tính mục tiêu     7. Thêm món / tạo món / công thức
     4. Đăng nhập, khởi động   8. Báo cáo, 9. Tài khoản, 10. Sự kiện
   ===================================================================== */
{
/* ---------- 1. Tiện ích ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
const f0 = n => Math.round(n).toLocaleString('vi-VN');
const f1 = n => (Math.round(n * 10) / 10).toLocaleString('vi-VN');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const today = () => ymd(new Date());
const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const dateLabel = s => {
  const d = parseYmd(s), t = today();
  const base = d.getDate() + ' thg ' + (d.getMonth() + 1);
  if (s === t) return 'Hôm nay, ' + base;
  if (s === addDays(t, -1)) return 'Hôm qua, ' + base;
  return (d.getDay() ? 'Thứ ' + (d.getDay() + 1) : 'Chủ nhật') + ', ' + base;
};
const HOURS = Array.from({ length: 19 }, (_, i) => i + 5); // 05:00 – 23:00
const hourNow = () => Math.min(23, Math.max(5, new Date().getHours()));
const OLD_MEAL_H = { sang: 7, trua: 12, phu: 15, toi: 19 };
const hourOf = e => e.h ?? (e.t ? parseInt(e.t, 10) : OLD_MEAL_H[e.meal] ?? 12);
const hLabel = h => pad(h) + ':00';
const hourOpts = sel => Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${h === sel ? 'selected' : ''}>${hLabel(h)}</option>`).join('');
const iv = n => String(Math.round(n * 10) / 10).replace('.', ','); // số hiển thị trong ô nhập, không có dấu chấm hàng nghìn
/* Vi chất: [mã, tên, đơn vị, nhóm]. Lưu trong food.m, tính trên 100 g/ml. Thiếu = chưa có số liệu */
const MICRO = [
  ['fib', 'Chất xơ', 'g', 'carb'], ['sug', 'Đường', 'g', 'carb'],
  ['chol', 'Cholesterol', 'mg', ''], ['salt', 'Muối', 'g', ''],
  ['vA', 'Vitamin A', 'mcg', 'vit'], ['vB1', 'Vitamin B1', 'mg', 'vit'], ['vB12', 'Vitamin B12', 'mcg', 'vit'], ['vB2', 'Vitamin B2', 'mg', 'vit'],
  ['vB5', 'Vitamin B5', 'mg', 'vit'], ['vB6', 'Vitamin B6', 'mg', 'vit'], ['vB9', 'Vitamin B9', 'mcg', 'vit'], ['vC', 'Vitamin C', 'mg', 'vit'],
  ['vD', 'Vitamin D', 'mcg', 'vit'], ['vE', 'Vitamin E', 'mg', 'vit'], ['vH', 'Vitamin H', 'mcg', 'vit'], ['vK', 'Vitamin K', 'mcg', 'vit'], ['vPP', 'Vitamin PP', 'mg', 'vit'],
  ['aca', 'Alpha caroten', 'mcg', 'min'], ['bca', 'Betacarotene', 'mcg', 'min'], ['ca', 'Canxi', 'mg', 'min'], ['cu', 'Đồng', 'mg', 'min'],
  ['fol', 'Folat', 'mcg', 'min'], ['iod', 'Iod', 'mcg', 'min'], ['fe', 'Sắt', 'mg', 'min'], ['lyc', 'Lycopen', 'mcg', 'min'],
  ['mgm', 'Magie', 'mg', 'min'], ['mn', 'Mangan', 'mg', 'min'], ['p', 'Phốt pho', 'mg', 'min'], ['kal', 'Kali', 'mg', 'min'],
  ['se', 'Selen', 'mcg', 'min'], ['zn', 'Kẽm', 'mg', 'min']
];
let toastT;
function toast(msg) {
  document.querySelector('.toast')?.remove(); clearTimeout(toastT);
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.append(t); toastT = setTimeout(() => t.remove(), 2600);
}
const ICON = {
  pro: '<svg width="12" height="12" viewBox="0 0 24 24" fill="var(--pro)"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>',
  carb: '<svg width="12" height="12" viewBox="0 0 24 24" fill="var(--carb)"><path d="M12 2c3 4 3 8 0 12-3-4-3-8 0-12zm0 12v8"/><path d="M12 14c3-1 6 0 7 3-3 1-6 0-7-3zm0 0c-3-1-6 0-7 3 3 1 6 0 7-3z"/></svg>',
  fat: '<svg width="12" height="12" viewBox="0 0 24 24" fill="var(--fat)"><path d="M12 2c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z"/></svg>',
  kcal: '<svg width="12" height="12" viewBox="0 0 24 24" fill="var(--gold)"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 0-6 1-9z"/></svg>',
  plus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m15 5-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m9 5 7 7-7 7"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  heart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  down: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>',
  star: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>'
};
const mpcf = o => `<div class="mline"><span>${ICON.pro}${f1(o.p)} g</span><span>${ICON.carb}${f1(o.c)} g</span><span>${ICON.fat}${f1(o.f)} g</span></div>`;
const domMacro = o => { const P = o.p * 4, C = o.c * 4, F = o.f * 9; return P >= C && P >= F ? 'pro' : C >= F ? 'carb' : 'fat'; };
const safeImg = u => typeof u === 'string' && /^(https:\/\/|data:image\/jpeg;base64,|img\/[\w-]+\.jpg$)/.test(u) ? u : '';
const thumb = (o, big) => {
  const u = safeImg(o.img);
  return `<div class="thumb t-${domMacro(o)}${big ? ' big' : ''}">${u ? `<img src="${esc(u)}" alt="" loading="lazy">` : esc(String(o.name || '?').trim().charAt(0).toUpperCase())}</div>`;
};

const mline = o => `<div class="mline"><span>${ICON.kcal}${f0(o.kcal)} kcal</span><span>${ICON.pro}${f1(o.p)} g</span><span>${ICON.carb}${f1(o.c)} g</span><span>${ICON.fat}${f1(o.f)} g</span></div>`;

/* ---------- 2. Lưu trữ ----------
   Mỗi tài liệu là một dòng (key, body) trong bảng nutri_docs, hoặc trong localStorage khi dùng thử. */
const CFG = window.APP_CONFIG || {};
const DEMO_KEY = 'nutri-demo-v1', MODE_KEY = 'nutri-mode';
let SB = null, USER = null, MODE = null;
const S = { profile: null, foods: null, weights: null, days: {} };
let SEL = today(), VIEW = 'home', RANGE = 7;
const RV = { wr: 90, tab: 'day', d: today(), open: false, nut: 'p', wk: 0, wm: 'in' };

const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };

const Store = {
  async loadAll() {
    if (MODE === 'demo') { try { return JSON.parse(lsGet(DEMO_KEY) || '{}'); } catch (e) { return {}; } }
    const out = {}; let from = 0;
    while (true) {
      const { data, error } = await SB.from('nutri_docs').select('key,body').range(from, from + 999);
      if (error) throw error;
      for (const r of data) out[r.key] = r.body;
      if (data.length < 1000) break; from += 1000;
    }
    return out;
  },
  async put(key, body) {
    if (MODE === 'demo') {
      let all = {}; try { all = JSON.parse(lsGet(DEMO_KEY) || '{}'); } catch (e) {}
      all[key] = body; lsSet(DEMO_KEY, JSON.stringify(all)); return;
    }
    const { error } = await SB.from('nutri_docs').upsert({ user_id: USER.id, key, body, updated_at: new Date().toISOString() });
    if (error) throw error;
  }
};
const docOf = key => key === 'profile' ? S.profile : key === 'foods' ? S.foods : key === 'weights' ? S.weights : S.days[key.slice(2)];
const timers = {}, waiting = new Set(); let chain = Promise.resolve(), inflight = 0;
function save(key) {
  clearTimeout(timers[key]); setSync('Đang lưu…'); waiting.add(key);
  timers[key] = setTimeout(() => {
    waiting.delete(key); inflight++;
    chain = chain.then(() => Store.put(key, JSON.parse(JSON.stringify(docOf(key)))))
      .then(() => { if (--inflight === 0) setSync('Đã lưu'); })
      .catch(e => { inflight--; setSync('Chưa lưu được', true); toast('Chưa lưu được: ' + (e.message || e)); });
  }, 500);
}
function setSync(t, err) { const s = $('#sync'); s.textContent = t; s.classList.toggle('err', !!err); }
window.addEventListener('beforeunload', e => { if (inflight || waiting.size) e.preventDefault(); });

function day(d) { return S.days[d] || { entries: [], water: 0, steps: 0, ex: [] }; }
function dayW(d) { if (!S.days[d]) S.days[d] = { entries: [], water: 0, steps: 0, ex: [] }; return S.days[d]; }
function totals(d) {
  const t = { kcal: 0, p: 0, c: 0, f: 0, m: {} };
  for (const e of day(d).entries) {
    t.kcal += e.kcal; t.p += e.p; t.c += e.c; t.f += e.f;
    for (const k in e.m || {}) t.m[k] = (t.m[k] || 0) + e.m[k];
  }
  return t;
}
const exKcal = d => day(d).ex.reduce((a, x) => a + num(x.kcal), 0);

/* ---------- 3. Tính mục tiêu ---------- */
const GOALS = { cut: 'Giảm mỡ', recomp: 'Giảm mỡ, giữ cơ', keep: 'Giữ cân', bulk: 'Tăng cơ' };
const ACTS = [[1.2, 'Ít vận động'], [1.375, 'Tập 1–3 buổi/tuần'], [1.55, 'Tập 3–5 buổi/tuần'], [1.725, 'Tập 6–7 buổi/tuần'], [1.9, 'Tập nặng + việc tay chân']];
/* Cách tính (đối chiếu ISSN, Helms 2014, Iraki 2019, Morton 2018, nghiên cứu độ chính xác công thức BMR):
   BMR theo Mifflin-St Jeor (sai số nhỏ nhất trong các công thức cho người không phải vận động viên chuyên nghiệp),
   TDEE = BMR x hệ số vận động. Giảm mỡ: thâm hụt 20% TDEE nhưng giữ tốc độ giảm 0,5–1% cân nặng/tuần (1 kg mỡ ≈ 7.700 kcal)
   và không thấp hơn BMR. Đạm 1,8 g/kg. Béo 25% calo, tối thiểu 0,6 g/kg. Bột là phần còn lại. */
function calc(p) {
  const bmr = 10 * p.w + 6.25 * p.h - 5 * p.age + (p.sex === 'nu' ? -161 : 5);
  const tdee = bmr * p.act;
  let def, pk;
  if (p.gt) { // mục tiêu thiết lập bằng wizard: thâm hụt/dư = kg mỗi tuần x 7.700 / 7
    const wk = p.gt === 'keep' ? 0 : Math.abs(p.wk || 0) * (p.gt === 'gain' ? -1 : 1);
    def = wk * 7700 / 7;
    pk = 1.8;
  } else {
    def = -tdee * { cut: -0.2, recomp: -0.1, keep: 0, bulk: 0.1 }[p.goal]; // dương = thâm hụt
    if (p.goal === 'cut') def = Math.min(Math.max(def, 5.5 * p.w), 11 * p.w);
    pk = 1.8;
  }
  let kcal = p.gt ? Math.round(tdee - def) : Math.round((tdee - def) / 10) * 10; // wizard: giữ số lẻ như Wao (2.068)
  kcal = Math.max(kcal, p.gt ? Math.round(bmr) : Math.round(bmr / 10) * 10);
  const pg = Math.round(p.w * pk);
  const fg = Math.max(Math.round(kcal * 0.25 / 9), Math.round(p.w * 0.6));
  const cg = Math.max(0, Math.round((kcal - pg * 4 - fg * 9) / 4));
  const d = Math.round(tdee) - kcal;
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, p: pg, c: cg, f: fg, def: d, wk: d * 7 / 7700 };
}
const TDEE = () => { const c = calc(S.profile); return isFinite(c.tdee) ? c.tdee : 0; };
const T = () => { const p = S.profile; return p.custom || calc(p); };
const curW = () => { const l = S.weights.list; return l.length ? l[l.length - 1].kg : S.profile.w; };
const waterGoal = () => S.profile.water || Math.round(curW() * 35 / 250) * 250;
const stepGoal = () => S.profile.steps || 8000;

/* ---------- 4. Đăng nhập, khởi động ---------- */
async function start() {
  if (CFG.SUPABASE_URL && window.supabase) {
    SB = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true } });
  }
  if (lsGet(MODE_KEY) === 'demo') { MODE = 'demo'; USER = { id: 'demo', name: 'Người dùng thử', email: '' }; return boot(); }
  if (!SB) { showAuth('Chưa cấu hình Supabase trong config.js, hiện chỉ dùng thử được.'); return; }
  const { data } = await SB.auth.getSession();
  if (data.session) return onSession(data.session);
  showAuth();
  SB.auth.onAuthStateChange((ev, ses) => { if (ses && !USER) onSession(ses); });
}
function onSession(ses) {
  const u = ses.user, m = u.user_metadata || {};
  MODE = 'cloud'; USER = { id: u.id, email: u.email, name: m.full_name || m.name || (u.email || '').split('@')[0], avatar: m.avatar_url || m.picture || '' };
  if (location.search.includes('code=')) history.replaceState(null, '', location.pathname);
  boot();
}
function showAuth(msg) {
  $('#auth').hidden = false; $('#app').hidden = true; $('#nav').hidden = true;
  $('#auth-msg').textContent = msg || '';
  $('#g-login').disabled = !SB;
}
async function boot() {
  $('#auth').hidden = true; $('#app').hidden = false; $('#nav').hidden = false;
  $('#demo-badge').hidden = MODE !== 'demo';
  $('#view').innerHTML = '<div class="empty">Đang tải dữ liệu…</div>';
  let all;
  try { all = await Store.loadAll(); }
  catch (e) { $('#view').innerHTML = `<div class="card"><h3>Không tải được dữ liệu</h3><p class="mute small">${esc(e.message || e)}</p><p class="mute small">Kiểm tra đã chạy file supabase/schema.sql trong Supabase chưa.</p><button class="btn" data-act="logout">Đăng xuất</button></div>`; return; }
  S.profile = all.profile || null;
  S.foods = all.foods || null;
  S.weights = all.weights || { list: [] };
  S.days = {};
  for (const k in all) if (k.startsWith('d-')) S.days[k.slice(2)] = all[k];
  if (!S.foods) { S.foods = { items: [], fav: [], recent: [] }; save('foods'); }
  if (!S.profile) return profileForm(true);
  render();
}

/* ---------- 5. Trang chủ ---------- */
function render() {
  document.querySelectorAll('.nav [data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === VIEW));
  $('#top-ttl').textContent = VIEW === 'home' ? dateLabel(SEL).toUpperCase() : VIEW === 'log' ? 'NHẬT KÝ' : VIEW === 'report' ? 'BÁO CÁO' : VIEW === 'weight' ? 'CÂN NẶNG' : 'TÀI KHOẢN';
  $('#view').innerHTML = { home: homeView, log: logView, report: reportView, weight: weightView, account: accountView }[VIEW]();
  if (VIEW === 'home' || VIEW === 'report') drawWeight();
  if (VIEW === 'log') setupLog();
  if (VIEW === 'weight') document.querySelectorAll('#view [data-wedit]').forEach(r => r.addEventListener('click', e => { if (!e.target.closest('[data-rmw]')) weightViewer(r.dataset.wedit); }));
  if (VIEW === 'weight') document.querySelectorAll('#view [data-rmw]').forEach(b => b.addEventListener('click', () => { { const w = S.weights.list.find(x => x.date === b.dataset.rmw); if (w && w.img) delImg(w.img); } S.weights.list = S.weights.list.filter(x => x.date !== b.dataset.rmw); save('weights'); render(); }));
}
let WS_DIR = '';
function weekStrip() {
  const d = parseYmd(SEL), mon = addDays(SEL, -((d.getDay() + 6) % 7)), t = today();
  let h = `<div class="week${WS_DIR ? ' slide-' + WS_DIR : ''}">`; WS_DIR = '';
  for (let i = 0; i < 7; i++) {
    const s = addDays(mon, i), dd = parseYmd(s);
    const cls = [s === SEL && 'on', day(s).entries.length && 'has', s > t && 'fut'].filter(Boolean).join(' ');
    h += `<button class="${cls}" data-act="sel" data-d="${s}">${DOW[dd.getDay()]}<b>${dd.getDate()}</b></button>`;
  }
  h += '</div>';
  return SEL === t ? h : h + `<div style="text-align:center;margin-top:8px"><button class="pill" data-act="sel" data-d="${t}">Về hôm nay</button></div>`;
}
function macroBars(t, g) {
  return `<div class="macros">${[['pro', 'Protein', t.p, g.p], ['carb', 'Carb', t.c, g.c], ['fib', 'Chất xơ', t.m.fib || 0, RDA.fib], ['fat', 'Fat', t.f, g.f]].map(([k, n, v, m]) =>
    `<div class="mac"><div class="lbl"><span class="dot c-${k}"></span>${n}</div><div class="bar"><i class="c-${k}" style="width:${Math.min(100, m ? v / m * 100 : 0)}%"></i></div><div class="v num">${f0(v)}<small> / ${f0(m)} g</small></div></div>`).join('')}</div>`;
}
function homeView() {
  const g = T(), t = totals(SEL), ex = exKcal(SEL), dd = day(SEL);
  const left = g.kcal - t.kcal + ex, C = 2 * Math.PI * 52, pct = Math.max(0, Math.min(1, (t.kcal) / (g.kcal + ex || 1)));
  const td = TDEE(), isT = SEL === today(), df = td - (isT ? Math.max(t.kcal, g.kcal) : t.kcal), tgtD = td - g.kcal; // thâm hụt dự kiến cuối ngày (hôm nay) hoặc thực tế (ngày cũ)
  const dpct = tgtD > 0 ? Math.max(0, Math.min(1, df / tgtD)) : (df >= 0 ? 1 : 0);
  const wl = S.weights.list, last = wl[wl.length - 1];
  const wg = waterGoal(), cups = Math.round(wg / 250);
  return `
  ${weekStrip()}
  <div class="card">
    <div class="between"><h2>Mục tiêu calo</h2><button class="pill" data-go="report">Xem báo cáo</button></div>
    <div class="rings">
      <div class="ring ${left < 0 ? 'over' : ''}">
        <svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}"/></svg>
        <div class="mid"><div class="big num">${f0(Math.abs(left))}</div><div class="mute">${left < 0 ? 'Calo vượt mức' : 'Calo còn lại'}</div></div>
      </div>
      <div class="ring def ${df < 0 ? 'over' : ''}">
        <svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - dpct)}"/></svg>
        <div class="mid"><div class="big num">${f0(Math.abs(df))}</div><div class="mute">${df < 0 ? 'Dư calo' : 'Thâm hụt'}</div></div>
      </div>
    </div>
    <div class="stats3">
      <div><b class="num">${f0(g.kcal)}</b><span>Mục tiêu</span></div>
      <div><b class="num">${f0(t.kcal)}</b><span>Đã nạp</span></div>
      <div><b class="num">${f0(ex)}</b><span>Tập luyện</span></div>
    </div>
  </div>
  <div class="card">${macroBars(t, g)}</div>
  <div class="card">
    <div class="between"><h2>Đã ăn</h2><button class="pill" data-go="log">Nhật ký</button></div>
    ${dd.entries.length ? dd.entries.slice(-4).reverse().map(entryRow).join('') : '<div class="empty">Chưa ghi món nào. Bấm nút + để thêm.</div>'}
  </div>
  <h2 style="margin-top:26px">Hoạt động</h2>
  <div class="two" style="margin-top:12px">
    <button class="card" data-act="steps" style="text-align:left">
      <h3>Bước chân</h3>
      <div style="margin-top:18px"><b class="num" style="font-size:24px">${f0(dd.steps)}</b> <span class="mute small">/ ${f0(stepGoal())}</span></div>
      <div class="bar"><i class="c-kcal" style="width:${Math.min(100, dd.steps / stepGoal() * 100)}%;background:var(--ok)"></i></div>
    </button>
    <div class="card">
      <div class="between"><h3>Tập luyện</h3><button class="icon" data-act="ex" aria-label="Thêm buổi tập" style="width:36px;height:36px;background:var(--gold);color:#241a0c">${ICON.plus}</button></div>
      <div class="small mute" style="margin-top:10px">${dd.ex.length ? dd.ex.map(x => esc(x.name)).join(', ') : 'Chưa có hoạt động'}</div>
      <div style="margin-top:6px">${ICON.kcal} <b class="num">${f0(ex)}</b> <span class="small mute">kcal</span></div>
    </div>
  </div>
  <div class="card">
    <div class="water">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="var(--water)"><path d="M12 2c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z"/></svg>
      <div class="grow"><h3>Uống nước</h3><div><b class="num" style="font-size:22px">${f0(dd.water)}</b> <span class="mute small">/ ${f0(wg)} ml</span></div></div>
      <button class="icon" data-act="water" data-v="-250" aria-label="Bớt 250 ml">−</button>
      <button class="icon" data-act="water" data-v="250" aria-label="Thêm 250 ml" style="background:var(--water);color:#10202a">${ICON.plus}</button>
    </div>
    <div class="glasses">${Array.from({ length: Math.max(cups, Math.ceil(dd.water / 250)) }, (_, i) => `<i class="${i < dd.water / 250 ? 'f' : ''}"></i>`).join('')}</div>
  </div>
  <div class="card">
    <div class="between"><h3>Cân nặng gần nhất</h3><button class="btn" data-act="weight" style="min-height:38px;padding:6px 16px">Cập nhật</button></div>
    <div style="margin-top:8px"><b class="num" style="font-size:28px;color:var(--gold2)">${f1(curW())} kg</b>
    <span class="mute small"> ${last ? parseYmd(last.date).toLocaleDateString('vi-VN') : 'từ hồ sơ'}</span>
    ${S.profile.target ? `<span class="mute small"> · mục tiêu ${f1(S.profile.target)} kg</span>` : ''}</div>
    <div class="chart" id="wchart"></div>
  </div>`;
}
function entryRow(e) {
  return `<div class="ent" data-act="editentry" data-id="${e.id}" role="button" tabindex="0">
    ${thumb({ ...e, img: food(e.foodId)?.img })}
    <div class="grow"><div class="nm">${esc(e.name)}</div>
    <div class="small mute">${e.sv ? esc(e.sv) + ' • ' : ''}${f1(e.g)} ${esc(e.unit || 'g')} • ${f0(e.kcal)} kcal</div>${mpcf(e)}</div>
  </div>`;
}
function drawWeight() {
  const box = $('#wchart'); if (!box) return;
  const days = 30, from = addDays(today(), -days + 1);
  let pts = S.weights.list.filter(x => x.date >= from);
  if (!pts.length) { box.innerHTML = '<div class="empty">Cập nhật cân nặng để xem biểu đồ.</div>'; return; }
  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight, pad = 26;
    const vals = pts.map(x => x.kg).concat(S.profile.target ? [S.profile.target] : []);
    let lo = Math.min(...vals) - 1, hi = Math.max(...vals) + 1;
    const x = s => pad + (parseYmd(s) - parseYmd(from)) / 864e5 / Math.max(1, days - 1) * (W - pad - 8);
    const y = v => 8 + (hi - v) / (hi - lo) * (H - 28);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + x(p.date).toFixed(1) + ' ' + y(p.kg).toFixed(1)).join('');
    let h = `<svg viewBox="0 0 ${W} ${H}">`;
    for (const v of [hi - 1, lo + 1]) h += `<text x="0" y="${y(v) + 4}" font-size="11" fill="#7c6b58">${f1(v)}</text><line x1="${pad}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#3d3125"/>`;
    if (S.profile.target) h += `<line x1="${pad}" x2="${W}" y1="${y(S.profile.target)}" y2="${y(S.profile.target)}" stroke="#9db86a" stroke-dasharray="4 4"/><text x="${W - 4}" y="${y(S.profile.target) - 5}" text-anchor="end" font-size="11" fill="#9db86a">mục tiêu</text>`;
    h += `<path d="${line}" fill="none" stroke="#f0c46a" stroke-width="2.5" stroke-linejoin="round"/>`;
    for (const p of pts) h += `<circle cx="${x(p.date)}" cy="${y(p.kg)}" r="4" fill="#17120d" stroke="#f0c46a" stroke-width="2"/>`;
    h += `<text x="${pad}" y="${H - 2}" font-size="11" fill="#7c6b58">${parseYmd(from).getDate()}/${parseYmd(from).getMonth() + 1}</text><text x="${W}" y="${H - 2}" text-anchor="end" font-size="11" fill="#7c6b58">hôm nay</text>`;
    box.innerHTML = h + '</svg>';
  };
  draw(); new ResizeObserver(draw).observe(box);
}

/* ---------- 6. Nhật ký ---------- */
let LOGSCROLL = true;
function logView() {
  const g = T(), t = totals(SEL), dd = day(SEL);
  const pg1 = [['pro', 'Protein', t.p, g.p, 'g'], ['carb', 'Carb', t.c, g.c, 'g'], ['fib', 'Chất xơ', t.m.fib || 0, RDA.fib, 'g'], ['fat', 'Fat', t.f, g.f, 'g']];
  const pg2 = [['kcal', 'Calo', t.kcal, g.kcal, 'kcal'], ['sug', 'Đường', t.m.sug || 0, Math.round(g.kcal * 0.1 / 4), 'g'],
    ['salt', 'Muối', t.m.salt || 0, 5, 'g'], ['water', 'Nước', dd.water, waterGoal(), 'ml']];
  const hrs = [...new Set([...HOURS, ...dd.entries.map(hourOf)])].sort((a, b) => a - b);
  const bar = (k, v, m) => `<div class="bar"><i class="c-${k}" style="width:${Math.min(100, m ? v / m * 100 : 0)}%"></i></div>`;
  return `
  <div class="logtop">
    <div class="datenav">
      <button class="icon" data-act="shift" data-v="-1" aria-label="Ngày trước">${ICON.back}</button>
      <h2>${esc(SEL === today() ? 'Hôm nay' : dateLabel(SEL))}</h2>
      <button class="icon" data-act="shift" data-v="1" aria-label="Ngày sau">${ICON.next}</button>
    </div>
    <div class="pager" id="pager">
      <div class="mini4 pg2">${pg1.map(([k, n, v, m, u]) => `<div><span>${n}</span><span class="num mute">${f0(v)} / ${f0(m)} ${u}</span>${bar(k, v, m)}</div>`).join('')}</div>
      <div class="mini4 pg2">${pg2.map(([k, n, v, m, u]) => `<div><span>${n}</span><span class="num mute">${f0(v)} / ${f0(m)} ${u}</span>${bar(k, v, m)}</div>`).join('')}</div>
    </div>
    <div class="dots"><i class="on"></i><i></i></div>
  </div>
  <div class="timeline">${hrs.map(h => {
    const es = dd.entries.filter(e => hourOf(e) === h);
    const s = es.reduce((a, e) => ({ kcal: a.kcal + e.kcal, p: a.p + e.p, c: a.c + e.c, f: a.f + e.f }), { kcal: 0, p: 0, c: 0, f: 0 });
    return `<div class="hrow" id="h-${h}"><span class="hchip num">${hLabel(h)}</span>${es.length ? `<div class="grow">${mline(s)}</div>` : '<div class="hline"></div>'}
      <button class="icon" data-act="add" data-h="${h}" aria-label="Thêm món lúc ${hLabel(h)}">${ICON.plus}</button></div>${es.map(entryRow).join('')}`;
  }).join('')}</div>`;
}
function setupLog() {
  const pg = $('#pager');
  if (pg) pg.addEventListener('scroll', () => { const i = Math.round(pg.scrollLeft / pg.clientWidth); document.querySelectorAll('.dots i').forEach((d, k) => d.classList.toggle('on', k === i)); }, { passive: true });
  if (LOGSCROLL) {
    LOGSCROLL = false;
    const es = day(SEL).entries.map(hourOf);
    const h = SEL === today() ? hourNow() - 1 : es.length ? Math.min(...es) : 7;
    const el = document.getElementById('h-' + Math.max(5, h));
    if (el && h > 6) el.scrollIntoView({ block: 'start' }); else scrollTo(0, 0);
  }
}

/* ---------- 7. Bảng trượt: thêm món, tạo món, công thức ---------- */
let sheetClose = null;
function sheet(html, { lock, full } = {}) {
  closeSheet();
  const b = document.createElement('div'); b.className = 'back';
  b.innerHTML = `<div class="sheet${full ? ' full' : ''}" role="dialog" aria-modal="true">${full ? '' : '<div class="grab"></div>'}${html}</div>`;
  if (!lock) b.addEventListener('click', e => { if (e.target === b) closeSheet(); });
  document.body.append(b); document.body.style.overflow = 'hidden';
  sheetClose = () => { b.remove(); document.body.style.overflow = ''; };
  return b.querySelector('.sheet');
}
function closeSheet() { if (sheetClose) { sheetClose(); sheetClose = null; } }
const hd = (title, lock) => `<div class="hd"><h2>${title}</h2>${lock ? '' : `<button class="icon" data-act="close" aria-label="Đóng">${ICON.close}</button>`}</div>`;
const food = id => S.foods.items.find(x => x.id === id) || CATMAP[id];
const allFoods = () => [...S.foods.items, ...CAT];
const grpChips = (sel, act) => `<div class="gchips">${[['', 'Tất cả'], ...CAT_GROUPS].map(([k, n]) => `<button type="button" data-act="${act}" data-g="${k}" class="${k === sel ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const per = (f, g) => {
  const k = g / 100, m = {};
  for (const [id] of MICRO) if (f.m && f.m[id] != null) m[id] = f.m[id] * k;
  return { kcal: f.kcal * k, p: f.p * k, c: f.c * k, f: f.f * k, m };
};

function menuSheet() {
  const it = (act, emoji, n, cls) => `<button class="qm ${cls || ''}" data-act="${act}"><span class="qe">${emoji}</span><span>${n}</span></button>`;
  sheet(`${hd(SEL === today() ? 'Hôm nay' : esc(dateLabel(SEL)))}
    <div class="qmain"><button data-act="qadd"><i style="background:#f0b94a">🔍</i><span>Ghi lại<br>bữa ăn</span></button><button data-act="qrecipe"><i style="background:#c8693f">🍲</i><span>Tạo<br>công thức</span></button><button data-act="qfood"><i style="background:#9db86a">🥗</i><span>Tạo<br>thực phẩm</span></button></div>
    <div class="qgrid">${it('qwater', '💧', 'Uống nước')}${it('qex', '🔥', 'Ghi lại hoạt động')}${it('qweight', '⚖️', 'Cân nặng')}${it('qsteps', '👟', 'Bước chân')}</div>`);
}

let ADD = { h: 12, tab: 'recent', q: '', g: '' };
function addSheet(h) {
  ADD = { h: h != null && h !== '' ? +h : (SEL === today() ? hourNow() : 12), tab: S.foods.recent.length ? 'recent' : 'cat', q: '', g: '' };
  const el = sheet(`<div class="hd"><h2 class="grow">${SEL === today() ? 'Hôm nay' : esc(dateLabel(SEL))} • <select id="hsel" class="hsel" aria-label="Giờ ăn">${hourOpts(ADD.h)}</select></h2><button class="icon" data-act="close" aria-label="Đóng">${ICON.close}</button></div>
    <div class="search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="q" placeholder="Tìm thực phẩm…" autocomplete="off"></div>
    <div class="tabs">${[['recent', 'Gần đây'], ['lib', 'Của tôi'], ['cat', 'Kho có sẵn'], ['fav', 'Yêu thích']].map(([k, n]) => `<button data-act="tab" data-k="${k}" class="${k === ADD.tab ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="two" style="margin:12px 0 4px"><button class="btn ghost" data-act="newfood">+ Tạo thực phẩm</button><button class="btn ghost" data-act="recipe">+ Tạo công thức</button></div>
    <div id="fchips"></div><div id="flist"></div>`);
  el.querySelector('#hsel').addEventListener('change', e => { ADD.h = +e.target.value; });
  el.querySelector('#q').addEventListener('input', e => { ADD.q = e.target.value; foodList(); });
  foodList();
}
function foodList() {
  const box = $('#flist'); if (!box) return;
  let list;
  const fc = $('#fchips'), showG = ADD.tab === 'cat' || !!ADD.q.trim();
  if (fc) fc.innerHTML = showG ? grpChips(ADD.g, 'grp') : '';
  const inG = f => !ADD.g || f.cat === ADD.g;
  if (ADD.q.trim()) { const q = fold(ADD.q.trim()); list = allFoods().filter(f => inG(f) && fold(f.name).includes(q)).slice(0, 60); }
  else if (ADD.tab === 'cat') list = CAT.filter(inG);
  else if (ADD.tab === 'recent') list = S.foods.recent.map(food).filter(Boolean);
  else if (ADD.tab === 'fav') list = S.foods.fav.map(food).filter(Boolean);
  else list = [...S.foods.items].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  box.innerHTML = list.length ? list.map(f => {
    const g = f.sv ? f.sv.g : 100;
    return `<div class="item">${thumb(f)}
      <div class="grow" data-act="pick" data-id="${f.id}" role="button" tabindex="0"><div class="nm">${esc(f.name)}${f.cat ? ' <span class="vf" title="Số liệu tham khảo">✓</span>' : ''}</div>
      <div class="small mute">${f.sv ? esc(f.sv.n) + ' • ' : ''}${f0(g)} ${esc(f.unit)} • ${f0(per(f, g).kcal)} kcal${f.type === 'recipe' ? ' • công thức' : ''}</div>${mpcf(per(f, g))}</div>
      <button class="add" data-act="quick" data-id="${f.id}" aria-label="Thêm nhanh ${esc(f.name)}">${ICON.plus}</button></div>`;
  }).join('') : `<div class="empty">${ADD.q ? 'Không tìm thấy. Tạo thực phẩm mới ở nút phía trên.' : ADD.tab === 'fav' ? 'Chưa có món yêu thích. Bấm hình trái tim trong trang chi tiết món.' : ADD.tab === 'recent' ? 'Chưa có món nào gần đây.' : 'Thư viện trống.'}</div>`;
}
function addEntry(f, g, svName, h, editId) {
  const d = dayW(SEL);
  const e = { id: editId || uid(), h, t: hLabel(h), foodId: f.id, name: f.name, unit: f.unit, g, sv: svName || '', ...per(f, g) };
  if (editId) d.entries = d.entries.map(x => x.id === editId ? e : x); else d.entries.push(e);
  S.foods.recent = [f.id, ...S.foods.recent.filter(x => x !== f.id)].slice(0, 20);
  save('d-' + SEL); save('foods');
}
function macroRing(v) {
  const P = v.p * 4, C = v.c * 4, F = v.f * 9, Tt = P + C + F, R = 40, Cc = 2 * Math.PI * R;
  let off = 0, svg = '';
  if (!Tt) svg = `<circle cx="50" cy="50" r="${R}" stroke="var(--s3)"/>`;
  else for (const [x, col] of [[P, 'var(--pro)'], [C, 'var(--carb)'], [F, 'var(--fat)']]) {
    const L = x / Tt * Cc; if (L > 0) { svg += `<circle cx="50" cy="50" r="${R}" stroke="${col}" stroke-dasharray="${L} ${Cc - L}" stroke-dashoffset="${-off}"/>`; off += L; }
  }
  return { svg: `<svg viewBox="0 0 100 100">${svg}</svg>`, pct: [P, C, F].map(x => Tt ? Math.round(x / Tt * 100) : 0) };
}
function nutriTable(v) {
  const val = (x, u) => x == null ? '–' : f1(x) + ' ' + u;
  const row = (n, x, cls) => `<div class="nrow ${cls || ''}"><span>${n}</span><span class="num">${x}</span></div>`;
  const grp = g => MICRO.filter(m => m[3] === g).map(([id, n, u]) => row(n, val(v.m[id], u), 'sub')).join('');
  return row('Năng lượng', f0(v.kcal) + ' kcal', 'main') + row('Đường bột (carb)', f1(v.c) + ' g', 'main') + grp('carb')
    + row('Chất béo (fat)', f1(v.f) + ' g', 'main') + row('Chất đạm (protein)', f1(v.p) + ' g', 'main')
    + MICRO.filter(m => !m[3]).map(([id, n, u]) => row(n, val(v.m[id], u), 'main')).join('')
    + '<div class="nrow main"><span>Vitamin</span></div>' + grp('vit')
    + '<div class="nrow main"><span>Khoáng chất</span></div>' + grp('min')
    + '<p class="small mute" style="margin:10px 0 0">Dấu – là chưa có số liệu. Bổ sung trong phần sửa thông tin thực phẩm.</p>';
}
function detailSheet(f, entry) {
  const sv = f.sv;
  const start = entry ? (entry.sv && sv ? { mode: 'sv', n: entry.g / sv.g } : { mode: 'g', n: entry.g }) : sv ? { mode: 'sv', n: 1 } : { mode: 'g', n: 100 };
  let mode = start.mode, open = false;
  const isFav = () => S.foods.fav.includes(f.id);
  const known = !!food(f.id);
  const el = sheet(`<div class="hd"><button class="icon" data-act="close" aria-label="Quay lại">${ICON.back}</button><div class="grow"></div>
      ${known ? `<button class="icon fav ${isFav() ? 'on' : ''}" id="favb" aria-label="Yêu thích">${ICON.heart}</button>` : ''}</div>
    <div class="dtop">${thumb(f, true)}<h2>${esc(f.name)}</h2><div class="small mute" id="dq"></div>${f.cat ? `<div class="srcnote">✓ ${esc(CAT_SRC[f.src] || '')} · tham khảo</div>` : ''}</div>
    <div class="dmac" id="dmac"></div>
    <button class="ntoggle" id="ntg" aria-expanded="false">Hiển thị giá trị dinh dưỡng ${ICON.down}</button>
    <div id="ntab" class="ntab" hidden></div>
    ${f.type === 'recipe' && f.ing?.length ? `<h3 style="margin-top:22px">Nguyên liệu</h3><div class="chips">${f.ing.map(i => { const x = food(i.id); return x ? `<span class="chip">${esc(x.name)} · ${f0(i.g)} ${esc(x.unit)}</span>` : ''; }).join('')}</div>` : ''}
    ${f.ings?.length ? `<h3 style="margin-top:22px">Nguyên liệu</h3><div class="chips">${f.ings.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>` : ''}
    <div class="seg" style="margin-top:16px">${known ? (f.type === 'recipe' ? '<button class="pill" id="editr">Sửa công thức</button>' : `<button class="pill" id="editf">${f.cat ? 'Sửa thành bản của tôi' : 'Sửa thông tin thực phẩm'}</button>`) : ''}${entry ? '<button class="pill" id="del" style="color:var(--pro)">Xóa khỏi nhật ký</button>' : ''}</div>
    <div class="dfoot">
      <div class="lab">Khẩu phần tùy chỉnh</div>
      <div class="qbox"><input id="qn" inputmode="decimal" value="${iv(start.n)}" aria-label="Số lượng"><select id="qm" aria-label="Đơn vị"><option value="g">${esc(f.unit)}</option>${sv ? `<option value="sv">${esc(sv.n)} (${f0(sv.g)} ${esc(f.unit)})</option>` : ''}</select></div>
      <div class="row" style="margin-top:10px"><select id="hh" class="in" style="width:auto;min-height:48px" aria-label="Giờ ăn">${hourOpts(entry ? hourOf(entry) : ADD.h)}</select><button class="btn grow" id="ok">${entry ? 'Cập nhật' : 'Thêm vào nhật ký'}</button></div>
    </div>`);
  const qn = el.querySelector('#qn'), qm = el.querySelector('#qm'); qm.value = mode;
  const grams = () => mode === 'sv' ? num(qn.value) * sv.g : num(qn.value);
  const upd = () => {
    const g = grams(), v = per(f, g), r = macroRing(v);
    el.querySelector('#dq').textContent = (mode === 'sv' ? iv(num(qn.value)) + ' ' + sv.n + ' • ' : '') + f1(g) + ' ' + f.unit;
    el.querySelector('#dmac').innerHTML = `<div class="dring">${r.svg}<div class="mid"><b class="num">${f0(v.kcal)}</b><span>kcal</span></div></div>`
      + [['pro', 'Protein', v.p], ['carb', 'Carb', v.c], ['fat', 'Fat', v.f]].map(([k, n, x], i) => `<div class="dcol"><span class="pct c-${k}">${r.pct[i]}%</span><b class="num">${f1(x)} g</b><span class="lbl">${ICON[k]} ${n}</span></div>`).join('');
    if (open) el.querySelector('#ntab').innerHTML = nutriTable(v);
  };
  qn.addEventListener('input', upd);
  qm.addEventListener('change', () => { const g = grams(); mode = qm.value; qn.value = iv(mode === 'sv' ? g / sv.g : g); upd(); });
  el.querySelector('#ntg').addEventListener('click', e => { open = !open; el.querySelector('#ntab').hidden = !open; e.currentTarget.setAttribute('aria-expanded', open); e.currentTarget.classList.toggle('open', open); upd(); });
  el.querySelector('#favb')?.addEventListener('click', e => { S.foods.fav = isFav() ? S.foods.fav.filter(x => x !== f.id) : [f.id, ...S.foods.fav]; e.currentTarget.classList.toggle('on', isFav()); save('foods'); toast(isFav() ? 'Đã thêm vào Yêu thích' : 'Đã bỏ khỏi Yêu thích'); });
  el.querySelector('#ok').addEventListener('click', () => {
    const g = grams(); if (g <= 0) { toast('Nhập số lượng lớn hơn 0'); return; }
    addEntry(f, g, mode === 'sv' ? iv(num(qn.value)) + ' ' + sv.n : '', +el.querySelector('#hh').value, entry?.id);
    closeSheet(); render(); toast(entry ? 'Đã cập nhật' : 'Đã thêm ' + f.name);
  });
  el.querySelector('#del')?.addEventListener('click', () => { const d = dayW(SEL); d.entries = d.entries.filter(x => x.id !== entry.id); save('d-' + SEL); closeSheet(); render(); toast('Đã xóa món'); });
  el.querySelector('#editf')?.addEventListener('click', () => foodForm(f));
  el.querySelector('#editr')?.addEventListener('click', () => recipeForm(f));
  upd();
}
/* ---------- ảnh món ăn: chọn, thu nhỏ, tải lên kho Supabase (dùng thử: lưu thẳng trong trình duyệt) ---------- */
const BOWL = '<svg viewBox="0 0 64 64" width="64" height="64" fill="currentColor" aria-hidden="true"><path d="M8 32h48a24 24 0 0 1-48 0z" opacity=".55"/><path d="M42 8 33 27" stroke="currentColor" stroke-width="4" stroke-linecap="round" opacity=".55"/><ellipse cx="22" cy="25" rx="7" ry="4" opacity=".35"/></svg>';
const PHOTO_MARK = '/storage/v1/object/public/food-photos/';
function resizeImg(file, max) {
  return new Promise((ok, no) => {
    const im = new Image(), u = URL.createObjectURL(file);
    im.onload = () => {
      const r = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.width * r)); c.height = Math.max(1, Math.round(im.height * r));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      c.toBlob(b => b ? ok(b) : no(new Error('Không đọc được ảnh')), 'image/jpeg', 0.82);
    };
    im.onerror = () => { URL.revokeObjectURL(u); no(new Error('Không đọc được ảnh này, thử ảnh JPG hoặc PNG')); };
    im.src = u;
  });
}
function imgPickHtml(st, label) {
  return `<div class="imgpick"><div class="imgbox" id="ibox">${safeImg(st.url) ? `<img src="${esc(st.url)}" alt="">` : (st.ph || BOWL)}</div>
    <div class="row"><button type="button" class="addlink" id="ibtn">${label || '+ Tải lên ảnh mới'}</button><button type="button" class="addlink dim" id="irm" ${st.url ? '' : 'hidden'}>Bỏ ảnh</button></div>
    <input type="file" id="ifile" accept="image/*" hidden></div>`;
}
function bindImg(el, st) {
  const box = el.querySelector('#ibox'), file = el.querySelector('#ifile'), rm = el.querySelector('#irm');
  el.querySelector('#ibtn').addEventListener('click', () => file.click());
  file.addEventListener('change', async () => {
    const fl = file.files[0]; if (!fl) return;
    try {
      st.blob = await resizeImg(fl, MODE === 'demo' ? 200 : 480); st.removed = false;
      if (st.prev) URL.revokeObjectURL(st.prev);
      st.prev = URL.createObjectURL(st.blob); box.innerHTML = `<img src="${st.prev}" alt="">`; rm.hidden = false;
    } catch (e) { toast(e.message || 'Không đọc được ảnh'); }
    file.value = '';
  });
  rm.addEventListener('click', () => { st.blob = null; st.removed = true; st.url = ''; box.innerHTML = st.ph || BOWL; rm.hidden = true; });
}
function delImg(u) {
  if (MODE !== 'cloud' || !SB || typeof u !== 'string' || !u.includes(PHOTO_MARK)) return;
  const path = decodeURIComponent(u.split(PHOTO_MARK)[1].split('?')[0]);
  if (path.startsWith(USER.id + '/')) { try { Promise.resolve(SB.storage.from('food-photos').remove([path])).catch(() => {}); } catch (e) {} }
}
async function commitImg(st, old, id) {
  if (st.blob) {
    if (MODE === 'demo') return await new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = () => no(new Error('Không lưu được ảnh')); fr.readAsDataURL(st.blob); });
    const path = USER.id + '/' + id + '-' + Date.now().toString(36) + '.jpg';
    const { error } = await SB.storage.from('food-photos').upload(path, st.blob, { contentType: 'image/jpeg', upsert: false });
    if (error) throw new Error('Không tải ảnh lên được: ' + error.message + '. Đã chạy lại file schema.sql chưa?');
    delImg(old);
    return SB.storage.from('food-photos').getPublicUrl(path).data.publicUrl;
  }
  if (st.removed) { delImg(old); return ''; }
  return st.url || '';
}
const microGrid = m => [['carb', 'Đường bột'], ['', 'Khác'], ['vit', 'Vitamin'], ['min', 'Khoáng chất']].map(([g, n]) =>
  `<h3 style="margin-top:14px">${n}</h3><div class="grid2">${MICRO.filter(x => x[3] === g).map(([id, nm, u]) => `<div class="f" style="margin-top:8px"><label for="m-${id}">${nm} (${u})</label><input id="m-${id}" inputmode="decimal" value="${m?.[id] != null ? iv(m[id]) : ''}"></div>`).join('')}</div>`).join('');

function foodForm(f) {
  const e = f || { name: '', unit: 'g', kcal: '', p: '', c: '', f: '', sv: null };
  const st = { blob: null, url: e.img || '', removed: false };
  const el = sheet(`${hd(f ? 'Sửa thực phẩm' : 'Tạo thực phẩm')}
    ${imgPickHtml(st)}
    <div class="f"><label for="fn">Tên thực phẩm</label><input id="fn" value="${esc(e.name)}" placeholder="Ví dụ: Bánh mì đen"></div>
    <div class="f"><label>Giá trị dinh dưỡng trên 100</label><div class="seg">${['g', 'ml'].map(u => `<button class="pill ${e.unit === u ? 'on' : ''}" data-u="${u}">100 ${u}</button>`).join('')}</div></div>
    <div class="grid4" style="margin-top:12px">${[['fk', 'Calo', e.kcal], ['fp', 'Đạm', e.p], ['fc', 'Bột', e.c], ['ff', 'Béo', e.f]].map(([id, n, v]) => `<div class="f" style="margin:0"><label for="${id}">${n}</label><input id="${id}" inputmode="decimal" value="${v === '' ? '' : iv(v)}"></div>`).join('')}</div>
    <div class="small mute" id="khint" style="margin-top:6px"></div>
    <div class="f"><label>Khẩu phần thường dùng (không bắt buộc)</label><div class="grid2"><input id="sn" placeholder="Ví dụ: Lát, Quả, Chén" value="${esc(e.sv?.n || '')}"><input id="sg" inputmode="decimal" placeholder="Bao nhiêu g/ml" value="${e.sv ? iv(e.sv.g) : ''}"></div></div>
    <details class="more" ${e.m && Object.keys(e.m).length ? 'open' : ''}><summary>Chất xơ, đường, vitamin, khoáng chất (không bắt buộc)</summary>${microGrid(e.m)}</details>
    <div class="note">Đọc số liệu trên nhãn sản phẩm hoặc bảng thành phần dinh dưỡng. Bỏ trống Calo thì app tự tính từ đạm, bột, béo.</div>
    <div class="row" style="margin-top:16px">${f && !f.cat ? '<button class="btn danger" id="del">Xóa</button>' : ''}<button class="btn grow" id="ok">${f && !f.cat ? 'Lưu' : f ? 'Lưu bản của tôi' : 'Tạo thực phẩm'}</button></div>`);
  bindImg(el, st);
  let unit = e.unit;
  el.querySelectorAll('[data-u]').forEach(b => b.addEventListener('click', () => { unit = b.dataset.u; el.querySelectorAll('[data-u]').forEach(x => x.classList.toggle('on', x === b)); }));
  const hint = () => { const k = 4 * num(el.querySelector('#fp').value) + 4 * num(el.querySelector('#fc').value) + 9 * num(el.querySelector('#ff').value); el.querySelector('#khint').textContent = k ? 'Tính từ macro: khoảng ' + f0(k) + ' kcal' : ''; };
  el.querySelectorAll('.grid4 input').forEach(i => i.addEventListener('input', hint)); hint();
  el.querySelector('#ok').addEventListener('click', async ev => {
    const name = el.querySelector('#fn').value.trim(); if (!name) { toast('Nhập tên thực phẩm'); return; }
    const btn = ev.currentTarget; btn.disabled = true;
    try {
      const p = num(el.querySelector('#fp').value), c = num(el.querySelector('#fc').value), ff = num(el.querySelector('#ff').value);
      const kcal = el.querySelector('#fk').value.trim() ? num(el.querySelector('#fk').value) : 4 * p + 4 * c + 9 * ff;
      const sn = el.querySelector('#sn').value.trim(), sg = num(el.querySelector('#sg').value);
      const m = {}; for (const [id] of MICRO) { const raw = el.querySelector('#m-' + id).value.trim(); if (raw !== '') m[id] = num(raw); }
      const mine = f && !f.cat, id = mine ? f.id : uid(), img = await commitImg(st, f?.img, id);
      const obj = { id, name, unit, kcal, p, c, f: ff, m, img, sv: sn && sg > 0 ? { n: sn, g: sg } : null, type: 'food' };
      if (mine) S.foods.items = S.foods.items.map(x => x.id === f.id ? obj : x); else S.foods.items.push(obj);
      save('foods'); toast(mine ? 'Đã lưu' : 'Đã tạo ' + name); detailSheet(obj);
    } catch (err) { btn.disabled = false; toast(err.message || 'Chưa lưu được'); }
  });
  el.querySelector('#del')?.addEventListener('click', () => delFood(f));
}
function delFood(f) {
  delImg(f.img);
  S.foods.items = S.foods.items.filter(x => x.id !== f.id);
  S.foods.fav = S.foods.fav.filter(x => x !== f.id); S.foods.recent = S.foods.recent.filter(x => x !== f.id);
  save('foods'); closeSheet(); render(); toast('Đã xóa ' + f.name + '. Các món đã ghi trong nhật ký vẫn giữ nguyên.');
}
function recipeForm(r) {
  let ings = r ? r.ing.map(x => ({ ...x })) : [], open = false;
  const st = { blob: null, url: r?.img || '', removed: false };
  const el = sheet(`<div class="hd"><button class="icon" data-act="close" aria-label="Quay lại">${ICON.back}</button><h2 class="grow" style="text-align:center">${r ? 'Sửa công thức' : 'Tạo mới công thức'}</h2><span style="width:44px"></span></div>
    ${imgPickHtml(st)}
    <label class="fline"><span>Tên món ăn</span><input id="rn" value="${esc(r?.name || '')}" placeholder="Granola sữa chua trái cây" autocomplete="off"></label>
    <p class="small" style="margin:20px 0 0">* Giá trị dinh dưỡng được quy đổi cho 1 khẩu phần.</p>
    <div class="dmac" id="dmac"></div>
    <button class="ntoggle" id="ntg" aria-expanded="false">Hiển thị giá trị dinh dưỡng ${ICON.down}</button>
    <div id="ntab" class="ntab" hidden></div>
    <h2 style="margin-top:28px">Nguyên liệu của công thức này</h2>
    <p class="mute" style="margin:4px 0 0">Nhập nguyên liệu cho món ăn mà bạn tạo mới</p>
    <div class="between" style="margin-top:18px"><span style="font-size:17px">Khẩu phần</span>
      <div class="stepper"><button type="button" class="step" id="sm" aria-label="Giảm khẩu phần">−</button><input id="rs" inputmode="decimal" value="${iv(r ? r.servings : 1)}" aria-label="Số khẩu phần"><button type="button" class="step on" id="sp" aria-label="Tăng khẩu phần">+</button></div></div>
    <div id="ings" style="margin-top:6px"></div>
    <button type="button" class="addlink" id="addb">+ Thêm</button>
    <div id="apanel" hidden><div class="search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="rq" placeholder="Tìm nguyên liệu: sữa đặc, ức gà, dầu hào…" autocomplete="off"></div><div id="rchips"></div><div id="rhits"></div></div>
    <div class="f"><label for="rw">Khối lượng sau nấu (g), không bắt buộc</label><input id="rw" inputmode="decimal" placeholder="Bỏ trống: tính theo tổng nguyên liệu" value="${r?.cooked ? iv(r.cooked) : ''}"></div>
    <button class="btn wide" id="ok" style="margin-top:22px">Lưu công thức</button>
    ${r ? '<button class="btn danger wide" id="del" style="margin-top:10px">Xóa công thức</button>' : ''}`, { full: true });
  bindImg(el, st);
  const rs = el.querySelector('#rs'), rn = el.querySelector('#rn'), ok = el.querySelector('#ok');
  const servings = () => Math.max(0.1, num(rs.value) || 1);
  const sum = () => ings.reduce((a, i) => { const f = food(i.id); if (!f) return a; const v = per(f, i.g); a.kcal += v.kcal; a.p += v.p; a.c += v.c; a.f += v.f; a.g += i.g; for (const k in v.m) a.m[k] = (a.m[k] || 0) + v.m[k]; return a; }, { kcal: 0, p: 0, c: 0, f: 0, g: 0, m: {} });
  const one = () => { const t = sum(), k = 1 / servings(); return { kcal: t.kcal * k, p: t.p * k, c: t.c * k, f: t.f * k, m: Object.fromEntries(Object.entries(t.m).map(([a, b]) => [a, b * k])) }; };
  const valid = () => { ok.disabled = !(rn.value.trim() && ings.length && ings.every(i => i.g > 0)); };
  const paintTotals = () => {
    const v = one(), g = macroRing(v);
    el.querySelector('#dmac').innerHTML = `<div class="dring">${g.svg}<div class="mid"><b class="num">${f0(v.kcal)}</b><span>kcal</span></div></div>`
      + [['pro', 'Protein', v.p], ['carb', 'Carb', v.c], ['fat', 'Fat', v.f]].map(([k, n, x], i) => `<div class="dcol"><span class="pct c-${k}">${g.pct[i]}%</span><b class="num">${f1(x)} g</b><span class="lbl">${ICON[k]} ${n}</span></div>`).join('');
    if (open) el.querySelector('#ntab').innerHTML = nutriTable(v);
    valid();
  };
  const paintIngs = () => {
    el.querySelector('#ings').innerHTML = ings.map((i, k) => { const f = food(i.id); return `<div class="ing"><div class="grow"><div class="nm">${esc(f?.name || 'Đã xóa')}</div><div class="small mute">${f ? f0(per(f, i.g).kcal) + ' kcal' : ''}</div></div><input inputmode="decimal" data-k="${k}" value="${iv(i.g)}" aria-label="Số ${esc(f?.unit || 'g')}"><span class="small mute">${esc(f?.unit || 'g')}</span><button type="button" class="icon" data-rm="${k}" aria-label="Bỏ nguyên liệu" style="width:36px;height:36px">${ICON.close}</button></div>`; }).join('');
    el.querySelectorAll('.ing input').forEach(i => i.addEventListener('input', () => { ings[i.dataset.k].g = num(i.value); paintTotals(); }));
    el.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { ings.splice(+b.dataset.rm, 1); paintIngs(); }));
    paintTotals();
  };
  let RG = '';
  const hits = el.querySelector('#rhits'), rq = el.querySelector('#rq');
  const paintHits = () => {
    const q = fold(rq.value.trim());
    const inG = f => !RG || f.cat === RG;
    const list = (q || RG ? allFoods().filter(f => inG(f) && fold(f.name).includes(q)) : S.foods.recent.map(food).filter(Boolean)).filter(f => f.id !== r?.id).slice(0, 40);
    el.querySelector('#rchips').innerHTML = grpChips(RG, 'rgrp');
    el.querySelectorAll('#rchips [data-g]').forEach(b => b.addEventListener('click', () => { RG = b.dataset.g; paintHits(); }));
    hits.innerHTML = list.length ? list.map(f => `<button type="button" class="item" style="width:100%;text-align:left" data-h="${f.id}">${thumb(f)}<div class="grow"><div class="nm">${esc(f.name)}</div><div class="small mute">${f0(f.kcal)} kcal / 100 ${esc(f.unit)}</div></div>${ICON.plus}</button>`).join('') : `<div class="empty">${q ? 'Không có trong kho. Tạo thực phẩm mới trước rồi quay lại thêm.' : 'Gõ tên để tìm nguyên liệu.'}</div>`;
    hits.querySelectorAll('[data-h]').forEach(b => b.addEventListener('click', () => {
      const f = food(b.dataset.h); ings.push({ id: f.id, g: f.sv ? f.sv.g : 100 });
      rq.value = ''; el.querySelector('#apanel').hidden = true; paintIngs();
    }));
  };
  el.querySelector('#addb').addEventListener('click', () => { const p = el.querySelector('#apanel'); p.hidden = !p.hidden; if (!p.hidden) { paintHits(); rq.focus(); } });
  rq.addEventListener('input', paintHits);
  rn.addEventListener('input', valid);
  rs.addEventListener('input', paintTotals);
  el.querySelector('#sm').addEventListener('click', () => { rs.value = iv(Math.max(1, Math.round(servings()) - 1)); paintTotals(); });
  el.querySelector('#sp').addEventListener('click', () => { rs.value = iv(Math.round(servings()) + 1); paintTotals(); });
  el.querySelector('#ntg').addEventListener('click', e => { open = !open; el.querySelector('#ntab').hidden = !open; e.currentTarget.setAttribute('aria-expanded', open); e.currentTarget.classList.toggle('open', open); paintTotals(); });
  ok.addEventListener('click', async () => {
    const name = rn.value.trim(); if (!name || !ings.length) return;
    const t = sum(), sv = servings(), cooked = num(el.querySelector('#rw').value), W = cooked > 0 ? cooked : t.g;
    if (W <= 0) { toast('Khối lượng nguyên liệu phải lớn hơn 0'); return; }
    ok.disabled = true; ok.textContent = 'Đang lưu…';
    try {
      const id = r?.id || uid(), img = await commitImg(st, r?.img, id);
      const obj = { id, name, unit: 'g', type: 'recipe', ing: ings, servings: sv, cooked, img,
        kcal: t.kcal / W * 100, p: t.p / W * 100, c: t.c / W * 100, f: t.f / W * 100, m: Object.fromEntries(Object.entries(t.m).map(([k, x]) => [k, x / W * 100])), sv: { n: 'Khẩu phần', g: W / sv } };
      if (r) S.foods.items = S.foods.items.map(x => x.id === r.id ? obj : x); else S.foods.items.push(obj);
      save('foods'); toast(r ? 'Đã lưu công thức' : 'Đã tạo ' + name); detailSheet(obj);
    } catch (err) { ok.disabled = false; ok.textContent = 'Lưu công thức'; toast(err.message || 'Chưa lưu được'); }
  });
  el.querySelector('#del')?.addEventListener('click', () => delFood(r));
  paintIngs();
}
function numSheet(title, label, val, unit, onOk) {
  const el = sheet(`${hd(title)}<div class="f"><label for="nv">${label}</label><input id="nv" inputmode="decimal" value="${val ? iv(val) : ''}"></div>${unit || ''}<button class="btn wide" id="ok" style="margin-top:16px">Lưu</button>`);
  const i = el.querySelector('#nv'); setTimeout(() => i.focus(), 50);
  el.querySelector('#ok').addEventListener('click', () => { if (onOk(num(i.value), el) !== false) { closeSheet(); render(); } });
  i.addEventListener('keydown', e => { if (e.key === 'Enter') el.querySelector('#ok').click(); });
}
function exSheet() {
  const dd = day(SEL);
  const el = sheet(`${hd('Tập luyện')}
    ${dd.ex.map(x => `<div class="item"><div class="grow"><div class="nm">${esc(x.name)}</div><div class="small mute">${f0(x.kcal)} kcal</div></div><button class="icon" data-rmx="${x.id}" aria-label="Xóa">${ICON.close}</button></div>`).join('')}
    <div class="f"><label for="xn">Hoạt động</label><input id="xn" placeholder="Ví dụ: Tập ngực + tay sau 60 phút"></div>
    <div class="f"><label for="xk">Calo tiêu hao (ước tính)</label><input id="xk" inputmode="decimal" placeholder="Ví dụ: 300"></div>
    <div class="note">Calo tập luyện được cộng thêm vào số calo còn lại trong ngày. Lấy số từ đồng hồ, máy tập hoặc ước tính.</div>
    <button class="btn wide" id="ok" style="margin-top:16px">Thêm</button>`);
  el.querySelectorAll('[data-rmx]').forEach(b => b.addEventListener('click', () => { const d = dayW(SEL); d.ex = d.ex.filter(x => x.id !== b.dataset.rmx); save('d-' + SEL); render(); exSheet(); }));
  el.querySelector('#ok').addEventListener('click', () => {
    const name = el.querySelector('#xn').value.trim() || 'Tập luyện', k = num(el.querySelector('#xk').value);
    if (k <= 0) { toast('Nhập số calo tiêu hao'); return; }
    dayW(SEL).ex.push({ id: uid(), name, kcal: k }); save('d-' + SEL); closeSheet(); render(); toast('Đã thêm buổi tập');
  });
}
const PIC = '<svg viewBox="0 0 64 64" width="64" height="64" fill="currentColor" aria-hidden="true"><rect x="8" y="8" width="48" height="48" rx="12" opacity=".4"/><circle cx="24" cy="25" r="5"/><path d="M12 48l14-12 8 7 8-6 10 11z"/></svg>';
function weightViewer(d) { // xem lại một lần cân như trang nhật ký hành trình (chỉ xem)
  const all = S.weights.list, i = all.findIndex(x => x.date === d); if (i < 0) return;
  const w = all[i], pv = all[i - 1], nx = all[i + 1];
  const el = sheet(`<div class="hd"><h2>${f1(w.kg)} kg - ${fmtDMY(w.date)}</h2><button class="icon" data-act="close" aria-label="Đóng">${ICON.close}</button></div>
    <div class="wv-img">${safeImg(w.img) ? `<img src="${esc(w.img)}" alt="Ảnh cân nặng ngày ${fmtDMY(w.date)}">` : `<div class="wv-none">${PIC}<span class="mute">Lần cân này chưa có ảnh</span></div>`}</div>
    <div class="wv-nav"><button class="btn ghost" data-vd="${pv ? pv.date : ''}" ${pv ? '' : 'disabled'}>‹ Trước</button><button class="btn ghost" data-vd="${nx ? nx.date : ''}" ${nx ? '' : 'disabled'}>Sau ›</button></div>`, { full: true });
  el.querySelectorAll('[data-vd]').forEach(b => b.addEventListener('click', () => b.dataset.vd && weightViewer(b.dataset.vd)));
}
function weightSheet(d0) { // d0: mở lại một ngày đã ghi để xem hoặc sửa
  const all = S.weights.list, tgt = S.profile.target;
  const at = d => all.find(x => x.date === d);
  let date = d0 || today(); const ex = at(date);
  const st = { blob: null, url: ex && ex.img || '', removed: false, ph: PIC };
  let kg = ex ? ex.kg : curW();
  const el = sheet(`${hd(ex ? 'Cân nặng ngày ' + fmtDMY(date) : 'Ghi cân nặng')}
    ${imgPickHtml(st, '+ Thêm ảnh chụp')}
    <div style="text-align:center;margin-top:18px"><b>Cân nặng hôm nay</b>${tgt ? `<div class="small mute" style="margin-top:2px">Mục tiêu ${f1(tgt)} kg</div>` : ''}</div>
    <div class="wz-num"><button class="icon" data-w="m" aria-label="Giảm 0,1 kg">−</button><div><input id="wk" inputmode="decimal" value="${iv(kg)}" aria-label="Cân nặng (kg)"><span>kg</span></div><button class="icon" data-w="p" aria-label="Tăng 0,1 kg">+</button></div>
    <label class="wrow" for="wd"><span class="mute">Ngày cân</span><input id="wd" type="date" value="${date}" max="${today()}"></label>
    <button class="btn wide" id="ok" style="margin-top:22px">${ex ? 'Lưu thay đổi' : 'Lưu'}</button>`, { full: true });
  bindImg(el, st);
  const wk = el.querySelector('#wk'), wd = el.querySelector('#wd');
  const setKg = v => { kg = Math.min(300, Math.max(25, Math.round(v * 10) / 10)); wk.value = iv(kg); };
  el.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => { kg = num(wk.value) || kg; setKg(kg + (b.dataset.w === 'p' ? 0.1 : -0.1)); }));
  wd.addEventListener('change', () => { // chọn ngày đã có số cân thì nạp lại số và ảnh của ngày đó
    date = wd.value || today(); const e = at(date);
    if (e) setKg(e.kg);
    st.url = e ? e.img || '' : ''; st.blob = null; st.removed = false; // ngày mới thì không mang ảnh của ngày khác sang
    el.querySelector('#ibox').innerHTML = safeImg(st.url) ? `<img src="${esc(st.url)}" alt="">` : PIC; el.querySelector('#irm').hidden = !st.url;
  });
  el.querySelector('#ok').addEventListener('click', async () => {
    const v = num(wk.value), d = wd.value || today();
    if (v < 25 || v > 300) { toast('Cân nặng chưa hợp lý'); return; }
    const btn = el.querySelector('#ok'); btn.disabled = true;
    try {
      const old = at(d), img = await commitImg(st, old && old.img, 'w' + d);
      S.weights.list = [...all.filter(x => x.date !== d), { date: d, kg: v, ...(img ? { img } : {}) }].sort((a, b) => a.date.localeCompare(b.date));
      save('weights'); closeSheet(); render(); toast('Đã lưu cân nặng');
    } catch (e) { btn.disabled = false; toast(e.message || 'Không lưu được'); }
  });
}

/* ---------- 8. Báo cáo ---------- */
function weekReport() {
  const g = T(), td = TDEE(), t0 = today(), mon = addDays(t0, -((parseYmd(t0).getDay() + 6) % 7) + 7 * RV.wk);
  const ds = Array.from({ length: 7 }, (_, i) => addDays(mon, i)), sun = ds[6];
  const rows = ds.map(d => ({ d, ...totals(d), n: day(d).entries.length, w: day(d).water, fut: d > t0 }));
  const logged = rows.filter(r => r.n), n = logged.length || 1, dm = RV.wm === 'def';
  const val = r => dm ? td - r.kcal : r.kcal, goal = dm ? td - g.kcal : g.kcal;
  const vs = logged.map(val), step = 500;
  const hi = Math.ceil(Math.max(goal, ...vs, 500) / step) * step, lo = dm ? Math.floor(Math.min(0, goal, ...vs) / step) * step : 0;
  const W = 340, H = 190, L = 44, B = 24, T0 = 8, y = v => T0 + (H - B - T0) * (1 - (v - lo) / (hi - lo)), bw = (W - L - 8) / 7;
  let ticks = ''; for (let v = lo; v <= hi; v += step) ticks += `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#3d3125" stroke-width="${v === 0 && dm ? 1.5 : .6}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="10" fill="#7c6b58">${f0(v)}</text>`;
  const bars = rows.map((r, i) => { const x = L + 8 + i * bw + bw * 0.2, w = bw * 0.6, v = val(r), yy = y(Math.max(v, 0)), hh = Math.max(2, Math.abs(y(v) - y(0)));
    const bad = dm ? v < 0 : v > g.kcal * 1.1;
    return `<text x="${x + w / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="${r.d === t0 ? '#f0c46a' : '#a8957f'}">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][i]}</text>` + (r.n ? `<rect x="${x}" y="${v >= 0 ? y(v) : y(0)}" width="${w}" height="${Math.abs(y(v) - y(0)) || 2}" rx="4" fill="${bad ? '#e0694b' : '#d9a441'}"/>` : `<rect x="${x}" y="${y(0) - 2}" width="${w}" height="2" rx="1" fill="#3a2e21"/>`); }).join('');
  const sumIn = logged.reduce((a, r) => a + r.kcal, 0), sumDef = logged.reduce((a, r) => a + (td - r.kcal), 0);
  const avg = k => logged.reduce((a, r) => a + r[k], 0) / n;
  const bmr = calc(S.profile).bmr, avgK = sumIn / n;
  let tip = '';
  if (logged.length && avgK < bmr) tip = `Calo trung bình ${f0(avgK)} kcal, thấp hơn BMR ${f0(bmr)} kcal. Nên nạp tối thiểu bằng BMR để tránh mất cơ.`;
  else if (logged.length && !dm && avgK > g.kcal * 1.1) tip = `Calo trung bình vượt mục tiêu ${f0(avgK - g.kcal)} kcal/ngày.`;
  else if (logged.length && dm && sumDef < 0) tip = `Tuần này đang dư ${f0(-sumDef)} kcal so với TDEE.`;
  const lab = d => d.slice(8) + '/' + d.slice(5, 7);
  return `
  <div class="between rnav"><button class="icon" data-act="wshift" data-v="-1" aria-label="Tuần trước">‹</button><b>${lab(mon)} – ${lab(sun)}</b><button class="icon" data-act="wshift" data-v="1" aria-label="Tuần sau" ${RV.wk >= 0 ? 'disabled' : ''}>›</button></div>
  <div class="seg" style="margin-top:12px">${[['in', 'Calo đã ăn'], ['def', 'Thâm hụt']].map(([k, nm]) => `<button class="pill ${RV.wm === k ? 'on' : ''}" data-act="wmode" data-v="${k}">${nm}</button>`).join('')}</div>
  <div class="card"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ calo theo ngày" style="width:100%">${ticks}
    <line x1="${L}" x2="${W}" y1="${y(goal)}" y2="${y(goal)}" stroke="#c8693f" stroke-width="1.5" stroke-dasharray="5 4"/>${bars}</svg>
    <div class="between small mute" style="margin-top:8px"><span><i class="lg dash"></i>${dm ? 'Thâm hụt mục tiêu' : 'Mức mục tiêu'} ${f0(goal)}</span><span><i class="lg"></i>Ngày đã ghi</span></div></div>
  <div class="two"><div class="card"><span class="small mute">${dm ? 'Thâm hụt mục tiêu tuần' : 'Mục tiêu cả tuần'}</span><div class="num" style="font-size:22px;font-weight:700;margin-top:4px">${f0(goal * 7)} <small class="mute">kcal</small></div></div>
    <div class="card"><span class="small mute">${dm ? 'Thâm hụt thực tế' : 'Đã ăn trong tuần'}</span><div class="num" style="font-size:22px;font-weight:700;margin-top:4px">${f0(dm ? sumDef : sumIn)} <small class="mute">kcal</small></div></div></div>
  ${dm && logged.length ? `<div class="small mute" style="margin:10px 2px 0">Tương đương ${sumDef >= 0 ? 'giảm' : 'tăng'} khoảng ${f1(Math.abs(sumDef) / 7700)} kg mỡ (1 kg ≈ 7.700 kcal), tính trên ${logged.length} ngày có ghi.</div>` : ''}
  ${tip ? `<div class="note" style="margin-top:12px">${esc(tip)}</div>` : ''}
  <div class="card">
    <h2>Macro trung bình / ngày</h2>
    <div style="margin-top:14px">${macroBars({ p: avg('p'), c: avg('c'), f: avg('f') }, g)}</div>
    <div class="small mute" style="margin-top:12px">Tính trên ${logged.length} ngày có ghi chép · ${logged.filter(r => r.p >= g.p * 0.9).length} ngày đủ đạm (≥90%)</div>
  </div>
  <div class="card"><div class="between"><h2>Cân nặng</h2><button class="pill" data-act="weight">Cập nhật</button></div><div class="chart" id="wchart"></div></div>`;
}

/* Khuyến nghị / ngày cho vi chất (theo bảng của app Wao); đạm, đường bột, béo lấy từ mục tiêu cá nhân */
const RDA = { fib: 37, sug: 52, chol: 299, salt: 5, vA: 850, vB1: 1.3, vB12: 2.4, vB2: 1.5, vB5: 5, vB6: 1.3, vB9: 400, vC: 100, vD: 15, vE: 6.5, vH: 30, vK: 150, vPP: 16,
  ca: 800, cu: 0.9, fol: 400, iod: 150, fe: 7.9, mgm: 340, mn: 2.3, p: 700, kal: 4000, se: 34, zn: 10 };
/* Đề xuất cuối ngày: dựa trên tổng ngày so với mục tiêu / khuyến nghị; gợi ý món rẻ, dễ kiếm trong kho */
const STAPLE = /ức gà|trứng|sữa chua|cá ngừ|tôm|đậu hũ|sữa tươi|ổi|bắp cải|khoai lang|cải|rau|chuối|táo|cam\b/i;
const PRI = f => { const i = ['ức gà', 'trứng', 'sữa chua', 'cá ngừ'].findIndex(k => f.name.toLowerCase().includes(k)); return i < 0 ? 9 : i; };
function suggestions(t, g) {
  const out = [], kL = g.kcal - t.kcal, pG = g.p - t.p, fib = t.m.fib || 0;
  if (kL > 150) out.push(['Calo', `Thiếu ${f0(kL)} kcal`]);
  else if (kL < -100) out.push(['Calo', `Dư ${f0(-kL)} kcal`]);
  if (pG > g.p * 0.1) out.push(['Đạm', `Thiếu ${f0(pG)} g`]);
  if (fib < RDA.fib * 0.6) out.push(['Chất xơ', `Thiếu ${f0(RDA.fib - fib)} g`]);
  if (g.f && t.f > g.f * 1.15) out.push(['Béo', `Dư ${f0(t.f - g.f)} g`]);
  if ((t.m.sug || 0) > RDA.sug) out.push(['Đường', `Dư ${f0(t.m.sug - RDA.sug)} g`]);
  if ((t.m.salt || 0) > RDA.salt) out.push(['Muối', `Dư ${f1(t.m.salt - RDA.salt)} g`]);
  if ((t.m.chol || 0) > RDA.chol) out.push(['Cholesterol', `Dư ${f0(t.m.chol - RDA.chol)} mg`]);
  return out.length ? out : [['Hôm nay', 'Đã đạt mục tiêu']];
}
function dayReport() {
  const g = T(), d = RV.d, t = totals(d), es = day(d).entries;
  const isToday = d === today(), pct = g.kcal ? Math.min(100, t.kcal / g.kcal * 100) : 0;
  const tot = (n, v, m, u) => `<div class="rrow"><span>${n}</span><span class="num">${v == null ? '–' : f1(v)}</span><span class="num mute">${m == null ? '–' : f1(m) + ' ' + u}</span></div>`;
  const sub = grp => MICRO.filter(m => m[3] === grp).map(([id, n, u]) => `<div class="rrow sub"><span>${n}</span><span class="num">${t.m[id] == null ? '–' : f1(t.m[id])}</span><span class="num mute">${RDA[id] == null ? '–' : f1(RDA[id]) + ' ' + u}</span></div>`).join('');
  const NUT = { p: ['Protein', 'p'], c: ['Carb', 'c'], f: ['Fat', 'f'] };
  const by = {};
  for (const e of es) { const k = e.foodId || e.name; (by[k] = by[k] || { name: e.name, foodId: e.foodId, v: 0 }).v += e[RV.nut]; }
  const top = Object.values(by).filter(x => x.v > 0).sort((x, y) => y.v - x.v).slice(0, 8);
  return `
  <div class="between rnav"><button class="icon" data-act="rshift" data-v="-1" aria-label="Ngày trước">‹</button><b>${dateLabel(d)}</b><button class="icon" data-act="rshift" data-v="1" aria-label="Ngày sau" ${isToday ? 'disabled' : ''}>›</button></div>
  <div class="card"><div class="between"><span class="mute">Calo đã ăn</span><span class="small mute">${es.length} món</span></div>
    <div class="rkcal num">${f0(t.kcal)}<small> / ${f0(g.kcal)} kcal</small></div>
    <div class="rbar"><i style="width:${pct}%"></i></div></div>
  <div class="card"><h2>Protein, carb, chất xơ, fat hôm nay</h2><div style="margin-top:14px">${macroBars(t, g)}</div></div>
  ${es.length ? `<div class="card"><div class="between"><h2>Đề xuất cuối ngày</h2><button class="pill" data-act="askai">Hỏi Claude</button></div><div class="sug">${suggestions(t, g).map(([k, tx]) => k === '•' ? `<div class="sg2">${esc(tx)}</div>` : `<div class="sg"><b>${k}</b><span>${esc(tx)}</span></div>`).join('')}</div></div>` : ''}
  <div class="card"><div class="between"><h2>Món đóng góp nhiều nhất</h2></div>
    <div class="seg" style="margin:12px 0">${Object.entries(NUT).map(([k, [n]]) => `<button class="pill ${RV.nut === k ? 'on' : ''}" data-act="rnut" data-v="${k}">${n}</button>`).join('')}</div>
    ${top.length ? top.map(x => `<div class="ent">${thumb({ name: x.name, img: food(x.foodId)?.img })}<div class="grow"><div class="nm">${esc(x.name)}</div></div><b class="num">${f1(x.v)} g</b></div>`).join('') : '<p class="mute small">Chưa có món nào trong ngày này.</p>'}</div>
  <div class="card"><button class="pill" style="width:100%" data-act="ropen">${RV.open ? 'Ẩn' : 'So sánh các chỉ số khác'} ${RV.open ? '▴' : '▾'}</button>
    ${RV.open ? `<div class="rtab"><div class="rrow rh"><span></span><span>Tổng</span><span>Mục tiêu / Khuyến nghị</span></div>
      ${tot('Năng lượng', t.kcal, g.kcal, 'kcal')}${tot('Carb', t.c, g.c, 'g')}${sub('carb')}${tot('Fat', t.f, g.f, 'g')}${tot('Protein', t.p, g.p, 'g')}
      ${MICRO.filter(m => !m[3]).map(([id, n, u]) => tot(n, t.m[id], RDA[id], u)).join('')}
      <div class="rrow rg"><span>Vitamin</span></div>${sub('vit')}<div class="rrow rg"><span>Khoáng chất</span></div>${sub('min')}</div>
      <p class="small mute" style="margin:10px 0 0">Dấu – là chưa có số liệu. Khuyến nghị theo bảng của app Wao.</p>` : ''}</div>`;
}
function reportView() {
  return `<div class="seg" style="margin-bottom:4px"><button class="pill ${RV.tab === 'day' ? 'on' : ''}" data-act="rtab" data-v="day">Ngày</button><button class="pill ${RV.tab === 'week' ? 'on' : ''}" data-act="rtab" data-v="week">Tuần</button></div>`
    + (RV.tab === 'day' ? dayReport() : weekReport());
}

/* ---------- Cân nặng: xu hướng ---------- */
function weightView() {
  const all = S.weights.list, tgt = S.profile.target, t0 = today();
  if (!all.length) return `<div class="card"><h2>Cân nặng</h2><div class="empty">Chưa có số cân nào.</div><button class="btn wide" data-act="weight">Cập nhật cân nặng</button></div>`;
  const from = RV.wr ? addDays(t0, -RV.wr + 1) : all[0].date, pts = all.filter(x => x.date >= from);
  const trend = pts.map((p, i) => { const win = all.filter(x => x.date <= p.date && x.date > addDays(p.date, -7)); return win.reduce((a, x) => a + x.kg, 0) / win.length; });
  const last = all[all.length - 1], first = all[0], at = d => { const c = all.filter(x => x.date <= addDays(t0, -d)); return c.length ? c[c.length - 1].kg : null; };
  const d7 = at(7) != null ? last.kg - at(7) : null, d30 = at(30) != null ? last.kg - at(30) : null;
  const spanD = Math.max(1, (parseYmd(last.date) - parseYmd(first.date)) / 864e5);
  const rate4 = (() => { const a = all.filter(x => x.date >= addDays(t0, -28)); if (a.length < 2) return null; const d = (parseYmd(a[a.length - 1].date) - parseYmd(a[0].date)) / 864e5; return d >= 7 ? (a[a.length - 1].kg - a[0].kg) / d * 7 : null; })();
  const W = 340, H = 210, L = 40, R = 8, TP = 10, B = 24;
  const vals = pts.map(p => p.kg).concat(tgt ? [tgt] : []);
  const lo = Math.floor(Math.min(...vals) - 0.5), hi = Math.ceil(Math.max(...vals) + 0.5), span = Math.max(1, (parseYmd(t0) - parseYmd(from)) / 864e5);
  const x = d => L + (parseYmd(d) - parseYmd(from)) / 864e5 / span * (W - L - R), y = v => TP + (hi - v) / (hi - lo) * (H - TP - B);
  const st = hi - lo > 8 ? 2 : 1; let g = '';
  for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#3d3125" stroke-width=".6"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="10" fill="#7c6b58">${v}</text>`;
  const line = trend.map((v, i) => (i ? 'L' : 'M') + x(pts[i].date).toFixed(1) + ' ' + y(v).toFixed(1)).join('');
  const dl = d => d.slice(8) + '/' + d.slice(5, 7);
  const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Xu hướng cân nặng" style="width:100%">${g}
    ${tgt ? `<line x1="${L}" x2="${W - R}" y1="${y(tgt)}" y2="${y(tgt)}" stroke="#9db86a" stroke-dasharray="5 4" stroke-width="1.5"/><text x="${W - R}" y="${y(tgt) - 5}" text-anchor="end" font-size="10" fill="#9db86a">mục tiêu ${f1(tgt)}</text>` : ''}
    ${pts.map(p => `<circle cx="${x(p.date)}" cy="${y(p.kg)}" r="3" fill="#a8957f" opacity=".8"/>`).join('')}
    ${pts.length > 1 ? `<path d="${line}" fill="none" stroke="#f0c46a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
    <text x="${L}" y="${H - 6}" font-size="10" fill="#7c6b58">${dl(from)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end" font-size="10" fill="#7c6b58">hôm nay</text></svg>`;
  const sg = v => v == null ? '–' : (v > 0 ? '+' : v < 0 ? '−' : '') + f1(Math.abs(v)) + ' kg';
  const col = v => v == null || Math.abs(v) < 0.05 ? '' : ((v < 0) === (tgt ? tgt < last.kg : true) ? 'var(--ok)' : 'var(--pro)');
  const left = tgt ? tgt - last.kg : null;
  const eta = left != null && rate4 && Math.sign(left) === Math.sign(rate4) && Math.abs(rate4) > 0.05 ? fmtDMY(addDays(t0, Math.ceil(Math.abs(left) / Math.abs(rate4) * 7))) : null;
  return `
  <div class="card">
    <div class="between"><span class="mute">Cân nặng hiện tại</span><button class="pill" data-act="weight">Cập nhật</button></div>
    <div class="num" style="font-size:44px;font-weight:800;margin-top:4px">${f1(last.kg)} <small class="mute" style="font-size:16px">kg</small></div>
    <div class="small mute">Ghi ngày ${fmtDMY(last.date)}${all.length > 1 ? ` · từ ${f1(first.kg)} kg ngày đầu: <b style="color:${col(last.kg - first.kg)}">${sg(last.kg - first.kg)}</b>` : ''}</div>
  </div>
  <div class="seg" style="margin-top:14px">${[[30, '30 ngày'], [90, '90 ngày'], [0, 'Tất cả']].map(([v, n]) => `<button class="pill ${RV.wr === v ? 'on' : ''}" data-act="wrange" data-v="${v}">${n}</button>`).join('')}</div>
  <div class="card">${svg}<div class="between small mute" style="margin-top:6px"><span><i class="lg" style="background:#f0c46a"></i>Xu hướng (TB 7 ngày)</span><span><i class="lg" style="background:#a8957f;border-radius:50%;width:8px;height:8px"></i>Mỗi lần cân</span></div></div>
  <div class="kv">
    <div><b class="num" style="color:${col(d7)}">${sg(d7)}</b><span>So với 7 ngày trước</span></div>
    <div><b class="num" style="color:${col(d30)}">${sg(d30)}</b><span>So với 30 ngày trước</span></div>
    <div><b class="num" style="color:${col(rate4)}">${rate4 == null ? '–' : sg(rate4)}</b><span>Tốc độ 4 tuần (mỗi tuần)</span></div>
    <div><b class="num">${left == null ? '–' : sg(left)}</b><span>${tgt ? 'Còn lại tới ' + f1(tgt) + ' kg' : 'Chưa đặt cân mục tiêu'}</span></div>
  </div>
  ${eta ? `<div class="note" style="margin-top:12px">Giữ tốc độ này, dự kiến đạt mục tiêu khoảng ${eta}.</div>` : ''}
  ${all.some(w => safeImg(w.img)) ? `<div class="card"><h2>Hành trình</h2><div class="wgal">${[...all].reverse().filter(w => safeImg(w.img)).map(w => `<button class="wg" data-wedit="${w.date}" aria-label="Xem ảnh ngày ${fmtDMY(w.date)}"><img src="${esc(w.img)}" alt=""><span class="num">${f1(w.kg)} kg</span><small>${w.date.slice(8)}/${w.date.slice(5, 7)}</small></button>`).join('')}</div></div>` : ''}
  <div class="card"><h2>Lịch sử</h2><div style="margin-top:8px">${[...all].reverse().slice(0, 30).map((w, i, a) => { const prev = a[i + 1]; const df = prev ? w.kg - prev.kg : null; return `<div class="item" data-wedit="${w.date}" role="button" tabindex="0">${safeImg(w.img) ? `<img class="wthumb" src="${esc(w.img)}" alt="Ảnh ngày ${fmtDMY(w.date)}">` : ''}<div class="grow num" style="white-space:nowrap">${fmtDMY(w.date)}</div><b class="num" style="flex:none">${f1(w.kg)} kg</b><span class="small num" style="width:64px;text-align:right;color:${col(df)}">${df == null ? '' : sg(df)}</span><button class="icon" data-rmw="${w.date}" aria-label="Xóa">${ICON.close}</button></div>`; }).join('')}</div></div>`;
}

/* ---------- 9. Tài khoản, hồ sơ ---------- */
function accountView() {
  const p = S.profile, c = calc(p), g = T();
  return `
  <div class="card" style="text-align:center">
    <div class="avatar" style="margin:0 auto">${USER.avatar ? `<img src="${esc(USER.avatar)}" alt="" referrerpolicy="no-referrer">` : esc((USER.name || '?').charAt(0).toUpperCase())}</div>
    <h2 style="margin-top:10px">${esc(USER.name)}</h2>
    <div class="small mute">${MODE === 'demo' ? 'Dữ liệu chỉ lưu trên trình duyệt này' : esc(USER.email) + ' · dữ liệu lưu trên cloud'}</div>
    <div class="body3"><div><b class="num">${p.age}</b><span>tuổi</span></div><div><b class="num">${f0(p.h)}</b><span>cm</span></div><div><b class="num">${f1(curW())}</b><span>kg</span></div></div>
  </div>
  <div class="card">
    <div class="between"><h2>Hồ sơ của anh</h2><button class="pill" data-act="profile">Chỉnh sửa</button></div>
    <div class="rows">
      <div><span class="mute">Mục tiêu</span><b>${p.gt ? GT[p.gt][0] : GOALS[p.goal]}${p.target ? ` · ${f1(curW())} → ${f1(p.target)} kg` : ''}</b></div>
      ${p.gt && p.gt !== 'keep' ? `<div><span class="mute">Mục tiêu hằng tuần</span><b>${p.gt === 'gain' ? 'Tăng' : 'Giảm'} ${f1(p.wk)} kg/tuần</b></div>` : ''}
      <div><span class="mute">Cường độ vận động</span><b>${esc(ACT_LV.find(a => a[0] === p.act)?.[1] || '')}</b></div>
      <div><span class="mute">Calo mục tiêu${p.custom ? ' (tự đặt)' : ''}</span><b class="num">${f0(g.kcal)} kcal</b></div>
      ${p.gt && p.gt !== 'keep' && p.target && p.wk ? `<div><span class="mute">Dự kiến hoàn thành</span><b>${fmtDMY(addDays(p.goalDate || today(), Math.ceil(Math.abs(p.target - p.w) / p.wk * 7)))}</b></div>` : ''}
    </div>
    <div class="kv">
      <div><b class="num">${f0(g.p)} g</b><span>Đạm</span></div>
      <div><b class="num">${f0(g.c)} g</b><span>Đường bột</span></div>
      <div><b class="num">${f0(g.f)} g</b><span>Chất béo</span></div>
      <div><b class="num">${f0(c.tdee)}</b><span>TDEE (BMR ${f0(c.bmr)})</span></div>
    </div>
    <button class="btn ghost wide" data-act="goalnew" style="margin-top:14px">⟳ Đặt mục tiêu mới</button>
  </div>
  <div class="card list">
    <button data-act="library"><span>Thư viện thực phẩm <span class="mute small">(${S.foods.items.length})</span></span>${ICON.next.replace('<svg', '<svg width="18" height="18"')}</button>
    <button data-act="weight"><span>Cân nặng</span>${ICON.next.replace('<svg', '<svg width="18" height="18"')}</button>
    <button data-act="logout" style="color:var(--pro)"><span>${MODE === 'demo' ? 'Thoát chế độ dùng thử' : 'Đăng xuất'}</span></button>
  </div>
  <p class="small mute" style="text-align:center;margin:18px 0">Mục tiêu calo tính theo công thức Mifflin-St Jeor, chỉ để tham khảo.</p>`;
}
/* ---------- Thiết lập mục tiêu (theo luồng Wao) ---------- */
const GT = { lose: ['Giảm cân', 'Ưu tiên giảm mỡ', 'cut'], gain: ['Tăng cân', 'Ăn dư một chút để lên cơ', 'bulk'], keep: ['Duy trì cân nặng', 'Giữ cân, đổi mỡ lấy cơ', 'recomp'] };
const ACT_LV = [
  [1.2, 'Ít vận động', 'Ngồi nhiều, đi bộ dưới 2.500 bước mỗi ngày.'],
  [1.375, 'Vận động nhẹ', 'Đi bộ khoảng 2.500–6.500 bước mỗi ngày, hoặc tập 1–2 buổi mỗi tuần.'],
  [1.55, 'Tập đều đặn', 'Tập 3–5 buổi mỗi tuần, mỗi buổi từ 45 phút; hoặc đi bộ 6.500–10.000 bước, hoặc đi lại nhiều trong công việc.'],
  [1.725, 'Rất năng động', 'Tập 6–7 buổi mỗi tuần, hoặc đi bộ trên 10.000 bước, hoặc làm việc tay chân nặng.'],
  [1.9, 'Cường độ rất cao', 'Tập hai buổi mỗi ngày, vận động viên hoặc lao động rất nặng.']
];
const bmiOf = (w, h) => w / ((h / 100) ** 2);
function bmiInfo(w, h) { // ngưỡng Châu Á – Thái Bình Dương (WHO)
  const b = bmiOf(w, h);
  if (b < 18.5) return { b, t: 'Thiếu cân', c: '#e3b448', d: 'Cân nặng đang thấp. Nên ăn đủ chất và tăng cơ dần.' };
  if (b < 23) return { b, t: 'Bình thường', c: '#9db86a', d: 'Cân nặng ở mức phù hợp với chiều cao.' };
  if (b < 25) return { b, t: 'Thừa cân', c: '#e3b448', d: 'Cân nặng hơi cao so với chiều cao.' };
  if (b < 30) return { b, t: 'Béo phì độ I', c: '#e0694b', d: 'Cân nặng cao hơn ngưỡng khuyến nghị, nên giảm từ từ.' };
  return { b, t: 'Béo phì độ II', c: '#e0694b', d: 'Cân nặng cao nhiều, nên giảm từ từ và hỏi ý kiến bác sĩ.' };
}
const fmtDMY = s => s.slice(8) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4);
const wkRange = (gt, w) => gt === 'gain' ? [0.1, 0.5] : [0.1, Math.min(1, Math.round(w * 0.01 / 0.05) * 0.05)];
function wkLabel(gt, wk, w) {
  const pc = wk / w * 100;
  if (gt === 'gain') return pc < 0.15 ? ['Chậm', 'var(--mute)'] : pc <= 0.5 ? ['Khuyến nghị', '#6aa6f0'] : ['Nhanh', 'var(--pro)'];
  return pc < 0.4 ? ['Chậm', 'var(--mute)'] : pc <= 0.85 ? ['Khuyến nghị', '#6aa6f0'] : ['Nhanh', 'var(--pro)'];
}
function goalWizard() {
  const p = S.profile, cw = curW();
  const W = { step: 0, gt: p.gt || (p.goal === 'bulk' ? 'gain' : p.goal === 'cut' ? 'lose' : 'keep'), w: cw, tw: p.target || Math.max(30, Math.round((cw - 5) * 2) / 2), act: p.act, wk: p.wk || 0.5 };
  const el = sheet('', { full: true, lock: true });
  const pc = () => ({ sex: p.sex, age: p.age, h: p.h, w: W.w, act: W.act, gt: W.gt, wk: W.wk });
  const order = () => W.gt === 'keep' ? [0, 1, 2, 4, 6] : [0, 1, 2, 3, 4, 5, 6];
  const nav = (d) => { const o = order(), i = o.indexOf(W.step) + d; if (i >= 0 && i < o.length) { W.step = o[i]; draw(); el.scrollTop = 0; } };
  const top = () => { const o = order(), i = o.indexOf(W.step); return `<div class="wz-top"><button class="icon" data-w="back" aria-label="Quay lại">‹</button><div class="wz-bar"><i style="width:${Math.round(i / (o.length - 1) * 100)}%"></i></div></div>`; };
  const foot = (label, dis) => `<div class="wz-foot"><button class="btn wide" data-w="next" ${dis ? 'disabled' : ''}>${label || 'Tiếp tục'}</button></div>`;
  const ruler = (val, extra) => `<div class="wz-num"><button class="icon" data-w="m" aria-label="Giảm 0,1 kg">−</button><div><input id="wv" inputmode="decimal" value="${iv(val)}" aria-label="Cân nặng (kg)"><span>kg</span></div><button class="icon" data-w="p" aria-label="Tăng 0,1 kg">+</button></div>
    <input type="range" id="wr" min="30" max="200" step="0.1" value="${val}" aria-label="Chọn cân nặng">${extra || ''}`;
  const bmiCard = w => { const b = bmiInfo(w, p.h); return `<div class="wz-card" id="wbmi"><div class="between"><b>BMI của bạn: <span class="num" style="color:${b.c}">${f1(b.b)}</span></b><span class="wz-tag" style="background:${b.c}">${b.t}</span></div><p class="small mute" style="margin:8px 0 0">${b.d}</p></div>`; };
  function result() {
    const c = calc(pc()), g = GT[W.gt][0];
    const diff = Math.abs(W.tw - W.w), weeks = W.gt === 'keep' ? 0 : diff / W.wk, end = addDays(today(), Math.ceil(weeks * 7));
    const pp = Math.round(c.p * 4 / c.kcal * 100), ff = Math.round(c.f * 9 / c.kcal * 100), cc = 100 - pp - ff;
    const R = 52, C = 2 * Math.PI * R, seg = (frac, off, col) => `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${col}" stroke-width="12" stroke-dasharray="${C * frac} ${C}" stroke-dashoffset="${-C * off}" transform="rotate(-90 60 60)"/>`;
    const path = W.gt === 'lose' ? 'M10 20 C 90 20, 130 90, 190 92 L 330 94' : W.gt === 'gain' ? 'M10 92 C 90 92, 130 22, 190 20 L 330 18' : 'M10 56 L 330 56';
    const gx = W.gt === 'keep' ? 10 : 190, gy = W.gt === 'lose' ? 92 : W.gt === 'gain' ? 20 : 56;
    return `${top()}
    <svg viewBox="0 0 340 120" class="wz-chart" role="img" aria-label="Biểu đồ hành trình cân nặng"><defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a441" stop-opacity=".5"/><stop offset="1" stop-color="#d9a441" stop-opacity="0"/></linearGradient></defs>
      <path d="${path} L 330 112 L 10 112 Z" fill="url(#wg)"/><path d="${path}" fill="none" stroke="#f0c46a" stroke-width="3"/><circle cx="${gx}" cy="${gy}" r="6" fill="#17120d" stroke="#f0c46a" stroke-width="3"/>
      <text x="10" y="128" font-size="10" fill="#a8957f">BÂY GIỜ</text><text x="${Math.min(gx + 6, 250)}" y="${gy - 12}" font-size="11" fill="#f0c46a" font-weight="700">${W.gt === 'keep' ? 'Duy trì' : 'Mục tiêu'}</text></svg>
    <h2 style="text-align:center;margin:22px 0 4px">${esc(USER.name.split(' ').slice(-2).join(' '))}, kế hoạch của anh đã xong!</h2>
    <h3 style="margin-top:20px">Calo nên ăn mỗi ngày</h3>
    <p class="small mute" style="margin:4px 0 10px">${W.gt === 'lose' ? 'Muốn giảm cân' : W.gt === 'gain' ? 'Muốn tăng cân' : 'Muốn giữ cân'}, lượng calo phù hợp với anh là</p>
    <div class="wz-big"><div><b class="num">${f0(c.kcal)}</b><span>kcal/ngày</span></div><div><b class="num">${f0(c.kcal * 7)}</b><span>kcal/tuần</span></div></div>
    <div class="wz-card" style="margin-top:14px;text-align:center"><span class="small mute">Năng lượng tiêu hao mỗi ngày (TDEE)</span><b class="num" style="display:block;font-size:24px">${f0(c.tdee)} kcal</b></div>
    ${W.gt === 'keep' ? '' : `<div class="wz-op">${c.def >= 0 ? '−' : '+'}</div><div class="wz-card" style="text-align:center"><span class="small mute">${c.def >= 0 ? 'Giảm bớt từ bữa ăn' : 'Ăn dư thêm'}</span><b class="num" style="display:block;font-size:24px">${f0(Math.abs(c.def))} kcal</b></div>
    <p class="mute small" style="margin:16px 0 6px">Nếu giữ đúng kế hoạch, anh sẽ đạt</p><div class="wz-card" style="text-align:center"><b style="font-size:18px">${f1(W.tw)} kg vào ${fmtDMY(end)}</b></div>`}
    <h3 style="margin-top:22px">Chia đạm, bột, béo</h3>
    <p class="small mute" style="margin:4px 0 10px">Đạm 1,8 g/kg để giữ và xây cơ, béo tối thiểu 25% calo (và ≥ 0,6 g/kg), phần còn lại là đường bột.</p>
    <div class="wz-card wz-mac"><svg viewBox="0 0 120 120" aria-hidden="true">${seg(pp / 100, 0, '#e0694b')}${seg(cc / 100, pp / 100, '#e3b448')}${seg(ff / 100, (pp + cc) / 100, '#7fb0c8')}<text x="60" y="66" text-anchor="middle" font-size="20" font-weight="700" fill="#f4eadc">${f0(c.kcal)}</text></svg>
      <div><div class="between"><span><i class="dot" style="background:#e0694b"></i>Chất đạm</span><b class="num">${pp}% (${c.p} g)</b></div><div class="between"><span><i class="dot" style="background:#e3b448"></i>Đường bột</span><b class="num">${cc}% (${c.c} g)</b></div><div class="between"><span><i class="dot" style="background:#7fb0c8"></i>Chất béo</span><b class="num">${ff}% (${c.f} g)</b></div></div></div>
    ${c.kcal * 1 === Math.round(c.bmr / 10) * 10 && c.def < (W.wk * 7700 / 7) - 5 && W.gt === 'lose' ? '<div class="note" style="margin-top:12px">Mức giảm này làm calo chạm ngưỡng BMR nên app giữ calo không thấp hơn BMR. Tốc độ thực tế sẽ chậm hơn một chút.</div>' : ''}
    ${foot('Lưu kế hoạch')}`;
  }
  function draw() {
    let h = '';
    if (W.step === 0) h = `<div class="wz-top"><span></span><button class="icon" data-act="close" aria-label="Đóng">${ICON.close}</button></div>
      <div class="wz-hero">🎯</div><h2 style="text-align:center;margin:24px 0 8px">Đặt mục tiêu mới</h2><p class="mute" style="text-align:center;margin:0 0 26px">Tính lại kế hoạch ăn uống từ cân nặng hiện tại của anh.</p>
      <h3>Khi đặt lại mục tiêu, app sẽ:</h3>
      <div class="wz-li"><b>1</b><span>Tính lại BMR, TDEE và calo mỗi ngày.</span></div><div class="wz-li"><b>2</b><span>Tính lại ngày dự kiến đạt mục tiêu.</span></div>
      <div class="wz-foot two"><button class="btn ghost" data-act="close">Để sau</button><button class="btn" data-w="next">Bắt đầu</button></div>`;
    else if (W.step === 1) h = `${top()}<div class="wz-q">Anh muốn làm gì với cân nặng?</div><div class="wz-opts">${Object.entries(GT).map(([k, [n, d]]) => `<button class="wz-opt ${W.gt === k ? 'on' : ''}" data-gt="${k}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>${foot()}`;
    else if (W.step === 2) h = `${top()}<div class="wz-q">Cân nặng hôm nay</div>${ruler(W.w, bmiCard(W.w))}${foot('Tiếp tục', !(W.w >= 30 && W.w <= 200))}`;
    else if (W.step === 3) { const ok = W.gt === 'lose' ? W.tw < W.w : W.tw > W.w; h = `${top()}<div class="wz-q">Cân nặng anh muốn đạt</div><div class="wz-from">Hiện tại ${f1(W.w)} kg</div>${ruler(W.tw, bmiCard(W.tw))}<p class="small" id="whint" style="color:var(--pro);text-align:center;margin:8px 0 0" ${ok ? 'hidden' : ''}>${W.gt === 'lose' ? 'Cân mong muốn phải thấp hơn cân hiện tại.' : 'Cân mong muốn phải cao hơn cân hiện tại.'}</p>${foot('Tiếp tục', !ok)}`; }
    else if (W.step === 4) h = `${top()}<div class="wz-q">Một tuần của anh vận động ở mức nào?</div><div class="wz-opts">${ACT_LV.map(([v, n, d]) => `<button class="wz-opt ${W.act === v ? 'on' : ''}" data-av="${v}"><b>${n}</b>${W.act === v ? `<span>${d}</span>` : ''}</button>`).join('')}<p class="small mute" style="margin:6px 2px 0">Chỉ cần khớp một mô tả là chọn được.</p></div>${foot()}`;
    else if (W.step === 5) { const [lo, hi] = wkRange(W.gt, W.w); W.wk = Math.min(hi, Math.max(lo, W.wk)); const c = calc(pc()), [lb, lc] = wkLabel(W.gt, W.wk, W.w);
      h = `${top()}<div class="wz-q">Tốc độ mỗi tuần</div><div class="wz-from">Số kg ${W.gt === 'lose' ? 'giảm' : 'tăng'}</div><div class="wz-num one"><div><b id="wkv" class="num">${f1(Math.round(W.wk * 100) / 100).replace(/^(\d+),(\d)$/, '$1,$2')}</b><span>kg</span></div></div><div class="wz-lab" id="wkl" style="color:${lc}">${lb}</div>
      <p class="wz-kc" id="wkc">Calo mỗi ngày khoảng ${f0(c.kcal)} kcal</p><input type="range" id="wkr" min="${lo}" max="${hi}" step="0.05" value="${W.wk}" aria-label="Số kg mỗi tuần"><div class="between small mute"><span>Chậm</span><span>Nhanh</span></div>${foot()}`; }
    else h = result();
    el.innerHTML = h; bind();
  }
  function bind() {
    el.querySelectorAll('[data-gt]').forEach(b => b.addEventListener('click', () => { W.gt = b.dataset.gt; if (W.gt === 'gain' && W.tw <= W.w) W.tw = Math.round((W.w + 5) * 2) / 2; if (W.gt === 'lose' && W.tw >= W.w) W.tw = Math.round((W.w - 5) * 2) / 2; W.wk = W.gt === 'gain' ? 0.25 : 0.5; draw(); }));
    el.querySelectorAll('[data-av]').forEach(b => b.addEventListener('click', () => { W.act = +b.dataset.av; draw(); }));
    el.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.w;
      if (k === 'back') nav(-1);
      else if (k === 'next') { if (W.step === 6) finish(); else nav(1); }
      else if (k === 'm' || k === 'p') setW(Math.round((cur() + (k === 'p' ? 0.1 : -0.1)) * 10) / 10, true);
    }));
    const wr = el.querySelector('#wr'), wv = el.querySelector('#wv');
    if (wr) { wr.addEventListener('input', () => setW(+wr.value, true)); wv.addEventListener('input', () => { const v = num(wv.value); if (v >= 30 && v <= 200) setW(v, false); else if (W.step === 2) el.querySelector('[data-w=next]').disabled = true; }); }
    const kr = el.querySelector('#wkr');
    if (kr) kr.addEventListener('input', () => { W.wk = Math.round(+kr.value * 100) / 100; const c = calc(pc()), [lb, lc] = wkLabel(W.gt, W.wk, W.w); el.querySelector('#wkv').textContent = iv(W.wk * 1).replace(/^(\d+)$/, '$1'); el.querySelector('#wkl').textContent = lb; el.querySelector('#wkl').style.color = lc; el.querySelector('#wkc').textContent = 'Calo mỗi ngày khoảng ' + f0(c.kcal) + ' kcal'; });
  }
  const cur = () => W.step === 2 ? W.w : W.tw;
  function setW(v, upd) {
    v = Math.min(200, Math.max(30, v)); if (W.step === 2) W.w = v; else W.tw = v;
    const wr = el.querySelector('#wr'), wv = el.querySelector('#wv'); if (upd) { wr.value = v; wv.value = iv(v); }
    const bm = el.querySelector('#wbmi'); if (bm) bm.outerHTML = bmiCard(v);
    const nx = el.querySelector('[data-w=next]'), hint = el.querySelector('#whint');
    if (W.step === 3) { const ok = W.gt === 'lose' ? W.tw < W.w : W.tw > W.w; nx.disabled = !ok; hint.hidden = ok; } else nx.disabled = false;
  }
  function finish() {
    const c = calc(pc());
    S.profile = { ...p, w: W.w, act: W.act, gt: W.gt, goal: GT[W.gt][2], wk: W.gt === 'keep' ? 0 : W.wk, target: W.gt === 'keep' ? null : W.tw, custom: null, goalDate: today() };
    save('profile');
    if (Math.abs(cw - W.w) > 0.001) { S.weights.list = [...S.weights.list.filter(w => w.date !== today()), { date: today(), kg: W.w }].sort((a, b) => a.date.localeCompare(b.date)); save('weights'); }
    closeSheet(); render(); toast('Đã cập nhật mục tiêu: ' + f0(c.kcal) + ' kcal/ngày');
  }
  draw();
}
function profileForm(first) {
  const p = S.profile || { sex: 'nam', age: '', h: '', w: '', act: 1.55, goal: 'recomp', target: '', custom: null };
  const el = sheet(`${hd(first ? 'Thiết lập hồ sơ' : 'Hồ sơ và mục tiêu', first)}
    ${first ? '<p class="mute small" style="margin-top:0">App dùng các thông số này để tính calo và macro mỗi ngày cho riêng anh/chị. Sửa lại bất cứ lúc nào.</p>' : ''}
    <div class="f"><label>Giới tính</label><div class="seg">${[['nam', 'Nam'], ['nu', 'Nữ']].map(([k, n]) => `<button class="pill ${p.sex === k ? 'on' : ''}" data-sex="${k}">${n}</button>`).join('')}</div></div>
    <div class="grid2"><div class="f"><label for="pa">Tuổi</label><input id="pa" inputmode="numeric" value="${p.age}"></div><div class="f"><label for="ph">Chiều cao (cm)</label><input id="ph" inputmode="decimal" value="${p.h}"></div></div>
    <div class="grid2"><div class="f"><label for="pw">Cân nặng hiện tại (kg)</label><input id="pw" inputmode="decimal" value="${S.profile ? iv(curW()) : ''}"></div><div class="f"><label for="pt">Cân nặng mục tiêu (kg)</label><input id="pt" inputmode="decimal" value="${p.target ? iv(p.target) : ''}" placeholder="Không bắt buộc"></div></div>
    <div class="f"><label for="pact">Mức vận động</label><select id="pact">${ACTS.map(([v, n]) => `<option value="${v}" ${v === p.act ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="f"><label>Mục tiêu</label><div class="seg">${Object.entries(GOALS).map(([k, n]) => `<button class="pill ${p.goal === k ? 'on' : ''}" data-goal="${k}">${n}</button>`).join('')}</div></div>
    <div class="preview" id="tpv"></div>
    <div class="f"><label><input type="checkbox" id="cus" ${p.custom ? 'checked' : ''} style="width:auto;min-height:0;margin-right:8px">Tự đặt mục tiêu calo và macro</label></div>
    <div class="grid4" id="cusbox" ${p.custom ? '' : 'hidden'}>${[['ck', 'Calo'], ['cp', 'Đạm'], ['cc', 'Bột'], ['cf', 'Béo']].map(([id, n]) => `<div class="f" style="margin:0"><label for="${id}">${n}</label><input id="${id}" inputmode="decimal"></div>`).join('')}</div>
    <div class="grid2"><div class="f"><label for="pwt">Nước mỗi ngày (ml)</label><input id="pwt" inputmode="numeric" value="${p.water || ''}" placeholder="Tự tính"></div><div class="f"><label for="pst">Bước chân mỗi ngày</label><input id="pst" inputmode="numeric" value="${p.steps || ''}" placeholder="8.000"></div></div>
    <button class="btn wide" id="ok" style="margin-top:18px">${first ? 'Bắt đầu' : 'Lưu'}</button>`, { lock: first });
  let sex = p.sex, goal = p.goal;
  const keepGt = () => (p.gt && goal === p.goal) ? { gt: p.gt, wk: p.wk, goalDate: p.goalDate } : { gt: undefined, wk: undefined, goalDate: undefined };
  const v = () => ({ sex, goal, ...keepGt(), age: num(el.querySelector('#pa').value), h: num(el.querySelector('#ph').value), w: num(el.querySelector('#pw').value), act: num(el.querySelector('#pact').value) });
  const cus = el.querySelector('#cus'), cb = el.querySelector('#cusbox');
  const prev = () => {
    const x = v(); const ok = x.age > 0 && x.h > 0 && x.w > 0;
    const c = ok ? calc(x) : null;
    el.querySelector('#tpv').innerHTML = c ? `<div><b class="num">${f0(c.kcal)}</b><span>kcal</span></div><div><b class="num">${c.p}</b><span>Đạm (g)</span></div><div><b class="num">${c.c}</b><span>Bột (g)</span></div><div><b class="num">${c.f}</b><span>Béo (g)</span></div><div style="grid-column:1/-1" class="small mute">BMR ${f0(c.bmr)} · TDEE ${f0(c.tdee)} kcal${c.def > 0 ? ` · thâm hụt ${f0(c.def)} kcal ≈ ${f1(c.wk)} kg/tuần (${f1(c.wk / el.querySelector('#pw').value * 100 || 0)}% cân nặng)` : c.def < 0 ? ` · dư ${f0(-c.def)} kcal/ngày` : ''}</div>` : '<div style="grid-column:1/-1" class="small mute">Nhập tuổi, chiều cao, cân nặng để xem mục tiêu gợi ý</div>';
    return c;
  };
  const fillCus = () => { const c = p.custom || prev(); if (!c) return; el.querySelector('#ck').value = c.kcal; el.querySelector('#cp').value = c.p; el.querySelector('#cc').value = c.c; el.querySelector('#cf').value = c.f; };
  el.querySelectorAll('[data-sex]').forEach(b => b.addEventListener('click', () => { sex = b.dataset.sex; el.querySelectorAll('[data-sex]').forEach(x => x.classList.toggle('on', x === b)); prev(); }));
  el.querySelectorAll('[data-goal]').forEach(b => b.addEventListener('click', () => { goal = b.dataset.goal; el.querySelectorAll('[data-goal]').forEach(x => x.classList.toggle('on', x === b)); prev(); }));
  el.querySelectorAll('#pa,#ph,#pw,#pact').forEach(i => i.addEventListener('input', prev));
  cus.addEventListener('change', () => { cb.hidden = !cus.checked; if (cus.checked) fillCus(); });
  if (p.custom) fillCus();
  prev();
  el.querySelector('#ok').addEventListener('click', () => {
    const x = v();
    if (!(x.age >= 10 && x.age <= 100)) { toast('Tuổi chưa hợp lý'); return; }
    if (!(x.h >= 100 && x.h <= 250)) { toast('Chiều cao tính bằng cm, ví dụ 171'); return; }
    if (!(x.w >= 25 && x.w <= 300)) { toast('Cân nặng chưa hợp lý'); return; }
    const custom = cus.checked ? { kcal: num(el.querySelector('#ck').value), p: num(el.querySelector('#cp').value), c: num(el.querySelector('#cc').value), f: num(el.querySelector('#cf').value) } : null;
    if (custom && custom.kcal <= 0) { toast('Nhập mục tiêu calo'); return; }
    const oldW = S.profile ? curW() : null;
    S.profile = { ...x, target: num(el.querySelector('#pt').value) || null, custom, water: num(el.querySelector('#pwt').value) || 0, steps: num(el.querySelector('#pst').value) || 0 };
    save('profile');
    if (oldW === null || Math.abs(oldW - x.w) > 0.001) { S.weights.list = [...S.weights.list.filter(w => w.date !== today()), { date: today(), kg: x.w }].sort((a, b) => a.date.localeCompare(b.date)); save('weights'); }
    closeSheet(); render(); toast(first ? 'Đã thiết lập xong' : 'Đã lưu hồ sơ');
  });
}
function librarySheet() {
  const items = [...S.foods.items].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  const el = sheet(`${hd('Thư viện thực phẩm')}
    <div class="two"><button class="btn ghost" data-act="newfood">+ Thực phẩm</button><button class="btn ghost" data-act="recipe">+ Công thức</button></div>
    <div class="note">Số liệu của các thực phẩm có sẵn chỉ để tham khảo (trên 100 g hoặc 100 ml). Bấm vào để sửa theo nhãn sản phẩm anh/chị dùng.</div>
    <div style="margin-top:8px">${items.map(f => `<div class="item" data-lib="${f.id}" role="button" tabindex="0"><div class="thumb ${f.type === 'recipe' ? 'rc' : ''}">${esc(f.name.charAt(0).toUpperCase())}</div><div class="grow"><div class="nm">${esc(f.name)}</div><div class="small mute">${f.type === 'recipe' ? 'Công thức · 1 khẩu phần ' + f0(f.sv.g) + ' g' : '100 ' + esc(f.unit)}</div>${mline(f.type === 'recipe' ? per(f, f.sv.g) : f)}</div></div>`).join('')}</div>`);
  el.querySelectorAll('[data-lib]').forEach(b => b.addEventListener('click', () => { const f = food(b.dataset.lib); f.type === 'recipe' ? recipeForm(f) : foodForm(f); }));
}
async function logout() {
  closeSheet();
  if (MODE === 'demo') { lsSet(MODE_KEY, null); } else if (SB) { await SB.auth.signOut(); }
  USER = null; MODE = null; S.profile = S.foods = S.weights = null; S.days = {}; VIEW = 'home'; SEL = today();
  showAuth();
}

/* ---------- 10. Sự kiện ---------- */
$('#g-login').addEventListener('click', async () => {
  if (!SB) return;
  $('#g-login').disabled = true; $('#auth-msg').textContent = 'Đang chuyển sang Google…';
  const { error } = await SB.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } });
  if (error) { $('#g-login').disabled = false; $('#auth-msg').textContent = 'Không đăng nhập được: ' + error.message; }
});
$('#demo-login').addEventListener('click', () => { lsSet(MODE_KEY, 'demo'); MODE = 'demo'; USER = { id: 'demo', name: 'Người dùng thử', email: '' }; boot(); });

document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]');
  if (go) { closeSheet(); VIEW = go.dataset.go; LOGSCROLL = true; scrollTo(0, 0); render(); return; }
  const a = e.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act;
  if (act === 'close') closeSheet();
  else if (act === 'add') addSheet(a.dataset.h);
  else if (act === 'menu') menuSheet();
  else if (act === 'qadd') addSheet();
  else if (act === 'qrecipe') recipeForm();
  else if (act === 'qfood') foodForm();
  else if (act === 'qex') exSheet();
  else if (act === 'qweight') weightSheet();
  else if (act === 'qwater') numSheet('Uống nước', 'Lượng nước (ml)', 250, '<div class="note">Nhập số ml vừa uống, sẽ cộng vào hôm nay.</div>', v => { if (!(v > 0)) return false; const d = dayW(SEL); d.water += Math.round(v); save('d-' + SEL); });
  else if (act === 'qsteps') numSheet('Bước chân', 'Số bước', day(SEL).steps, '<div class="note">Xem số bước trong app Sức khỏe hoặc đồng hồ rồi nhập vào đây.</div>', v => { dayW(SEL).steps = Math.round(v); save('d-' + SEL); });
  else if (act === 'newfood') foodForm();
  else if (act === 'recipe') recipeForm();
  else if (act === 'sel') { SEL = a.dataset.d; render(); }
  else if (act === 'shift') { SEL = addDays(SEL, +a.dataset.v); LOGSCROLL = true; render(); }
  else if (act === 'grp') { ADD.g = a.dataset.g; foodList(); }
  else if (act === 'tab') { ADD.tab = a.dataset.k; document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === a)); foodList(); }
  else if (act === 'pick') detailSheet(food(a.dataset.id));
  else if (act === 'quick') { const f = food(a.dataset.id); addEntry(f, f.sv ? f.sv.g : 100, f.sv ? '1 ' + f.sv.n : '', ADD.h); closeSheet(); render(); toast('Đã thêm ' + f.name); }
  else if (act === 'editentry') { const en = day(SEL).entries.find(x => x.id === a.dataset.id); if (!en) return; const k = 100 / (en.g || 1); const f = food(en.foodId) || { id: en.foodId, name: en.name, unit: en.unit || 'g', type: 'food', sv: null, kcal: en.kcal * k, p: en.p * k, c: en.c * k, f: en.f * k, m: Object.fromEntries(Object.entries(en.m || {}).map(([x, y]) => [x, y * k])) }; detailSheet(f, en); }
  else if (act === 'water') { const d = dayW(SEL); d.water = Math.max(0, d.water + +a.dataset.v); save('d-' + SEL); render(); }
  else if (act === 'steps') numSheet('Bước chân', 'Số bước hôm nay', day(SEL).steps, '<div class="note">Xem số bước trong app Sức khỏe hoặc đồng hồ rồi nhập vào đây.</div>', v => { dayW(SEL).steps = Math.round(v); save('d-' + SEL); });
  else if (act === 'ex') exSheet();
  else if (act === 'weight') weightSheet();
  else if (act === 'rtab') { RV.tab = a.dataset.v; render(); }
  else if (act === 'rshift') { const n = addDays(RV.d, +a.dataset.v); if (n <= today()) { RV.d = n; render(); } }
  else if (act === 'rnut') { RV.nut = a.dataset.v; render(); }
  else if (act === 'ropen') { RV.open = !RV.open; render(); }
  else if (act === 'askai') {
    const g = T(), t = totals(RV.d), es = day(RV.d).entries;
    const mc = (id, n, u) => t.m[id] == null ? null : `${n} ${f1(t.m[id])}/${f1(RDA[id])} ${u}`;
    const txt = [
      `Tổng kết ngày ${dateLabel(RV.d)} (cân nặng ${f1(curW())} kg, mục tiêu đạm 1,8 g/kg).`,
      `Calo ${f0(t.kcal)}/${f0(g.kcal)} kcal; đạm ${f0(t.p)}/${f0(g.p)} g; bột ${f0(t.c)}/${f0(g.c)} g; béo ${f0(t.f)}/${f0(g.f)} g.`,
      [mc('fib', 'Chất xơ', 'g'), mc('sug', 'Đường', 'g'), mc('salt', 'Muối', 'g'), mc('chol', 'Cholesterol', 'mg'), mc('vC', 'Vitamin C', 'mg'), mc('ca', 'Canxi', 'mg'), mc('fe', 'Sắt', 'mg'), mc('kal', 'Kali', 'mg')].filter(Boolean).join('; ') + '.',
      'Đã ăn: ' + es.map(e => `${hourOf(e)}h ${e.name}`).join('; ') + '.',
      'Đề xuất ngắn gọn: còn thiếu chất gì, bữa tiếp theo nên bổ sung gì (ưu tiên tiện lợi, dân văn phòng).'
    ].join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Đã copy, dán vào chat Claude'), () => { prompt('Copy đoạn này:', txt); });
  }
  else if (act === 'wshift') { RV.wk = Math.min(0, RV.wk + +a.dataset.v); render(); }
  else if (act === 'wrange') { RV.wr = +a.dataset.v; render(); }
  else if (act === 'wmode') { RV.wm = a.dataset.v; render(); }
  else if (act === 'profile') profileForm(false);
  else if (act === 'goalnew') goalWizard();
  else if (act === 'library') librarySheet();
  else if (act === 'logout') logout();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.querySelector('.sheet [data-act=close]')) closeSheet();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]')) { e.preventDefault(); e.target.click(); }
});

/* vuốt ngang dải tuần ở trang chủ để chuyển tuần */
let TS = null;
document.addEventListener('touchstart', e => { const w = e.target.closest('.week'); TS = w && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
document.addEventListener('touchend', e => {
  if (!TS || VIEW !== 'home') return; const t = e.changedTouches[0], dx = t.clientX - TS.x, dy = t.clientY - TS.y; TS = null;
  if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
  const n = addDays(SEL, dx < 0 ? 7 : -7), mon = addDays(n, -((parseYmd(n).getDay() + 6) % 7));
  if (mon > today()) return; // không đi quá tuần hiện tại
  SEL = n > today() ? today() : n; WS_DIR = dx < 0 ? 'l' : 'r'; render();
}, { passive: true });

start();
}
