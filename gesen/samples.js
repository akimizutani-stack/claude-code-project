/* みほんのゲーム。code は () => ({...}) の形で書き、文字にして保存する */
const SAMPLES = (() => {
  const src = f => f.toString().replace(/^\(\)\s*=>\s*\(/, '').replace(/\)$/, '').replace(/\n\s+/g, '\n');
  const L = [
    { id: 'onara', title: 'おならで とぶ ぶちょう', how: 'タップで ぷう。でっかい あしの あいだを とべ', scene: 'town',
      pics: { hero: { label: 'ぶちょう', pic: { b: 'maru', c: '#ffffff', me: 'nemu', kuchi: 'hige', ashi: 'suit', te: 'dara', ue: 'shichisan' } }, ashi: { label: 'でっかい あし', pic: { b: 'ashi', c: '#ffffff', me: 'magao', kuchi: 'mu', ashi: 'nashi', te: 'nashi' } }, imo: { label: 'いも。5こで だいおなら', pic: { b: '🍠', me: 'niko', kuchi: 'w', ashi: 'nashi', te: 'nashi' } }, gasu: { label: 'おなら', pic: { e: '💨' } }, tori: { label: 'めいわくな とり', pic: { b: '🐦', me: 'jito', kuchi: 'mu', ashi: 'hoso', te: 'nashi' } } },
      knobs: { puu: { label: 'おならの つよさ', min: 120, max: 700, v: 300 }, speed: { label: 'とぶ はやさ', min: 60, max: 420, v: 130 }, gap: { label: 'あしの すきま', min: 130, max: 400, v: 235 }, size: { label: 'ぶちょうの おおきさ', min: 24, max: 160, v: 58 } },
      ideas: ['しゃちょうが うしろから おいかけてくる', 'いもを たべすぎると まるくなる', 'おならで とりを ふきとばす'],
      code: src(() => ({
        start(g, k) { const m = g.my; g.life = 3; m.n = 0; m.imo = 0; m.big = 0; m.safe = 1.5; m.dist = 170; m.h = g.add('hero', { x: 105, y: 260, size: k.size, keep: true, z: 3 }); this.puu(g, k); },
        puu(g, k) { const m = g.my; m.h.vy = -k.puu; g.sound('puu'); for (let i = 0; i < 3; i++) g.add('gasu', { x: m.h.x - 18, y: m.h.y + 26 + i * 6, size: 20 + i * 9, vx: -90 - i * 50, vy: 60 + i * 30, spin: 2, life: .5, alpha: .8 }); },
        tap(g, k) { if (!g.my.big) this.puu(g, k); },
        wall(g, k) { const m = g.my, c = g.rnd(80 + k.gap / 2, 560 - k.gap / 2), w = { x: 430, a: c - k.gap / 2, b: c + k.gap / 2 }; w.s = [g.add('ashi', { x: 430, y: w.a - 26, size: 112, keep: true, tag: 'leg' }), g.add('ashi', { x: 430, y: w.b + 26, size: 112, sy: -1, keep: true, tag: 'leg' })]; m.w = (m.w || []).filter(q => !q.gone); m.w.push(w); if (g.rnd() < .62) g.add('imo', { x: 430 + g.rnd(90, 140), y: g.rnd(120, 480), size: 44, vx: -this.v(g, k), wall: '' }); if (g.t > 18 && g.rnd() < .4) g.add('tori', { x: 470, y: g.rnd(90, 500), size: 46, vx: -this.v(g, k) * 1.7, flip: true }); },
        v(g, k) { return k.speed * (1 + Math.min(1.1, g.t * .012)) * (g.my.big ? 2.6 : 1); },
        update(g, k, dt) {
          const m = g.my, h = m.h, v = this.v(g, k); h.size = k.size; m.safe = Math.max(0, m.safe - dt); m.dist -= v * dt; if (m.dist < 0) { m.dist = 245; this.wall(g, k); }
          if (m.big) { m.big = Math.max(0, m.big - dt); h.vy = 0; h.ay = 0; h.y += (300 - h.y) * dt * 5; h.r = 1.4; if (g.rnd() < .5) g.add('gasu', { x: h.x - 40, y: h.y + g.rnd(-12, 12), size: g.rnd(30, 70), vx: -300, life: .6, spin: 3, alpha: .8 }); g.shake(4); if (!m.big) { m.safe = 2; h.r = 0; this.puu(g, k); } } else { h.ay = 900; h.r = g.clamp(h.vy * .0008, -.3, .5); }
          h.alpha = m.safe && !m.big && Math.sin(g.t * 30) > 0 ? .4 : 1; if (h.y < 70) { h.y = 70; h.vy = 0; } if (h.y > 575) { h.y = 575; h.vy = -k.puu * 1.2; this.ouch(g, 'おしりを うった'); }
          for (const w of m.w || []) { w.x -= v * dt; for (const s of w.s) s.x = w.x; if (!w.ok && w.x < h.x - 30) { w.ok = true; m.n++; g.score += 10 + (m.big ? 20 : 0); g.pop(h.x, h.y - 44, '+' + (m.big ? 30 : 10)); if (m.n % 10 === 0) { g.say(g.pick(['しゅっきん ちゅうです', 'かいしゃは まだ とおい', 'あしが おおい まちです'])); g.scene(['sky', 'evening', 'space', 'toire'][(m.n / 10 - 1) % 4]); } } if (w.x < -90) { w.gone = true; for (const s of w.s) s.remove(); } if (!m.big && Math.abs(w.x + 8 - h.x) < 34 + h.size * .2 && (h.y - h.size * .28 < w.a || h.y + h.size * .28 > w.b)) this.ouch(g, 'あしに ぶつかった'); }
          g.hits(h, 'imo', (a, i) => { i.remove(); m.imo++; g.score += 30; g.note(3 + m.imo); g.pop(i.x, i.y, 'いも ' + m.imo + 'こめ', '#ffe76b'); g.burst(i.x, i.y, '#cbaaf5', 8); if (m.imo >= 5) { m.imo = 0; m.big = 3.2; g.say('だいおなら'); g.sound('boom'); g.flash('#ffe76b'); } });
          g.hits(h, 'tori', (a, b) => { if (m.big) { b.spin = 14; b.vy = -400; return; } b.remove(); this.ouch(g, 'とりに つつかれた'); });
        },
        ouch(g, t) { const m = g.my; if (m.safe || m.big) return; m.safe = 1.8; g.life--; m.h.kao = 'gan'; g.after(1, () => { m.h.kao = ''; }); g.shake(12); g.sound('ng'); g.pop(m.h.x + 30, m.h.y - 40, t, '#ffb3cf', 20); },
        draw(g) { for (const w of g.my.w || []) { if (w.gone) continue; g.box(w.x - 20, -20, 32, Math.max(1, w.a - 62), '#ffffff'); g.box(w.x - 20, w.b + 82, 32, 700, '#ffffff'); for (let i = 0; i < 4; i++) g.sen(w.x + 12, 20 + i * 30, w.x + 22, 15 + i * 30, 2); } },
        over(g) { for (let i = 0; i < 5; i++) g.pic('imo', 262 + i * 21, 66, 22, 0, i < g.my.imo ? 1 : .2); }
      })) },
    { id: 'hamu', title: 'ハムさま すくすく', how: 'たべものを あげてね。なにに そだつかな？', scene: 'room', mood: 'kawaii', free: 1,
      pics: { hamu: { label: 'ハムさま', pic: { b: 'hamu', c: '#ffdcb8', me: 'kuri', kuchi: 'w' } }, ichigo: { label: 'いちご', pic: { e: '🍓' } }, pan: { label: 'しょくパン', pic: { e: '🍞' } }, hoshi: { label: 'ほし', pic: { e: '⭐' } }, hime: { label: 'いちごひめ', pic: { b: 'hamu', c: '#ffc9dc', me: 'uru', kuchi: 'niko', ue: 'kan', fuku: 'furi' } }, panya: { label: 'パンのこ', pic: { b: '🍞', me: 'niko', kuchi: 'w', te: 'age', ue: 'mimi' } }, sora: { label: 'ほしのこ', pic: { b: 'hoshi', c: '#ffe9a0', me: 'wink', kuchi: 'wai', te: 'age', ue: 'tenshi' } }, kurage: { label: 'なぞの こ', pic: { b: 'kurage', c: '#dccbf7', me: 'uru', kuchi: 'chu', ashi: 'tako', te: 'nashi', ue: 'hana' } } },
      knobs: { goal: { label: 'たべる かず', min: 3, max: 40, v: 14 }, grow: { label: 'ふとりやすさ', min: 2, max: 40, v: 8 }, size: { label: 'さいしょの おおきさ', min: 30, max: 220, v: 96 } },
      ideas: ['よるに なったら ねむる', 'あたらしい たべものを ふやして', 'きらいな たべものも あるように して'],
      code: src(() => ({
        start(g, k) { const m = g.my; m.n = { ichigo: 0, pan: 0, hoshi: 0 }; m.all = 0; m.nade = 0; m.idle = 0; m.h = g.add('hamu', { x: 180, y: 320, size: k.size, keep: true, z: 2 }); g.fuki(m.h, 'おなか すいた', 2.5); ['ichigo', 'pan', 'hoshi'].forEach((n, i) => g.btn('', 72 + i * 108, 528, 92, 84, () => this.feed(g, k, n), { pic: n })); },
        feed(g, k, n) {
          const m = g.my; if (m.busy || m.done) return; m.busy = true; m.idle = 0; const f = g.add(n, { x: 180, y: 470, size: 60, z: 5, keep: true });
          g.to(f, { x: m.h.x, y: m.h.y + m.h.size * .15, size: 14 }, .35, () => { f.remove(); m.busy = false; m.n[n]++; m.all++; m.h.sx = 1.35; m.h.sy = .7; g.to(m.h, { size: Math.min(300, m.h.size + k.grow) }, .3); g.sound('puu'); g.burst(m.h.x, m.h.y, n, 6); g.fuki(m.h, g.pick({ ichigo: ['あまーい', 'ほっぺ おちた', 'もう1こ'], pan: ['もちもち', 'バターも すき', 'かるく 3まい'], hoshi: ['ぱちぱち する', 'よるの あじ', 'ひかっちゃう'] }[n]), 1.3); if (m.all === Math.ceil(k.goal / 2)) g.say('まるく なってきた'); if (m.all >= k.goal) this.change(g); });
        },
        change(g) {
          const m = g.my, e = Object.entries(m.n).sort((a, b) => b[1] - a[1]); m.done = true; g.nobtn(); g.fuki(m.h, 'むずむず する…', 2);
          const to = m.nade > 14 ? ['kurage', 'なでられすぎて ふわふわに なった'] : e[0][1] === e[1][1] ? ['kurage', 'なぞの こに なった'] : { ichigo: ['hime', 'いちごひめに なった'], pan: ['panya', 'パンのこに なった'], hoshi: ['sora', 'ほしのこに なった'] }[e[0][0]];
          g.every(.12, () => { if (!m.out) { m.h.r = g.rnd(-.15, .15); g.burst(g.rnd(90, 270), g.rnd(200, 420), g.pick(['#ffc9dc', '#ffe9a0', '#c6e2fb']), 3); } });
          g.after(2, () => { m.out = true; m.h.r = 0; m.h.pic = to[0]; m.h.sx = .5; m.h.sy = 1.6; g.flash('#ffffff'); g.sound('pawa'); g.scene(to[0] === 'sora' ? 'night' : 'yume'); g.burst(180, 300, 'hoshi', 18); g.fuki(m.h, 'じゃーん', 2); g.after(2.4, () => g.end(to[1])); });
        },
        tap(g, k, x, y) { const m = g.my; if (m.done || Math.hypot(x - m.h.x, y - m.h.y) > m.h.size * .6) return; m.nade++; m.idle = 0; m.h.sy = .85; m.h.sx = 1.12; g.burst(x, y, '#ffb3cf', 4); g.note(m.nade % 8); if (m.nade % 4 === 1) g.fuki(m.h, g.pick(['えへへ', 'そこ すき', 'もっと なでて', 'くすぐったい']), 1.2); },
        update(g, k, dt) { const m = g.my, h = m.h; h.sx += (1 - h.sx) * dt * 8; h.sy += (1 - h.sy) * dt * 8; if (!m.done) { m.idle += dt; h.x = 180 + Math.sin(g.t * 1.3) * 14; if (m.idle > 5) { m.idle = 0; g.fuki(h, g.pick(['…おやつ まだ？', 'なでても いいよ', 'ねちゃうよ']), 2); } } }
      })) },
    { id: 'manin', title: 'まんいん でんしゃ', how: 'よこに うごかす。タップで まわす。おなじ 4にんで おります', scene: 'town',
      pics: { sushi: { label: 'おすし', pic: { b: '🍣', me: 'magao', kuchi: 'mu', ashi: 'nashi', te: 'nashi' } }, pan: { label: 'プリンさん', pic: { b: '🍮', me: 'jito', kuchi: 'he', ashi: 'nashi', te: 'nashi' } }, same: { label: 'あおい ひと', pic: { b: 'maru', c: '#92cdfa', me: 'nemu', kuchi: 'hige', ashi: 'nashi', te: 'nashi', ue: 'shichisan' } }, nasu: { label: 'みどりの ひと', pic: { b: 'shikaku', c: '#a5e08e', me: 'gan', kuchi: 'mu', ashi: 'nashi', te: 'nashi', ue: 'happa' } }, piman: { label: 'しろい ひと', pic: { b: 'sankaku', c: '#ffffff', me: 'yoko', kuchi: 'kuchibiru', ashi: 'nashi', te: 'nashi' } }, sumo: { label: 'おおきい おきゃく', pic: { b: 'maru', c: '#ffb3cf', me: 'oko', kuchi: 'he', ashi: 'nashi', te: 'koshi', ue: 'odango' } } },
      knobs: { speed: { label: 'おちる はやさ', min: .4, max: 12, v: 1.3 }, shu: { label: 'しゅるいの おおさ', min: 2, max: 5, v: 4 }, kazu: { label: 'なんにんで おりる', min: 2, max: 7, v: 4 } },
      ideas: ['ときどき ばくだんも のってくる', 'ふたりで きょうそうしたい', 'しゃしょうさんが じゃまする'],
      code: src(() => ({
        K: ['sushi', 'pan', 'same', 'nasu', 'piman'], D: [[0, -1], [1, 0], [0, 1], [-1, 0]],
        X: x => 65 + x * 46, Y: y => 115 + y * 46,
        start(g, k) { const m = g.my; m.b = Array.from({ length: 6 }, () => Array(10).fill(null)); m.out = m.rank = m.n = m.acc = 0; m.next = this.pair(g, k); this.spawn(g, k); },
        pair(g, k) { return [0, 1].map(() => this.K[g.int(0, Math.round(k.shu) - 1)]); },
        spawn(g, k) {
          const m = g.my; if (m.b[2][0]) { g.end(g.pick(['ドアが しまりません', 'つぎの でんしゃを おまちください', 'ぎゅうぎゅうです'])); return; } m.n++; if (m.rank && m.n % 7 === 0) this.big(g);
          m.p = { x: 2, y: 0, d: 0, s: m.next.map(n => g.add(n, { x: this.X(2), y: 80, size: 54, keep: true, z: 2 })) }; m.next = this.pair(g, k); m.t = 0; m.fast = false; this.show(g);
        },
        big(g) { const m = g.my, x = g.pick([0, 1, 3, 4, 5].filter(x => !m.b[x][2])); if (x === undefined) return; const y = m.b[x].findLastIndex(s => !s), s = m.b[x][y] = g.add('sumo', { x: this.X(x), y: 60, size: 58, keep: true }); g.to(s, { y: this.Y(y) }, .35, () => { g.shake(8); g.sound('don'); g.fuki(s, 'よっこいしょ', 1); }); },
        cells: (p, x, y, d, D) => [[x, y], [x + D[d][0], y + D[d][1]]],
        go(g, dx, dy, dd) { const m = g.my, p = m.p, d = (p.d + dd) % 4; for (const q of dd ? [0, -1, 1] : [0]) { const x = p.x + dx + q, y = p.y + dy; if (this.cells(p, x, y, d, this.D).every(([a, b]) => a >= 0 && a < 6 && b < 10 && !(b >= 0 && m.b[a][b]))) { p.x = x; p.y = y; p.d = d; this.show(g); return true; } } return false; },
        show(g) { const p = g.my.p; this.cells(p, p.x, p.y, p.d, this.D).forEach(([a, b], i) => g.to(p.s[i], { x: this.X(a), y: this.Y(b) }, .07)); },
        land(g, k) {
          const m = g.my, p = m.p; m.p = null; g.sound('pon'); let full = false;
          this.cells(p, p.x, p.y, p.d, this.D).map(([a, b], i) => [a, b, p.s[i]]).sort((a, b) => b[1] - a[1]).forEach(([a, , s]) => { const y = m.b[a].findLastIndex(q => !q); if (y < 0) { full = true; return; } m.b[a][y] = s; s.sy = .7; g.to(s, { x: this.X(a), y: this.Y(y), sy: 1 }, .16); });
          if (full) { g.end('のりきれません'); return; } g.after(.2, () => this.check(g, k, 1));
        },
        group(m, x, y, n, o) { const s = m.b[x]?.[y]; if (!s || s.pic !== n || o.includes(s)) return o; o.push(s); for (const [a, b] of this.D) this.group(m, x + a, y + b, n, o); return o; },
        check(g, k, ren) {
          const m = g.my, out = new Set(); m.b.forEach((c, x) => c.forEach((s, y) => { if (s && s.pic !== 'sumo' && !out.has(s)) { const o = this.group(m, x, y, s.pic, []); if (o.length >= k.kazu) { o.forEach(q => out.add(q)); g.fuki(o[0], ren > 1 ? 'わたしも おります' : g.pick(['おります', 'すみません、おります', 'とおります']), .9); } } }));
          if (!out.size) { this.spawn(g, k); return; }
          const n = out.size, p = n * 10 * ren * ren; m.b.forEach((c, x) => c.forEach((s, y) => { if (s?.pic === 'sumo' && this.D.some(([a, b]) => out.has(m.b[x + a]?.[y + b]))) { out.add(s); g.fuki(s, 'では わたしも', .9); } }));
          g.score += p; m.out += n; g.sound(ren > 1 ? 'pawa' : 'coin'); g.shake(3 * ren); g.pop(180, 300, (ren > 1 ? ren + ' れんぞく ' : '') + '+' + p, '#ffe76b', 24 + ren * 6);
          m.b = m.b.map(c => c.map(s => out.has(s) ? null : s)); let i = 0; for (const s of out) { const q = s.x < 180 ? -1 : 1; g.note(Math.min(14, i++ + ren * 2)); g.burst(s.x, s.y, '#ffffff', 4); s.keep = false; s.z = 4; s.vx = q * g.rnd(160, 300); s.vy = -g.rnd(120, 260); s.ay = 700; s.spin = q * 4; }
          g.after(.3, () => { m.b = m.b.map((c, x) => { const l = c.filter(Boolean), r = [...Array(10 - l.length).fill(null), ...l]; r.forEach((s, y) => s && g.to(s, { y: this.Y(y) }, .18)); return r; }); if (m.out >= (m.rank + 1) * 18) { const e = [['うみの なか', 'under'], ['うちゅう まえ', 'space'], ['かざん ぐち', 'volcano'], ['おふろば', 'toire'], ['ゆめの なか', 'yume']][m.rank++ % 5]; g.say('つぎは「' + e[0] + '」えき'); g.scene(e[1]); g.sound('win'); } g.after(.24, () => this.check(g, k, ren + 1)); });
        },
        move(g, k, x, y, dx) { const m = g.my; if (!m.p) return; m.acc += dx; for (let i = 0; i < 5; i++) if (Math.abs(m.acc) > 32) { const q = Math.sign(m.acc); m.acc -= q * 32; if (this.go(g, q, 0, 0)) g.sound('tick'); } },
        up(g, k, x, y, dx, dy, sec) { const m = g.my; m.acc = 0; if (!m.p) return; if (Math.hypot(dx, dy) < 12) { if (this.go(g, 0, 0, 1)) g.sound('cha'); } else if (dy > 60 && dy > Math.abs(dx) * 1.5 && sec < .5) m.fast = true; },
        update(g, k, dt) { const m = g.my; if (!m.p) return; m.t += dt * (m.fast ? 30 : k.speed * (1 + m.rank * .22)); if (m.t > 1) { m.t = 0; if (!this.go(g, 0, 1, 0)) this.land(g, k); } },
        draw(g) { g.maru(96, 566, 15, '#8b93a5'); g.maru(264, 566, 15, '#8b93a5'); g.box(37, 86, 286, 472, '#ffffff'); g.sen(180, 92, 180, 552, 1.500, '#dfe6ee'); },
        over(g) { const n = g.my.next; g.box(324, 92, 35, 76, '#ffe76b', 2); if (n) { g.pic(n[1], 341, 112, 32); g.pic(n[0], 341, 146, 32); } }
      })) },
    { id: 'poteto', title: 'ぽてっと がったい', how: 'ゆびで ねらって、はなすと おちる。おなじ こは くっつくよ', scene: 'sweets', mood: 'kawaii',
      pics: { a1: { label: 'ひよこ', pic: { b: 'hiyoko', c: '#ffe9a0', me: 'kuri', ashi: 'nashi', te: 'nashi' } }, a2: { label: 'ハム', pic: { b: 'hamu', c: '#ffdcb8', me: 'kuri', kuchi: 'w', ashi: 'nashi', te: 'nashi' } }, a3: { label: 'もち', pic: { b: 'maru', c: '#ffc9dc', me: 'niko', kuchi: 'w', ashi: 'nashi', te: 'nashi' } }, a4: { label: 'ペンギン', pic: { b: 'pen', c: '#a9c9ee', me: 'kuri', ashi: 'nashi', te: 'nashi' } }, a5: { label: 'くま', pic: { b: 'kuma', c: '#e0bd9a', me: 'wink', kuchi: 'w', ashi: 'nashi', te: 'nashi' } }, a6: { label: 'いぬ', pic: { b: 'inu', c: '#dccbf7', me: 'uru', kuchi: 'niko', ashi: 'nashi', te: 'nashi' } }, a7: { label: 'ひつじ', pic: { b: 'hitsuji', c: '#ffffff', me: 'nemu', kuchi: 'w', ashi: 'nashi', te: 'nashi' } }, a8: { label: 'おつきさま', pic: { b: 'maru', c: '#ffe76b', me: 'uru', kuchi: 'niko', ashi: 'nashi', te: 'nashi', ue: 'kan' } } },
      knobs: { size: { label: 'からだの おおきさ', min: .5, max: 1.8, v: 1 }, omosa: { label: 'おもさ', min: 150, max: 4000, v: 1100 }, hane: { label: 'はねやすさ', min: 0, max: .95, v: .12 } },
      ideas: ['ときどき おじゃまな いわが おちる', 'がったいしたら うたって', 'はこを もっと せまく して'],
      code: src(() => ({
        Z: [52, 70, 90, 112, 137, 164, 196, 236],
        start(g, k) { const m = g.my; m.all = []; m.x = 180; m.dan = 0; m.ren = 0; m.top = 0; m.next = 0; this.hold(g, k); },
        make(g, k, lv, x, y, o) { const s = g.add('a' + (lv + 1), { x, y, size: this.Z[lv] * k.size, keep: true, ...o }); s.lv = lv; s.age = 0; return s; },
        hold(g, k) { const m = g.my; m.h = this.make(g, k, m.next, m.x, 108, { z: 3 }); m.next = g.int(0, Math.min(3, 1 + Math.floor(m.top / 2))); },
        tap(g, k, x) { g.my.x = x; }, move(g, k, x) { g.my.x = x; },
        up(g, k) { const m = g.my, h = m.h; if (!h) return; h.ay = k.omosa; h.vy = 60; h.z = 1; m.all.push(h); m.h = null; m.ren = 0; g.sound('jump'); g.after(.55, () => this.hold(g, k)); },
        join(g, k, a, b) {
          const m = g.my, lv = a.lv + 1, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; a.remove(); b.remove(); m.ren++; const p = 5 * 2 ** lv * m.ren; g.score += p; g.note(Math.min(14, lv + m.ren)); g.burst(x, y, g.pick(['#ffc9dc', '#ffe9a0', '#c6e2fb', '#cdeec2']), 8 + lv * 2); g.pop(x, y - 20, (m.ren > 1 ? m.ren + ' れんぞく ' : '') + '+' + p, '#ffd3e3', 18 + Math.min(16, lv * 2 + m.ren * 2));
          const s = this.make(g, k, lv, x, y, { ay: k.omosa, vy: -90 }), z = s.size; s.size = z * .6; g.to(s, { size: z }, .18); m.all.push(s); if (lv > 3) g.shake(lv);
          if (lv > m.top) { m.top = lv; g.fuki(s, ['', 'ふえた', 'もちっ', 'ぺたぺた', 'くまです', 'わんっ', 'めぇ…ねむい', 'まぶしい？'][lv], 1.4); g.sound(lv > 3 ? 'pawa' : 'coin'); }
          if (lv === 7) { g.say('おつきさまに なった！'); g.flash('#fff2b0'); g.sound('win'); g.scene('night'); g.after(1.3, () => { if (s.gone) return; m.all = m.all.filter(q => q !== s); s.ay = 0; s.vx = 0; s.vy = -170; s.z = 5; s.keep = false; g.score += 1000; g.fuki(s, 'そらへ かえるね', 2); g.pop(180, 250, '+1000', '#ffe9a0', 44); for (const q of m.all.filter(q => q.lv < 2)) { g.burst(q.x, q.y, 'rainbow', 5); q.remove(); } m.top = 4; }); }
        },
        update(g, k, dt) {
          const m = g.my, R = s => s.size * .37; if (m.h) { const r = R(m.h); m.h.x += (g.clamp(m.x, 22 + r, 338 - r) - m.h.x) * .4; }
          const L = m.all = m.all.filter(s => !s.gone); let high = false;
          for (let t = 0; t < 7; t++) { for (let i = 0; i < L.length; i++) { const a = L[i], r = R(a); if (a.gone) continue; if (a.x < 22 + r) { a.x = 22 + r; a.vx = Math.abs(a.vx) * k.hane; } if (a.x > 338 - r) { a.x = 338 - r; a.vx = -Math.abs(a.vx) * k.hane; } if (a.y > 568 - r) { a.y = 568 - r; if (a.vy > 0) a.vy *= -k.hane; a.vx *= .97; }
            for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (b.gone || a.gone) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, q = r + R(b) - d; if (q <= 0) continue; if (a.lv === b.lv && a.lv < 7) { this.join(g, k, a, b); continue; } const nx = dx / d, ny = dy / d, A = a.size ** 2, B = b.size ** 2, u = B / (A + B), v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * q * u * .8; a.y -= ny * q * u * .8; b.x += nx * q * (1 - u) * .8; b.y += ny * q * (1 - u) * .8; if (v < 0) { const w = -(1 + k.hane) * v; a.vx -= nx * w * u; a.vy -= ny * w * u; b.vx += nx * w * (1 - u); b.vy += ny * w * (1 - u); } } } }
          for (const s of L) { s.age += dt; s.vx *= .985; s.vy = g.clamp(s.vy, -900, 900); s.r += s.vx * dt / Math.max(12, R(s)); s.r *= .985; if (s.age > 1.2 && s.y - R(s) < 158) high = true; }
          m.dan = high ? m.dan + dt : 0; if (m.dan > 2) g.end(g.pick(['ぎゅうぎゅうで はいらない', 'みんな なかよく まんいん', 'おふとんが たりないよ']));
        },
        draw(g) { const m = g.my; g.box(16, 158, 328, 414, '#fffdf8'); g.sen(20, 158, 340, 158, 3, m.dan ? '#ff9fb8' : '#e8d5dc'); if (m.h) g.sen(m.h.x, 130, m.h.x, 560, 1.500, '#f3dfe6'); },
        over(g) { const m = g.my; g.text('つぎ', 312, 76, 14); g.pic('a' + (m.next + 1), 338, 78, 34); if (m.dan > .3) g.text('あふれちゃう！', 180, 182, 22, '#ffd3e3'); }
      })) },
    { id: 'hayaben', title: 'じゅぎょう中の おにぎり', how: 'おしている間だけ たべる。むいたら すぐ はなせ！', scene: 'school',
      pics: { boku: { label: 'たべる ひと', pic: { b: 'maru', c: '#ffffff', me: 'magao', kuchi: 'mu', ashi: 'hito', te: 'dara', ue: 'ippon' } }, sensei: { label: 'せんせい', pic: { b: 'naga', c: '#ffffff', me: 'gan', kuchi: 'hige', ashi: 'suit', te: 'koshi', ue: 'shichisan' } }, ushiro: { label: 'うしろむきの せんせい', pic: { b: 'naga', c: '#ffffff', me: 'nashi', kuchi: 'nashi', ashi: 'suit', te: 'age', ue: 'shichisan' } }, onigiri: { label: 'おにぎり', pic: { e: '🍙' } }, ramen: { label: 'ラーメン', pic: { e: '🍜' } }, cake: { label: 'ケーキ まるごと', pic: { e: '🎂' } } },
      knobs: { eat: { label: 'たべる はやさ', min: .5, max: 8, v: 2 }, kan: { label: 'せんせいの カン', min: .3, max: 4, v: 1 }, fake: { label: 'ひっかけの おおさ', min: 0, max: 10, v: 3 } },
      ideas: ['となりの せきの こが つげぐちする', 'こうちょうも くる', 'たべものを もっと でっかく'],
      code: src(() => ({
        start(g, k) { const m = g.my; g.life = 3; m.food = 0; m.bite = 0; m.run = 0; m.safe = 0; m.look = 0; m.s = g.add('ushiro', { x: 250, y: 255, size: 150, keep: true }); m.b = g.add('boku', { x: 130, y: 470, size: 130, keep: true, z: 2 }); m.f = g.add('onigiri', { x: 205, y: 500, size: 62, keep: true, z: 3 }); g.fuki(m.s, 'ここ テストに でます', 2); this.plan(g, k); },
        plan(g, k) { g.after(g.rnd(1.3, 3.6) / Math.sqrt(k.kan) / (1 + Math.min(.8, g.t * .012)), () => this.warn(g, k)); },
        warn(g, k) { const m = g.my; g.fuki(m.s, 'ん？', .55); g.sound('tick'); g.after(Math.max(.28, .6 - g.t * .004), () => { if (g.rnd(0, 10) < k.fake) { g.fuki(m.s, g.pick(['…きのせいか', 'チョークが ない', 'くしゃみ でそう']), 1.1); this.plan(g, k); return; } m.s.pic = 'sensei'; m.look = 1; m.grace = .12; m.s.sx = 1.2; g.sound('don'); g.after(g.rnd(.8, 1.9), () => { m.look = 0; m.s.pic = 'ushiro'; g.fuki(m.s, g.pick(['では つづき', 'ここも でます', 'しずかですね']), 1.2); this.plan(g, k); }); }); },
        update(g, k, dt) {
          const m = g.my, F = ['onigiri', 'ramen', 'cake'][m.food % 3]; m.safe = Math.max(0, m.safe - dt); m.grace = Math.max(0, (m.grace || 0) - dt); m.s.sx += (1 - m.s.sx) * dt * 9; m.f.pic = F; m.b.alpha = m.safe && Math.sin(g.t * 30) > 0 ? .4 : 1;
          if (g.touch && !m.safe) {
            if (m.look && !m.grace) { g.life--; m.safe = 1.8; m.run = 0; g.shake(14); g.flash('#ff9f95'); g.sound('ng'); g.fuki(m.s, g.pick(['なにを たべて いますか', 'せんせいにも ください', 'それは きょうかしょですか']), 1.7); return; }
            if (!m.look) { m.run += dt; m.bite += dt * k.eat * (1 + m.run * .25); m.b.kao = 'niko'; m.b.sy = 1 + Math.sin(g.t * 30) * .05; m.f.x = 172; m.f.y = 478; if (g.t - (m.at || 0) > .25) { m.at = g.t; const p = Math.round(5 * (1 + m.run)); g.score += p; g.note(Math.min(14, Math.floor(m.run * 4))); g.burst(165, 478, '#ffffff', 3); if (m.run > 1.5) g.pop(200, 430, '+' + p, '#ffe76b', 20); } }
          } else { m.run = 0; m.b.kao = m.look ? 'yoko' : ''; m.f.x = 205; m.f.y = 505; }
          m.f.size = (62 + (m.food % 3) * 22) * (1 - Math.min(.6, m.bite / (6 + m.food * 3) * .6));
          if (m.bite > 6 + m.food * 3) { m.bite = 0; m.food++; g.score += 50; g.sound('puu'); g.say(['おにぎり かんしょく', 'スープまで のんだ', 'ケーキ まるごと いった'][(m.food - 1) % 3]); g.burst(180, 480, 'rainbow', 16); }
        },
        draw(g) { g.box(40, 528, 280, 90, '#f3dfc2'); if (g.my.look) g.text('みている', 250, 352, 18, '#ffb3cf'); }
      })) },
    { id: 'nekodama', title: 'ねこだま ころころ', how: '線を かいて、ねこを おうちへ ころがそう', scene: 'yume', mood: 'kawaii',
      pics: { neko: { label: 'まるい ねこ', pic: { b: 'neko', c: '#ffffff', me: 'kuri', kuchi: 'w', ashi: 'nashi', te: 'nashi' } }, ie: { label: 'おうち', pic: { s: 'house', c: '#ffb3cf' } }, hoshi: { label: 'ほし', pic: { e: '⭐' } }, kumo: { label: 'ねぼけ ひつじ', pic: { b: 'hitsuji', c: '#ffffff', me: 'nemu', kuchi: 'w' } } },
      knobs: { ink: { label: 'インクの りょう', min: 120, max: 2000, v: 520 }, omosa: { label: 'ねこの おもさ', min: 150, max: 1600, v: 480 }, hane: { label: 'はねやすさ', min: 0, max: 1.4, v: .35 }, size: { label: 'ねこの おおきさ', min: 24, max: 130, v: 52 } },
      ideas: ['ねこを 3びき いっぺんに', 'かぜが ふく', 'とちゅうに おやつを おいて'],
      code: src(() => ({
        start(g, k) { const m = g.my; g.life = 3; m.lv = 0; this.stage(g, k); },
        stage(g, k) {
          const m = g.my; g.clear(); m.lv++; const left = g.rnd() < .5; m.sx = left ? 60 : 300; m.gx = left ? g.rnd(230, 310) : g.rnd(50, 130); m.gy = g.rnd(440, 535); m.ie = g.add('ie', { x: m.gx, y: m.gy, size: 92, keep: true }); m.kumo = [];
          for (let i = 0; i < 3; i++) g.add('hoshi', { x: m.sx + (m.gx - m.sx) * (i + 1) / 4 + g.rnd(-40, 40), y: 190 + i * 75 + g.rnd(-25, 25), size: 34, keep: true });
          for (let i = 0; i < Math.min(4, m.lv - 1); i++) m.kumo.push(g.add('kumo', { x: g.rnd(60, 300), y: g.rnd(230, 400), size: 62, keep: true, vx: m.lv > 3 ? g.rnd(-50, 50) : 0, wall: 'bounce' })); g.say(m.lv + 'ばんめの おうち'); this.ready(g, k);
        },
        ready(g, k) { const m = g.my; m.n?.remove(); m.segs = []; m.ink = k.ink; m.go = false; m.n = g.add('neko', { x: m.sx, y: 110, size: k.size, keep: true, z: 3 }); g.fuki(m.n, '線を かいて', 2.5); },
        move(g, k, x, y, dx, dy) { const m = g.my, l = Math.hypot(dx, dy); m.acc = m.acc || { x: x - dx, y: y - dy }; const q = m.acc, d = Math.hypot(x - q.x, y - q.y); if (d < 9 || m.ink <= 0 || m.win) return; m.segs.push([q.x, q.y, x, y]); m.ink -= d; m.acc = { x, y }; if (m.segs.length % 3 === 0) g.sound('tick'); if (m.segs.length > 150) m.segs.shift(); },
        up(g, k) { const m = g.my; m.acc = null; if (!m.go && m.segs.length && !m.win) { m.go = true; m.n.ay = k.omosa; g.fuki(m.n, 'いくよ', .8); g.sound('jump'); } },
        update(g, k) {
          const m = g.my, n = m.n; if (m.win) return; n.size = k.size; n.r += n.vx * .0004 * 16; for (const s of m.segs) if (g.kabe(n, ...s, k.hane) && Math.abs(n.vy) > 120) g.sound('cha');
          n.vx = g.clamp(n.vx, -520, 520); n.vy = g.clamp(n.vy, -700, 700); if (n.x < 20 || n.x > 340) { n.vx *= -.8; n.x = g.clamp(n.x, 20, 340); }
          for (const q of m.kumo) if (g.hit(n, q)) { const a = g.aim(q, n, 260); n.vx = a.vx; n.vy = a.vy - 80; q.sy = .7; g.fuki(q, 'むにゃ', .8); g.sound('pon'); } else q.sy += (1 - q.sy) * .1;
          g.hits(n, 'hoshi', (a, s) => { s.remove(); g.score += 30; g.burst(s.x, s.y, '#ffe9a0', 8); g.sound('coin'); g.pop(s.x, s.y, '+30'); });
          if (g.hit(n, m.ie, 4)) { m.win = true; const b = Math.round(Math.max(0, m.ink) / 10); g.score += 100 + b; n.ay = 0; n.vx = n.vy = 0; g.to(n, { x: m.gx, y: m.gy, size: 16, r: 0 }, .4); g.pop(m.gx, m.gy - 60, 'ただいま +' + (100 + b)); g.burst(m.gx, m.gy - 20, 'hoshi', 12); g.sound('win'); g.after(1.4, () => { m.win = false; this.stage(g, k); }); return; }
          if (n.y > 620) { g.life--; g.sound('ng'); if (g.life > 0) { g.pop(180, 400, g.pick(['おっこちちゃった', 'もう1かい', 'ふとんの うえに おちた'])); this.ready(g, k); } }
        },
        draw(g, k) { const m = g.my; for (const s of m.segs || []) g.sen(...s, 7, '#ff9fb8'); g.box(90, 54, 180, 12, '#ffffff', 2); if (m.ink > 4) g.box(92, 56, 176 * m.ink / k.ink, 8, '#ffb3cf', 1); }
      })) },
    { id: 'pafe', title: 'くまの パフェやさん', how: 'ふきだしと おなじ じゅんばんに のせてね', scene: 'cafe', mood: 'kawaii',
      pics: { kuma: { label: 'おきゃくの くま', pic: { b: 'kuma', c: '#e8c3a0', me: 'kuri', kuchi: 'w', fuku: 'furi' } }, pen: { label: 'おきゃくの ペンギン', pic: { b: 'pen', c: '#a9c9ee', me: 'kuri', ue: 'beret' } }, usagi: { label: 'おきゃくの うさぎ', pic: { b: 'usagi', c: '#ffffff', me: 'uru', kuchi: 'niko', fuku: 'sera' } }, ichigo: { label: 'いちご', pic: { e: '🍓' } }, aisu: { label: 'アイス', pic: { e: '🍦' } }, donatsu: { label: 'ドーナツ', pic: { e: '🍩' } }, banana: { label: 'バナナ', pic: { e: '🍌' } }, purin: { label: 'プリン', pic: { e: '🍮' } } },
      knobs: { time: { label: 'えいぎょう じかん', min: 15, max: 150, v: 50 }, naga: { label: 'ちゅうもんの ながさ', min: 1, max: 10, v: 2 } },
      ideas: ['のこさず たべたか わかるように', 'わがままな おきゃくさんも だして', 'おみせを もっと おおきく'],
      code: src(() => ({
        start(g, k) { const m = g.my; g.time = k.time; m.n = 0; m.ren = 0; m.t = []; m.F = ['ichigo', 'aisu', 'donatsu', 'banana', 'purin']; m.F.forEach((f, i) => g.btn('', 40 + i * 70, 548, 64, 72, () => this.put(g, k, f), { pic: f })); this.next(g, k); },
        next(g, k) { const m = g.my; m.n++; m.t = []; m.o = Array.from({ length: Math.min(6, Math.floor(k.naga + m.n / 4)) }, () => g.pick(m.F)); m.c = g.add(['kuma', 'pen', 'usagi'][g.int(0, 2)], { x: 420, y: 300, size: 126, keep: true }); g.to(m.c, { x: 262 }, .35, () => { m.ok = true; m.from = g.t; g.fuki(m.c, m.o); g.sound('pon'); }); },
        put(g, k, f) {
          const m = g.my; if (!m.ok) return; const i = m.t.length; if (m.o[i] !== f) { m.ren = 0; g.time = Math.max(.1, g.time - 2); g.sound('ng'); g.shake(6); m.c.kao = 'namida'; g.after(.6, () => { if (m.c) m.c.kao = ''; }); g.pop(110, 330, 'ちがうよ〜', '#ffb3cf'); for (const t of m.t) { t.vy = -150; t.ay = 900; t.vx = g.rnd(-120, 120); t.spin = 6; t.keep = false; } m.t = []; return; }
          const s = g.add(f, { x: 40 + m.F.indexOf(f) * 70, y: 540, size: 52, keep: true, z: i + 2 }); m.t.push(s); g.to(s, { x: 110, y: 440 - i * 31 }, .16, () => { s.sy = .7; g.to(s, { sy: 1 }, .2); }); g.note(i + 2); if (m.t.length === m.o.length) this.done(g, k);
        },
        done(g, k) {
          const m = g.my, c = m.c, T = m.t, sec = g.t - m.from; m.ok = false; m.ren++; const fast = sec < m.o.length * .8, p = (m.o.length * 20 + (fast ? 30 : 0)) * Math.min(5, m.ren); g.score += p; g.fuki(c, g.pick(fast ? ['はやーい', 'まほうみたい'] : ['おいしそう', 'わーい', 'きょうは いい日']), .9); c.kao = 'niko'; g.sound('coin'); g.pop(110, 250, '+' + p); g.burst(110, 360, 'rainbow', 14);
          if (m.ren % 5 === 0) { g.time += 6; g.say('だいにんき！ +6びょう'); g.sound('pawa'); g.scene(['yume', 'sweets', 'cafe'][(m.ren / 5 - 1) % 3]); } g.after(.35, () => { for (const t of T) g.to(t, { x: c.x, y: c.y + 20, size: 10 }, .25, () => t.remove()); }); g.after(.75, () => { g.to(c, { x: -100 }, .4, () => c.remove()); this.next(g, k); });
        },
        draw(g) { g.box(-9, 490, 378, 130, '#fbe6d6'); g.box(76, 462, 68, 30, '#ffffff'); g.sen(110, 492, 110, 500, 4); if (g.my.ren > 1) g.text(g.my.ren + ' れんぞく', 110, 180, 20, '#ffd3e3'); },
        timeUp(g) { g.end('へいてん。おきゃく ' + (g.my.n - 1) + 'にん'); }
      })) },
    { id: 'hitori', title: 'ひとりだけ ようすが へん', how: 'ちがう ひとを すぐに タップ！', scene: 'town',
      pics: { pan: { label: 'ふつうの パン', pic: { b: 'pan', c: '#ffc37d', me: 'magao', kuchi: 'mu', ashi: 'hito', te: 'dara' } }, pan2: { label: 'へんな パン', pic: { b: 'pan', c: '#ffc37d', me: 'magao', kuchi: 'mu', ashi: 'hito', te: 'dara', ue: 'shichisan' } }, sushi: { label: 'ふつうの おすし', pic: { b: '🍣', me: 'ten', kuchi: 'mu', ashi: 'hoso', te: 'nashi' } }, sushi2: { label: 'へんな おすし', pic: { b: '🍣', me: 'ten', kuchi: 'mu', ashi: 'heel', te: 'nashi' } }, neko: { label: 'ふつうの ねこ', pic: { b: 'neko', c: '#ffffff', me: 'nemu', kuchi: 'w', ashi: 'hito', te: 'dara' } }, neko2: { label: 'へんな ねこ', pic: { b: 'neko', c: '#ffffff', me: 'nemu', kuchi: 'kuchibiru', ashi: 'hito', te: 'dara' } }, nasu: { label: 'ふつうの なす', pic: { b: 'nasu', c: '#cbaaf5', me: 'jito', kuchi: 'he', ashi: 'suit', te: 'koshi' } }, nasu2: { label: 'へんな なす', pic: { b: 'nasu', c: '#cbaaf5', me: 'jito', kuchi: 'he', ashi: 'suit', te: 'age' } } },
      knobs: { time: { label: 'じかん', min: 8, max: 120, v: 25 }, hito: { label: 'ひとの おおさ', min: 1, max: 5, v: 2 }, ugoku: { label: 'うごきまわる', min: 0, max: 10, v: 2 } },
      ideas: ['ぜんいん おどりだす', 'まっくらにして ライトで さがす', 'ふたり へんな ひとを いれて'],
      code: src(() => ({
        start(g, k) { const m = g.my; g.time = k.time; m.lv = 0; m.ren = 0; this.next(g, k); },
        next(g, k) {
          const m = g.my, w = g.pick(['pan', 'sushi', 'neko', 'nasu'].filter(q => q !== m.w)); g.clear(); m.lv++; m.w = w; m.from = g.t; m.ok = true; const n = Math.min(6, k.hito + Math.floor((m.lv + 1) / 3)), row = Math.min(7, n + 1), s = Math.min(330 / n, 470 / row), at = g.int(0, n * row - 1); m.all = [];
          for (let i = 0; i < n * row; i++) { const x = 180 + (i % n - (n - 1) / 2) * s, y = 335 + (Math.floor(i / n) - (row - 1) / 2) * s, q = g.add(i === at ? w + '2' : w, { x, y: y - 500, size: s * .86, keep: true }); q.hen = i === at; q.hx = x; q.hy = y; g.to(q, { y }, .25 + g.rnd(0, .2)); m.all.push(q); } if (m.lv === 6) g.say('うごきだした'); if (m.lv % 7 === 0) g.scene(g.pick(['toire', 'space', 'room', 'sea', 'stage']));
        },
        tap(g, k, x, y) {
          const m = g.my; if (!m.ok || g.t - m.from < .3) return; const q = [...m.all].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (Math.hypot(q.x - x, q.y - y) > q.size * .75) return;
          if (!q.hen) { m.ren = 0; g.time = Math.max(.1, g.time - 2.5); g.sound('ng'); g.shake(8); q.kao = 'oko'; g.fuki(q, g.pick(['ふつうです', 'しつれいな', 'ちがいます', 'わたしは まともです']), .9); return; }
          m.ok = false; m.ren++; const p = 10 * Math.max(1, Math.round(8 - (g.t - m.from) * 2)) + m.ren * 5; g.score += p; g.time += 1.4; g.sound('coin'); g.pop(q.x, q.y - 40, '+' + p); g.fuki(q, g.pick(['ばれました', 'なぜ わかった', 'うまれつきです', 'おしゃれです', '…。']), 1); for (const a of m.all) if (a !== q) { a.vy = g.rnd(-200, -60); a.ay = 1400; a.spin = g.rnd(-8, 8); a.kao = 'gan'; } g.to(q, { x: 180, y: 320, size: 190 }, .3); q.z = 5; g.after(.85, () => this.next(g, k));
        },
        update(g, k) { const m = g.my; if (m.ok && (m.lv > 5 || k.ugoku > 5)) m.all.forEach((q, i) => { if (g.t - m.from > .6) { q.x = q.hx + Math.sin(g.t * 2 + i) * k.ugoku * 3; q.y = q.hy + Math.cos(g.t * 1.7 + i * 2) * k.ugoku * 3; } }); },
        timeUp(g) { g.end('へんな ひとを ' + (g.my.lv - 1) + 'にん みつけた'); }
      })) },
    { id: 'tenkosei', title: 'てんこうせいは ちくわ', how: 'えらぶと、へんな ほうへ すすみます', scene: 'school', free: 1,
      pics: { chikuwa: { label: 'てんこうせい', pic: { b: 'naga', c: '#ffffff', me: 'magao', kuchi: 'mu', ashi: 'hito', te: 'dara', gara: 'shima' } }, isu: { label: 'いす', pic: { b: '🪑', me: 'namida', kuchi: 'he', ashi: 'ke', te: 'nashi' } }, maguro: { label: 'せんせい', pic: { b: '🐟', me: 'gan', kuchi: 'mu', ashi: 'suit', te: 'dara' } }, te: { label: 'ぬけた て', pic: { b: 'te', c: '#ffffff', me: 'ten', kuchi: 'mu', ashi: 'hoso', te: 'nashi' } }, tsuki: { label: '月', pic: { b: '🌙', me: 'nemu', kuchi: 'mu', ashi: 'nashi', te: 'nashi' } } },
      knobs: { size: { label: 'でてくる おおきさ', min: 60, max: 330, v: 190 }, yure: { label: 'ゆれかた', min: 0, max: 60, v: 6 } },
      ideas: ['ともだちも てんこうしてくる', 'つづきの おはなしも つくって', 'ぜったい えらべない こたえを いれて'],
      code: src(() => ({
        N: {
          a: ['chikuwa', 'school', 'てんこうせいが きました。なまえは ちくわ です。', ['あくしゅを する', 'b'], ['においを かぐ', 'c'], ['せきを ゆずる', 'd']],
          b: ['te', 'school', 'てが ぬけました。「よく あります」と いわれました。', ['かえす', 'b1'], ['もらって おく', 'b2']],
          c: ['chikuwa', 'sea', 'うみの においが します。きょうしつに なみが きました。', ['およぐ', 'c1'], ['せんせいを よぶ', 'c2']],
          d: ['isu', 'school', 'すわりました。いすが「おもい」と いいました。', ['いすに あやまる', 'd1'], ['いすと こうたいする', 'd2']],
          b1: ['tsuki', 'space', 'おれいに、月を くれました。おきばしょに こまっています。', '月の もちぬし'], b2: ['te', 'stage', 'てが 3ぼんに なりました。ピアノが とても うまいです。', '3ぼんの ピアニスト'],
          c1: ['chikuwa', 'under', 'おきまで およぐと、きゅうしょくしつに つきました。きょうは おでんです。', 'おでんの しんゆう'], c2: ['maguro', 'under', 'せんせいは マグロでした。まえから です。', 'しって しまった ひと'],
          d1: ['isu', 'evening', 'いすは なきました。35ねんで はじめて だそうです。', 'いすの ともだち'], d2: ['isu', 'room', 'きみは いすに なりました。すわりごこちは ふつうです。', 'ふつうの いす']
        },
        start(g, k) { this.go(g, k, 'a'); },
        go(g, k, id) {
          const m = g.my, n = this.N[id], end = typeof n[3] === 'string'; g.nobtn(); g.scene(n[1]); m.s?.remove(); m.s = g.add(n[0], { x: 480, y: 225, size: k.size, keep: true }); g.to(m.s, { x: 180 }, .45); g.mado(n[2], 395); g.sound(end ? 'pawa' : 'don');
          if (end) { g.after(1, () => g.burst(180, 220, 'rainbow', 16)); g.after(4.6, () => g.end('けつまつ「' + n[3] + '」')); return; }
          g.after(1.2, () => n.slice(3).forEach((c, i) => g.btn(c[0], 180, 470 + i * 50, 290, 44, () => { if (g.rnd() < .25) { g.sound('puu'); g.pop(180, 300, 'ぷう', '#ffe76b'); } this.go(g, k, c[1]); }, { c: ['#ffe76b', '#ffffff', '#ffc9c4'][i] })));
        },
        tap(g, k, x, y) { const s = g.my.s; if (Math.hypot(x - s.x, y - s.y) < s.size * .5) { s.sx = 1.3; s.sy = .7; g.sound('puu'); g.fuki(s, g.pick(['おさないで', 'はい', 'きいてますか', 'しんけんな ばめんです']), 1); } },
        update(g, k, dt) { const s = g.my.s; s.r = Math.sin(g.t * 2) * k.yure / 100; s.sx += (1 - s.sx) * dt * 8; s.sy += (1 - s.sy) * dt * 8; }
      })) },
    { id: 'oshare', title: 'おしゃれ ステージ', how: 'ボタンで おきがえ。できたら ステージへ！', scene: 'salon', mood: 'kawaii', free: 1,
      pics: { ko: { label: 'モデル', pic: { b: 'usagi', c: '#ffffff', me: 'kuri', kuchi: 'w' } }, kuma: { label: 'みにきた くま', pic: { b: 'kuma', c: '#e8c3a0', me: 'niko', kuchi: 'wai', te: 'age' } }, hiyoko: { label: 'みにきた ひよこ', pic: { b: 'hiyoko', c: '#ffe9a0', me: 'kuri', te: 'age' } }, hamu: { label: 'みにきた ハム', pic: { b: 'hamu', c: '#ffdcb8', me: 'uru', kuchi: 'o', te: 'age' } } },
      knobs: { size: { label: 'モデルの おおきさ', min: 90, max: 320, v: 210 }, kamifubuki: { label: 'かみふぶき', min: 2, max: 60, v: 14 } },
      ideas: ['ふたりで いっしょに でる', 'ともだちの しゃしんも とれるように', 'ヘンな ふくも まぜて'],
      code: src(() => ({
        L: { b: ['usagi', 'kuma', 'neko', 'inu', 'hamu', 'pen', 'hiyoko', 'hitsuji', 'kurage'], c: ['#ffffff', '#ffc9dc', '#dccbf7', '#c6e2fb', '#cdeec2', '#ffe9a0', '#ffdcb8', 'rainbow'], ue: ['nashi', 'ribon', 'kan', 'hana', 'beret', 'hoshi', 'mimi', 'tenshi', 'kasa', '🍓', '🍰'], fuku: ['nashi', 'furi', 'sera', 'apron', 'mant'], me: ['kuri', 'uru', 'wink', 'niko', 'nemu'] },
        start(g, k) {
          const m = g.my; m.i = { b: -1, c: 0, ue: 0, fuku: 0, me: 0 }; m.p = null; m.th = g.pick(['うみの パーティー', 'ケーキの くにの おうじ', 'おひるねの せかいたいかい', '月で デート', 'あめの日の おさんぽ', 'いちごの おまつり']); m.s = g.add('ko', { x: 180, y: 250, size: k.size, keep: true });
          g.mado('テーマ「' + m.th + '」', 88); [['b', 'いきもの'], ['c', 'いろ'], ['me', 'おめめ'], ['ue', 'あたま'], ['fuku', 'おようふく']].forEach(([n, t], i) => g.btn(t, 66 + (i % 3) * 114, 436 + Math.floor(i / 3) * 62, 106, 52, () => this.next(g, n), { c: ['#ffc9dc', '#ffe9a0', '#c6e2fb', '#dccbf7', '#cdeec2'][i] })); g.btn('できた！', 294, 498, 106, 52, () => this.show(g, k), { c: '#ff9fb8' });
        },
        next(g, n) { const m = g.my, l = this.L[n]; m.i[n] = (m.i[n] + 1) % l.length; if (!m.p) m.p = { b: 'usagi', c: '#ffffff', me: 'kuri', kuchi: 'w', ue: 'nashi', fuku: 'nashi' }; m.p = { ...m.p, [n]: l[m.i[n]] }; m.s.pic = m.p; m.s.sx = .8; m.s.sy = 1.2; g.note(m.i[n] + 2); g.burst(180, 250, '#ffd3e3', 6); },
        show(g, k) {
          const m = g.my; g.nobtn(); g.mado(''); m.on = true; g.scene('stage'); g.sound('pawa'); g.to(m.s, { y: 290, size: k.size * 1.15 }, .6); const C = ['kuma', 'hiyoko', 'hamu'].map((n, i) => g.add(n, { x: 70 + i * 110, y: 700, size: 92, keep: true, z: 4 })); C.forEach((c, i) => g.to(c, { y: 530 }, .5 + i * .15));
          const S = ['かわいい！', 'すてき〜', 'まねしたい', 'せかいいち', m.th + 'に ぴったり', 'その おいろ すき', 'しゃしん とって いい？']; g.every(.09, () => g.burst(g.rnd(20, 340), g.rnd(70, 260), 'rainbow', Math.ceil(k.kamifubuki / 7))); [0, 1, 2].forEach(i => g.after(.8 + i * .9, () => { C.forEach(c => g.fuki(c, '')); g.fuki(C[i], S.splice(g.int(0, S.length - 1), 1)[0], 1.5); g.sound('coin'); })); g.after(4.2, () => { C.forEach(c => g.fuki(c, '')); g.end('「' + m.th + '」の スター'); });
        },
        tap(g, k, x, y) { const s = g.my.s; if (Math.hypot(x - s.x, y - s.y) < s.size * .5) { s.sy = .8; s.sx = 1.2; g.fuki(s, g.pick(['えへへ', 'にあう？', 'どきどき', 'くるりん']), 1); g.to(s, { r: s.r + Math.PI * 2 }, .5); g.sound('jump'); } },
        update(g, k, dt) { const m = g.my, s = m.s; s.sx += (1 - s.sx) * dt * 8; s.sy += (1 - s.sy) * dt * 8; if (m.on) for (const c of ['kuma', 'hiyoko', 'hamu']) for (const q of g.all(c)) q.sy = 1 + Math.sin(g.t * 9 + q.x) * .08; }
      })) },
    { id: 'nakayoshi', title: 'なかよし ぽんぽん', how: 'おなじ こが くっついた ところを タップ！', scene: 'flower', mood: 'kawaii',
      pics: { hiyo: { label: 'ひよこ', pic: { b: 'hiyoko', c: '#ffe9a0', me: 'kuri', ashi: 'nashi', te: 'nashi' } }, usa: { label: 'うさぎ', pic: { b: 'usagi', c: '#ffc9dc', me: 'kuri', kuchi: 'w', ashi: 'nashi', te: 'nashi' } }, neko: { label: 'ねこ', pic: { b: 'neko', c: '#c6e2fb', me: 'kuri', kuchi: 'w', ashi: 'nashi', te: 'nashi' } }, kuma: { label: 'くま', pic: { b: 'kuma', c: '#dcb896', me: 'kuri', kuchi: 'w', ashi: 'nashi', te: 'nashi' } }, hoshi: { label: 'まほうの ほし', pic: { b: '⭐', me: 'wink', kuchi: 'niko', ashi: 'nashi', te: 'nashi' } } },
      knobs: { time: { label: 'じかん', min: 10, max: 150, v: 45 }, shu: { label: 'しゅるいの おおさ', min: 2, max: 4, v: 4 }, hoshi: { label: 'ほしが でる かず', min: 2, max: 12, v: 7 } },
      ideas: ['けした ところから おはなが さく', '10こ つながったら だいばくはつ', 'しゅるいを ふやして'],
      code: src(() => ({
        start(g, k) { const m = g.my; g.time = k.time; m.c = Array.from({ length: 7 }, () => []); for (let x = 0; x < 7; x++) for (let y = 0; y < 9; y++) this.put(g, k, x, y, y * 50 + 460); },
        put(g, k, x, y, from) { const s = g.add(['hiyo', 'usa', 'neko', 'kuma'][g.int(0, Math.round(k.shu) - 1)], { x: 33 + x * 49, y: 120 + y * 52 - from, size: 50, keep: true }); g.my.c[x][y] = s; g.to(s, { y: 120 + y * 52 }, .3 + y * .02); },
        group(g, x, y, w, seen) { const s = g.my.c[x]?.[y]; if (!s || seen.includes(s) || s.pic !== w) return seen; seen.push(s); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) this.group(g, x + a, y + b, w, seen); return seen; },
        tap(g, k, px, py) {
          const m = g.my, x = Math.round((px - 33) / 49), y = Math.round((py - 120) / 52), s = m.c[x]?.[y]; if (!s || m.wait) return; let G;
          if (s.pic === 'hoshi') { const w = g.pick(['hiyo', 'usa', 'neko', 'kuma'].slice(0, k.shu)); G = m.c.flat().filter(q => q.pic === w || q === s); if (!m.mita) g.say('まほうの ほし！'); m.mita = true; g.flash('#fff2b0'); g.sound('pawa'); } else G = this.group(g, x, y, s.pic, []);
          if (G.length < 2) { s.sx = 1.25; g.to(s, { sx: 1 }, .25); g.sound('tick'); g.fuki(s, g.pick(['ひとりなの', 'ともだち どこ？']), .7); return; }
          const n = G.length, p = n * n * 2; m.wait = true; g.score += p; if (n >= 5) { if (s.pic !== 'hoshi') g.time += Math.min(1.6, n * .2) / (1 + g.t / 60); g.pop(180, 90, g.pick(['なかよし！', 'だいしゅうごう！', 'ぎゅうぎゅう！']) + ' +' + p, '#ffd3e3', 30); } else g.pop(s.x, s.y - 20, '+' + p); G.sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y)).forEach((q, i) => g.after(i * .025 + .02, () => { g.burst(q.x, q.y, '#ffd3e3', 4); g.note(Math.min(14, i)); q.remove(); }));
          g.after(n * .025 + .08, () => { m.c = m.c.map((col, cx) => { const live = col.filter(q => !q.gone), miss = 9 - live.length; const next = [...Array(miss).fill(null), ...live]; live.forEach((q, i) => g.to(q, { y: 120 + (i + miss) * 52 }, .22)); return next; }); m.c.forEach((col, cx) => { for (let cy = 0; cy < 9; cy++) if (!col[cy]) this.put(g, k, cx, cy, 300); }); if (n >= k.hoshi && s.pic !== 'hoshi') { const q = m.c[x][g.int(0, 8)]; q.pic = 'hoshi'; } m.wait = false; });
        },
        timeUp(g) { g.end('みんな なかよし'); }
      })) },
    { id: 'nige', title: 'しゅくだいに あしが はえた', how: "ゆびで うごかして よけろ！ プリンは とくてん。きもい ほしで むてき", scene: 'school',
      pics: {"hero": {"label": "しゅじんこう", "pic": {"b": "pan", "c": "#ffc37d", "me": "yoko", "kuchi": "mu", "ashi": "hito", "te": "age"}}, "pudding": {"label": "とると とくてん", "pic": {"b": "🍮", "me": "niko", "kuchi": "w", "ashi": "nashi", "te": "nashi"}}, "teki": {"label": "しゅくだい", "pic": {"b": "📚", "me": "oko", "kuchi": "ha", "ashi": "ke", "te": "dara"}}, "boss": {"label": "でっかい テスト", "pic": {"b": "shikaku", "c": "#ffffff", "me": "gan", "kuchi": "ha", "ashi": "kin", "te": "muki", "ue": "💯", "gara": "shima"}}, "star": {"label": "むてきに なる", "pic": {"b": "hoshi", "c": "#ffe76b", "me": "kira", "kuchi": "kuchibiru", "ashi": "heel", "te": "age"}}},
      knobs: { speed: { label: 'てきの はやさ', min: 80, max: 420, v: 190 }, many: { label: 'てきの おおさ', min: 1, max: 9, v: 4 }, size: { label: 'しゅじんこうの おおきさ', min: 26, max: 110, v: 58 } },
      ideas: ["せんせいが まがおで はしってくる", "プリンを 10こ とると きんにくに なる", "てきに ふまれたら ぺらぺらに なる"],
      code: src(() => ({
        start(g, k) {
          const m = g.my; m.hero = g.add('hero', { x: 180, y: 480, size: k.size, wall: 'stop', z: 5 }); g.life = 3; m.safe = 0; m.combo = 0; m.lv = 1;
          m.rain = g.every(3.4 / k.many, () => { m.rain.sec = Math.max(1.3, 3.4 - g.t * .07) / k.many; const s = g.add('teki', { x: g.rnd(30, 330), y: -40, size: g.rnd(46, 66), vy: k.speed * g.rnd(.7, 1.1) * (.8 + m.lv * .14), spin: g.rnd(-1, 1) }); if (m.lv > 1 && g.rnd() < .3) Object.assign(s, g.aim(s, m.hero, k.speed * 1.1)); });
          g.every(1.1, () => g.add('pudding', { x: g.rnd(30, 330), y: -40, size: 46, vy: 150 }));
          g.every(13, () => g.add('star', { x: g.rnd(40, 320), y: -40, size: 50, vy: 170, spin: 3 }));
          g.every(15, () => { m.lv++; g.say('テストが はしってきた'); g.sound('ng'); g.shake(8); const left = g.rnd() < .5; g.after(1, () => g.add('boss', { x: left ? -80 : 440, y: g.rnd(330, 500), size: 150, vx: (left ? 1 : -1) * k.speed * 1.1, keep: true, life: 8, z: 4 })); });
        },
        move(g, k, x, y, dx, dy) { const h = g.my.hero; h.x += dx * 1.25; h.y += dy * 1.25; if (dx) h.flip = dx < 0; },
        update(g, k, dt) {
          const m = g.my, h = m.hero; m.safe = Math.max(0, m.safe - dt); h.sy = 1 + Math.sin(g.t * 12) * .04; h.alpha = m.safe > 0 && m.safe < 1.2 ? .4 + Math.abs(Math.sin(g.t * 20)) * .6 : 1;
          if (m.star) { m.star = Math.max(0, m.star - dt); h.r = Math.sin(g.t * 25) * .15; if (Math.random() < .5) g.burst(h.x, h.y, 'rainbow', 1); } else h.r = 0;
          g.hits(h, 'pudding', (a, p) => { p.remove(); m.combo++; const n = 10 * Math.min(5, 1 + Math.floor(m.combo / 5)); g.score += n; g.pop(p.x, p.y, '+' + n, '#ffe23a'); g.burst(p.x, p.y, '#ffe23a', 6); g.sound('coin'); });
          g.hits(h, 'star', (a, p) => { p.remove(); m.star = 5; m.safe = 6; g.say('むてき！'); g.sound('pawa'); });
          const ouch = (a, p) => { if (m.star) { if (p.tag === 'teki') p.remove(); else if (g.t - (p.beat || -9) < .5) return; p.beat = g.t; g.score += 20; g.pop(p.x, p.y, '+20', '#ff9f2e'); g.burst(p.x, p.y, '#ff3d5a'); g.sound('boom'); g.shake(6); return; } if (m.safe) return; g.life--; m.safe = 1.6; m.combo = 0; h.kao = 'guru'; g.after(1.2, () => { h.kao = ''; }); g.shake(14); g.flash('#ff3d5a'); g.sound('boom'); if (p.tag === 'teki') p.remove(); };
          g.hits(h, 'teki', ouch); g.hits(h, 'boss', ouch);
        }
      })) },
    { id: 'pyon', title: "だいこん、月へ いく", how: "ゆびを 左右に。ねている ピンクの いたを ふんで どこまでも", scene: 'field',
      pics: {"hero": {"label": "しゅじんこう", "pic": {"b": "naga", "c": "#ffffff", "me": "magao", "kuchi": "mu", "ashi": "ke", "te": "dara", "ue": "happa"}}, "yuka": {"label": "のれる もの", "pic": {"b": "ita", "c": "#ffb3cf", "me": "nemu", "kuchi": "mu", "ashi": "nashi", "te": "nashi"}}, "bane": {"label": "だいジャンプ", "pic": {"b": "mochi", "c": "#ffe76b", "me": "gan", "kuchi": "o", "ashi": "hito", "te": "age"}}, "mushi": {"label": "とると とくてん", "pic": {"b": "🍣", "me": "ten", "kuchi": "w", "ashi": "nashi", "te": "nashi", "ue": "tenshi"}}, "jama": {"label": "じゃま", "pic": {"b": "🐝", "me": "jito", "kuchi": "hige", "ashi": "suit", "te": "koshi"}}},
      knobs: { jump: { label: 'ジャンプの つよさ', min: 420, max: 900, v: 610 }, gap: { label: 'あしばの あいだ', min: 50, max: 130, v: 82 }, bees: { label: 'じゃまの おおさ', min: 0, max: 10, v: 3 } },
      ideas: ["うちゅうで かぼちゃに であう", "ロケットを とったら びゅーん", "ふんだ いたが おこって おいかけてくる"],
      code: src(() => ({
        start(g, k) { const m = g.my; m.hero = g.add('hero', { x: 180, y: 430, size: 60, vy: -k.jump, ay: 900, keep: true, z: 5 }); m.up = 0; m.next = 560; m.bonus = 0; m.place = 0; while (m.next > -60) this.floor(g, k); },
        floor(g, k) {
          const m = g.my, y = m.next, s = g.add('yuka', { x: m.up || y < 540 ? g.rnd(50, 310) : 180, y, size: 84, keep: true }); if (m.up > 1500 && g.rnd() < .35) { s.vx = g.pick([-70, 70]); s.wall = ''; s.go = true; }
          if (g.rnd() < .1 && y < 400) g.add('bane', { x: s.x, y: y - 26, size: 42, keep: true, on: s }); else if (g.rnd() < .3) g.add('mushi', { x: g.rnd(40, 320), y: y - 60, size: 40, keep: true });
          if (m.up > 600 && g.rnd() < k.bees * (.03 + m.up / 200000)) g.add('jama', { x: g.rnd(40, 320), y: y - 90, size: 46, vx: g.pick([-90, 90]), keep: true, go: true }); m.next -= Math.max(k.gap, Math.min(k.jump * k.jump / 2150, k.gap * (1 + m.up / 9000))) * g.rnd(.8, 1.1);
        },
        move(g, k, x, y, dx) { g.my.hero.x += dx * 1.5; if (dx) g.my.hero.flip = dx < 0; },
        update(g, k, dt) {
          const m = g.my, h = m.hero; if (h.x < -10) h.x = 370; if (h.x > 370) h.x = -10; h.sy = 1 + Math.max(-.18, Math.min(.18, -h.vy / 3000)); h.sx = 2 - h.sy;
          for (const s of [...g.all('yuka'), ...g.all('jama')]) if (s.go && (s.x < 42 || s.x > 318)) { s.vx = Math.abs(s.vx) * (s.x < 42 ? 1 : -1); s.flip = s.vx > 0; } for (const b of g.all('bane')) b.x = b.on.x;
          if (h.vy > 0) { for (const s of g.all('yuka')) if (Math.abs(s.x - h.x) < 52 && h.y + 28 > s.y - 12 && h.y + 28 - h.vy * dt * 1.5 < s.y + 6) { h.vy = -k.jump; s.sy = .6; g.after(.12, () => { s.sy = 1; }); g.sound('jump'); g.burst(h.x, s.y, '#ffffff', 4); break; } g.hits(h, 'bane', (a, b) => { h.vy = -k.jump * 1.7; g.sound('pawa'); g.burst(b.x, b.y, 'rainbow', 14); g.pop(b.x, b.y - 30, 'びよん', '#ff9f2e'); }); }
          g.hits(h, 'mushi', (a, b) => { b.remove(); m.bonus += 30; g.pop(b.x, b.y, '+30', '#ffe23a'); g.burst(b.x, b.y, '#74d6ff', 8); g.sound('coin'); });
          g.hits(h, 'jama', (a, b) => { if (h.vy > 60 && h.y < b.y - 8) { b.remove(); h.vy = -k.jump * 1.15; m.bonus += 50; g.pop(b.x, b.y, 'ふんだ +50', '#ff9f2e'); g.sound('boom'); } else if (h.vy < 0 || true) { if (g.t - (m.hurt || -9) > 1) { m.hurt = g.t; h.vy = Math.max(h.vy, 260); g.shake(10); g.sound('ng'); } } });
          if (h.y < 270) { const d = 270 - h.y; h.y = 270; m.up += d; m.next += d; for (const t of ['yuka', 'bane', 'mushi', 'jama']) for (const s of g.all(t)) { s.y += d; if (s.y > 660) s.remove(); } while (m.next > -60) this.floor(g, k); }
          g.score = Math.floor(m.up / 10) + m.bonus; const place = m.up > 9000 ? 3 : m.up > 5000 ? 2 : m.up > 2200 ? 1 : 0; if (place > m.place) { m.place = place; g.scene(['field', 'sky', 'night', 'space'][place]); g.say(['', 'くもの うえ', 'よるに なった', 'うちゅう とうちゃく。さむい'][place]); g.sound('win'); }
          if (h.y > 680) g.lose(Math.floor(m.up / 10) + 'メートル！');
        }
      })) },
    { id: 'suika', title: "スイカだいおうの ひげ", how: 'ゆびで うごくと じどうで うつ。たねを よけて たおせ！', scene: 'sea',
      pics: {"hero": {"label": "しゅじんこう", "pic": {"b": "usagi", "c": "#ffffff", "me": "oko", "kuchi": "mu", "ashi": "hito", "te": "age", "ue": "ribon"}}, "tama": {"label": "うつ もの", "pic": {"e": "🥄"}}, "boss": {"label": "ボス", "pic": {"b": "maru", "c": "#a5e08e", "me": "oko", "kuchi": "hige", "ashi": "kin", "te": "muki", "ue": "kan", "gara": "shima"}}, "tane": {"label": "ボスの こうげき", "pic": {"b": "maru", "c": "#55555c", "me": "magao", "kuchi": "mu", "ashi": "nashi", "te": "nashi"}}, "item": {"label": "パワーアップ", "pic": {"b": "🍦", "me": "kira", "kuchi": "bero", "ashi": "hoso", "te": "age"}}},
      knobs: { hp: { label: 'ボスの たいりょく', min: 40, max: 400, v: 85 }, speed: { label: 'こうげきの はやさ', min: 90, max: 380, v: 145 }, fire: { label: 'うつ はやさ', min: 2, max: 14, v: 6 } },
      ideas: ["ボスが 2ひきに ぶんれつする", "ひげを とったら きゅうに よわくなる", "ボスを たおすと つぎの ボス"],
      code: src(() => ({
        start(g, k) {
          const m = g.my; m.hero = g.add('hero', { x: 180, y: 520, size: 52, wall: 'stop', z: 5 }); m.boss = g.add('boss', { x: 180, y: 160, size: 150, vx: 60, keep: true }); m.hp = k.hp; m.pow = 1; m.safe = 0; g.life = 3; m.beam = 0; g.say('スイカだいおう とうじょう');
          m.gun = g.every(1 / k.fire, () => { for (let i = 0; i < m.pow; i++) g.add('tama', { x: m.hero.x + (i - (m.pow - 1) / 2) * 20, y: m.hero.y - 34, size: 28, vy: -560, vx: (i - (m.pow - 1) / 2) * 50, spin: 9 }); g.sound('shot'); });
          g.every(1.5, () => { const b = m.boss, rage = m.hp < k.hp * .45; if (b.gone) return; if (g.rnd() < .5) { const n = rage ? 9 : 6; for (let i = 0; i < n; i++) { const a = Math.PI * (.12 + .76 * i / (n - 1)); g.add('tane', { x: b.x, y: b.y + 30, size: 25, vx: Math.cos(a) * k.speed, vy: Math.sin(a) * k.speed, r: a - 1.57 }); } } else for (let i = 0; i < (rage ? 5 : 3); i++) g.after(i * .14, () => { if (!b.gone) g.add('tane', { x: b.x, y: b.y + 30, size: 27, ...g.aim(b, m.hero, k.speed * 1.35) }); }); });
          g.every(6, () => g.add('item', { x: g.rnd(50, 310), y: -30, size: 44, vy: 130 }));
        },
        move(g, k, x, y, dx, dy) { g.my.hero.x += dx * 1.25; g.my.hero.y = g.clamp(g.my.hero.y + dy * 1.25, 300, 570); },
        update(g, k, dt) {
          const m = g.my, b = m.boss, h = m.hero; m.safe = Math.max(0, m.safe - dt); h.alpha = m.safe ? .4 + Math.abs(Math.sin(g.t * 20)) * .6 : 1;
          if (!b.gone) { if (b.x < 75) b.vx = Math.abs(b.vx); if (b.x > 285) b.vx = -Math.abs(b.vx); b.y = 165 + Math.sin(g.t * 2) * 16; b.r = Math.sin(g.t * 3) * .06; b.sx = b.sy = 1 + Math.max(0, .08 - (g.t - (m.bang || 0))) * 1.2; }
          g.hits('tama', b, (a) => { a.remove(); m.hp--; m.bang = g.t; g.score += 10; g.burst(a.x, a.y, '#ff5a5f', 3); if (m.hp === Math.floor(k.hp * .45)) { g.say('ひげが おこった'); g.shake(16); g.sound('boom'); b.vx *= 2.2; } if (m.hp <= 0 && !b.gone) { b.remove(); g.clear('tane'); g.shake(24); g.flash(); for (let i = 0; i < 6; i++) g.after(i * .12, () => { g.burst(b.x + g.rnd(-60, 60), b.y + g.rnd(-50, 50), '#ff5a5f', 22); g.sound('boom'); }); const fast = Math.max(0, Math.round(900 - g.t * 10)) + g.life * 200; g.score += fast; g.pop(180, 300, 'ボーナス +' + fast, '#ffe23a', 30); g.after(1, () => g.win('ひげは しずかに なった')); } });
          g.hits(h, 'item', (a, i) => { i.remove(); m.pow = Math.min(4, m.pow + 1); g.sound('pawa'); g.pop(h.x, h.y - 40, 'パワーアップ！', '#ffe23a'); });
          if (!m.safe && !b.gone) g.hits(h, 'tane', (a, s) => { if (m.safe) return; s.remove(); g.life--; m.safe = 2; m.pow = Math.max(1, m.pow - 1); g.shake(14); g.flash('#ff3d5a'); g.sound('ng'); });
        },
        over(g, k, c) { const m = g.my; if (!m.boss || m.boss.gone) return; g.box(50, 54, 260, 18, '#ffffff'); if (m.hp > 0) g.box(53, 57, 254 * m.hp / k.hp, 12, m.hp < k.hp * .45 ? '#ff9f95' : '#a5e08e', 1); }
      })) },
    { id: 'osu', title: "おにぎり たい しょくパン", how: "ふたりで むかいあって れんだ！ 手が でたら とまれ", scene: 'stadium',
      pics: {"aka": {"label": "した の せんしゅ", "pic": {"b": "sankaku", "c": "#ffffff", "me": "oko", "kuchi": "mu", "ashi": "kin", "te": "muki", "ue": "shichisan"}}, "ao": {"label": "うえ の せんしゅ", "pic": {"b": "pan", "c": "#ffc37d", "me": "jito", "kuchi": "hige", "ashi": "kin", "te": "muki"}}, "tomare": {"label": "ストップの しるし", "pic": {"b": "te", "c": "#ff9f95", "me": "gan", "kuchi": "o", "ashi": "nashi", "te": "nashi"}}},
      knobs: { power: { label: '1かいの つよさ', min: 2, max: 20, v: 7 }, stop: { label: 'ストップの おおさ', min: 0, max: 10, v: 4 } },
      ideas: ["3かい しょうぶに して", "ひっさつわざの ボタンを つけて", "まけたほうが とんでいく"],
      code: src(() => ({
        start(g, k) { const m = g.my; m.p = 0; m.stop = 0; m.n = [0, 0]; m.a = g.add('aka', { x: 180, y: 375, size: 130, z: 2, keep: true }); m.b = g.add('ao', { x: 180, y: 225, size: 130, r: Math.PI, keep: true }); g.say('はっけよーい… のこった！', 1.4); const next = () => { if (k.stop) g.after(g.rnd(1.6, 5) * 5 / (k.stop + 1), () => { m.sign = g.add('tomare', { x: 180, y: 300, size: 130, z: 9, keep: true }); m.stop = 1; m.grace = .3; g.sound('ng'); g.after(g.rnd(.9, 1.7), () => { m.stop = 0; m.sign.remove(); g.sound('coin'); next(); }); }); }; next(); },
        tap(g, k, x, y) { const m = g.my, d = y > 300 ? -1 : 1; if (m.stop) { if (m.grace > 0) return; m.p -= d * k.power * 5; g.shake(10); g.sound('boom'); g.pop(x, y, 'フライング！', '#ff7d8f'); return; } m.p += d * k.power; m.n[d < 0 ? 0 : 1]++; g.burst(x, y, d < 0 ? '#ff3d5a' : '#16b1f3', 4); g.sound('pon'); (d < 0 ? m.a : m.b).sx = 1.15; },
        update(g, k, dt) {
          const m = g.my; m.grace = Math.max(0, (m.grace || 0) - dt); m.show = (m.show || 0) + (m.p - (m.show || 0)) * Math.min(1, dt * 12); for (const [s, y] of [[m.a, 375], [m.b, 225]]) { s.y = y + m.show; s.x = 180 + Math.sin(g.t * 30) * 2; s.sx += (1 - s.sx) * dt * 9; }
          if (Math.abs(m.p) > 175) { const red = m.p < 0; g.score = Math.max(...m.n) * 10; (red ? m.b : m.a).kao = 'guru'; (red ? m.a : m.b).kao = 'niko'; g.burst(180, red ? 60 : 540, 'rainbow', 30); g.shake(20); g.win(red ? 'おにぎりの かち' : 'しょくパンの かち'); }
        },
        draw(g, k, c) { const y = 300 + (g.my.show || 0); g.box(-9, -9, 378, y + 9, '#dcecfb'); g.box(-9, y, 378, 700, '#ffe1dd'); g.text('れんだ！', 180, 560, 30, '#ffffff'); g.text('れんだ！', 180, 84, 30, '#ffffff', Math.PI); }
      })) },
    { id: 'idol', title: 'おにぎり、アイドルに なる', how: 'したの わに きたら タップ！ きみが メロディーを ならす', scene: 'stage',
      pics: { hero: { label: 'アイドル', pic: { b: 'sankaku', c: '#ffffff', me: 'kira', kuchi: 'wai', ashi: 'heel', te: 'age', ue: 'ribon', gara: 'hato' } }, oto: { label: 'おとの つぶ', pic: { b: 'maru', c: '#ffe76b', me: 'niko', kuchi: 'w', ashi: 'nashi', te: 'nashi' } }, fan: { label: 'ファン', pic: { b: 'nasu', c: '#cbaaf5', me: 'magao', kuchi: 'mu', ashi: 'suit', te: 'age', ue: 'shichisan' } }, baku: { label: 'さわると ばくはつ', pic: { b: '💣', me: 'jito', kuchi: 'taru', ashi: 'ke', te: 'nashi' } } },
      knobs: { bpm: { label: 'きょくの はやさ', min: 50, max: 260, v: 104 }, many: { label: 'おとの おおさ', min: 1, max: 10, v: 5 }, size: { label: 'アイドルの おおきさ', min: 60, max: 320, v: 130 } },
      ideas: ['ファンが ステージに のぼってくる', 'サビで アイドルが 3にんに ふえる', 'しっぱいすると おならが でる'],
      code: src(() => ({
        start(g, k) {
          const m = g.my; m.L = [68, 180, 292]; m.combo = 0; m.top = 0; m.n = 0; m.glow = [0, 0, 0]; m.tune = [5, 7, 8, 7, 5, 3, 5, 5, 8, 9, 10, 9, 8, 7, 8, 5, 3, 5, 7, 5, 3, 2, 3, 0, 5, 7, 8, 10, 9, 8, 7, 5]; m.i = 0; g.life = 5; g.time = 50;
          m.hero = g.add('hero', { x: 180, y: 185, size: k.size, keep: true }); m.fans = [40, 110, 250, 320].map((x, i) => g.add('fan', { x, y: 300 + (i % 3 ? 14 : 0), size: 62, keep: true, z: -1 }));
          m.beat = g.every(30 / k.bpm, () => { m.n++; g.sound(m.n % 4 === 1 ? 'don' : m.n % 2 ? 'cha' : 'tick'); m.hero.y = 185 - (m.n % 2) * 12; m.hero.r = m.n % 4 < 2 ? -.1 : .1; for (const f of m.fans) f.sy = m.n % 2 ? 1.1 : .94; if (g.time < 3.5) return; if (m.n % 2 && g.rnd() > .12 || g.rnd() < k.many * .05 + g.t * .004) { const l = g.int(0, 2), bad = g.t > 12 && g.rnd() < .13; g.add(bad ? 'baku' : 'oto', { x: m.L[l], y: -30, size: 58, vy: 215 + k.bpm * .9 + g.t, tag: bad ? 'baku' : 'oto', keep: true }); } });
          g.after(24, () => { g.say('サビ！'); g.scene('space'); g.flash('#ffffff'); g.sound('win'); for (const f of m.fans) f.kao = 'kira'; });
        },
        tap(g, k, x) {
          const m = g.my, l = x < 124 ? 0 : x < 236 ? 1 : 2; m.glow[l] = 1; let s = null; for (const q of [...g.all('oto'), ...g.all('baku')]) if (Math.abs(q.x - m.L[l]) < 9 && Math.abs(q.y - 500) < 74 && (!s || q.y > s.y)) s = q; if (!s) return;
          s.remove(); if (s.tag === 'baku') { this.miss(g, 'ばくはつ'); g.burst(s.x, 500, '#ff9f2e', 26); g.sound('boom'); return; }
          const d = Math.abs(s.y - 500), just = d < 22; m.combo++; m.top = Math.max(m.top, m.combo); const n = (just ? 100 : 50) + Math.min(200, m.combo * 4); g.score += n; g.note(m.tune[m.i++ % m.tune.length]); g.pop(s.x, 440, just ? 'かんぺき' : 'まあまあ', just ? '#ffe23a' : '#ffffff', 22); g.burst(s.x, 500, just ? 'rainbow' : '#ffffff', just ? 12 : 5); if (m.combo % 20 === 0) { g.say(m.combo + ' れんぞく'); g.shake(8); m.hero.spin = 12.6; g.after(.5, () => { m.hero.spin = 0; }); }
        },
        miss(g, t) { const m = g.my; g.life--; m.combo = 0; m.hero.kao = 'namida'; g.after(.8, () => { m.hero.kao = ''; }); g.pop(180, 380, t, '#ff7d8f', 28); g.shake(8); g.sound('puu'); },
        update(g, k, dt) { const m = g.my; m.beat.sec = 30 / k.bpm; m.glow = m.glow.map(v => Math.max(0, v - dt * 5)); for (const s of g.all('oto')) if (s.y > 585) { s.remove(); this.miss(g, 'おっとっと'); } for (const s of g.all('baku')) if (s.y > 640) s.remove(); },
        timeUp(g) { g.score += g.life * 300; g.win(g.life > 4 ? 'でんせつの ライブ' : 'アンコール！'); },
        draw(g, k, c) { const m = g.my; m.L.forEach((x, i) => { c.globalAlpha = .75; g.box(x - 48, -9, 96, 640, '#ffffff', 2); c.globalAlpha = 1; g.maru(x, 500, 36 + m.glow[i] * 8, m.glow[i] ? '#ffe76b' : '#ffffff', 4); }); },
        over(g) { if (g.my.combo > 4) g.text(g.my.combo + ' れんぞく', 180, 82, 24, '#ffffff', -.04); }
      })) },
    { id: 'mori', title: 'おすしを のせる びよういん', how: 'タップで のせる。おきゃくさんの あたまに たかく もれ！', scene: 'salon',
      pics: { kyaku: { label: 'おきゃくさん', pic: { b: 'mofu', c: '#ffb3cf', me: 'kira', kuchi: 'kuchibiru', ashi: 'nashi', te: 'dara' } }, a: { label: 'のせる もの 1', pic: { b: '🍣', me: 'magao', kuchi: 'mu', ashi: 'nashi', te: 'nashi' } }, b: { label: 'のせる もの 2', pic: { b: 'ita', c: '#ffe76b', me: 'ten', kuchi: 'hige', ashi: 'nashi', te: 'nashi', gara: 'shima' } }, d: { label: 'のせる もの 3', pic: { b: '🛁', me: 'jito', kuchi: 'taru', ashi: 'nashi', te: 'nashi' } }, e: { label: 'のせる もの 4', pic: { b: 'neko', c: '#92cdfa', me: 'nemu', kuchi: 'w', ashi: 'nashi', te: 'nashi' } }, f: { label: 'のせる もの 5', pic: { b: '🎂', me: 'niko', kuchi: 'ha', ashi: 'nashi', te: 'nashi' } } },
      knobs: { speed: { label: 'ゆれる はやさ', min: 60, max: 620, v: 165 }, size: { label: 'のせる ものの おおきさ', min: 34, max: 150, v: 84 }, yure: { label: 'かみの ぐらぐら', min: 0, max: 10, v: 3 } },
      ideas: ['ときどき おすもうさんが ふってくる', 'たかく もると おきゃくさんが ないて よろこぶ', 'ほうせきを のせると とくてん 2ばい'],
      code: src(() => ({
        start(g, k) { const m = g.my; g.life = 3; m.n = 0; m.row = 0; m.up = 0; m.st = [{ x: 180, y: 505, base: 180 }]; m.k = g.add('kyaku', { x: 180, y: 545, size: 170, keep: true, z: 1 }); this.next(g, k); },
        next(g, k) { const m = g.my; m.it = g.add(g.pick(['a', 'b', 'd', 'e', 'f']), { x: g.pick([40, 320]), y: 105, size: k.size, tag: 'it', keep: true, z: 3 }); m.dir = m.it.x < 180 ? 1 : -1; m.fall = false; },
        tap(g) { const m = g.my; if (m.it && !m.fall) { m.fall = true; m.it.vy = 260; m.it.ay = 1500; g.sound('jump'); } },
        update(g, k, dt) {
          const m = g.my, last = m.st[m.st.length - 1], sway = Math.sin(g.t * 1.8) * k.yure * .9; m.st.forEach((q, i) => { if (q.s) { q.s.x = q.base + sway * i * .55; q.s.y = q.y; q.s.r = sway * .01 + q.r; q.x = q.s.x; } });
          const it = m.it; if (!it) return; if (!m.fall) { it.x += m.dir * k.speed * (1 + m.n * .045) * dt; if (it.x > 325) m.dir = -1; if (it.x < 35) m.dir = 1; return; }
          const gap = m.n ? k.size * .5 : 62; if (it.y >= last.y - gap && !m.miss) { const d = it.x - last.x, w = m.n ? k.size * .56 : 66; if (Math.abs(d) < w) { m.n++; it.vy = it.ay = 0; const just = Math.abs(d) < 9; if (just) { m.row++; it.x = last.x; } else m.row = 0; m.st.push({ s: it, y: last.y - gap, base: it.x - sway * m.st.length * .55, r: d * .004, x: it.x }); const n = 10 + m.n * 5 + (just ? 30 * Math.min(5, m.row) : 0); g.score += n; g.pop(it.x, last.y - gap - 30, just ? 'ぴったり +' + n : '+' + n, just ? '#ffe23a' : '#ffffff'); g.burst(it.x, last.y - gap, just ? 'rainbow' : '#ffffff', just ? 16 : 5); just ? g.note(4 + m.row) : g.sound('pon'); m.k.sy = .88; m.k.kao = just ? 'niko' : 'gan'; g.after(.25, () => { m.k.sy = 1; m.k.kao = ''; }); if (m.n % 5 === 0) { g.say(g.pick(['まだ もる', 'いい かんじです', 'てんじょうに つきそう', 'これが さいしんの かみがた', 'まえが みえません', 'うちの いぬと おなじ'])); g.sound('pawa'); } m.it = null; if (m.n === 10) g.scene('sky'); if (m.n === 20) g.scene('space'); g.after(.25, () => this.next(g, k)); } else { m.miss = true; it.spin = 8; } }
          if (m.miss && it.y > 640) { m.miss = false; it.remove(); m.it = null; m.row = 0; g.life--; g.shake(10); g.sound('puu'); m.k.kao = 'namida'; g.after(.7, () => { m.k.kao = ''; }); if (g.life > 0) this.next(g, k); }
          const top = m.st[m.st.length - 1].y; if (top < 330) { const v = Math.min(330 - top, 260 * dt); for (const q of m.st) q.y += v; m.k.y += v; if (m.k.y > 720) m.k.alpha = 0; }
          if (g.life <= 0) g.lose(m.n + 'だん もりました');
        }
      })) }
  ];
  /* ここから下は、子どもの言葉にみたてた一文から、AIが1回で書いたもの（pk の fever だけ手直し。ずっと無敵になっていたため） */
  L.splice(2, 0, {"id": "pk", "title": "まがおの ピーケー", "how": "ゆびで ボールを はじけ！ いれるほど キーパーが でかくなる", "scene": "stadium", "pics": {"hero": {"label": "ボール", "pic": {"b": "⚽", "me": "jito", "kuchi": "mu", "ashi": "nashi", "te": "nashi"}}, "dino": {"label": "キーパー", "pic": {"b": "dino", "c": "#a5e08e", "me": "magao", "kuchi": "mu", "ashi": "kin", "te": "koshi", "ue": "shichisan"}}, "target": {"label": "ねらうと とくてん", "pic": {"b": "hoshi", "c": "#ffe76b", "me": "niko", "kuchi": "wai", "ashi": "nashi", "te": "nashi"}}, "egg": {"label": "じゃまな たまご", "pic": {"b": "🥚", "me": "yoko", "kuchi": "mu", "ashi": "suit", "te": "dara"}}}, "knobs": {"speed": {"label": "キーパーの はやさ", "min": 30, "max": 450, "v": 110}, "grow": {"label": "でっかく なる りょう", "min": 0, "max": 80, "v": 14}, "ball": {"label": "ボールの おおきさ", "min": 20, "max": 120, "v": 54}, "power": {"label": "シュートの つよさ", "min": 1, "max": 6, "v": 3}}, "ideas": ["ボールが ほのおに なる", "きょうりゅうが たまごを うむ", "ゴールが うごきだす"], "code": "({\nstart(g,k){ const m=g.my; g.life=3; m.size=80; m.goals=0; m.combo=0; m.dir=1; m.dino=g.add('dino',{x:180,y:180,size:80,keep:true,z:3}); m.star=g.add('target',{x:80,y:130,size:44,keep:true,z:1}); this.ready(g,k); },\nready(g,k){ const m=g.my; m.ball=g.add('hero',{x:180,y:500,size:k.ball,keep:true,z:5}); m.fly=false; m.fever=m.combo%4===3; if(m.fever){g.say('ほのおの シュート！');g.sound('pawa');} },\nup(g,k,x,y,dx,dy,sec){ const m=g.my,b=m.ball; if(m.fly||!b||dy>-30)return; const p=k.power/Math.max(.12,Math.min(sec,.5))*.9; b.vx=g.clamp(dx*p,-600,600); b.vy=g.clamp(dy*p,-1100,-350); b.spin=b.vx/40+4; m.fly=true; g.sound('shot'); g.burst(b.x,b.y,'#ffffff',8); },\nupdate(g,k,dt){ const m=g.my,d=m.dino,b=m.ball; d.size+=(m.size-d.size)*Math.min(1,dt*6); const sp=k.speed*(1+m.goals*.08); d.x+=m.dir*sp*dt; const half=Math.min(150,d.size/2); if(d.x>330-half*.6){m.dir=-1;d.x=330-half*.6;} if(d.x<30+half*.6){m.dir=1;d.x=30+half*.6;} if(m.goals>=4&&Math.random()<dt*.8)m.dir*=-1; d.y=180+(m.goals>=2?Math.abs(Math.sin(g.t*4))*24:0); d.r=Math.sin(g.t*6)*.12; m.star.r+=dt*3;\nif(!b||!m.fly){return;} if(m.fever&&Math.random()<.6)g.burst(b.x,b.y,'#ff6a1a',2); b.size=Math.max(k.ball*.55,k.ball*(.55+(b.y-130)/800));\nif(!m.fever&&g.dist(b,d)<d.size*.38+b.size*.3)return this.miss(g,k,'まがおで とめた'); for(const e of g.all('egg'))if(!m.fever&&g.hit(b,e,-8)){e.remove();return this.miss(g,k,'たまごに あたった！');}\nif(b.y<120){ if(b.x>40&&b.x<320)this.goal(g,k); else this.miss(g,k,'はずれ！'); } else if(b.x<-20||b.x>380)this.miss(g,k,'はずれ！'); },\ngoal(g,k){ const m=g.my,b=m.ball; m.fly=false; m.combo++; m.goals++; let n=100*Math.min(m.combo,8); if(b.x<80||b.x>280)n+=100; if(g.dist(b,m.star)<50){n+=300;g.pop(m.star.x,m.star.y+40,'ほし！','#ffdb3a',30);m.star.x=g.pick([70,120,240,290]);} if(m.fever)n*=2; g.score+=n; g.pop(b.x,160,'+'+n,'#ffe23a',36); g.say(g.pick(['ゴール！','すごい！','きまった！'])); g.burst(b.x,130,'rainbow',30); g.sound('win'); g.shake(12); b.remove(); m.ball=null;\nm.size=Math.min(250,m.size+k.grow); g.after(.5,()=>{g.pop(m.dino.x,m.dino.y,'でかく なった','#7dff6a',26);g.sound('boom');g.shake(8);}); if(m.goals===3){g.scene('volcano');g.say('まがおの ままだが おこっている');} if(m.goals>=5&&g.all('egg').length<2){const e=g.add('egg',{x:g.rnd(60,300),y:g.rnd(300,370),size:46,vx:g.pick([-1,1])*(60+m.goals*6),wall:'bounce'}); g.pop(e.x,e.y,'たまご！','#ffffff');} g.after(.9,()=>this.ready(g,k)); },\nmiss(g,k,t){ const m=g.my,b=m.ball; m.fly=false; m.combo=0; g.life--; g.pop(b.x,b.y+30,t,'#ff5a5a',28); g.burst(b.x,b.y,'#ff5a5a',14); g.sound('ng'); g.shake(10); b.remove(); m.ball=null; if(g.life>0)g.after(.9,()=>this.ready(g,k)); },\ndraw(g,k,c){ g.box(40,85,280,135,'#ffffff',5); for(let i=1;i<7;i++)g.sen(40+i*40,88,40+i*40,218,1,'#b9c4d0'); for(let i=1;i<4;i++)g.sen(43,85+i*34,317,85+i*34,1,'#b9c4d0'); g.maru(180,500,5); },\nover(g,k,c){ const m=g.my; if(m.ball&&!m.fly)g.text('↑ はじけ！',180,560,22,'#ffffff'); if(m.combo>1)g.text(m.combo+' れんぞく！',180,260,24,'#ffe23a'); }\n})"},
    {"id": "maguma", "title": "なす、マグマを はしる", "how": "タップで ジャンプ！ 2かい とべる", "scene": "volcano", "pics": {"hero": {"label": "しゅじんこう", "pic": {"b": "nasu", "c": "#cbaaf5", "me": "magao", "kuchi": "o", "ashi": "hoso", "te": "age", "ue": "happa"}}, "dragon": {"label": "おいかける なにか", "pic": {"b": "kubi", "c": "#ffb3cf", "me": "gan", "kuchi": "ha", "ashi": "kin", "te": "age", "ue": "tsuno", "gara": "mizutama"}}, "gem": {"label": "とると とくてん", "pic": {"b": "🍤", "me": "ten", "kuchi": "w", "ashi": "nashi", "te": "nashi"}}, "fire": {"label": "とんでくる くちびる", "pic": {"b": "maru", "c": "#ff9f95", "me": "oko", "kuchi": "kuchibiru", "ashi": "nashi", "te": "nashi"}}, "wing": {"label": "へんしん", "pic": {"b": "hoshi", "c": "rainbow", "me": "kira", "kuchi": "wai", "ashi": "heel", "te": "age"}}}, "knobs": {"speed": {"label": "はしる はやさ", "min": 80, "max": 420, "v": 170}, "jump": {"label": "ジャンプりょく", "min": 350, "max": 1000, "v": 620}, "size": {"label": "しゅじんこうの おおきさ", "min": 24, "max": 120, "v": 56}, "dsize": {"label": "ドラゴンの おおきさ", "min": 60, "max": 300, "v": 130}}, "ideas": ["3だん ジャンプも したい", "おいかける やつに のって とぶ", "こおりの あしばで すべる"], "code": "({\nstart(g,k){ const m=g.my; g.life=3; m.y=360; m.vy=0; m.n=0; m.safe=0; m.fever=0; m.gems=0; m.combo=0; m.dist=0; m.lv=1; m.fire=4; m.p=[{x:0,w:520,y:420}]; m.hero=g.add('hero',{x:150,y:360,size:k.size,keep:true,z:5}); m.d=g.add('dragon',{x:30,y:340,size:k.dsize,keep:true,z:4});\ng.every(14,()=>{ g.add('wing',{x:400,y:g.rnd(180,260),size:48,vx:-k.speed,spin:3}); }); },\ntap(g,k){ const m=g.my; if(m.n>=2)return; m.n++; m.vy=-k.jump*(m.n===2?.85:1); g.sound('jump'); g.burst(150,m.y+k.size*.45,m.n===2?'rainbow':'#ffffff',m.n===2?14:6); if(m.n===2)g.pop(120,m.y,'2だん！','#7dfcff',20); },\nupdate(g,k,dt){ const m=g.my,h=m.hero,half=k.size*.45,sp=k.speed*(1+Math.min(.7,g.t*.012)); m.safe=Math.max(0,m.safe-dt); m.dist+=sp*dt; if(m.dist>30){m.dist-=30;g.score+=m.fever?3:1;}\nfor(const p of m.p)p.x-=sp*dt; m.p=m.p.filter(p=>p.x+p.w>-20); const last=m.p[m.p.length-1]; if(last&&last.x+last.w<420)this.make(g,k,last,sp); if(!last)m.p.push({x:0,w:400,y:420});\nconst before=m.y+half; m.vy+=1600*dt; m.y+=m.vy*dt;\nif(m.fever){ m.fever=Math.max(0,m.fever-dt); m.y+=(260+Math.sin(g.t*6)*30-m.y)*Math.min(1,dt*5); m.vy=0; m.n=0; if(Math.random()<.5)g.burst(130,m.y,'rainbow',1); for(const s of g.all('gem')){s.x+=(150-s.x)*dt*4;s.y+=(m.y-s.y)*dt*4;} if(!m.fever){m.safe=2;m.vy=-500;} }\nelse for(const p of m.p){ if(m.vy>=0&&before<=p.y+6&&m.y+half>=p.y&&150>p.x-14&&150<p.x+p.w+14){ if(m.n>0){g.burst(150,p.y,'#ffcf8a',5); if(150>p.x+p.w-18||150<p.x+8){g.score+=30;g.pop(190,p.y-50,'ギリギリ！ +30','#ffe23a',22);g.sound('pon');}} m.y=p.y-half; m.vy=0; m.n=0; } }\nif(m.y+half>545){ m.y=545-half; m.vy=-Math.max(750,k.jump*1.2); m.n=1; g.burst(150,550,'#ff7a1a',20); if(!m.safe){this.ouch(g,'あちちっ！');} else g.sound('jump'); }\nm.y=Math.max(70,m.y); h.y=m.y; h.size=k.size; h.r=m.n===2?g.t*14:Math.sin(g.t*14)*.12; h.alpha=m.safe>0?.4+Math.abs(Math.sin(g.t*20))*.6:1;\nconst d=m.d; d.size=k.dsize; d.x+=((3-g.life)*28+25+Math.sin(g.t*2)*12-d.x)*dt*3; d.y+=(m.y-30+Math.sin(g.t*5)*14-d.y)*dt*2;\nif(g.t>10){ m.fire-=dt; if(m.fire<=0){ m.fire=Math.max(1.6,4.5-g.t*.05); g.pop(d.x+40,d.y,'ゴオッ！','#ff9f2e',26); g.sound('shot'); g.add('fire',{x:-40,y:g.clamp(m.y,200,400),size:46,vx:140+sp*.4,keep:true,life:6}); } }\nif(m.lv===1&&g.t>30){m.lv=2;g.scene('night');g.say('なぜか よるに なった');g.sound('boom');g.shake(14);}\ng.hits(h,'gem',(a,s)=>{ s.remove(); m.combo++; m.gems++; const n=10*Math.min(10,1+Math.floor(m.combo/4))*(s.y<240?2:1)*m.lv; g.score+=n; g.pop(s.x,s.y,'+'+n,'#7dfcff'); g.burst(s.x,s.y,'#39e6ff',8); g.sound('coin'); });\ng.hits(h,'wing',(a,s)=>{ s.remove(); m.fever=5; g.say('そらを とべ！'); g.sound('pawa'); g.flash('#ffffff'); });\ng.hits(h,'fire',(a,s)=>{ if(m.fever){s.remove();g.score+=50;g.pop(s.x,s.y,'+50','#ff9f2e');g.burst(s.x,s.y,'#ff4a1a',16);g.sound('boom');return;} if(!m.safe){s.remove();this.ouch(g,'ボワッ！');} }); },\nmake(g,k,last,sp){ const m=g.my,air=2*k.jump/1600,hard=Math.min(1,g.t/40); const gap=Math.min(190,sp*air*g.rnd(.45,.6+hard*.3)); const y=g.clamp(last.y+g.int(-60,60),350,470); const p={x:last.x+last.w+gap,w:g.rnd(150-hard*50,250-hard*90),y:y}; m.p.push(p); const top=g.rnd()<.3; for(let i=0;i<3;i++)g.add('gem',{x:p.x-gap/2+(i-1)*42,y:(top?190:y-90)-(i===1?30:0),size:32,vx:-sp}); },\nouch(g,t){ const m=g.my; g.life--; m.safe=2; m.combo=0; g.pop(170,m.y-40,t,'#ff5a5a',30); g.shake(14); g.flash('#ff3d1a'); g.sound('boom'); },\ndraw(g,k,c){ const m=g.my; g.box(-9,545,378,90,'#ff9f95'); for(let i=0;i<5;i++)g.maru(i*88+4,548+Math.sin(g.t*3+i)*6,20,'#ffc37d'); g.text('マグマ（あつい）',180,585,16); for(const p of m.p)g.box(p.x,p.y,p.w,640-p.y,'#ffffff'); },\nover(g,k,c){ const m=g.my; if(g.t<4)g.text('タップ！ もういちどで 2だん！',180,110,20,'#ffffff'); if(m.combo>3)g.text(m.combo+' コンボ',300,90,20,'#7dfcff'); }\n})"});
  return L.map(q => ({ v: 1, by: 'ゲーセン', from: [], ...q }));
})();
if (typeof module !== 'undefined') module.exports = SAMPLES;
