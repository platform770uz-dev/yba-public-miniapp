/* «Obuna»: the payment window of the children's Mini Apps (SUPER AYIQ). One file and the folder img/, no build, used by
   ../sik-lite/ and ../tez-aytish/; another bot can load it as it is. It knows nothing about the servers: the page hands
   it functions.
     Obuna.show({ el, child, state, order, check, openLink, img, kids, onKid, trial, onClose, onOpened, haptic })
       el        the element it fills; everything in it is replaced
       child     the child's name; state = what the server says: { phase, open, until, had, deferred, operator, plans: [{
                 id, days, som, then, to, held }] }; deferred: the operator has let the family pay some days later
       order     async (planId) => ({ url })          the Payme page of one payment
       check     async () => state                    asked while a payment is awaited and when the app is seen again
       openLink  (url, 'pay' | 'card' | 'operator')
       img       Obuna.img('../obuna/img/')           the pictures: the bear, the money jar, the fish
       kids      [{ id, name, open }] and onKid(id)   the other children of the family, when there are several
       trial     { som, open() }: for a child who has only signed up (state.fresh), the way to the trial lesson
       ask       async ({ name, age }) => ({ child, state }): nobody is signed up yet, so the name and the age are asked
                 after the first tap on a way to pay; without a child the window still shows the price at once
       film      () => {}   the small link to the free first film; member () => {}  the link for who is already in the course
     A plan with start: true is «Onlayn oy», the one offer of a new family (a month online and a demo lesson, LIST).
       onClose   the window can be left (paying in advance); without it the window is the whole app
     Obuna.strip(state)  the line shown above the app in the last days ('' when there is nothing to say)
     Obuna.staff({ el, data, owner, defer, grant, undo, confirm })  the operator's list: a deferral or opening by hand
   The picture: the bear waits for its fish beside an empty money jar. A finger moves the fish, the bear turns its head
   after it and reaches out a paw; after a payment the jar is full. (No pig: many families are Muslim, owner 2026-12-25.)
   A payment link opens the Payme app or the Payme page, whatever the phone does with it: no card is ever typed here. */
