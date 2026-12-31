/* みほん。words は「こう話すと、こうなる」の例 */
const MIHON = [
  { words: 'おはなばたけに いって、いっぱい おはなを つんで、あなを ほって うめて、トントンして、ずーっと まって、ハロウィンに なったら あけるの', r: { title: 'おはなの たからばこ', scene: 'flower', deco: [{ e: '🌳' }], hero: { e: '🐰' }, steps: [
    { k: 'choose', key: 'hana', multi: true, text: 'なにいろの おはな？', options: [['#74d6ff', 'みずいろ'], ['#ff86b6', 'ピンク'], ['#ffdb3a', 'きいろ'], ['#2b2533', 'くろ'], ['#a56bea', 'むらさき'], ['rainbow', 'にじいろ']].map(([c, label]) => ({ s: 'flower', c, label })) },
    { k: 'collect', text: 'いっぱい つもう！', items: [{ use: 'hana' }], n: 20, friends: [{ e: '👧' }, { e: '🐻' }] },
    { k: 'tap', text: 'あなを ほろう！', target: { s: 'mound' }, after: { s: 'hole' }, tool: { e: '⛏️' }, n: 6 },
    { k: 'put', text: 'おはなを うめよう！', into: { s: 'hole' }, bag: true },
    { k: 'tap', text: 'トントン！', target: { s: 'hole' }, after: { s: 'mound' }, tool: { e: '✋' }, n: 6 },
    { k: 'wait', text: 'ずーっと まつよ', target: { s: 'mound' }, n: 300, unit: 'にん', label: 'おきゃくさん', scenes: ['flower', 'field', 'autumn', 'spooky'] },
    { k: 'open', text: 'ハロウィンだ！ あけよう！', target: { s: 'mound' }, after: { e: '🎃' }, scene: 'spooky' }], end: { text: 'おはなが いっぱい！', fx: 'petals', items: [{ e: '🎃' }, { e: '👻' }] } } },
  { words: 'きょうりゅうに プリンを あげて、おっきくなって、うちゅうに いくの', r: { title: 'プリンきょうりゅう', scene: 'volcano', deco: [{ e: '🌴' }], hero: { e: '🦖' }, steps: [
    { k: 'catch', text: 'プリンを あつめよう！', items: [{ e: '🍮' }], into: { e: '🍽️' }, n: 8 },
    { k: 'put', text: 'はい、あーん！', into: { e: '🦖' }, bag: true },
    { k: 'grow', text: 'おっきく なあれ！', target: { e: '🦖' } },
    { k: 'tap', text: 'ロケットを うごかそう！', target: { e: '🚀' }, tool: { e: '🔧' }, n: 6, scene: 'night' },
    { k: 'chase', text: 'うちゅうで ほしを つかまえよう！', items: [{ s: 'star', c: '#ffdb3a' }, { s: 'star', c: 'rainbow' }], n: 6, scene: 'space' }], end: { text: 'うちゅうに ついたよ！', fx: 'stars', items: [{ e: '🚀' }, { e: '🍮' }, { e: '🪐' }] } } },
  { words: 'どろんこの ぞうさんを あらって、パンケーキ つんで たべる', r: { title: 'ぴかぴか ぞうさん', scene: 'forest', deco: [{ e: '🌳' }, { e: '🌲' }], hero: { e: '🐘' }, steps: [
    { k: 'rub', text: 'ゴシゴシ あらおう！', target: { e: '🐘' }, tool: { e: '🧽' }, n: 10 },
    { k: 'stack', text: 'パンケーキを つもう！', items: [{ e: '🥞' }], into: { e: '🍽️' }, n: 6, scene: 'sweets' },
    { k: 'put', text: 'いただきまーす！', items: [{ e: '🥞' }, { e: '🍓' }], into: { e: '🐘' }, n: 8 }], end: { text: 'おなか いっぱい！', fx: 'hearts', items: [{ e: '🥞' }, { e: '🍓' }] } } },
  { words: 'うみで おさかな つかまえて、くじらさんの おなかから たからばこが でてくる', r: { title: 'くじらの たからばこ', scene: 'under', deco: [{ e: '🪸' }, { e: '🐚' }], hero: { e: '🧜‍♀️' }, steps: [
    { k: 'chase', text: 'おさかなを つかまえよう！', items: [{ e: '🐟' }, { e: '🐠' }, { e: '🐡' }], n: 7 },
    { k: 'put', text: 'くじらさんに あげよう！', into: { e: '🐳' }, bag: true },
    { k: 'tap', text: 'くじらさん、くしゃみ でそう！', target: { e: '🐳' }, tool: { e: '🪶' }, n: 6 },
    { k: 'open', text: 'たからばこが でてきた！', target: { s: 'gift', c: '#f3b71b' }, after: { e: '👑' }, n: 3 }], end: { text: 'たからもの みーつけた！', fx: 'confetti', items: [{ e: '👑' }, { e: '💎' }] } } }
];
if (typeof module !== 'undefined') module.exports = MIHON;
