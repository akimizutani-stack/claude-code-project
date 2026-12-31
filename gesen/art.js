/* 絵の部品。へんないきもの、けしき、シール。
   ゲームは別の枠の中で動くので、toString() で渡せるように1つの関数にしてある */
function makeArt() {
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, INK = '#14181f', clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  /* ---------- へんないきもの：体・目・口・足・手・あたま・がら の組み合わせ。座標は中心(0,0)、だいたい±50 ---------- */
  const HADA = '#ffd3ad', BODY = {
    maru: { d: 'M0-40C24-40 35-24 35-8C35 14 20 24 0 24C-20 24-35 14-35-8C-35-24-24-40 0-40Z', y: -14 },
    shikaku: { d: 'M-30-38Q0-41 30-38Q34-37 34-32Q36-8 33 18Q32 23 27 23Q0 25-28 23Q-33 22-33 17Q-36-8-34-32Q-34-37-30-38Z', y: -14 },
    pan: { d: 'M-20-40Q0-46 20-40Q40-38 38-22Q36-12 30-10L31 18Q31 23 26 23L-26 23Q-31 23-31 18L-30-10Q-37-12-38-22Q-40-38-20-40Z', y: -12 },
    sankaku: { d: 'M-8-38Q0-46 8-38L37 12Q42 23 30 23L-30 23Q-42 23-37 12Z', y: -4 },
    naga: { d: 'M0-48C15-48 19-38 19-24L18 8C17 22 9 25 0 25C-9 25-17 22-18 8L-19-24C-19-38-15-48 0-48Z', y: -22, w: 9, k: .72 },
    nasu: { d: 'M2-44C16-44 17-28 22-14C30 4 25 24 0 24C-25 24-28 4-20-12C-13-27-14-44 2-44Z', y: -4, k: .86, w: 13 },
    kubi: { d: 'M-22-48Q2-54 9-42Q13-34 9-24L11-6Q35-10 36 8Q36 24 16 24L-10 24Q-14 6-10-22Q-36-22-33-36Q-31-46-22-48Z', y: -37, x: -10, k: .58, w: 9 },
    mochi: { d: 'M0-32C18-34 26-22 28-8C30 4 46 6 43 16C41 25 26 20 18 23C10 26 6 21-2 24C-14 28-18 20-28 23C-42 26-46 10-34 4C-28-2-30-14-24-24C-18-32-10-32 0-32Z', y: -8 },
    hoshi: { d: 'M0-48L11-20L42-18L19 1L27 25L0 14L-27 25L-19 1L-42-18L-11-20Z', y: -6, k: .74, w: 11 },
    dino: { d: 'M-14-46Q18-52 24-32Q26-20 14-16Q32-4 30 12Q46 14 48 2Q52 24 28 24L-14 24Q-26 12-16-12Q-34-12-34-28Q-34-42-14-46Z', y: -31, x: -5, k: .72, w: 12, toge: 1 },
    mofu: { d: 'M0-40Q10-48 18-37Q31-38 31-25Q42-18 34-7Q41 5 29 11Q27 24 14 20Q5 29-5 21Q-17 27-23 15Q-38 14-33 0Q-43-9-33-18Q-34-33-20-33Q-13-46 0-40Z', y: -11 },
    neko: { d: 'M-32-44Q-25-38-14-34Q0-37 14-34Q25-38 32-44Q38-24 34-6C34 14 20 24 0 24C-20 24-34 14-34-6Q-38-24-32-44Z', y: -9, hige: 1 },
    usagi: { d: 'M-15-22C-25-52-14-56-9-50C-4-44-5-32-4-26L4-26C5-32 4-44 9-50C14-56 25-52 15-22C32-18 33-4 32 4C31 18 18 24 0 24C-18 24-31 18-32 4C-33-4-32-18-15-22Z', y: 0 },
    same: { d: 'M-44-8C-26-36 14-38 28-14L46-28Q40-8 47 10L29 0C14 22-24 24-44-8ZM-8-28L6-50L14-26Z', y: -13, x: -14, k: .72, w: 13 },
    te: { d: 'M-22 24L-24-2Q-42-12-38-20Q-33-26-22-14L-21-40Q-20-48-14-47Q-8-46-9-38L-8-20L-6-46Q-5-53 1-52Q7-51 6-44L5-20L11-43Q13-50 19-48Q25-46 23-39L18-16L26-31Q30-37 35-34Q40-30 36-23L24 4L22 24Z', y: 4, k: .74, w: 12 },
    ita: { d: 'M-44-15Q0-19 44-15Q50-14 50-2Q50 12 44 14Q0 18-44 14Q-50 12-50-1Q-50-14-44-15Z', y: -2, k: .6 },
    ashi: { d: 'M-16-50Q-2-54 12-50L13-16Q14-6 28-2Q48 4 48 14Q48 24 34 24L-14 24Q-24 24-22 10Q-14-12-16-50Z', y: -34, x: -2, k: .5, w: 10 },
    kuchi: { d: 'M-48-4Q-28-34-10-30Q0-28 0-24Q0-28 10-30Q28-34 48-4Q30 24 0 24Q-30 24-48-4Z', y: -40, k: .8, kuti: 1 },
    nagainu: { d: 'M-50-34Q-42-46-26-40Q-16-36-18-22L38-18Q46-32 50-28Q50-6 44 4Q42 18 30 18L-24 18Q-36 16-36-8Q-50-10-50-22Z', y: -27, x: -32, k: .55, w: 26 },
    hana: { d: 'M-8-44Q0-50 8-44Q12-20 26-8Q40 2 34 14Q26 24 16 18Q8 24 0 20Q-8 24-16 18Q-26 24-34 14Q-40 2-26-8Q-12-20-8-44Z', y: -18, k: .7, ana: 1 },
    e: { y: -10 }
  };
  const HANA = (a, b, c, s = 1) => { for (let i = 0; i < 5; i++) { const q = i * TAU / 5 - 1.57; oval(a + cos(q) * 6 * s, b + sin(q) * 6 * s, 5 * s, 5 * s, INK); } for (let i = 0; i < 5; i++) { const q = i * TAU / 5 - 1.57; oval(a + cos(q) * 6 * s, b + sin(q) * 6 * s, 3.400 * s, 3.400 * s, c); } oval(a, b, 3.500 * s, 3.500 * s, '#ffe23a'); };
  const limb = (d, c, w) => { line(d, INK, w + 4.500); line(d, c, w); }, both = (d, f, w = 4) => { path(d, f); line(d, INK, w); }, ball = (a, b, r, f, w = 3.200) => { oval(a, b, r + w / 2, r + w / 2, INK); oval(a, b, r - w / 2, r - w / 2, f); };
  const EYES = {
    magao(w) { for (const k of [-w, w]) { ball(k, 0, 9.500, '#fff'); oval(k, 0, 3, 3, INK); } }, ten(w) { for (const k of [-w - 6, w + 6]) oval(k, 0, 3.600, 4.200, INK); }, gan(w) { for (const k of [-w, w]) { ball(k, 0, 15, '#fff'); oval(k * .92, 0, 2.800, 2.800, INK); } },
    jito(w) { for (const k of [-w, w]) { ball(k, 0, 10, '#fff'); oval(k, 3, 4, 4, INK); x.save(); x.beginPath(); x.rect(k - 13, -13, 26, 12); x.clip(); oval(k, 0, 9, 9, '#8f86a8'); x.restore(); line(`M${k - 11}-1L${k + 11}-1`, INK, 4); } },
    kira(w) { for (const k of [-w, w]) { oval(k, 0, 10, 14, INK); oval(k, 5, 7, 7, '#7a5cf0'); oval(k - 3, -6, 4, 5, '#fff'); oval(k + 4, 3, 2.200, 2.600, '#fff'); oval(k - 2, 8, 1.600, 1.600, '#fff'); const s = Math.sign(k); line(`M${k + s * 8}-9L${k + s * 14}-14M${k + s * 10}-4L${k + s * 16}-6`, INK, 3); oval(k + s * 7, 18, 6, 3.500, '#ff6b9b99'); } },
    yoko(w) { for (const k of [-w, w]) { ball(k, 0, 10, '#fff'); oval(k + 5, 1, 3.600, 3.600, INK); } }, hitotsu() { ball(0, -2, 18, '#fff'); oval(0, -2, 8, 8, '#4fc36a'); oval(0, -2, 4, 4, INK); },
    niko(w) { for (const k of [-w, w]) line(`M${k - 8} 3Q${k}-9 ${k + 8} 3`, INK, 4.500); }, nemu(w) { for (const k of [-w, w]) line(`M${k - 8}-1Q${k} 6 ${k + 8}-1`, INK, 4.500); },
    guru(w) { for (const k of [-w, w]) { ball(k, 0, 11, '#fff'); let d = ''; for (let i = 0; i < 22; i++) { const r = i * .36, a = i * .62; d += (i ? 'L' : 'M') + (k + cos(a) * r) + ' ' + sin(a) * r; } line(d, INK, 2.400); } },
    oko(w) { for (const k of [-w, w]) { ball(k, 0, 9.500, '#fff'); oval(k * .86, 1, 3.200, 3.200, INK); const s = Math.sign(k); line(`M${k - s * 10}-6L${k + s * 11}-14`, INK, 5); } },
    namida(w) { for (const k of [-w, w]) { path(`M${k - 6} 4L${k + 6} 4L${k + 8} 30L${k - 8} 30Z`, '#6fd0ff'); oval(k, 0, 9, 11, INK); oval(k - 3, -4, 4, 4.500, '#fff'); oval(k + 3, 4, 2.500, 2.500, '#fff'); } }
  };
  EYES.chigu = w => { ball(-w, -2, 17, '#fff'); oval(-w + 2, 0, 3, 3, INK); ball(w + 5, 3, 7, '#fff'); oval(w + 5, 3, 2.600, 2.600, INK); };
  EYES.tate = () => { ball(0, -14, 9, '#fff'); oval(0, -14, 3, 3, INK); ball(0, 6, 9, '#fff'); oval(0, 6, 3, 3, INK); };
  const MOUTH = {
    mu() { line('M-7 0L7 0', INK, 4); }, o() { ball(0, 2, 6, '#8e2140'); }, wai() { both('M-13-3Q0-1 13-3Q12 14 0 14Q-12 14-13-3Z', '#8e2140', 3.500); path('M-7 9Q0 5 7 9Q4 13 0 13Q-4 13-7 9Z', '#ff8fa8'); },
    ha() { both('M-17-4Q0-7 17-4Q19 8 13 10Q0 13-13 10Q-19 8-17-4Z', '#fff', 3.500); line('M-15 3L15 3M-9-5L-9 10M0-6L0 11M9-5L9 10', INK, 2); }, kuchibiru() { both('M-15 2Q-7-8 0-3Q7-8 15 2Q6 13 0 13Q-6 13-15 2Z', '#f0325a', 3); line('M-11 2Q0 5 11 2', INK, 2.500); },
    hige() { line('M-6 9L6 9', INK, 3.500); path('M0-3Q-8-8-15 0Q-19 5-23 1Q-19 12-8 8Q-2 6 0 2Q2 6 8 8Q19 12 23 1Q19 5 15 0Q8-8 0-3Z', INK); }, w() { line('M-11-1Q-10 6-5 6Q0 6 0-1Q0 6 5 6Q10 6 11-1', INK, 3.600); },
    bero() { line('M-10 0L10 0', INK, 4); both('M-1 0L9 0Q11 14 4 14Q-2 14-1 0Z', '#ff7d9c', 3); }, taru() { line('M-8 0Q0-4 8 0', INK, 4); both('M6 0Q11 9 8 16Q4 18 3 12Q5 7 6 0Z', '#8fe0ff', 2.500); }, he() { line('M-10 5Q0-6 10 5', INK, 4); }
  };
  /* 足：f で左右をかわりばんこに上げる */
  const LEGS = {
    hito: s => { limb(s, HADA, 5.500); }, ke: s => { limb(s, HADA, 6.500); }, kin: s => { limb(s, HADA, 9); }, heel: s => { limb(s, HADA, 5); }, hoso: s => { line(s, INK, 4); }, suit: s => { limb(s, '#3a4a78', 10); }, nagagutsu: s => { limb(s, HADA, 6); }
  };
  function legs(o, w, f) {
    if (o.ashi === 'nashi') return; const c = o.c && o.c !== 'rainbow' ? o.c : '#ff9f2e';
    if (o.ashi === 'tako') { for (let i = -2; i < 3; i++) if (i) limb(`M${i * 9} 16Q${i * 13 + (f ? 4 : -4)} 30 ${i * 11 + (f ? -5 : 5)} 44`, c, 6); return; }
    for (const k of [-1, 1]) {
      const up = (f === 1 && k < 0) || (f === 2 && k > 0) ? 8 : 0, a = k * w, y = 43 - up, n = o.ashi || 'hito'; LEGS[n](`M${a} 18L${a + k * 1} ${y}`);
      if (n === 'ke') line(`M${a - 5} 28L${a - 10} 26M${a + 5} 30L${a + 10} 28M${a - 5} ${y - 7}L${a - 10} ${y - 8}M${a + 5} ${y - 5}L${a + 10} ${y - 6}M${a - 1} 31L${a + 1} 33`, INK, 1.800);
      if (n === 'kin') { oval(a + k * 4, 30 - up / 2, 7, 6, HADA); line(`M${a + k * 5} 24Q${a + k * 12} 30 ${a + k * 5} 36`, INK, 2.600); }
      if (n === 'heel') { both(`M${a - 4} ${y - 3}L${a + k * 13} ${y + 4}L${a - k * 1} ${y + 3}L${a - k * 5} ${y + 5}Z`, '#f0325a', 3); } else if (n === 'nagagutsu') both(`M${a - 6} ${y - 12}L${a + 6} ${y - 12}L${a + (k > 0 ? 12 : 6)} ${y + 4}L${a - (k > 0 ? 6 : 12)} ${y + 4}Z`, '#ffe23a', 3.200);
      else if (n !== 'hoso') { if (n === 'hito' || n === 'suit') limb(`M${a + k} ${y - 5}L${a + k} ${y - 1}`, '#fff', 5); both(`M${a - k * 5} ${y - 2}Q${a + k * 6} ${y - 5} ${a + k * 13} ${y + 3}Q${a + k * 13} ${y + 5} ${a + k * 9} ${y + 5}L${a - k * 5} ${y + 5}Z`, n === 'ke' ? HADA : n === 'kin' ? '#f0325a' : '#2f3a52', 3); } else line(`M${a} ${y}L${a + k * 8} ${y + 2}`, INK, 4);
    }
  }
  const ARMS = { dara: k => `M${k * 26} -4Q${k * 41} 4 ${k * 39} 22`, koshi: k => `M${k * 26} -6Q${k * 50}-2 ${k * 30} 14`, age: k => `M${k * 26} -4Q${k * 44} -8 ${k * 42} -34`, muki: k => `M${k * 26} -4L${k * 46} -6L${k * 42} -26`, mae: k => `M${k * 24} 2Q${k * 30} 14 ${k * 8} 12` };
  const TOPS = {
    hana(y) { line(`M0 ${y}L0 ${y - 9}`, '#3a9a4a', 4); HANA(0, y - 13, '#ff86b6', 1.200); }, ribon(y) { both(`M0 ${y}Q-20 ${y - 16}-22 ${y - 1}Q-20 ${y + 12} 0 ${y}Q20 ${y + 12} 22 ${y - 1}Q20 ${y - 16} 0 ${y}Z`, '#ff5c9a', 3.500); ball(0, y, 5.500, '#ff5c9a', 3); },
    shichisan(y) { both(`M-25 ${y + 15}Q-30 ${y - 8} 0 ${y - 7}Q30 ${y - 8} 25 ${y + 15}Q18 ${y + 2}-9 ${y + 2}Q-20 ${y + 4}-25 ${y + 15}Z`, INK, 3); line(`M-9 ${y + 1}Q4 ${y - 5} 17 ${y}`, '#6b7488', 2); }, moja(y) { for (let i = -2; i < 3; i++) ball(i * 9, y - 4 + Math.abs(i) * 4, 10, '#7a4a2e', 3); for (let i = -2; i < 3; i++) oval(i * 9, y - 3 + Math.abs(i) * 4, 7, 7, '#7a4a2e'); },
    ippon(y) { line(`M0 ${y + 1}Q-3 ${y - 14} 9 ${y - 13}Q15 ${y - 10} 9 ${y - 6}`, INK, 3.500); }, kan(y) { both(`M-16 ${y + 3}L-19 ${y - 15}L-8 ${y - 7}L0 ${y - 18}L8 ${y - 7}L19 ${y - 15}L16 ${y + 3}Z`, '#ffd23f', 3.500); }, happa(y) { both(`M0 ${y + 2}Q-20 ${y - 4}-20 ${y - 20}Q-6 ${y - 17} 0 ${y + 2}Q6 ${y - 17} 20 ${y - 20}Q20 ${y - 4} 0 ${y + 2}Z`, '#4fb84f', 3.500); both(`M0 ${y + 2}Q-8 ${y - 14} 0 ${y - 24}Q8 ${y - 14} 0 ${y + 2}Z`, '#6fd05a', 3.500); },
    odango(y) { ball(-18, y - 1, 10, '#5a3a5e'); ball(18, y - 1, 10, '#5a3a5e'); both(`M-24 ${y + 13}Q-22 ${y - 6} 0 ${y - 6}Q22 ${y - 6} 24 ${y + 13}Q12 ${y + 3} 0 ${y + 4}Q-12 ${y + 3}-24 ${y + 13}Z`, '#5a3a5e', 3); }, tenshi(y) { x.lineWidth = 7; x.strokeStyle = INK; x.beginPath(); x.ellipse(0, y - 9, 15, 5, 0, 0, TAU); x.stroke(); x.lineWidth = 3; x.strokeStyle = '#ffe23a'; x.stroke(); }, tsuno(y) { for (const k of [-1, 1]) both(`M${k * 9} ${y + 3}Q${k * 13} ${y - 14} ${k * 24} ${y - 15}Q${k * 25} ${y - 2} ${k * 19} ${y + 6}Z`, '#fff3d0', 3.500); }
  };
  TOPS.ko = () => { }; TOPS.jaguchi = y => { both(`M-6 ${y + 3}L-6 ${y - 8}Q-6 ${y - 16} 4 ${y - 16}L14 ${y - 16}Q22 ${y - 16} 22 ${y - 5}L13 ${y - 5}Q13 ${y - 8} 8 ${y - 8}L6 ${y - 8}L6 ${y + 3}Z`, '#c3d0de', 3); both(`M-9 ${y - 22}L9 ${y - 22}L9 ${y - 17}L-9 ${y - 17}Z`, '#5cb8ff', 3); oval(17.500, y + 3, 2.500, 4, '#5cb8ff'); };
  const GARA = { shima(c) { for (let i = -5; i < 6; i++) line(`M${i * 14 - 4}-60Q${i * 14 + 6} 0 ${i * 14 - 4} 40`, c, 5); }, mizutama(c) { for (let i = 0; i < 30; i++) oval(-44 + (i % 6) * 18 + (Math.floor(i / 6) % 2) * 9, -48 + Math.floor(i / 6) * 17, 4.500, 4.500, c); }, hato(c) { for (let i = 0; i < 20; i++) { x.save(); x.translate(-40 + (i % 5) * 20 + (Math.floor(i / 5) % 2) * 10, -44 + Math.floor(i / 5) * 19); x.scale(.13, .13); path('M0 44C-66 4-46-44-20-42C-6-41 0-28 0-22C0-28 6-41 20-42C46-44 66 4 0 44Z', c); x.restore(); } }, check(c) { for (let i = -4; i < 5; i++) { line(`M${i * 14}-60L${i * 14} 40`, c, 5); line(`M-60 ${i * 14 - 8}L60 ${i * 14 - 8}`, c, 5); } }, ushi(c) { for (const [a, b, r] of [[-24, -30, 14], [20, -12, 12], [-16, 14, 12], [26, 18, 9], [6, -44, 9]]) oval(a, b, r, r * .8, c, a); } };
  EYES.nashi = MOUTH.nashi = () => { }; /* つけない（じぶんで かいた顔を そのまま使う） */
  const HEN = { body: Object.keys(BODY).filter(k => k !== 'e'), me: Object.keys(EYES), kuchi: Object.keys(MOUTH), ashi: [...Object.keys(LEGS), 'tako', 'nashi'], te: [...Object.keys(ARMS), 'nashi'], ue: ['nashi', ...Object.keys(TOPS)], gara: ['nashi', ...Object.keys(GARA)] };
  function hen(o, f) {
    const q = BODY[o.b] || BODY.e, c = o.c || '#ff9f2e', own = o.b === 'e', emo = !BODY[o.b], top = own ? -38 : emo ? -40 : { naga: -46, kubi: -48, ashi: -50, kuchi: -28, nagainu: -42, hana: -45, hoshi: -45, usagi: -24, mochi: -31, te: -50, ita: -16, same: -44, dino: -46, neko: -34 }[o.b] ?? -39, y0 = f === 1 || f === 2 ? -2 : 0;
    legs(o, q.w || 14, f); x.save(); x.translate(0, y0);
    if (o.te !== 'nashi') for (const k of [-1, 1]) { const n = o.te || 'dara', m = { naga: .66, kubi: .5, nasu: .82, same: .8 }[o.b] || 1, d = ARMS[n](k); x.save(); if (m < 1) x.scale(m, 1); limb(d, HADA, n === 'muki' ? 9 : 5); const e = d.trim().split(/[ LQ]+/).filter(Boolean).slice(-2).map(Number); ball(e[0], e[1], 5, HADA, 3); if (n === 'muki') { oval(k * 37, -9, 7, 6, HADA); line(`M${k * 30}-11Q${k * 37}-19 ${k * 43}-11`, INK, 2.500); } x.restore(); }
    if (q.toge) both('M16-44L30-44L22-34L36-28L22-24L34-10L22-8Z', '#ffe23a', 3.500);
    if (own) { x.save(); x.translate(0, -10); x.scale(.72, .72); draw(x, { a: o.a }, 0, 0, 100); x.restore(); }
    else if (emo) { x.font = '66px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(o.b, 0, -6); }
    else { path(q.d, paint(c, 42)); if (o.gara && GARA[o.gara]) { x.save(); x.clip(new Path2D(q.d)); GARA[o.gara](c === 'rainbow' || lumi(c) > .72 ? '#0000002e' : lumi(c) < .25 ? '#ffffff44' : '#ffffff8c'); x.restore(); } if (!(o.gara && GARA[o.gara])) { x.save(); x.clip(new Path2D(q.d)); oval(-60, 32, 74, 26, '#00000014', -.1); x.restore(); } line(q.d, INK, 4.500); if (q.ana) for (const k of [-1, 1]) oval(k * 13, 13, 5.500, 4, INK, k * .3); if (q.kuti) { both('M-34-4Q0-14 34-4Q18 10 0 10Q-18 10-34-4Z', '#fff', 3.500); line('M-17-7L-16 6M0-9L0 10M17-7L16 6', INK, 2.200); } if (q.hige) line('M-26 2L-44-2M-26 7L-43 9M26 2L44-2M26 7L43 9', INK, 2.500); }
    if (o.ue && o.ue !== 'nashi') { x.save(); if (q.x) x.translate(q.x, 0); if (o.ue === 'ko') { if (!o.deep) { x.translate(0, top - 12); x.scale(.42, .42); hen({ ...o, ue: '', deep: 1, te: 'age' }, f); } } else if (TOPS[o.ue]) TOPS[o.ue](top + 2); else { x.font = '30px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(o.ue, 0, top - 9); } x.restore(); }
    if (o.me || !own) { x.save(); x.translate(q.x || 0, q.y); x.scale(q.k || 1, q.k || 1); const e = f === 3 && !/niko|nemu|nashi/.test(o.me) ? 'nemu' : o.me; (EYES[e] || EYES.magao)(o.me === 'gan' ? 15 : 13); x.translate(0, o.me === 'gan' || o.me === 'hitotsu' || o.me === 'tate' || o.me === 'chigu' ? 23 : o.me === 'kira' ? 21 : 18); if (!q.kuti && !q.ana) (MOUTH[o.kuchi] || MOUTH.mu)(); x.restore(); }
    x.restore();
  }
  const lumi = c => (parseInt(c.slice(1, 3), 16) * .3 + parseInt(c.slice(3, 5), 16) * .59 + parseInt(c.slice(5, 7), 16) * .11) / 255;
  let fr = 0;
  function draw(ctx, o, a, b, size, f) {
    if (f !== undefined) fr = f;
    const k = x; x = ctx; x.save(); x.translate(a, b);
    if (o.b) { x.scale(size / 100, size / 100); hen(o, fr); }
    else if (o.a) for (const p of o.a) { const u = size / 100; x.save(); if (p.d) { x.scale(u, u); x.translate(-50, -50); if (p.w) line(p.d, p.c || INK, p.w); else path(p.d, paint(p.c, 50)); } else { x.translate((p.x - 50) * u, (p.y - 50) * u); x.rotate((p.r || 0) * TAU / 360); if (p.f) { x.scale(p.z * u / 100, p.z * u / 100); FACES[p.f](); } else if (p.m) oval(0, 0, p.m[0] * u / 2, p.m[1] * u / 2, paint(p.c, 50 * u)); else draw(ctx, p, 0, 0, p.z * u); } x.restore(); }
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
      else { const s = cleanSprite(q.b ? q : { e: q.e, s: q.s, c: q.c }, [], null); if (s) out.push({ ...s, ...((q.h || q.head) && s.e && { h: 1 }), ...more }); } }
    return out.length ? out : null;
  }
  function cleanSprite(o, keys, d) {
    if (typeof o === 'string') o = o[0] === '$' ? { use: o.slice(1) } : { e: o };
    if (!o || typeof o !== 'object') return d;
    if (typeof o.use === 'string' && keys.includes(o.use)) return { use: o.use };
    if (typeof o.b === 'string') { const a = o.b === 'e' && Array.isArray(o.a) ? parts(o.a) : null, pick = (k, l, z) => HEN[l || k].includes(o[k]) ? o[k] : z; if (o.b === 'e' ? !a : !(HEN.body.includes(o.b) || isEmoji(o.b))) return d;
      const q = { b: o.b, ...(a ? { a } : { c: colour(o.c) || '#ff9f2e' }) }, me = pick('me'), ue = isEmoji(o.ue) ? o.ue : pick('ue'); if (me || !a || pick('kuchi')) { q.me = me || (a ? 'nashi' : 'magao'); q.kuchi = pick('kuchi', 0, a ? 'nashi' : 'mu'); } q.ashi = pick('ashi', 0, 'hito'); q.te = pick('te', 0, a ? 'nashi' : 'dara'); if (ue && ue !== 'nashi') q.ue = ue; if (o.gara !== 'nashi' && pick('gara')) q.gara = o.gara; return q; }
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
  /* けしき：平たい色と太い線。どこかに、1つか2つ、おかしなものがいる */
  const SKY = { // 空, 空の点, 奥, 手前, 線, 置くもの
    field: ['#a8ecd6', '#8fdcc4', '#ffe06b', '#f7c948', '#4f7a5a', 'taiyou2 yama ashi2 kumo'], flower: ['#ffd9ec', '#ffc4df', '#b8f0b0', '#8fdc8a', '#a8557f', 'taiyou2 hanabatake kumo'], forest: ['#cdf5b8', '#b5e89c', '#5fc27a', '#3f9f63', '#2c6146', 'burokkori kumo'],
    sea: ['#8fe6ff', '#74d8f7', '#3fb4ea', '#ffe6a3', '#2b6f96', 'taiyou2 nami ashi1'], under: ['#4a8df0', '#3d7de0', '#3a5fc4', '#ffd98f', '#24408f', 'awa te sakana'], space: ['#3b2a7a', '#4b3893', '#ffb45c', '#e98f3a', '#1d1346', 'hoshi me ufo'], night: ['#34427f', '#404f92', '#5a6bb5', '#46549a', '#1b2450', 'hoshi me yama'],
    snow: ['#cfe9ff', '#bbdcf7', '#ffffff', '#eaf5ff', '#6f94b8', 'yuki yama ashi2'], autumn: ['#ffd9a0', '#ffca82', '#f08a4b', '#d9702f', '#8a4a24', 'taiyou2 burokkori2 kumo'], spooky: ['#5a3a86', '#6a4898', '#8fbf4a', '#6f9c33', '#2a1846', 'me ohaka te'], xmas: ['#2f5f58', '#3b6f66', '#ffffff', '#e6f2ee', '#163530', 'hoshi yuki burokkori'],
    sweets: ['#fff0c9', '#ffe2a8', '#ffa9c9', '#ff8fb8', '#b0567d', 'purin kumo ashi2'], room: ['#ffe7b8', '#ffdca0', '#e8b06a', '#c98d48', '#8a5a2c', 'mado kabe'], asobi: ['#d4f3ff', '#bfe9fb', '#ffd166', '#f5b942', '#4d7f94', 'mado kabe'], evening: ['#ff9f7a', '#ff8f6e', '#7a5a9c', '#5f4584', '#5a2f52', 'taiyou2 biru'], town: ['#bfe3ff', '#a9d5f7', '#c9cfe0', '#9aa3bd', '#4d5a80', 'biru kumo ashi1'],
    school: ['#fff3cf', '#ffe9b0', '#e6b273', '#cf9550', '#8a5f2f', 'kokuban'], dungeon: ['#5b6178', '#666d87', '#474c60', '#3a3f52', '#262a38', 'renga me2'], stadium: ['#8fd8ff', '#7accf7', '#7fdc6b', '#63c651', '#2f6f3a', 'kankyaku'], volcano: ['#ffc08a', '#ffb073', '#b0503c', '#8a3a2c', '#5e2418', 'kazan te'], sky: ['#8fd4ff', '#7ac8fa', '#ffffff', '#eaf6ff', '#4f8fbf', 'taiyou2 kumo3 sakana'],
    toire: ['#d8f5ee', '#c4ebe2', '#ffffff', '#dfeef0', '#5f8f8c', 'tairu ashi2'], stage: ['#ff7fb6', '#ff93c2', '#8a4fd0', '#6f37b5', '#5c1f6e', 'raito'], salon: ['#ffd9f0', '#ffc9e8', '#c9a6f0', '#ad86dc', '#8a4f90', 'kagami']
  };
  function land(c, W, H, name) {
    if (!Object.hasOwn(SKY, name)) name = 'field'; const [a, b, far, near, ln, things] = SKY[name], u = Math.min(W, H) / 100, hz = H * .62, old = x; x = c; c.save(); c.lineCap = c.lineJoin = 'round';
    const cut = (f, col, w = 1) => { c.beginPath(); f(); c.fillStyle = col; c.fill(); if (w) { c.strokeStyle = ln; c.lineWidth = w * 1.100 * u; c.stroke(); } }, disc = (p, q, r, col, w) => cut(() => c.arc(p, q, r, 0, TAU), col, w), rect = (p, q, w, h, col, r = 0, l) => cut(() => c.roundRect(p, q, w, h, r), col, l);
    const wave = (y, amp, n, ph, col) => cut(() => { c.moveTo(-9 * u, H + 9 * u); c.lineTo(-9 * u, y); for (let i = 0; i <= 40; i++) c.lineTo(W * i / 40, y + sin(i / 40 * n * TAU + ph) * amp); c.lineTo(W + 9 * u, y); c.lineTo(W + 9 * u, H + 9 * u); }, col);
    const kao = (p, q, z, m = 'mu') => { c.fillStyle = ln; for (const k of [-1, 1]) { c.beginPath(); c.arc(p + k * z * .32, q, z * .07, 0, TAU); c.fill(); } c.strokeStyle = ln; c.lineWidth = Math.max(.7 * u, z * .05); c.beginPath(); if (m === 'mu') { c.moveTo(p - z * .14, q + z * .2); c.lineTo(p + z * .14, q + z * .2); } else c.arc(p, q + z * .22, z * .08, 0, TAU); c.stroke(); };
    const cloud = (p, q, r, legs) => { if (legs) { c.strokeStyle = ln; c.lineWidth = u; for (const k of [-.7, .5]) { c.beginPath(); c.moveTo(p + r * k, q + r * .8); c.lineTo(p + r * k, q + r * 2); c.lineTo(p + r * (k + .35), q + r * 2); c.stroke(); } } cut(() => { c.moveTo(p - r * 1.5, q + r); c.arc(p - r * 1.2, q + r * .4, r * .6, 1.8, 4.8); c.arc(p, q - r * .1, r * .9, 3.4, 5.9); c.arc(p + r * 1.2, q + r * .4, r * .6, 4.8, 1.3); c.closePath(); }, name === 'sweets' ? '#ffd0e2' : '#ffffff'); if (legs) kao(p, q + r * .3, r); };
    const leg = (p, q, z, s = 1) => { c.save(); c.translate(p, q); c.scale(s * z / 40, z / 40); const w = 5.500 / 1; line('M0 6L0-20Q0-30 9-32', ln, w + 4); line('M0 6L0-20Q0-30 9-32', '#ffd3ad', w); line('M0-13L0-5', '#fff', w); path('M4-37Q10-40 14-33L20-30Q21-25 14-27L6-28Z', ln); c.restore(); };
    const hand = (p, q, z, r = 0) => { c.save(); c.translate(p, q); c.rotate(r); c.scale(z / 50, z / 50); path(BODY.te.d, name === 'spooky' ? '#b9d98a' : name === 'under' ? '#ff9fb0' : '#ffd3ad'); line(BODY.te.d, ln, 4); c.restore(); };
    const eye = (p, q, r) => { cut(() => { c.moveTo(p - r * 1.5, q); c.quadraticCurveTo(p, q - r * 1.5, p + r * 1.5, q); c.quadraticCurveTo(p, q + r * 1.5, p - r * 1.5, q); }, '#fff7dc'); disc(p, q, r * .55, '#e9b83a'); disc(p, q, r * .22, ln, 0); };
    const DO = {
      taiyou2() { const p = W * .8, q = H * .16, r = 11 * u; c.strokeStyle = ln; c.lineWidth = 1.100 * u; for (let i = 0; i < 12; i++) { const t = i * TAU / 12 + .1; c.beginPath(); c.moveTo(p + cos(t) * r * 1.25, q + sin(t) * r * 1.25); c.lineTo(p + cos(t) * r * 1.55, q + sin(t) * r * 1.55); c.stroke(); } disc(p, q, r, name === 'evening' ? '#ffd166' : '#ff9d5c'); kao(p, q - r * .05, r * 1.3); },
      kumo() { cloud(W * .24, H * .14, 7 * u, 1); cloud(W * .55, H * .27, 4.500 * u); }, kumo3() { cloud(W * .2, H * .12, 8 * u, 1); cloud(W * .62, H * .34, 6 * u, 1); cloud(W * .22, H * .52, 7 * u); }, yama() { cut(() => { c.moveTo(-9 * u, hz + 9 * u); c.lineTo(W * .28, hz - 24 * u); c.lineTo(W * .62, hz + 9 * u); }, mix(far, b, .35)); kao(W * .28, hz - 9 * u, 11 * u); cut(() => { c.moveTo(W * .45, hz + 9 * u); c.lineTo(W * .78, hz - 15 * u); c.lineTo(W + 9 * u, hz + 9 * u); }, mix(far, b, .55)); },
      ashi2() { this.late = () => { leg(W * .78, H * .8, 30 * u); leg(W * .9, H * .83, 30 * u, -1); }; }, ashi1() { this.late = () => leg(W * .16, H * .79, 30 * u); }, hanabatake() { this.late = () => { for (let i = 0; i < 9; i++) { const p = W * (.06 + i * .11), q = H * (.7 + noise(i) * .24); c.strokeStyle = ln; c.lineWidth = u; c.beginPath(); c.moveTo(p, q); c.lineTo(p, q + 7 * u); c.stroke(); for (let k = 0; k < 5; k++) disc(p + cos(k * 1.257) * 2.6 * u, q + sin(k * 1.257) * 2.6 * u, 2 * u, ['#ff8fb8', '#fff', '#ffd166'][i % 3], .6); disc(p, q, 1.500 * u, '#ff9d5c', .5); if (i === 6) kao(p, q - .3 * u, 4 * u); } }; },
      burokkori() { for (const [p, z] of [[.14, 1.15], [.42, .8], [.74, 1.35]]) { const q = hz + 4 * u, k = z * 10 * u; rect(W * p - k * .3, q - k * 1.3, k * .6, k * 1.4, '#d6f0a8', k * .1); for (const [e, f, r] of [[-.75, -1.5, .62], [.75, -1.5, .62], [0, -2.1, .8], [0, -1.45, .55]]) disc(W * p + e * k, q + f * k, r * k, name === 'xmas' ? '#5fae8c' : '#4fae5f'); kao(W * p, q - k * .7, k * .9); } }, burokkori2() { for (const [p, z] of [[.16, 1.1], [.56, .9]]) { const q = hz + 4 * u, k = z * 10 * u; rect(W * p - k * .25, q - k * 1.4, k * .5, k * 1.5, '#b9794a', k * .1); disc(W * p, q - k * 1.9, k, '#ff7a3c'); kao(W * p, q - k * 1.95, k * 1.2); } },
      nami() { wave(H * .5, 1.800 * u, 5, 0, mix(far, '#ffffff', .25)); wave(H * .57, 1.800 * u, 4, 2, far); }, awa() { for (let i = 0; i < 9; i++) disc(W * noise(i), H * noise(i + 30) * .7, (1.500 + noise(i + 7) * 3) * u, '#ffffff33', .6); }, te() { this.late = () => { hand(W * .13, H * .7, 13 * u, -.15); hand(W * .86, H * .74, 10 * u, .2); }; }, sakana() { const p = W * .72, q = H * .3, k = 9 * u; leg(p - k * .2, q + k * 1.7, 7 * u); leg(p + k * .3, q + k * 1.7, 7 * u); cut(() => { c.ellipse(p, q, k, k * .55, 0, 0, TAU); }, '#ffb25c'); cut(() => { c.moveTo(p + k * .9, q); c.lineTo(p + k * 1.6, q - k * .5); c.lineTo(p + k * 1.6, q + k * .5); c.closePath(); }, '#ffb25c'); kao(p - k * .35, q - k * .1, k * .8, 'o'); },
      hoshi() { c.fillStyle = '#ffe9a0'; for (let i = 0; i < 24; i++) { const p = noise(i) * W, q = noise(i + 60) * hz * .9, r = (.4 + noise(i + 9)) * u; c.beginPath(); for (let k = 0; k < 8; k++) { const t = k * TAU / 8, m = k % 2 ? r * .4 : r * 1.4; c.lineTo(p + cos(t) * m, q + sin(t) * m); } c.fill(); } }, me() { eye(W * .76, H * .17, 10 * u); }, me2() { for (const [p, q] of [[.2, .22], [.8, .3], [.5, .5]]) eye(W * p, H * q, 4 * u); },
      ufo() { const p = W * .24, q = H * .2, k = 9 * u; cut(() => { c.moveTo(p - k * .4, q); c.lineTo(p - k * 1.1, q + k * 2.3); c.lineTo(p + k * 1.1, q + k * 2.3); c.lineTo(p + k * .4, q); }, '#fff39a55', 0); leg(p, q + k * 2, 8 * u); cut(() => c.arc(p, q - k * .1, k * .6, Math.PI, 0), '#a6f0e0'); cut(() => c.ellipse(p, q, k * 1.3, k * .4, 0, 0, TAU), '#ff8fb8'); }, yuki() { c.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(noise(i) * W, noise(i + 40) * H * .6, (.6 + noise(i + 3)) * u, 0, TAU); c.fill(); } },
      ohaka() { for (const [p, z] of [[.24, 1], [.52, .75]]) { rect(W * p - 7 * u * z, hz - 15 * u * z, 14 * u * z, 20 * u * z, '#a9a3b8', 6 * u * z); kao(W * p, hz - 7 * u * z, 10 * u * z); } }, purin() { const p = W * .3, q = hz + 3 * u; cut(() => { c.moveTo(p - 19 * u, q); c.lineTo(p - 13 * u, q - 24 * u); c.lineTo(p + 13 * u, q - 24 * u); c.lineTo(p + 19 * u, q); }, '#ffe08a'); cut(() => { c.moveTo(p - 14.500 * u, q - 18 * u); c.lineTo(p - 13 * u, q - 24 * u); c.lineTo(p + 13 * u, q - 24 * u); c.lineTo(p + 14.500 * u, q - 18 * u); c.quadraticCurveTo(p + 6 * u, q - 13 * u, p, q - 18 * u); c.quadraticCurveTo(p - 8 * u, q - 12 * u, p - 14.500 * u, q - 18 * u); }, '#a8602c'); kao(p, q - 9 * u, 15 * u); },
      mado() { rect(W * .34, H * .1, W * .32, W * .34, '#fff', u); rect(W * .34 + 2 * u, H * .1 + 2 * u, W * .32 - 4 * u, W * .34 - 4 * u, '#8fdcff', 0); eye(W * .5, H * .1 + W * .17, 7 * u); }, kabe() { rect(W * .08, H * .16, 15 * u, 18 * u, '#fff', 0); kao(W * .08 + 7.500 * u, H * .16 + 8 * u, 11 * u); this.late = () => { cut(() => c.ellipse(W * .5, H * .82, W * .32, H * .06, 0, 0, TAU), '#ff8f7a'); kao(W * .5, H * .815, 13 * u); }; },
      biru() { for (let i = 0; i < 6; i++) { const w = W / 5.500, h = (22 + noise(i + 2) * 34) * u, p = i * w * .95 - 3 * u; rect(p, hz - h, w, h + 9 * u, ['#ffd9a0', '#ff9fb0', '#a6e3d0', '#d0c4f5'][i % 4], u); if (i % 2) kao(p + w / 2, hz - h * .6, w * .8); else for (let k = 0; k < 6; k++) rect(p + w * (.2 + (k % 2) * .35), hz - h + (5 + Math.floor(k / 2) * 8) * u, w * .22, 4 * u, '#fff8d0', 0, .6); } },
      kokuban() { rect(W * .07, H * .1, W * .86, H * .34, '#b87a45', u); rect(W * .07 + 2.500 * u, H * .1 + 2.500 * u, W * .86 - 5 * u, H * .34 - 5 * u, '#3f8f72', 0); const o = ln, z = 26 * u; c.save(); c.globalAlpha = .75; c.strokeStyle = '#fff'; c.lineWidth = 1.200 * u; const p = W * .3, q = H * .27; c.beginPath(); c.arc(p, q, z * .42, 0, TAU); c.moveTo(p - z * .12, q - z * .1); c.lineTo(p - z * .12, q - z * .02); c.moveTo(p + z * .12, q - z * .1); c.lineTo(p + z * .12, q - z * .02); c.moveTo(p - z * .1, q + z * .16); c.lineTo(p + z * .1, q + z * .16); c.moveTo(p - z * .15, q + z * .42); c.lineTo(p - z * .15, q + z * .62); c.moveTo(p + z * .15, q + z * .42); c.lineTo(p + z * .15, q + z * .62); c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(W * .56, H * (.19 + i * .07)); c.lineTo(W * (.72 + noise(i) * .12), H * (.19 + i * .07)); c.stroke(); } c.restore(); },
      renga() { for (let r = 0; r < 14; r++) for (let q = -1; q < 5; q++) rect((q + (r % 2) * .5) * W / 4, r * H / 22, W / 4, H / 22, mix(a, b, noise(r * 7 + q)), 0, .7); }, kankyaku() { for (let r = 0; r < 5; r++) for (let q = 0; q < 11; q++) { const p = W * (q + (r % 2) * .5) / 10, y = H * (.24 + r * .07); disc(p, y, 4.600 * u, ['#ff8f7a', '#ffd166', '#ffffff', '#8fb8ff', '#b7e87a'][Math.floor(noise(r * 17 + q) * 5)], .7); kao(p, y - .5 * u, 7 * u); } },
      kazan() { cut(() => { c.moveTo(W * .1, hz + 9 * u); c.lineTo(W * .4, hz - 30 * u); c.lineTo(W * .6, hz - 30 * u); c.lineTo(W * .9, hz + 9 * u); }, mix(far, a, .25)); cut(() => { c.moveTo(W * .39, hz - 29 * u); c.quadraticCurveTo(W * .44, hz - 15 * u, W * .48, hz - 24 * u); c.quadraticCurveTo(W * .55, hz - 12 * u, W * .61, hz - 29 * u); c.closePath(); }, '#ff5a3c'); kao(W * .5, hz - 6 * u, 18 * u, 'o'); cloud(W * .5, H * .16, 9 * u); },
      tairu() { for (let r = 0; r < 12; r++) for (let q = 0; q < 6; q++) rect(q * W / 6, r * W / 6, W / 6, W / 6, (r + q) % 5 ? a : b, 0, .6); }, raito() { for (const [p, r, k] of [[.1, .5, '#fff6a055'], [.5, 0, '#a6f7ff55'], [.9, -.5, '#fff6a055']]) { c.save(); c.translate(W * p, -4 * u); c.rotate(-r); cut(() => { c.moveTo(-4 * u, 0); c.lineTo(-20 * u, H * .75); c.lineTo(20 * u, H * .75); c.lineTo(4 * u, 0); }, k, 0); c.restore(); } for (let i = 0; i < 12; i++) disc(W * (i + .5) / 12, H * .03, 2 * u, i % 2 ? '#fff6a0' : '#ffffff', .6); this.late = () => { for (let q = 0; q < 9; q++) disc(W * (q + .5) / 9, H * .99, 7 * u, mix(near, '#000000', .25), 0); }; },
      kagami() { rect(W * .18, H * .07, W * .64, H * .4, '#fff', W * .3); rect(W * .18 + 3 * u, H * .07 + 3 * u, W * .64 - 6 * u, H * .4 - 6 * u, '#c9f0ff', W * .28); kao(W * .5, H * .25, 26 * u); }
    };
    c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; for (let r = 0, y = 0; y < H * .62; r++, y += 5.200 * u) for (let q = 0; q * 6 * u < W + 6 * u; q++) { c.beginPath(); c.arc((q + (r % 2) * .5) * 6 * u, y, 1.500 * u * (1 - y / H), 0, TAU); c.fill(); }
    const late = []; for (const t of things.split(' ')) { DO.late = null; DO[t](); if (DO.late) late.push(DO.late); }
    if (!['dungeon', 'toire', 'under', 'sky'].includes(name)) { const flat = /room|asobi|school|stage|salon|stadium|town|evening/.test(name); wave(hz, flat ? 0 : 2 * u, 1.300, 0, far); wave(H * .8, flat ? 0 : 1.800 * u, 1.100, 2, near); } else if (name !== 'sky') wave(H * (name === 'dungeon' ? .84 : .82), name === 'under' ? 2 * u : 0, 1.500, 0, near); else { wave(H * .86, 3 * u, 3, 0, '#ffffff'); }
    for (const f of late) f(); c.restore(); x = old;
  }

  /* 太いふちのついた絵。同じ絵は、一度だけ描いてとっておく。f は足ぶみとまばたきのコマ、fin はシールのしあげ */
  const store = new Map(), names = new WeakMap(), key = o => { let k = names.get(o); if (!k) names.set(o, k = JSON.stringify(o)); return k; };
  const FIN = ['puku', 'kira', 'holo'];
  function sticker(o, z, dpr = 1, f = 0, fin = '') {
    z = Math.max(8, Math.ceil(z / 12) * 12); if (!o.b) f = 0; const id = key(o) + '|' + z + '|' + dpr + '|' + f + fin; let c = store.get(id); if (c) return c;
    const n = Math.ceil(z * 1.5 * dpr), a = surf(n, n), x = a.getContext('2d'); x.scale(dpr, dpr); draw(x, o, z * .75, z * .75, z, f); fr = 0;
    const white = fin || o.a, m = surf(n, n), q = m.getContext('2d'), w = Math.max(1.1, z * (fin ? .06 : o.b && !HEN.body.includes(o.b) ? .02 : o.b ? .006 : .03)) * dpr; for (let i = 0; i < 20; i++) q.drawImage(a, cos(i * TAU / 20) * w, sin(i * TAU / 20) * w); q.globalCompositeOperation = 'source-in'; q.fillStyle = white ? '#fff' : INK; q.fillRect(0, 0, n, n);
    c = surf(n, n); const p = c.getContext('2d'); if (white) { p.shadowColor = '#10182866'; p.shadowBlur = w * .8; p.shadowOffsetY = w * .5; } p.drawImage(m, 0, 0); p.shadowColor = 'transparent'; p.drawImage(a, 0, 0);
    if (fin) { p.globalCompositeOperation = 'source-atop'; const g = p.createLinearGradient(0, n * .1, n, n * .9); if (fin === 'holo') { ['#ff5c9a', '#ffe23a', '#5cf0b0', '#5cb8ff', '#c98fff', '#ff5c9a'].forEach((k, i) => g.addColorStop(i / 5, k + '66')); p.fillStyle = g; p.fillRect(0, 0, n, n); }
      if (fin === 'kira') for (let i = 0; i < 90; i++) { const r = (.4 + noise(i + 5) * 1.6) * n / 100; p.fillStyle = ['#ffffffdd', '#ffe23acc', '#ff9fd0cc'][i % 3]; p.save(); p.translate(noise(i) * n, noise(i + 200) * n); p.rotate(i); p.beginPath(); for (let k = 0; k < 8; k++) { const t = k * TAU / 8, e = k % 2 ? r * .35 : r; p.lineTo(cos(t) * e, sin(t) * e); } p.fill(); p.restore(); }
      p.fillStyle = '#ffffff70'; p.beginPath(); p.ellipse(n * .38, n * .3, n * .1, n * .045, -.6, 0, TAU); p.fill(); p.fillStyle = '#ffffff30'; p.beginPath(); p.ellipse(n * .5, n * .28, n * .27, n * .12, -.25, 0, TAU); p.fill(); }
    if (store.size > 320) store.clear(); store.set(id, c); return c;
  }
  return { SCENES: SKY, HEN, FIN, hen: 1, SHAPES, FACES, draw, land, sticker, surf, str, num, colour, isEmoji, cleanSprite, zip, unzip, clamp };
}
const Art = makeArt();
if (typeof module !== 'undefined') module.exports = { makeArt, Art };
