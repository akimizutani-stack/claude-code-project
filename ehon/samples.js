/* みほん。words は話したことば、ai は AI が返す形と同じ */
const MIHON = [
  { words: 'あのね、おつきさまがね、ついてきたの。だからね、おうちに いれてあげたの。ひかってるから、でんき いらないの。', ai: { title: 'ぽよん、ぽよん、おつきさま', cover: { scene: 'night', cast: [{ e: '🌝', x: 38, at: 'far', size: 5, act: 'hop' }, { e: '👧', x: 78, size: 3, act: 'hop' }] }, pages: [
    { text: 'よるの かえりみち。うしろから、ぽよん、ぽよん。だれの あしおと？', scene: 'night', cast: [], play: { k: 'dark', items: [{ e: '🌝' }] }, after: '《おつきさまがね、ついてきたの》！' },
    { text: 'はしっても、ぽよん。まがっても、ぽよん。', scene: 'evening', cast: [{ e: '👧', x: 90, size: 2, act: 'hop' }], play: { k: 'chase', items: [{ e: '🌝' }], n: 1 }, after: 'つかまえた！ ちょっと つめたくて、もちもち。' },
    { text: 'ぐうう。おつきさまの おなかが なりました。なにを あげる？', scene: 'evening', cast: [], play: { k: 'pick', key: 'tabe', options: [{ e: '🍙', label: 'おにぎり' }, { e: '🍮', label: 'プリン' }, { e: '🍜', label: 'ラーメン' }, { e: '🥞', label: 'ホットケーキ' }] }, after: '{tabe}に きまり！' },
    { text: '「{tabe}、もっと ちょうだい。もっと もっと」', scene: 'evening', cast: [{ e: '👧', x: 8, size: 2, act: 'hop' }], play: { k: 'give', items: [{ use: 'tabe' }], target: { e: '🌝' }, n: 5 }, after: 'あれ？ さっきより、まるい。' },
    { text: 'もぐもぐ、ぷくー。もぐもぐ、ぷくーーー。', scene: 'night', cast: [], play: { k: 'grow', target: { e: '🌝' }, n: 6 }, after: 'たいへん！ ドアから はいらない！' },
    { text: 'おーい、みんな きて！ せーので おすよ。', scene: 'night', cast: [], play: { k: 'parade', items: [{ e: '🐶' }, { e: '🐱' }, { e: '👵' }, { e: '👧' }], n: 8 }, after: 'すぽーーん！《おうちに いれてあげたの》。' },
    { text: '《ひかってるから、でんき いらないの》。', scene: 'room', cast: [{ e: '🌝', x: 12, at: 'far', size: 3, act: 'grow' }], play: { k: 'more', items: [{ s: 'star', c: '#ffdb3a' }], n: 6 }, after: 'となりの おうちも、でんきを けしました。' },
    { text: 'でも、そらは まっくら。ほしたちが さがしに きました。', scene: 'room', cast: [], play: { k: 'find', items: [{ e: '🌝' }], behind: [{ e: '🛏️' }, { e: '🧺' }, { e: '🛋️' }, { e: '🚪' }] }, after: '「おつきさま、みーつけた」' },
    { text: 'おつきさまは かえりました。ポケットに、{tabe}を ひとつ いれて。', scene: 'night', cast: [{ e: '👧', x: 22, size: 3, act: 'hop' }, { e: '🌝', x: 70, at: 'sky', size: 4, act: 'shake' }], after: 'あしたの よるも、うしろから…… ぽよん。' }], ask: 'つぎの よるは、だれが ついてくる？' } },
  { words: 'でんしゃが おなかすいてね、せんろ たべちゃったの。だから とりさんが ひっぱって、おそらの えきに いったの。', ai: { title: 'せんろを たべた でんしゃ', cover: { scene: 'sky', cast: [{ e: '🚃', x: 50, at: 'far', size: 5, act: 'shake' }, { e: '🐦', x: 50, at: 'sky', size: 1, n: 6, act: 'fly' }] }, pages: [
    { text: 'ぐうううう。まちじゅうに ひびく、へんな おと。', scene: 'town', cast: [{ e: '👴', x: 8, size: 2, act: 'hop' }], play: { k: 'wake', target: { e: '🚃' }, n: 4 }, after: '《でんしゃが おなかすいてね》！' },
    { text: 'おきゃくさんが、おべんとうを くれました。', scene: 'town', cast: [], play: { k: 'give', items: [{ e: '🍱' }, { e: '🍙' }], target: { e: '🚃' }, n: 6 }, after: 'ぺろり。でも、まだ ぐうう。' },
    { text: 'がり。がりがり。がりがりがり！', scene: 'field', cast: [], play: { k: 'rub', items: [{ e: '🛤️' }], target: { e: '🚃' } }, after: '《せんろ たべちゃったの》。あじは、チョコ。' },
    { text: 'これじゃ はしれない。だれに ひっぱって もらう？', scene: 'autumn', cast: [], play: { k: 'pick', key: 'tori', options: [{ e: '🐦', label: 'ことり' }, { e: '🐧', label: 'ペンギン' }, { e: '🦉', label: 'ふくろう' }, { e: '🐔', label: 'にわとり' }] }, after: '「{tori}さーん！」' },
    { text: '{tori}が きた。また きた。まだ くる！', scene: 'autumn', cast: [], play: { k: 'parade', items: [{ use: 'tori' }], n: 9 }, after: '《とりさんが ひっぱって》…… ふわり。' },
    { text: 'くもが もくもく。まえが みえないよ。', scene: 'sky', cast: [], play: { k: 'rub', items: [{ e: '☁️' }], target: { e: '🚉' } }, after: 'ゴトン。ついたのは、《おそらの えき》。' },
    { text: 'うっているのは、にじの べんとう。ひとつ ください。もう ひとつ。', scene: 'sky', cast: [{ e: '🚃', x: 80, size: 3, act: 'grow' }], play: { k: 'more', items: [{ e: '🍱' }, { e: '🌈' }], n: 7 }, after: 'でんしゃは 100こ たべました。' },
    { text: 'かえりは どうする？ にじを のばして、のばして……', scene: 'sky', cast: [], play: { k: 'grow', target: { e: '🌈' }, n: 6 }, after: 'しゅーーーっ！ すべりだいの できあがり。' },
    { text: 'つぎの あさ。えきに はりがみが ありました。', scene: 'town', cast: [{ e: '🚃', x: 14, size: 2, act: 'shake' }], play: { k: 'wake', target: { e: '📜' }, n: 3 }, after: '「せんろを たべないで ください。えきちょう」' }], ask: 'でんしゃは つぎに なにを たべちゃう？' } },
  { words: 'ぞうさんが はっくしょん！ってしたら、おはなが ぜーんぶ とんでって、ママの あたまに のっかって、ママ おはなやさんに なっちゃった。', ai: { title: 'はっ、はっ、はっくしょん！', cover: { scene: 'flower', cast: [{ e: '🐘', x: 42, size: 5, act: 'shake' }, { s: 'flower', c: '#ff86b6', x: 50, at: 'sky', size: 1, n: 8, act: 'fly' }] }, pages: [
    { text: 'ぞうさんの はなに、ちょうちょが とまりました。むず。むずむず。', scene: 'flower', cast: [{ e: '🦋', x: 84, size: 2, act: 'fly' }], play: { k: 'wake', target: { e: '🐘' }, n: 5 }, after: '《はっくしょん！》' },
    { text: 'ぼうしが とんだ。かんばんも とんだ。ほかには なにが とんだ？', scene: 'town', cast: [], play: { k: 'pick', key: 'tobu', options: [{ e: '🐄', label: 'うしさん' }, { e: '🚌', label: 'バス' }, { e: '🍕', label: 'ピザ' }, { e: '🛁', label: 'おふろ' }] }, after: '{tobu}も とんだー！' },
    { text: '《おはなが ぜーんぶ とんでって》、{tobu}も くるくる。', scene: 'sky', cast: [], play: { k: 'more', items: [{ s: 'flower', c: '#ff86b6' }, { s: 'flower', c: '#74d6ff' }, { s: 'flower', c: '#ffdb3a' }, { use: 'tobu' }], n: 7 }, after: 'まちには、はっぱ 1まいも のこっていません。' },
    { text: 'どこへ いったの？ くらく なってきたよ。', scene: 'night', cast: [], play: { k: 'dark', items: [{ e: '👩' }, { s: 'flower', c: '#ff86b6' }] }, after: 'いた！《ママの あたまに のっかって》る！' },
    { text: 'まだ のる。まだまだ のる。', scene: 'field', cast: [], play: { k: 'give', items: [{ s: 'flower', c: '#ff86b6' }, { s: 'flower', c: '#ffdb3a' }, { s: 'flower', c: '#74d6ff' }], target: { e: '👩' }, n: 7 }, after: 'ママは、いいにおいの やまに なりました。' },
    { text: '「ひとつ くださいな」「わたしにも」「ぶーん」', scene: 'town', cast: [], play: { k: 'parade', items: [{ e: '🐰' }, { e: '🐻' }, { e: '🐝' }, { e: '👴' }], n: 8 }, after: '《ママ おはなやさんに なっちゃった》。' },
    { text: 'さいごの おきゃくさんは、ぞうさん。', scene: 'town', cast: [{ e: '👩', x: 10, size: 2, act: 'hop' }], play: { k: 'give', items: [{ e: '💐' }], target: { e: '🐘' }, n: 3 }, after: 'くんくん。くんくん。……むず。' },
    { text: 'ママ、にげて！', scene: 'town', cast: [{ e: '👩', x: 90, size: 2, act: 'shake' }], play: { k: 'wake', target: { e: '🐘' }, n: 6 }, after: 'はっ…… はっ……' }], ask: 'つぎの くしゃみで、なにが とんでいく？' } }
];
if (typeof module !== 'undefined') module.exports = MIHON;
