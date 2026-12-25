/* IQ test: 3 yosh guruhi, har birida 12 savol. Test ochilganda yuklanadi.
   Savol: s = ko‘nikma, t = matn, v = rasm (HTML), o = variantlar (HTML), k = to‘g‘ri variant, w = izoh,
   mem = rasm necha soniya ko‘rinadi, wide = variantlar matn bilan. */
(function (root) {
  const C = { r: '#F0443A', b: '#2F7BE8', y: '#FFC21F', g: '#22A565', v: '#8B5CF6' };
  const pts = (n, R, r0) => Array.from({ length: n }, (_, i) => { const a = (r0 + i * 360 / n) * Math.PI / 180; return [50 + R * Math.sin(a), 50 - R * Math.cos(a)].map((x) => x.toFixed(1)).join(','); }).join(' ');
  const star = Array.from({ length: 10 }, (_, i) => { const a = i * 36 * Math.PI / 180, R = i % 2 ? 19 : 44; return [50 + R * Math.sin(a), 52 - R * Math.cos(a)].map((x) => x.toFixed(1)).join(','); }).join(' ');
  const FORM = {
    circle: '<circle cx="50" cy="50" r="38"/>', square: '<rect x="14" y="14" width="72" height="72" rx="6"/>',
    tri: '<path d="M50 12 90 84H10Z"/>', star: `<polygon points="${star}"/>`,
    p5: `<polygon points="${pts(5, 42, 0)}"/>`, p6: `<polygon points="${pts(6, 42, 0)}"/>`, p8: `<polygon points="${pts(8, 42, 22.5)}"/>`,
    p4: `<polygon points="${pts(4, 48, 45)}"/>`, arrow: '<path d="M50 10 84 50H63V90H37V50H16Z"/>',
  };
  const svg = (inner, cls, box) => `<svg class="${cls || 'sh'}" viewBox="${box || '0 0 100 100'}" aria-hidden="true">${inner}</svg>`;
  // shakl: turi, rangi, o‘lchami (0–1), burilishi, ichidagi nuqtalar soni, faqat chiziq
  const shape = (kind, c, o) => {
    const { s = 1, r = 0, dots = 0, line = 0 } = o || {}, y = kind === 'tri' ? 64 : 50;
    const paint = line ? `fill="none" stroke="${C[c]}" stroke-width="9"` : `fill="${C[c]}"`;
    const d = Array.from({ length: dots }, (_, i) => `<circle cx="${50 + (i - (dots - 1) / 2) * 17}" cy="${y}" r="6" fill="#fff"/>`).join('');
    return svg(`<g ${paint} stroke-linejoin="round" transform="translate(50 50) rotate(${r}) scale(${s}) translate(-50 -50)">${FORM[kind]}</g>${d}`);
  };
  const Q = '<span class="qm">?</span>';
  const row = (a) => `<div class="row">${a.join('')}</div>`;
  const grid = (n, a) => `<div class="grid g${n}">${a.map((x) => `<span>${x}</span>`).join('')}</div>`;
  const nums = (a) => `<div class="nums">${a.map((x) => x === '?' ? Q : `<b>${x}</b>`).join('')}</div>`;
  const em = (s) => `<span class="em">${s}</span>`;
  const big = (x) => `<b class="n">${x}</b>`;
  const group = (e, n) => `<span class="grp">${Array.from({ length: n }, () => `<i>${e}</i>`).join('')}</span>`;
  // kataklardan yig‘ilgan shakl
  const turn = (p) => p.map(([x, y]) => [-y, x]);
  const flip = (p) => p.map(([x, y]) => [-x, y]);
  const norm = (p) => { const mx = Math.min(...p.map((c) => c[0])), my = Math.min(...p.map((c) => c[1])); return p.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
  const cells = (p, c) => { const q = norm(p), w = Math.max(...q.map((x) => x[0])) + 1, h = Math.max(...q.map((x) => x[1])) + 1, z = 22; return svg(q.map(([x, y]) => `<rect x="${50 - w * z / 2 + x * z + 1}" y="${50 - h * z / 2 + y * z + 1}" width="${z - 2}" height="${z - 2}" rx="3" fill="${C[c]}"/>`).join('')); };
  const F1 = [[0, 0], [0, 1], [0, 2], [1, 2]], F2 = [[1, 0], [0, 1], [1, 1], [1, 2], [2, 0]];
  // kubiklar: h[qator][ustun] = balandlik, orqa qator birinchi
  const cubes = (h) => {
    const a = 26, b = 13, t = 28, out = [], R = h.length, K = h[0].length;
    h.forEach((line, y) => line.forEach((n, x) => { for (let z = 0; z < n; z++) {
      const cx = (x - y) * a, cy = (x + y) * b - z * t;
      out.push(`<path fill="#FFD766" d="M${cx} ${cy - b}l${a} ${b}-${a} ${b}-${a}-${b}z"/><path fill="#F29A1F" d="M${cx - a} ${cy}l${a} ${b}v${t}l-${a}-${b}z"/><path fill="#CF7410" d="M${cx + a} ${cy}l-${a} ${b}v${t}l${a}-${b}z"/>`);
    } }));
    const top = Math.min(...h.flatMap((l, y) => l.map((n, x) => (x + y) * b - (n - 1) * t))) - b - 3, bot = (R + K - 2) * b + b + t + 3;
    return `<svg class="pic" viewBox="${-R * a - 3} ${top} ${(R + K) * a + 6} ${bot - top}" aria-hidden="true"><g stroke="#7A3E00" stroke-width="1.5" stroke-linejoin="round">${out.join('')}</g></svg>`;
  };
  const doll = (body, hat, n) => svg(`<path d="M50 4 72 34H28Z" fill="${C[hat]}"/><circle cx="50" cy="62" r="33" fill="${C[body]}"/><circle cx="39" cy="54" r="4" fill="#14233F"/><circle cx="61" cy="54" r="4" fill="#14233F"/>${Array.from({ length: n }, (_, i) => `<circle cx="${50 + (i - (n - 1) / 2) * 13}" cy="76" r="4.5" fill="#fff"/>`).join('')}`);
  const house = (chim, roof, one) => { const f = (c) => one || c; return svg(`${chim ? `<rect x="${chim > 0 ? 66 : 22}" y="12" width="12" height="30" fill="${f('#CF7410')}"/>` : ''}<path d="${roof ? 'M50 10 94 48H6Z' : 'M18 24H82L94 48H6Z'}" fill="${f(C.r)}"/><rect x="16" y="46" width="68" height="46" fill="${f(C.y)}"/>${one ? '' : `<rect x="42" y="62" width="16" height="30" fill="${C.b}"/>`}`); };
  const SIL = '#5B6B86';
  const flag = (sx, sy) => svg(`<g transform="translate(50 50) scale(${sx} ${sy}) translate(-50 -50)"><rect x="24" y="10" width="7" height="82" rx="3" fill="#CF7410"/><path d="M31 14H84L68 32 84 50H31Z" fill="${C.g}"/></g>`);
  const clockGrid = (black, red) => { const P = { tl: [22, 22], tr: [78, 22], br: [78, 78], bl: [22, 78], t: [50, 22], r: [78, 50], b: [50, 78], l: [22, 50] }; return svg(`<g fill="none" stroke="#8A9BBB" stroke-width="2.5"><rect x="6" y="6" width="88" height="88" rx="6"/><path d="M35.500 6v88M64.500 6v88M6 35.500h88M6 64.500h88"/></g><circle cx="${P[black][0]}" cy="${P[black][1]}" r="10" fill="${C.b}"/><rect x="${P[red][0] - 9}" y="${P[red][1] - 9}" width="18" height="18" rx="3" fill="${C.r}"/>`); };
  const paper = (holes) => svg(`<rect x="8" y="8" width="84" height="84" rx="3" fill="#FFE9B8" stroke="#CF7410" stroke-width="3"/><path d="M50 8v84" stroke="#CF7410" stroke-width="2" stroke-dasharray="5 5"/>${holes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#14233F"/>`).join('')}`);
  const folded = `<svg class="pic" viewBox="0 0 210 100" aria-hidden="true"><rect x="8" y="8" width="84" height="84" rx="3" fill="#FFE9B8" stroke="#CF7410" stroke-width="3"/><path d="M50 8v84" stroke="#CF7410" stroke-width="2" stroke-dasharray="5 5"/><path d="M80 30C70 18 40 18 30 30m0 0 1-12m-1 12 12-1" fill="none" stroke="#2F7BE8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M108 50h22m-8-8 8 8-8 8" fill="none" stroke="#8A9BBB" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="146" y="8" width="42" height="84" rx="3" fill="#FFD98A" stroke="#CF7410" stroke-width="3"/><circle cx="159" cy="28" r="7" fill="#14233F"/></svg>`;
  const pyr = (a) => `<div class="pyr">${a.map((l) => `<div>${l.map((x) => `<b>${x}</b>`).join('')}</div>`).join('')}</div>`;
  const eq = (a) => `<div class="eqs">${a.map(([l, r]) => `<div><span>${l}</span><b>=</b><span>${r}</span></div>`).join('')}</div>`;

  const a = [
    { s: 'naqsh', t: 'Keyingisi qaysi?', v: row([shape('circle', 'r'), shape('circle', 'b'), shape('circle', 'r'), shape('circle', 'b'), shape('circle', 'r'), Q]), o: [shape('circle', 'r'), shape('circle', 'b'), shape('circle', 'y'), shape('square', 'b')], k: 1, w: 'Qizil va ko‘k navbat bilan keladi. Qizildan keyin ko‘k.' },
    { s: 'son', t: 'Olma qayerda eng ko‘p?', v: '', o: [group('🍎', 4), group('🍎', 6), group('🍎', 5), group('🍎', 3)], k: 1, w: 'Sanab chiqsak: 4, 6, 5 va 3. Eng ko‘pi 6 ta.' },
    { s: 'mantiq', t: 'Qaysi biri ortiqcha?', v: '', o: [em('🍎'), em('🍌'), em('🚗'), em('🍇')], k: 2, w: 'Olma, banan va uzum meva. Mashina meva emas.' },
    { s: 'diqqat', t: 'Xuddi shunaqasini top', v: doll('b', 'r', 2), o: [doll('b', 'y', 2), doll('r', 'b', 2), doll('b', 'r', 3), doll('b', 'r', 2)], k: 3, w: 'Tanasi ko‘k, qalpog‘i qizil, tugmasi 2 ta.' },
    { s: 'naqsh', t: 'Keyingisi qaysi?', v: row([shape('star', 'y', { s: .45 }), shape('star', 'y', { s: .72 }), shape('star', 'y'), shape('star', 'y', { s: .45 }), shape('star', 'y', { s: .72 }), Q]), o: [shape('star', 'y', { s: .45 }), shape('star', 'y', { s: .72 }), shape('star', 'y'), shape('circle', 'y')], k: 2, w: 'Kichik, o‘rtacha, katta. Endi katta yulduz keladi.' },
    { s: 'son', t: 'Qaysi son keladi?', v: nums([2, 4, 6, '?']), o: [7, 8, 9, 10].map(big), k: 1, w: 'Har safar 2 ta qo‘shiladi: 6 + 2 = 8.' },
    { s: 'mantiq', t: 'It suyak yeydi. Quyon nima yeydi?', v: `<div class="ana">${em('🐶')}<i>→</i>${em('🦴')}<i class="dot"></i>${em('🐰')}<i>→</i>${Q}</div>`, o: [em('🍕'), em('🥕'), em('🐟'), em('🍭')], k: 1, w: 'Quyon sabzi yeydi.' },
    { s: 'diqqat', t: 'Bu uyning soyasi qaysi?', v: house(1, 1), o: [house(-1, 1, SIL), house(0, 1, SIL), house(1, 1, SIL), house(1, 0, SIL)], k: 2, w: 'Mo‘risi o‘ng tomonda, tomi uchli.' },
    { s: 'naqsh', t: 'Bo‘sh joyga qaysi biri mos?', v: grid(2, [shape('circle', 'r'), shape('square', 'r'), shape('circle', 'b'), Q]), o: [shape('circle', 'b'), shape('square', 'r'), shape('tri', 'b'), shape('square', 'b')], k: 3, w: 'Pastki qator ko‘k, o‘ng ustun kvadrat. Demak, ko‘k kvadrat.' },
    { s: 'son', t: '3 ta qush bor edi. Yana 2 tasi uchib keldi. Nechta bo‘ldi?', v: `<div class="ana">${group('🐦', 3)}<i>+</i>${group('🐦', 2)}</div>`, o: [4, 5, 6, 3].map(big), k: 1, w: '3 + 2 = 5.' },
    { s: 'mantiq', t: 'Fil sigirdan katta. Sigir mushukdan katta. Eng kichigi qaysi?', v: '', o: [em('🐘'), em('🐄'), em('🐈')], k: 2, w: 'Sigir mushukdan katta, fil esa sigirdan ham katta. Eng kichigi mushuk.' },
    { s: 'diqqat', t: 'Qaysi biri rasmda yo‘q edi?', mem: 5, v: row(['🐱', '⚽', '🍓', '🚲'].map(em)), o: ['⚽', '🍓', '🎈', '🐱'].map(em), k: 2, w: 'Rasmda mushuk, to‘p, qulupnay va velosiped bor edi. Shar yo‘q edi.' },
  ];

  const b = [
    { s: 'naqsh', t: 'O‘q qaysi tomonga buriladi?', v: row([0, 90, 180, 270, 0].map((r) => shape('arrow', 'b', { r })).concat(Q)), o: [0, 90, 180, 270].map((r) => shape('arrow', 'b', { r })), k: 1, w: 'Tepa, o‘ng, past, chap va yana tepa. Keyingisi o‘ng.' },
    { s: 'son', t: 'Qaysi son keladi?', v: nums([3, 6, 9, 12, '?']), o: [13, 14, 15, 16].map(big), k: 2, w: 'Har safar 3 ta qo‘shiladi: 12 + 3 = 15.' },
    { s: 'mantiq', t: 'Ali Validan oldin keldi. Soli hammadan oldin keldi. Kim ikkinchi bo‘ldi?', v: `<div class="ana">${em('🏃')}${em('🏃')}${em('🏃')}<i class="dot"></i>${em('🏁')}</div>`, wide: 1, o: ['Ali', 'Vali', 'Soli', 'Bilib bo‘lmaydi'], k: 0, w: 'Soli birinchi. Ali Validan oldin, demak Ali ikkinchi, Vali uchinchi.' },
    { s: 'fazo', t: 'Shu shakl burildi. Qaysi biri aynan shu shakl?', v: cells(F1, 'g'), o: [cells(flip(F1), 'g'), cells(turn(F1), 'g'), cells(turn(flip(F1)), 'g'), cells([[0, 0], [1, 0], [0, 1], [1, 1]], 'g')], k: 1, w: 'Shaklni o‘ngga bursak, shunday turadi. Qolganlari ko‘zgudagidek teskari yoki boshqa shakl.' },
    { s: 'naqsh', t: 'Bo‘sh joyga qaysi biri mos?', v: grid(3, [1, 2, 3].map((d) => shape('circle', 'r', { dots: d })).concat([1, 2, 3].map((d) => shape('square', 'b', { dots: d })), [1, 2].map((d) => shape('tri', 'g', { dots: d })), Q)), o: [shape('tri', 'g', { dots: 2 }), shape('circle', 'r', { dots: 3 }), shape('tri', 'g', { dots: 3 }), shape('square', 'b', { dots: 3 })], k: 2, w: 'Pastki qatorda uchburchak, oxirgi ustunda 3 ta nuqta.' },
    { s: 'son', t: '1 ta tarvuz 3 ta olmadek og‘ir. 2 ta tarvuz nechta olmadek?', v: eq([['🍉', '🍎🍎🍎'], ['🍉🍉', '?']]), o: [4, 5, 6, 9].map(big), k: 2, w: 'Har bir tarvuz 3 ta olma: 3 + 3 = 6.' },
    { s: 'mantiq', t: 'Qaysi son ortiqcha?', v: '', o: [4, 8, 15, 12].map(big), k: 2, w: '4, 8 va 12 juft son, ular 4 ga bo‘linadi. 15 esa toq son.' },
    { s: 'fazo', t: 'Nechta kubik bor?', v: cubes([[2, 1], [1, 1]]), o: [4, 5, 6, 7].map(big), k: 1, w: 'Pastda 4 ta, ustida 1 ta: jami 5 ta.' },
    { s: 'naqsh', t: 'Keyingisi qaysi?', v: row([shape('tri', 'r'), shape('circle', 'b'), shape('circle', 'b'), shape('tri', 'r'), shape('circle', 'b'), Q]), o: [shape('tri', 'r'), shape('circle', 'r'), shape('tri', 'b'), shape('circle', 'b')], k: 3, w: 'Bitta uchburchak, keyin ikkita doira. Yana bitta doira kerak.' },
    { s: 'son', t: 'Men bir son o‘yladim. Unga 5 ni qo‘shsam, 12 bo‘ladi. Qaysi son?', v: nums(['?', '+', 5, '=', 12]), o: [6, 7, 8, 17].map(big), k: 1, w: '12 − 5 = 7. Tekshiramiz: 7 + 5 = 12.' },
    { s: 'mantiq', t: 'Hamma mushuklar baliqni yaxshi ko‘radi. Momiq mushuk. Nima aniq?', v: `<div class="ana">${em('🐈')}<i>→</i>${em('🐟')}</div>`, wide: 1, o: ['Momiq suzishni biladi', 'Momiq baliqni yaxshi ko‘radi', 'Momiq faqat baliq yeydi', 'Hech narsa aniq emas'], k: 1, w: 'Momiq ham mushuk, demak u ham baliqni yaxshi ko‘radi. Qolgani aytilmagan.' },
    { s: 'fazo', t: 'Bayroq ko‘zguda qanday ko‘rinadi?', v: `<div class="ana">${flag(1, 1)}<i class="mir"></i>${Q}</div>`, o: [flag(1, 1), flag(1, -1), flag(-1, 1), flag(-1, -1)], k: 2, w: 'Ko‘zguda o‘ng va chap almashadi, tepa va past joyida qoladi.' },
  ];

  const c = [
    { s: 'naqsh', t: 'Bo‘sh joyga qaysi biri mos?', v: grid(3, [shape('circle', 'r'), shape('square', 'b'), shape('tri', 'y'), shape('tri', 'b'), shape('circle', 'y'), shape('square', 'r'), shape('square', 'y'), shape('tri', 'r'), Q]), o: [shape('circle', 'b'), shape('circle', 'y'), shape('square', 'b'), shape('tri', 'b')], k: 0, w: 'Har qatorda uch xil shakl va uch xil rang bor. Oxirgi qatorda doira va ko‘k yetishmaydi.' },
    { s: 'son', t: 'Qaysi son keladi?', v: nums([1, 1, 2, 3, 5, 8, '?']), o: [11, 12, 13, 16].map(big), k: 2, w: 'Har bir son oldingi ikkitasining yig‘indisi: 5 + 8 = 13.' },
    { s: 'mantiq', t: 'Sovg‘a bitta qutida. Faqat bitta yozuv to‘g‘ri. Sovg‘a qayerda?', v: `<div class="boxes"><div style="background:${C.r};color:#fff">«Sovg‘a shu yerda»<b>Qizil</b></div><div style="background:${C.b};color:#fff">«Sovg‘a bu yerda emas»<b>Ko‘k</b></div><div style="background:${C.g};color:#fff">«Sovg‘a qizilda emas»<b>Yashil</b></div></div>`, wide: 1, o: ['Qizil qutida', 'Ko‘k qutida', 'Yashil qutida', 'Bilib bo‘lmaydi'], k: 1, w: 'Ko‘kda bo‘lsa, faqat yashil qutidagi yozuv to‘g‘ri. Qizilda yoki yashilda bo‘lsa, ikkita yozuv to‘g‘ri chiqadi.' },
    { s: 'fazo', t: 'Shu shakl burildi. Qaysi biri aynan shu shakl?', v: cells(F2, 'v'), o: [cells(flip(F2), 'v'), cells(turn(flip(F2)), 'v'), cells(turn(turn(flip(F2))), 'v'), cells(turn(F2), 'v')], k: 3, w: 'Faqat bittasi burilgan. Qolgan uchtasi ko‘zgudagidek teskari.' },
    { s: 'naqsh', t: 'Keyingisi qaysi?', v: row([shape('tri', 'g'), shape('p4', 'g', { line: 1 }), shape('p5', 'g'), Q]), o: [shape('p6', 'g'), shape('p5', 'g', { line: 1 }), shape('p6', 'g', { line: 1 }), shape('p8', 'g', { line: 1 })], k: 2, w: 'Burchaklar 3, 4, 5, keyin 6 ta. Ichi bo‘yalgan va bo‘sh shakllar almashadi.' },
    { s: 'son', t: 'Har bir son pastdagi ikkita sonning yig‘indisi. Tepada nima turadi?', v: pyr([['?'], [8, 7], [3, 5, 2]]), o: [13, 14, 15, 16].map(big), k: 2, w: '8 + 7 = 15.' },
    { s: 'mantiq', t: '5 ta usta 5 ta stolni 5 soatda yasaydi. 10 ta usta 10 ta stolni necha soatda yasaydi?', v: '', o: [2, 5, 10, 50].map(big), k: 1, w: 'Bitta usta bitta stolni 5 soatda yasaydi. Hamma birga ishlaydi, shuning uchun yana 5 soat.' },
    { s: 'fazo', t: 'Nechta kubik bor? Orqada yashiringanini ham sana', v: cubes([[3, 2], [2, 1]]), o: [6, 7, 8, 9].map(big), k: 2, w: 'Ustunlar balandligi 3, 2, 2 va 1: jami 8 ta.' },
    { s: 'naqsh', t: 'To‘rtinchi rasm qaysi?', v: row([clockGrid('tl', 't'), clockGrid('tr', 'l'), clockGrid('br', 'b'), Q]), o: [clockGrid('bl', 'r'), clockGrid('bl', 't'), clockGrid('tl', 'r'), clockGrid('tr', 'r')], k: 0, w: 'Doira burchakma-burchak soat bo‘yicha yuradi, kvadrat esa teskari tomonga.' },
    { s: 'son', t: 'Qaysi son keladi?', v: nums([3, 6, 12, 24, '?']), o: [30, 36, 42, 48].map(big), k: 3, w: 'Har safar 2 barobar ko‘payadi: 24 × 2 = 48.' },
    { s: 'mantiq', t: 'Kecha seshanba edi. Indinga qaysi kun bo‘ladi?', v: '', wide: 1, o: ['Chorshanba', 'Payshanba', 'Juma', 'Shanba'], k: 2, w: 'Bugun chorshanba, ertaga payshanba, indinga juma.' },
    { s: 'fazo', t: 'Qog‘ozni ikkiga buklab, bitta teshik ochdik. Yoysak, qaysi biri chiqadi?', v: folded, o: [paper([[21, 28]]), paper([[21, 28], [79, 28]]), paper([[21, 72], [79, 72]]), paper([[37, 28], [63, 28]])], k: 1, w: 'Teshik ikki qavatdan o‘tadi: chapda va o‘ngda, bir xil balandlikda.' },
  ];

  const practice = { t: 'Avval birga: bo‘sh joyga qaysi biri keladi?', v: row([shape('star', 'y'), shape('tri', 'g'), shape('star', 'y'), Q]), o: [shape('star', 'y'), shape('tri', 'g')], k: 1 };
  root.IQ = {
    skills: { naqsh: 'Naqshni topish', son: 'Sonlar', mantiq: 'Mantiq', diqqat: 'Diqqat', fazo: 'Shakl va fazo' },
    levels: { a: { age: '6–8 yosh', q: a }, b: { age: '9–11 yosh', q: b }, c: { age: '12–14 yosh', q: c } }, practice,
    _t: { norm, turn, flip, F1, F2 },
    _h: { shape, row, grid, nums, em, big, group, cells, cubes, eq, pyr, norm, turn, flip, Q }, // the pictures, for bosqich.js
  };
})(typeof window === 'undefined' ? globalThis : window);
