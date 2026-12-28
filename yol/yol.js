/* Yo‘l: the way of a new family (SUPER AYIQ): the reel, the story of Bahodir, the payment; after it the test that finds the
   child's step, five tasks a day and the home of the paid month. One picture carries all of it: five stairs. In the story
   Bahodir of the video lessons goes from «e-e... s-salom» to a blogger; after the payment the child's own bear climbs them. No build; yol.css is its look, ../mashq/iq.js and bosqich.js make the tasks (loaded when needed).
     Yol.ready()                          the look and the tasks → a promise
     Yol.first(el, o)                     the reel (once) and the first screen; o = { reel, som, onStart(), onPay, onMember, onOperator, onStep }
     Yol.play(o)                          a full-screen layer → { el, back(), stop() }; o = { kind: 'free'|'level'|'day'|'math', child, group,
                                          som, haptic, onPay, onDone, onClose, onStep, onItems }
     Yol.pay(o)                           what ../obuna/obuna.js draws at the top and bottom of its window (its o.way)
     Yol.home(o) → html                   the top of the home of the paid month
     Yol.math(child, age)                 { lv, d, topic, done, r } = the five minutes of math of today (../mashq/hisob.js)
     Yol.read(child)                      { f: { g, r, n }, lv, up, n, day, seen }
   Progress stays on the phone and in the parent's Telegram cloud. A step is our own order of difficulty, not an IQ figure. */
