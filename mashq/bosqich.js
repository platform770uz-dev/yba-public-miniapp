/* Bosqich: the five steps of the tasks. Loaded after iq.js, whose pictures it uses.
     Bosqich.free[a|b|c]          three easy questions of an age group (not used since the story of Bahodir in ../yol/yol.js; kept for the tests)
     Bosqich.peek                 one task of the last step, shown behind a lock
     Bosqich.task(step, R, not)   one task of a step (1–5): { id, lv, s, t, v, o, k, w, wide }; not = kinds (ids) to leave out
     Bosqich.test(age, seen)      the test after the payment: { next() → task | null, answer(ok), result() → { step, right, of } }
     Bosqich.day(step, R)         five tasks: one easier, three of the step, one harder
   Most tasks are made on the spot from numbers and shapes, so they do not run out; the right answer follows from how the
   task is made. The steps are our own order of difficulty, not a measured scale and not an IQ figure. */
(function (root) {
  const IQ = root.IQ, { shape, row, grid, nums, em, big, group, cells, cubes, eq, pyr, norm, turn, flip, Q } = IQ._h;
  const rnd = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const int = (R, a, b) => a + Math.floor(R() * (b - a + 1)), one = (R, l) => l[Math.floor(R() * l.length)];
  const mix = (R, l) => { const b = l.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const K = ['circle', 'square', 'tri', 'star'], CL = ['r', 'b', 'y'];
  const NK = { circle: 'doira', square: 'kvadrat', tri: 'uchburchak', star: 'yulduz' }, NC = { r: 'qizil', b: 'ko‘k', y: 'sariq' };
  const cap = (s) => s[0].toUpperCase() + s.slice(1), sh = ([k, c, d]) => shape(k, c, d ? { dots: d } : undefined), nm = ([k, c]) => `${NC[c]} ${NK[k]}`;
  // right first, then the wrong ones; doubles go, the order is mixed
  const put = (R, x, right, wrong, show) => {
    const seen = new Set([JSON.stringify(right)]), list = [right];
    for (const w of wrong) { const j = JSON.stringify(w); if (!seen.has(j)) { seen.add(j); list.push(w); } }
    const l = mix(R, list.slice(0, x.n || 4)); return Object.assign(x, { o: l.map(show), k: l.indexOf(right), a: l });
  };
  const near = (R, n, min, more) => (more || []).concat(mix(R, [n - 1, n + 1, n + 2, n - 2, n + 3])).filter((v) => v !== n && v >= min);
  const plus = (d) => (d > 0 ? `Har safar ${d} ta qo‘shiladi` : `Har safar ${-d} ta kamayadi`);

  const G = {
    /* 1: sees it at once */
    a1: (R) => { const [e, w] = one(R, [['❤️', 'layk'], ['🎤', 'mikrofon'], ['🎬', 'rolik'], ['📱', 'telefon'], ['🌟', 'yulduz']]), n = int(R, 2, 6); return put(R, { s: 'son', t: `Nechta ${w} bor?`, v: group(e, n), w: `Sanab chiqsak, ${n} ta.` }, n, near(R, n, 1), big); },
    a2: (R) => { const [p, q] = mix(R, K), [c, d] = mix(R, CL), A = [p, c], B = [q, d]; return put(R, { s: 'naqsh', t: 'Keyingisi qaysi?', v: row([A, B, A, B, A].map(sh).concat(Q)), w: `${cap(nm(A))} va ${nm(B)} navbat bilan keladi. Endi ${nm(B)}.` }, B, [A, [p, d], [q, c]], sh); },
    a3: (R) => { const k = one(R, K), [c, d] = mix(R, CL), n = int(R, 1, 3), m = n === 3 ? 2 : n + 1, A = [k, c, n]; return put(R, { s: 'diqqat', t: 'Xuddi shunaqasini top', v: `<div style="width:96px">${sh(A)}</div>`, w: `${cap(nm(A))}, ichida ${n} ta nuqta.` }, A, [[k, d, n], [k, c, m], [one(R, K.filter((x) => x !== k)), c, n]], sh); },
    a4: (R) => { const k = one(R, K), c = one(R, CL), up = R() < .5, z = [.38, .58, .78, 1]; return put(R, { s: 'diqqat', t: up ? 'Eng kattasi qaysi?' : 'Eng kichigi qaysi?', v: '', w: up ? 'Qolgan uchtasi kichikroq.' : 'Qolgan uchtasi kattaroq.' }, up ? 1 : .38, z, (s) => shape(k, c, { s })); },
    a5: (R) => { const [p, q] = mix(R, K), c = one(R, CL), k = int(R, 0, 3), a = [0, 1, 2, 3].map((i) => (i === k ? [q, c] : [p, c])); return { s: 'mantiq', t: 'Qaysi biri boshqacha?', v: '', o: a.map(sh), k, a, same: 1, w: `Uchtasi ${NK[p]}, bittasi ${NK[q]}.` }; },
    /* 2: one small rule */
    b1: (R) => { const k = mix(R, K), c = mix(R, CL), A = [k[0], c[0]], B = [k[1], c[1]], C = [k[2], c[2]], tri = R() < .5, seq = tri ? [A, B, C] : [A, A, B], n = int(R, 4, 5), at = seq[n % 3]; return put(R, { s: 'naqsh', t: 'Keyingisi qaysi?', v: row(Array.from({ length: n }, (_, i) => sh(seq[i % 3])).concat(Q)), w: `Tartib shunday: ${seq.map(nm).join(', ')}. Keyin yana boshidan. Endi ${nm(at)}.` }, at, [A, B, C, [k[0], c[1]], [k[1], c[0]]], sh); },
    b2: (R) => { const [e, w] = one(R, [['❤️', 'layk'], ['💬', 'izoh'], ['🔔', 'obunachi'], ['🎬', 'rolik']]), a = int(R, 2, 5), b = int(R, 1, 4); return put(R, { s: 'son', t: `${a} ta ${w} bor edi. Yana ${b} tasi qo‘shildi. Hammasi nechta?`, v: `<div class="ana">${group(e, a)}<i>+</i>${group(e, b)}</div>`, w: `${a} + ${b} = ${a + b}.` }, a + b, near(R, a + b, 1), big); },
    b3: (R) => { const d = one(R, [1, 2, 5, 10, -1]), s = d < 0 ? int(R, 7, 10) : d === 10 ? 10 : d * int(R, 1, 3), n = s + d * 3; return put(R, { s: 'son', t: 'Qaysi son keladi?', v: nums([s, s + d, s + 2 * d, '?']), w: `${plus(d)}: ${n - d} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${n}.` }, n, near(R, n, 0, [n + d, n - d]), big); },
    b4: (R) => { const S = [['meva', '🍎🍌🍇🍓🍐🍊'], ['hayvon', '🐶🐱🐰🐻🐮🐷'], ['transport', '🚗🚌🚲🚂🚁🚚'], ['bloger jihozi', '🎤🎥🎧📱💡💻']].map(([n, x]) => [n, Array.from(x)]), [A, B] = mix(R, S), k = int(R, 0, 3), l = mix(R, A[1]).slice(0, 3); l.splice(k, 0, one(R, B[1])); return { s: 'mantiq', t: 'Qaysi biri ortiqcha?', v: '', o: l.map(em), k, a: l, w: `Qolgan uchtasi ${A[0]}, bunisi esa ${B[0]}.` }; },
    b5: (R) => { const [e, w] = one(R, [['❤️', 'layk'], ['💬', 'izoh'], ['🔔', 'obunachi'], ['🌟', 'yulduz']]), m = int(R, 5, 8); return put(R, { s: 'son', t: `Qayerda ${w} eng ko‘p?`, v: '', w: `Sanab chiqsak, eng ko‘pi ${m} ta.` }, m, [m - 1, m - 2, m - 3], (n) => group(e, n)); },
    b6: (R) => { const [p, q] = mix(R, K), [c, d] = mix(R, CL); return put(R, { s: 'naqsh', t: 'Bo‘sh joyga qaysi biri mos?', v: grid(2, [sh([p, c]), sh([q, c]), sh([p, d]), Q]), w: `Pastki qator ${NC[d]}, o‘ng ustunda ${NK[q]}. Demak, ${nm([q, d])}.` }, [q, d], [[p, d], [q, c], [one(R, K.filter((x) => x !== p && x !== q)), d]], sh); },
    b7: (R) => { const a = int(R, 2, 6), b = int(R, 2, 6), n = a + b; return put(R, { s: 'blog', t: `Rolikning birinchi bo‘lagi ${a} soniya, ikkinchisi ${b} soniya. Jami necha soniya?`, v: nums([a, '+', b, '=', '?']), w: `${a} + ${b} = ${n} soniya.` }, n, near(R, n, 1), big); },
    /* 3: a rule and a bit of counting */
    c7: (R) => { const m = int(R, 3, 4), n = int(R, 4, 9); return put(R, { s: 'blog', t: `Rolikda ${m} ta bo‘lak bor, har biri ${n} soniya. Rolik necha soniya?`, v: nums(Array(m).fill(n).flatMap((x, i) => (i ? ['+', x] : [x]))), w: `${m} × ${n} = ${m * n} soniya.` }, m * n, near(R, m * n, 1, [m * n + n, m * n - n]), big); },
    c8: (R) => { const T = one(R, [20, 30, 40, 60]), a = int(R, 6, T - 5); return put(R, { s: 'blog', t: `Rolik ${T} soniya bo‘lishi kerak. ${a} soniyasi tayyor. Yana necha soniya olamiz?`, v: '', w: `${T} − ${a} = ${T - a} soniya.` }, T - a, near(R, T - a, 1, [T - a + 10]), big); },
    c1: (R) => { const d = one(R, [3, 4, 6, 7, -2, -3]), s = d < 0 ? int(R, 20, 30) : int(R, 1, 9), n = s + d * 4; return put(R, { s: 'son', t: 'Qaysi son keladi?', v: nums([0, 1, 2, 3].map((i) => s + i * d).concat('?')), w: `${plus(d)}: ${n - d} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${n}.` }, n, near(R, n, 0), big); },
    c2: (R) => { const a = int(R, 3, 9), x = int(R, 4, 11), m = R() < .5; return put(R, { s: 'son', t: m ? `Men bir son o‘yladim. Undan ${a} ni ayirsam, ${x} qoladi. Qaysi son?` : `Men bir son o‘yladim. Unga ${a} ni qo‘shsam, ${x + a} bo‘ladi. Qaysi son?`, v: m ? nums(['?', '−', a, '=', x]) : nums(['?', '+', a, '=', x + a]), w: m ? `${x} + ${a} = ${x + a}. Tekshiramiz: ${x + a} − ${a} = ${x}.` : `${x + a} − ${a} = ${x}. Tekshiramiz: ${x} + ${a} = ${x + a}.` }, m ? x + a : x, near(R, m ? x + a : x, 0, [m ? Math.abs(x - a) : x + 2 * a]), big); },
    c3: (R) => { const [A, B, na, nb] = one(R, [['🍉', '🍎', 'tarvuz', 'olma'], ['🐘', '🐄', 'fil', 'sigir'], ['🍍', '🍋', 'ananas', 'limon']]), n = int(R, 2, 4), m = n === 4 ? 2 : int(R, 2, 3); return put(R, { s: 'mantiq', t: `1 ta ${na} ${n} ta ${nb}dek og‘ir. ${m} ta ${na} nechta ${nb}dek?`, v: eq([[A, B.repeat(n)], [A.repeat(m), '?']]), w: `Har bir ${na} ${n} ta ${nb}: ${Array(m).fill(n).join(' + ')} = ${n * m}.` }, n * m, near(R, n * m, 1, [n + m]), big); },
    c4: (R) => { const s = 90 * int(R, 0, 3), d = R() < .5 ? 90 : -90, c = one(R, CL), at = (i) => (((s + d * i) % 360) + 360) % 360, W = ['tepa', 'o‘ng', 'past', 'chap']; return put(R, { s: 'fazo', t: 'O‘q keyin qaysi tomonga buriladi?', v: row([0, 1, 2, 3].map((i) => shape('arrow', c, { r: at(i) })).concat(Q)), w: `${cap([0, 1, 2, 3].map((i) => W[at(i) / 90]).join(', '))}. Keyingisi ${W[at(4) / 90]}.` }, at(4), [0, 90, 180, 270], (r) => shape('arrow', c, { r })); },
    c5: (R) => { const [a, b, c] = mix(R, ['Ali', 'Vali', 'Soli', 'Lola', 'Zara']), q = int(R, 0, 2), st = mix(R, [`${a} ${b}dan oldin keldi.`, `${b} ${c}dan oldin keldi.`]); return put(R, { s: 'mantiq', t: `${st.join(' ')} Kim ${['birinchi', 'ikkinchi', 'oxirgi'][q]} keldi?`, v: '', wide: 1, w: `Tartib: ${a}, ${b}, ${c}.` }, [a, b, c][q], mix(R, [a, b, c]).concat('Bilib bo‘lmaydi'), (x) => x); },
    c6: (R) => { const k = mix(R, K).slice(0, 3), c = mix(R, CL), A = [k[2], c[2], 3]; return put(R, { s: 'naqsh', t: 'Bo‘sh joyga qaysi biri mos?', v: grid(3, [0, 1, 2].flatMap((y) => [1, 2, 3].map((d) => sh([k[y], c[y], d]))).slice(0, 8).concat(Q)), w: `Pastki qatorda ${NK[k[2]]}, oxirgi ustunda 3 ta nuqta.` }, A, [[k[2], c[2], 2], [k[1], c[1], 3], [k[0], c[0], 3]], sh); },
    /* 4: two thoughts in a row */
    d1: (R) => { const m = int(R, 0, 2); let l, w; if (m === 0) { const s = int(R, 1, 5); l = [s]; for (let i = 1; i <= 5; i++) l.push(l[i - 1] + i); w = `Avval 1, keyin 2, 3, 4 qo‘shiladi. Endi 5: ${l[4]} + 5 = ${l[5]}.`; } else if (m === 1) { const s = int(R, 2, 6); l = [0, 1, 2, 3, 4].map((i) => s * 2 ** i); w = `Har safar 2 barobar ko‘payadi: ${l[3]} × 2 = ${l[4]}.`; } else { const a = int(R, 4, 7), b = int(R, 1, 3), s = int(R, 2, 9); l = [s, s + a, s + a - b, s + 2 * a - b, s + 2 * a - 2 * b, s + 3 * a - 2 * b]; w = `Navbat bilan ${a} qo‘shiladi va ${b} ayiriladi. Endi ${l[4]} + ${a} = ${l[5]}.`; } const n = l.pop(), p = l[l.length - 1]; return put(R, { s: 'son', t: 'Qaysi son keladi?', v: nums(l.concat('?')), w }, n, near(R, n, 0, [2 * p - l[l.length - 2]]), big); },
    d7: (R) => { const v = 100 * int(R, 2, 9), n = v / 10; return put(R, { s: 'blog', t: `Rolikni ${v} kishi ko‘rdi. Har 10 kishidan bittasi layk bosdi (10 %). Nechta layk?`, v: '', w: `${v} : 10 = ${n} ta layk.` }, n, [n / 10, n * 5, n + 10, n - 10].filter((x) => x > 0), big); },
    d8: (R) => { const p = 10 * int(R, 8, 20), c = 10 * int(R, 2, 6), n = p - c; return put(R, { s: 'blog', t: `Bloger reklama uchun ${p} ming so‘m oldi. Xarajati ${c} ming so‘m. Foydasi necha ming?`, v: '', w: `Foyda = narx − xarajat: ${p} − ${c} = ${n} ming so‘m.` }, n, [p + c, n + 10, n - 10, p], big); },
    d2: (R) => { const P = one(R, [[[0, 0], [0, 1], [0, 2], [1, 2]], [[1, 0], [0, 1], [1, 1], [1, 2], [2, 0]], [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 1]]]), c = one(R, CL), spin = (p, n) => { let x = p; for (let i = 0; i < n; i++) x = turn(x); return norm(x); }, at = int(R, 0, 3); return put(R, { s: 'fazo', t: 'Shakl burildi. Qaysi biri aynan shu shakl?', v: cells(spin(P, at), c), w: 'Shu shaklni bursak, shunday turadi. Qolganlari ko‘zgudagidek teskari.' }, spin(P, at + int(R, 1, 3)), mix(R, [0, 1, 2, 3]).map((n) => spin(flip(P), n)), (p) => cells(p, c)); },
    d3: (R) => { const h = one(R, [[[2, 1], [1, 1]], [[2, 2], [1, 1]], [[2, 1], [2, 1]], [[2, 2], [2, 1]], [[2, 1, 1], [1, 1, 1]], [[2, 2, 1], [1, 1, 1]]]), n = h.flat().reduce((a, b) => a + b, 0), f = h.flat().length; return put(R, { s: 'fazo', t: 'Nechta kubik bor?', v: cubes(h), w: `Pastda ${f} ta, ustida ${n - f} ta: jami ${n} ta.` }, n, near(R, n, 1), big); },
    d4: (R) => { const [A, B, C, x, y, z] = one(R, [['🐘', '🐄', '🐑', 'fil', 'sigir', 'qo‘y'], ['🍉', '🍎', '🍓', 'tarvuz', 'olma', 'qulupnay']]), p = int(R, 2, 3), q = int(R, 2, 4); return put(R, { s: 'mantiq', t: `1 ta ${x} ${p} ta ${y}dek, 1 ta ${y} ${q} ta ${z}dek og‘ir. 1 ta ${x} nechta ${z}dek?`, v: eq([[A, B.repeat(p)], [B, C.repeat(q)], [A, '?']]), w: `${p} ta ${y}, har biri ${q} ta ${z}: ${p} × ${q} = ${p * q}.` }, p * q, near(R, p * q, 1, [p + q]), big); },
    d5: (R) => { const x = int(R, 2, 9), m = int(R, 2, 3), a = int(R, 1, 6), y = x * m + a; return put(R, { s: 'mantiq', t: `Men bir son o‘yladim. Uni ${m} ga ko‘paytirib, ${a} ni qo‘shsam, ${y} chiqdi. Qaysi son?`, v: '', w: `Orqaga qaytamiz: ${y} − ${a} = ${y - a}, ${y - a} : ${m} = ${x}.` }, x, near(R, x, 1, [y - a]), big); },
    d6: (R) => { const b = [int(R, 1, 6), int(R, 1, 6), int(R, 1, 6)], m = [b[0] + b[1], b[1] + b[2]], n = m[0] + m[1]; return put(R, { s: 'son', t: 'Har bir son pastdagi ikkita sonning yig‘indisi. Tepada nima turadi?', v: pyr([['?'], m, b]), w: `${m[0]} + ${m[1]} = ${n}.` }, n, near(R, n, 1, [b[0] + b[1] + b[2]]), big); },
    /* 5: two rules at once */
    e1: (R) => { const k = mix(R, K).slice(0, 3), c = mix(R, CL), at = (y, x) => [k[(y + x) % 3], c[(y + 2 * x) % 3]], A = at(2, 2), O = CL.filter((q) => q !== A[1]), L = k.filter((q) => q !== A[0]); return put(R, { s: 'naqsh', t: 'Bo‘sh joyga qaysi biri mos?', v: grid(3, [0, 1, 2].flatMap((y) => [0, 1, 2].map((x) => sh(at(y, x)))).slice(0, 8).concat(Q)), w: `Har qatorda uch xil shakl va uch xil rang bor. Oxirgi qatorda ${nm(A)} yetishmaydi.` }, A, [[A[0], O[0]], [A[0], O[1]], [L[0], A[1]]], sh); },
    e6: (R) => { const v = 100 * int(R, 2, 9), p = one(R, [5, 15, 20, 30]), n = v * p / 100; return put(R, { s: 'blog', t: `Rolikni ${v} kishi ko‘rdi, ${p} foizi layk bosdi. Nechta layk?`, v: '', w: `10 foizi ${v / 10}. ${p} foizi: ${v} × ${p} : 100 = ${n}.` }, n, [v / 10, n * 2, n + 10, n - 5, v * (p + 10) / 100], big); },
    e7: (R) => { const m = int(R, 2, 4), p = 10 * int(R, 8, 15), c = 10 * int(R, 2, 5), n = m * (p - c); return put(R, { s: 'blog', t: `Bloger ${m} ta reklama oldi. Har birining narxi ${p} ming, xarajati ${c} ming so‘m. Jami foyda necha ming?`, v: '', w: `Bittasida ${p} − ${c} = ${p - c} ming foyda. ${m} tasida ${n} ming.` }, n, [m * p, m * p - c, p - c, n + 10], big); },
    e2: (R) => { const m = int(R, 0, 3); let l, w; if (m === 0) { const a = int(R, 1, 3), b = int(R, 2, 5); l = [a, b]; while (l.length < 6) l.push(l[l.length - 1] + l[l.length - 2]); w = `Har bir son oldingi ikkitasining yig‘indisi: ${l[3]} + ${l[4]} = ${l[5]}.`; } else if (m === 1) { const s = int(R, 1, 4); l = [s]; while (l.length < 5) l.push(l[l.length - 1] * 2 + 1); w = `2 ga ko‘paytirib, 1 qo‘shiladi: ${l[3]} × 2 + 1 = ${l[4]}.`; } else if (m === 2) { const s = int(R, 1, 4); l = [0, 1, 2, 3, 4].map((i) => (s + i) ** 2); w = `Har bir son o‘ziga ko‘paytirilgan: ${s + 4} × ${s + 4} = ${l[4]}.`; } else { const a = int(R, 1, 5), b = int(R, 20, 30); l = [a, b, a + 2, b - 3, a + 4, b - 6]; w = `Ikkita qator navbatma-navbat: ${a}, ${a + 2}, ${a + 4} va ${b}, ${b - 3}, ${b - 6}.`; } const n = l.pop(), p = l[l.length - 1]; return put(R, { s: 'son', t: 'Qaysi son keladi?', v: nums(l.concat('?')), w }, n, near(R, n, 0, [Math.abs(2 * p - l[l.length - 2])]), big); },
    e3: (R) => { const h = one(R, [[[3, 2], [2, 1]], [[3, 2, 1], [2, 1, 1]], [[3, 3], [2, 1]], [[3, 2, 1], [2, 2, 1]], [[3, 2], [3, 1]], [[3, 3, 1], [1, 1, 1]], [[2, 2, 1], [2, 1, 1]]]), n = h.flat().reduce((a, b) => a + b, 0); return put(R, { s: 'fazo', t: 'Nechta kubik bor? Ostida yashiringanini ham sana', v: cubes(h), w: `Ustunlar balandligi ${h.flat().join(', ')}: jami ${n} ta.` }, n, near(R, n, 1), big); },
    e4: (R) => { const b = [int(R, 2, 8), int(R, 2, 8), int(R, 2, 8)], m = [b[0] + b[1], b[1] + b[2]], T = m[0] + m[1], i = one(R, [0, 2]), l = b.slice(); l[i] = '?'; const mm = m.slice(); mm[i ? 1 : 0] = ' '; return put(R, { s: 'mantiq', t: 'Har bir son pastdagi ikkita sonning yig‘indisi. So‘roq o‘rnida nima turadi?', v: pyr([[T], mm, l]), w: `Bo‘sh katakda ${T} − ${m[i ? 0 : 1]} = ${m[i ? 1 : 0]}. Keyin ${m[i ? 1 : 0]} − ${b[1]} = ${b[i]}.` }, b[i], near(R, b[i], 1, [m[i ? 1 : 0]]), big); },
    e5: (R) => { const [A, B] = mix(R, ['🍎', '🍌', '🍇', '🍓']); let a, b; do { a = int(R, 3, 9); b = int(R, 2, 8); } while (a === b); return put(R, { s: 'mantiq', t: 'So‘roq o‘rnida qaysi son?', v: eq([[`${A}+${A}`, 2 * a], [`${A}+${B}`, a + b], [`${B}+${B}`, '?']]), w: `Bitta ${A} ${a}. Unda bitta ${B} ${a + b} − ${a} = ${b}, ikkitasi ${2 * b}.` }, 2 * b, near(R, 2 * b, 1, [b, a + b]), big); },
  };
  // the hand-made tasks of iq.js, each on its step (0 = not used here: it has a countdown)
  const OLD = { a: [1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 0], b: [3, 3, 3, 4, 3, 3, 3, 4, 2, 3, 3, 4], c: [5, 4, 5, 5, 4, 4, 5, 5, 5, 4, 3, 5] };
  const bank = [[], [], [], [], [], []];
  for (const g in OLD) OLD[g].forEach((lv, i) => { if (lv) bank[lv].push([`${g}q${i + 1}`, () => Object.assign({}, IQ.levels[g].q[i])]); });
  const gens = [[], [], [], [], [], []]; Object.keys(G).forEach((id) => gens['abcde'.indexOf(id[0]) + 1].push([id, G[id]]));
  const task = (lv, R, not) => {
    const no = not || [], free = (l) => l.filter((x) => !no.includes(x[0])); let l = free(gens[lv]);
    if (!l.length || R() < .25) l = free(bank[lv]).concat(l.length ? [] : gens[lv]); if (!l.length) l = free(gens[lv]);
    const [id, f] = one(R, l); return Object.assign(f(R), { id, lv });
  };
  // where the child stands, as a likelihood over the five steps: a guess is right once in o.length
  const X = Array.from({ length: 51 }, (_, i) => .5 + i * .1);
  const judge = (mean) => { let p = X.map((x) => Math.exp(-((x - mean) ** 2) / 2.9)); return {
    add(lv, ok, n) { p = p.map((v, i) => { const h = 1 / n + (1 - 1 / n) / (1 + Math.exp(-1.8 * (X[i] - lv + .25))); return v * (ok ? h : 1 - h); }); },
    at() { const s = p.reduce((a, b) => a + b, 0); return p.reduce((a, b, i) => a + b * X[i], 0) / s; } }; };
  const lim = (n) => Math.max(1, Math.min(5, n));
  const LEN = 12;
  function test(age, seen, R) {
    R = R || Math.random; const J = judge({ a: 2, b: 2.9, c: 3.6 }[age] || 2.7), did = [], ans = []; let cur = null;
    (seen || []).forEach(([lv, ok]) => J.add(lv, ok, 3));
    return { of: LEN, did, ans,
      next() { const i = did.length; if (i >= LEN) return null; const lv = i === 0 ? 1 : i === 1 ? 2 : lim(Math.round(J.at() + (R() - .5) * .5)); const skills = did.slice(-2).map((q) => q.s); for (let n = 0; n < 6; n++) { cur = task(lv, R, did.map((q) => q.id)); if (!skills.includes(cur.s)) break; } did.push(cur); return cur; },
      answer(j) { ans.push(j); J.add(cur.lv, j === cur.k, cur.o.length); },
      result: () => ({ step: lim(Math.round(J.at())), right: did.filter((q, i) => q.k === ans[i]).length, of: LEN }) };
  }
  const day = (step, R) => { R = R || Math.random; const l = []; for (const lv of [step - 1, step, step, step, step + 1]) l.push(task(lim(lv), R, l.map((q) => q.id))); return l; };

  const e3 = (t, v, s, o, k, w, lv) => ({ t, v, s, o, k, w, lv });
  const free = {
    a: [e3('Qaysi biri boshqacha?', '', 'mantiq', ['🐥', '🚗', '🐥'].map(em), 1, 'Ikkita jo‘ja va bitta mashina.', 1),
      e3('Keyingisi qaysi?', row([em('🌞'), em('🌙'), em('🌞'), em('🌙'), Q]), 'naqsh', ['⭐', '🌙', '🌞'].map(em), 2, 'Quyosh va oy navbat bilan keladi. Endi quyosh.', 2),
      e3('Bo‘sh joyga qaysi biri mos?', grid(2, [shape('circle', 'b'), shape('circle', 'b', { s: .5 }), shape('star', 'y'), Q]), 'naqsh', [shape('star', 'y'), shape('star', 'y', { s: .5 }), shape('circle', 'b', { s: .5 })], 1, 'O‘ng tomonda hammasi kichik. Demak, kichik yulduz.', 3)],
    b: [e3('Qaysi biri ortiqcha?', '', 'mantiq', ['🍎', '🍌', '🚲'].map(em), 2, 'Olma va banan meva, velosiped esa yo‘q.', 1),
      e3('Qaysi son keladi?', nums([2, 4, 6, 8, '?']), 'son', [9, 10, 12].map(big), 1, 'Har safar 2 ta qo‘shiladi: 8 + 2 = 10.', 2),
      e3('Fil 2 ta sigirdek, sigir 3 ta qo‘ydek og‘ir. Fil nechta qo‘ydek?', eq([['🐘', '🐄🐄'], ['🐄', '🐑🐑🐑'], ['🐘', '?']]), 'mantiq', [5, 6, 8].map(big), 1, '2 ta sigir, har biri 3 ta qo‘y: 3 + 3 = 6.', 4)],
    c: [e3('Qaysi son keladi?', nums([5, 10, 15, 20, '?']), 'son', [21, 25, 30].map(big), 1, 'Har safar 5 ta qo‘shiladi: 20 + 5 = 25.', 1),
      e3('Futbolka 50 000 so‘m edi. Narxi yarmiga tushdi. Endi qancha?', '', 'son', ['20 000', '25 000', '45 000'].map((x) => `<b style="font-size:20px">${x}</b>`), 1, '50 000 ning yarmi 25 000.', 2),
      e3('Har bir son pastdagi ikkita sonning yig‘indisi. So‘roq o‘rnida nima turadi?', pyr([[20], [11, 9], [7, 4, '?']]), 'mantiq', [4, 5, 9].map(big), 1, '4 + 5 = 9.', 4)],
  };
  const peek = IQ.levels.c.q[0];
  root.Bosqich = { free, peek, task, test, day, rnd, names: ['Oson', 'O‘rtacha', 'Qiyinroq', 'Qiyin', 'Juda qiyin'], _t: { G, gens, bank, judge } };
})(typeof window === 'undefined' ? globalThis : window);
