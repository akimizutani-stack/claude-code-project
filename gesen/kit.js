/* ゲームの検査、表紙、リンクへの詰めこみ、動かす枠とのやりとり */
const Kit = (() => {
  const { str, num, cleanSprite } = Art, SRC = { art: makeArt.toString(), engine: makeEngine.toString(), tryout: tryOut.toString() };
  const ident = k => /^[a-zA-Z][a-zA-Z0-9_]{0,15}$/.test(k), BAD = /\b(eval|Function|import|constructor|prototype|__proto__|globalThis)\b/;
  const real = v => { const n = +v; return Number.isFinite(n) ? n : null; };
  /* 保存や、リンクや、AIから来たゲームを調べる。だめなら null */
  function check(q) {
    if (!q || typeof q !== 'object') return null; let code = String(q.code || ''); const m = /^@(\w+)$/.exec(code), s = m && SAMPLES.find(a => a.id === m[1]); if (m) code = s ? s.code : '';
    if (!code || code.length > 14000 || BAD.test(code)) return null; const pics = {}, knobs = {};
    for (const [k, v] of Object.entries(q.pics || {}).slice(0, 14)) { const p = ident(k) && cleanSprite(v?.pic ?? v, [], null); if (p) pics[k] = { label: str(v?.label, 14) || 'え', pic: p, ...(v?.mine && { mine: 1 }) }; } if (!Object.keys(pics).length) return null;
    for (const [k, v] of Object.entries(q.knobs || {}).slice(0, 6)) { const a = real(v?.min), b = real(v?.max), n = real(v?.v); if (ident(k) && a !== null && b !== null && n !== null && b > a) knobs[k] = { label: str(v.label, 14) || k, min: a, max: b, v: Art.clamp(n, a, b) }; }
    const title = str(q.title, 20); if (!title) return null; const rec = q.rec && real(q.rec.score) !== null ? { by: str(q.rec.by, 10), score: num(q.rec.score, 0, 9999999, 0) } : null;
    return { v: 1, title, how: str(q.how, 60) || 'タップして あそぼう', scene: Object.hasOwn(Art.SCENES, q.scene) ? q.scene : 'field', by: str(q.by, 10), pics, knobs, code, ...(q.mood === 'kawaii' && { mood: 'kawaii' }), ...(q.free && { free: 1 }), ...(/^[a-z]{2,10}$/.test(q.kata) && { kata: q.kata }), ideas: (Array.isArray(q.ideas) ? q.ideas : []).map(i => str(i, 28)).filter(Boolean).slice(0, 3), from: (Array.isArray(q.from) ? q.from : []).slice(-6).map(f => ({ by: str(f?.by, 10), title: str(f?.title, 20) })), ...(rec && { rec }) };
  }
  /* シール1まい */
  const seal = q => { const p = q && typeof q === 'object' && cleanSprite(q.p, [], null), n = str(q?.n, 14); return p && n ? { n, p, f: Art.FIN.includes(q.f) ? q.f : 'puku', by: str(q.by, 10) } : null; };
  const pack = q => { const c = check(q), s = SAMPLES.find(a => a.code === c.code); return Art.zip({ ...c, ...(s && { code: '@' + s.id }) }); }, unpack = async h => { const q = await Art.unzip(h); return q?.t === 'seal' ? { seal: seal(q) } : check(q); };
  const omo = p => p.b ? 9 + (p.ashi === 'kin') * 9 + (p.ue ? 3 : 0) : p.a?.length || 0;
  /* 棚にならべる絵 */
  function cover(c, q) {
    const was = Art.mood(q.mood === 'kawaii'); const x = c.getContext('2d'), W = c.width, H = c.height, P = Object.values(q.pics).map(p => p.pic), put = (o, a, b, z, r = 0) => { const im = Art.sticker(o, z); x.save(); x.translate(a, b); x.rotate(r); x.drawImage(im, -z * .75, -z * .75, z * 1.5, z * 1.5); x.restore(); };
    Art.land(x, W, H, q.scene); const big = P.slice(1).sort((a, b) => omo(b) - omo(a))[0]; if (big) put(big, W * .68, H * .33, W * .5, .1); if (P[1] && P[1] !== big) { put(P[1], W * .2, H * .28, W * .23, -.25); put(P[1], W * .87, H * .72, W * .2, .3); } if (P[2] && P[2] !== big && P[1] !== P[2]) put(P[2], W * .5, H * .62, W * .2, .2); put(P[0], W * .33, H * .7, W * .52, -.08); Art.mood(was);
  }
  const icon = (c, o, fin = '', f = 0) => { const z = c.width * (o.ue === 'ko' ? .6 : o.b ? .78 : .64), dy = c.height * (o.ue === 'ko' ? .15 : o.b && o.ue ? .06 : 0); c.getContext('2d').clearRect(0, 0, c.width, c.height); const im = Art.sticker(o, z, 1, f, fin); c.getContext('2d').drawImage(im, (c.width - z * 1.5) / 2, (c.height - z * 1.5) / 2 + dy, z * 1.5, z * 1.5); };
  /* 枠を1つ用意する。play のたびに新しくするので、前のゲームは残らない */
  function box(host, on) {
    const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.title = 'ゲーム'; f.src = 'run.html' + (window.GTEST ? '#test' : ''); let hello; const up = new Promise(r => { hello = r; });
    const hear = e => { if (e.source !== f.contentWindow || !e.data?.gesen) return; if (e.data.hello) hello(); else on(e.data); }; addEventListener('message', hear); host.append(f);
    return { send: m => up.then(() => f.contentWindow?.postMessage(m, '*')), focus: () => f.focus(), close() { removeEventListener('message', hear); f.remove(); } };
  }
  /* 早回しで試し遊びをして、こわれていないかを調べる */
  const test = game => new Promise(ok => { const h = document.createElement('div'); h.style.cssText = 'position:absolute;width:2px;height:2px;overflow:hidden;opacity:0'; document.body.append(h); let b; const end = r => { clearTimeout(tm); b.close(); h.remove(); ok(r); }, tm = setTimeout(() => end({ ok: false, err: 'しらべられませんでした' }), 12000); b = box(h, m => { if (m.checked) end(m.checked); }); b.send({ check: 1, src: SRC, game }); });
  return { SRC, check, seal, pack, unpack, cover, icon, box, test };
})();
