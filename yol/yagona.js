/* «Yagona ko‘rinish»: one look for every screen of the app (owner, 2026-12-25), on top of ./yol.js, whose bear, Bahodir, stairs
   and colours it uses. Loaded only when the answer of the server says look: 1; without it no screen changes.
     Yagona.on()                turns the look on: the class of the page and the drawn icons in place of the emoji
     Yagona.home / head / money / podium / quiz / result      the parts that the app draws differently
   Roles: Bahodir shows how a thing is done (films, camera), the bear is the child's own (its step, its sleep, its jar).
   Colours: black = the next step, coral = the payment, green = done, yellow = now, violet = a prize. */
(() => {
  'use strict';
  const BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const P = {
    up: '<path d="M21 4 3 11l6 3 3 6 9-16ZM9 14l4-3"/>',
    ok: '<path d="M5 12.5l4.500 4.500L19 7.500"/>', no: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>', star: '<path d="M12 3.200l2.600 5.600 6.100.7-4.500 4.200 1.200 6L12 16.800l-5.400 2.900 1.200-6-4.500-4.200 6.100-.7z" fill="currentColor"/>',
    paw: '<ellipse cx="12" cy="16" rx="4.600" ry="3.700" fill="currentColor"/><ellipse cx="5.800" cy="10.500" rx="1.500" ry="2" fill="currentColor"/><ellipse cx="9.800" cy="6.900" rx="1.500" ry="2.100" fill="currentColor"/><ellipse cx="14.200" cy="6.900" rx="1.500" ry="2.100" fill="currentColor"/><ellipse cx="18.200" cy="10.500" rx="1.500" ry="2" fill="currentColor"/>',
    day: '<rect x="4" y="5.500" width="16" height="15" rx="3"/><path d="M4 10.500h16M8.500 3.500v4M15.500 3.500v4"/>', cash: '<rect x="3" y="6.500" width="18" height="11" rx="2.500"/><circle cx="12" cy="12" r="2.500"/>', gift: '<rect x="4" y="9" width="16" height="11.500" rx="2"/><path d="M4 13.500h16M12 9v11.500M12 9C9.500 9 7 8 7.500 5.800S11 4.500 12 9c1-4.500 4-5.400 4.500-3.200S14.500 9 12 9z"/>',
    case: '<rect x="3" y="7" width="18" height="13" rx="2.500"/><path d="M8.500 7V5.500a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V7M3 13h18"/>', cap: '<path d="M2.500 9.500L12 5l9.500 4.500L12 14zM6.500 11.500V16c1.500 1.600 3.300 2.300 5.500 2.300s4-.7 5.500-2.300v-4.500"/>', wait: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    coin: '<circle cx="12" cy="12" r="8.500"/><path d="M12 8.200l1.150 2.400 2.600.350-1.900 1.800.480 2.600L12 14.100l-2.330 1.250.480-2.600-1.900-1.800 2.600-.350z" fill="currentColor" stroke-width="1"/>', paper: '<path d="M6 3.500h12v17l-3-2-3 2-3-2-3 2z"/><path d="M9.500 8.500h5M9.500 12.500h5"/>', bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.500 2.500h-15z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
    look: '<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>', pen: '<path d="M4.500 19.500l1-4.500L16 4.500l3.500 3.500L9 18.500z"/>', pin: '<path d="M12 21s-6.500-5.800-6.500-11a6.500 6.500 0 0 1 13 0c0 5.200-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>', card: '<rect x="3" y="5.500" width="18" height="13" rx="3"/><path d="M3 10h18"/>', home: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
    cup: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>', bag: '<path d="M5 8h14l-1.200 11.200a2 2 0 0 1-2 1.800H8.200a2 2 0 0 1-2-1.800z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>', fire: '<path d="M12 3c.5 3.500 5.500 5.500 5.500 10.500a5.500 5.500 0 0 1-11 0c0-2 1-3.300 2-4.300.3 1.500 1 2.200 1.800 2.500C10 8.500 10.500 5.500 12 3z"/>',
    key: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 9h.01M12 9h.01M15.500 9h.01M8.500 13h.01M12 13h.01M15.500 13h.01"/>', phone: '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', bars: '<path d="M5 20v-6M12 20V9M19 20V4"/>', bulb: '<path d="M9 18h6M10 21h4M8.500 15a6 6 0 1 1 7 0c-.5.500-.7 1.200-.7 1.800H9.200c0-.6-.2-1.300-.7-1.800z"/>',
    man: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', film: '<rect x="3" y="6.500" width="12.500" height="11" rx="3"/><path d="M15.500 11l5-3v8l-5-3z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', ear: '<path d="M4.500 15v-3a7.500 7.500 0 0 1 15 0v3"/><rect x="3.500" y="14" width="4" height="6" rx="2"/><rect x="16.500" y="14" width="4" height="6" rx="2"/>', scarf: '<path d="M5 6.500c4 2.500 10 2.500 14 0v4c-4 2.500-10 2.500-14 0zM8 11.500V20h4.500v-7.500"/>',
    cam: '<rect x="3" y="6.500" width="12.500" height="11" rx="3"/><path d="M15.500 11l5-3v8l-5-3z"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2.500"/><path d="M8.500 7.500h7M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 16.500h.01M12 16.500h.01M15.500 16.500h.01"/>', plus: '<path d="M12 5v14M5 12h14"/>', warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.500M12 17.300h.01"/>', new: '<path d="M12 4v4M12 16v4M4 12h4M16 12h4M6.500 6.500l2.500 2.500M15 15l2.500 2.500M17.500 6.500L15 9M9 15l-2.500 2.500"/>', lock: '<rect x="5.500" y="10.500" width="13" height="9.500" rx="2.500" fill="currentColor"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>',
  };
  // the picture and the colour (1 green, 2 yellow, 3 coral, 4 blue, 5 violet) that stand in the place of an emoji
  const E = { '✅': ['ok', 1], '✓': ['ok', 1], '❌': ['no', 3], '⭐': ['star', 2], '🌟': ['star', 2], '🐻': ['paw', 3], '📅': ['day', 4], '💵': ['cash', 1], '💸': ['cash', 1], '💰': ['coin', 2], '🪙': ['coin', 2], '🎁': ['gift', 5], '💼': ['case', 4], '🎓': ['cap', 4], '⏳': ['wait', 2], '⌛': ['wait', 2], '🧾': ['paper', 4], '🔔': ['bell', 2], '🔎': ['look', 2], '📝': ['pen', 4], '📍': ['pin', 3], '💳': ['card', 1], '🏫': ['home', 4], '🏆': ['cup', 5], '🧣': ['scarf', 3], '🛍': ['bag', 5], '🔥': ['fire', 3], '🔢': ['key', 4], '📱': ['phone', 4], '📊': ['bars', 4], '💡': ['bulb', 2], '👩‍🏫': ['man', 4], '👩': ['man', 4], '👤': ['man', 4], '🏅': ['cup', 2], '🎬': ['film', 3], '🎧': ['ear', 4], '🎥': ['film', 3], '🎤': ['mic', 3], '🎙': ['mic', 3], '🎉': ['star', 2], '➗': ['calc', 4], '➕': ['plus', 0], '✏': ['pen', 4], '⚠': ['warn', 3], '🆕': ['new', 1], '🎯': ['star', 3] };
  const KEYS = Object.keys(E).sort((a, b) => b.length - a.length), RX = new RegExp(`(${KEYS.join('|')})\\uFE0F?\\s?`, 'gu');
  const i = (name, tone) => `<i class="ui${tone ? ` c${tone}` : ''}">${S(P[name] || '')}</i>`;
  function paint(node) { // one text: its emoji become drawings
    const t = node.nodeValue, el = node.parentElement; RX.lastIndex = 0; if (!t || !el || !RX.test(t) || el.closest('script,style,textarea,.keep')) return;
    const f = document.createElement('template'); let first = null; f.innerHTML = esc(t).replace(RX, (m, k, at) => { const [n, c] = E[k]; if (first === null) first = !esc(t).slice(0, at).trim() ? c : 0; return i(n, c); });
    const lead = first !== null && first !== 0 && !node.previousSibling && el.matches('p,h3,.it b'); // an emoji that opens a line: the line gets its place for the drawing
    if (el.matches('.ico')) { el.classList.add(`c${E[(t.match(RX) || ['🔔'])[0].replace(/\uFE0F|\s/g, '')] ? E[t.match(RX)[0].replace(/\uFE0F|\s/g, '')][1] : 2}`); }
    node.replaceWith(f.content); if (lead) { el.classList.add('ul'); if (el.matches('p')) { const s = document.createElement('span'); while (el.childNodes.length > 1) s.append(el.childNodes[1]); el.append(s); } }
  }
  function swap(root) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode); l.forEach(paint); }
  let eye = null;
  function on() {
    document.body.classList.add('uni'); if (eye) return; swap(document.body);
    eye = new MutationObserver((l) => l.forEach((m) => { if (m.type === 'characterData') paint(m.target); else m.addedNodes.forEach((n) => { if (n.nodeType === 3) paint(n); else if (n.nodeType === 1 && !n.matches('script,style')) swap(n); }); }));
    eye.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  const Y = () => window.Yol.parts;
  /* the home of a pupil and of a trial: the child's bear on the stair of its level. o: { name, bear, level, skills [icon, name], need, points, prize, state: sleep | up | shut, why, dz { t, s, lock }, tiles, strip, money, body } */
  function home(o) {
    const now = o.skills[o.level - 1], next = o.skills[o.level];
    return `<div class="z u-hm">${o.strip || ''}
      <div class="z-hero"><div class="hd"><div><h1>${esc(o.name)}: ${o.level}-daraja</h1><p>${esc(now[1])}. ${next ? `Yana ${o.need} ball, va ${esc(next[1].toLowerCase())}.` : 'Eng yuqori daraja!'}</p></div></div>
        ${Y().stairs({ at: o.level, w: 27, pose: o.state === 'up' ? 'giggle' : 'blink', set: o.skills.map((x) => S(P[x[0]])), h: [0, 20, 29, 38, 47, 56], fw: 15, fy: 4, say: o.state === 'up' ? 'Zo‘r!' : 'Zzz...', over: 1 })}<div class="z-floor"></div>
        <div class="ft"><button type="button" class="z-ink${o.dz.lock ? ' o' : ''}" id="dzBtn"><span><b>${o.dz.t}</b><small>${o.dz.s}</small></span>${S(P[o.dz.icon])}</button></div></div>
      ${o.mid || ''}${o.math ? `<button type="button" class="u-mt z4" id="mathBtn">${S(P.calc)}<span><b>Matematika</b><small>${o.math}</small></span>${S('<path d="M9 5l7 7-7 7"/>')}</button>` : ''}${o.tez ? `<button type="button" class="u-mt z5" id="tezBtn">${S(P.mic)}<span><b>Dars uyga vazifasi</b><small id="tezText">${o.tez}</small></span>${S('<path d="M9 5l7 7-7 7"/>')}</button>` : ''}
      <div class="z-tl">${o.tiles.map(([k, c, ico, t, s, attr]) => `<button type="button" class="z${c}" ${attr || `data-qa="${k}"`}>${S(P[ico])}<span><b>${t}</b><small>${s}</small></span></button>`).join('')}</div>${o.reel || ''}</div>${o.body || ''}`;
  }
  // the head of a screen: its name beside who it is about, standing on the black line
  const head = (t, s, who) => `<div class="z u-hd${who ? '' : ' no'}"><div class="tt"><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div>${who == null || who === '' ? '' : `<div class="wh">${typeof who === 'number' ? Y().boy(who) : Y().bear(who)}</div>`}</div>`;
  const sum = (n) => String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  // the money of the family (its jar) and the coins of the child
  const money = (o) => `<div class="u-som z${o.bal < 0 ? 3 : 1}"><div class="rw"><div><small>O‘qish uchun balans</small><strong>${o.bal < 0 ? '−' : ''}${sum(o.bal)} <em>so‘m</em></strong><p>${o.bal < 0 ? 'Qarz: to‘lov kerak' : o.own > 0 ? `Shundan ${sum(o.own)} so‘m onlayn oy va demo dars uchun` : 'O‘qish oylari shu balansdan yechiladi'}</p></div><img src="${BASE}../obuna/img/jar-${o.bal <= 0 ? 'empty' : o.bal < 300000 ? 'low' : 'full'}.webp" alt=""></div>${o.pay ? '<button type="button" id="topUp">Payme orqali to‘lash</button>' : ''}</div>
    <div class="u-som z2"><div class="rw"><div><small>${esc(o.name)} yiqqan tanga</small><strong>${sum(o.coins)} <em>tanga</em></strong><p>${sum(o.som)} so‘m. 1 tanga ${o.rate} so‘m</p></div><i class="cn">${S(P.coin)}</i></div>${o.coins > 0 ? '<button type="button" id="c2m">Balansga o‘tkazish</button>' : '<button type="button" id="shopBtn2">Do‘kon tez orada</button>'}</div>`;
  // the first three on the stairs of the rating, the rest under them
  const podium = (l) => { const t = [l[1], l[0], l[2]], c = [2, 3, 1], n = [2, 1, 3]; return `<div class="z u-pd"><div class="u-pr">${t.map((x, k) => (x ? `<div class="${x.me ? 'me' : ''}"><b>${esc(x.name)}</b><small>${x.points} ball</small></div>` : '<div></div>')).join('')}</div><div class="u-ps">${t.map((x, k) => `<i class="z${c[k]} n${n[k]}">${n[k]}</i>`).join('')}</div><div class="z-floor"></div></div>`; };
  const row = (x) => `<div class="it ${x.me ? 'me' : ''}"><em class="u-n">${x.place}</em><div class="t"><b>${esc(x.name)}${x.me ? ' (siz)' : ''}</b></div><span class="v">${x.points} ball</span></div>`;
  // the test after a film, asked by the bear like every task
  const quiz = (o) => `<div class="z z-q z-up"><div class="z-top"><button type="button" class="z-x" data-a="back" aria-label="Orqaga">${S(P.no)}</button><div class="u-dots" role="img" aria-label="${o.i + 1}-savol, jami ${o.of} ta">${Array.from({ length: o.of }, (_, k) => `<i class="${k < o.i ? (o.marks[k] ? 'ok' : 'no') : k === o.i ? 'on' : ''}">${k < o.i ? S(P[o.marks[k] ? 'ok' : 'no']) : k + 1}</i>`).join('')}</div><span style="width:44px"></span></div>
    <div class="z-ask ${o.q.length > 46 ? 'long' : ''}">${o.q.length > 46 ? '' : Y().bear('base')}<div class="z-say"><span>${esc(o.q)}</span></div>${o.q.length > 46 ? Y().bear('base') : ''}</div>
    <div class="z-blk z${o.i % 5 + 1}"><div class="lv"><b>${o.n}-dars testi</b><span>${o.i + 1}/${o.of}</span></div><div class="z-vis"></div><div class="z-opt w">${o.a.map((x) => `<button class="qo" type="button">${esc(x)}</button>`).join('')}</div></div></div>`;
  const result = (o) => `<div class="z z-end u-rs"><div class="sky"><div class="z-top"><button type="button" class="z-x" data-a="back" aria-label="Yopish">${S(P.no)}</button></div><div class="u-big"><b>${o.right}<small>/${o.of}</small></b>${Y().bear(o.ok ? 'giggle' : 'base')}</div><div class="z-floor"></div></div>
    <div class="bd"><h1 role="status">${o.h}</h1><p>${o.p}</p>${o.task ? `<div class="u-task z5">${S(P.film)}<span><b>Endi navbat senga!</b>${esc(o.task)}</span></div>` : ''}
    ${o.ok ? '<button class="z-ink" type="button" data-a="back">Tayyor</button>' : '<button class="z-ink" type="button" data-a="again">Videoni qayta ko‘rish</button><button class="z-ink o" type="button" data-a="retry">Testni qayta topshirish</button>'}
    <details class="z-rv"><summary>Savollar</summary><ul>${o.list.map((q, k) => `<li class="${o.marks[k] ? 'v' : 'x'}"><b>${esc(q)}</b></li>`).join('')}</ul></details></div></div>`;
  /* «Oyning eng yaxshi roligi». o: { som, max, until, left, mine [{ n, at, m }], last { label, name, avg } } */
  const MK = ['Nutq', 'Kadr', 'Montaj'], one = (n) => (Math.round(n * 10) / 10).toFixed(1).replace('.', ','), mean = (m) => (m[0] + m[1] + m[2]) / 3;
  const marks = (m) => `<div class="u-mk">${MK.map((t, k) => `<div><p><small>${t}</small><b>${m[k]}</b></p><i class="z${[1, 2, 3][k]}"><u style="width:${m[k] * 20}%"></u></i></div>`).join('')}</div>`;
  const reelBest = (l) => Math.max(0, ...l.filter((x) => x.m).map((x) => mean(x.m)));
  const reelCard = (o) => { const b = reelBest(o.mine), w = o.mine.filter((x) => !x.m).length; return `<div class="z"><button type="button" class="z-prz u-rl" id="reelBtn"><img src="${BASE}b-bloger.webp" alt=""><div><small>Har oy</small><b>Eng yaxshi rolik: ${sum(o.som)} so‘m</b><span>${b ? `Eng yaxshi bahosi ${one(b)}${w ? `, yana ${w} tasini ustoz ko‘ryapti` : ''}` : w ? 'Rolik ustozda, bahosi shu yerga chiqadi' : 'Rolik yuboring, ustoz baho beradi'}</span></div></button></div>`; };
  const reelRow = (x, day) => `<div class="u-rr"><div class="hd"><span><b>№${x.n}</b><small>${day(x.at)}</small></span>${x.m ? `<strong>${one(mean(x.m))}</strong>` : `<em>${S(P.wait)}Ustoz ko‘ryapti</em>`}</div>${x.m ? marks(x.m) : ''}</div>`;
  const reelSheet = (o, day) => `<div class="z u-rs2"><div class="u-hd"><div class="tt"><h1>${sum(o.som)} so‘m</h1><p>Oyning eng yaxshi roligi uchun</p></div><div class="wh">${Y().boy(5)}</div></div>
    <ol class="u-st">${[[P.film, 3, 'Rolik oling', 'Telefon tik, 60 soniyagacha'], [P.up, 4, 'Botga yuboring', 'Tugmani bossangiz, bot chatida video so‘raydi'], [P.star, 2, 'Ustoz baholaydi', 'Nutq, kadr va montajga 1 dan 5 gacha']].map(([ic, c, t, d]) => `<li><i class="z${c}">${S(ic)}</i><span><b>${t}</b>${d}</span></li>`).join('')}</ol>
    <button type="button" class="z-ink" id="reelGo"${o.left ? '' : ' disabled'}>${o.left ? 'Rolik yuborish' : 'Bu oy hammasi yuborildi'}</button>
    <p class="nt">${day(o.until, 1)} oxirigacha${o.left ? `, bu oy yana ${o.left} ta yuborsa bo‘ladi` : ''}. O‘rtacha bahosi eng yuqori bola yutadi, g‘olib bitta.</p>
    ${o.mine.length ? `<h3>Yuborilganlar</h3>${o.mine.slice().reverse().map((x) => reelRow(x, day)).join('')}` : ''}
    ${o.last ? `<div class="u-lw">${S(P.cup)}<span>${esc(o.last.label)[0].toUpperCase()}${esc(o.last.label).slice(1)} g‘olibi: <b>${esc(o.last.name)}</b>, bahosi ${one(o.last.avg)}</span></div>` : ''}</div>`;
  window.Yagona = { on, reelCard, reelSheet, marks, one, home, head, money, podium, row, quiz, result, icon: i, swap };
})();
