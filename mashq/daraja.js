/* Daraja: the level test of SUPER AYIQ (owner, 2026-12-25: the teacher tests every student in his cabinet to see where the
   child stands in blogging, math and IQ, and the parents have the same test in their bot). One file for three places:
   the teacher's page (../sik-lite/ustoz/), the parents' app (../sik-lite/) and a child's phone in class (../daraja/).
     Daraja.ready()                 loads the tasks (iq.js, bosqich.js, hisob.js) → a promise
     Daraja.test(part, age, R)      'math' | 'iq': { of, next() → task | null, answer(j | -1), result() }
     Daraja.play(o)                 a full-screen layer → { el, stop() }; o = { name, age, parts, place, save(part, result) → promise, onClose, haptic }
     Daraja.teacher(o)              the teacher's layer: the group, the QR code, the blogging marks; o = { api(action, body) → promise, onClose, haptic, back }
     Daraja.parent(o)               the parent's layer; o = { child: { id, name, age }, levels, save, onClose, haptic }
     Daraja.card(levels)            the short card for the parent's home (HTML)
     Daraja.blogStep(marks)         five marks of 0–2 → the step 1–5
   One scale everywhere, five steps («pog‘ona»): math = the levels of hisob.js, IQ = the steps of bosqich.js, so the daily
   tasks and the test speak of the same thing. A step says where to start the practice. It is our own order of difficulty,
   not an IQ figure and not a diagnosis, and the children are not compared with each other. */