(() => {
  'use strict';
  const BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, ''), V = '?v=7';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sum = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  const NAMES = ['', 'Oson', 'O‘rtacha', 'Qiyin', 'Juda qiyin', 'Eng qiyin'];
  const S = (p, a) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${a || ''}>${p}</svg>`;
  const STAR = '<path d="M12 2.6l2.9 6.1 6.7.8-4.95 4.6 1.3 6.600L12 17.400l-5.95 3.3 1.3-6.600L2.4 9.500l6.7-.8z"/>';
  const I = {
    x: S('<path d="M6 6l12 12M18 6 6 18"/>'), del: S('<path d="M8.5 6H20v12H8.5L3 12z"/><path d="M11 9.5l5 5M16 9.5l-5 5"/>'), calc: S('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/>'), ok: S('<path d="M5 12.500l4.7 4.700L19 7.5"/>', 'stroke-width="3.4"'), lock: S('<rect x="5.5" y="11" width="13" height="9" rx="2.5" fill="currentColor"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>'),
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.800v14.400a1 1 0 0 0 1.5.9l11.6-7.200a1 1 0 0 0 0-1.700L8.5 4A1 1 0 0 0 7 4.800z"/></svg>', star: (c) => `<svg viewBox="0 0 24 24" class="${c || ''}" aria-hidden="true">${STAR}</svg>`,
    stairs: S('<path d="M3 20h4v-4.500h4.500V11H16V6.500h5"/>'), five: S('<path d="M5 7l1.6 1.600L9.5 5.700M5 13l1.6 1.6 2.9-2.900M5 19l1.6 1.6 2.9-2.900M13 7h6M13 13h6M13 19h6"/>'), mic: S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V21"/>'), film: S('<rect x="3" y="6" width="12.5" height="12" rx="3"/><path d="M15.5 11l5.5-3v8l-5.5-3z"/>'), cut: S('<circle cx="6" cy="6.500" r="3"/><circle cx="6" cy="17.500" r="3"/><path d="M8.500 8.300 20 18M8.500 15.700 20 6"/>'), heart: S('<path d="M12 20S3.500 15 3.500 9.200A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.400C20.500 15 12 20 12 20z"/>'), coin: S('<circle cx="12" cy="12" r="8.800"/><path d="M12 7.600l1.350 2.850 3.050.4-2.250 2.150.6 3.050L12 14.550l-2.750 1.500.6-3.050L7.600 10.850l3.050-.4z" fill="currentColor" stroke-width="1"/>'), home: S('<path d="M4 20V9.500L12 4l8 5.500V20M9 20v-6h6v6"/>'),
  };

  /* ---------- the memory ---------- */
  const key = (c) => `pg_${String(c || 'g').replace(/[^\w-]/g, '').slice(0, 40)}`;
  const get = (c) => { try { const o = JSON.parse(localStorage.getItem(key(c))); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
  const cloud = () => { try { const w = window.Telegram && window.Telegram.WebApp; return w && w.initData && w.CloudStorage && w.isVersionAtLeast('6.9') ? w.CloudStorage : null; } catch (e) { return null; } };
  const mem = {};
  const read = (c) => { const a = Object.assign({}, mem[key('g')] || get('g')), b = Object.assign({}, mem[key(c)] || get(c)); return c && c !== 'g' ? Object.assign({ f: a.f, seen: a.seen }, b) : a; };
  const save = (c, x) => { const o = Object.assign({}, mem[key(c)] || get(c), x); mem[key(c)] = o; const t = JSON.stringify(o), s = cloud(); try { localStorage.setItem(key(c), t); } catch (e) {} if (s) try { s.setItem(key(c), t, () => {}); } catch (e) {} return o; };
  const sync = (c, done) => { const s = cloud(); if (s) try { s.getItem(key(c), (e, t) => { let o = null; try { o = JSON.parse(t); } catch (x) {} if (!e && o && (o.n || 0) > (read(c).n || 0)) { mem[key(c)] = o; try { localStorage.setItem(key(c), t); } catch (x) {} done(); } }); } catch (e) {} };
  const today = () => { const d = new Date(Date.now() + 5 * 3600000); return d.toISOString().slice(0, 10); }; // Tashkent

  /* ---------- the look and the tasks ---------- */
  let styled = null, tasks = null;
  const style = () => styled || (styled = new Promise((ok) => { if (document.querySelector('link[href*="yol.css"]')) return ok(); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `${BASE}yol.css${V}`; l.onload = l.onerror = ok; document.head.append(l); setTimeout(ok, 4000); })); // the app puts it there itself, before the first screen
  const script = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('load')); }; document.head.append(s); });
  let sums = null; // the math of the day: its own file, asked for only where it is opened
  const mathReady = () => ready().then(() => window.Hisob ? 0 : sums || (sums = script(`${BASE}../mashq/hisob.js?v=1`).catch((e) => { sums = null; throw e; })));
  const mathAt = (c, age) => { const H = window.Hisob, h = read(c).h || {}, lv = h.lv || (H ? H.start(age) : 0), d = (h.at && h.at[lv]) || 0, done = h.day === today(); return { lv, d, done, r: h.r, topic: H ? H.topic(lv, done && d ? d - 1 : d) : null }; };
  const ready = () => { style(); if (window.Bosqich) return Promise.resolve(); return tasks || (tasks = (window.IQ && window.IQ._h ? Promise.resolve() : script(`${BASE}../mashq/iq.js?v=2`)).then(() => script(`${BASE}../mashq/bosqich.js?v=2`)).catch((e) => { tasks = null; throw e; })); };

  /* ---------- sound: short notes, no files ---------- */
  let ac = null, mute = false;
  const tone = (f, at, len, type, vol) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .16, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len + .02); };
  const sound = (k) => { if (mute) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); ({ tap: () => tone(420, 0, .07, 'sine', .08), ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .07, .22)), no: () => { tone(294, 0, .16, 'sine', .12); tone(247, .12, .24, 'sine', .12); }, win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * .09, .34)) })[k](); } catch (e) {} };

  /* ---------- the bear and the stairs ---------- */
  const bear = (p, cls) => `<div class="z-bear ${cls || ''}" data-p="${p || 'base'}">${['', '-w', '-g', '-b'].map((x, i) => `<img class="p${i}" src="${BASE}bear${x}.webp" alt="" draggable="false">`).join('')}</div>`;
  // Bahodir: one drawn pose for each step of his way
  const POSES = ['uyat', 'gap', 'suratga', 'montaj', 'korish', 'bloger'], WAY = [I.mic, I.film, I.cut, I.heart, I.coin], STEP = ['Kameraga gapirish', 'Suratga olish', 'Montaj', 'Ko‘rishlar', 'Reklama'];
  const pose = (n) => `${BASE}b-${POSES[n]}.webp`;
  const boy = (n, cls) => `<div class="z-boy ${cls || ''}"><img src="${pose(n)}" alt="" draggable="false"></div>`;
  const wear = (b, n) => { const i = b.querySelector('img'); i.src = pose(n); if (!calm()) { i.classList.remove('z-hop'); void i.offsetWidth; i.classList.add('z-hop'); } };
  const blink = (root) => { if (calm()) return () => {}; let t = 0; const go = () => { t = setTimeout(() => { const b = root.querySelector('.z-bear[data-p=base]'); if (b) { b.dataset.p = 'blink'; setTimeout(() => { if (b.dataset.p === 'blink') b.dataset.p = 'base'; }, 130); } go(); }, 2200 + Math.random() * 2600); }; go(); return () => clearTimeout(t); };
  const H = [0, 16, 24, 32, 40, 48]; // the height of each stair, % of the picture
  /* at = the stair under the bear (0 = the ground before them), w = its width in %, x0 = where the stairs begin */
  const spot = (at, x0, w, g) => { const k = (100 - x0) / 5, c = at ? x0 + (at - .5) * k : g == null ? k / 2 : g; return Math.max(w * .42, Math.min(100 - w * .42, c)); };
  const stairs = (o) => { const x0 = o.x0 || 0, k = (100 - x0) / 5, top = o.h || H, w = o.w || 30, at = o.at || 0; return `<div class="z-st" data-x0="${x0}" data-h="${top.join()}" data-w="${w}">
      ${[1, 2, 3, 4, 5].map((i) => `<i class="s z${i}" style="font-style:normal;left:${x0 + (i - 1) * k}%;width:${k + (i < 5 ? .3 : 0)}%;height:${top[i]}%">${o.set ? o.set[i - 1] : o.lock && i > o.lock ? I.lock : o.plain ? '' : o.icons ? WAY[i - 1] : i}</i>`).join('')}
      ${o.goal ? `<div class="goal ${o.goal}" style="left:${spot(5, x0, o.gw) - o.gw / 2}%;bottom:${top[5]}%;width:${o.gw}%">${boy(5)}</div>` : o.boy != null ? '' : `<img class="fish sw" src="${BASE}fish.webp" alt="" style="right:${o.fx == null ? 1 : o.fx}%;bottom:${top[5] + (o.fy || 7)}%;width:${o.fw || 20}%">`}
      <div class="at" data-at="${at}" style="width:${w}%;left:${spot(at, x0, w, o.g) - w / 2}%;bottom:${top[at]}%">${o.boy != null ? boy(o.boy, 'z-bre') : bear(o.pose || 'base', 'z-bre')}${o.say ? `<div class="z-hm1${o.over ? ' ov1' : ''}">${o.say}</div>` : ''}</div></div>`; };
  const jump = (b) => { if (!calm()) b.querySelectorAll('img').forEach((i) => { i.classList.remove('z-hop'); void i.offsetWidth; i.classList.add('z-hop'); }); };
  // to another stair: the place changes at once and the picture catches up by a transform, so nothing is laid out on the way
  const place = (box, at, n) => { const st = box.querySelector('.z-st'), b = st && st.querySelector('.at'); if (!b) return; const a = b.getBoundingClientRect(), w = Number(st.dataset.w); b.dataset.at = at; b.style.left = `${spot(at, Number(st.dataset.x0), w) - w / 2}%`; b.style.bottom = `${st.dataset.h.split(',')[at]}%`; const z = b.getBoundingClientRect(); if (!calm() && b.animate) b.animate([{ transform: `translate(${a.left - z.left}px,${a.top - z.top}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.3,1.25,.5,1)' }); if (n != null) wear(b, n); else jump(b); };

  /* ---------- the first screen ---------- */
  function first(el, o) {
    style();
    let stop = () => {}; const step = (s) => { if (o.onStep) o.onStep(s); };
    const buy = () => `<button type="button" class="z-buy" data-z="pay"><span><b>${sum(o.som)} so‘m</b>30 kun va 1 ta demo dars</span><em>To‘lash</em></button>`;
    const intro = () => {
      stop();
      el.innerHTML = `<div class="z z-in"><div class="tt"><h1>Bahodir kameradan qo‘rqadi</h1><p>Unga yordam ber: 3 qadam, 1 daqiqa.</p></div>
        ${stairs({ at: 0, x0: 42, w: 57, boy: 0, icons: 1, g: 23, h: [0, 11, 21, 31, 41, 51], goal: 'gz', gw: 23, say: 'E-e...<br>s-salom...' })}<div class="z-floor"></div>
        <div class="z-pan"><button type="button" class="z-ink" data-z="start">${I.play}Yordam beraman</button>
        ${buy()}<div class="z-lk"><button type="button" data-z="op">Savolim bor</button><button type="button" data-z="member">Kursda o‘qiymiz</button></div></div></div>`;
      stop = () => {}; clips(); POSES.forEach((x, i) => { new Image().src = pose(i); }); ['k-qorongi', 'k-yaxshi', 'k-kesik', 'b-salom', 'b-mashq', 'b-xayr'].forEach((x) => { new Image().src = `${BASE}${x}.webp`; });
    };
    const reel = () => {
      el.innerHTML = `<div class="z z-rl"><div class="vv"><video muted playsinline webkit-playsinline autoplay preload="auto" poster="${o.reel.img}" src="${o.reel.src}"></video><button type="button" class="pl" data-z="play" aria-label="Boshlash" hidden>${I.play}</button></div>
        <div class="z-pan"><button type="button" class="z-ink" data-z="skip">Sinab ko‘rish</button><button type="button" class="z-pill" data-z="pay" style="min-height:58px;border-radius:18px;font-size:17px">To‘lash</button></div></div>`;
      const v = el.querySelector('video'), p = el.querySelector('.pl'); v.muted = true; // the attribute alone is not enough for a video put in by a script
      const go = () => { const r = v.play(); if (r) r.then(() => { p.hidden = true; }, () => { p.hidden = false; }); }; p.onclick = go; v.onended = intro; v.onerror = intro; go(); step('reel'); save('g', { seen: 1 });
    };
    el.onclick = (e) => { const b = e.target.closest('[data-z]'); if (!b) return; const k = b.dataset.z; if (o.haptic) o.haptic('light'); if (k === 'start') { sound('tap'); step('age'); o.onStart(); } else if (k === 'pay') { const v = el.querySelector('video'); if (v) v.pause(); o.onPay(); } else if (k === 'skip') { sound('tap'); intro(); } else if (k === 'op') o.onOperator(); else if (k === 'member') o.onMember(); };
    if (o.reel && !read('g').seen) reel(); else intro();
    return { stop() { stop(); el.onclick = null; const v = el.querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); } el.innerHTML = ''; }, intro };
  }

  /* ---------- the story: three steps to play, the last two to look at ---------- */
  // the two pieces of the first video lesson: he freezes; he says hello. Made early, so that they are there at the tap
  let film = null;
  const clips = () => film || (film = ['qotdi', 'salom'].map((n) => { const v = document.createElement('video'); v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.preload = 'auto'; v.poster = `${BASE}${n}.webp`; v.src = `${BASE}${n}.mp4${V}`; return v; }));
  const start = (v) => { v.muted = false; v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; const q = v.play(); if (q && q.catch) q.catch(() => {}); }); };
  const mix = (l) => { const b = l.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  function story(o) {
    const host = document.createElement('div'); host.className = 'z z-lay z-sto'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-label', 'Bahodirning yo‘li'); document.body.append(host); style(); clips();
    let timer = 0, dead = false, math = null; const wait = (f, ms) => { clearTimeout(timer); timer = setTimeout(() => { if (!dead) f(); }, ms); }, F = film;
    const buzz = (k) => { try { if (o.haptic) o.haptic(k); } catch (e) {} }, step = (s) => { if (o.onStep) o.onStep(s); }, $ = (s) => host.querySelector(s);
    const bar = (n) => `<div class="z-top"><button type="button" class="z-x" data-z="close" aria-label="Yopish">${I.x}</button><div class="z-way" role="img" aria-label="${n + 1}-qadam, jami 5 ta">${WAY.map((x, i) => `<i class="${i < n ? 'ok' : i === n ? 'on' : i > 2 ? 'no' : ''}">${i < n ? I.ok : x}</i>`).join('')}</div><button type="button" class="z-pill" data-z="pay">To‘lash</button></div>`;
    const label = (n, t) => `<div class="lv"><b>${n}. ${STEP[n - 1]}</b><span>${t}</span></div>`;
    const ask = (n, text, block) => { host.innerHTML = `<div class="z-q z-up">${bar(n - 1)}<div class="z-ask">${boy(n - 1, 'z-hd')}<div class="z-say"><span>${text}</span></div></div><div class="z-blk z${n}">${block}</div></div>`; host.scrollTop = 0; };
    // a mistake costs nothing: the bear says why and the choice goes on
    const hint = (b, text) => { b.classList.add('no', 'z-shk'); b.disabled = true; sound('no'); buzz('error'); const s = $('.z-say') || $('.z-ht'); s.innerHTML = `${bear('base')}<span>${text}</span>`; s.classList.add('hh'); };
    const cheer = (n, text) => { sound('ok'); buzz('success'); step(`q${n}`); if (text) { const s = $('.z-say'); s.classList.remove('hh'); s.innerHTML = `<span>${text}</span>`; } const w = host.querySelectorAll('.z-way i')[n - 1]; if (w) { w.className = 'ok new'; w.innerHTML = I.ok; } };
    const burst = () => { if (calm()) return; const c = ['#FFC24A', '#FF5A3C', '#4C63D2', '#1B8755', '#fff'], b = document.createElement('div'); b.className = 'z-cf'; b.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="left:${4 + Math.random() * 92}%;background:${c[i % 5]};animation-delay:${(Math.random() * .5).toFixed(2)}s;--x:${Math.round(Math.random() * 80 - 40)}px"></i>`).join(''); host.append(b); setTimeout(() => b.remove(), 2600); };

    // 1: he stands before the camera and cannot say a word
    function one() {
      host.innerHTML = `<div class="z-q z-s1"><div class="z-vid"></div>${bar(0)}<div class="sp"></div><div class="z-blk z1">${label(1, 'Oson')}<div class="z-ht"><span>Nima desin? Sen tanla!</span></div><div class="z-opt w">${mix([[1, 'Salom, men Bahodir!'], [0, 'Bilmayman, keyinroq...'], [0, 'Kamerani o‘chiring!']]).map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join('')}</div></div></div>`;
      const box = $('.z-vid'), q = $('.z-s1'), [a, b] = F; a.className = ''; b.className = 'hd'; box.append(a, b); let open = false;
      const go = () => { if (open || dead) return; open = true; clearTimeout(timer); a.pause(); q.classList.add('open'); sound('tap'); };
      a.onended = go; a.onerror = go; a.ontimeupdate = null; start(a); wait(go, 6500); box.onclick = go;
      host.querySelectorAll('.z-opt button').forEach((x) => { x.onclick = () => {
        if (q.classList.contains('say')) return; if (x.dataset.k === '0') { hint(x, /keyin/.test(x.textContent) ? 'Tomoshabin kutmaydi. Ismini aytsin!' : 'Qo‘rqma! Salomdan boshla.'); return; }
        q.classList.remove('open'); q.classList.add('say'); b.className = ''; a.className = 'hd'; let gone = false; const next = () => { if (gone || dead) return; gone = true; clearTimeout(timer); b.pause(); two(); };
        cheer(1); burst(); b.onended = next; b.onerror = () => wait(next, 700); start(b); wait(next, 6000); box.onclick = next;
      }; });
    }
    // 2: the frame
    const SHOT = [['yaxshi', ''], ['qorongi', 'Qorong‘i, yuzi ko‘rinmayapti.'], ['kesik', 'Boshi kadrga sig‘madi.']];
    function two() {
      ask(2, 'Endi suratga olamiz. Qaysi kadr yaxshi?', `${label(2, 'O‘rtacha')}<div class="z-opt t cam">${mix(SHOT).map(([k, w]) => `<button type="button" data-w="${w}"><img src="${BASE}k-${k}.webp" alt="${w || 'Yorug‘ va to‘liq kadr'}"><i></i></button>`).join('')}</div>`);
      const box = $('.z-opt'); box.querySelectorAll('button').forEach((x) => { x.onclick = () => { if (box.classList.contains('done')) return; if (x.dataset.w) { hint(x, x.dataset.w); return; } box.classList.add('done'); x.classList.add('ok'); x.insertAdjacentHTML('beforeend', `<em class="mk">${I.ok}</em>`); cheer(2, 'Yuz yorug‘ va to‘liq ko‘rinadi!'); wear($('.z-hd'), 2); wait(three, 1500); }; });
    }
    // 3: the cut, and the first sum in it
    const CUTS = [['salom', 'Salom!', 'Rolik salomdan boshlanadi.'], ['mashq', 'Tez aytish', 'O‘rtada asosiy gap bo‘ladi.'], ['xayr', 'Xayr!', 'Xayr oxirida aytiladi.']];
    function three() {
      let at = 0; const l = mix([0, 1, 2]), order = l.join() === '0,1,2' ? [2, 0, 1] : l;
      ask(3, 'Rolikni yig‘: boshi, o‘rtasi, oxiri', `${label(3, 'Qiyinroq')}<div class="z-vis z-line">${[1, 2, 3].map((n) => `<span><b>${n}</b></span>`).join('')}<u></u></div><div class="z-opt t clip">${order.map((k) => `<button type="button" data-k="${k}"><img src="${BASE}b-${CUTS[k][0]}.webp" alt=""><small>${CUTS[k][1]}</small></button>`).join('')}</div>`);
      host.querySelectorAll('.z-opt button').forEach((x) => { x.onclick = () => {
        const k = Number(x.dataset.k); if (x.classList.contains('in')) return;
        if (k !== at) { sound('no'); buzz('error'); x.classList.remove('z-shk'); void x.offsetWidth; x.classList.add('z-shk'); const s = $('.z-say'); s.classList.add('hh'); s.innerHTML = `${bear('base')}<span>${CUTS[at][2]}</span>`; return; }
        x.classList.add('in'); const s = host.querySelectorAll('.z-line span')[at]; s.innerHTML = `<img src="${BASE}b-${CUTS[k][0]}.webp" alt="">`; s.className = 'on'; sound('tap'); buzz('light'); at++;
        if (at === 3) { const L = $('.z-line'); L.style.setProperty('--w', `${L.clientWidth - 21}px`); L.classList.add('run'); const y = $('.z-say'); y.classList.remove('hh'); y.innerHTML = '<span>Rolik tayyor!</span>'; wear($('.z-hd'), 3); sound('ok'); wait(count, 1700); }
      }; });
    }
    function count() {
      const l = [10, 15, 35]; $('.z-say').innerHTML = '<span>Har bo‘lak 5 soniya. Rolik necha soniya?</span>'; $('.z-line').className = 'z-vis z-line sec'; host.querySelectorAll('.z-line span').forEach((x) => x.insertAdjacentHTML('beforeend', '<b>5</b>'));
      const box = $('.z-opt'); box.className = 'z-opt t'; box.innerHTML = l.map((n) => `<button type="button" data-n="${n}"><b class="n">${n}</b></button>`).join('');
      box.querySelectorAll('button').forEach((x) => { x.onclick = () => { if (box.classList.contains('done')) return; const ok = x.dataset.n === '15'; if (math == null) math = ok; if (!ok) { hint(x, 'Qo‘shib ko‘r: 5 + 5 + 5'); return; } box.classList.add('done'); x.classList.add('ok'); x.insertAdjacentHTML('beforeend', `<em class="mk">${I.ok}</em>`); cheer(3, '15 soniya. Zo‘r rolik!'); wait(end, 1300); }; });
    }
    // 4 and 5: seen, not played: where the way leads
    const NEXT = { 4: ['Rolikni 1 000 kishi ko‘rdi', '10 %i layk bosdi: 100 ta layk.'], 5: ['Birinchi reklama', 'Masalan, narxi 200 000, xarajati 50 000. Foydasi 150 000 so‘m.'] };
    function end() {
      save('g', { f: { g: o.group, r: 3, n: 3, a: [[2, math]] } }); step('offer');
      host.innerHTML = `<div class="z-end z-fin"><div class="sky">${bar(3)}${stairs({ at: 3, boy: 3, icons: 1, w: 33, h: [0, 9, 17, 25, 33, 41] })}<div class="z-floor"></div></div><div class="bd"><div class="ln"><h1>3 qadam tayyor!</h1><p>Keyin nima bo‘ladi? Qara!</p></div><button type="button" class="z-ink" data-z="go">Davom etish</button></div></div>`; host.scrollTop = 0;
      let done = false; const fin = () => { if (done || dead) return; done = true; clearTimeout(timer); o.onDone({ right: 3, of: 3 }); }, line = (h, p) => { const d = $('.ln'); d.innerHTML = `<h1>${h}</h1><p>${p}</p>`; d.classList.remove('z-pp'); void d.offsetWidth; d.classList.add('z-pp'); };
      const up = (n) => { place(host, n, n === 4 ? 4 : 5); const w = host.querySelectorAll('.z-way i')[n - 1]; w.className = 'on'; line(...NEXT[n]); if (n === 4) { sound('ok'); wait(() => up(5), 2300); } else { sound('win'); buzz('success'); burst(); wait(last, 3000); } };
      const last = () => { line('Bahodir bloger bo‘ldi', 'Endi farzandingiz navbati.'); if (!calm()) wait(fin, 2600); };
      $('[data-z=go]').onclick = fin; wait(() => up(4), 1100);
    }
    host.addEventListener('click', (e) => { const b = e.target.closest('[data-z]'); if (!b) return; if (b.dataset.z === 'close') { if (o.onClose) o.onClose(); } else if (b.dataset.z === 'pay') { step('early'); o.onPay(); } });
    one();
    return { el: host, back: () => false, stop() { dead = true; clearTimeout(timer); F.forEach((v) => { v.onended = v.onerror = null; v.pause(); v.remove(); }); host.remove(); } };
  }

  /* ---------- the tasks ---------- */
  function play(o) {
    if (o.kind === 'free') return story(o);
    const host = document.createElement('div'); host.className = 'z z-lay'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-label', 'Topshiriqlar');
    document.body.append(host); style();
    let timer = 0, off = blink(host), dead = false; const wait = (f, ms) => { clearTimeout(timer); timer = setTimeout(() => { if (!dead) f(); }, ms); };
    const buzz = (k) => { try { if (o.haptic) o.haptic(k); } catch (e) {} }, step = (s) => { if (o.onStep) o.onStep(s); };
    const B = window.Bosqich, done = [], me = read(o.child);
    const level = o.kind === 'level', math = o.kind === 'math', H = window.Hisob, M = math ? mathAt(o.child, o.age) : null, D = math ? (M.done && M.d ? M.d - 1 : M.d) : 0, redo = []; const T = level ? B.test(o.group, (me.f && me.f.a) || []) : null;
    const list = level ? null : math ? H.day(M.lv, D, 1 + Math.floor(Math.random() * 9999)) : B.day(me.lv || 2), N = level ? T.of : list.length;
    const bar = (i, fresh) => `<div class="z-top"><button type="button" class="z-x" data-z="close" aria-label="Yopish">${I.x}</button>${level ? `<div class="z-bar" role="progressbar" aria-valuenow="${i}" aria-valuemax="${N}"><i style="transform:scaleX(${i / N})"></i></div>` : `<div class="z-slots${math ? ' ten' : ''}" aria-label="${done.filter(Boolean).length} ta yulduz">${Array.from({ length: N }, (_, j) => I.star(done[j] ? `on${j === fresh ? ' new' : ''}` : '')).join('')}</div>`}<b style="min-width:44px;text-align:right;font-weight:800">${i >= N ? '' : `${i + 1}/${N}`}</b></div>`;
    function ask(i) {
      const q = level ? T.next() : list[i] || redo[i - N]; if (!q) return level ? found() : math ? counted() : finish();
      const c = level ? 4 : q.lv, long = q.t.length > 46, four = !q.wide && q.o.length === 4 && ((long && q.v) || /grid g3/.test(q.v)); // four in a row where the picture is tall
      host.innerHTML = `<div class="z-q z-up">${bar(i)}<div class="z-ask ${long ? 'long' : ''}">${long ? '' : bear('base')}<div class="z-say"><span>${q.t}</span></div>${long ? bear('base') : ''}</div>
        <div class="z-blk z${c}">${level ? '' : math ? `<div class="lv"><b>${i >= N ? 'Xatoni tuzatamiz' : q.kind === 's' ? 'Bloger masalasi' : q.kind === 'r' ? 'Takrorlash' : M.topic.n}</b><span>${D + 1}-kun</span></div>` : `<div class="lv"><b>${NAMES[q.lv]}</b><span>${c}-pog‘ona</span></div>`}${q.pad ? `<div class="z-vis">${q.v || '<div class="nums"><span class="qm">?</span></div>'}</div><div class="z-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'del', 0, 'ok'].map((x) => `<button type="button" data-k="${x}"${x === 'ok' ? ' class="go" aria-label="Tayyor"' : x === 'del' ? ' aria-label="O‘chirish"' : ''}>${x === 'ok' ? I.ok : x === 'del' ? I.del : x}</button>`).join('')}</div>` : `<div class="z-vis">${q.v}</div><div class="z-opt ${q.wide ? 'w' : q.o.length === 3 ? 't' : four ? 'f' : ''}">${q.o.map((x) => `<button type="button" data-z="opt">${x}</button>`).join('')}</div>`}</div></div>`;
      host.scrollTop = 0; host.querySelectorAll('.z-bear img').forEach((x) => x.classList.add('z-hop'));
      if (q.pad) { typed(q, i); return; }
      const box = host.querySelector('.z-opt'), bs = [...box.children], b = host.querySelector('.z-bear'); let shut = false;
      bs.forEach((x, j) => { x.onclick = () => {
        if (shut) return; shut = true; const ok = j === q.k;
        if (level) { x.classList.add('pick'); sound('tap'); buzz('light'); T.answer(j); if (o.onItems) o.onItems(q, ok); wait(() => ask(i + 1), 380); return; }
        if (i < N) { done[i] = ok; if (!ok && math && redo.length < 3) redo.push(Object.assign({}, q, { pad: false })); } box.classList.add('done'); bs[q.k].classList.add('ok'); bs[q.k].insertAdjacentHTML('beforeend', `<i class="mk">${I.ok}</i>`); if (o.onItems && !math) o.onItems(q, ok);
        if (ok) right(b, x, i); else { x.classList.add('no', 'z-shk'); wrong(b, box, q, i); }
      }; });
    }
    function right(b, x, i) { b.dataset.p = 'giggle'; b.querySelectorAll('img').forEach((m) => { m.classList.remove('z-hop'); void m.offsetWidth; m.classList.add('z-hop'); }); sound('ok'); buzz('success'); if (i < N) fly(x, i); wait(() => ask(i + 1), math ? 950 : 1250); }
    function wrong(b, box, q, i) {
      sound('no'); buzz('error'); b.dataset.p = 'blink'; setTimeout(() => { if (b.isConnected) b.dataset.p = 'base'; }, 500); const s = host.querySelector('.z-say span'); s.parentNode.classList.remove('z-up'); if (q.w.length > 40) s.parentNode.classList.add('ls'); s.textContent = q.w;
      box.insertAdjacentHTML('afterend', '<button type="button" class="z-ink" data-z="next">Tushundim</button>'); const nx = host.querySelector('[data-z=next]'); nx.onclick = () => { clearTimeout(timer); ask(i + 1); }; nx.scrollIntoView && nx.scrollIntoView({ block: 'nearest' });
    }
    // the answer typed on the number keys: nothing to guess from
    function typed(q, i) {
      const pad = host.querySelector('.z-pad'), f = host.querySelector('.z-vis .qm'), b = host.querySelector('.z-bear'), most = Math.max(2, String(q.r).length + 1); let t = '', shut = false; f.classList.add('fl');
      const show = () => { f.textContent = t ? H.N(Number(t)) : '?'; f.classList.toggle('on', !!t); };
      pad.onclick = (e) => { const x = e.target.closest('button'); if (!x || shut) return; const k = x.dataset.k; sound('tap'); buzz('light');
        if (k === 'del') t = t.slice(0, -1); else if (k !== 'ok') { if (t.length < most) t = t === '0' ? k : t + k; } else { if (!t) { f.classList.remove('z-shk'); void f.offsetWidth; f.classList.add('z-shk'); return; } shut = true; const ok = Number(t) === q.r; done[i] = ok; if (!ok && redo.length < 3) redo.push(Object.assign({}, q, { pad: false }));
          f.classList.add(ok ? 'v' : 'x'); if (ok) right(b, f, i); else { pad.classList.add('done'); f.innerHTML = `<s>${H.N(Number(t))}</s> ${H.N(q.r)}`; wrong(b, pad, q, i); pad.remove(); } return; }
        show(); };
    }
    // the rule of the day before its ten tasks; a parent can put another level here
    function rule() {
      const t = M.topic, H2 = H.what;
      host.innerHTML = `<div class="z-q z-up"><div class="z-top"><button type="button" class="z-x" data-z="close" aria-label="Yopish">${I.x}</button><b class="tn">Matematika</b><b style="min-width:44px"></b></div><div class="z-ask">${bear('base')}<div class="z-say"><span>${t.h}</span></div></div>
        <div class="z-blk z${M.lv} z-rule"><div class="lv"><b>${t.n}</b><span>${D + 1}-kun</span></div><div class="z-vis">${t.v}</div><p class="z-why">${t.p}</p><button type="button" class="z-ink" data-z="go">Boshlash</button><button type="button" class="z-lvb" data-z="lv">${M.lv}-bosqich: ${H2[M.lv]}, ${H.ages[M.lv]}</button></div></div>`;
      host.querySelector('[data-z=go]').onclick = () => { sound('tap'); buzz('light'); ask(0); };
      host.querySelector('[data-z=lv]').onclick = () => { const box = host.querySelector('.z-blk'); host.querySelector('.z-say span').textContent = 'Qaysi bosqich mos?'; box.innerHTML = `<div class="z-opt w z-lvs">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-n="${n}"${n === M.lv ? ' class="pick"' : ''}><i class="z${n}">${n}</i><span><b>${H2[n]}</b><small>${H.ages[n]}</small></span></button>`).join('')}</div>`;
        box.querySelectorAll('button').forEach((x) => { x.onclick = () => { const n = Number(x.dataset.n); sound('tap'); if (n !== M.lv) save(o.child, { h: Object.assign({}, me.h, { lv: n, lo: 0, hi: 0, day: '' }), n: (me.n || 0) + 1 }); swapTo(); }; }); };
    }
    const swapTo = () => { host.remove(); const n = play(o); api.el = n.el; api.back = n.back; api.stop = n.stop; if (o.onSwap) o.onSwap(n.el); };
    // ten done: the next day waits for tomorrow; two weak days go a level down, three full ones or thirty days go up
    const said = (q) => { const d = document.createElement('div'); d.innerHTML = q.v; const l = d.querySelector('.nums'); if (!l || !d.querySelector('.qm')) return q.t; return [...l.children].map((x) => (x.classList.contains('qm') ? H.N(q.r) : x.classList.contains('fr') ? [...x.children].map((y) => y.textContent).join('/') : x.textContent)).join(' ').replace(/NaN/, q.r); };
    function counted() {
      const r = done.filter(Boolean).length, h = Object.assign({ at: {} }, me.h), first = !(h.at && h.at[M.lv]) && !M.done; let lv = M.lv, moved = 0; h.at = Object.assign({}, h.at);
      if (!M.done) h.at[lv] = D + 1; h.lo = r <= 4 ? (h.lo || 0) + 1 : 0; h.hi = r === N ? (h.hi || 0) + 1 : 0;
      if (lv > 1 && (h.lo >= 2 || (first && r <= 3))) moved = -1; else if (lv < 5 && (h.hi >= 3 || h.at[lv] >= H.DAYS)) moved = 1; else if (h.at[lv] >= H.DAYS) h.at[lv] = 0;
      if (moved) { lv += moved; h.lo = h.hi = 0; if (h.at[lv] >= H.DAYS) h.at[lv] = 0; } Object.assign(h, { lv, day: today(), r }); save(o.child, { h, n: (me.n || 0) + 1 }); sound('win'); buzz('success');
      const nx = H.topic(lv, h.at[lv] || 0), rv = list.map((q, i) => `<li class="${done[i] ? 'v' : 'x'}"><b>${said(q)}</b>${q.w}</li>`).join('');
      end({ from: M.lv, to: lv, h: r === N ? 'Hammasi to‘g‘ri!' : `10 tadan ${r} tasi to‘g‘ri`, p: moved > 0 ? `Ertaga ${lv}-bosqich: ${H.what[lv].toLowerCase()}.` : moved < 0 ? `Ertaga yengilroqdan boshlaymiz: ${H.what[lv].toLowerCase()}.` : nx === M.topic ? 'Ertaga shu mavzu, biroz qiyinroq.' : `Ertaga yangi mavzu: ${nx.n.toLowerCase()}.`, btn: 'Yana bir bor', next: swapTo, second: 'Tayyor', rv });
    }
    function fly(from, i) {
      const s = host.querySelectorAll('.z-slots svg')[i]; if (!s) return; const lit = () => { s.setAttribute('class', 'on new'); };
      if (calm() || !from.animate) { lit(); return; }
      const a = from.getBoundingClientRect(), z = s.getBoundingClientRect(), f = document.createElement('div'); f.innerHTML = `<svg class="z-fly" viewBox="0 0 24 24">${STAR}</svg>`; const m = f.firstChild; host.append(m);
      const x = a.left + a.width / 2 - 22, y = a.top + a.height / 2 - 22, X = z.left + z.width / 2 - 22, Y = z.top + z.height / 2 - 22;
      m.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 }, { transform: `translate(${x}px,${y - 30}px) scale(1.7) rotate(-20deg)`, opacity: 1, offset: .3 }, { transform: `translate(${X}px,${Y}px) scale(.8) rotate(200deg)`, opacity: 1 }], { duration: 640, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = () => { m.remove(); lit(); };
    }
    function finish() {
      const r = done.filter(Boolean).length;
      let lv = me.lv || 2, up = (me.up || 0) + (r >= 4 ? 1 : r <= 2 ? -1 : 0), moved = 0; if (up >= 2 && lv < 5) { lv++; moved = 1; up = 0; } else if (up <= -2 && lv > 1) { lv--; moved = -1; up = 0; } up = Math.max(-2, Math.min(2, up));
      save(o.child, { lv, up, n: (me.n || 0) + 1, day: today(), dr: r }); sound('win'); buzz('success');
      end({ from: moved ? me.lv : lv, to: lv, h: moved > 0 ? `${lv}-pog‘onaga chiqdi!` : r === N ? 'Hammasi to‘g‘ri!' : r > 1 ? `${r} ta yulduz yig‘ildi` : 'Yaxshi mashq bo‘ldi', p: moved > 0 ? 'Endi topshiriqlar biroz qiyinroq bo‘ladi.' : moved < 0 ? 'Keyingi topshiriqlar biroz yengilroq bo‘ladi.' : up === 1 && lv < 5 ? 'Yana bir marta shunday ishlasa, keyingi pog‘onaga chiqadi.' : `Hozir ${lv}-pog‘onada mashq qilyapti.`, btn: 'Yana 5 ta topshiriq', next: () => { host.remove(); const n = play(o); api.el = n.el; api.back = n.back; api.stop = n.stop; if (o.onSwap) o.onSwap(n.el); }, second: 'Tayyor' });
    }
    function found() {
      const r = T.result(); save(o.child, { lv: r.step, up: 0, n: (me.n || 0) + 1, t: today() }); sound('win'); buzz('success'); step('level');
      const rv = T.did.map((q, i) => `<li class="${T.ans[i] === q.k ? 'v' : 'x'}"><b>${q.t}</b>${q.w}</li>`).join('');
      end({ from: 0, to: r.step, h: `${r.step}-pog‘onadan boshlaymiz`, p: `${r.of} ta topshiriqdan ${r.right} tasi to‘g‘ri. Har kungi topshiriqlar shu pog‘onadan boshlanadi va bolaga qarab o‘zgaradi.`, sm: 'Ota-onalarga: bu dasturimiz ichidagi pog‘ona. IQ raqami yoki tashxis emas.', btn: 'Bugungi 5 topshiriq', next: () => { host.remove(); const n = play(Object.assign({}, o, { kind: 'day' })); api.el = n.el; api.back = n.back; api.stop = n.stop; if (o.onSwap) o.onSwap(n.el); }, second: 'Bosh sahifa', rv });
    }
    function end(e) {
      host.innerHTML = `<div class="z-end"><div class="sky"><div class="z-top"><button type="button" class="z-x" data-z="close" aria-label="Yopish">${I.x}</button></div>${stairs({ at: e.from, w: 31, pose: 'base', fw: 17, fy: 5 })}<div class="z-floor"></div></div>
        <div class="bd"><h1>${e.h}</h1><p>${e.p}</p><button type="button" class="z-ink" data-z="again">${e.btn}</button><button type="button" class="z-ink o" data-z="close">${e.second}</button>${e.sm ? `<p class="sm">${e.sm}</p>` : ''}${e.rv ? `<details class="z-rv"><summary>Javoblar va izohlar</summary><ul>${e.rv}</ul></details>` : ''}</div></div>`;
      host.scrollTop = 0; let at = e.from; const b = host.querySelector('.z-bear');
      const climb = () => { if (at === e.to) { b.dataset.p = 'giggle'; return; } at += at < e.to ? 1 : -1; place(host, at); sound('tap'); wait(climb, 520); }; wait(climb, 420);
      host.querySelector('[data-z=again]').onclick = () => { clearTimeout(timer); off(); e.next(); };
    }
    host.addEventListener('click', (e) => { const b = e.target.closest('[data-z]'); if (!b) return; if (b.dataset.z === 'close') { if (o.onClose) o.onClose(); } });
    const api = { el: host, back: () => false, stop() { dead = true; clearTimeout(timer); off(); host.remove(); } };
    if (math) rule(); else ask(0); return api;
  }

  /* ---------- the payment window ---------- */
  const DAY = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'], MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  // the places at the nearest demo lesson, as the server counts them now; nothing is shown when it did not say
  const seats = (l) => { const x = (l || []).find((y) => y.free > 0 && y.seats > 0); if (!x) return ''; const d = new Date(Date.parse(x.starts_at) + 5 * 3600000), n = Math.min(12, x.seats), pad = (k) => String(k).padStart(2, '0'); return `<div class="z-seat"><b>Demo dars: ${d.getUTCDate()}-${MON[d.getUTCMonth()]}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}</b><span>${x.free === x.seats ? `Guruhda ${x.seats} ta joy, hammasi bo‘sh` : `${x.seats} ta joydan ${x.free} tasi bo‘sh`}</span><i aria-hidden="true">${Array.from({ length: n }, (_, i) => `<u class="${i < x.seats - x.free ? 't' : ''}"></u>`).join('')}</i></div>`; };
  // the way for the parent: at the start, afterwards, and which part gives it. A tag says honestly what is in the month
  const GIVES = [
    ['Kameraga gapirish', 'Uyaladi, to‘xtab qoladi', 'O‘zini 20 soniyada tanishtiradi', 1, 'Video dars va 20 ta tez aytish'],
    ['Suratga olish', 'Kadr qorong‘i yoki qiyshiq', 'Yorug‘ va to‘g‘ri kadr oladi', 0, 'Haqiqiy bizneslar misolida'],
    ['Montaj', 'Bo‘laklar tarqoq', 'Rolikni o‘zi yig‘adi', 0, 'Haqiqiy bizneslar misolida'],
    ['Ko‘rish va foiz', 'Sonlar zerikarli', 'Layk va foizni hisoblaydi', 1, 'Shaxsiy test, har kuni 5 topshiriq', 'Har kuni 5 daqiqa matematika'],
    ['Reklama hisobi', 'Narxni bilmaydi', 'Xarajat va foydani hisoblaydi', 1, 'Topshiriqlarda. Biznes uchun rolik kursda'],
  ];
  // o.first = { som, course, until }: the price of the first month for who pays before the last day; only when the server says so
  const firstBy = (x) => { if (!x || !(Date.parse(x.until) > Date.now())) return ''; const d = new Date(Date.parse(x.until) + 5 * 3600000); return `<p class="z-fst"><b>${d.getUTCDate()}-${MON[d.getUTCMonth()]}gacha</b> to‘lasangiz, asosiy kursning birinchi oyi ${sum(x.course)} emas, <b>${sum(x.som)} so‘m</b>.</p>`; };
  function pay(o) {
    const f = read(o.child).f, tried = !!(f && f.n);
    return {
      cls: 'zi',
      top: (done) => `<div class="z sky">${done ? stairs({ at: 1, w: 26, pose: 'giggle', fw: 17, fy: 5 }) : stairs({ at: tried ? 3 : 0, boy: tried ? 3 : 0, icons: 1, lock: 3, x0: tried ? 0 : 24, w: 24, g: 12, h: [0, 12, 19, 26, 33, 40], goal: 'gz', gw: 21 })}</div><div class="z-floor" style="background:#1C1D21"></div>`,
      start: (x) => `<div class="z"><h1>${tried ? 'Bahodir uddaladi. Endi farzandingiz navbati' : 'Kameradan qo‘rqishdan blogerlikkacha'}</h1></div>
        <p class="z-lead${o.first ? ' f' : ''}">Birinchi qadamlar uchun 30 kunlik onlayn mashq va markazda 1 ta demo dars.</p>
        <div class="z-pr"><b>${sum(x.som)} <small>so‘m</small></b><span>${x.days} kun + 1 demo dars<i>, </i><br>bir martalik to‘lov</span></div>${firstBy(o.first)}
        ${x.ways}${x.err}${x.wait}
        ${x.film ? `<div class="z"><button type="button" class="z-film" data-a="film"><img src="${o.film}" alt=""><span class="c"><span>Birinchi video dars<small>Bepul, 1 daqiqa</small></span><i>${I.play}</i></span></button></div>` : ''}
        <div class="z">${seats(o.seats)}</div>
        <div class="z z-prz"><img src="${pose(5)}" alt=""><div><small>Har oy</small><b>Oyning eng yaxshi roligi: 100 000 so‘m</b><span>Onlayn oy olgan bolalar ham qatnashadi, g‘olib bitta. ${o.reels ? 'Rolik botga yuboriladi, ustoz baho beradi.' : 'Rolik yuborish tez orada shu ilovada ochiladi.'}</span></div></div>
        <div class="z z-ba"><h2>Farzandingiz yo‘li</h2><ul>${GIVES.map(([t, a, b, on, h1, h2], i) => `<li><i class="z${i + 1}">${WAY[i]}</i><div><b>${t}</b><p class="a">${a}</p><p class="b">${I.ok}${b}</p><small class="${on ? 'on' : ''}"><em>${on ? '30 kunda' : 'Asosiy kursda'}</em>${(o.math && h2) || h1}</small></div></li>`).join('')}</ul><p class="nt">Asosiy kurs demo darsdan keyin, alohida to‘lanadi.</p></div>
        <div class="z z-lk">${x.op ? '<button type="button" data-a="operator">Savolim bor</button>' : ''}${x.member ? '<button type="button" data-a="member">Kursda o‘qiymiz</button>' : ''}<button type="button" data-a="retry">${tried ? 'Yo‘lni qayta ko‘rish' : 'Bahodirga yordam berish'}</button></div>`,
      done: '<button type="button" class="go" data-a="level" style="background:#1C1D21">Pog‘onasini topamiz</button><button type="button" class="li" data-a="demo">Demo dars kunini tanlash</button><button type="button" class="li" data-a="start">Ilovani ochish</button>',
      after(el) { if (!o._un) o._un = blink(el); },
      stop() { if (o._un) o._un(); },
    };
  }

  /* ---------- the home of the paid month ---------- */
  function home(o) {
    const m = read(o.child), lv = m.lv || 0, td = m.day === today();
    const main = !lv ? ['test', 'Pog‘onasini topish', `${esc(o.name)} uchun 12 ta topshiriq. Keyin har kungi mashqlar shunga moslanadi.`] : ['day', td ? 'Yana 5 ta topshiriq' : 'Bugungi 5 topshiriq', td ? `Bugun bajarildi: 5 tadan ${m.dr} tasi to‘g‘ri` : 'Taxminan 3 daqiqa'];
    const tile = (go, c, ic, b, t) => `<button type="button" class="z${c}" data-door="${go}">${ic}<span><b>${b}</b><small>${t}</small></span></button>`;
    return `<div class="z z-hm"><div class="z-hero"><div class="hd"><div><h1>${lv ? `${esc(o.name)}, ${lv}-pog‘ona` : 'Zinani boshlaymiz'}</h1><p>${main[2]}</p></div></div>${stairs({ at: lv, w: 29, pose: td ? 'giggle' : 'base', fw: 16, fy: 5 })}<div class="z-floor"></div><div class="ft"><button type="button" class="z-ink" data-door="${main[0]}">${main[1]}</button></div></div>
      <div class="z-tl">${tile('lessons', 3, I.film, 'Video darslar', o.film)}${tile('tw', 2, I.mic, 'Tez aytishlar', o.tw)}${tile('dz', 1, I.star('').replace('class=""', 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"'), 'Kunlik vazifa', o.dz)}${o.math ? tile('math', 4, I.calc, 'Matematika', o.math) : tile('off', 4, I.home, 'Demo dars', o.off)}</div></div>`;
  }
  window.Yol = { poses: POSES, math: mathAt, mathReady, reset() { for (const k in mem) delete mem[k]; try { Object.keys(localStorage).filter((k) => k.startsWith('pg_')).forEach((k) => localStorage.removeItem(k)); } catch (e) {} }, ready, first, play, pay, home, read, save, sync, blink, sound, setMute: (x) => { mute = x; }, _t: { stairs, seats }, parts: { bear, boy, stairs, pose, place, jump } };
})();
