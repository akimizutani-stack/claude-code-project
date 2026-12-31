/* あそびのエンジン
   AIが書くのは「レシピ」(短いJSON)だけ。ここにある部品を並べて遊べる形にする。
   レシピは信用しない入力として扱い、clean() を通したものだけを動かす。 */
const Asobi = (() => {
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const noise = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const INK = '#1d2b64';
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- けしき：そら上, そら下, おくの丘, じめん ---------- */
  const SCENES = {
    field: ['#7fd0ff', '#e4f7ff', '#8fd470', '#66bd4e'], flower: ['#ffc2dc', '#fff0f6', '#a6dd7c', '#7cc95b'],
    forest: ['#a5e3d2', '#effbe6', '#4f9f6a', '#3b8455'], sea: ['#59c3f0', '#c8f2ff', '#2f8fd0', '#f4d58d'],
    under: ['#0f6fae', '#3cb0d8', '#17608f', '#e3c383'], space: ['#1a1548', '#4a3590', '#6f58b8', '#8d7ad0'],
    night: ['#18245c', '#4a5a9c', '#2d4a72', '#335f5c'], snow: ['#a9cdee', '#eef7ff', '#d3e4f5', '#ffffff'],
    autumn: ['#ffd29a', '#fff1d6', '#e0823d', '#c9a04c'], spooky: ['#2c1a55', '#8a4a8f', '#4b3270', '#6b4f3c'],
    xmas: ['#152a5e', '#4c6fae', '#8fb0d6', '#f2f7ff'], sweets: ['#ffd0e6', '#fff6e0', '#ffb3c9', '#f6cf96'],
    room: ['#ffe3b0', '#fff3d9', '#f3c98a', '#d79a5e'], town: ['#93d5ff', '#f0faff', '#b7bfd0', '#a3a9b8'],
    volcano: ['#ff9a6b', '#ffe0b8', '#a0503c', '#7d4634'], sky: ['#4fb4f5', '#d9f1ff', '#ffffff', '#f2f9ff']
  };
  const OPEN = { field: 1, flower: 1, forest: 1, night: 1, snow: 1, autumn: 1, spooky: 1, xmas: 1, town: 1, volcano: 1 }; // かざりを使い回してよい外のけしき
  const DARK = { space: 1, night: 1, spooky: 1, xmas: 1, under: 1 };

  /* ---------- 絵 ---------- */
  let x; // いま描いている 2D コンテキスト
  const RB = ['#ff5a4e', '#ff9f2e', '#ffdb3a', '#4fc36a', '#4aa8f0', '#a56bea'];
  const paint = (c, r) => { if (c !== 'rainbow') return c || '#ff86b6'; const g = x.createLinearGradient(-r, -r * .6, r, r * .6); RB.forEach((k, i) => g.addColorStop(i / 5, k)); return g; };
  const oval = (a, b, w, h, f, r = 0) => { x.beginPath(); x.ellipse(a, b, Math.max(0, w), Math.max(0, h), r, 0, TAU); x.fillStyle = f; x.fill(); };
  const path = (d, f) => { x.fillStyle = f; x.fill(new Path2D(d)); };
  const line = (d, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(d)); };
  const box = (a, b, w, h, r, f) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = f; x.fill(); };
  // どれも半径50くらい、中心(0,0)
  const SHAPES = {
    flower(c) { for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * TAU / 6); oval(0, -27, 17, 23, c === 'rainbow' ? RB[i] : c); x.restore(); } x.strokeStyle = '#0002'; x.lineWidth = 2; oval(0, 0, 14, 14, c === '#ffdb3a' ? '#a8621d' : '#ffd23f'); },
    star(c) { let d = ''; for (let i = 0; i < 10; i++) { const r = i % 2 ? 23 : 50, a = i * TAU / 10 - TAU / 4; d += (i ? 'L' : 'M') + cos(a) * r + ' ' + sin(a) * r; } path(d + 'Z', paint(c, 50)); line(d + 'Z', '#0002', 3); },
    heart(c) { path('M0 44C-66 4-46-44-20-42C-6-41 0-28 0-22C0-28 6-41 20-42C46-44 66 4 0 44Z', paint(c, 48)); oval(-22, -22, 8, 11, '#fff8', .5); },
    ball(c) { oval(0, 0, 44, 44, paint(c, 44)); x.globalAlpha *= .22; path('M-36 24A44 44 0 0 0 44 4A46 46 0 0 1-36 24Z', '#000'); x.globalAlpha /= .22; oval(-16, -18, 11, 8, '#fffb', -.6); },
    gem(c) { path('M-28-34L28-34L48-8L0 46L-48-8Z', paint(c, 46)); path('M-28-34L-14-8L0 46L-48-8Z', '#fff5'); path('M28-34L14-8L48-8Z', '#0002'); line('M-48-8L48-8', '#fff8', 3); },
    drop(c) { path('M0-48C22-14 36 0 36 18A36 32 0 0 1-36 18C-36 0-22-14 0-48Z', paint(c, 40)); oval(-14, 16, 7, 12, '#fff9', .3); },
    leaf(c) { path('M-42 30C-50-30 10-50 44-42C50 0 18 46-42 30Z', paint(c, 44)); line('M-36 26L30-28', '#fff8', 4); },
    egg(c) { oval(0, 4, 36, 45, paint(c, 40)); for (let i = 0; i < 5; i++) oval(-24 + i * 12, 6 + (i % 2 ? 8 : -8), 5, 5, '#fffb'); },
    gift(c) { box(-40, -16, 80, 58, 6, paint(c, 44)); box(-46, -30, 92, 22, 6, paint(c, 46)); box(-8, -30, 16, 72, 0, '#fff3b0'); path('M0-30C-40-62-44-26 0-30C44-26 40-62 0-30Z', '#fff3b0'); },
    balloon(c) { line('M0 34Q10 44 0 56', INK, 2); oval(0, -8, 34, 40, paint(c, 38)); path('M-7 30L7 30L0 40Z', c === 'rainbow' ? RB[5] : c); oval(-13, -24, 7, 11, '#fff9', .4); },
    candy(c) { path('M-28 0L-52-20L-50 20ZM28 0L52-20L50 20Z', paint(c, 50)); oval(0, 0, 30, 27, paint(c, 30)); line('M-10-22Q4 0-10 22M10-22Q24 0 10 22', '#fff9', 6); },
    snow(c) { for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * TAU / 6); line('M0 0L0-44M0-26L-12-38M0-26L12-38', c === 'rainbow' ? RB[i] : c, 7); x.restore(); } },
    snowman(c) { oval(0, 22, 36, 28, '#fff'); oval(0, -20, 25, 23, '#fff'); oval(-9, -23, 3, 4, INK); oval(9, -23, 3, 4, INK); path('M0-18L20-13L0-11Z', '#ff8f1f'); box(-24, -3, 48, 9, 4, paint(c, 24)); },
    mound(c) { path('M-54 34C-44-10-24-24 0-24C24-24 44-10 54 34Z', c || '#94603a'); for (let i = 0; i < 6; i++) oval(-30 + i * 12, 12 - (i % 3) * 11, 4, 3, '#0002'); },
    hole(c) { oval(0, 10, 54, 26, c || '#94603a'); oval(0, 7, 45, 19, '#3a2010'); },
    dress(c) { path('M-15-46L-9-30L9-30L15-46L23-40L16-8L45 38Q0 54-45 38L-16-8L-23-40Z', paint(c, 45)); line('M-16-8Q0-2 16-8', '#fffb', 5); line('M-36 32Q0 46 36 32', '#fff9', 4); },
    car(c) { path('M-28-8L-16-32L16-32L30-8Z', '#cfeeff'); line('M0-32L0-8', '#fff', 5); box(-48, -12, 96, 34, 12, paint(c, 48)); line('M-29-8L-17-32L17-32L31-8', c === 'rainbow' ? RB[0] : c, 6); oval(-27, 23, 13, 13, INK); oval(27, 23, 13, 13, INK); oval(-27, 23, 5, 5, '#fff'); oval(27, 23, 5, 5, '#fff'); oval(44, 0, 4, 5, '#fff3b0'); },
    house(c) { box(-34, -6, 68, 50, 4, '#fff3d9'); path('M-46-4L0-46L46-4Z', paint(c, 46)); box(-10, 14, 20, 30, 3, '#a5673a'); }
  };
  const pale = o => o.s === 'snowman' || o.c?.[0] === '#' && parseInt(o.c.slice(1, 3), 16) + parseInt(o.c.slice(3, 5), 16) + parseInt(o.c.slice(5, 7), 16) > 640;
  function sprite(o, a, b, size, rot = 0, sx = 1) {
    if (!o) return; x.save(); x.translate(a, b); x.rotate(rot); x.scale(sx, 1);
    if (o.s) { x.scale(size / 100, size / 100); if (pale(o)) { x.shadowColor = '#34558fcc'; x.shadowBlur = size * .09 * x.canvas.width / 700; } SHAPES[o.s](o.c); }
    else { x.font = `${size * .86}px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(o.e, 0, size * .05); }
    x.restore();
  }
  const label = (s, a, b, z, f = '#fff') => { x.font = `800 ${z}px "RocknRoll One","M PLUS Rounded 1c",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = z * .3; x.strokeText(s, a, b); x.fillStyle = f; x.fillText(s, a, b); };

  function scenery(name, deco, W, H, t) {
    const [a, b, hill, gr] = SCENES[name], hz = H * .4, g = x.createLinearGradient(0, 0, 0, hz + 30); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (name === 'room') { x.globalAlpha = .5; for (let i = 0; i < W / 46; i++) box(i * 46, 0, 22, hz + 10, 0, '#ffd998'); x.globalAlpha = 1; box(W * .12, hz * .42, 92, 84, 8, '#fff'); box(W * .12 + 8, hz * .42 + 8, 76, 68, 4, '#9ddcff'); box(W * .12 + 43, hz * .42 + 8, 6, 68, 0, '#fff'); }
    else if (name === 'under') for (let i = 0; i < 14; i++) { const q = (noise(i) + t * .03 * (1 + noise(i + 9))) % 1; x.globalAlpha = .4; oval(noise(i + 40) * W, H - q * H, 4 + noise(i) * 9, 4 + noise(i) * 9, '#e2fbff'); x.globalAlpha = 1; }
    else if (DARK[name]) { for (let i = 0; i < 40; i++) { x.globalAlpha = .35 + .65 * Math.abs(sin(t * 1.300 + i)); oval(noise(i) * W, noise(i + 60) * hz, 1.800, 1.800, '#fff'); } x.globalAlpha = 1; oval(W * .84, hz * .42, 28, 28, name === 'space' ? '#ffb95e' : '#fff0b8'); if (name === 'space') { x.save(); x.translate(W * .84, hz * .42); x.rotate(-.3); x.strokeStyle = '#ffe4bd'; x.lineWidth = 6; x.beginPath(); x.ellipse(0, 0, 46, 11, 0, 0, TAU); x.stroke(); x.restore(); oval(W * .84, hz * .42 - 9, 26, 19, '#ffb95e'); } }
    else { oval(W * .85, hz * .36, 30, 30, '#ffe04a'); for (let i = 0; i < 4; i++) { const q = ((noise(i + 3) + t * .006 * (1 + i * .3)) % 1.300 - .15) * W, y = hz * (.22 + i * .16); x.globalAlpha = .9; oval(q, y, 32, 12, '#fff'); oval(q + 17, y - 9, 19, 14, '#fff'); oval(q - 15, y - 5, 15, 11, '#fff'); } x.globalAlpha = 1; }
    if (name !== 'room') { x.fillStyle = hill; x.beginPath(); x.moveTo(0, hz + 10); x.bezierCurveTo(W * .2, hz - 50, W * .34, hz - 30, W * .5, hz + 2); x.bezierCurveTo(W * .66, hz - 44, W * .86, hz - 38, W, hz + 2); x.lineTo(W, H); x.lineTo(0, H); x.fill(); }
    if (name === 'volcano') { path(`M${W * .3} ${hz + 20}L${W * .44} ${hz - 88}L${W * .56} ${hz - 88}L${W * .72} ${hz + 20}Z`, '#7d3d32'); path(`M${W * .44} ${hz - 88}L${W * .56} ${hz - 88}L${W * .53} ${hz - 48}L${W * .5} ${hz - 66}L${W * .47} ${hz - 40}Z`, '#ff5a2e'); }
    if (name === 'town') for (let i = 0; i < W / 54; i++) { const h = 50 + noise(i + 5) * 70; box(i * 54 + 4, hz + 12 - h, 44, h + 6, 4, ['#f6b26b', '#7fb7e8', '#f28f8f', '#9fd08a'][i % 4]); for (let k = 0; k < 4; k++) box(i * 54 + 12 + (k % 2) * 17, hz + 22 - h + (k >> 1) * 20, 10, 11, 2, '#fff9'); }
    const n = Math.ceil(W / 92); deco.length && Array.from({ length: n }, (_, i) => sprite(deco[i % deco.length], (i + .5) * W / n + (noise(i + 80) - .5) * 26, hz - 8 + noise(i + 90) * 10, 58 + noise(i + 70) * 20));
    x.fillStyle = gr; x.beginPath(); x.moveTo(0, hz + 26); x.quadraticCurveTo(W * .5, hz + 4, W, hz + 26); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    x.globalAlpha = .14; for (let i = 0; i < 22; i++) oval(noise(i + 120) * W, hz + 50 + noise(i + 121) * (H - hz - 50), 13, 4, DARK[name] ? '#fff' : '#000'); x.globalAlpha = 1;
  }

  /* ---------- レシピの検査 ---------- */
  const KINDS = ['choose', 'collect', 'tap', 'put', 'catch', 'chase', 'run', 'rub', 'grow', 'stack', 'wait', 'open'];
  const FX = ['confetti', 'hearts', 'stars', 'snow', 'petals', 'fireworks'];
  const str = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>\u202a-\u202e]/g, ' ').trim().slice(0, n) : '';
  const num = (v, a, b, d) => Number.isFinite(+v) && v !== null && v !== '' ? clamp(Math.round(+v), a, b) : d;
  const NAMED = { red: '#f2382c', pink: '#ff86b6', orange: '#ff9f2e', yellow: '#ffdb3a', green: '#4fc36a', lightblue: '#74d6ff', blue: '#3a6df0', purple: '#a56bea', white: '#ffffff', black: '#2b2533', brown: '#a5673a', gray: '#9aa0ad', gold: '#f3b71b', silver: '#c9d2de' };
  const colour = v => v === 'rainbow' ? v : /^#[0-9a-f]{6}$/i.test(v) ? v : Object.hasOwn(NAMED, v) ? NAMED[v] : null;
  const isEmoji = v => typeof v === 'string' && v.length <= 14 && /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(v) && !/[\p{L}<>&"']/u.test(v);
  function cleanSprite(o, keys, d) {
    if (typeof o === 'string') o = o[0] === '$' ? { use: o.slice(1) } : { e: o };
    if (!o || typeof o !== 'object') return d;
    if (typeof o.use === 'string' && keys.includes(o.use)) return { use: o.use };
    if (typeof o.s === 'string' && Object.hasOwn(SHAPES, o.s)) return { s: o.s, c: colour(o.c) || (o.s === 'mound' || o.s === 'hole' ? '#94603a' : '#ff86b6') };
    return isEmoji(o.e) ? { e: o.e } : d;
  }
  const list = (v, keys, n, d) => { const a = (Array.isArray(v) ? v : v ? [v] : []).slice(0, n).map(o => cleanSprite(o, keys)).filter(Boolean); return a.length ? a : d; };
  /* 使えるレシピなら整えて返す。直せないものは null */
  function clean(r) {
    if (!r || typeof r !== 'object' || !Array.isArray(r.steps)) return null;
    const keys = [], steps = [], STAR = [{ s: 'star', c: '#ffdb3a' }];
    for (const q of r.steps.slice(0, 8)) {
      if (!q || !KINDS.includes(q.k)) continue; const s = { k: q.k, text: str(q.text, 40) || 'やってみよう！' };
      if (q.k === 'choose') {
        s.options = (Array.isArray(q.options) ? q.options : []).slice(0, 12).map(o => { const p = cleanSprite(o, []); return p && { ...p, label: str(o.label, 10) }; }).filter(Boolean);
        if (s.options.length < 2) continue; s.key = str(q.key, 12) || 'a' + steps.length; s.multi = !!q.multi; keys.push(s.key);
      } else {
        s.items = list(q.items, keys, 8, keys.length ? [{ use: keys[keys.length - 1] }] : STAR);
        s.target = cleanSprite(q.target, keys, { s: 'gift', c: '#f2382c' }); s.after = cleanSprite(q.after, keys, null); s.tool = cleanSprite(q.tool, keys, null);
        s.into = cleanSprite(q.into, keys, { e: '🧺' }); s.friends = list(q.friends, keys, 6, []);
        const lim = { collect: [3, 40, 12], tap: [3, 20, 8], put: [3, 40, 10], catch: [3, 25, 10], chase: [1, 15, 5], run: [6, 30, 12], rub: [4, 16, 9], grow: [1, 1, 1], stack: [3, 14, 7], wait: [3, 9999, 100], open: [1, 6, 3] }[q.k]; s.n = num(q.n, ...lim);
        if (q.k === 'wait') { s.unit = str(q.unit, 6); s.label = str(q.label, 12); s.scenes = (Array.isArray(q.scenes) ? q.scenes : []).filter(v => Object.hasOwn(SCENES, v)).slice(0, 6); }
        s.bag = !!q.bag; if (q.k === 'rub') s.mud = q.mud === true || !!s.tool && !list(q.items, keys, 1, null); // よごれの絵がない時だけ、どろにする
      }
      if (Object.hasOwn(SCENES, q.scene)) s.scene = q.scene; steps.push(s);
    }
    if (!steps.length) return null; const e = r.end && typeof r.end === 'object' ? r.end : {}, n = r.note && typeof r.note === 'object' ? r.note : {};
    return { v: 1, title: str(r.title, 24) || 'わたしの ゲーム', say: str(r.say, 120), scene: Object.hasOwn(SCENES, r.scene) ? r.scene : 'field', deco: list(r.deco, [], 4, []), hero: cleanSprite(r.hero, [], { e: '🐰' }), steps, end: { text: str(e.text, 40) || 'できた！', fx: FX.includes(e.fx) ? e.fx : 'confetti', items: list(e.items, keys, 6, []) }, note: { did: str(n.did, 90), ask: str(n.ask, 60) } };
  }

  /* ---------- おと ---------- */
  let ac = null, mute = false;
  const wake = () => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => {}); } catch {} };
  function tone(f, d = .16, v = .09, ty = 'triangle', to = f, w = 0) { if (!ac || mute) return; const n = ac.currentTime + w, o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(to, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); }
  const chime = a => a.forEach((f, i) => tone(f, .35, .09, 'triangle', f, i * .09)), pop = k => tone(440 + (k % 8) * 62, .13, .08, 'sine', 800), thud = () => { tone(150, .15, .2, 'sine', 55); };

  /* ---------- あそぶ ---------- */
  function mount(host, recipe, opt = {}) {
    const r = clean(recipe); if (!r) throw new Error('recipe');
    const knob = { speed: 1, size: 1, count: 1, ...opt.knobs };
    host.textContent = ''; const cv = document.createElement('canvas'), cap = document.createElement('p'), ok = document.createElement('button');
    cv.className = 'as-c'; cap.className = 'as-t'; ok.className = 'as-ok'; cap.setAttribute('aria-live', 'polite'); ok.textContent = 'これで いく！'; ok.hidden = true; host.append(cv, cap, ok);
    const X = cv.getContext('2d'); let W = 390, H = 700, S = 1, D = 1, t = 0, i = -1, s = null, q = null, bag = [], fx = [], choice = {}, scene = r.scene, over = false, idle = 0, joy = 0, wait = 0, hold = false, px = 0, py = 0, raf = 0, last = 0, dead = false, me = 0, fin = 0;
    const size = () => { const b = host.getBoundingClientRect(); D = Math.min(devicePixelRatio || 1, 2); cv.width = b.width * D; cv.height = b.height * D; S = Math.min(b.width / 390, b.height / (b.width > b.height ? 480 : 640)) || 1; W = b.width / S; H = b.height / S; };
    const ro = new ResizeObserver(() => { size(); if (s && !over && q.relay) q.relay(); }); ro.observe(host); size();
    const say = v => { cap.textContent = v; cap.style.fontSize = ''; const b = cap.clientWidth, f = parseFloat(getComputedStyle(cap).fontSize), m = Math.max(...v.split(/\s+/).map(q => q.length)); if (b && m * f > b) cap.style.fontSize = Math.max(16, b / m - .5) + 'px'; opt.say?.(v); };
    const real = o => o?.use ? pick(choice[o.use] || [{ s: 'star', c: '#ffdb3a' }]) : o, any = a => real(pick(a));
    const Z = v => v * knob.size, many = n => Math.max(1, Math.round(n * knob.count));
    const burst = (a, b, n, o, v = 190) => { for (let k = 0; k < (calm ? n / 3 : n); k++) { const g = rnd(0, TAU), w = rnd(50, v); fx.push({ x: a, y: b, vx: cos(g) * w, vy: sin(g) * w - 70, g: 380, l: rnd(.5, 1), o, z: rnd(8, 18), c: pick(RB) }); } };
    const good = (a, b) => { joy = .5; idle = 0; me++; pop(me); burst(a, b, 6); };
    const next = () => { if (wait || over) return; wait = .95; chime([523, 659, 784]); joy = 1; };

    /* それぞれの部品：init で q を作り、up/draw/down/move/hint を持たせる */
    const make = {
      choose() { const o = s.options, got = new Set(); let g = []; const lay = () => { const k = W > H ? Math.min(6, o.length) : o.length <= 4 ? 2 : 3, ro = Math.ceil(o.length / k), w = Math.min(130, (W - 24) / k), h = Math.min(138, (H - 230) / ro), y0 = 104 + (H - 210 - h * ro) / 2; g = o.map((p, n) => { const row = n / k | 0, c = Math.min(k, o.length - row * k); return { x: W / 2 + (n % k - (c - 1) / 2) * w, y: y0 + h * (row + .5), w: w - 10, h: h - 10 }; }); }; lay();
        ok.onclick = () => { if (!got.size) return; choice[s.key] = [...got].map(n => o[n]); ok.hidden = true; next(); };
        return { relay: lay, draw() { o.forEach((p, n) => { const b = g[n], on = got.has(n), z = on || got.size && !s.multi ? 0 : Math.sin(t * 4 + n * .7) * 2; x.save(); x.translate(b.x, b.y); box(-b.w / 2 - 4 - z, -b.h / 2 - 4 - z, b.w + 8 + z * 2, b.h + 8 + z * 2, 26, on ? '#ff5a4e' : '#ffd23f'); box(-b.w / 2, -b.h / 2, b.w, b.h, 22, '#fff'); const l = p.label ? 11 : 0; sprite(p, 0, -l, Math.min(b.w, b.h - l * 2) * .7); if (l) { x.font = `800 15px "M PLUS Rounded 1c",sans-serif`; x.fillStyle = INK; x.textAlign = 'center'; x.fillText(p.label, 0, b.h / 2 - 12, b.w - 8); } x.restore(); }); },
          down(a, b) { const n = g.findIndex(p => Math.abs(p.x - a) < p.w / 2 + 4 && Math.abs(p.y - b) < p.h / 2 + 4); if (n < 0 || wait) return; good(g[n].x, g[n].y); if (s.multi) { got.has(n) ? got.delete(n) : got.add(n); ok.hidden = !got.size; } else { got.add(n); choice[s.key] = [o[n]]; next(); } }, hint: () => got.size ? null : [g[0].x, g[0].y] }; },
      collect() { const n = many(s.n), I = [], fly = [], z = Z(54), by = () => H - 74; let k = 0; const put = f => Object.assign(f, { o: any(s.items), g: 0 }), lay = () => { I.length = 0; const cx = Math.max(4, Math.round(W / 84)), ro = Math.max(2, Math.round((H * .6 - 130) / 78)); for (let a = 0; a < ro; a++) for (let b = 0; b < cx; b++) I.push(put({ x: (b + .5 + (a % 2 ? .18 : -.18)) * W / cx + rnd(-8, 8), y: H * .4 + 34 + a * (H * .6 - 180) / Math.max(1, ro - 1) + rnd(-8, 8), p: rnd(0, 6) })); }; lay();
        const F = s.friends.map((o, a) => ({ o: real(o), x: W * (.2 + a * .2), y: H * .5, w: 1 + a * .6, to: null })); const take = f => { if (f.g < 1 || k + fly.length >= n) return; fly.push({ o: f.o, x: f.x, y: f.y, sx: f.x, sy: f.y, u: 0 }); put(f); f.g = -1.200; good(f.x, f.y); };
        return { relay: lay, up(d) { for (const f of I) f.g = Math.min(1, f.g + d * 2); for (const f of fly) { f.u += d * 2; const u = Math.min(1, f.u); f.x = f.sx + (W / 2 - f.sx) * u; f.y = f.sy + (by() - 20 - f.sy) * u - sin(u * Math.PI) * 60; if (u >= 1) { f.x = -99; bag.push(f.o); k++; if (k >= n) next(); } } for (let a = fly.length; a--;) if (fly[a].u >= 1) fly.splice(a, 1);
            for (const f of F) { if ((f.w -= d) > 0) continue; f.to ??= pick(I.filter(p => p.g >= 1)); if (!f.to) continue; const a = f.to.x - f.x, b = f.to.y - f.y, m = hyp(a, b); if (m < 8) { take(f.to); f.to = null; f.w = rnd(.8, 1.800); } else { f.x += a / m * 90 * d; f.y += b / m * 90 * d; } } },
          draw() { for (const f of I) if (f.g > 0) sprite(f.o, f.x, f.y, z * f.g, sin(t * 2 + f.p) * .1); for (const f of F) sprite(f.o, f.x, f.y - Math.abs(sin(t * 7)) * 6, 62); const b = by(); sprite(s.into, W / 2, b, 104); bag.slice(-7).forEach((o, a) => sprite(o, W / 2 - 36 + a * 12, b - 34 - (a % 2) * 9, 30, a - 3)); for (const f of fly) sprite(f.o, f.x, f.y, z, f.u * 5); label(`${k}/${n}`, W / 2 + 76, b + 14, 24); },
          touch(a, b) { let m = null, d = 40; for (const f of I) { const v = hyp(f.x - a, f.y - b); if (f.g >= 1 && v < d) { d = v; m = f; } } if (m) take(m); }, hint: () => { const f = I.find(f => f.g >= 1 && f.y > H * .5); return f && [f.x, f.y]; } }; },
      tap() { const n = many(s.n), c = () => [W / 2, H * .6]; let k = 0, h = 0; return { up(d) { h = Math.max(0, h - d * 5); }, draw() { const [a, b] = c(), z = Z(200) * (1 - h * .12), g = s.after ? k / n : 0; oval(a, b + z * .42, z * .44, 13, '#0002'); x.globalAlpha = 1 - g; sprite(s.target, a + sin(t * 60) * h * 5, b, z); if (g) { x.globalAlpha = g; sprite(real(s.after), a, b, z); } x.globalAlpha = 1; if (s.tool) sprite(real(s.tool), a + 74 - h * 34, b - 74 + h * 44, 92, .3 - h * .9); dots(k, n); }, down() { if (k >= n || h > .6) return; k++; h = 1; thud(); const [a, b] = c(); good(a, b - 20); if (k >= n) next(); }, hint: c }; },
      put() { const n = s.bag && bag.length ? Math.min(40, bag.length) : many(s.n), src = s.bag && bag.length ? bag.slice(0, n) : Array.from({ length: n }, () => any(s.items)), fly = [], c = () => [W / 2, H * .7]; let k = 0, went = 0, h = 0; const throwIt = () => { if (went >= n) return; fly.push({ o: src[went++], u: 0, a: rnd(-46, 46) }); tone(420 + went % 6 * 60, .12, .07, 'sine', 300); idle = 0; };
        return { up(d) { h = Math.max(0, h - d * 4); if (hold && (wait2 -= d) <= 0) { wait2 = .17; throwIt(); } for (const f of fly) if (f.u < 1 && (f.u += d * 2.600) >= 1) { f.u = 1; k++; h = 1; joy = .3; if (!s.bag) bag.push(f.o); if (k >= n) next(); } }, draw() { const [a, b] = c(); oval(a, b + 74, 92, 14, '#0002'); const z = 30 * Math.min(1.400, knob.size); fly.filter(f => f.u >= 1).slice(-32).forEach((f, m) => { const row = m / 8 | 0; sprite(f.o, a - 62 + (m % 8) * 18, b - 44 - row * 15 - sin((m % 8 + .5) / 8 * Math.PI) * 10, z, noise(m) - .5); }); sprite(s.into, a, b + 6, Z(178) * (1 + h * .05)); for (const f of fly) if (f.u < 1) sprite(f.o, a + f.a * f.u, H * .4 + (b - 50 - H * .4) * f.u - sin(f.u * Math.PI) * 46, Z(50), f.u * 4); src.slice(went, went + 3).forEach((o, m) => sprite(o, a + (m - 1) * 58, H * .4 - Math.abs(sin(t * 4 + m)) * 10, Z(48))); label(`のこり ${n - k}`, a, H * .4 - 58, 22); }, down() { wait2 = .3; throwIt(); }, hint: () => [W / 2, H * .7] }; },
      catch() { const n = many(s.n), I = []; let k = 0, bx = W / 2, sp = 0; return { up(d) { if ((sp -= d) <= 0 && k < n) { sp = .75 / knob.speed; I.push({ o: any(s.items), x: rnd(40, W - 40), y: 60, v: rnd(110, 160) * knob.speed, r: rnd(-2, 2) }); } if (hold) bx += (px - bx) * Math.min(1, d * 14); for (const f of I) { f.y += f.v * d; if (!f.c && Math.abs(f.x - bx) < 62 && f.y > H - 150 && f.y < H - 76) { f.c = 1; k++; bag.push(f.o); good(f.x, f.y); if (k >= n) next(); } } for (let a = I.length; a--;) if (I[a].c || I[a].y > H + 40) I.splice(a, 1); }, draw() { for (const f of I) sprite(f.o, f.x, f.y, Z(54), f.r * t); sprite(s.into, bx, H - 88, 122); label(`${k}/${n}`, W - 52, H * .4, 26); }, move() {}, hint: () => k ? null : [bx, H - 88] }; },
      chase() { const n = many(s.n), I = []; let k = 0; const add = () => I.push({ o: any(s.items), x: rnd(50, W - 50), y: rnd(H * .45, H - 90), a: rnd(0, TAU), z: 0 }); for (let a = 0; a < Math.min(4, n); a++) add(); return { up(d) { for (const f of I) { f.z = Math.min(1, f.z + d * 3); f.a += rnd(-2, 2) * d; const v = 74 * knob.speed * d; f.x += cos(f.a) * v; f.y += sin(f.a) * v; if (f.x < 40 || f.x > W - 40) { f.a = Math.PI - f.a; f.x = clamp(f.x, 40, W - 40); } if (f.y < H * .43 || f.y > H - 80) { f.a = -f.a; f.y = clamp(f.y, H * .43, H - 80); } } }, draw() { for (const f of I) { oval(f.x, f.y + Z(34), Z(26), 7, '#0002'); sprite(f.o, f.x, f.y - Math.abs(sin(t * 8 + f.a)) * 8, Z(78) * f.z, sin(t * 8) * .08); } label(`${k}/${n}`, W - 52, H * .4, 26); }, touch(a, b) { const m = I.findIndex(f => f.z >= 1 && hyp(f.x - a, f.y - b) < Math.max(46, Z(46))); if (m < 0) return; bag.push(I[m].o); good(I[m].x, I[m].y); I.splice(m, 1); k++; if (k >= n) next(); else if (k + I.length < n) add(); }, hint: () => I[0] && [I[0].x, I[0].y] }; },
      run() { const T = many(s.n), c = any(s.items); let hx = W / 2, hy = H * .78, cx = W * .2, cy = H * .5, left = T, ouch = 0; return { up(d) { left -= d; ouch = Math.max(0, ouch - d); if (hold) { hx += (clamp(px, 30, W - 30) - hx) * Math.min(1, d * 9); hy += (clamp(py, H * .43, H - 60) - hy) * Math.min(1, d * 9); idle = 0; } const a = hx - cx, b = hy - cy, m = hyp(a, b) || 1, v = 88 * knob.speed * d; if (!ouch) { cx += a / m * Math.min(m, v); cy += b / m * Math.min(m, v); if (m < 46) { ouch = 1.600; joy = .8; for (let k = 0; k < 10; k++) fx.push({ x: hx, y: hy - 20, vx: rnd(-90, 90), vy: rnd(-170, -60), g: 120, l: 1.200, o: { s: 'heart', c: '#ff5a8a' }, z: 22, c: '#fff' }); chime([659, 784]); } } else if (ouch < .6) { cx += (clamp(W - hx, 50, W - 50) - cx) * d * 5; cy += (H * .48 - cy) * d * 5; } if (left <= 0) next(); }, draw() { oval(cx, cy + 40, 32, 8, '#0002'); sprite(c, cx, cy - Math.abs(sin(t * 8)) * 8, Z(92), sin(t * 8) * .07); oval(hx, hy + 36, 28, 7, '#0002'); sprite(r.hero, hx, hy - Math.abs(sin(t * 10)) * 6, 78); if (ouch > .6) label('ぎゅーっ！', hx, hy - 74, 28); label(`あと ${Math.max(0, Math.ceil(left))}`, W - 56, H * .4, 24); }, down() {}, hint: () => [hx, hy] }; },
      rub() { const n = s.n, c = () => [W / 2, H * .62], I = Array.from({ length: n }, (_, a) => ({ a: a * 2.400, r: 26 + 62 * Math.sqrt(a / n), l: 1, o: s.mud ? null : any(s.items) })); let left = n; return { draw() { const [a, b] = c(), z = Z(210); oval(a, b + z * .42, z * .42, 13, '#0002'); sprite(real(s.after) || s.target, a, b, z); for (const f of I) if (f.l > 0) { x.globalAlpha = Math.min(1, f.l * 1.500); const u = a + cos(f.a) * f.r * knob.size, v = b + sin(f.a) * f.r * knob.size; f.o ? sprite(f.o, u, v, 52, f.a) : (oval(u, v, 25, 20, '#8a5a34', f.a), oval(u + 9, v - 6, 12, 10, '#a06c40')); } x.globalAlpha = 1; if (s.tool && hold) sprite(real(s.tool), px, py - 20, 76, sin(t * 16) * .2); }, touch(a, b) { const [u, v] = c(); for (const f of I) if (f.l > 0 && hyp(u + cos(f.a) * f.r * knob.size - a, v + sin(f.a) * f.r * knob.size - b) < 40) { f.l -= .34; idle = 0; tone(700 + rnd(0, 300), .06, .03, 'sine'); if (f.l <= 0) { good(a, b); if (--left <= 0) next(); } } }, hint: () => { const f = I.find(f => f.l > 0), [u, v] = c(); return f && [u + cos(f.a) * f.r, v + sin(f.a) * f.r]; } }; },
      grow() { let g = .22, b = 0; return { up(d) { if (hold && g < 1) { g = Math.min(1, g + d * .34 * knob.speed); idle = 0; if ((b -= d) <= 0) { b = .13; tone(240 + g * 500, .1, .06, 'sine', 300 + g * 560); } if (g >= 1) { burst(W / 2, H * .58, 24, any(s.items)); next(); } } }, draw() { const z = Z(270) * g; oval(W / 2, H * .6 + z * .45, z * .4, 12, '#0002'); sprite(real(s.target), W / 2 + (hold && g < 1 ? sin(t * 40) * 2 : 0), H * .6, z); if (g < 1) label('ずーっと おしてね', W / 2, H - 58, 21); }, down() {}, hint: () => [W / 2, H * .6] }; },
      stack() { const n = many(s.n), I = [], z = Z(70), h = z * .62, base = () => H - 84; let f = null, cam = 0; const fresh = () => { f = I.length < n ? { o: any(s.items), u: rnd(0, 6), y: null } : null; }; fresh(); return { up(d) { const want = Math.max(0, I.length * h - H * .26); cam += (want - cam) * Math.min(1, d * 4); if (f && f.y !== null) { f.v += 1300 * d; f.y += f.v * d; const g = base() - I.length * h; if (f.y >= g) { const p = I.length ? I[I.length - 1].x : 0; I.push({ o: f.o, x: clamp(f.x - W / 2, p - 20, p + 20) }); bag.push(f.o); thud(); good(W / 2, g + cam); fresh(); if (I.length >= n) next(); } } }, draw() { sprite(s.into, W / 2, base() + 42 + cam, 130); I.forEach((p, a) => sprite(p.o, W / 2 + p.x + sin(t * 2) * a * .5, base() - a * h + cam, z)); if (f) { if (f.y === null) f.x = W / 2 + sin(t * 2.200 * knob.speed + f.u) * W * .28; sprite(f.o, f.x, f.y === null ? H * .28 : f.y + cam, z); } label(`${I.length}/${n}`, W - 52, H * .4, 26); }, down() { if (f && f.y === null) { f.y = H * .28 - cam; f.v = 0; } }, hint: () => [W / 2, H * .5] }; },
      wait() { let p = 0, sp = 0; const I = [], who = s.friends.length ? s.friends : [r.hero, { e: '🐶' }, { e: '👧' }, { e: '👦' }, { e: '👵' }, { e: '🐱' }]; return { up(d) { p = Math.min(1, p + d / 13 * (hold ? 4 : 1)); if (s.scenes.length) scene = s.scenes[Math.min(s.scenes.length - 1, p * s.scenes.length | 0)]; if ((sp -= d * (hold ? 2 : 1)) <= 0 && I.length < 16) { sp = .5; const m = rnd(0, 1) < .5 ? 1 : -1; I.push({ o: any(who), x: m > 0 ? -40 : W + 40, y: rnd(H * .46, H - 130), v: m * rnd(50, 90) }); } for (const f of I) f.x += f.v * d * (hold ? 2.200 : 1); for (let a = I.length; a--;) if (I[a].x < -60 || I[a].x > W + 60) I.splice(a, 1); idle = 0; if (p >= 1) next(); }, draw() { const b = H * .62; sprite(real(s.target), W / 2, b, Z(120)); I.sort((a, b) => a.y - b.y).forEach(f => sprite(f.o, f.x, f.y - Math.abs(sin(t * 8 + f.v)) * 7, 62, 0, 1)); label(`${s.label ? s.label + ' ' : ''}${Math.floor(p * s.n)}${s.unit}`, W / 2, H - 92, 27); box(W / 2 - 122, H - 62, 244, 18, 9, '#fff'); box(W / 2 - 118, H - 58, 236 * p, 10, 5, '#ff5a4e'); label('おさえると はやくなるよ', W / 2, H - 26, 15); }, down() {} }; },
      open() { const n = s.n, c = () => [W / 2, H * .62]; let k = 0, h = 0, go = 0; const O = (bag.length ? bag : Array.from({ length: 18 }, () => any(s.items))).slice(-48).map((o, a) => ({ o, a: a * 2.400, r: 70 + 26 * Math.sqrt(a) * 1.300 })); return { up(d) { h = Math.max(0, h - d * 4); if (go) { go += d; if (go > 3) next(); } }, draw() { const [a, b] = c(); if (go) for (const [m, f] of O.entries()) { const u = clamp((go - m * .02) * 1.500, 0, 1), e = 1 - (1 - u) ** 3; sprite(f.o, clamp(a + cos(f.a + t * .15) * f.r * e, 24, W - 24), clamp(b - 40 + sin(f.a + t * .15) * f.r * e * 1.050, 96, H - 40), 44 * e, sin(t * 2 + m) * .2); } sprite(go && s.after ? real(s.after) : s.target, a + sin(t * 55) * h * 7, b, Z(170) * (go ? 1.080 : 1 + h * .06)); if (!go) dots(k, n); }, down() { if (go) return; k++; h = 1; thud(); good(W / 2, H * .55); if (k >= n) { go = .01; burst(W / 2, H * .55, 40, null, 420); chime([523, 659, 784, 1047, 1319]); } }, hint: () => go ? null : c() }; }
    };
    let wait2 = 0; const dots = (k, n) => { const m = Math.min(20, n), w = Math.min(20, (W - 60) / m); for (let a = 0; a < m; a++) oval(W / 2 + (a - (m - 1) / 2) * w, H - 50, w * .42, w * .42, INK), oval(W / 2 + (a - (m - 1) / 2) * w, H - 50, w * .32, w * .32, a / m < k / n ? '#ff5a4e' : '#fff'); };
    function step() { i++; idle = 0; hold = false; ok.hidden = true; if (i >= r.steps.length) { over = true; fin = 0; s = null; say(r.end.text); chime([523, 659, 784, 1047]); return; } s = r.steps[i]; if (s.scene) scene = s.scene; q = make[s.k](); say(s.text); opt.onStep?.(i, s); }
    function up(d) { t += d; idle += d; joy = Math.max(0, joy - d); if (wait) { wait -= d; if (wait <= 0) { wait = 0; step(); } } if (!over && q?.up) q.up(d); if (over) { const f0 = fin; fin += d; if (f0 < 1.600 && fin >= 1.600) opt.onEnd?.(bag.length); if (!calm && fx.length < 90 && Math.random() < d * 22) { const k = r.end.fx, o = k === 'hearts' ? { s: 'heart', c: pick(['#ff5a8a', '#ff86b6', '#f2382c']) } : k === 'stars' ? { s: 'star', c: '#ffdb3a' } : k === 'petals' ? { s: 'flower', c: pick(['#ff86b6', '#ffffff', '#ffdb3a']) } : null; if (k === 'fireworks') { if (Math.random() < .2) burst(rnd(50, W - 50), rnd(90, H * .4), 22, null, 230); } else fx.push({ x: rnd(0, W), y: -10, vx: rnd(-20, 20), vy: rnd(50, 110), g: 20, l: 6, o, z: rnd(12, 24), c: k === 'snow' ? '#fff' : pick(RB) }); } }
      for (const f of fx) { f.l -= d; f.vy += f.g * d; f.x += f.vx * d; f.y += f.vy * d; } fx = fx.filter(f => f.l > 0 && f.y < H + 30); }
    function draw() { x = X; X.setTransform(D * S, 0, 0, D * S, 0, 0); scenery(scene, scene === r.scene || OPEN[scene] && OPEN[r.scene] ? r.deco : [], W, H, t);
      if (over) { const it = r.end.items.map(real), O = bag.length ? bag.slice(-26) : []; O.forEach((o, a) => { const g = a * TAU / O.length + t * .12; sprite(o, W / 2 + cos(g) * Math.min(W * .41, 210), H * .52 + sin(g) * H * .2, 38, sin(t * 2 + a) * .2); }); sprite(r.hero, W / 2, H * .52 - Math.abs(sin(t * 5)) * 26, 132); it.forEach((o, a) => sprite(o, W / 2 + (a - (it.length - 1) / 2) * 70, H * .52 + 104 - Math.abs(sin(t * 5 + a + 1)) * 14, 66)); }
      else if (q) { if (s.k !== 'run') sprite(r.hero, 44, H - 48 - joy * 34 * Math.abs(sin(t * 12)), 70, sin(t * 2) * .05); q.draw(); if (idle > 1.800 && !wait && !hold && q.hint) { const h = q.hint(); if (h) { const [a, b] = h, k = Math.abs(sin(t * 4)); x.globalAlpha = .8; x.strokeStyle = '#ffd23f'; x.lineWidth = 6; x.beginPath(); x.arc(a, b, 34 + k * 14, 0, TAU); x.stroke(); x.globalAlpha = 1; sprite({ e: '👆' }, a + 10, b + 42 + k * 10, 62); } } }
      for (const f of fx) { x.globalAlpha = clamp(f.l * 2, 0, 1); f.o ? sprite(f.o, f.x, f.y, f.z, f.x * .03) : oval(f.x, f.y, f.z * .3, f.z * .26, f.c, f.l * 5); } x.globalAlpha = 1; }
    const loop = n => { if (dead) return; const d = Math.min(.04, (n - last) / 1000 || 0); last = n; up(d); draw(); raf = requestAnimationFrame(loop); };
    const at = e => { const b = cv.getBoundingClientRect(); px = (e.clientX - b.left) / S; py = (e.clientY - b.top) / S; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); wake(); at(e); try { cv.setPointerCapture(e.pointerId); } catch {} hold = true; if (over || wait || !q) { if (over) burst(px, py, 12); return; } (q.down || q.touch)?.(px, py); });
    cv.addEventListener('pointermove', e => { if (!hold) return; const a = px, b = py; at(e); if (over || wait || !q?.touch) return; const k = Math.max(1, Math.ceil(hyp(px - a, py - b) / 22)); for (let m = 1; m <= k; m++) q.touch(a + (px - a) * m / k, b + (py - b) * m / k); });
    for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => { hold = false; });
    step(); raf = requestAnimationFrame(loop);
    return { recipe: r, stop() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); host.textContent = ''; }, up, get state() { return { i, kind: s?.k, over, wait, hint: q?.hint?.(), S, W, H, n: r.steps.length, bag: bag.length }; } };
  }

  /* ---------- リンクにゲームを入れる（サーバーなしで送れる） ---------- */
  const b64 = u => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function pipe(u, st, max = 40000) { const r = new Blob([u]).stream().pipeThrough(st).getReader(), out = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) { r.cancel(); throw new Error('big'); } out.push(value); } const a = new Uint8Array(n); let o = 0; for (const c of out) { a.set(c, o); o += c.length; } return a; }
  async function pack(recipe, by = '') { const r = clean(recipe); if (!r) throw new Error('recipe'); const { note, say, ...g } = r, u = new TextEncoder().encode(JSON.stringify({ g, by: str(by, 12) })); return typeof CompressionStream === 'function' ? 'z' + b64(await pipe(u, new CompressionStream('deflate-raw'))) : 'p' + b64(u); }
  async function unpack(h) { try { if (h.length > 9000) return null; let u = unb64(h.slice(1)); if (h[0] === 'z') u = await pipe(u, new DecompressionStream('deflate-raw')); else if (h[0] !== 'p') return null; const o = JSON.parse(new TextDecoder().decode(u)), g = clean(o.g); return g && { g, by: str(o.by, 12) }; } catch { return null; } }

  const thumb = (cv, recipe) => { const r = clean(recipe); if (!r) return; const o = x; x = cv.getContext('2d'); const W = 300, H = 260; x.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); scenery(r.scene, r.deco, W, H, 1); const it = r.steps.flatMap(s => s.k === 'choose' ? s.options : s.items || []).filter(o => !o.use).slice(0, 5); it.forEach((p, i) => sprite(p, W / 2 + (i - (it.length - 1) / 2) * 52, H * .86 - (i % 2) * 14, 48)); sprite(r.hero, W / 2, H * .55, 104); x = o; };
  return { clean, mount, pack, unpack, thumb, chime: a => { wake(); chime(a); }, get mute() { return mute; }, set mute(v) { mute = v; }, KINDS, SCENES: Object.keys(SCENES), SHAPES: Object.keys(SHAPES) };
})();
if (typeof module !== 'undefined') module.exports = Asobi;
