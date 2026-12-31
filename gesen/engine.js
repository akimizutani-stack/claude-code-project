/* ゲームの土台。1つのゲームは { title, how, scene, pics, knobs, code } だけでできている。
   code は ({ start, update, tap, move, up, draw, over, timeUp }) を返す短いプログラム。
   この関数は toString() で、外と切りはなした枠（run.html）の中へ渡して動かす。
   env: { Art, game, canvas, post, sound } canvas がない時は、絵を出さずに動かして調べる */
function makeEngine(env) {
  const { Art, game, canvas, post } = env, W = 360, H = 600, TAU = Math.PI * 2, STEP = 1 / 60, MAX = 260;
  const FONT = Art.HAND, INK = Art.INK;
  const safe = (v, d = 0) => Number.isFinite(+v) ? +v : d, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  let list = [], fx = [], timers = [], state = 'ready', t = 0, born = 0, seq = 0, shake = 0, flash = null, banner = null, pass = null, stare = 0, had = null, ended = 0, view = { k: 1, x: 0, y: 0, d: 1 }, bg = null, bgName = game.scene, result = null, muted = false, dead = false;
  const faces = new WeakMap(), fingers = new Map(), knobs = {}; for (const [k, v] of Object.entries(game.knobs || {})) knobs[k] = v.v;
  const pic = n => typeof n === 'string' ? game.pics[n]?.pic || (Art.isEmoji(n) ? { e: n } : { e: '⭐' }) : n && typeof n === 'object' ? n.pic || Art.cleanSprite(n, [], { e: '⭐' }) : { e: '⭐' };

  /* ---------- 音 ---------- */
  let ac = null; const NOTE = { pon: [[660, .08]], coin: [[988, .07], [1319, .16]], jump: [[330, .06], [520, .1]], shot: [[880, .04], [520, .05]], boom: [[120, .22, 'sawtooth'], [70, .3, 'square']], ng: [[196, .14, 'square'], [147, .22, 'square']], win: [[523, .12], [659, .12], [784, .12], [1047, .35]], lose: [[392, .16], [330, .16], [262, .4]], don: [[90, .09, 'square']], cha: [[2400, .025, 'square']], puu: [[0, 0]], pawa: [[523, .06], [784, .06], [1047, .06], [1568, .16]], tick: [[1200, .03]] };
  const SCALE = [0, 2, 4, 7, 9], note = n => sound([[262 * 2 ** ((SCALE[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12), .16]]);
  const sound = n => { if (muted || !canvas) return; try { ac ||= new (self.AudioContext || self.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); let at = ac.currentTime; if (n === 'puu') { toot(at); return; } for (const [f, l, w] of Array.isArray(n) ? n : NOTE[n] || NOTE.pon) { const o = ac.createOscillator(), v = ac.createGain(); o.type = w || 'triangle'; o.frequency.value = f; if (n === 'boom') o.frequency.exponentialRampToValueAtTime(35, at + l); v.gain.setValueAtTime(w ? .07 : .14, at); v.gain.exponentialRampToValueAtTime(.001, at + l + .05); o.connect(v).connect(ac.destination); o.start(at); o.stop(at + l + .06); at += n === 'boom' ? 0 : l; } } catch { } };

  /* ぷう。毎回 高さと長さがちがい、ぶるぶる ふるえる */
  function toot(at) { const o = ac.createOscillator(), l = ac.createOscillator(), a = ac.createGain(), v = ac.createGain(), q = ac.createBiquadFilter(), f = 75 + Math.random() * 110, s = .16 + Math.random() * .4; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.3, at); o.frequency.linearRampToValueAtTime(f, at + s * .3); o.frequency.linearRampToValueAtTime(f * (Math.random() < .3 ? 2.4 : .7), at + s); l.type = 'square'; l.frequency.setValueAtTime(34, at); l.frequency.linearRampToValueAtTime(17, at + s); a.gain.value = f * .35; q.type = 'lowpass'; q.frequency.value = 900; v.gain.setValueAtTime(.2, at); v.gain.setValueAtTime(.2, at + s * .8); v.gain.exponentialRampToValueAtTime(.001, at + s + .04); l.connect(a).connect(o.frequency); o.connect(q).connect(v).connect(ac.destination); o.start(at); l.start(at); o.stop(at + s + .05); l.stop(at + s + .05); }

  /* ---------- ゲームの code から使えるもの ---------- */
  class Sprite {
    constructor(name, o) { Object.assign(this, { x: W / 2, y: H / 2, size: 50, vx: 0, vy: 0, ax: 0, ay: 0, r: 0, spin: 0, z: 0, tag: '', alpha: 1, flip: false, sx: 1, sy: 1 }, o); this.pic = name; this.tag ||= typeof name === 'string' ? name : ''; this.id = ++seq; this.age = 0; this.gone = false; }
    remove() { this.gone = true; }
  }
  /* とおりすがり：ときどき、意味のないものが無言で後ろを通る。遊びには関係しない */
  const TOORI = [[{ b: 'ashi', c: '#ffd3ad', me: 'magao', ashi: 'nashi', te: 'nashi' }, 'あしが とおります'], [{ b: '🚽', me: 'jito', kuchi: 'mu', ashi: 'suit', te: 'dara' }, 'しゅっきん中です'], [{ b: 'nagainu', c: '#d9a066', me: 'ten', ashi: 'hito', te: 'nashi' }, 'いぬです'], [{ b: 'naga', c: '#ffffff', me: 'gan', kuchi: 'kuchibiru', ashi: 'heel', te: 'koshi', ue: 'ko' }, 'ふたりです'], [{ b: '🍤', me: 'yoko', kuchi: 'mu', ashi: 'ke', te: 'dara', ue: 'shichisan' }, 'ぶちょうです'], [{ b: 'kuchi', c: '#ff5c7d', me: 'nemu', ashi: 'hoso', te: 'nashi' }, 'はを みがきました'], [{ b: 'hana', c: '#ffc49a', me: 'magao', ashi: 'kin', te: 'muki' }, 'はなだけです'], [{ b: '🐟', me: 'magao', kuchi: 'hige', ashi: 'suit', te: 'mae', ue: 'jaguchi' }, 'とくに いみは ありません'], [{ b: '🛁', me: 'niko', kuchi: 'wai', ashi: 'hoso', te: 'age' }, 'おふろが わきました'], [{ b: '🪑', me: 'jito', kuchi: 'mu', ashi: 'ke', te: 'nashi' }, 'すわらないで ください'], [{ b: 'mochi', c: '#ffffff', me: 'nemu', kuchi: 'taru', ashi: 'heel', te: 'dara' }, 'もう むりです'], [{ b: '💩', me: 'kira', kuchi: 'hige', ashi: 'suit', te: 'koshi', ue: 'kan' }, 'しゃちょうです'], [{ b: 'te', c: '#ffffff', me: 'ten', kuchi: 'mu', ashi: 'hoso', te: 'nashi' }, 'みぎてです。ひだりては やすみ'], [{ b: 'pan', c: '#ffc37d', me: 'chigu', kuchi: 'bero', ashi: 'kin', te: 'age', ue: 'ko' }, 'うえの ひとは むかんけいです']], IYA = ['さわらないで ください', 'なんですか', 'いま しごとちゅうです', 'ぷう。', 'ちがいます', 'それは せなかです'];
  function walk(d) { if (pass) { pass.x += pass.v * d; if (pass.x < -150 || pass.x > W + 150) { pass = null; } } else if (t > pnext) { const q = TOORI[Math.floor(Math.random() * TOORI.length)], l = Math.random() < .5; pnext = t + 17 + Math.random() * 12; pass = { o: q[0], s: q[1], x: l ? -140 : W + 140, v: (l ? 1 : -1) * 62, y: 250 + Math.random() * 130, at: born }; } }
  let pnext = 9;
  const g = {
    W, H, my: {}, score: 0, life: null, time: null, t: 0, touch: false, x: W / 2, y: H * .75, Math,
    get fingers() { return [...fingers.values()].map(f => ({ x: f.x, y: f.y })); },
    add(name, o = {}) { const s = new Sprite(name, o); if (list.length < MAX) list.push(s); else s.gone = true; return s; },
    all: tag => list.filter(s => !s.gone && s.tag === tag),
    clear(tag) { for (const s of list) if (!tag || s.tag === tag) s.gone = true; },
    dist: (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    hit: (a, b, gap = 0) => !!a && !!b && !a.gone && !b.gone && Math.hypot(a.x - b.x, a.y - b.y) < (a.size + b.size) * .36 + gap,
    hits(p, q, f) { const A = typeof p === 'string' ? g.all(p) : [p], B = typeof q === 'string' ? g.all(q) : [q]; for (const a of A) for (const b of B) if (a !== b && g.hit(a, b)) f(a, b); },
    aim(a, b, v) { const d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { vx: (b.x - a.x) / d * v, vy: (b.y - a.y) / d * v }; },
    rnd: (a = 0, b = 1) => a + Math.random() * (b - a), int: (a, b) => Math.floor(a + Math.random() * (b - a + 1)), pick: a => a[Math.floor(Math.random() * a.length)], clamp,
    every(sec, f) { const q = { sec, f, n: 0, loop: true, stop() { q.off = true; } }; if (timers.length < 60) timers.push(q); return q; },
    after(sec, f) { const q = { sec, f, n: 0, loop: false, stop() { q.off = true; } }; if (timers.length < 200) timers.push(q); return q; },
    burst(x, y, c = '#ffe23a', n = 12) { for (let i = 0; i < n && fx.length < 240; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 200; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, l: .5 + Math.random() * .4, m: .9, c, z: 5 + Math.random() * 9, r: a, pic: !/^#/.test(c) && c !== 'rainbow' }); } },
    pop(x, y, text, c = '#ffffff', z = 26) { if (fx.length < 260) fx.push({ x: clamp(x, 40, W - 40), y: clamp(y, 40, H - 20), vx: 0, vy: -60, l: .8, m: .8, text: String(text), c, z }); },
    say(text, sec = 1.6) { banner = { text: String(text).slice(0, 24), l: sec, m: sec }; }, shake(n = 8) { shake = Math.max(shake, Math.min(24, safe(n, 8))); }, flash(c = '#ffffff') { flash = { c, l: .25 }; }, sound, box: (x, y, w, h, col, t) => { if (pen) Art.pen(pen, 'box', safe(x), safe(y), safe(w), safe(h), col, t); }, maru: (x, y, r, col, t) => { if (pen) Art.pen(pen, 'maru', safe(x), safe(y), safe(r), 0, col, t); }, sen: (x, y, p, q, t, col) => { if (pen) Art.pen(pen, 'line', safe(x), safe(y), safe(p), safe(q), col, t); }, note: n => note(Math.round(safe(n))),
    scene(n) { if (Object.hasOwn(Art.SCENES, n)) bgName = n; },
    win(m) { finish('win', m); }, lose(m) { finish('lose', m); }, end(m) { finish('end', m); }
  };
  function finish(kind, m) { if (state !== 'play') return; state = 'over'; ended = 0; g.score = Math.max(0, Math.round(safe(g.score))); result = { kind, score: g.score, text: String(m || '').slice(0, 30), sec: Math.round(t * 10) / 10 }; sound(kind === 'lose' ? 'lose' : 'win'); if (kind !== 'lose') for (let i = 0; i < 5; i++) g.burst(W * (i + .5) / 5, H * .35, ['#ffe23a', '#ff3d5a', '#16b1f3', '#4fd15a', '#ffffff'][i], 12); }

  /* ---------- 動かす ---------- */
  const rules = env.build(game.code) || {}, call = (n, ...a) => { if (typeof rules[n] === 'function') { rules[n](g, knobs, ...a); return true; } };
  function begin() { list = []; fx = []; timers = []; t = 0; g.t = 0; g.my = {}; g.score = 0; g.life = null; g.time = null; banner = null; result = null; shake = 0; stare = 0; had = null; pass = null; pnext = 7 + Math.random() * 7; fingers.clear(); g.touch = false; bgName = game.scene; state = 'play'; call('start'); }
  function step() {
    const d = STEP; born += d; if (state === 'ready') return;
    for (const f of fx) { f.l -= d; f.x += f.vx * d; f.y += f.vy * d; if (!f.text) f.vy += 420 * d; f.r = (f.r || 0) + d * 4; } fx = fx.filter(f => f.l > 0); shake = Math.max(0, shake - d * 40); stare = Math.max(0, stare - d); if (flash && (flash.l -= d) <= 0) flash = null; if (banner && (banner.l -= d) <= 0) banner = null;
    if (state === 'over') { ended += d; if (ended > 1.1 && result) { post({ over: result }); result = null; } return; }
    t += d; g.t = t; walk(d);
    for (const q of timers) { if (q.off) continue; q.n += d; if (q.n >= Math.max(.03, q.sec)) { q.n = 0; if (!q.loop) q.off = true; q.f(); if (state !== 'play') return; } } timers = timers.filter(q => !q.off);
    for (const s of list) { s.age += d; s.vx += safe(s.ax) * d; s.vy += safe(s.ay) * d; s.x += safe(s.vx) * d; s.y += safe(s.vy) * d; s.r += safe(s.spin) * d; if (!Number.isFinite(s.x) || !Number.isFinite(s.y)) { s.gone = true; continue; } const m = s.size * .4; if (s.wall === 'bounce') { if (s.x < m || s.x > W - m) { s.vx = Math.abs(s.vx) * (s.x < m ? 1 : -1); s.x = clamp(s.x, m, W - m); } if (s.y < m || s.y > H - m) { s.vy = Math.abs(s.vy) * (s.y < m ? 1 : -1); s.y = clamp(s.y, m, H - m); } } else if (s.wall === 'stop') { s.x = clamp(s.x, m, W - m); s.y = clamp(s.y, m, H - m); } else if (s.wall === 'wrap') { if (s.x < -m) s.x = W + m; if (s.x > W + m) s.x = -m; } else if (!s.keep && (s.x < -160 || s.x > W + 160 || s.y < -260 || s.y > H + 160)) s.gone = true; if (s.life != null && s.age > s.life) s.gone = true; }
    call('update', d); list = list.filter(s => !s.gone); if (state !== 'play') return;
    if (g.life !== null) { if (had !== null && g.life < had) stare = .9; had = g.life; } /* 失敗すると、全員が だまって こっちを見る */
    if (g.life !== null && g.life <= 0) { g.lose(); return; }
    if (g.time !== null) { const b = Math.ceil(g.time); g.time -= d; if (g.time <= 5 && Math.ceil(g.time) < b && g.time > 0) sound('tick'); if (g.time <= 0) { g.time = 0; if (!call('timeUp') || state === 'play') g.end('タイムアップ！'); } }
  }
  const press = (id, x, y) => { if (state === 'ready') { if (born > .25) { sound('pawa'); begin(); } return; } if (state !== 'play') return; fingers.set(id, { x, y, sx: x, sy: y, t }); g.touch = true; g.x = x; g.y = y; if (pass && Math.hypot(x - pass.x, y - pass.y) < 62) { pass.s = IYA[Math.floor(Math.random() * IYA.length)]; pass.v = Math.sign(pass.v) * 170; sound('puu'); } call('tap', x, y); };
  const drag = (id, x, y) => { const f = fingers.get(id); if (!f || state !== 'play') return; const dx = x - f.x, dy = y - f.y; f.x = x; f.y = y; g.x = x; g.y = y; call('move', x, y, dx, dy); };
  const lift = id => { const f = fingers.get(id); if (!f) return; fingers.delete(id); g.touch = fingers.size > 0; if (state === 'play') call('up', f.x, f.y, f.x - f.sx, f.y - f.sy, t - f.t); };

  /* ---------- 見せる ---------- */
  const words = (c, s, x, y, z, col = '#fff', r = 0, max = W - 24) => { c.save(); c.font = `400 ${z}px ${FONT}`; const w = c.measureText(s).width, e = Math.min(w, max) / 2 + 6; c.translate(r ? x : clamp(x, e, Math.max(e, W - e)), y); if (r) c.rotate(r); if (w > max) c.scale(max / w, max / w); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (/^#[0-9a-f]{3}$/i.test(col)) col = '#' + [...col.slice(1)].map(q => q + q).join(''); const m = /^#[0-9a-f]{6}/i.test(col) ? [1, 3, 5].reduce((a, i, j) => a + parseInt(col.slice(i, i + 2), 16) * [.3, .59, .11][j], 0) / 255 : 0, light = m > .55; if (light && m < .97) { c.lineWidth = z * .46; c.strokeStyle = '#ffffff'; c.strokeText(s, 0, 0); } c.lineWidth = z * .32; c.strokeStyle = light ? col : '#ffffff'; c.strokeText(s, 0, 0); c.fillStyle = light ? INK : col; c.fillText(s, 0, 0); c.restore(); };
  /* 明るい色の字は、ペンの字を その色の マーカーで ふちどる */
  /* いきものは、いつも足ぶみして、ときどき まばたきする */
  const koma = n => (born * 1.1 + n * .37) % 3 < .1 ? 3 : 1 + Math.floor(born * 5 + n) % 2;
  const put = (c, o, x, y, z, r = 0, sx = 1, sy = 1, al = 1, n = 0, kao) => { if (!(z > 1)) return; if (kao && o.b && !(o.a && (o.me || 'nashi') === 'nashi') && Art.HEN.me.includes(kao)) { let q = faces.get(o); if (!q) faces.set(o, q = {}); o = q[kao] ||= { ...o, me: kao }; } const im = Art.sticker(o, Math.min(z, 420), view.d > 1.5 ? 2 : 1, o.b || o.a ? koma(n) : 0); c.save(); c.globalAlpha *= clamp(al, 0, 1); c.translate(x, y); if (r) c.rotate(r); c.scale(sx, sy); c.drawImage(im, -z * .75, -z * .75, z * 1.5, z * 1.5); c.restore(); };
  g.text = (s, x, y, z = 24, col = '#ffffff', r = 0) => { if (pen) words(pen, String(s), x, y, z, col, r); }; g.pic = (n, x, y, z = 50, r = 0, al = 1) => { if (pen) put(pen, pic(n), x, y, z, r, 1, 1, al); }; let pen = null;
  function wrap(c, s, z, max) { c.font = `400 ${z}px ${FONT}`; const out = ['']; for (const w of String(s).split(/(?<=[\s、。！？!?])/)) { if (c.measureText(out.at(-1) + w).width > max && out.at(-1)) out.push(''); out[out.length - 1] += w; } return out; }
  function paint() {
    if (!canvas) return; const c = canvas.getContext('2d'), { k, x: ox, y: oy, d } = view;
    if (!bg || bg.n !== bgName || bg.k !== k) { const s = Art.surf(W * k * d, H * k * d); Art.land(s.getContext('2d'), s.width, s.height, bgName); bg = { s, n: bgName, k }; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#ffffff'; c.fillRect(0, 0, canvas.width, canvas.height);
    c.setTransform(k * d, 0, 0, k * d, ox * d, oy * d); c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); if (shake) c.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); c.drawImage(bg.s, 0, 0, W, H);
    if (pass && state !== 'ready') { put(c, pass.o, pass.x, pass.y, 170, 0, pass.v < 0 ? 1 : -1, 1, .5); c.globalAlpha = .85; words(c, pass.s, clamp(pass.x, 90, W - 90), pass.y + 104, 15, '#ffffff', 0, 170); c.globalAlpha = 1; }
    pen = c; if (state !== 'ready') { c.save(); try { call('draw', c); } finally { c.restore(); } }
    for (const s of [...list].sort((a, b) => a.z - b.z || a.id - b.id)) if (!s.gone) put(c, pic(s.pic), s.x, s.y, s.size, s.r + (state === 'over' ? Math.sin(clamp(ended * 1.6 - .5, 0, 1) * Math.PI) * .55 : 0), (s.flip ? -1 : 1) * safe(s.sx, 1), safe(s.sy, 1), safe(s.alpha, 1), s.id, s.kao || (stare > 0 ? 'gan' : ''));
    if (state !== 'ready') { c.save(); try { call('over', c); } finally { c.restore(); } } pen = null;
    for (const f of fx) { const a = clamp(f.l / f.m * 1.6, 0, 1); if (f.text) { c.globalAlpha = a; words(c, f.text, f.x, f.y, f.z, f.c); c.globalAlpha = 1; } else if (f.pic) put(c, pic(f.c), f.x, f.y, f.z * 2.6, f.r, 1, 1, a); else { c.save(); c.globalAlpha = a; c.translate(f.x, f.y); c.rotate(f.r); c.fillStyle = f.c === 'rainbow' ? ['#ff8f86', '#ffb870', '#ffe76b', '#a5e08e', '#92cdfa', '#cbaaf5'][Math.floor(Math.abs(f.r) * 5) % 6] : f.c; c.fillRect(-f.z / 2, -f.z / 2, f.z, f.z); c.restore(); } }
    if (flash) { c.globalAlpha = flash.l * 2.4; c.fillStyle = flash.c; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (state !== 'ready') { words(c, String(Math.max(0, Math.round(safe(g.score)))), W / 2, 30, 34, '#ffe76b'); if (g.life !== null) for (let i = 0; i < Math.min(6, Math.max(0, g.life)); i++) Art.draw(c, { s: 'heart', c: '#ff3d5a' }, 22 + i * 24, 28, 22); if (g.time !== null) words(c, String(Math.ceil(g.time)), W - 34, 30, 26, g.time < 6 ? '#ff7d8f' : '#ffffff'); }
    if (banner) { const u = clamp(Math.min(banner.l, banner.m - banner.l) * 7, 0, 1); c.save(); c.globalAlpha = u; c.translate(W / 2, H * .3); c.rotate(-.05); c.restore(); c.globalAlpha = u; words(c, banner.text, W / 2, H * .3, 38, '#ffe76b', -.05); c.globalAlpha = 1; }
    if (state === 'ready') { c.fillStyle = '#ffffffb8'; c.fillRect(0, 0, W, H); const P = Object.keys(game.pics).slice(0, 3), n = P.length; P.forEach((p, i) => put(c, pic(p), W / 2 + (i - (n - 1) / 2) * 104, H * .4 + Math.sin(born * 4 + i) * 7, i ? 78 : 118, Math.sin(born * 3 + i) * .06, 1, 1, 1, i)); const L = wrap(c, game.title, 40, W - 40); L.forEach((s, i) => words(c, s.trim(), W / 2, H * .18 + (i - (L.length - 1) / 2) * 48, 42, '#ffe76b', -.03)); const M = wrap(c, game.how, 21, W - 40); M.forEach((s, i) => words(c, s.trim(), W / 2, H * .61 + i * 30, 21)); words(c, 'タップで スタート', W / 2, H * .82, 28 + Math.sin(born * 6) * 1.5, '#ffffff'); }
    if (state === 'over' && result) { const u = clamp(ended * 5, 0, 1), s = result; words(c, s.text || { win: 'クリア！', lose: 'ゲームオーバー', end: 'おしまい！' }[s.kind], W / 2, H * .42, 44 * (1.6 - u * .6), s.kind === 'lose' ? '#ffb3cf' : '#ffe76b', -.05); }
    c.restore();
  }
  function fit(w, h, d) { const k = Math.min(w / W, h / H); view = { k, x: (w - W * k) / 2, y: (h - H * k) / 2, d }; bg = null; }
  return { Art, g, begin, step, paint, press, drag, lift, fit, at: (x, y) => [(x - view.x) / view.k, (y - view.y) / view.k], mute: v => { muted = v; }, get state() { return state; }, get info() { return { state, t, score: g.score, life: g.life, time: g.time, n: list.length, list: list.map(s => ({ tag: s.tag, x: s.x, y: s.y, size: s.size })), out: result }; }, STEP };
}

/* 絵を出さずに早回しで遊んでみて、止まらないか、こわれていないかを調べる。Worker の中で動かす */
function tryOut(makeEngine, makeArt, build, game) {
  const Art = makeArt(), out = { ok: true, ends: [], score: [] }, none = () => { };
  const ctx = new Proxy({}, { get: (o, k) => k === 'measureText' ? () => ({ width: 50 }) : /Gradient|Pattern/.test(String(k)) ? () => ({ addColorStop: none }) : k in o ? o[k] : none, set: (o, k, v) => { o[k] = v; return true; } });
  for (const how of ['none', 'tap', 'chase', 'drag', 'flick']) {
    const e = makeEngine({ Art, game, canvas: null, post: none, build }); e.begin(); let n = 0, x = 180, y = 440;
    for (; n < 60 * 40 && e.state === 'play'; n++) {
      if (how === 'flick') { const q = n % 50; if (!q) { x = 120 + Math.random() * 120; y = 500; e.press(1, x, y); } else if (q < 9) { x += (n % 7 - 3) * 2; y -= 22; e.drag(1, x, y); } else if (q === 9) e.lift(1); } else if (how !== 'none' && n % 12 === 0) { const L = e.info.list; if (how === 'chase' && L.length) { const s = L[Math.floor(Math.random() * L.length)]; x = s.x; y = s.y; } else { x = 20 + Math.random() * 320; y = how === 'drag' ? 380 + Math.random() * 200 : 60 + Math.random() * 520; } if (how === 'drag') { if (!n) e.press(1, 180, 460); e.drag(1, x, y); } else { e.press(1, x, y); e.drag(1, x + 8, y - 20); e.lift(1); } }
      e.step(); if (n % 30 === 0) { const r = build(game.code); for (const f of ['draw', 'over']) if (typeof r[f] === 'function') { const k = {}; for (const [q, v] of Object.entries(game.knobs || {})) k[q] = v.v; e.g.text = e.g.pic = none; r[f](e.g, k, ctx); } }
    }
    out.ends.push(e.state === 'play' ? null : Math.round(n / 6) / 10); out.score.push(Math.round(e.g.score) || 0);
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = { makeEngine, tryOut };
