/* 絵本。ことばは必ず元の文から切り出す。AIが返した文は、題名のほかは画面に出さない。 */
const Ehon = (() => {
  const { SCENES, draw, str, num, cleanSprite, clamp } = Art, sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  const noise = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ACTS = ['hop', 'shake', 'spin', 'grow', 'fly', 'fall', 'pop'], AT = { sky: .2, far: .58, ground: .75, front: .9 }, MAX = 6;
  const PAPER = '#fbfaf6', INK = '#26304f', FONT = '"Klee One","Hiragino Maru Gothic ProN",sans-serif', HEAD = '"Kiwi Maru","Hiragino Maru Gothic ProN",sans-serif';

  /* ---------- 検査 ---------- */
  const scene = v => Object.hasOwn(SCENES, v) ? v : 'field';
  function cast(v) {
    let left = 40; const out = [];
    for (const q of (Array.isArray(v) ? v : []).slice(0, 8)) {
      const o = cleanSprite(q, [], null); if (!o || left < 1) continue; const n = Math.min(left, num(q.n, 1, 24, 1)); left -= n;
      const c = { ...o, x: num(q.x, 0, 100, 50), at: Object.hasOwn(AT, q.at) ? q.at : 'ground', size: num(q.size, 1, 5, 3), n, act: ACTS.includes(q.act) ? q.act : 'hop' }, to = q.to && cleanSprite(q.to, [], null); if (to) c.to = to; out.push(c);
    }
    return out;
  }
  const face = q => ({ scene: scene(q?.scene), cast: cast(q?.cast) });
  /* 保存や、リンクから来た本を調べる */
  function check(b) {
    if (!b || !Array.isArray(b.pages)) return null; const pages = b.pages.slice(0, MAX).map(p => ({ text: str(p?.text, 700), ...face(p) })).filter(p => p.text); if (!pages.length) return null;
    return { v: 1, title: str(b.title, 24) || pages[0].text.slice(0, 12), by: str(b.by, 12), day: /^\d{4}-\d\d-\d\d$/.test(b.day) ? b.day : '', cover: face(b.cover), pages, ask: str(b.ask, 60) };
  }
  /* 元の文を、AIが決めた「ページの始まり」で切る。つなげると必ず元の文に戻る */
  const SKIP = /[\s、。，．,.!！?？・「」『』…（）()]/;
  function split(words, starts) {
    let flat = '', at = []; for (let i = 0; i < words.length; i++) if (!SKIP.test(words[i])) { flat += words[i]; at.push(i); }
    const cuts = [[0, 0]]; let cur = 0;
    for (let p = 1; p < starts.length; p++) { const f = [...String(starts[p] ?? '')].filter(c => !SKIP.test(c)).join(''); let j = -1; for (let k = Math.min(16, f.length); k >= Math.min(3, f.length) && k > 0 && j < 0; k--) j = flat.indexOf(f.slice(0, k), cur + 1); if (j < 0) continue; let i = at[j]; while (i > 0 && /[「『（(]/.test(words[i - 1])) i--; cuts.push([i, p]); cur = j; }
    if (cuts.length === 1 && starts.length > 1 && flat.length > 24) { // 見つからない時は、句読点や空白の近くで等分する
      const stops = [...words.matchAll(/[、。\s！？!?]+/g)].map(m => m.index + m[0].length).filter(i => i < words.length); let was = 0;
      for (let p = 1; p < starts.length; p++) { const want = words.length * p / starts.length, near = stops.filter(i => i > was + 3).sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0]; const i = near !== undefined && Math.abs(near - want) < 20 ? near : Math.round(want); if (i <= was) continue; cuts.push([i, p]); was = i; }
    }
    return cuts.map(([i, p], n) => ({ text: words.slice(i, cuts[n + 1]?.[0]), p }));
  }
  function make(ai, words, more = {}) {
    if (!ai || !Array.isArray(ai.pages) || !ai.pages.length) return null; words = String(words).replace(/[\u0000-\u001f<>\u202a-\u202e]+/g, ' ').trim().slice(0, 700); const P = ai.pages.slice(0, MAX).filter(p => p && typeof p === 'object');
    const pages = split(words, P.map(p => p.start)).map(({ text, p }) => ({ text, scene: P[p].scene, cast: P[p].cast })); return check({ ...more, title: ai.title, cover: ai.cover, ask: ai.ask, pages });
  }

  /* ---------- 切り紙のけしき ---------- */
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const surf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  let grain = null; const texture = () => { if (grain) return grain; grain = surf(160, 160); const g = grain.getContext('2d'), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = noise(i) > .5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 13 * noise(i + 3); } g.putImageData(d, 0, 0); for (let i = 0; i < 26; i++) { g.strokeStyle = i % 2 ? '#ffffff16' : '#00000010'; g.beginPath(); const a = noise(i) * 160, b = noise(i + 50) * 160; g.moveTo(a, b); g.quadraticCurveTo(a + 9, b + 5, a + 14 * noise(i + 9), b + 16); g.stroke(); } return grain; };
  const LIGHT = /🌝|🌚|🌙|🌛|🌜|🌕|🌖|🌗|🌘|🌑|🌒|🌓|🌔|☀|🌞/u, lit = p => p.cast.some(o => LIGHT.test(o.e || '')); // 月や太陽が登場する時は、背景の月や太陽を出さない
  function land(c, W, H, { scene: name, ...p }) {
    const dim = lit(p);
    const [a, b, hill, gr] = SCENES[name], u = Math.min(W, H) / 100, hz = H * .6, dark = { space: 1, night: 1, spooky: 1, xmas: 1 }[name];
    const cut = (f, col, z = 1) => { c.save(); c.shadowColor = '#161c3a66'; c.shadowBlur = 2.2 * u * z; c.shadowOffsetY = .9 * u * z; c.fillStyle = col; c.beginPath(); f(); c.fill(); c.restore(); };
    const disc = (x, y, r, col, z) => cut(() => c.arc(x, y, r, 0, TAU), col, z), tri = (x, y, w, h, col) => cut(() => { c.moveTo(x - w / 2, y); c.lineTo(x, y - h); c.lineTo(x + w / 2, y); }, col), rect = (x, y, w, h, col, r = 0) => cut(() => c.roundRect(x, y, w, h, r), col);
    const wave = (y, amp, n, ph, col) => cut(() => { c.moveTo(-9, H + 9); c.lineTo(-9, y); for (let i = 0; i <= 40; i++) c.lineTo(W * i / 40, y + sin(i / 40 * n * TAU + ph) * amp); c.lineTo(W + 9, y); c.lineTo(W + 9, H + 9); }, col);
    const cloud = (x, y, r, col = '#ffffff') => cut(() => { c.arc(x, y, r, 0, TAU); c.moveTo(x + r * 2.1, y + r * .3); c.arc(x + r * 1.2, y + r * .3, r * .8, 0, TAU); c.moveTo(x - r * .4, y + r * .35); c.arc(x - r * 1.1, y + r * .35, r * .7, 0, TAU); c.roundRect(x - r * 1.6, y + r * .3, r * 3.4, r * .75, r * .3); }, col, .8);
    const round = (x, y, r, col) => { rect(x - r * .13, y - r, r * .26, r, '#8a5a3c'); disc(x, y - r * 1.5, r * .8, col); };
    c.fillStyle = a; c.fillRect(0, 0, W, H);
    if (name === 'room') { c.fillStyle = mix(a, '#ffffff', .25); for (let i = 0; i * 9 * u < W; i += 2) c.fillRect(i * 9 * u, 0, 9 * u, H); const w = 30 * u, wx = W * .5 - w / 2; rect(wx, H * .1, w, w * 1.05, '#ffffff', u); rect(wx + 2 * u, H * .1 + 2 * u, w - 4 * u, w * 1.05 - 4 * u, '#2b3d75'); if (!dim) disc(wx + w * .68, H * .1 + w * .34, w * .13, '#ffe48a'); for (let i = 0; i < 6; i++) { c.fillStyle = '#fff'; c.beginPath(); c.arc(wx + w * (.15 + .7 * noise(i)), H * .1 + w * (.15 + .75 * noise(i + 7)), .5 * u, 0, TAU); c.fill(); } rect(wx + w / 2 - .7 * u, H * .1, 1.4 * u, w * 1.05, '#ffffff'); rect(-9, hz, W + 18, H, gr); cut(() => c.ellipse(W / 2, H * .84, W * .4, H * .1, 0, 0, TAU), '#f28f6b'); cut(() => c.ellipse(W / 2, H * .84, W * .3, H * .07, 0, 0, TAU), '#ffd27a'); }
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
          if (name === 'town') for (let i = 0; i < 7; i++) { const w = W / 7, h = (16 + noise(i + 5) * 17) * u, x = i * w + u, col = ['#f6b26b', '#7fb7e8', '#f28f8f', '#9fd08a'][i % 4]; rect(x, hz - h, w - 2 * u, h + 12 * u, col); if (i % 2) tri(x + w / 2 - u, hz - h + .5 * u, w, 8 * u, '#c65b4b'); for (let q = 0; q < 4; q++) { c.fillStyle = '#fff4c2'; c.fillRect(x + w * (.16 + (q % 2) * .36), hz - h + (4 + (q >> 1) * 7) * u, w * .22, 4 * u); } }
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

  /* ---------- 切りぬいた絵（白いふちと影） ---------- */
  const cache = new Map(), pale = o => o.s === 'snowman' || !!o.s && o.c?.[0] === '#' && [1, 3, 5].reduce((n, i) => n + parseInt(o.c.slice(i, i + 2), 16), 0) > 690; // 白い形は、ふちを青くする
  function sticker(o, px) {
    px = Math.max(24, Math.ceil(px / 24) * 24); const key = (o.e || o.s + o.c) + px; if (cache.has(key)) return cache.get(key);
    const m = px * 1.5, raw = surf(m, m), g = raw.getContext('2d'); draw(g, o, m / 2, m / 2, px); const wh = surf(m, m), w = wh.getContext('2d'); w.drawImage(raw, 0, 0); w.globalCompositeOperation = 'source-in'; w.fillStyle = pale(o) ? '#9db8dd' : '#fffefa'; w.fillRect(0, 0, m, m);
    const out = surf(m, m), q = out.getContext('2d'), r = Math.max(1.5, px * .035), ring = surf(m, m), z = ring.getContext('2d'); for (let i = 0; i < 20; i++) z.drawImage(wh, cos(i * TAU / 20) * r, sin(i * TAU / 20) * r);
    q.shadowColor = '#161c3a70'; q.shadowBlur = px * .06; q.shadowOffsetY = px * .025; q.drawImage(ring, 0, 0); q.shadowColor = 'transparent'; q.drawImage(raw, 0, 0); if (cache.size > 160) cache.delete(cache.keys().next().value); cache.set(key, out); return out;
  }
  /* 置く場所を決める。同じ列の大きな絵は、重ならないように横へずらす */
  function place(list, W, H, cover) {
    const m = Math.min(W, H), Z = [0, .15, .22, .32, .43, .54], out = []; let id = 0;
    for (const c of list) { let z = Z[c.size] * m * (c.at === 'far' ? .85 : 1); if (c.n > 4) z = Math.min(z, m * (c.n > 11 ? .15 : .19)); const cols = Math.max(1, Math.ceil(Math.sqrt(c.n * W / H * 1.6)));
      for (let i = 0; i < c.n; i++, id++) { let x = W * c.x / 100, y = H * (cover && c.at === 'sky' ? .43 : AT[c.at]); if (c.n > 4) { const row = Math.floor(i / cols), rows = Math.ceil(c.n / cols); x = W * ((i % cols + .5) / cols) + (noise(id) - .5) * z * .7; y += (row - (rows - 1) / 2) * z * .72 + (noise(id + 40) - .5) * z * .3; } else if (c.n > 1) { x += (i - (c.n - 1) / 2) * z * .82; y += (i % 2) * z * .12; } out.push({ o: c, x, y, z, i: id, one: c.n < 5, at: c.at, u: 1, on: false }); } }
    for (const row of Object.keys(AT)) { const g = out.filter(a => a.one && a.at === row), sum = g.reduce((n, a) => n + a.z * .86, 0); if (g.length > 1 && sum > W) for (const a of g) a.z *= Math.max(.6, W / sum); }
    for (let k = 0; k < 60; k++) for (const a of out) for (const b of out) if (a.i < b.i && a.one && b.one && a.at === b.at) { const d = b.x - a.x || .01, need = (a.z + b.z) * .44 - Math.abs(d); if (need > 0) { const s = Math.sign(d) * need * .25; a.x -= s; b.x += s; } }
    for (const a of out) { a.x = clamp(a.x, Math.min(W / 2, a.z * .46), Math.max(W / 2, W - a.z * .46)); a.y = clamp(a.y, a.z * .52, H - a.z * .54); } return out.sort((a, b) => a.y + a.z * .4 - b.y - b.z * .4);
  }
  /* 動かない絵（表紙、紙に刷る用） */
  function picture(ctx, x, y, W, H, p, cover) { const s = surf(W, H), c = s.getContext('2d'); land(c, W, H, p); for (const a of place(p.cast, W, H, cover)) { const im = sticker(a.o, a.z); c.drawImage(im, a.x - a.z * .75, a.y - a.z * .75, a.z * 1.5, a.z * 1.5); } ctx.drawImage(s, x, y); }

  /* ---------- 紙の上の文字 ---------- */
  // 行を変えてよい所：空白や句読点のあと、助詞などのあとで漢字やカタカナが始まる所
  const CUT = /(?<=[\s、。！？!?])(?![\s、。！？!?」』])|(?<=[ぁ-ん][ぁ-ん]|[はがをにのでともへや])(?<![おご])(?=[一-龠ァ-ヴ])/;
  function lines(c, s, w) { const out = []; let l = ''; for (const seg of s.split(CUT)) { if (l && c.measureText(l + seg.trimEnd()).width > w && c.measureText(seg.trimEnd()).width <= w) { out.push(l.trimEnd()); l = ''; } for (const ch of seg) { if (l && c.measureText(l + ch).width > w && !/[、。っゃゅょー！？」』\s]/.test(ch)) { out.push(l.trimEnd()); l = ''; } l += l || ch.trim() ? ch : ''; } } if (l.trim()) out.push(l.trimEnd()); return out; }
  function write(c, s, x, y, w, h, max, font, col = INK, mid = true) { let z = max, L; for (; ; z *= .94) { c.font = `600 ${z}px ${font}`; L = lines(c, s, w); if (L.length * z * 1.55 <= h || z < max * .25) break; } c.fillStyle = col; c.textAlign = mid ? 'center' : 'left'; c.textBaseline = 'middle'; const top = y + (h - L.length * z * 1.55) / 2; L.forEach((l, i) => c.fillText(l, mid ? x + w / 2 : x, top + (i + .5) * z * 1.55)); }
  const day = b => b.day ? b.day.split('-').map(Number).reduce((s, n, i) => s + n + '年月日'[i], '') : '';
  const last = b => (day(b) ? day(b) + 'に ' : '') + (b.by ? b.by + 'が ' : '') + '話した ことばで できています。';
  function coverArt(cv, b) { const c = cv.getContext('2d'), W = cv.width, H = cv.height; picture(c, 0, 0, W, H, b.cover, true); c.save(); c.shadowColor = '#161c3a66'; c.shadowBlur = W * .03; c.fillStyle = PAPER; c.beginPath(); c.roundRect(W * .07, H * .05, W * .86, H * .27, W * .02); c.fill(); c.restore(); write(c, b.title, W * .11, H * .07, W * .78, H * .23, W * .12, HEAD); }
  /* A4横1枚。中央に切りこみを入れて折ると、8ページの本になる */
  async function sheet(b, W = 2800) {
    const all = [b.title, b.by, ...b.pages.map(p => p.text), 'おしまい年月日に話したことばでできています。つづきをかいてね0123456789'].join(''); await Promise.all([document.fonts.load('600 40px "Klee One"', all), document.fonts.load('600 40px "Kiwi Maru"', all)]).catch(() => {});
    const cv = surf(W, W * 210 / 297), c = cv.getContext('2d'), w = W / 4, h = cv.height / 2; c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, cv.height);
    const panel = i => { const s = surf(w, h), g = s.getContext('2d'), n = b.pages.length, m = w * .07; g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      if (i === 0) { const v = surf(w - m * 2, h - m * 2); coverArt(v, b); g.drawImage(v, m, m); }
      else if (i <= n) { const p = b.pages[i - 1]; picture(g, m, m, w - m * 2, h * .55, p); write(g, p.text, m * 1.4, h * .61, w - m * 2.8, h * .33, w * .085, FONT); }
      else if (i === 7) { write(g, 'おしまい', m, h * .3, w - m * 2, h * .14, w * .11, HEAD); write(g, last(b), m * 1.6, h * .47, w - m * 3.2, h * .24, w * .058, FONT); }
      else { g.strokeStyle = '#aab0c4'; g.lineWidth = w * .004; g.setLineDash([w * .02, w * .02]); g.strokeRect(m, m, w - m * 2, h * .72); write(g, 'つづきを かいてね', m, h * .8, w - m * 2, h * .12, w * .06, FONT); } return s; };
    [5, 4, 3, 2].forEach((p, i) => { c.save(); c.translate(w * (i + 1), h); c.rotate(Math.PI); c.drawImage(panel(p - 1), 0, 0); c.restore(); }); [6, 7, 8, 1].forEach((p, i) => c.drawImage(panel(p - 1), w * i, h));
    c.strokeStyle = '#c3c8d6'; c.lineWidth = W / 1400; c.setLineDash([W / 200, W / 200]); c.beginPath(); for (const i of [1, 2, 3]) { c.moveTo(w * i, 0); c.lineTo(w * i, h * 2); } c.moveTo(0, h); c.lineTo(w, h); c.moveTo(w * 3, h); c.lineTo(W, h); c.stroke(); c.setLineDash([]); c.strokeStyle = '#d8402f'; c.lineWidth = W / 900; c.beginPath(); c.moveTo(w, h); c.lineTo(w * 3, h); c.stroke(); return cv;
  }

  /* ---------- 音（小さめ） ---------- */
  let ac = null; const wake = () => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => {}); } catch {} };
  const note = (f, d = .5, v = .045, w = 0) => { if (!ac) return; const n = ac.currentTime + w, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(v, n + .015); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); };
  const rustle = () => { if (!ac) return; const n = ac.currentTime, l = ac.sampleRate * .28, b = ac.createBuffer(1, l, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < l; i++) d[i] = (Math.random() * 2 - 1) * sin(i / l * Math.PI) ** 2; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 2400; g.gain.value = .05; s.connect(f).connect(g).connect(ac.destination); s.start(n); };

  /* ---------- 読む ---------- */
  function open(host, book, opt = {}) {
    const b = check(book); if (!b) throw new Error('book'); const total = b.pages.length + 2; host.textContent = ''; host.classList.add('eh');
    const el = (t, k, h = '') => { const e = document.createElement(t); e.className = k; if (h) e.setAttribute('aria-label', h); return e; }, arrow = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
    const paper = el('div', 'eh-b'), cv = el('canvas', 'eh-c'), tx = el('div', 'eh-t'), nav = el('div', 'eh-n'), pv = el('button', 'eh-p', 'まえの ページ'), nx = el('button', 'eh-x', 'つぎの ページ'), no = el('span', 'eh-i'), cl = el('button', 'eh-q', 'とじる'); pv.append(arrow('M15 5l-7 7 7 7')); nx.append(arrow('M9 5l7 7-7 7')); cl.append(arrow('M6 6l12 12M18 6L6 18')); tx.setAttribute('aria-live', 'polite'); nav.append(pv, no, nx); paper.append(cv, tx); host.append(paper, nav, cl);
    const x = cv.getContext('2d'); let i = 0, bg = null, it = [], W = 1, H = 1, D = 1, t = 0, born = 0, last0 = 0, raf = 0, dead = false, bits = [], touched = false, busy = 0;
    const page = () => i && i < total - 1 ? b.pages[i - 1] : b.cover;
    function text() { tx.textContent = ''; const p = el('p', ''); const w = i === 0 ? b.title : i === total - 1 ? 'おしまい' : page().text, seg = w.split(CUT), ka = seg.every(q => q.length < 13); seg.forEach(q => { const n = el('span', ka ? 'ka' : ''); n.textContent = q; p.append(n, el('wbr', '')); }); tx.append(p); if (i === total - 1) { const q = el('small', ''); q.textContent = last(b); tx.append(q); } }
    const fit = () => { let z = Math.min(paper.clientWidth * .085, i && i < total - 1 ? 32 : 46); tx.style.fontSize = z + 'px'; const p = tx.firstChild; while (z > 15 && (tx.scrollHeight > tx.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1 || p.offsetWidth > tx.clientWidth - 30)) tx.style.fontSize = (z -= 1) + 'px'; };
    function lay(fresh) { D = Math.min(devicePixelRatio || 1, 2); const r = [cv.clientWidth, cv.clientHeight]; W = Math.max(1, r[0]); H = Math.max(1, r[1]); cv.width = W * D; cv.height = H * D; bg = surf(W * D, H * D); land(bg.getContext('2d'), W * D, H * D, page()); it = place(page().cast, W, H); fit(); if (fresh) { born = t; touched = false; } paint(); }
    function show() { paper.classList.toggle('cv', i === 0 || i === total - 1); text(); pv.disabled = i === 0; no.textContent = i && i < total - 1 ? `${i} / ${total - 2}` : ''; nx.setAttribute('aria-label', i === total - 1 ? 'とじる' : 'つぎの ページ'); nx.querySelector('path').setAttribute('d', i === total - 1 ? 'M5 13l5 5L19 7' : 'M9 5l7 7-7 7'); nx.classList.remove('gl'); bits = []; lay(true); opt.onPage?.(i, total); }
    function go(d) { if (busy > t) return; if (d > 0 && i === total - 1) return opt.onClose?.(true); const n = clamp(i + d, 0, total - 1); if (n === i) return; busy = t + .45; wake(); rustle();
      if (!calm) { const leaf = paper.cloneNode(true); leaf.classList.add('leaf'); const q = leaf.querySelector('canvas'); q.width = cv.width; q.height = cv.height; q.getContext('2d').drawImage(cv, 0, 0); leaf.querySelector('.eh-t').removeAttribute('aria-live'); leaf.setAttribute('aria-hidden', 'true'); host.append(leaf); const a = leaf.animate(d > 0 ? [{ transform: 'perspective(1500px) rotateY(0)' }, { transform: 'perspective(1500px) rotateY(-105deg)', opacity: .9 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: d > 0 ? 560 : 260, easing: 'cubic-bezier(.45,.05,.6,1)' }); a.onfinish = a.oncancel = () => leaf.remove(); }
      i = n; show(); }
    const ease = u => 1 - (1 - u) ** 3, back = u => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
    function paint() { x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(bg, 0, 0); x.setTransform(D, 0, 0, D, 0, 0);
      it.forEach((a, k) => { const up = calm ? 1 : clamp((t - born - .12 - Math.min(k, 12) * .055) / .5, 0, 1); if (up <= 0) return; let dx = 0, dy = 0, r = calm ? 0 : sin(t * 1.300 + a.i * 1.700) * .025, s = 1; const u = a.u, act = a.o.act;
        if (u < 1) { if (act === 'hop') dy = -Math.abs(sin(u * TAU)) * a.z * .4 * (1 - u * .4); else if (act === 'shake') r += sin(u * 38) * .22 * (1 - u); else if (act === 'spin') r += ease(u) * TAU; else if (act === 'grow') s = 1 + sin(u * Math.PI) * .5; else if (act === 'fly') { dy = -sin(u * Math.PI) * Math.max(a.y - a.z * .4, a.z * .6); dx = sin(u * TAU) * a.z * .5; r += sin(u * TAU) * .2; } else if (act === 'fall') { const v = clamp(u * 1.300, 0, 1); dy = -(a.y + a.z) * (1 - v * v) + (v === 1 ? -sin((u - .77) / .23 * Math.PI) * a.z * .16 : 0); } else s = 1 + sin(u * Math.PI * 3) * .18 * (1 - u); }
        const o = a.on && a.o.to ? a.o.to : a.o, im = sticker(o, a.z * D * (act === 'grow' && u < 1 ? 1.300 : 1)), foot = a.z * .45; x.save(); x.translate(a.x + dx, a.y + dy + foot); x.rotate(r); x.scale(s, s * (up < 1 ? Math.max(.02, back(up)) : 1)); x.drawImage(im, -a.z * .75, -foot - a.z * .75, a.z * 1.5, a.z * 1.5); x.restore(); });
      for (const p of bits) { x.save(); x.globalAlpha = clamp(p.l * 2, 0, 1); x.translate(p.x, p.y); x.rotate(p.l * 5); x.fillStyle = p.c; x.fillRect(-p.z / 2, -p.z / 2, p.z, p.z * .7); x.restore(); } }
    function step(d) { t += d; for (const a of it) if (a.u < 1) { const was = a.u; a.u = Math.min(1, a.u + d / (a.o.act === 'fly' ? 1.900 : a.o.act === 'fall' ? 1.300 : .95)); if (a.o.to && was < .4 && a.u >= .4) { a.on = !a.on; note(880, .6, .035); } } for (const p of bits) { p.l -= d; p.vy += 260 * d; p.x += p.vx * d; p.y += p.vy * d; } bits = bits.filter(p => p.l > 0); if (!touched && !calm && it.length && t - born > 3.200) { born += 4; const a = it[it.length - 1]; if (a.u >= 1 && a.o.act !== 'fly' && a.o.act !== 'fall' && !a.o.to) a.u = 0; } if (t - shown > 3 || touched && t - when > 1) nx.classList.add('gl'); }
    let shown = 0, when = 0; const show0 = show; show = () => { shown = t; show0(); };
    const loop = n => { if (dead) return; const d = Math.min(.05, (n - last0) / 1000 || 0); last0 = n; step(d); if (!calm || it.some(a => a.u < 1) || bits.length) paint(); raf = requestAnimationFrame(loop); };
    function tap(px, py) { wake(); let m = null; for (const a of it) if (Math.hypot(a.x - px, a.y - py) < Math.max(26, a.z * .52)) m = a; if (!m) return false; if (m.u < 1) return true; m.u = 0; touched = true; when = t; note([523, 587, 659, 784, 880][m.i % 5]); if (!calm) for (let k = 0; k < 8; k++) bits.push({ x: m.x, y: m.y, vx: (noise(k + t) - .5) * 220, vy: -70 - noise(k * 3 + t) * 130, l: .8, z: 5 + noise(k) * 5, c: ['#ffd84a', '#ff8fb5', '#7fd0ff', '#ffffff'][k % 4] }); return true; }
    let sx = 0, sy = 0; paper.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; wake(); }); paper.addEventListener('pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.300) return go(dx < 0 ? 1 : -1); if (Math.hypot(dx, dy) < 14 && e.target === cv) { const r = cv.getBoundingClientRect(); tap(e.clientX - r.left, e.clientY - r.top); } });
    const key = e => { if (e.target.closest?.('input,textarea')) return; if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'Escape') opt.onClose?.(false); }; addEventListener('keydown', key);
    pv.onclick = () => go(-1); nx.onclick = () => go(1); cl.onclick = () => opt.onClose?.(false); const ro = new ResizeObserver(() => lay(false)); show(); ro.observe(paper); raf = requestAnimationFrame(loop); document.fonts?.ready.then(() => !dead && fit());
    return { go, tap, step, paint, get state() { return { i, total, it: it.map(a => ({ x: a.x, y: a.y, z: a.z, on: a.on, u: a.u, k: a.o.e || a.o.s })), W, H, clip: tx.scrollHeight - tx.clientHeight }; }, stop() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', key); host.textContent = ''; } };
  }
  return { make, check, split, open, coverArt, sheet, pack: b => Art.zip(check(b)), unpack: async h => check(await Art.unzip(h)), day };
})();
if (typeof module !== 'undefined') module.exports = Ehon;
