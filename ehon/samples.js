/* みほん。words は話したことば、ai は AI が返す形と同じ */
const E = (e, x, size, act, more) => ({ e, x, size, act, ...more }), F = (s, c, x, size, act, more) => ({ s, c, x, size, act, ...more });
const MIHON = [
  { words: 'あのね、おつきさまがね、ついてきたの。ずーっと ついてきたの。だからね、おうちに いれてあげたの。そしたらね、おふとんで ねちゃったの。ひかってるから、でんき いらないの。', day: '2026-12-31', ai: { title: 'ついてきた おつきさま', cover: { scene: 'night', cast: [E('🌝', 38, 5, 'hop', { at: 'far' }), E('👧', 76, 3, 'hop')] }, pages: [
    { start: 'あのね、おつきさまが', scene: 'night', cast: [E('👧', 70, 4, 'hop'), E('🌝', 26, 3, 'hop', { at: 'sky' })] },
    { start: 'ずーっと ついてきたの', scene: 'town', cast: [E('👧', 78, 3, 'hop'), E('🌝', 40, 4, 'hop', { at: 'far' }), E('🐈', 14, 2, 'shake')] },
    { start: 'だからね、おうちに', scene: 'field', cast: [F('house', '#e8743b', 66, 5, 'shake'), E('🌝', 22, 4, 'grow')] },
    { start: 'そしたらね、おふとんで', scene: 'room', cast: [E('🛏️', 50, 5, 'shake'), E('🌝', 50, 3, 'shake', { at: 'far', to: { e: '🌚' } }), E('💤', 80, 2, 'fly', { at: 'far' })] },
    { start: 'ひかってるから', scene: 'room', cast: [E('💡', 22, 3, 'shake', { at: 'far', to: { e: '🌑' } }), E('🌝', 62, 5, 'grow'), F('star', '#ffdb3a', 50, 1, 'spin', { n: 7, at: 'sky' })] }] } },
  { words: 'でんしゃが おなかすいてね、せんろ たべちゃったの。だから もう はしれないの。でもね、とりさんが いっぱい きて、ひっぱって、おそらの えきに いったの。おべんとう うってた。', day: '2026-12-31', ai: { title: 'おなかが すいた でんしゃ', cover: { scene: 'sky', cast: [E('🚃', 50, 5, 'shake', { at: 'far' }), E('🐦', 50, 1, 'fly', { n: 6, at: 'sky' })] }, pages: [
    { start: 'でんしゃが おなかすいてね', scene: 'town', cast: [E('🚃', 50, 5, 'shake'), E('🍙', 82, 2, 'hop', { at: 'sky' })] },
    { start: 'せんろ たべちゃったの', scene: 'field', cast: [E('🚃', 32, 5, 'grow'), E('🛤️', 80, 3, 'pop')] },
    { start: 'だから もう はしれないの', scene: 'autumn', cast: [E('🚃', 50, 5, 'shake'), E('💧', 84, 2, 'fall', { at: 'far' })] },
    { start: 'でもね、とりさんが', scene: 'field', cast: [E('🐦', 50, 2, 'fly', { n: 12, at: 'sky' }), E('🚃', 50, 4, 'fly')] },
    { start: 'おそらの えきに', scene: 'sky', cast: [E('🚉', 28, 4, 'hop'), E('🚃', 74, 4, 'shake'), E('🐦', 60, 2, 'fly', { n: 3, at: 'sky' })] },
    { start: 'おべんとう うってた', scene: 'sky', cast: [E('🍱', 50, 5, 'pop'), E('🐦', 16, 3, 'hop', { to: { e: '🐤' } }), E('🍡', 86, 2, 'spin')] }] } },
  { words: 'ぞうさんが はっくしょん！ってしたら、おはなが ぜーんぶ とんでって、ママの あたまに のっかって、ママ おはなやさんに なっちゃった。', day: '2026-12-31', ai: { title: 'ぞうさんの はっくしょん', cover: { scene: 'flower', cast: [E('🐘', 40, 5, 'shake'), F('flower', '#ff86b6', 50, 1, 'fly', { n: 8, at: 'sky' })] }, pages: [
    { start: 'ぞうさんが', scene: 'flower', cast: [E('🐘', 36, 5, 'shake'), E('💨', 84, 3, 'pop', { at: 'far' })] },
    { start: 'おはなが ぜーんぶ', scene: 'field', cast: [F('flower', '#ff86b6', 50, 2, 'fly', { n: 9, at: 'sky' }), F('flower', '#74d6ff', 50, 2, 'fly', { n: 8, at: 'ground' })] },
    { start: 'ママの あたまに', scene: 'town', cast: [E('👩', 50, 5, 'shake'), F('flower', '#ffdb3a', 50, 2, 'fall', { n: 3, at: 'far' })] },
    { start: 'ママ おはなやさんに', scene: 'town', cast: [E('👩', 34, 4, 'hop'), E('💐', 72, 4, 'pop'), F('flower', '#a56bea', 50, 1, 'spin', { n: 8, at: 'front' })] }] } }
];
if (typeof module !== 'undefined') module.exports = MIHON;