(() => {
  'use strict';
  const QR_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
  const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sum = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  // the last whole day of a period that ends at midnight in Tashkent
  const lastDay = (iso) => { const d = new Date(Date.parse(iso) - 1000 + 5 * 3600000); return `${d.getUTCDate()}-${MONTHS[d.getUTCMonth()]}`; };
  const daysLeft = (st) => Math.min(st.deferred ? st.defer_days || 5 : 1e6, Math.max(1, Math.ceil((Date.parse(st.until) - (Date.parse(st.now) || Date.now())) / 86400000)));
  const ERR = {
    tries: 'Bugun juda koʻp urinish boʻldi. Ertaga qayta urinib koʻring.', pay_off: 'Toʻlov hozircha yoqilmagan. Administratorga yozing.',
    timeout: 'Javob kelmadi. Internetni tekshirib, qayta urinib koʻring.', child: 'Ismni harflar bilan yozing va yoshini tanlang.',
  };
  // what «Onlayn oy» gives
  const LIST = ['Video darslar, har biridan keyin test', 'Tez aytishlar, ustoz ovozi bilan', 'IQ test, bolaning yoshiga qarab', '1 ta demo dars markazda: shanba yoki yakshanba, 15:30'];
  const CSS = `
.ob{--c:#FF5A3C;--cd:#C93A1E;--peach:#FFE3DB;--ink:#1d1d1f;--sub:#626267;--line:#E3E3E8;--soft:#F5F5F7;--ok:#1E8E4E;color:var(--ink);background:#fff;font-size:16px;line-height:1.45;max-width:480px;margin:0 auto;min-height:100%;display:flex;flex-direction:column}
.ob *{box-sizing:border-box}.ob button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.ob [hidden]{display:none!important}
.ob-pic{position:relative;background:var(--peach);height:clamp(210px,40vh,330px);overflow:hidden;flex:none;touch-action:none;user-select:none;-webkit-user-select:none}
.ob-pic canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ob-pic .jar{position:absolute;left:3.5%;bottom:2.5%;height:46%;width:auto;pointer-events:none;transform-origin:50% 100%}
.ob-pic .jar.pop{animation:obj .7s cubic-bezier(.3,1.6,.5,1)}
@keyframes obj{0%{transform:scale(.8,.8)}45%{transform:scale(1.08,.94)}100%{transform:none}}
.ob-pic .fish{position:absolute;left:0;top:0;width:84px;pointer-events:none;will-change:transform;filter:drop-shadow(0 6px 7px rgba(120,60,40,.28))}
.ob-pic .say{position:absolute;right:12px;bottom:12px;background:#fff;border-radius:16px;padding:7px 13px;font-size:14px;font-weight:600;pointer-events:none;transition:opacity .3s;white-space:nowrap}
.ob-kids{position:absolute;top:12px;left:16px;right:16px;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;z-index:1}
.ob-kids button{border:0;background:rgba(255,255,255,.75);border-radius:16px;min-height:36px;padding:6px 14px;font-size:14px;white-space:nowrap}
.ob-kids button.on{background:var(--ink);color:#fff}
.ob-x{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.8);z-index:2;display:grid;place-items:center}
.ob-b{padding:20px 16px calc(20px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:14px;flex:1}
.ob h1{margin:0;font-size:26px;line-height:1.12;font-weight:750;letter-spacing:-.01em;text-wrap:balance}
.ob p{margin:0}.ob .s{color:var(--sub);font-size:15px}
.ob-pl{display:grid;gap:10px}
.ob-pl button{text-align:left;border:2px solid var(--line);background:#fff;border-radius:20px;padding:14px 16px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:center;transition:border-color .15s,background .15s}
.ob-pl button.on{border-color:var(--c);background:#FFF6F3}
.ob-pl.one button{cursor:default}
.ob-pl .d{font-size:16px;font-weight:650}.ob-pl .n{font-size:14px;color:var(--sub);line-height:1.3;grid-column:1}
.ob-pl b{font-size:25px;font-weight:750;line-height:1.1;white-space:nowrap;grid-column:2;grid-row:1/3}
.ob-pl b small{font-size:14px;font-weight:600}
.ob .op{border:0;background:none;padding:10px 0;min-height:44px;font-size:14px;color:var(--sub);text-align:left}.ob .op u{color:#0B4F7D;text-underline-offset:3px}
.obs{display:grid;gap:12px}.obs .p{border:1px solid #E3E3E8;border-radius:18px;padding:12px 14px;display:grid;gap:10px;background:#fff;color:#1d1d1f}
.obs .h{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.obs small{display:block;color:#626267;font-size:13px}
.obs .t{font-size:13px;border-radius:10px;padding:4px 9px;background:#F5F5F7;white-space:nowrap}.obs .t.ok{background:#E3F5EA;color:#146B39}.obs .t.no{background:#FDE7E4;color:#A5281A}
.obs .vv{background:#E3F5EA;border-radius:14px;padding:10px 12px;font-size:14px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.obs button{font:inherit;font-size:15px;font-weight:650;min-height:44px;border:0;border-radius:14px;background:#F5F5F7;color:#1d1d1f;padding:8px 14px;cursor:pointer}
.obs button.k{background:#1d1d1f;color:#fff}.obs button.c{background:#FF5A3C;color:#fff;min-height:50px}.obs button.x{background:none;color:#A5281A;padding:8px 4px}
.obs button:disabled{opacity:.5}.obs button[aria-pressed=true]{background:#1d1d1f;color:#fff}
.obs .f{display:grid;gap:10px;border-top:1px solid #E3E3E8;padding-top:12px}.obs .r{display:flex;flex-wrap:wrap;gap:8px}.obs .r>*{flex:1}
.obs label{font-size:13px;color:#626267;display:grid;gap:4px}.obs input{font:inherit;font-size:16px;width:100%;min-width:0;border:1px solid #C7C7CC;border-radius:12px;min-height:44px;padding:8px 12px;background:#fff;color:#1d1d1f}
.obs .e{color:#B3261E;font-size:14px;margin:0}.obs p{margin:0}
.ob .go{border:0;border-radius:18px;background:var(--c);color:#fff;font-weight:700;font-size:17px;min-height:56px;padding:10px 16px;width:100%}
.ob .go:active{background:var(--cd)}.ob .go:disabled{opacity:.55}
.ob-w{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.ob-w button,.ob .li{border:0;background:var(--soft);border-radius:16px;min-height:52px;padding:8px 12px;font-weight:650;font-size:15px;display:flex;align-items:center;justify-content:center;gap:8px}
.ob .li{width:100%}
.ob svg{flex:none}
.ob .pm{display:inline-block;vertical-align:middle;margin:-4px 5px -2px 0}.ob .pm img{display:block;height:28px;width:83px}
.ob-note{font-size:14px;color:var(--sub)}
.ob-err{color:#B3261E;font-size:14px}
.ob-wait{background:var(--soft);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px}
.ob-wait b{display:flex;align-items:center;gap:10px}
.ob-wait b::before{content:"";width:18px;height:18px;border-radius:50%;border:3px solid #FFC9BC;border-top-color:var(--c);animation:obs 1s linear infinite;flex:none}
@keyframes obs{to{transform:rotate(1turn)}}
.ob-qr{align-self:center;width:min(250px,72vw);background:#fff;border:1px solid var(--line);border-radius:22px;padding:14px}
.ob-qr svg{display:block;width:100%;height:auto}
.ob .back{align-self:flex-start;border:0;background:none;min-height:44px;padding:0 8px 0 0;font-weight:650;display:flex;align-items:center;gap:6px}
.ob.st .ob-pic{height:clamp(150px,27vh,240px)}
.ob-li{list-style:none;margin:0;padding:0;display:grid;gap:7px}.ob-li li{display:flex;gap:10px;font-size:15px;line-height:1.35}.ob-li i{flex:none;width:20px;height:20px;border-radius:50%;background:var(--ok);display:grid;place-items:center;margin-top:1px}
.ob-sum{display:flex;align-items:baseline;justify-content:space-between;gap:12px;border-top:1px solid var(--line);padding-top:12px}.ob-sum b{font-size:30px;font-weight:750;line-height:1.1;white-space:nowrap}.ob-sum b small{font-size:16px;font-weight:600}.ob-sum span{color:var(--sub);font-size:15px}
.ob .lk,.ob.st .op{display:block;width:100%}
.ob .lk{border:0;background:none;min-height:44px;padding:8px 0;font-size:15px;font-weight:650;color:#0B4F7D;text-align:left}
.ob-f{display:grid;gap:6px;font-size:14px;color:var(--sub)}.ob-f input{font:inherit;font-size:17px;color:var(--ink);width:100%;min-height:52px;border:1px solid #C7C7CC;border-radius:16px;padding:10px 14px;background:#fff}
.ob-ag{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}.ob-ag button{min-height:46px;border:0;border-radius:14px;background:var(--soft);font-weight:650;font-size:16px;color:var(--ink)}.ob-ag button.on{background:var(--ink);color:#fff}
.ob :focus-visible{outline:3px solid #1f5fe0;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.ob-wait b::before{animation-duration:4s}}
.ob-strip{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;border:0;border-radius:18px;background:#FFE3DB;color:#1d1d1f;padding:10px 10px 10px 14px;text-align:left;font:inherit;font-size:14px;cursor:pointer}
.ob-strip b{display:block;font-size:15px}.ob-strip em{font-style:normal;font-weight:700;background:#FF5A3C;color:#fff;border-radius:12px;padding:9px 14px;flex:none}`;
  const I = {
    tick: '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.4 5 8.8l4.6-5.4"/></svg>',
    qr: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5"/><path d="M14 14h2.5v2.5M20.5 14v6.5H17M14 20.5h.01"/></svg>',
    card: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18M7 14.8h3.5"/></svg>',
    x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5.5 8.5 12l6.5 6.5"/></svg>',
  };
  // Payme's own logo file, unaltered, from Payme's own site. Until it has loaded, or if it never does, the button keeps the word.
  const LOGO = 'https://payme.uz/logo/payme-blue.svg';
  let logoOk = false, logoPic = null; // kept, so that every redraw has it at once
  const pm = () => (logoOk ? `<span class="pm"><img src="${LOGO}" width="83" height="28" decoding="sync" alt="Payme"></span>` : '<span class="pmw">Payme</span>');
  if (typeof Image !== 'undefined') { const i = logoPic = new Image(); i.onload = () => { logoOk = i.naturalWidth > 0; if (logoOk) document.querySelectorAll('.ob .pmw').forEach((x) => { x.outerHTML = pm(); }); }; i.src = LOGO; }
  const IMG = { base: 'base.webp', wave: 'wave.webp', giggle: 'giggle.webp', jar: 'jar-empty.webp', jarLow: 'jar-low.webp', jarFull: 'jar-full.webp', fish: 'fish.webp' };
  const img = (base) => Object.fromEntries(Object.entries(IMG).map(([k, f]) => [k, base + f]));

  // ---------- the picture: a photo of the bear bent by a shader as if its head were round, so it looks after the fish ----------
  const VS = 'attribute vec2 a;varying vec2 p;void main(){p=a*.5+.5;p.y=1.-p.y;gl_Position=vec4(a,0.,1.);}';
  // units: the photo's own 720 px, measured on base.webp and wave.webp: head at (365,255), neck (365,372), shoulder (505,425), paw (564,300)
  const FS = `precision highp float;varying vec2 p;uniform sampler2D A,B,C;uniform vec4 V;uniform vec2 L;uniform float arm,up,joy;
vec2 rot(vec2 q,vec2 c,float a){q-=c;float s=sin(a),k=cos(a);return c+vec2(k*q.x+s*q.y,-s*q.x+k*q.y);}
vec3 px(sampler2D t,vec2 q){vec2 u=q/720.;vec3 c=texture2D(t,clamp(u,.002,.998)).rgb;vec2 e=smoothstep(vec2(0.),vec2(.05),u)*smoothstep(vec2(0.),vec2(.05),1.-u);return mix(vec3(1.),min(c*1.045,1.),e.x*mix(1.,e.y,step(u.y,.5)));}
void main(){vec2 q=V.xy+p*V.zw;
 vec2 h=(q-vec2(365.,255.))/vec2(150.,146.);float r=length(h);float m=1.-smoothstep(.72,1.45,r);
 float z=sqrt(max(0.,1.-min(r*r,1.)));
 vec2 s=rot(q,vec2(365.,372.),L.x*.10*m);
 s-=m*L*vec2(15.,11.)+z*z*L*vec2(17.,14.);
 s.x-=L.x*5.*(1.-m)*smoothstep(700.,380.,q.y);
 vec2 w=s;float d=distance(q,vec2(505.,425.));
 float g=smoothstep(485.,535.,q.x)*(1.-smoothstep(400.,450.,q.y))*smoothstep(20.,90.,d);
 vec2 o=rot(q,vec2(505.,425.),arm*smoothstep(20.,90.,d));w=mix(w,o,g);
 // above the shoulder the arm is its own layer on the white of the photo, so its old place is left empty
 vec3 hi=mix(px(B,s),vec3(1.),smoothstep(500.,512.,s.x)*(1.-smoothstep(385.,400.,s.y)))*mix(vec3(1.),px(B,o),smoothstep(500.,512.,o.x));
 vec3 c=mix(px(A,s),mix(px(B,w),hi,1.-smoothstep(330.,385.,q.y)),up);c=mix(c,px(C,s),joy);
 gl_FragColor=vec4(c*vec3(1.,.890,.859),1.);}`;
  function scene(o) {
    const el = document.createElement('div'); el.style.cssText = 'position:absolute;inset:0';
    el.innerHTML = `<canvas></canvas><img class="jar" alt=""><img class="fish" alt="" src="${esc(o.img.fish)}"><span class="say"></span>`;
    const cv = el.querySelector('canvas'), jar = el.querySelector('.jar'), fish = el.querySelector('.fish'), say = el.querySelector('.say');
    const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    const S = { L: [0, 0], up: 0, joy: 0, arm: 0, x: 0, y: 0, hold: false, eat: 0, full: false, size: 1, t0: performance.now(), W: 0, H: 0 };
    let gl = null, U = {}, raf = 0, ready = 0;
    try { gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true }); } catch (e) {}
    const plain = () => { gl = null; const i = new Image(); i.src = o.img.base; i.alt = ''; i.style.cssText = 'position:absolute;left:50%;bottom:-3%;height:122%;transform:translateX(-46%);mix-blend-mode:multiply'; cv.replaceWith(i); };
    if (gl) {
      try {
        const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
        const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
        for (const k of ['A', 'B', 'C', 'V', 'L', 'arm', 'up', 'joy']) U[k] = gl.getUniformLocation(pr, k);
        gl.clearColor(1, 0.89, 0.859, 1); gl.clear(gl.COLOR_BUFFER_BIT);
        [o.img.base, o.img.wave, o.img.giggle].forEach((src, i) => {
          const im = new Image(); im.onload = () => {
            if (!gl) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
            for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
            gl.uniform1i(U['ABC'[i]], i); ready++;
          }; im.src = src;
        });
      } catch (e) { plain(); }
    } else plain();
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (gl) plain(); });
    // the part of the photo that the frame shows: the bear a little to the right, the jar on the left
    const view = () => { const k = 588 / S.H; return [365 - S.W * 0.555 * k, 118, S.W * k, 588]; };
    const mouth = () => { const v = view(); return [(365 - v[0]) / v[2] * S.W + S.L[0] * 9, (318 - v[1]) / v[3] * S.H]; };
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
      if (W !== S.W || H !== S.H) { S.W = W; S.H = H; if (gl) { const d = Math.min(2, window.devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height); } }
      const t = (now - S.t0) / 1000, m = mouth(), ease = (a, b, k) => a + (b - a) * k;
      const eating = S.eat && now < S.eat;
      if (S.eat && !eating) { S.eat = 0; S.size = 0; tell('Yana baliq bormi?'); }
      let gx = W * 0.8 + (calm ? 0 : Math.sin(t * 0.9) * W * 0.05), gy = H * 0.24 + (calm ? 0 : Math.sin(t * 1.7) * H * 0.05);
      if (S.hold) { gx = S.fx; gy = S.fy; }
      gx = Math.max(40, Math.min(W - 46, gx));
      if (eating) { gx = m[0]; gy = m[1]; }
      S.x = S.x ? ease(S.x, gx, S.hold ? 0.45 : 0.09) : gx; S.y = S.y ? ease(S.y, gy, S.hold ? 0.45 : 0.09) : gy;
      S.size = ease(S.size, eating || S.full ? 0 : 1, 0.12);
      const dx = S.x - m[0], dy = S.y - (m[1] - H * 0.12), near = Math.hypot(S.x - m[0], S.y - m[1]);
      const lx = S.full || eating ? Math.sin(t * 3) * 0.25 : Math.max(-1, Math.min(1, dx / (W * 0.34))), ly = S.full || eating ? 0 : Math.max(-1, Math.min(1, dy / (H * 0.42)));
      S.L[0] = ease(S.L[0], lx, 0.12); S.L[1] = ease(S.L[1], ly, 0.12);
      const reach = !S.full && !eating && (S.hold || S.wave) && dx > -W * 0.16;
      S.up = ease(S.up, reach ? 1 : 0, 0.16); S.joy = ease(S.joy, S.full || eating ? 1 : 0, 0.2);
      const v = view(), sx = (505 - v[0]) / v[2] * W, sy = (425 - v[1]) / v[3] * H, a = Math.atan2(S.x - sx, sy - S.y) - 0.44;
      S.arm = ease(S.arm, Math.max(-0.34, Math.min(0.42, a)), 0.14);
      if (S.hold && !eating && near < H * 0.13) { S.eat = now + 1500; S.hold = false; tell('Mazali!'); if (o.haptic) o.haptic('success'); }
      const flip = dx > 0 ? -1 : 1, wob = calm ? 0 : Math.sin(t * 7) * 5;
      fish.style.transform = `translate(${S.x - 42}px,${S.y - 25}px) scale(${flip * S.size},${S.size}) rotate(${wob}deg)`;
      if (gl && ready === 3) { gl.uniform4f(U.V, ...v); gl.uniform2f(U.L, S.L[0], S.L[1]); gl.uniform1f(U.arm, S.arm); gl.uniform1f(U.up, S.up); gl.uniform1f(U.joy, S.joy); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    }
    let sayT = 0;
    function tell(x, keep) { clearTimeout(sayT); say.textContent = x; say.style.opacity = x ? 1 : 0; if (x && !keep) sayT = setTimeout(() => { say.style.opacity = 0; }, 2600); }
    const at = (e) => { const b = el.getBoundingClientRect(), k = b.width / (el.clientWidth || 1) || 1; S.fx = (e.clientX - b.left) / k; S.fy = Math.max(10, (e.clientY - b.top) / k - (e.pointerType === 'touch' ? 26 : 0)); };
    el.addEventListener('pointerdown', (e) => { if (S.full || S.eat) return; at(e); S.hold = true; tell(''); try { el.setPointerCapture(e.pointerId); } catch (x) {} });
    el.addEventListener('pointermove', (e) => { if (S.full || S.eat) return; if (e.pointerType === 'mouse') { S.hold = true; tell(''); } if (S.hold) at(e); });
    for (const k of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(k, () => { S.hold = false; });
    raf = requestAnimationFrame(frame);
    return {
      el,
      set(mode) { // closed: an empty jar; low: the last days; full: paid
        jar.src = mode === 'full' ? o.img.jarFull : mode === 'low' ? o.img.jarLow : o.img.jar; S.full = mode === 'full'; S.wave = mode === 'low';
        if (S.full) { S.hold = false; S.eat = 0; tell(''); jar.classList.remove('pop'); void jar.offsetWidth; jar.classList.add('pop'); } else tell('Baliqni suring', true);
      },
      stop() { cancelAnimationFrame(raf); clearTimeout(sayT); const g = gl; gl = null; if (g) { const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } },
    };
  }

  let qrLib = null;
  const loadQr = () => (window.qrcode ? Promise.resolve() : qrLib || (qrLib = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = QR_LIB; s.onload = ok; s.onerror = () => { qrLib = null; no(new Error('qr')); }; document.head.appendChild(s);
  })));
  const style = () => { if (document.getElementById('ob-css')) return; const s = document.createElement('style'); s.id = 'ob-css'; s.textContent = CSS; document.head.appendChild(s); };
  let live = null; // only one window waits for a payment at a time

  function show(o) {
    style();
    if (live) live();
    const el = o.el, plans = ((o.state && o.state.plans) || []).slice(), first = plans[0] || {};
    const v = { plan: first.id, view: 'pay', then: 'pay', name: '', age: 0, busy: false, wait: false, err: '', url: '', until: o.state && o.state.until };
    const pick = () => { const l = (o.state && o.state.plans) || []; plans.length = 0; plans.push(...l); if (!plans.some((p) => p.id === v.plan)) v.plan = (plans[0] || {}).id; };
    const W = o.way || null; // the way of a new family (../yol/yol.js) draws the top and the words of its window itself
    const art = W ? { el: document.createElement('i'), set() {}, stop: W.stop } : scene({ img: o.img, haptic: o.haptic });
    let mode = '';
    const setMode = (m) => { if (m !== mode) { mode = m; art.set(m); } };
    let timer = 0, dead = false, asking = false, since = 0;
    const plan = () => plans.find((p) => p.id === v.plan) || first;
    const buzz = (k) => { try { if (o.haptic) o.haptic(k); } catch (e) {} };
    const stop = () => { if (dead) return; dead = true; art.stop(); clearTimeout(timer); document.removeEventListener('visibilitychange', seen); if (live === stop) live = null; };
    live = stop;

    const kidRow = () => (o.kids && o.kids.length > 1 && v.view !== 'done' ? `<div class="ob-kids">${o.kids.map((k) => `<button type="button" data-kid="${esc(k.id)}" class="${k.name === o.child ? 'on' : ''}">${esc(k.name)}</button>`).join('')}</div>` : '');
    const pic = () => (W ? `<div style="position:relative">${W.top(v.view === 'done')}${kidRow()}</div>` : `<div class="ob-pic"><i class="art"></i>
      ${o.kids && o.kids.length > 1 && v.view !== 'done' ? `<div class="ob-kids">${o.kids.map((k) => `<button type="button" data-kid="${esc(k.id)}" class="${k.name === o.child ? 'on' : ''}">${esc(k.name)}</button>`).join('')}</div>` : ''}
      ${o.onClose && v.view !== 'done' ? `<button type="button" class="ob-x" data-a="close" aria-label="Yopish">${I.x}</button>` : ''}</div>`);
    const waitBox = () => (v.wait ? `<div class="ob-wait" role="status"><b>Toʻlov kutilmoqda</b><span class="ob-note">Payme toʻlovni tasdiqlashi bilan ilova oʻzi ochiladi.</span><button type="button" class="li" data-a="check" style="background:#fff">Toʻladim, tekshirish</button></div>` : '');
    const errBox = () => (v.err ? `<p class="ob-err" role="alert">${esc(v.err)}</p>` : '');

    const ways = () => `<button type="button" class="go" data-a="pay" ${v.busy ? 'disabled' : ''}>${v.busy ? 'Ochilmoqda…' : `${pm()} orqali toʻlash`}</button>
        <div class="ob-w"><button type="button" data-a="qr">${I.qr}QR kod</button><button type="button" data-a="card">${I.card}Karta bilan</button></div>`;
    const op = () => ((o.state || {}).operator ? '<button type="button" class="op" data-a="operator">Savol bormi? <u>Operatorga yozing</u></button>' : '');
    // «Onlayn oy»: one price, what it gives, three ways to pay
    function startView() {
      if (W) return `${pic()}<div class="ob-b">${W.start({ som: plan().som, days: plan().days, ways: ways(), err: errBox(), wait: waitBox(), film: !!o.film, op: !!(o.state || {}).operator, member: !!o.member })}</div>`;
      return `${pic()}<div class="ob-b"><h1>${plan().days} kun onlayn va 1 ta demo dars</h1>
        <ul class="ob-li">${LIST.map((x) => `<li><i>${I.tick}</i>${esc(x)}</li>`).join('')}</ul>
        <div class="ob-sum"><span>${o.child ? `${esc(o.child)} uchun` : 'Bir martalik toʻlov'}</span><b>${sum(plan().som)} <small>soʻm</small></b></div>
        ${ways()}${errBox()}${waitBox()}
        <p class="ob-note">Toʻlov oʻtishi bilan ilova shu zahoti ochiladi. Payme ilovasi boʻlmasa, «Karta bilan»ni bosing: Uzcard yoki Humo.</p>
        <div>${o.film ? '<button type="button" class="lk" data-a="film">Avval bepul videoni koʻrish</button>' : ''}${op()}${o.member ? '<button type="button" class="op" data-a="member">Farzandingiz kursda oʻqiydimi? <u>Bu yerga bosing</u></button>' : ''}</div></div>`;
    }
    function whoView() {
      return `<div class="ob-b"><button type="button" class="back" data-a="back">${I.back}Orqaga</button>
        <div><h1>Kim uchun ochamiz?</h1><p class="s" style="margin-top:8px">Super Ayiq farzandingizni ismi bilan chaqiradi.</p></div>
        <label class="ob-f">Farzandingiz ismi<input id="obName" maxlength="40" autocomplete="off" placeholder="Masalan: Ali" value="${esc(v.name)}"></label>
        <div class="ob-f"><span id="obAgeL">Yoshi</span><div class="ob-ag" role="radiogroup" aria-labelledby="obAgeL">${[5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((n) => `<button type="button" role="radio" aria-checked="${v.age === n}" class="${v.age === n ? 'on' : ''}" data-age="${n}">${n}</button>`).join('')}</div></div>
        ${errBox()}<button type="button" class="go" data-a="who" ${v.busy ? 'disabled' : ''}>${v.busy ? 'Ochilmoqda…' : `Toʻlovga oʻtish: ${sum(plan().som)} soʻm`}</button></div>`;
    }
    function payView() {
      if (plan().start) return startView();
      const st = o.state || {}, name = esc(o.child || 'Farzandingiz');
      const price = `${sum(plan().som)} soʻm`, left = st.until ? daysLeft(st) : 0;
      const title = st.deferred && st.open && st.until ? `Muhlat tugashiga ${left} kun` : st.phase === 'closed' ? 'Super Ayiq baliq kutyapti' : st.phase === 'ending' ? `${daysLeft(st)} kun qoldi` : 'Oldindan toʻlash';
      const lead = st.fresh ? `${name} uchun bir oy toʻlansa, Super Ayiq va Tez aytish shu zahoti ochiladi.` : st.deferred ? (st.open ? `${esc(lastDay(st.until))} kuni oxirigacha ochiq. Shungacha oyni toʻliq toʻlang: ${price}. Muhlat kunlari oy ichiga kiradi.` : `${name} uchun berilgan muhlat tugadi. Oy toʻliq toʻlansa, hammasi shu zahoti ochiladi.`) : st.phase === 'closed'
        ? `${st.had ? `${name}ning oʻqish vaqti tugadi.` : `${name}ning bepul vaqti tugadi.`} Toʻlov qilinsa, hammasi shu zahoti ochiladi. Ballar saqlangan.`
        : `Hozir ${esc(lastDay(st.until || st.free_until))} kuni oxirigacha ochiq. Yangi kunlar shundan keyin qoʻshiladi.`;
      return `${pic()}<div class="ob-b">
        <div><h1>${title}</h1><p class="s" style="margin-top:8px">${lead}</p></div>
        <div class="ob-pl${plans.length < 2 ? ' one' : ''}" role="radiogroup" aria-label="Muddat">${plans.map((p) => `<button type="button" role="radio" aria-checked="${p.id === v.plan}" class="${p.id === v.plan ? 'on' : ''}" data-plan="${esc(p.id)}">
          <span class="d">${p.then ? 'Birinchi oy' : `${p.days} kun`}</span><b>${sum(p.som)} <small>soʻm</small></b><span class="n">${p.then ? `${p.days} kun, ikkala bot. ${p.held ? `Sinovning ${sum(p.held)} soʻmi hisobda. ` : ''}${esc(lastDay(p.to))}gacha, keyin ${sum(p.then)} soʻm` : 'Ikkala bot ham ochiladi'}</span></button>`).join('')}</div>
        ${ways()}
        ${errBox()}${waitBox()}
        <p class="ob-note">Payme ilovasi boʻlmasa, «Karta bilan»ni bosing: Uzcard yoki Humo raqami Payme sahifasida yoziladi.</p>
        ${st.fresh && o.trial ? `<button type="button" class="li" data-a="trial">Avval sinov darsi: ${sum(o.trial.som)} soʻm</button>` : ''}
        ${op()}</div>`;
    }
    function qrView() {
      return `<div class="ob-b"><button type="button" class="back" data-a="back">${I.back}Orqaga</button>
        <div><h1>Boshqa telefondan toʻlash</h1><p class="s" style="margin-top:8px">Ikkinchi telefonning oddiy kamerasini kodga tuting. Payme sahifasi ochiladi: ${sum(plan().som)} soʻm, ${plan().days} kun.</p></div>
        <div class="ob-qr" id="obQr" role="img" aria-label="Toʻlov QR kodi"></div>
        ${errBox()}${waitBox()}
        <p class="ob-note">Shu telefonning oʻzidan toʻlasangiz, QR kerak emas. Havolani oiladagi boshqa odamga yuborsangiz ham boʻladi.</p>
        <button type="button" class="li" data-a="copy">Toʻlov havolasini nusxalash</button><button type="button" class="go" data-a="pay">Shu telefonda toʻlash</button></div>`;
    }
    const doneView = () => { const st = o.state || {}, d = st.deferred; return `${pic()}<div class="ob-b"><div><h1>${d ? `${st.defer_days || daysLeft(st)} kunga ochildi` : 'Rahmat, hammasi ochildi!'}</h1><p class="s" style="margin-top:8px">${d ? `${esc(lastDay(v.until))} kuni oxirigacha oyni toʻliq toʻlang: ${sum(plan().som)} soʻm. Muhlat bir marta beriladi va oy ichiga kiradi.` : `${esc(o.child || '')}: ${esc(lastDay(v.until))} kuni oxirigacha ochiq.${st.start ? ' Endi demo dars kunini tanlang.' : ''}`}</p></div>
        ${st.start && W ? W.done : st.start ? '<button type="button" class="go" data-a="demo">Demo dars kunini tanlash</button><button type="button" class="li" data-a="start">Ilovani ochish</button>' : '<button type="button" class="go" data-a="start">Boshlash</button>'}</div>`; };
    function draw() {
      const top = el.querySelector('.ob');
      el.innerHTML = `<div class="ob${plan().start || (o.state || {}).start ? ' st' : ''}${W ? ` ${W.cls}` : ''}">${v.view === 'who' ? whoView() : v.view === 'qr' ? qrView() : v.view === 'done' ? doneView() : payView()}</div>`;
      const slot = el.querySelector('.art'); if (slot) { slot.replaceWith(art.el); setMode(v.view === 'done' ? ((o.state || {}).deferred ? 'low' : 'full') : (o.state || {}).phase === 'closed' ? 'empty' : 'low'); }
      if (v.view === 'qr' && v.url) drawQr();
      if (W) W.after(el);
      return top;
    }
    function drawQr() {
      loadQr().then(() => { const box = el.querySelector('#obQr'); if (!box) return; const q = window.qrcode(0, 'M'); q.addData(v.url); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); })
        .catch(() => { v.err = 'QR kod yuklanmadi. Havolani nusxalab yuboring.'; if (!dead && v.view === 'qr') draw(); });
    }
    // Always a fresh question: the server gives the same order again, or a new one when Payme still holds the last try.
    async function link() {
      v.busy = true; v.err = ''; draw();
      try { const r = await o.order(v.plan); v.url = r.url; return v.url; }
      catch (e) { const k = e && (e.code || e.message); v.err = k === 'child' ? 'Toʻlov allaqachon oʻtgan boʻlishi mumkin. Ilovani yopib, qayta oching.' : ERR[k] || 'Toʻlov ochilmadi. Qayta urinib koʻring.'; buzz('error'); return ''; }
      finally { v.busy = false; if (!dead) draw(); }
    }
    // asked every 4 seconds for ten minutes after the Payme page was opened, and at once when the app is seen again
    async function ask(byHand) {
      if (dead || asking) return;
      asking = true; clearTimeout(timer);
      try {
        const st = await o.check();
        if (dead) return;
        const was = o.state || {};
        if (st && st.open && st.until && st.until !== was.until && (!was.until || Date.parse(st.until) > Date.parse(was.until))) {
          v.until = st.until; v.view = 'done'; o.state = st; buzz('success'); draw(); clearTimeout(timer); return;
        }
        if (st && st.open && was.open === false && !st.until) { stop(); if (o.onOpened) o.onOpened(st); return; } // switched off for everybody
        if (st && JSON.stringify(st.plans) !== JSON.stringify(was.plans)) { o.state = { ...was, plans: st.plans }; pick(); draw(); }
        if (byHand) { v.err = 'Toʻlov hali kelmadi. Payme’da tasdiqlangan boʻlsa, bir daqiqa kuting.'; draw(); }
      } catch (e) { if (byHand && !dead) { v.err = ERR.timeout; draw(); } }
      finally { asking = false; if (!dead && v.wait && v.view !== 'done' && Date.now() - since < 600000) timer = setTimeout(ask, 4000); }
    }
    // the first tap on a way to pay while nobody is signed up: the name and the age, then the same way goes on
    const nobody = (a) => { if (o.child || !o.ask) return false; v.then = a; v.view = 'who'; v.err = ''; buzz('light'); draw(); window.scrollTo(0, 0); return true; };
    async function signUp() {
      if (!v.name.trim() || !v.age) { v.err = ERR.child; buzz('error'); draw(); return false; }
      v.busy = true; v.err = ''; draw();
      try { const r = await o.ask({ name: v.name.trim(), age: v.age }); if (dead) return false; o.child = r.child; o.state = r.state || o.state; pick(); v.view = 'pay'; return true; }
      catch (e) { v.err = ERR[e && (e.code || e.message)] || 'Saqlanmadi. Qayta urinib koʻring.'; buzz('error'); return false; }
      finally { v.busy = false; if (!dead) draw(); }
    }
    const goPay = async (a) => {
      if (a === 'qr') { const u = await link(); if (u && !dead) { v.view = 'qr'; awaitPay(); draw(); window.scrollTo(0, 0); } return; }
      const u = await link(); if (u && !dead) { awaitPay(); draw(); o.openLink(u, a); }
    };
    function awaitPay() { v.wait = true; since = Date.now(); clearTimeout(timer); timer = setTimeout(ask, 4000); }
    function seen() { if (!document.hidden && v.view !== 'done' && o.child) { since = Date.now(); ask(); } }
    document.addEventListener('visibilitychange', seen);

    el.onclick = async (e) => {
      const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
      if (b.dataset.plan) { if (plans.length < 2) return; v.plan = b.dataset.plan; v.err = ''; buzz('light'); draw(); const n = el.querySelector(`[data-plan="${v.plan}"]`); if (n) n.focus({ preventScroll: true }); return; }
      if (b.dataset.kid) { buzz('light'); if (o.onKid) { stop(); o.onKid(b.dataset.kid); } return; }
      if (b.dataset.age) { v.age = Number(b.dataset.age); buzz('light'); el.querySelectorAll('[data-age]').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); }); return; }
      const a = b.dataset.a;
      if (['pay', 'card', 'qr'].includes(a)) { if (!nobody(a)) await goPay(a); }
      if (a === 'who') { if (await signUp()) await goPay(v.then); }
      if (a === 'film') { buzz('light'); o.film(); }
      if (a === 'member') { buzz('light'); o.member(); }
      if (a === 'demo' || a === 'level') { stop(); if (o.onOpened) o.onOpened(o.state, a); }
      if (a === 'retry') { buzz('light'); stop(); o.retry(); }
      if (a === 'operator') {
        const text = `Assalomu alaykum! ${o.child || 'Farzandim'} uchun toʻlov boʻyicha savolim bor.`, url = `https://t.me/${encodeURIComponent(o.state.operator)}?text=${encodeURIComponent(text)}`;
        const tg = window.Telegram && window.Telegram.WebApp; buzz('light');
        try { if (tg && tg.initData && tg.openTelegramLink) { tg.openTelegramLink(url); return; } } catch (x) {}
        o.openLink(url, a); return;
      }
      if (a === 'back') { v.view = 'pay'; v.err = ''; draw(); }
      if (a === 'copy') { try { await navigator.clipboard.writeText(v.url); b.textContent = 'Nusxalandi'; } catch (x) { v.err = 'Nusxalab boʻlmadi.'; draw(); } }
      if (a === 'check') { b.disabled = true; ask(true); }
      if (a === 'close') { stop(); o.onClose(); }
      if (a === 'trial') { buzz('light'); stop(); o.trial.open(); }
      if (a === 'start') { stop(); if (o.onOpened) o.onOpened(o.state); }
    };
    el.oninput = (e) => { if (e.target.id === 'obName') v.name = e.target.value; };
    draw();
    return { stop };
  }
  function strip(st) {
    style();
    if (!st || st.phase !== 'ending') return '';
    return `<button type="button" class="ob-strip" data-obuna="1"><span><b>${st.deferred ? `Muhlat: ${daysLeft(st)} kun qoldi` : `${daysLeft(st)} kun qoldi`}</b>${esc(lastDay(st.until))} kuni oxirigacha ochiq</span><em>Toʻlash</em></button>`;
  }
  // ---------- the operator's side ----------
  function staff(o) {
    style();
    let d = o.data, at = -1, err = '', busy = false, f = null;
    const SRC = { payme: 'Payme', cash: 'naqd', card: 'karta', gift: 'bepul', defer: 'muhlat' }, days0 = () => d.settings.defer_days || 5;
    const who = (p) => ({ child: p.child || undefined, legacy: p.legacy || undefined });
    const base = () => ((d.settings.plans || [])[0]) || { days: 30, som: 600000 };
    const WHY = { defer_used: 'Bu oilaga muhlat berilgan. Endi faqat toʻliq toʻlov.', paid: 'Bu oilaning toʻlovi bor, muhlat kerak emas.' };
    function draw() {
      const s = d.settings, off = busy ? 'disabled' : '';
      o.el.innerHTML = `<div class="obs"><p><small>${s.enabled ? `Bepul muddat${s.free_rule === 'listed' ? ' (faqat tanlanganlarga)' : ''}: ${esc(lastDay(s.free_until))} oxirigacha. Payme toʻlovi oʻzi ochadi.` : 'Obuna hali yoqilmagan: hammaga ochiq.'}</small></p>
      ${d.people.map((p, i) => `<div class="p"><div class="h"><div><b>${esc(p.name)}</b><small>${p.last ? `${p.last.days} kun · ${SRC[p.last.source] || ''}${p.last.amount ? ` · ${sum(p.last.amount)} soʻm` : ''}` : 'toʻlov yoʻq'}</small></div>
        <span class="t ${p.until && p.open && !p.deferred ? 'ok' : p.open ? '' : 'no'}">${p.deferred && p.open ? `muhlat, ${esc(lastDay(p.until))} gacha` : p.until && p.open ? `${esc(lastDay(p.until))} gacha` : p.open ? 'bepul muddat' : 'yopiq'}</span></div>
        ${at === i ? `<div class="f">
          ${p.defer_used ? '<small>Muhlat bir marta berilgan, boshqa berilmaydi.</small>' : `<button type="button" class="k" data-s="defer" ${off}>${days0()} kun muhlat berish</button><small>Oilaga bir marta. Bot hozir ochiladi, ${days0()} kundan keyin yopiladi. Bu kunlar oy ichiga kiradi.</small>`}
          <div class="r"><label>Kun<input data-f="days" inputmode="numeric" value="${esc(f.days)}"></label><label style="flex:2">Olingan pul, soʻm<input data-f="som" inputmode="numeric" value="${esc(sum(f.som))}"></label></div>
          ${err ? `<p class="e" role="alert">${esc(err)}</p>` : ''}
          <div class="r"><button type="button" data-s="cash" ${off}>Naqd oldim</button><button type="button" data-s="card" ${off}>Kartaga oldim</button>${o.owner ? `<button type="button" data-s="gift" ${off}>Bepul ochish</button>` : ''}</div>
          <button type="button" class="x" data-s="shut">Yopish</button></div>`
        : `<div class="r"><button type="button" class="k" data-s="open" data-i="${i}">Ochish yoki muhlat</button>${o.owner && p.last && p.last.source !== 'payme' && p.open && p.until ? `<button type="button" class="x" data-s="undo" data-i="${i}">Oxirgisini bekor qilish</button>` : ''}</div>`}</div>`).join('') || '<p>Oʻquvchi yoʻq</p>'}</div>`;
    }
    const run = async (fn) => { busy = true; err = ''; draw(); try { const r = await fn(); if (r) { d = { ...d, ...r }; at = -1; } } catch (e) { err = WHY[e && (e.code || e.message)] || 'Saqlanmadi. Qayta urinib koʻring.'; } busy = false; draw(); };
    o.el.oninput = (e) => { const k = e.target.dataset.f; if (k) f[k] = e.target.value.replace(/\D/g, ''); };
    o.el.onclick = async (e) => {
      const b = e.target.closest('button[data-s]'); if (!b || busy) return;
      const k = b.dataset.s, p = d.people[b.dataset.i === undefined ? at : Number(b.dataset.i)];
      if (k === 'open') { at = Number(b.dataset.i); f = { days: base().days, som: base().som }; err = ''; draw(); return; }
      if (k === 'shut') { at = -1; draw(); return; }
      if (k === 'defer') { if (!o.confirm || await o.confirm(`${p.name}: ${days0()} kun muhlat berilsinmi? Bu oilaga faqat bir marta.`)) run(() => o.defer(who(p))); return; }
      if (k === 'undo') { if (!o.confirm || await o.confirm(`${p.name}: oxirgi ${p.last.days} kun bekor qilinsinmi?`)) run(() => o.undo({ id: p.last.id })); return; }
      const days = Number(f.days), som = Number(f.som);
      if (!(days >= 1 && days <= 90)) { err = 'Kun 1 dan 90 gacha boʻlsin.'; draw(); return; }
      if (k !== 'gift' && !(som >= 1000 && som <= 10000000)) { err = 'Pul 1 000 dan 10 000 000 soʻmgacha boʻlsin.'; draw(); return; }
      if (!o.confirm || await o.confirm(`${p.name}: ${days} kun hozir ochilsinmi?${k === 'gift' ? '' : ` ${sum(som)} soʻm olindi.`}`)) run(() => o.grant({ ...who(p), days, som, source: k }));
    };
    draw();
  }
  window.Obuna = { show, strip, lastDay, img, staff };
})();