(function (root) {
  'use strict';
  const doc = root.document, BASE = doc && doc.currentScript ? (doc.currentScript.src || '').replace(/[^/]*$/, '') : '';
  const QR_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const first = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const OF = 10, LONG = 6 * 60000; // ten tasks a part; after six minutes the part ends with what is done (six tasks at least)

  /* ---------- what the steps mean ---------- */
  const PART = {
    blog: { n: 'Blogging', s: ['', 'Kameraga ko‘nikadi', 'Yordam bilan rolik oladi', 'O‘zi oddiy rolik oladi', 'Rejali va toza rolik oladi', 'Sotadigan rolik oladi'] },
    math: { n: 'Matematika', s: ['', '20 gacha sonlar', '100 gacha sonlar', 'Ko‘paytirish jadvali', 'Katta sonlar, so‘m va vaqt', 'Kasr, foiz va foyda'] },
    iq: { n: 'Mantiq (IQ)', s: ['', 'Shakl va farqni ko‘radi', 'Bitta qoidani topadi', 'Qoidani davom ettiradi', 'Ikki qadam o‘ylaydi', 'Ikki qoidani birga topadi'] },
  };
  const ORDER = ['blog', 'math', 'iq'];
  // the blogging part: a task of thirty seconds, five marks. 0, 1 and 2 are things the teacher sees, not an impression
  const BLOG = [
    { k: 'nutq', n: 'Nutq', o: ['To‘xtab qoldi yoki gapirmadi', 'Gapirdi, lekin tutildi yoki qog‘ozga qaradi', 'Kameraga qarab erkin gapirdi'], next: 'har kuni kameraga 30 soniya gapirish' },
    { k: 'kadr', n: 'Kadr', o: ['Qorong‘i yoki yuzi ko‘rinmaydi', 'Yuzi ko‘rinadi, kadr qiyshiq yoki uzoq', 'Yorug‘, tekis, yuzi to‘liq'], next: 'yorug‘ joyda tekis kadr olish' },
    { k: 'reja', n: 'Reja', o: ['Boshi va oxiri yo‘q', 'Salom yoki xayr bor, o‘rtasi chalkash', 'Salom, asosiy gap va xayr joyida'], next: 'rolikni 3 bo‘lakka bo‘lib aytish' },
    { k: 'montaj', n: 'Montaj', o: ['Hali qilmagan', 'Yordam bilan kesadi', 'O‘zi kesadi, matn yoki musiqa qo‘yadi'], next: 'ortiqcha joyni o‘zi kesib tashlash' },
    { k: 'sotuv', n: 'Mahsulot', o: ['Nima taklif qilgani tushunarsiz', 'Nimaligini aytdi, kimga kerakligi yo‘q', 'Kimga kerak, foydasi va narxini aytdi'], next: 'mahsulot kimga va nega kerakligini aytish' },
  ];
  const blogSum = (m) => BLOG.reduce((s, c) => s + (Number(m && m[c.k]) || 0), 0);
  const blogStep = (m) => Math.max(1, Math.ceil(blogSum(m) / 2)); // 0–2, 3–4, 5–6, 7–8, 9–10
  const blogNext = (m) => BLOG.slice().sort((a, b) => (Number(m[a.k]) || 0) - (Number(m[b.k]) || 0))[0];

  /* ---------- the tasks ---------- */
  const script = (src) => new Promise((ok, no) => { const s = doc.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('load')); }; doc.head.append(s); });
  let loading = null;
  const ready = () => (root.Hisob && root.Bosqich ? Promise.resolve() : loading || (loading = (root.IQ && root.IQ._h ? Promise.resolve() : script(`${BASE}iq.js?v=2`)).then(() => (root.Bosqich ? 0 : script(`${BASE}bosqich.js?v=2`))).then(() => (root.Hisob ? 0 : script(`${BASE}hisob.js?v=1`))).catch((e) => { loading = null; throw e; })));
  const lim = (n) => Math.max(1, Math.min(5, n)), int = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // logic only: the sums belong to the math part, so of the number tasks only «which number comes next» stays
  const SUMS = ['d5'];
  const isIq = (q) => q.s !== 'blog' && !SUMS.includes(q.id) && !q.mem && (q.s !== 'son' || /keladi\?$/.test(q.t));
  const make = {
    math: (lv, R, did) => {
      const H = root.Hisob, all = H.topics[lv].map((_, i) => `${lv}.${i}`), free = all.filter((id) => !did.some((q) => q.id === id)), id = (free.length ? free : all)[int(R, 0, (free.length || all.length) - 1)];
      const t = H.topics[lv][Number(id.split('.')[1])]; let q, n = 0;
      do { q = R() < .3 && t.s && t.s.length ? t.s[int(R, 0, t.s.length - 1)](R, 1) : t.g(R, 1); n++; } while (q.o.length < 3 && n < 60);
      return Object.assign(q, { id, lv, topic: t.n });
    },
    iq: (lv, R, did) => {
      const B = root.Bosqich, two = did.slice(-2).map((q) => q.s), no = did.map((q) => q.id); let q, n = 0;
      do { q = B.task(lv, R, no); n++; } while ((!isIq(q) || (n < 25 && two.includes(q.s)) || (no.includes(q.id) && n < 60)) && n < 200);
      return Object.assign(q, { topic: (root.IQ.skills || {})[q.s] || '' });
    },
  };
  // before the first task: a school age for math, a wide guess for logic; the answers decide
  const START = { math: (a) => (a ? root.Hisob.start(a) : 2.5), iq: (a) => (!a ? 2.7 : a <= 8 ? 2 : a <= 11 ? 2.9 : 3.6) };
  // where the child stands, as a likelihood over the scale (the model of bosqich.js with a wider first guess: the age may be wrong)
  const GRID = Array.from({ length: 61 }, (_, i) => i * .1);
  const judge = (mean) => { let p = GRID.map((x) => Math.exp(-((x - mean) ** 2) / 6)); return {
    add(lv, ok, n) { p = p.map((v, i) => { const h = 1 / n + (1 - 1 / n) / (1 + Math.exp(-1.8 * (GRID[i] - lv + .25))); return v * (ok ? h : 1 - h); }); },
    at() { const s = p.reduce((a, b) => a + b, 0); return p.reduce((a, b, i) => a + b * GRID[i], 0) / s; } }; };
  function test(part, age, R, clock) {
    R = R || Math.random; const now = clock || Date.now, mean = START[part](Number(age) || 0), J = judge(mean), did = [], ans = [], t0 = now(); let cur = null;
    return { of: OF, did, ans,
      next() { const i = did.length; if (i >= OF || (i >= 6 && now() - t0 > LONG)) return null; const lv = i ? lim(Math.round(J.at() + (R() - .5) * .5)) : lim(Math.round(mean) - 1); cur = make[part](lv, R, did); did.push(cur); return cur; },
      // -1 = «Bilmayman»: no guess, so it says more than a wrong pick does
      answer(j) { ans.push(j); J.add(cur.lv, j === cur.k, j < 0 ? 1e6 : cur.o.length); },
      result() { const step = lim(Math.round(J.at())), items = ans.map((a, i) => [did[i].id, did[i].lv, a === did[i].k ? 1 : 0]); const gaps = [...new Set(did.filter((q, i) => i < ans.length && ans[i] !== q.k && q.lv <= step).map((q) => q.topic).filter(Boolean))].slice(0, 3); return { step, right: items.filter((x) => x[2]).length, of: items.length, sec: Math.round((now() - t0) / 1000), items, gaps }; } };
  }
  const say = (part, l) => (part === 'blog' ? (l.marks ? `Keyingi qadam: ${blogNext(l.marks).next}` : '') : l.gaps && l.gaps.length ? `Takrorlash kerak: ${l.gaps.map((g) => g.replace(/^(\p{L})(?=\p{Ll})/u, (c) => c.toLowerCase())).join(' · ')}` : '');
  // the printed sheet (daraja-testi-varaq.pdf), for a lesson without phones: two questions a step, [the right answer, the topic]
  const PAPER = {
    math: [['12', 'Qo‘shish'], ['7', 'Ayirish'], ['73', 'Ikki xonali qo‘shish'], ['36', 'Ikki xonali ayirish'], ['56', 'Ko‘paytirish'], ['9', 'Bo‘lish'], ['16 500', 'So‘m bilan hisob'], ['16:10', 'Vaqt'], ['120', 'Foiz'], ['420', 'Foyda']],
    iq: [['●', 'Naqshni topish'], ['mashina', 'Ortiqchasini topish'], ['▲', 'Naqshni topish'], ['25', 'Sonlar qatori'], ['Lola', 'Mantiq'], ['19', 'Sonlar qatori'], ['16', 'Sonlar qatori'], ['12', 'Mantiq'], ['21', 'Sonlar qatori'], ['7', 'Sonlar qatori']],
  };
  // the rule printed on the sheet: the highest step with both answers right; none = the first
  const paper = (part, right) => { let step = 1; for (let l = 1; l <= 5; l++) if (right.has(l * 2 - 1) && right.has(l * 2)) step = l; const T = PAPER[part]; return { step, sec: 0, items: T.map((_, i) => [`p${i + 1}`, Math.floor(i / 2) + 1, right.has(i + 1) ? 1 : 0]), gaps: [...new Set(T.filter((_, i) => !right.has(i + 1) && i < step * 2 + 2).map((x) => x[1]))].slice(0, 3) }; };
  const main = (l, p) => (l && l[p] && (l[p].class || l[p].home)) || null; // the test at the lesson counts first

  const Daraja = { PART, ORDER, BLOG, blogSum, blogStep, blogNext, ready, test, main, say, OF, PAPER, paper };
  root.Daraja = Daraja;
  if (!doc) return;

  /* ---------- the look ---------- */
  const CSS = `
.dj{--ink:#1C1D21;--sub:#5D5F68;--sky:#FFE7DD;--g:#1B8755;--y:#FFC24A;--c:#FF5A3C;--b:#4C63D2;--v:#6B4BC9;--line:#E6E3E0;--soft:#F6F3F0;font-family:Golos,-apple-system,BlinkMacSystemFont,Roboto,Arial,sans-serif;color:var(--ink);font-size:16px;line-height:1.4;-webkit-text-size-adjust:100%}
.dj *,.dj *::before,.dj *::after{box-sizing:border-box;min-width:0}.dj [hidden]{display:none!important}
.dj button{font:inherit;letter-spacing:inherit;color:inherit;border:0;background:none;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;text-align:left}
.dj :focus-visible{outline:3px solid #1f5fe0;outline-offset:3px}
.dj h1,.dj h2,.dj h3,.dj p{margin:0}.dj h1{font-size:clamp(28px,8vw,34px);font-weight:800;letter-spacing:-.022em;line-height:1.08;text-wrap:balance}.dj h2{font-size:20px;font-weight:800;letter-spacing:-.015em;line-height:1.15}
.dj svg{display:block}
.dj-lay{position:fixed;inset:0;z-index:60;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:#fff}
.dj-in{min-height:100%;max-width:480px;margin:0 auto;display:flex;flex-direction:column}
.dj-top{display:flex;align-items:center;gap:10px;padding:8px 12px;min-height:60px;flex:none}
.dj .dj-x{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.75);display:grid;place-items:center;flex:none}.dj .w .dj-x{background:var(--soft)}
.dj-x svg{width:22px;height:22px}
.dj-top b.t{flex:1;font-size:18px;font-weight:800;letter-spacing:-.015em}
.dj-bar{flex:1;height:14px;border-radius:7px;background:#fff;border:2.5px solid var(--ink);overflow:hidden}.dj-bar i{display:block;height:100%;background:var(--y);transform-origin:0 50%;transition:transform .35s}
.dj .btn{display:flex;align-items:center;justify-content:center;gap:10px;min-height:58px;border-radius:18px;background:var(--ink);color:#fff;font-weight:700;font-size:18px;width:100%;padding:10px 18px;text-align:center;letter-spacing:-.01em;text-decoration:none}
.dj .btn.o{background:var(--soft);color:var(--ink)}.dj .btn.w{background:#fff;color:var(--ink)}.dj .btn.s{min-height:46px;border-radius:14px;font-size:15px;padding:8px 14px}.dj .btn:disabled{opacity:.45}
/* the tasks */
.dj-q{background:var(--sky)}
.dj-say{margin:2px 16px 18px;background:#fff;border:3px solid var(--ink);border-radius:22px;padding:14px 16px;font-weight:800;font-size:22px;line-height:1.16;letter-spacing:-.015em;min-height:78px;display:flex;align-items:center;text-wrap:balance}.dj-say.long{font-size:19px;line-height:1.24;font-weight:700}
.dj-blk{flex:1;border-top:4px solid var(--ink);padding:14px 16px calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:14px;color:#fff}.dj-blk.math{background:var(--v)}.dj-blk.iq{background:var(--b)}
.dj-blk .lv{display:flex;justify-content:space-between;font-weight:800;font-size:16px}.dj-blk .lv span{font-weight:600;opacity:.85}
.dj-vis{background:#fff;color:var(--ink);border-radius:24px;padding:18px 12px;display:flex;align-items:center;justify-content:center;min-height:124px}.dj-vis:empty{display:none}
.dj-opt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:auto}.dj-opt.t{grid-template-columns:repeat(3,minmax(0,1fr))}.dj-opt.w{grid-template-columns:minmax(0,1fr);gap:10px}.dj-opt.f{grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
.dj .dj-opt button{background:#fff;color:var(--ink);border-radius:24px;min-height:100px;padding:10px;display:flex;align-items:center;justify-content:center;text-align:center;overflow-wrap:anywhere}.dj .dj-opt.w button{min-height:58px;font-weight:700;font-size:18px;border-radius:18px}.dj .dj-opt.f button{min-height:90px;padding:7px;border-radius:20px}
.dj-opt .pick{box-shadow:0 0 0 5px var(--ink)}
.dj .dj-no{align-self:center;min-height:48px;padding:0 22px;border-radius:24px;font-weight:700;font-size:16px;background:rgba(255,255,255,.18);color:#fff;margin-bottom:auto}
.dj-end{flex:1;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:20px 20px calc(22px + env(safe-area-inset-bottom))}.dj-end p{font-size:18px;line-height:1.38}.dj-end .bear{width:176px;align-self:center}
/* the pictures of the tasks (iq.js) */
.dj .sh{width:100%;height:auto;max-width:88px}.dj .row{display:flex;gap:8px;align-items:center;justify-content:center;width:100%}.dj .row>*{flex:1 1 0;max-width:78px}
.dj .qm{display:flex;align-items:center;justify-content:center;border:3.5px dashed var(--ink);border-radius:16px;font-weight:900;font-size:27px;width:52px;height:52px;max-width:52px!important;flex:none!important;line-height:1}
.dj .grid{display:grid;gap:10px}.dj .g2{grid-template-columns:repeat(2,76px)}.dj .g3{grid-template-columns:repeat(3,58px);gap:8px}.dj .grid span{display:flex;align-items:center;justify-content:center}
.dj .em{font-size:50px;line-height:1.1}.dj .row .em{font-size:40px;text-align:center}
.dj .ana{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;width:100%}.dj .ana .em{font-size:40px}.dj .ana i{font-style:normal;font-size:28px;font-weight:800}.dj .ana .dot{width:8px}.dj .ana .sh{width:92px}.dj .ana .mir{width:6px;height:92px;border-radius:3px;background:var(--ink)}
.dj .grp{display:flex;flex-wrap:wrap;gap:2px 5px;justify-content:center;max-width:118px}.dj .grp i{font-style:normal;font-size:28px;line-height:1.2}.dj .dj-vis>.grp{max-width:240px}.dj .dj-vis>.grp i{font-size:42px}.dj .ana .grp{max-width:128px}
.dj .nums{width:100%;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:center;font-size:32px;font-weight:800;letter-spacing:-.03em}.dj .nums b{font-weight:800}.dj .n{font-size:32px;font-weight:800;letter-spacing:-.03em}.dj .f .n{font-size:26px}
.dj .eqs{display:grid;gap:8px;justify-content:center;white-space:nowrap;font-size:28px;line-height:1.2;font-weight:800}.dj .eqs div{display:flex;align-items:center;gap:10px}
.dj .pyr{display:grid;gap:6px}.dj .pyr div{display:flex;gap:6px;justify-content:center}.dj .pyr b{flex:none;width:62px;height:44px;border-radius:12px;background:var(--sky);display:flex;align-items:center;justify-content:center;font-size:23px;font-weight:800}
.dj .pic{width:auto;height:138px;max-width:100%}
.dj .boxes{display:grid;gap:8px;width:100%}.dj .boxes div{border-radius:14px;padding:9px 13px;font-size:16px;font-weight:600;display:flex;justify-content:space-between;gap:8px}.dj .boxes b{font-size:14px;flex:none}.dj .boxes .z1,.dj .boxes div{background:var(--soft)}
.dj .fr{display:inline-grid;text-align:center;line-height:1.05;vertical-align:middle}.dj .fr b{padding:0 .18em}.dj .fr b+b{border-top:.09em solid currentColor;margin-top:.06em;padding-top:.06em}
/* the lists of the teacher and the parent */
.dj-bd{padding:4px 16px calc(24px + env(safe-area-inset-bottom));display:grid;gap:14px;align-content:start}
.dj-bd>p,.dj-bx p{font-size:15px;line-height:1.4;color:var(--sub)}
.dj-bx{border-radius:22px;background:var(--soft);padding:16px;display:grid;gap:12px}.dj-bx.sky{background:var(--sky)}
.dj-li{display:grid}
.dj .dj-kid{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px;padding:12px 0;border-top:2px solid var(--line);width:100%}.dj .dj-kid:first-child{border-top:0}
.dj-kid b{display:block;font-size:17px;font-weight:700;letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dj-kid small{font-size:14px;color:var(--sub)}
.dj-chips{display:flex;gap:6px}.dj-chips i{font-style:normal;width:42px;border-radius:13px;background:var(--soft);display:grid;justify-items:center;padding:5px 0 6px;font-size:11px;font-weight:600;color:var(--sub);line-height:1.15}.dj-chips i b{font-size:19px;font-weight:800;color:var(--sub);line-height:1.1}.dj-chips .on.blog{background:var(--c);color:#fff}.dj-chips .on.math{background:var(--v);color:#fff}.dj-chips .on.iq{background:var(--b);color:#fff}.dj-chips .on b{color:#fff}
.dj-res{border-radius:22px;background:var(--soft);padding:16px;display:grid;gap:10px}
.dj-res .h{display:flex;align-items:baseline;justify-content:space-between;gap:10px}.dj-res .h b{white-space:nowrap;font-size:18px;font-weight:800;letter-spacing:-.015em}.dj-res .h span{font-size:15px;color:var(--sub);white-space:nowrap}
.dj-st{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;align-items:end;height:42px}.dj-st i{border-radius:7px;background:#DEDAD6;display:block}.dj-st i.on{background:var(--k,#1C1D21)}
.dj-res p{font-size:15px;color:var(--ink)}.dj-res p.m{color:var(--sub)}
.dj-qr{background:#fff;border-radius:22px;padding:14px;width:min(270px,76vw);justify-self:center}.dj-qr svg{width:100%;height:auto}
.dj-mk{display:grid;gap:8px;padding:14px 0;border-top:2px solid var(--line)}.dj-mk:first-of-type{border-top:0}.dj-mk h3{font-size:17px;font-weight:800}
.dj .dj-mk button{display:grid;grid-template-columns:30px 1fr;gap:10px;align-items:center;min-height:50px;border-radius:14px;background:var(--soft);padding:8px 12px;font-size:15px;line-height:1.25;font-weight:500}.dj-mk button u{text-decoration:none;font-weight:800;font-size:18px;text-align:center}.dj .dj-mk button.on{background:var(--ink);color:#fff}
.dj-pp{display:grid;grid-auto-flow:column;grid-template-rows:auto auto;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.dj .dj-pp button{min-height:62px;border-radius:14px;background:#fff;display:grid;justify-items:center;align-content:center;gap:1px;padding:4px 2px;text-align:center}.dj-pp small{font-size:12px;color:var(--sub)}.dj-pp b{font-size:15px;font-weight:700;white-space:nowrap;letter-spacing:-.02em}.dj .dj-pp.math .on{background:var(--v);color:#fff}.dj .dj-pp.iq .on{background:var(--b);color:#fff}.dj-pp .on small{color:#fff}.dj .btn.pk{background:var(--ink);color:#fff}
.dj-ft{position:sticky;bottom:0;background:#fff;padding:10px 16px calc(14px + env(safe-area-inset-bottom));border-top:2px solid var(--line);display:grid;gap:8px}
.dj textarea{font:inherit;width:100%;min-height:64px;border:2px solid var(--line);border-radius:14px;padding:10px 12px;color:var(--ink);background:#fff;resize:vertical}
.dj-er{color:#B3261E!important;font-weight:600}
.dj .dj-card{display:grid;gap:10px;width:100%;border-radius:22px;background:var(--sky);padding:16px;margin:12px 0}.dj-card b.h{font-size:18px;font-weight:800;letter-spacing:-.015em}.dj-card .p{font-size:15px;line-height:1.35;color:var(--ink)}.dj-card .dj-chips i{background:#fff;width:auto;flex:1}
.dj-spin{width:30px;height:30px;border-radius:50%;border:4px solid var(--line);border-top-color:var(--c);animation:djs .8s linear infinite;margin:40px auto}@keyframes djs{to{transform:rotate(1turn)}}
@media(prefers-reduced-motion:no-preference){.dj-up{animation:dju .28s cubic-bezier(.2,.7,.2,1)}@keyframes dju{from{opacity:.2;transform:translateY(10px)}}}
`;
  const style = () => { if (doc.getElementById('dj-css')) return; const s = doc.createElement('style'); s.id = 'dj-css'; s.textContent = `@font-face{font-family:Golos;src:url(${Daraja.font || `${BASE}../yol/golos.woff2`}) format("woff2");font-weight:400 900;font-display:swap}${CSS}`; doc.head.append(s); };
  const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>', BACK = X.replace(/<path.*?>/, '<path stroke-linejoin="round" d="M15 5l-7 7 7 7"/>');
  const bear = (w) => `<img class="bear" src="${(Daraja.img || {})[w] || `${BASE}../yol/bear${w}.webp`}" alt="">`;
  const COLOR = { blog: '#FF5A3C', math: '#6B4BC9', iq: '#4C63D2' };
  const stairs = (p, n) => `<div class="dj-st" role="img" aria-label="${n ? `${n}-pog‘ona, jami 5 ta` : 'Hali tekshirilmagan'}" style="--k:${COLOR[p]}">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}" style="height:${20 + i * 16}%"></i>`).join('')}</div>`;
  const chips = (l) => `<span class="dj-chips">${[['blog', 'Blog'], ['math', 'Mat.'], ['iq', 'IQ']].map(([p, t]) => { const r = main(l, p); return `<i class="${p}${r ? ' on' : ''}"><b>${r ? r.step : '–'}</b>${t}</i>`; }).join('')}</span>`;
  const MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const day = (iso) => { const d = new Date(Date.parse(iso) + 5 * 3600000); return isNaN(d) ? '' : `${d.getUTCDate()}-${MON[d.getUTCMonth()]}`; }; // Tashkent
  // at home once a week: the server sends the day of the next try («next») while a part waits
  const dm = (d) => `${Number(d.slice(8, 10))}-${MON[Number(d.slice(5, 7)) - 1]}`, next = (l, p) => { const d = l && l[p] && l[p].home && l[p].home.next; return /^\d{4}-\d\d-\d\d/.test(d || '') ? d : ''; };
  const wait = (l) => { const w = ['math', 'iq'].filter((p) => next(l, p)); return w.length === 2 && next(l, 'math') === next(l, 'iq') ? `Keyingi urinish: ${dm(next(l, 'math'))}` : w.map((p) => `${PART[p].n}: keyingi urinish ${dm(next(l, p))}`).join('. '); };
  const NOBALL = 'Bu test uchun ball berilmaydi: u faqat pog‘onani ko‘rsatadi.';
  const result = (p, l, more) => {
    const r = main(l, p), other = r && l[p].class && l[p].home && l[p].home.at > l[p].class.at ? l[p].home : null;
    return `<div class="dj-res"><div class="h"><b>${PART[p].n}</b><span>${r ? `${r.step}-pog‘ona` : 'hali yo‘q'}</span></div>${stairs(p, r ? r.step : 0)}${r ? `<p>${PART[p].s[r.step]}</p>${say(p, r) ? `<p class="m">${esc(say(p, r))}</p>` : ''}${r.note ? `<p class="m">Ustoz: ${esc(r.note)}</p>` : ''}<p class="m">${p === 'blog' ? `${blogSum(r.marks || {})} / 10 ball` : `${Number(r.of)} tadan ${Number(r.right)} tasi to‘g‘ri`} · ${l[p].class ? 'darsda' : 'uyda'}, ${day(r.at)}${other ? ` · uyda: ${other.step}-pog‘ona` : ''}</p>` : ''}${more || ''}</div>`;
  };
  const layer = (label, o) => { style(); const host = doc.createElement('div'); host.className = 'dj dj-lay'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-label', label); (o.into || doc.body).append(host); return host; };
  const buzz = (o, k) => { try { if (o.haptic) o.haptic(k); } catch (e) {} };

  /* ---------- the test on a phone ---------- */
  function play(o) {
    const host = layer('Daraja testi', o), parts = o.parts && o.parts.length ? o.parts : ['math', 'iq'], name = first(o.name), got = {}; let dead = false, timer = 0;
    const set = (h, cls) => { host.innerHTML = `<div class="dj-in dj-up ${cls || ''}">${h}</div>`; host.scrollTop = 0; }, on = (s, f) => { const b = host.querySelector(s); if (b) b.onclick = f; };
    const close = () => { api.stop(); if (o.onClose) o.onClose(got); };
    const top = (i, n) => `<div class="dj-top"><button type="button" class="dj-x" data-a="x" aria-label="Yopish">${X}</button><div class="dj-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}"><i style="transform:scaleX(${i / n})"></i></div><b style="min-width:46px;text-align:right">${i + 1}/${n}</b></div>`;
    // closing in the middle loses the part, so it is asked first
    const leave = (back) => { set(`<div class="dj-end"><h1>To‘xtatamizmi?</h1><p>Bu qismning javoblari saqlanmaydi.</p><button type="button" class="btn" data-a="no">Davom etaman</button><button type="button" class="btn o" data-a="yes">To‘xtatish</button></div>`); on('[data-a=no]', back); on('[data-a=yes]', close); };
    function intro() {
      set(`<div class="dj-top"><button type="button" class="dj-x" data-a="x" aria-label="Yopish">${X}</button></div><div class="dj-end">${bear('-w')}<h1>Salom, ${esc(name || 'do‘stim')}!</h1><p>${parts.map((p) => `<b>${PART[p].n}</b>: ${OF} ta savol`).join('<br>')}</p><p>Shoshilma. Javobni bilmasang, «Bilmayman»ni bos. Bu baho emas: qaysi mashqdan boshlashni bilib olamiz.</p>${o.place === 'home' ? `<p>${NOBALL}</p>` : ''}<button type="button" class="btn" data-a="go">Boshlash</button></div>`, 'dj-q');
      on('[data-a=x]', close); on('[data-a=go]', (e) => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Ochilmoqda...'; ready().then(() => { if (!dead) part(0); }).catch(() => { b.disabled = false; b.textContent = 'Internet yo‘q. Qayta urinish'; }); });
    }
    function part(n) {
      const p = parts[n]; if (!p) { done(); return; }
      const T = test(p, o.age, o.random);
      const ask = (again) => {
        const q = again || T.next(); if (!q) { finish(n, p, T.result()); return; }
        const i = T.ans.length, long = q.t.length > 46, four = !q.wide && q.o.length === 4 && ((long && q.v) || /grid g3/.test(q.v));
        set(`${top(i, T.of)}<div class="dj-say${long ? ' long' : ''}"><span>${q.t}</span></div><div class="dj-blk ${p}"><div class="lv"><b>${PART[p].n}</b>${parts.length > 1 ? `<span>${n + 1}-qism, jami ${parts.length}</span>` : ''}</div><div class="dj-vis">${q.v || ''}</div><div class="dj-opt ${q.wide ? 'w' : q.o.length === 3 ? 't' : four ? 'f' : ''}">${q.o.map((x, j) => `<button type="button" data-j="${j}">${x}</button>`).join('')}</div><button type="button" class="dj-no" data-j="-1">Bilmayman</button></div>`, 'dj-q');
        let shut = false; on('[data-a=x]', () => { shut = true; leave(() => ask(q)); });
        // no «right» or «wrong» during the test: the child goes on calmly
        host.querySelectorAll('[data-j]').forEach((b) => { b.onclick = () => { if (shut) return; shut = true; b.classList.add('pick'); buzz(o, 'light'); T.answer(Number(b.dataset.j)); timer = setTimeout(() => { if (!dead) ask(); }, 260); }; });
      };
      ask();
    }
    function finish(n, p, r) {
      got[p] = r; const more = n + 1 < parts.length;
      const go = () => {
        set(`<div class="dj-end">${bear('')}<h1>${PART[p].n} tugadi!</h1><p data-s>Javoblar saqlanmoqda...</p><button type="button" class="btn" data-a="go" disabled>Davom etish</button></div>`, 'dj-q');
        const b = host.querySelector('[data-a=go]'), s = host.querySelector('[data-s]');
        Promise.resolve().then(() => o.save && o.save(p, r)).then(() => { if (dead) return; s.textContent = more ? `Endi keyingi qism, ${PART[parts[n + 1]].n}: yana ${OF} ta savol.` : 'Hamma savol tugadi.'; b.disabled = false; b.textContent = more ? 'Davom etish' : 'Tayyor'; b.onclick = () => part(n + 1); if (!more) part(n + 1); })
          .catch((e) => { if (dead) return; if (e && e.code === 'week') { s.textContent = 'Bu qism shu hafta topshirilgan, birinchi natija saqlanib qoladi.'; b.disabled = false; b.textContent = more ? 'Davom etish' : 'Tayyor'; b.onclick = () => part(n + 1); return; } s.className = 'dj-er'; s.textContent = e && e.text ? e.text : 'Saqlanmadi. Internetni tekshiring, javoblar yo‘qolmaydi.'; b.disabled = false; b.textContent = 'Qayta saqlash'; b.onclick = go; });
      }; go();
    }
    function done() {
      buzz(o, 'success');
      if (o.place === 'home') { close(); return; }
      set(`<div class="dj-end">${bear('-g')}<h1>Barakalla, ${esc(name || 'do‘stim')}!</h1><p>Hamma savol tugadi. Endi telefonni ustozga ber.</p><button type="button" class="btn" data-a="x">Yopish</button></div>`, 'dj-q'); on('[data-a=x]', close);
    }
    const api = { el: host, stop() { dead = true; clearTimeout(timer); host.remove(); } };
    intro(); return api;
  }

  /* ---------- the teacher ---------- */
  let qrLib = null; const loadQr = () => (root.qrcode ? Promise.resolve() : qrLib || (qrLib = script(QR_LIB).catch((e) => { qrLib = null; throw e; })));
  const FAIL = 'Ulanib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.', bad = (e) => (e && e.text) || FAIL;
  function teacher(o) {
    const host = layer('Daraja testi', o); let dead = false, data = null, at = null, tick = 0, clock = 0, sub = null;
    const set = (title, h, back) => { clearInterval(clock); host.innerHTML = `<div class="dj-in dj-up"><div class="dj-top w"><button type="button" class="dj-x" data-a="back" aria-label="${back ? 'Orqaga' : 'Yopish'}">${back ? BACK : X}</button><b class="t">${esc(title)}</b></div>${h}</div>`; host.scrollTop = 0; host.querySelector('[data-a=back]').onclick = back || close; at = back || null; };
    const close = () => { api.stop(); if (o.onClose) o.onClose(); }, on = (s, f) => { const b = host.querySelector(s); if (b) b.onclick = f; };
    const load = () => o.api('levels', {}).then((r) => { data = r; }), kid = (id) => data.kids.find((k) => k.id === id), who = (k) => (k.legacy ? { legacy: k.id } : { child: k.id });
    const err = (e, again) => { if (dead) return; set('Daraja testi', `<div class="dj-bd"><p class="dj-er">${esc(bad(e))}</p><button type="button" class="btn o" data-a="re">Qayta urinish</button></div>`); on('[data-a=re]', again); };
    const open = () => { set('Daraja testi', '<div class="dj-spin"></div>'); load().then(() => { if (!dead) list(); }).catch((e) => err(e, open)); };
    const full = (k) => ORDER.every((p) => k.levels[p] && k.levels[p].class);
    function list() {
      const n = data.kids.filter(full).length;
      set('Daraja testi', `<div class="dj-bd"><div class="dj-bx sky"><h2>Ikki ish bir vaqtda</h2><p><b>Qog‘ozda:</b> bolalar matematika va mantiqni o‘zlari yechadi, 20 daqiqa. Keyin ismini bosib, javoblarini kiritasiz.</p><p><b>Siz bilan:</b> bitta bola 30 soniya kameraga gapiradi, siz 5 ta belgi qo‘yasiz, taxminan 3 daqiqa.</p></div><h2>O‘quvchilar: ${n} / ${data.kids.length} tayyor</h2>${data.kids.length ? `<div class="dj-li">${data.kids.map((k) => `<button type="button" class="dj-kid" data-k="${esc(k.id)}"><span><b>${esc(k.name)}</b><small>${k.age ? `${Number(k.age)} yosh` : 'yoshi yozilmagan'}${k.teacher ? ` · ${esc(k.teacher)}` : ''}</small></span>${chips(k.levels)}</button>`).join('')}</div>` : '<p>Hali o‘quvchi yo‘q.</p>'}<p>Raqam: mashqni qaysi pog‘onadan boshlash. Bolalarni bir-biri bilan solishtirmang.</p><button type="button" class="btn o s" data-a="qr">Telefon bo‘lsa: QR kod</button></div>`);
      on('[data-a=qr]', link); host.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => card(b.dataset.k); });
    }
    function card(id) {
      const k = kid(id), l = k.levels;
      set(k.name, `<div class="dj-bd">${result('blog', l, `<button type="button" class="btn s" data-a="blog">${l.blog ? 'Qayta baholash' : 'Baholash: 3 daqiqa'}</button>`)}${result('math', l)}${result('iq', l)}<button type="button" class="btn" data-a="paper">Qog‘ozdagi javoblarni kiritish</button><button type="button" class="btn o" data-a="play">Shu telefonda o‘tkazish</button></div>`, () => list());
      on('[data-a=paper]', () => sheet(k));
      on('[data-a=blog]', () => marks(k)); on('[data-a=play]', () => { sub = play({ into: o.into, name: k.name, age: k.age, place: 'class', haptic: o.haptic, random: o.random, save: (p, r) => o.api('level_save', Object.assign(who(k), { part: p, step: r.step, items: r.items, gaps: r.gaps, sec: r.sec })).then((x) => { k.levels = x.levels; }), onClose: () => { sub = null; if (!dead) card(id); } }); });
    }
    // the child's sheet: the teacher taps what is right; the right answer stands on the button, so no key is needed beside it
    function sheet(k) {
      const R = { math: new Set(), iq: new Set() }, zero = {}, saved = {}, ps = ['math', 'iq'];
      set(`Varaq: ${first(k.name)}`, `<div class="dj-bd"><p>Bolaning varag‘iga qarang va <b>to‘g‘ri</b> javoblarini bosing. Tugmada to‘g‘ri javob yozilgan.</p>${ps.map((p) => `<div class="dj-bx" data-p="${p}"><h2>${PART[p].n}</h2><div class="dj-pp ${p}">${PAPER[p].map((x, i) => `<button type="button" aria-pressed="false" data-n="${i + 1}"><small>${i + 1}</small><b>${x[0]}</b></button>`).join('')}</div><button type="button" class="btn w s" data-z>Birortasi ham to‘g‘ri emas</button><p data-s>Hali belgilanmadi</p></div>`).join('')}</div><div class="dj-ft"><p data-e>Bola bir qismini qilmagan bo‘lsa, uni belgilamang.</p><button type="button" class="btn" data-a="ok" disabled>Saqlash</button></div>`, () => card(k.id));
      const ok = host.querySelector('[data-a=ok]'), e = host.querySelector('[data-e]'), has = (p) => R[p].size > 0 || zero[p];
      const paint = () => { ps.forEach((p) => { const b = host.querySelector(`[data-p=${p}]`), r = paper(p, R[p]); b.querySelectorAll('[data-n]').forEach((x) => { const v = R[p].has(Number(x.dataset.n)); x.classList.toggle('on', v); x.setAttribute('aria-pressed', v); }); b.querySelector('[data-z]').hidden = R[p].size > 0; b.querySelector('[data-z]').classList.toggle('pk', !!zero[p]); b.querySelector('[data-s]').textContent = has(p) ? `${OF} tadan ${R[p].size} tasi to‘g‘ri: ${r.step}-pog‘ona` : 'Hali belgilanmadi'; }); ok.disabled = !ps.some(has); };
      ps.forEach((p) => { const b = host.querySelector(`[data-p=${p}]`); b.querySelectorAll('[data-n]').forEach((x) => { x.onclick = () => { const n = Number(x.dataset.n); if (!R[p].delete(n)) R[p].add(n); zero[p] = false; saved[p] = false; buzz(o, 'light'); paint(); }; }); b.querySelector('[data-z]').onclick = () => { zero[p] = !zero[p]; saved[p] = false; paint(); }; });
      ok.onclick = async () => {
        ok.disabled = true;
        try { for (const p of ps) if (has(p) && !saved[p]) { const r = paper(p, R[p]), x = await o.api('level_save', Object.assign(who(k), { part: p, step: r.step, items: r.items, gaps: r.gaps, sec: 0 })); saved[p] = true; k.levels = x.levels; } } catch (err2) { if (dead) return; ok.disabled = false; e.className = 'dj-er'; e.textContent = bad(err2); return; }
        buzz(o, 'success'); if (!dead) card(k.id);
      };
    }
    function marks(k) {
      const old = (k.levels.blog && k.levels.blog.class) || {}, m = {};
      set(`Blogging: ${first(k.name)}`, `<div class="dj-bd"><div class="dj-bx sky"><h2>Topshiriq</h2><p>«1 daqiqa tayyorlan. Keyin 30 soniya kameraga gapir: o‘z mahsulotingni yoki qo‘lingdagi buyumni tomoshabinga sot».</p><p>Telefonni bola o‘zi qo‘yadi. Oxirida so‘rang: «Oxirgi roligingni kim montaj qilgan?»</p><button type="button" class="btn w s" data-a="sec">30 soniyani boshlash</button></div><div>${BLOG.map((c) => `<div class="dj-mk" role="radiogroup" aria-label="${c.n}"><h3>${c.n}</h3>${c.o.map((t, i) => `<button type="button" role="radio" aria-checked="false" data-c="${c.k}" data-v="${i}"><u>${i}</u><span>${t}</span></button>`).join('')}</div>`).join('')}</div><textarea maxlength="200" placeholder="Izoh (ota-ona ham ko‘radi)" aria-label="Izoh"></textarea></div><div class="dj-ft"><p data-s>5 ta belgidan 0 tasi qo‘yildi</p><button type="button" class="btn" data-a="ok" disabled>Saqlash</button></div>`, () => card(k.id));
      const ok = host.querySelector('[data-a=ok]'), s = host.querySelector('[data-s]'); host.querySelector('textarea').value = old.note || '';
      const paint = () => { const n = Object.keys(m).length; host.querySelectorAll('[data-c]').forEach((b) => { const v = m[b.dataset.c] === Number(b.dataset.v); b.classList.toggle('on', v); b.setAttribute('aria-checked', v); }); ok.disabled = n < 5; s.className = ''; s.textContent = n < 5 ? `5 ta belgidan ${n} tasi qo‘yildi` : `${blogSum(m)} ball: ${blogStep(m)}-pog‘ona, ${PART.blog.s[blogStep(m)].toLowerCase()}`; };
      host.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { m[b.dataset.c] = Number(b.dataset.v); buzz(o, 'light'); paint(); }; });
      on('[data-a=sec]', (e) => { const b = e.currentTarget; clearInterval(clock); let t = 30; b.textContent = `Gapiryapti: ${t}`; clock = setInterval(() => { t--; b.textContent = t > 0 ? `Gapiryapti: ${t}` : 'Vaqt tugadi. Yana 30 soniya'; if (t <= 0) { clearInterval(clock); buzz(o, 'success'); } }, 1000); });
      ok.onclick = () => { ok.disabled = true; o.api('level_save', Object.assign(who(k), { part: 'blog', marks: m, note: host.querySelector('textarea').value.trim() })).then((x) => { k.levels = x.levels; buzz(o, 'success'); if (!dead) card(k.id); }).catch((e) => { if (dead) return; ok.disabled = false; s.className = 'dj-er'; s.textContent = bad(e); }); };
    }
    // one code for the group: a child opens it on any phone, without Telegram, and picks his own name
    function link() {
      set('Bolalar telefoni', '<div class="dj-spin"></div>', () => list());
      Promise.all([o.api('level_link', {}), loadQr()]).then(([r]) => {
        if (dead || !host.querySelector('.dj-spin')) return; const q = root.qrcode(0, 'M'); q.addData(r.url); q.make();
        set('Bolalar telefoni', `<div class="dj-bd"><div class="dj-bx sky"><div class="dj-qr">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div><p><b>1.</b> Bola telefon kamerasini QR kodga tutadi.<br><b>2.</b> O‘z ismini tanlaydi.<br><b>3.</b> 20 ta savolga javob beradi. Telegram kerak emas.</p><button type="button" class="btn w s" data-a="cp">Havolani nusxalash</button></div><h2>Kim tugatdi</h2><div class="dj-li" data-l></div><p>Kod bugungi dars uchun: ${esc(r.hours || 4)} soat ishlaydi. Sahifada faqat bolalar ismi ko‘rinadi.</p></div>`, () => { clearInterval(tick); list(); });
        const draw = () => { const l = host.querySelector('[data-l]'); if (!l) { clearInterval(tick); return; } l.innerHTML = data.kids.map((k) => `<div class="dj-kid"><span><b>${esc(k.name)}</b></span>${chips(k.levels)}</div>`).join(''); };
        draw(); clearInterval(tick); tick = setInterval(() => { if (dead || !host.querySelector('[data-l]')) { clearInterval(tick); return; } load().then(draw).catch(() => {}); }, 8000);
        on('[data-a=cp]', (e) => { const b = e.currentTarget; Promise.resolve().then(() => root.navigator.clipboard.writeText(r.url)).then(() => { b.textContent = 'Nusxalandi'; }).catch(() => { b.textContent = r.url; }); });
      }).catch((e) => { if (dead) return; set('Bolalar telefoni', `<div class="dj-bd"><p class="dj-er">${esc(bad(e))}</p><button type="button" class="btn o" data-a="re">Qayta urinish</button></div>`, () => list()); on('[data-a=re]', link); });
    }
    const api = { el: host, back() { if (sub) { sub.el.querySelector('[data-a=x]') && sub.el.querySelector('[data-a=x]').click(); return true; } if (at) { at(); return true; } return false; }, stop() { dead = true; clearInterval(tick); clearInterval(clock); if (sub) sub.stop(); host.remove(); } };
    open(); return api;
  }

  /* ---------- the parent ---------- */
  const card = (l, name) => { style(); const any = l && ORDER.some((p) => main(l, p)); return `<div class="dj"><button type="button" class="dj-card" data-daraja><b class="h">Daraja testi</b>${any ? chips(l) : ''}<span class="p">${any ? `Farzandingiz qaysi pog‘onada va keyin nima qilish kerak${wait(l) ? `. ${wait(l)}` : ''}` : `${esc(first(name) || 'Farzandingiz')} matematika va mantiqda qaysi pog‘onada? 20 ta savol, taxminan 10 daqiqa`}</span></button></div>`; };
  function parent(o) {
    const host = layer('Daraja testi', o); let l = o.levels || {}, dead = false, sub = null;
    // only the parts that may be taken today: the other one of a test left in the middle, or both a week later
    const can = () => ['math', 'iq'].filter((p) => !next(l, p));
    const again = () => {
      const c = can(), w = wait(l), old = c.some((p) => main(l, p)), b = !c.length ? '' : `<button type="button" class="btn" data-a="play">${c.length === 2 ? (old ? 'Testni uyda takrorlash' : 'Testni boshlash: 20 ta savol') : `${PART[c[0]].n}: ${OF} ta savol`}</button>`;
      return `${b}${w ? `<div class="dj-bx sky" data-wait><h2>${w}</h2><p>Testni uyda haftasiga bir marta topshirish mumkin. ${NOBALL} Ball kundalik vazifa uchun yig‘iladi.</p></div>` : `<p>${NOBALL}</p>`}`;
    };
    const draw = () => {
      host.innerHTML = `<div class="dj-in dj-up"><div class="dj-top w"><button type="button" class="dj-x" data-a="x" aria-label="Yopish">${X}</button><b class="t">${esc(first(o.child.name))}: daraja testi</b></div><div class="dj-bd">${result('math', l)}${result('iq', l)}${again()}${result('blog', l, l.blog ? '' : '<p class="m">Bu qismni ustoz darsda baholaydi: bola 30 soniya kameraga gapirib, buyumni sotadi. Uyda shuni mashq qiling.</p>')}<p>Farzandingiz o‘zi yechsin, yordam bermang: shunda mashqlar unga mos bo‘ladi. Pog‘ona baho, IQ raqami yoki tashxis emas.</p></div></div>`; host.scrollTop = 0;
      host.querySelector('[data-a=x]').onclick = () => { api.stop(); if (o.onClose) o.onClose(l); };
      const go = host.querySelector('[data-a=play]'); if (go) go.onclick = () => { sub = play({ into: o.into, name: o.child.name, age: o.child.age, place: 'home', parts: can(), haptic: o.haptic, random: o.random, save: (p, r) => o.save(p, r).then((x) => { l = x.levels; }, (e) => { if (e && e.levels) l = e.levels; throw e; }), onClose: () => { sub = null; if (!dead) draw(); } }); };
    };
    const api = { el: host, back() { if (sub) { const b = sub.el.querySelector('[data-a=x]'); if (b) b.click(); return true; } return false; }, stop() { dead = true; if (sub) sub.stop(); host.remove(); } };
    draw(); return api;
  }
  Object.assign(Daraja, { play, teacher, parent, card, chips, style, esc, bear, X });
})(typeof window === 'undefined' ? globalThis : window);
