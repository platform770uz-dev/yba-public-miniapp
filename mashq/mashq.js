/* Mashq: the tongue twisters and the IQ test of the children's Mini Apps (SUPER AYIQ). No build; iq.js (the questions and
   their pictures) is loaded when the test is opened. Everything lives in a shadow root, so the page's styles do not meet.
     const m = Mashq.open({ view: 'tw' | 'iq', child, haptic, audio, noAudio, onChange })   → { el, back(), stop() }
       el      the full-screen layer, already in the page;  back() → true when it went one step back inside
       audio   { twister id: url } instead of the recordings below (a preview without the network); noAudio: its note
     Mashq.read(child) → { tw: { id: stars }, iq: { a|b|c: best of 12 }, age }
   The voice is the one that Tez aytish plays (bucket tez-aytish-tts, folder ustoz/v1, the 20 studio recordings). When a
   text or a recording changes there, its file gets a new name: change it here too.
   Progress stays on the phone and in the parent's Telegram cloud. The stopwatch does not judge the speech: the child says
   whether it was clean; the daily twister with speech recognition is in ../tez-aytish/. */
(() => {
  'use strict';
  const BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  const VOICE = 'https://trxnsqpdekokqvtefxlt.supabase.co/storage/v1/object/public/tez-aytish-tts/ustoz/v1/tw-';
  const WAV = ['1-4793702ba3-44315517', '2-e23bdec125-ec881c72', '3-9e280c081f-dac363e3', '4-b12e2c7749-3df94fb1', '5-a85e7d7311-08fc9c78', '6-6eeb2042a5-9564a71b', '7-f611ea869b-d35fe7fd', '8-cf835c706c-84c272d8', '9-2169037c3d-8b59eb31', '10-f08c3015a3-f7fd0fd5', '11-0aad4c8f1d-74cfc6da', '12-ce3c98ed60-7fe78cdf', '13-21c4a90d95-78e4dbcd', '14-f9a95a0c5c-6d3baa21', '15-8cad91940b-6863c02e', '16-bd0bb1e3e3-ccc03691', '17-d8a7f14e33-4af130b3', '18-83dfdbdec4-a2841637', '19-9f44f9830c-62b7f5c7', '20-9b6ed7f332-da06ff6e'];
  const CSS = `:host{position:fixed;inset:0;z-index:40;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:#fff;color:var(--ink);font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Inter,Arial,sans-serif;-webkit-text-size-adjust:100%;color-scheme:light;
--g:#fff;--p:#fff;--ink:#0E0E10;--mut:#6E6E73;--ln:#E5E5EA;--soft:#F5F5F7;--or:#FF5A3C;--oi:#fff;--ye:#1f5fe0;--ok:#1E8E4E;--oks:#E6F5EC;--no:#C0392B;--nos:#FDECEA}
#m{max-width:480px;margin:0 auto;min-height:100%;display:flex;flex-direction:column}
*{box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;text-align:inherit;touch-action:manipulation}
button:focus-visible,a:focus-visible,label:focus-within{outline:3px solid var(--ye);outline-offset:2px}
h1,h2,h3,p{margin:0}h1,h2,h3{line-height:1.15;font-weight:800;text-wrap:balance}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;padding:10px 18px;border-radius:16px;background:var(--or);color:var(--oi);font-weight:800;font-size:17px;text-align:center;text-decoration:none}
.btn.line{background:var(--soft);color:var(--ink)}
.btn:disabled{opacity:.45}
.ic{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.ic.f{fill:currentColor;stroke:none}
.st{display:inline-flex;align-items:center;gap:5px;background:var(--soft);color:var(--ink);border-radius:16px;padding:5px 12px;font-weight:800}
.st .ic{width:18px;height:18px;color:#F0A500}
.page{flex:1;display:flex;flex-direction:column;background:var(--p)}
.head{display:flex;align-items:center;gap:10px;background:#fff;color:var(--ink);padding:8px 12px;min-height:60px;position:sticky;top:0;z-index:4}
.head h1{font-size:19px;flex:1}
.rb{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none;background:var(--soft);color:var(--ink)}
.in>*{flex-shrink:0}
.in{padding:16px;display:flex;flex-direction:column;gap:14px;flex:1}
.mut{color:var(--mut)}.sm{font-size:14px}
.li{display:flex;align-items:center;gap:12px;width:100%;padding:10px;border-radius:18px;background:var(--soft)}
.li .tx{flex:1}.li b{display:block;line-height:1.25}.li small{font-size:14px;color:var(--mut)}
.li .ic{color:var(--mut);margin-right:4px}
.li.tw{padding:12px 14px;min-height:62px}
.li .ss{display:flex;gap:1px;flex:none}.ss .ic{width:18px;height:18px;margin:0;color:var(--ln)}.ss .ic.on{color:#F0A500}
.chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px}.chips::-webkit-scrollbar{display:none}
.chips button{flex:none;min-height:44px;padding:0 16px;border-radius:22px;background:var(--soft);font-weight:700}
.chips .on{background:var(--ink);color:#fff}
.say{font-size:32px;line-height:1.3;font-weight:800;overflow-wrap:break-word;hyphens:none}
.say em{font-style:normal;color:#D63C1E}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.tm{font-size:54px;font-weight:800;line-height:1;text-align:center;font-variant-numeric:tabular-nums}
.stars{display:flex;justify-content:center;gap:6px}.stars .ic{width:56px;height:56px;color:var(--ln)}.stars .on{color:#FFB800}
.end{margin-top:auto;display:grid;gap:10px;padding-bottom:env(safe-area-inset-bottom)}
.c{text-align:center}
.note{background:var(--soft);border-radius:16px;padding:12px 14px;font-size:15px}
.pg{display:flex;gap:4px}.pg i{flex:1;height:7px;border-radius:4px;background:var(--ln)}.pg .on{background:var(--or)}.pg .dn{background:var(--ok)}
.qt{font-size:23px}
.vis{background:var(--soft);border-radius:22px;padding:16px 12px;display:flex;align-items:center;justify-content:center;min-height:128px}
.vis:empty{display:none}
.sh{width:100%;height:auto;display:block;max-width:92px}
.row{display:flex;gap:8px;align-items:center;justify-content:center;width:100%}.row>*{flex:1 1 0;max-width:84px}
.qm{display:flex;align-items:center;justify-content:center;border:3px dashed var(--or);border-radius:14px;color:var(--ink);font-weight:800;font-size:28px;width:52px;height:52px;max-width:52px!important;flex:none!important;line-height:1}
.grid{display:grid;gap:10px;width:100%}.g2{grid-template-columns:repeat(2,84px);justify-content:center}.g3{grid-template-columns:repeat(3,62px);justify-content:center;gap:8px}
.grid span{display:flex;align-items:center;justify-content:center}
.em{font-size:46px;line-height:1.15;text-align:center}
.ana{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;width:100%}.ana .em{font-size:40px}.ana i{font-style:normal;font-size:28px;font-weight:800;color:var(--mut)}.ana .dot{width:8px}.ana .sh{width:96px}.ana .mir{width:6px;height:96px;border-radius:3px;background:#8A9BBB}
.grp{display:flex;flex-wrap:wrap;gap:2px 4px;justify-content:center;width:112px}.grp i{font-style:normal;font-size:28px;line-height:1.2}.ana .grp{width:auto;flex-wrap:nowrap}.ana .grp i{color:inherit}
.nums{display:flex;flex-wrap:wrap;gap:12px;width:100%;align-items:center;justify-content:center;font-size:32px}
.n{font-size:32px}
.eqs{display:grid;gap:12px;width:100%;justify-content:center;white-space:nowrap;font-size:32px;line-height:1.2}.eqs div{display:flex;align-items:center;gap:12px}.eqs b{color:var(--mut)}
.pyr{display:grid;gap:6px;width:100%}.pyr div{display:flex;gap:6px;justify-content:center}.pyr b{flex:none;width:64px;height:46px;border-radius:10px;background:var(--p);display:flex;align-items:center;justify-content:center;font-size:24px}
.pic{width:auto;height:150px;max-width:100%}
.boxes{display:grid;gap:8px;width:100%}.boxes div{border-radius:12px;padding:10px 14px;font-size:17px;display:flex;justify-content:space-between;gap:8px}.boxes b{font-size:14px;flex:none}
.op{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.op.w{grid-template-columns:minmax(0,1fr)}
.op button{display:flex;align-items:center;justify-content:center;min-height:96px;padding:8px;border-radius:20px;border:3px solid var(--ln);background:var(--p);text-align:center}
.op.w button{min-height:58px;font-weight:700;font-size:18px}
.op .on{border-color:var(--or);background:var(--soft)}.op .ok{border-color:var(--ok);background:var(--oks)}.op .no{border-color:var(--no);background:var(--nos)}
.op .sh{max-width:74px}
.nav{position:sticky;bottom:0;background:var(--p);padding:10px 0 calc(10px + env(safe-area-inset-bottom));margin-bottom:-16px}
.ring{width:150px;height:150px;border-radius:50%;margin:4px auto 0;display:flex;align-items:center;justify-content:center;flex:none}
.ring b{width:118px;height:118px;border-radius:50%;background:var(--p);display:flex;align-items:center;justify-content:center;font-size:32px}
.sk{display:grid;gap:12px}.sk div{display:flex;flex-wrap:wrap;gap:4px 10px}.sk b{flex:1}.sk span:last-child{flex:0 0 100%;height:12px;border-radius:6px;background:var(--ln);overflow:hidden}.sk i{display:block;height:100%;background:var(--or);border-radius:6px}
details{border-top:1px solid var(--ln);padding:12px 0}summary{font-weight:700;cursor:pointer;min-height:28px}
details .op{margin:10px 0}details .op button{min-height:70px;padding:6px}
.toast{position:fixed;left:16px;right:16px;bottom:96px;max-width:440px;margin:0 auto;background:#111A2C;color:#fff;border-radius:14px;padding:12px 16px;text-align:center;z-index:30}
:host(.way){background:#FFC24A;font-family:Golos,-apple-system,BlinkMacSystemFont,Roboto,Arial,sans-serif;--ink:#1C1D21;--or:#1C1D21;--p:#FFC24A;--soft:#fff;--mut:#5A4310}
:host(.way) .head{background:#FFC24A}:host(.way) .head h1{font-size:24px;font-weight:850;letter-spacing:-.02em}:host(.way) .li.tw{border-radius:22px;padding:14px 15px;min-height:66px}:host(.way) .li b{font-weight:700}:host(.way) .chips .on{background:var(--ink)}
:host(.way) .say{font-size:36px;font-weight:850;line-height:1.14;letter-spacing:-.022em;padding:8px 0}:host(.way) .say em{color:#C22A0E}:host(.way) .btn{min-height:60px;border-radius:20px;font-weight:750;font-size:18px}:host(.way) .btn.line{background:#fff}:host(.way) .tm{font-size:84px;font-weight:900;letter-spacing:-.04em}:host(.way) .stars .ic{width:78px;height:78px;color:rgba(28,29,33,.18)}:host(.way) .stars .on,:host(.way) .st .ic{color:var(--ink)}:host(.way) h2{font-size:27px;font-weight:850;letter-spacing:-.02em}:host(.way) .ss .ic{color:#E9DCC4}:host(.way) .ss .on{color:#F0A500}
@media(max-width:350px){.say{font-size:28px}.op button{min-height:84px}.ana .em{font-size:32px}.ana i{font-size:20px}.qm{width:44px;height:44px}.grp i{font-size:24px}.grp{width:96px}.g3{grid-template-columns:repeat(3,54px)}}
@media(max-height:620px){.vis{min-height:100px}.pic{height:120px}}
@media(prefers-reduced-motion:no-preference){.pop{animation:pop .35s ease-out}@keyframes pop{0%{transform:scale(.6)}70%{transform:scale(1.12)}100%{transform:scale(1)}}}`;
  let root = null, app = null, O = {}, host = null;
  const $ = (s, el) => (el || root).querySelector(s), $$ = (s, el) => Array.from((el || root).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PATH = { back: '<path d="M15 5l-7 7 7 7"/>', sound: '<path d="M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>' };
  const FILL = { star: '<path d="M12 2.500l2.900 6.200 6.800.8-5 4.700 1.300 6.700-6-3.400-6 3.400 1.300-6.700-5-4.700 6.800-.8z"/>' };
  const ic = (n, c) => `<svg class="ic ${FILL[n] ? 'f' : ''} ${c || ''}" viewBox="0 0 24 24" aria-hidden="true">${FILL[n] || PATH[n]}</svg>`;
  // [raqam, matn, ustoz necha ms da aytadi]
  const TW = [[1, 'Togʻdan tosh tushdi.', 2080], [2, 'Soat soatiga soatlab qaradi.', 2870], [3, 'Qora-qura qoʻzilar qirda quvonib oʻtlar.', 3890], [4, 'Raʼno rasmlariga rang-barang rang tanladi.', 3610], [5, 'Kitob kitobxonlarga kerak, kitobxonlarga kitob kerak.', 4840], [6, 'Gʻani gʻildirakni gʻizillatib gʻildiratdi.', 3380], [7, 'Chori chayilgan choynakka choyni chamalab soldi.', 3570], [8, 'Turgʻun toʻrtta toʻrgʻayni toʻrga tushirdi.', 3480], [9, 'Tovuq sovuqda sovqotadimi? Sovuqda tovuq sovqotadimi?', 5180], [10, 'Oq choynakka koʻk qopqoq, koʻk choynakka oq qopqoq.', 4410], [11, 'Belbogʻini belga bogʻlab, bogʻbon bobo bogʻga bordi.', 4500], [12, 'Shokir shifokorlarning shart-sharoitini shoshilmasdan sharhladi.', 4370], [13, 'Bahodir bayroqni Botirga berdimi, Botir Bahodirga bayroqni berdimi?', 5660], [14, 'Paxta qattiqmi, taxta qattiq? Sodiq momiq paxtani terdi.', 4330], [15, 'Besh mis barkash, besh mis barkashning ichida besh ming mis barkash.', 5480], [16, 'Oʻroq oʻxshar soʻroqqa, soʻroq oʻxshar oʻroqqa.', 4410], [17, 'Koʻm-koʻk kurtak, koʻkatlar koʻklamga koʻrk koʻrsatar.', 4540], [18, 'Uchuvchi suzuvchini uchratdimi, suzuvchi uchuvchini uchratdimi?', 4670], [19, 'Temur bilan Yoʻlchi — temiryoʻlchi, temiryoʻlchiga aytib koʻr-chi.', 4870], [20, 'Darsda Nasim rasm soldi, Nasim rasmga razm soldi.', 4620]].map(([id, text, ms]) => ({ id, text, ms }));
  const MODS = [{ id: 'g', title: 'Gʻ va Oʻ', ids: [1, 6, 8, 11, 16], re: /[gGoO]ʻ/g }, { id: 'q', title: 'Q va K', ids: [3, 5, 9, 10, 17], re: /[qQkK]/g }, { id: 'sh', title: 'Sh va Ch', ids: [7, 12, 15, 18, 19], re: /[sScC]h/g }, { id: 'r', title: 'R, S va X', ids: [2, 4, 13, 14, 20], re: /[rRxX]|[sS](?!h)/g }];
  const twOf = (id) => TW.find((t) => t.id === id), modOf = (id) => MODS.find((m) => m.ids.includes(id));
  const target = (t) => Math.round(Math.max(1500, t.text.split(/[\s-]+/).filter((w) => /[a-z]/i.test(w)).length * 600, t.ms * 1.2) / 100) * 100;

  /* ---------- the memory: the phone and the parent's Telegram cloud ---------- */
  const key = (child) => `mq_${String(child || 'g').replace(/[^\w-]/g, '').slice(0, 40)}`;
  const blank = () => ({ tw: {}, iq: {}, age: '' });
  const parse = (t) => { try { return JSON.parse(t); } catch (e) { return null; } };
  const join = (s, o) => { let news = false; if (!o || typeof o !== 'object') return news; s.age = s.age || (/^[abc]$/.test(o.age) ? o.age : ''); for (const p of ['tw', 'iq']) for (const k in o[p] || {}) { const n = Math.min(p === 'tw' ? 3 : 12, Number(o[p][k]) || 0); if (n > (s[p][k] || 0)) { s[p][k] = n; news = true; } } return news; };
  const read = (child) => { const s = blank(); try { join(s, parse(localStorage.getItem(key(child)))); } catch (e) {} return s; };
  const cloud = () => { try { const w = window.Telegram && window.Telegram.WebApp; return w && w.initData && w.CloudStorage && w.isVersionAtLeast('6.9') ? w.CloudStorage : null; } catch (e) { return null; } };
  let S = blank();
  const save = () => { const t = JSON.stringify(S), c = cloud(); try { localStorage.setItem(key(O.child), t); } catch (e) {} if (c) try { c.setItem(key(O.child), t, () => {}); } catch (e) {} };
  const starsAll = () => Object.values(S.tw).reduce((a, b) => a + b, 0);
  const buzz = (k) => { try { if (O.haptic) O.haptic(k === 'tap' ? 'light' : k); } catch (e) {} };
  let toastT = 0;
  const toast = (t) => { let e = $('.toast'); if (!e) { e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); root.append(e); } e.textContent = t; clearTimeout(toastT); toastT = setTimeout(() => e.remove(), 2800); };

  /* ---------- the screens stand on each other ---------- */
  let stack = [], leave = null;
  const VIEW = {}, ON = {};
  const rise = () => { if (host) host.scrollTop = 0; };
  const go = (...v) => { stack.push(v); draw(); };
  const swap = (...v) => { stack[stack.length - 1] = v; draw(); };
  const back = () => { if (stack.length < 2) return false; stack.pop(); draw(); return true; };
  function draw() { if (leave) { leave(); leave = null; } const [name, ...a] = stack[stack.length - 1]; app.innerHTML = VIEW[name](...a); rise(); if (ON[name]) ON[name](...a); }
  const head = (t, right) => `<header class="head"><button class="rb" type="button" data-a="back" aria-label="Orqaga">${ic('back')}</button><h1>${esc(t)}</h1>${right || ''}</header>`;
  const stars = (n) => `<span class="ss">${[1, 2, 3].map((i) => ic('star', i <= n ? 'on' : '')).join('')}</span>`;
  const ring = (pct, t) => `<div class="ring pop" style="background:conic-gradient(var(--or) ${pct}%,var(--ln) 0)"><b>${t}</b></div>`;
  const ACT = { back: () => { if (!back() && O.onClose) O.onClose(); }, home: () => { if (O.onClose) O.onClose(); } };

  /* ---------- tez aytish ---------- */
  let mod = 'r';
  VIEW.tw = () => {
    const m = MODS.find((x) => x.id === mod), ids = m.ids;
    return `<div class="page">${head('Tez aytish', starsAll() ? `<span class="st">${ic('star')}${starsAll()}</span>` : '')}<div class="in"><div class="chips">${MODS.map((x) => `<button type="button" class="${x.id === mod ? 'on' : ''}" data-a="mod" data-v="${x.id}">${esc(x.title)}</button>`).join('')}</div>
      ${ids.map((id) => `<button class="li tw" type="button" data-a="twist" data-v="${id}"><span class="tx"><b>${esc(twOf(id).text)}</b></span>${stars(S.tw[id] || 0)}</button>`).join('')}</div></div>`;
  };
  ACT.mod = (v) => { mod = v; draw(); };
  ACT.twist = (v) => { if (stack[stack.length - 1][0] === 'twist') swap('twist', Number(v)); else go('twist', Number(v)); };
  const voiceOf = (id) => (O.audio ? O.audio[id] || '' : VOICE + WAV[id - 1] + '.wav');
  const mark = (id) => esc(twOf(id).text).replace(modOf(id).re, '<em>$&</em>');
  VIEW.twist = (id) => `<div class="page">${head(modOf(id).title)}<div class="in"><p class="say">${mark(id)}</p>
    ${voiceOf(id) ? `<div class="two"><button class="btn line" type="button" data-a="hear" data-v="1">${ic('sound')}Tingla</button><button class="btn line" type="button" data-a="hear" data-v=".7">${ic('sound')}Sekin</button></div>` : `<p class="note">${esc(O.noAudio || 'Avval sekin o‘qib chiq.')}</p>`}
    <div id="run" class="in" style="padding:0"></div></div></div>`;
  let mic = true; // mikrofonga ruxsat berilmasa, sekundomer usiz ishlaydi
  ON.twist = (id) => {
    const t = twOf(id), box = $('#run'), au = voiceOf(id) ? new Audio() : null, lim = target(t);
    let tick = 0, rec = null, stream = null, url = '', t0 = 0, dead = false;
    if (au) { au.preload = 'auto'; au.src = voiceOf(id); au.preservesPitch = true; }
    ACT.hear = (r) => { if (!au || t0) return; au.currentTime = 0; au.playbackRate = Number(r); const p = au.play(); if (p) p.catch(() => toast('Ovoz ochilmadi')); };
    const off = () => { if (stream) stream.getTracks().forEach((x) => x.stop()); stream = null; };
    leave = () => { dead = true; cancelAnimationFrame(tick); if (au) au.pause(); if (rec && rec.state === 'recording') { rec.onstop = null; rec.stop(); } off(); if (url) URL.revokeObjectURL(url); };
    const idle = () => { box.innerHTML = `<p class="mut">Tugmani bos, ovoz chiqarib bir marta ayt. ${(lim / 1000).toFixed(1).replace('.', ',')} soniyada aytsang, 3 yulduz.</p><div class="end"><button class="btn" type="button" id="b1">${ic('mic')}Boshladim</button></div>`; $('#b1').onclick = start; };
    const start = async () => {
      $('#b1').disabled = true; if (au) au.pause();
      if (mic && navigator.mediaDevices && window.MediaRecorder) try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); if (dead) return off(); const parts = []; rec = new MediaRecorder(stream); rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); }; rec.onstop = () => { off(); if (dead || !parts.length) return; url = URL.createObjectURL(new Blob(parts, { type: rec.mimeType })); const b = $('#mine'); if (b) b.hidden = false; }; rec.start(); } catch (e) { mic = false; rec = null; off(); }
      if (dead) return;
      t0 = performance.now();
      box.innerHTML = '<div class="tm" id="tm">0,0</div><div class="end"><button class="btn" type="button" id="b2">Aytdim</button></div>';
      const step = () => { const e = $('#tm'); if (!e || !t0) return; e.textContent = ((performance.now() - t0) / 1000).toFixed(1).replace('.', ','); tick = requestAnimationFrame(step); };
      step(); $('#b2').onclick = stop;
    };
    const stop = () => {
      const ms = performance.now() - t0; t0 = 0; cancelAnimationFrame(tick);
      if (rec && rec.state === 'recording') rec.stop();
      if (ms < t.ms * .45) { toast('Juda tez bosding. To‘liq aytib ko‘r.'); return idle(); }
      const n = ms <= lim ? 3 : ms <= lim * 1.5 ? 2 : 1, sec = (ms / 1000).toFixed(1).replace('.', ',');
      box.innerHTML = `<div class="tm">${sec}</div><button class="btn line" type="button" id="mine" ${url ? '' : 'hidden'}>${ic('sound')}O‘z ovozingni eshit</button><h2 class="c">Adashmadingmi?</h2><div class="end two"><button class="btn line" type="button" id="no">Adashdim</button><button class="btn" type="button" id="yes">Toza aytdim</button></div>`;
      $('#mine').onclick = () => { new Audio(url).play().catch(() => {}); };
      $('#no').onclick = () => { if (url) URL.revokeObjectURL(url); url = ''; idle(); toast('Hechqisi yo‘q. Sekinroq boshlab ko‘r.'); };
      $('#yes').onclick = () => done(n);
    };
    const done = (n) => {
      S.tw[id] = Math.max(S.tw[id] || 0, n); save(); buzz('success');
      const ids = modOf(id).ids, next = ids[(ids.indexOf(id) + 1) % ids.length];
      box.innerHTML = `<div class="stars pop">${[1, 2, 3].map((i) => ic('star', i <= n ? 'on' : '')).join('')}</div><h2 class="c">${n === 3 ? 'Barakalla! Tez va toza' : n === 2 ? 'Yaxshi! Yana biroz tezroq' : 'Aytding! Endi tezlashtiramiz'}</h2><div class="end"><button class="btn" type="button" data-a="twist" data-v="${next}">Keyingisi</button><button class="btn line" type="button" id="b3">Yana aytaman</button></div>`;
      $('#b3').onclick = () => { if (url) URL.revokeObjectURL(url); url = ''; idle(); };
    };
    idle();
  };

  /* ---------- IQ test ---------- */
  let iqLoad = null;
  const iqReady = () => window.IQ ? Promise.resolve() : (iqLoad = iqLoad || new Promise((ok, no) => { const s = document.createElement('script'); s.src = BASE + 'iq.js'; s.onload = ok; s.onerror = () => { iqLoad = null; no(new Error('iq')); }; document.head.append(s); }));
  const AGES = [['a', '6–8 yosh'], ['b', '9–11 yosh'], ['c', '12–14 yosh']];
  VIEW.iq = () => `<div class="page">${head('IQ test')}<div class="in"><h2 class="qt">Yoshing nechida?</h2><div class="op w">${AGES.map(([k, t]) => `<button type="button" data-a="age" data-v="${k}">${t}${S.iq[k] ? `<span class="mut sm" style="margin-left:10px">12 dan ${S.iq[k]}</span>` : ''}</button>`).join('')}</div><p class="note">12 ta topshiriq, ko‘pi rasmli. Shoshilma, vaqt chegarasi yo‘q.</p><p class="sm mut">Ota-onalarga: bu mashq testi. U qaysi ko‘nikma kuchli ekanini ko‘rsatadi, tibbiy IQ raqamini bermaydi.</p></div></div>`;
  ACT.age = (k) => { S.age = k; save(); iqReady().then(() => go('test', k), () => toast('Test yuklanmadi. Internetni tekshir.')); };
  VIEW.test = () => `<div class="page">${head('IQ test', '<span class="st" id="cnt">Mashq</span>')}<div class="in" id="tb"></div></div>`;
  ON.test = (k) => {
    const all = IQ.levels[k].q, list = all, ans = [], box = $('#tb');
    let timer = 0; leave = () => clearTimeout(timer);
    const opts = (q) => `<div class="op ${q.wide ? 'w' : ''}">${q.o.map((o) => `<button type="button">${o}</button>`).join('')}</div>`;
    const warm = () => {
      const q = IQ.practice;
      box.innerHTML = `<h2 class="qt">${q.t}</h2><div class="vis">${q.v}</div>${opts(q)}`;
      const bs = $$('.op button', box);
      bs.forEach((b, i) => { b.onclick = () => { if (i === q.k) { bs.forEach((x) => { x.disabled = true; }); b.classList.add('ok'); buzz('success'); box.insertAdjacentHTML('beforeend', '<p class="note">To‘g‘ri! Yulduz va uchburchak navbat bilan keladi. Test ham shunday: bitta javobni bosasan.</p><div class="end"><button class="btn" type="button" id="st">Testni boshlash</button></div>'); $('#st').onclick = () => ask(0); } else { b.classList.add('no'); toast('Yana bir qara: yulduzdan keyin nima kelgan edi?'); } }; });
    };
    const ask = (i) => {
      clearTimeout(timer);
      if (i >= list.length) return end();
      const q = list[i]; let pick = ans[i];
      $('#cnt').textContent = `${i + 1} / ${list.length}`;
      const pg = `<div class="pg">${list.map((_, j) => `<i class="${j < i ? 'dn' : j === i ? 'on' : ''}"></i>`).join('')}</div>`;
      const show = () => {
        box.innerHTML = `${pg}<h2 class="qt">${q.t}</h2><div class="vis">${q.mem ? '' : q.v}</div>${opts(q)}<div class="end two nav"><button class="btn line" type="button" id="pv" ${i ? '' : 'disabled'}>Orqaga</button><button class="btn" type="button" id="nx" ${pick == null ? 'disabled' : ''}>${i + 1 === list.length ? 'Tugatish' : 'Keyingisi'}</button></div>`;
        const bs = $$('.op button', box), set = () => bs.forEach((b, j) => { b.classList.toggle('on', j === pick); b.setAttribute('aria-pressed', String(j === pick)); });
        bs.forEach((b, j) => { b.onclick = () => { pick = ans[i] = j; set(); $('#nx').disabled = false; buzz('tap'); }; }); set();
        $('#pv').onclick = () => ask(i - 1); $('#nx').onclick = () => { ask(i + 1); rise(); };
      };
      if (q.mem && pick == null) {
        let n = q.mem; const paint = () => { box.innerHTML = `${pg}<h2 class="qt">Eslab qol!</h2><div class="vis">${q.v}</div><div class="tm">${n}</div>`; };
        paint(); const down = () => { timer = setTimeout(() => { if (--n > 0) { paint(); down(); } else show(); }, 1000); }; down();
      } else show();
    };
    const end = () => {
      const ok = list.map((q, i) => ans[i] === q.k), n = ok.filter(Boolean).length, sk = {};
      list.forEach((q, i) => { const x = sk[q.s] = sk[q.s] || [0, 0]; x[1]++; if (ok[i]) x[0]++; });
      S.iq[k] = Math.max(S.iq[k] || 0, n); save();
      $('#cnt').textContent = 'Natija'; buzz('success');
      const top = Object.keys(sk).sort((x, y) => sk[y][0] / sk[y][1] - sk[x][0] / sk[x][1])[0], share = n / list.length;
      box.innerHTML = `${ring(share * 100, `${n} / ${list.length}`)}<h2 class="c">${share === 1 ? 'Zo‘r! Hammasi to‘g‘ri' : share >= .7 ? 'Juda yaxshi natija!' : share >= .4 ? 'Yaxshi boshlanish!' : 'Mashq bilan o‘sadi!'}</h2>
        <p class="c mut">${n ? `Eng kuchli tomoning: ${IQ.skills[top].toLowerCase()}.` : 'Izohlarni o‘qib, yana urinib ko‘r.'}</p><div class="sk">${Object.keys(sk).map((s) => `<div><b>${IQ.skills[s]}</b><span>${sk[s][0]} / ${sk[s][1]}</span><span><i style="width:${sk[s][0] / sk[s][1] * 100}%"></i></span></div>`).join('')}</div>
        <div>${list.map((q, i) => `<details><summary>${i + 1}. ${ok[i] ? 'To‘g‘ri' : 'Boshqa javob edi'}: ${q.t}</summary>${q.v ? `<div class="vis" style="margin-top:10px">${q.v}</div>` : ''}<div class="op ${q.wide ? 'w' : ''}">${q.o.map((o, j) => `<button type="button" disabled class="${j === q.k ? 'ok' : j === ans[i] ? 'no' : ''}">${o}</button>`).join('')}</div><p>${q.w}</p></details>`).join('')}</div>
        <div class="end"><button class="btn" type="button" id="re">Yana bir marta</button><button class="btn line" type="button" data-a="home">Tayyor</button></div>`;
      const re = $('#re'); if (re) re.onclick = () => swap('test', k);
      rise();
    };
    warm();
  };

  /* ---------- open and close ---------- */
  function open(o) {
    O = o || {}; S = read(O.child); stack = [[O.view === 'iq' ? 'iq' : 'tw']];
    host = document.createElement('div'); host.setAttribute('role', 'dialog'); if (O.way) host.className = 'way'; host.setAttribute('aria-label', O.view === 'iq' ? 'IQ test' : 'Tez aytish');
    root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style><div id="m"></div>`; app = $('#m');
    app.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const f = ACT[b.dataset.a]; if (f) { buzz('tap'); f(b.dataset.v); } });
    document.body.append(host); draw();
    const me = host, c = cloud(); if (c) try { c.getItem(key(O.child), (err, t) => { if (!err && t && host === me && join(S, parse(t)) && stack.length === 1) draw(); }); } catch (e) {}
    return { el: host, back, stop() { if (leave) { leave(); leave = null; } me.remove(); if (host === me) host = null; } };
  }
  window.Mashq = { open, read };
})();
