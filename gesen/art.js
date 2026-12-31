/* 絵の部品。ehon/art.js と切り紙のけしきをもとに、ゲーム用のけしきとシールを足したもの。
   ゲームは別の枠の中で動くので、toString() で渡せるように1つの関数にしてある */
function makeArt() {
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, INK = '#1d2b64', clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  let x; // いま描いている 2D コンテキスト
  const SCENES = {
    field: ['#7fd0ff', '#e4f7ff', '#8fd470', '#66bd4e'], flower: ['#ffc2dc', '#fff0f6', '#a6dd7c', '#7cc95b'],
    forest: ['#a5e3d2', '#effbe6', '#4f9f6a', '#3b8455'], sea: ['#59c3f0', '#c8f2ff', '#2f8fd0', '#f4d58d'],
    under: ['#0f6fae', '#3cb0d8', '#17608f', '#e3c383'], space: ['#1a1548', '#4a3590', '#6f58b8', '#8d7ad0'],
    night: ['#18245c', '#4a5a9c', '#2d4a72', '#335f5c'], snow: ['#a9cdee', '#eef7ff', '#d3e4f5', '#ffffff'],
    autumn: ['#ffd29a', '#fff1d6', '#e0823d', '#c9a04c'], spooky: ['#2c1a55', '#8a4a8f', '#4b3270', '#6b4f3c'],
    xmas: ['#152a5e', '#4c6fae', '#8fb0d6', '#f2f7ff'], sweets: ['#ffd0e6', '#fff6e0', '#ffb3c9', '#f6cf96'],
    room: ['#ffe3b0', '#fff3d9', '#f3c98a', '#d79a5e'], asobi: ['#fff1cf', '#ffe3a8', '#ffd98f', '#e9b97c'], evening: ['#1b2760', '#56619f', '#4a5480', '#5a6288'], town: ['#93d5ff', '#f0faff', '#b7bfd0', '#a3a9b8'],
    school: ['#fdf0cf', '#fff8e6', '#e8c58a', '#d9a868'], dungeon: ['#4a4f66', '#636a86', '#3a3f55', '#2e3246'], stadium: ['#6fc3ff', '#d8f1ff', '#5cbf5a', '#4eae50'],
    volcano: ['#ff9a6b', '#ffe0b8', '#a0503c', '#7d4634'], sky: ['#4fb4f5', '#d9f1ff', '#ffffff', '#f2f9ff']
  };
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
  const SKIN = '#ffcc4d', FACE = { '👧': SKIN, '👦': SKIN, '🧒': SKIN, '👶': SKIN, '👩': SKIN, '👨': SKIN, '👵': SKIN, '👮': SKIN, '🧑': SKIN, '🧓': SKIN, '👴': SKIN, '👸': SKIN, '🤴': SKIN, '🐶': '#d9a066', '🐱': '#ffb02e', '🐻': '#8f5f4a', '🐰': '#d8d3d8', '🐼': '#3b3b47', '🐨': '#a3aab8', '🐯': '#ffa530', '🦁': '#f5b041', '🐮': '#f1ece6', '🐷': '#ffa8c0', '🐸': '#5fb54a', '🐵': '#9a6242', '🐭': '#b3b9c6', '🐹': '#f0b35e', '🦊': '#f07a2b', '🐺': '#8b93a3', '👹': '#e0492f', '🤖': '#9fb0c3', '👽': '#b9c4cf' }, GOWN = /👧|👩|👵|👸|🐰|🐷/u, WEAR = ['#ff6f61', '#3f8efc', '#45b36b', '#a56bea', '#ff9f2e', '#e0568f'];
  const face = e => e && Object.hasOwn(FACE, e) ? FACE[e] : null;
  function person(e, c, size) { const u = size / 100, skin = face(e), w = c || WEAR[(e.codePointAt(0) * 7) % 6]; x.save(); x.scale(u, u); line('M-9 34L-11 45M9 34L11 45', skin, 7); line('M-13 46L-9 46M9 46L15 46', INK, 7); line('M-12 13L-25 25M12 13L25 25', w === 'rainbow' ? RB[3] : w, 9); oval(-27, 27, 5, 5, skin); oval(27, 27, 5, 5, skin); path(GOWN.test(e) ? 'M-11 5L11 5L22 37Q0 43-22 37Z' : 'M-14 5Q0 2 14 5L15 37L2 37L0 31L-2 37L-15 37Z', paint(w, 24)); if (GOWN.test(e)) line('M-19 33Q0 39 19 33', '#fffa', 3); else { oval(0, 14, 1.700, 1.700, '#fffc'); oval(0, 23, 1.700, 1.700, '#fffc'); } x.restore(); x.font = `${size * .55}px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(e, 0, -size * .19); }
  /* 何にでもつけられる顔 */
  const eyes = (r = 7) => { for (const k of [-1, 1]) { oval(k * 21, -4, r, r * 1.2, '#2b2533'); oval(k * 21 + 2.500, -7, r * .36, r * .4, '#fff'); } }, cheeks = () => { oval(-36, 11, 8, 5.500, '#ff7f9c99'); oval(36, 11, 8, 5.500, '#ff7f9c99'); };
  const FACES = {
    niko() { cheeks(); eyes(); path('M-13 9Q0 31 13 9Z', '#c23b4e'); }, bikkuri() { cheeks(); eyes(9); oval(0, 20, 7, 9, '#c23b4e'); },
    nemui() { cheeks(); line('M-28-3Q-21 5-14-3M14-3Q21 5 28-3', '#2b2533', 5); oval(0, 16, 5, 4, '#c23b4e'); }, naki() { cheeks(); eyes(); line('M-10 22Q0 11 10 22', '#c23b4e', 5); oval(-26, 14, 5, 8, '#59b8ff'); oval(26, 14, 5, 8, '#59b8ff'); },
    oko() { eyes(); line('M-31-20L-13-14M31-20L13-14', '#2b2533', 5); line('M-11 20Q0 10 11 20', '#c23b4e', 5); }, pero() { cheeks(); eyes(); path('M-15 9Q0 27 15 9Z', '#c23b4e'); path('M0 15Q12 15 10 28Q4 35-1 27Z', '#ff8fa8'); }
  };
  function draw(ctx, o, a, b, size) {
    const k = x; x = ctx; x.save(); x.translate(a, b);
    if (o.a) for (const p of o.a) { const u = size / 100; x.save(); if (p.d) { x.scale(u, u); x.translate(-50, -50); if (p.w) line(p.d, p.c || INK, p.w); else path(p.d, paint(p.c, 50)); } else { x.translate((p.x - 50) * u, (p.y - 50) * u); x.rotate((p.r || 0) * TAU / 360); if (p.f) { x.scale(p.z * u / 100, p.z * u / 100); FACES[p.f](); } else if (p.m) oval(0, 0, p.m[0] * u / 2, p.m[1] * u / 2, paint(p.c, 50 * u)); else draw(ctx, p, 0, 0, p.z * u); } x.restore(); }
    else if (o.s) { x.scale(size / 100, size / 100); SHAPES[o.s](o.c); }
    else if (face(o.e) && !o.h) person(o.e, o.c, size);
    else { x.font = `${size * .86}px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(o.e, 0, size * .05); }
    x.restore(); x = k;
  }
  const str = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>\u202a-\u202e]/g, ' ').trim().slice(0, n) : '';
  const num = (v, a, b, d) => Number.isFinite(+v) && v !== null && v !== '' ? clamp(Math.round(+v), a, b) : d;
  const NAMED = { red: '#f2382c', pink: '#ff86b6', orange: '#ff9f2e', yellow: '#ffdb3a', green: '#4fc36a', lightblue: '#74d6ff', blue: '#3a6df0', purple: '#a56bea', white: '#ffffff', black: '#2b2533', brown: '#a5673a', gray: '#9aa0ad', gold: '#f3b71b', silver: '#c9d2de' };
  const colour = v => v === 'rainbow' ? v : /^#[0-9a-f]{6}$/i.test(v) ? v : Object.hasOwn(NAMED, v) ? NAMED[v] : null;
  const isEmoji = v => typeof v === 'string' && v.length <= 14 && /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(v) && !/[\p{L}<>&"']/u.test(v);
  /* 部品を重ねて作る絵。座標は 0〜100 の四角の中 */
  function parts(v) {
    const out = []; for (const q of v.slice(0, 60)) { if (!q || typeof q !== 'object') continue; const c = colour(q.c), at = { x: num(q.x, -30, 130, 50), y: num(q.y, -30, 130, 50) }, r = num(q.r, -180, 180, 0), more = { ...at, z: num(q.z ?? q.size, 4, 150, 40), ...(r && { r }) };
      if (typeof q.d === 'string' && /^\s*M[MLHVCSQTAZmlhvcsqtaz0-9.,\s-]{4,1000}$/.test(q.d)) out.push({ d: q.d.trim(), c: c || '#2b2533', ...(num(q.w, 1, 30, 0) && { w: num(q.w, 1, 30, 0) }) });
      else if (typeof q.f === 'string' && Object.hasOwn(FACES, q.f)) out.push({ f: q.f, ...more });
      else if (Array.isArray(q.m)) out.push({ m: [num(q.m[0], 2, 130, 40), num(q.m[1], 2, 130, 40)], c: c || '#ffdb3a', ...at, ...(r && { r }) });
      else { const s = cleanSprite({ e: q.e, s: q.s, c: q.c }, [], null); if (s) out.push({ ...s, ...((q.h || q.head) && s.e && { h: 1 }), ...more }); } }
    return out.length ? out : null;
  }
  function cleanSprite(o, keys, d) {
    if (typeof o === 'string') o = o[0] === '$' ? { use: o.slice(1) } : { e: o };
    if (!o || typeof o !== 'object') return d;
    if (typeof o.use === 'string' && keys.includes(o.use)) return { use: o.use };
    if (Array.isArray(o.a)) { const a = parts(o.a); return a ? { a } : d; }
    if (typeof o.s === 'string' && Object.hasOwn(SHAPES, o.s)) return { s: o.s, c: colour(o.c) || (o.s === 'mound' || o.s === 'hole' ? '#94603a' : '#ff86b6') };
    return isEmoji(o.e) ? colour(o.c) ? { e: o.e, c: colour(o.c) } : { e: o.e } : d;
  }
  const b64 = u => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function pipe(u, st, max = 60000) { const r = new Blob([u]).stream().pipeThrough(st).getReader(), out = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) { r.cancel(); throw new Error('big'); } out.push(value); } const a = new Uint8Array(n); let o = 0; for (const c of out) { a.set(c, o); o += c.length; } return a; }
  const zip = async o => { const u = new TextEncoder().encode(JSON.stringify(o)); return typeof CompressionStream === 'function' ? 'z' + b64(await pipe(u, new CompressionStream('deflate-raw'))) : 'p' + b64(u); };
  const unzip = async h => { try { if (h.length > 40000) return null; let u = unb64(h.slice(1)); if (h[0] === 'z') u = await pipe(u, new DecompressionStream('deflate-raw')); else if (h[0] !== 'p') return null; return JSON.parse(new TextDecoder().decode(u)); } catch { return null; } };
  const noise = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const surf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  let grain = null; const texture = () => { if (grain) return grain; grain = surf(160, 160); const g = grain.getContext('2d'), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = noise(i) > .5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 13 * noise(i + 3); } g.putImageData(d, 0, 0); for (let i = 0; i < 26; i++) { g.strokeStyle = i % 2 ? '#ffffff16' : '#00000010'; g.beginPath(); const a = noise(i) * 160, b = noise(i + 50) * 160; g.moveTo(a, b); g.quadraticCurveTo(a + 9, b + 5, a + 14 * noise(i + 9), b + 16); g.stroke(); } return grain; };
  function land(c, W, H, name) {
    const dim = false; if (!Object.hasOwn(SCENES, name)) name = 'field';
    const [a, b, hill, gr] = SCENES[name], u = Math.min(W, H) / 100, hz = H * .6, dark = { space: 1, night: 1, spooky: 1, xmas: 1, evening: 1 }[name];
    const cut = (f, col, z = 1) => { c.save(); c.shadowColor = '#161c3a66'; c.shadowBlur = 2.2 * u * z; c.shadowOffsetY = .9 * u * z; c.fillStyle = col; c.beginPath(); f(); c.fill(); c.restore(); };
    const disc = (x, y, r, col, z) => cut(() => c.arc(x, y, r, 0, TAU), col, z), tri = (x, y, w, h, col) => cut(() => { c.moveTo(x - w / 2, y); c.lineTo(x, y - h); c.lineTo(x + w / 2, y); }, col), rect = (x, y, w, h, col, r = 0) => cut(() => c.roundRect(x, y, w, h, r), col);
    const wave = (y, amp, n, ph, col) => cut(() => { c.moveTo(-9, H + 9); c.lineTo(-9, y); for (let i = 0; i <= 40; i++) c.lineTo(W * i / 40, y + sin(i / 40 * n * TAU + ph) * amp); c.lineTo(W + 9, y); c.lineTo(W + 9, H + 9); }, col);
    const cloud = (x, y, r, col = '#ffffff') => cut(() => { c.arc(x, y, r, 0, TAU); c.moveTo(x + r * 2.1, y + r * .3); c.arc(x + r * 1.2, y + r * .3, r * .8, 0, TAU); c.moveTo(x - r * .4, y + r * .35); c.arc(x - r * 1.1, y + r * .35, r * .7, 0, TAU); c.roundRect(x - r * 1.6, y + r * .3, r * 3.4, r * .75, r * .3); }, col, .8);
    const round = (x, y, r, col) => { rect(x - r * .13, y - r, r * .26, r, '#8a5a3c'); disc(x, y - r * 1.5, r * .8, col); };
    c.fillStyle = a; c.fillRect(0, 0, W, H);
    if (name === 'school') { rect(W * .08, H * .1, W * .84, H * .34, '#a8703f', u); rect(W * .08 + 2 * u, H * .1 + 2 * u, W * .84 - 4 * u, H * .34 - 4 * u, '#2f6b57'); c.strokeStyle = '#ffffff66'; c.lineWidth = .8 * u; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(W * .16, H * (.19 + i * .07)); c.quadraticCurveTo(W * .3, H * (.17 + i * .07), W * (.5 + noise(i) * .3), H * (.19 + i * .07)); c.stroke(); } rect(-9, H * .62, W + 18, H, gr); for (let i = 0; i < 9; i++) { c.fillStyle = '#00000012'; c.fillRect(0, H * .62 + i * H * .045, W, u * .6); } }
    else if (name === 'dungeon') { for (let r = 0; r < 14; r++) for (let q = -1; q < 6; q++) { const w = W / 5, h = H / 14, k = r * 7 + q; rect(q * w + (r % 2) * w / 2 + u * .4, r * h + u * .4, w - u * .8, h - u * .8, mix(a, b, noise(k + 3) * .9), u); } for (const q of [.15, .85]) { disc(W * q, H * .3, 13 * u, '#ff9a3c44', 0); disc(W * q, H * .3, 7 * u, '#ffb84a66', 0); rect(W * q - u, H * .31, 2 * u, 9 * u, '#5a3a22'); disc(W * q, H * .3, 3 * u, '#ffd84a'); } rect(-9, H * .86, W + 18, H, gr); }
    else if (name === 'stadium') { for (let r = 0; r < 7; r++) for (let q = 0; q < 16; q++) disc(W * (q + (r % 2) * .5) / 15, H * (.2 + r * .045), 2.6 * u, ['#ff6f61', '#ffd23f', '#ffffff', '#74c6ff', '#8fd36b'][Math.floor(noise(r * 17 + q) * 5)], .2); rect(-9, H * .52, W + 18, 5 * u, '#ffffff'); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? gr : hill; c.fillRect(0, H * .54 + i * H * .055, W, H * .056); } c.strokeStyle = '#ffffffcc'; c.lineWidth = u; c.beginPath(); c.ellipse(W / 2, H * .78, W * .3, H * .08, 0, 0, TAU); c.stroke(); }
    else if (name === 'room' || name === 'asobi') { const day = name === 'asobi'; c.fillStyle = mix(a, '#ffffff', .25); for (let i = 0; i * 9 * u < W; i += 2) c.fillRect(i * 9 * u, 0, 9 * u, H); const w = 30 * u, wx = W * .5 - w / 2; rect(wx, H * .1, w, w * 1.05, '#ffffff', u); rect(wx + 2 * u, H * .1 + 2 * u, w - 4 * u, w * 1.05 - 4 * u, day ? '#8fd3ff' : '#2b3d75'); if (!dim) disc(wx + w * .68, H * .1 + w * .34, w * .13, day ? '#ffc93c' : '#ffe48a'); for (let i = 0; i < (day ? 0 : 6); i++) { c.fillStyle = '#fff'; c.beginPath(); c.arc(wx + w * (.15 + .7 * noise(i)), H * .1 + w * (.15 + .75 * noise(i + 7)), .5 * u, 0, TAU); c.fill(); } rect(wx + w / 2 - .7 * u, H * .1, 1.4 * u, w * 1.05, '#ffffff'); rect(-9, hz, W + 18, H, gr); cut(() => c.ellipse(W / 2, H * .84, W * .4, H * .1, 0, 0, TAU), day ? '#7ccf9a' : '#f28f6b'); cut(() => c.ellipse(W / 2, H * .84, W * .3, H * .07, 0, 0, TAU), day ? '#d9f3c4' : '#ffd27a'); if (day) ['#ff8f7a', '#ffd23f', '#74c6ff', '#ff9fc4', '#8fd36b', '#b79bf0'].forEach((q, i) => { const f = i < 3 ? (i + .5) / 3 * .5 : .5 + (i - 2.5) / 3 * .5, x = i < 3 ? wx * f * 2 : wx + w + (W - wx - w) * (f - .5) * 2; tri(x, H * .07 + 9 * u, 8 * u, -9 * u, q); }); }
    else if (name === 'under') { for (let i = 1; i < 4; i++) wave(H * (.04 + i * .13), 2.4 * u, 3 + i, i * 2, mix(a, b, i * .28)); wave(H * .62, 5 * u, 1.3, 1, hill); for (let i = 0; i < 9; i++) { const x = W * (i + .5) / 9 + (noise(i) - .5) * 9 * u, h = (13 + noise(i + 4) * 20) * u, y = H * .8; cut(() => { c.moveTo(x - 1.6 * u, y); c.quadraticCurveTo(x - 6 * u, y - h * .5, x, y - h); c.quadraticCurveTo(x + 5 * u, y - h * .5, x + 1.6 * u, y); }, i % 3 ? '#3fae8a' : '#ff8f7a'); } wave(H * .78, 2.5 * u, 2, 0, gr); for (let i = 0; i < 9; i++) { c.strokeStyle = '#ffffffaa'; c.lineWidth = .7 * u; c.beginPath(); c.arc(noise(i + 20) * W, noise(i + 30) * H * .6, (1 + noise(i) * 2.4) * u, 0, TAU); c.stroke(); } }
    else {
      const sx = W * .8, sy = H * .19; for (let i = 3; i > 0; i--) disc(sx, sy, i * 27 * u, mix(a, b, (4 - i) * (dark ? .2 : .27)), .6); if (!dim) disc(sx, sy, 10 * u, dark ? '#ffefb0' : name === 'volcano' ? '#ff8a4c' : '#ffd84a');
      if (dark) for (let i = 0; i < 26; i++) { c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(noise(i) * W, noise(i + 60) * hz * .9, (.35 + noise(i + 9) * .7) * u, 0, TAU); c.fill(); }
      if (name === 'space') { disc(W * .2, H * .2, 7 * u, '#ff9f6b'); c.save(); c.translate(W * .2, H * .2); c.rotate(-.3); c.strokeStyle = '#ffe4bd'; c.lineWidth = 1.5 * u; c.beginPath(); c.ellipse(0, 0, 13 * u, 3 * u, 0, 0, TAU); c.stroke(); c.restore(); disc(W * .5, H * .12, 3.500 * u, '#74d6c4'); wave(hz + 4 * u, 3 * u, 1.2, 0, hill); wave(H * .72, 2 * u, 1, 2, gr); for (let i = 0; i < 6; i++) { c.fillStyle = mix(gr, '#000000', .16); c.beginPath(); c.ellipse(noise(i + 3) * W, H * (.78 + noise(i + 13) * .18), 6 * u, 2 * u, 0, 0, TAU); c.fill(); } }
      else if (name === 'sky') { for (let i = 0; i < 3; i++) cloud(W * (.16 + i * .3), H * (.36 + (i % 2) * .12), 7 * u); for (let r = 0; r < 3; r++) cut(() => { for (let i = -1; i < 9; i++) { const x = W * (i + (r % 2) * .5) / 7, y = H * (.72 + r * .1); c.moveTo(x + W / 10, y); c.arc(x, y, W / 10, 0, TAU); } c.rect(-9, H * (.72 + r * .1), W + 18, H); }, mix('#dcecfa', '#ffffff', r / 2)); }
      else {
        if (!dark) { cloud(W * .2, H * .17, 6 * u); cloud(W * .47, H * .3, 4 * u); }
        if (name === 'sea') { for (let r = 0; r < 4; r++) wave(H * (.5 + r * .075), 1.7 * u, 6 - r * .5, r * 1.7, mix('#7fcdf2', hill, r / 3)); wave(H * .8, 2 * u, 1, 1, gr); }
        else {
          wave(hz - 5 * u, 6 * u, 1.4, .6, mix(hill, b, .45));
          if (name === 'volcano') { tri(W * .46, hz + 8 * u, 62 * u, 46 * u, '#7d3d32'); tri(W * .46, hz - 25 * u, 17 * u, 13 * u, '#ff6a3a'); }
          if (name === 'town' || name === 'evening') for (let i = 0; i < 7; i++) { const w = W / 7, h = (16 + noise(i + 5) * 17) * u, x = i * w + u, col = (name === 'town' ? ['#f6b26b', '#7fb7e8', '#f28f8f', '#9fd08a'] : ['#6b5a86', '#3f5a94', '#7a5480', '#446f86'])[i % 4]; rect(x, hz - h, w - 2 * u, h + 12 * u, col); if (i % 2) tri(x + w / 2 - u, hz - h + .5 * u, w, 8 * u, name === 'town' ? '#c65b4b' : '#5a3560'); for (let q = 0; q < 4; q++) { c.fillStyle = '#fff4c2'; c.fillRect(x + w * (.16 + (q % 2) * .36), hz - h + (4 + (q >> 1) * 7) * u, w * .22, 4 * u); } }
          if (name === 'sweets') for (let i = 0; i < 5; i++) disc(W * (i + .5) / 5, hz + 6 * u, 13 * u, ['#ffb3c9', '#fff3d6', '#c9a0f0', '#a8e6cf', '#ffd08a'][i]);
          wave(hz + 3 * u, 4 * u, 1.1, 3, hill);
          if (/forest|snow|xmas|night/.test(name)) for (let i = 0; i < 7; i++) { const x = W * (i + .5) / 7 + (noise(i) - .5) * 5 * u, y = hz + (3 + noise(i + 8) * 4) * u, h = (17 + noise(i + 2) * 9) * u, col = name === 'snow' ? '#4d8f86' : name === 'forest' ? '#2f7a50' : '#23605a'; tri(x, y, 15 * u, h, col); tri(x, y - h * .38, 11 * u, h * .72, mix(col, '#ffffff', .13)); if (name === 'snow') tri(x, y - h * .76, 5 * u, h * .34, '#ffffff'); if (name === 'xmas') for (let q = 0; q < 4; q++) disc(x + (noise(i * 5 + q) - .5) * 6 * u, y - h * (.15 + q * .17), .9 * u, ['#ff6a5a', '#ffd84a', '#7fd0ff'][q % 3], .3); }
          if (name === 'autumn' || name === 'field') for (let i = 0; i < 5; i++) round(W * (i + .5) / 5 + (noise(i) - .5) * 9 * u, hz + 5 * u, (8 + noise(i + 3) * 4) * u, name === 'field' ? ['#5fb85a', '#86cc62'][i % 2] : ['#e8743b', '#f2a33c', '#c94f3d'][i % 3]);
          if (name === 'spooky') for (let i = 0; i < 4; i++) { const x = W * (i + .4) / 4, y = hz + 6 * u; c.strokeStyle = '#1d1233'; c.lineCap = 'round'; for (const [p, q, w] of [[0, -24, 2.6], [-8, -31, 1.4], [8, -29, 1.4]]) { c.lineWidth = w * u; c.beginPath(); c.moveTo(x, y - (p ? 15 * u : 0)); c.quadraticCurveTo(x + p * .2 * u, y + q * .7 * u, x + p * u, y + q * u); c.stroke(); } }
          wave(H * .7, 2.2 * u, .9, 1.4, gr);
          if (/field|flower|forest/.test(name)) for (let i = 0; i < (name === 'flower' ? 34 : 12); i++) { const x = noise(i + 120) * W, y = H * (.74 + noise(i + 121) * .24), r = (.8 + noise(i) * .7) * u, col = ['#ffffff', '#ff8fb5', '#ffdb3a', '#b58cf0'][i % 4]; for (let q = 0; q < 5; q++) { c.fillStyle = col; c.beginPath(); c.arc(x + cos(q * TAU / 5) * r, y + sin(q * TAU / 5) * r, r * .72, 0, TAU); c.fill(); } c.fillStyle = '#f2a33c'; c.beginPath(); c.arc(x, y, r * .5, 0, TAU); c.fill(); }
        }
        if (/snow|xmas/.test(name)) for (let i = 0; i < 26; i++) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(noise(i + 200) * W, noise(i + 230) * H * .8, (.5 + noise(i + 9) * .7) * u, 0, TAU); c.fill(); }
      }
    }
    c.fillStyle = c.createPattern(texture(), 'repeat'); c.fillRect(0, 0, W, H);
  }
  /* 白いふちのついたシール。同じ絵は、一度だけ描いてとっておく */
  const store = new Map(), key = o => o.a ? (o.k ??= JSON.stringify(o.a)) : (o.e || o.s) + (o.c || '') + (o.h || '');
  function sticker(o, z, dpr = 1) {
    z = Math.max(8, Math.ceil(z / 12) * 12); const id = key(o) + '|' + z + '|' + dpr; let c = store.get(id); if (c) return c;
    const n = Math.ceil(z * 1.5 * dpr), a = surf(n, n), x = a.getContext('2d'); x.scale(dpr, dpr); draw(x, o, z * .75, z * .75, z);
    const m = surf(n, n), q = m.getContext('2d'), w = Math.max(1.2, z * .035) * dpr; for (let i = 0; i < 16; i++) q.drawImage(a, cos(i * TAU / 16) * w, sin(i * TAU / 16) * w); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, n, n);
    c = surf(n, n); const p = c.getContext('2d'); p.shadowColor = '#10182855'; p.shadowBlur = w * 1.2; p.shadowOffsetY = w * .7; p.drawImage(m, 0, 0); p.shadowColor = 'transparent'; p.drawImage(a, 0, 0); if (store.size > 260) store.clear(); store.set(id, c); return c;
  }
  return { SCENES, SHAPES, FACES, draw, land, sticker, surf, str, num, colour, isEmoji, cleanSprite, zip, unzip, clamp };
}
const Art = makeArt();
if (typeof module !== 'undefined') module.exports = { makeArt, Art };
