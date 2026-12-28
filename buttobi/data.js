/* キャラクター・ワザ・ステージの データ */
const EL={ // 属性：名前, 色, 明るい色, 効果, 超ワザの名前
  fire:['炎','#ff5a1f','#ffd34d','やけど：少しずつ ヒートが上がる','メガトン・バーナー'],
  water:['水','#1d8df0','#a5e6ff','おし流す：横に強く ふっとばす','タイダル・クラッシュ'],
  bolt:['雷','#f5b800','#fff59a','しびれ：相手が 長く動けない','サンダー・パレード'],
  leaf:['草','#3fae3a','#c9f27a','すいとり：自分のヒートが 下がる','ジャイアント・フォレスト'],
  ice:['氷','#38c3d9','#e2fbff','こごえ：相手が おそくなる','アブソリュート・ブリザード'],
  dark:['闇','#7a3cc9','#e0a8ff','ドレイン：相手の超ゲージを うばう','エンドレス・ナイト'],
  light:['光','#ff9ec4','#fff3d1','かがやき：超ゲージが たまりやすい','スターライト・フィナーレ'],
  rock:['岩','#a8693a','#f0c896','くだく：バリアを 大きくけずる','グランド・メテオ'],
  wind:['風','#17b890','#c8ffe9','まい上げ：上に強く ふっとばす','ギガ・サイクロン'],
  steel:['鋼','#6d7f99','#dfe9f7','おもい一撃：ダメージが 少し高い','フルメタル・キャノン']};
const STAT=['パワー','スピード','ジャンプ','おもさ','わざ'];
const STATD=['なぐる力','走る速さ','とぶ高さ','ふっとびにくさ','波動・魔法・バリア'];
const WAVE={ball:['波動弾','まっすぐ飛ぶ。ためると大きくなる'],wide:['三日月波','相手をつらぬく 広い波'],boom:['もどり波','ブーメランのように もどってくる'],spread:['三連波','3つに分かれて 飛ぶ'],bounce:['はずみ弾','地面で バウンドする'],home:['追いかけ弾','相手を 追いかける'],roll:['地走り','地面を すべっていく'],beam:['ビーム波','一瞬で とどく 光線']};
const MAGIC={pillar:['ふき上げ柱','相手の足元から 柱が出る'],meteor:['星おとし','空から 3つ ふってくる'],nova:['大ばくはつ','自分のまわりを ふきとばす'],dash:['突進アタック','猛スピードで 体当たり'],trap:['しかけ爆弾','ふむと ドカン！'],tornado:['たつまき','進みながら 何回も当たる'],cool:['クールダウン','自分の ヒートを下げる'],blink:['瞬間移動','相手の うしろに出て こうげき'],gravity:['引きよせ玉','相手を すいこんで ばくはつ']};
/* 名前,属性,頭,かざり,背中,武器,目,体の色,アクセント,顔の色,[パワー,スピード,ジャンプ,おもさ,わざ],波動,魔法,紹介 */
const CH=[
['ゴウタ','fire','round','band','scarf','fist','angry','#e8402a','#ffd034','#f0b48a',[8,7,7,7,6],'ball','dash','まっすぐ勝負の 熱血ファイター'],
['ミルカ','light','round','wiz','cape','staff','dot','#6a4bd0','#ff9ec4','#ffd9bd',[4,7,8,5,11],'home','meteor','星をあやつる 見習い魔法つかい'],
['ドンロク','rock','square','crystal','none','fist','sleepy','#a8693a','#ffb347','#c98f5c',[11,3,5,12,4],'roll','pillar','のんびり屋の 岩石巨人'],
['モコリ','leaf','cloud','leaf','none','fist','dot','#fff4dc','#6cc04a','#5b4636',[5,6,8,6,7],'bounce','cool','ふわふわ毛の 草原のヒツジ'],
['ハネマル','wind','round','hawk','wing','fist','dot','#2fa8e0','#ffc420','#ffe9a8',[5,9,11,4,5],'wide','dash','空がだいすきな 小鳥のチャンプ'],
['タケゾー','leaf','tall','ninja','none','spear','angry','#4f9a3b','#e6d36a','#e8c49a',[7,7,7,6,6],'spread','pillar','竹やりの 達人'],
['ハチベエ','bolt','round','ant','wing','spear','angry','#ffc61a','#33260f','#ffd95c',[6,9,9,3,6],'home','blink','チクッとさす 蜂の用心棒'],
['ツムジ','wind','round','hood','scarf','claw','visor','#138f78','#f2fff8','#e0b48c',[6,11,9,4,7],'boom','tornado','つむじ風の しのび'],
['カブトウ','leaf','wide','beetle','shell','sword','glow','#6b3a1d','#ffb021','#8a5230',[11,6,7,11,6],'wide','dash','森の王者 カブト侍'],
['ボルタン','steel','square','bolt','none','wrench','one','#8fa3bd','#ff6a3c','#cfdcec',[8,5,6,9,6],'ball','trap','工場うまれの ポンコツロボ'],
['カマドン','fire','wide','chimney','none','fist','glow','#4a4350','#ff7a1f','#5d5566',[10,3,4,12,6],'bounce','nova','おなかで 火をもやす かまど'],
['ヒバチ','fire','round','cat','tail','claw','angry','#ff7a2e','#ffe066','#ffb366',[6,11,9,4,6],'spread','dash','しっぽが燃える 火ネコ'],
['ネジロー','steel','drop','none','jet','drill','visor','#d9a441','#4a5a78','#e9eef6',[9,6,7,8,5],'roll','dash','どこでもほる ドリル野郎'],
['ドロリ','fire','cloud','none','none','fist','sleepy','#c92b1a','#ffb52e','#ff6a2b',[7,4,6,10,8],'bounce','trap','ドロドロ マグマのおばけ'],
['ゴウカ将軍','fire','square','helm','cape','hammer','angry','#9d1d24','#ffcf4a','#d98d62',[13,5,6,12,6],'beam','nova','炎の工場を しきる 大将軍'],
['プクル','water','round','spikes','none','fist','dot','#ffb84a','#fff2c9','#ffce73',[6,5,8,8,8],'bounce','nova','おこると ふくらむ フグ'],
['イカリ丸','water','round','pirate','cape','anchor','angry','#26427a','#e8493c','#d99e72',[10,5,6,10,4],'boom','tornado','いかりを ふり回す 海の男'],
['シズク','water','drop','none','none','staff','dot','#39a9f2','#d9f6ff','#a8e2ff',[4,8,8,5,11],'home','cool','しずくから 生まれた 精霊'],
['カニバサ','water','wide','ant','none','claw','angry','#e2473a','#ffd9a0','#ff7a5c',[9,8,5,9,4],'roll','pillar','横歩きの スピードスター'],
['デンキン','bolt','tall','fin','tail','fist','sleepy','#2c4a5e','#ffe23d','#4b7a8c',[6,8,7,6,9],'beam','trap','深海の 電気うなぎ'],
['ナギサ王','water','round','crown','cape','spear','glow','#0f6f8f','#ffd75e','#8fd6c4',[10,7,8,9,10],'wide','tornado','海の底の 王さま'],
['ユキベエ','ice','round','cap','scarf','fist','dot','#f4fbff','#e8493c','#ffffff',[6,5,7,9,8],'ball','meteor','ころがって 大きくなる 雪の子'],
['シロガ','ice','round','cat','tail','claw','angry','#c9d9ea','#3f6fb0','#eef5fc',[8,11,8,5,5],'wide','dash','ふぶきを かける 白オオカミ'],
['ツララ','ice','drop','pony','scarf','sword','sleepy','#4fc4e0','#ffffff','#ffe0cc',[8,8,8,5,7],'spread','blink','氷の刀の 剣士'],
['ペンゾウ','ice','round','cap','wing','fan','sleepy','#2e3f63','#ffb02e','#ffffff',[9,5,5,10,6],'roll','cool','温泉ずきの おやじペンギン'],
['ガンセツ','ice','square','crystal','none','fist','glow','#7fb4d6','#e8fbff','#b6def2',[12,3,5,13,5],'bounce','pillar','氷山から 生まれた 巨人'],
['グレイシャ','ice','tall','crystal','cape','staff','sleepy','#5a6fd1','#d8fbff','#e6ecff',[7,8,9,7,13],'beam','gravity','氷の峰の 女王'],
['ネオン','bolt','round','hair','jet','fist','visor','#ff2f8e','#30f0d8','#c98a64',[6,11,8,5,7],'beam','dash','夜の街の スケーター'],
['ゴロスケ','bolt','cloud','horn','none','hammer','angry','#5d6f95','#ffd92e','#dfe7f5',[9,5,8,8,7],'ball','meteor','太鼓をたたく かみなり雲'],
['ドローニ','steel','wide','prop','jet','none','one','#e9eef6','#ff5a5a','#3a4663',[4,8,12,4,9],'home','trap','ゆうびん配達の ドローン'],
['スパーナ','steel','round','goggle','jet','wrench','dot','#ff8a1f','#3d6ea8','#ffd2a6',[8,7,7,7,8],'bounce','trap','なんでも直す 天才メカニック'],
['テツマル','steel','round','helm','none','fist','visor','#56657d','#9fe04a','#8797b0',[11,4,4,13,5],'roll','nova','ころがる 鉄球ロボ'],
['オメガギア','steel','square','gear','jet','drill','glow','#3a3f5c','#ff3d6e','#79839f',[12,7,7,12,9],'beam','gravity','雷の都市の 守護マシン'],
['ユラリ','dark','drop','none','none','none','sleepy','#e9dcff','#8d5be0','#f5efff',[4,8,11,3,10],'home','blink','いたずらずきの ゆうれい'],
['パンプ卿','dark','pump','leaf','cape','scythe','glow','#4b2a6b','#ff8a1f','#ff8a1f',[8,6,7,8,8],'bounce','trap','かぼちゃ頭の 紳士'],
['コウモ','dark','round','longear','bat','claw','angry','#5b3a8c','#ff6f91','#8d6bbf',[6,10,11,4,6],'boom','tornado','さかさまで ねむる コウモリ'],
['ホネスケ','dark','skull','none','scarf','sword','skull','#f3ecd9','#d93b4a','#fffaf0',[8,8,8,5,7],'boom','pillar','バラバラでも 元気な ガイコツ'],
['クロネ','dark','round','catwiz','tail','staff','dot','#2f2645','#c56bff','#4a3c69',[4,9,9,5,11],'spread','gravity','占いが得意な 黒ネコ'],
['ヨミノ伯爵','dark','tall','slick','bat','sword','sleepy','#2a1838','#d92e5a','#d9d3ee',[10,9,10,8,10],'wide','blink','夜の屋敷の 主人'],
['サボテ','leaf','tall','flower','none','fist','dot','#3e9b57','#ff6fa5','#57b56e',[8,5,6,9,7],'spread','nova','さわると いたい サボテン'],
['スナメ','rock','round','hood','scarf','claw','visor','#d9a860','#7a3f2a','#c98d5a',[7,10,8,5,7],'roll','blink','砂にもぐる 盗賊'],
['マキマキ','light','tall','wrap','scarf','fist','one','#efe2bd','#3fb8a5','#f7eed2',[7,6,7,8,8],'boom','gravity','ほうたいが 長すぎる ミイラ'],
['スカラ','rock','wide','horn','shell','fist','angry','#2f7a86','#ffcc33','#3f97a3',[9,7,6,11,4],'roll','dash','玉をころがす 黄金虫'],
['ジンライ','wind','round','turban','none','fan','angry','#1a7fc4','#ffc93d','#59b8e6',[7,7,10,7,9],'wide','tornado','ランプから出た 風の魔人'],
['ファラード','light','square','pharaoh','cape','staff','glow','#d9a01f','#2456a6','#c98a50',[10,7,8,10,12],'beam','meteor','黄金の遺跡の 大王'],
['セイラ','light','round','halo','wing','sword','dot','#fdfdff','#ffc23d','#ffe2c9',[8,9,11,5,9],'wide','cool','天空の城の 騎士'],
['ホシマル','light','star','none','none','fist','dot','#ffd12e','#ff6f61','#ffd12e',[8,8,10,7,9],'bounce','meteor','流れ星の いたずらっこ'],
['リュウガ丸','fire','round','horn','bat','fist','angry','#1f9e6b','#ffb02e','#33c089',[11,8,9,9,8],'beam','dash','天空にすむ 小さな竜'],
['カゲロウ','dark','round','ninja','scarf','sword','glow','#1c1b2e','#ff3355','#2b2a44',[10,12,10,6,9],'boom','blink','正体不明の 影の剣士'],
['ブットビ大王','bolt','wide','crown','cape','drill','angry','#c22e8f','#ffe23d','#f5a35c',[14,8,9,14,12],'beam','gravity','世界中の戦士を あつめた 大王'],
].map((a,id)=>({id,name:a[0],el:a[1],head:a[2],top:a[3],back:a[4],wpn:a[5],eye:a[6],c1:a[7],c2:a[8],skin:a[9],base:a[10],wave:a[11],magic:a[12],desc:a[13]}));
/* ワールド：空の色, 台の色, 足場 [x, 高さ, 幅, 動く幅] */
const WORLDS=[
{n:'そよかぜ草原',s:'大王の手下が 草原をあらしている！',sky:['#38b6f0','#d8f6d0'],far:'#8fd8a0',mid:'#4fb46a',top:'#6cc93f',dirt:'#8a5a34',kind:'hill',hw:430,pl:[[-220,130,190],[220,130,190],[0,250,190]]},
{n:'マグマ工場',s:'炎の工場で 武器が作られている！',sky:['#5a1430','#ff8a3c'],far:'#8c2a35',mid:'#5a1d30',top:'#ffb02e',dirt:'#4b3a48',kind:'factory',hw:400,pl:[[0,140,240]]},
{n:'しんかい神殿',s:'海の底の神殿に 王さまがいるらしい。',sky:['#04437a','#1fb5c2'],far:'#0f7f9c',mid:'#0a5a80',top:'#f2d7a0',dirt:'#3f7d8c',kind:'reef',hw:450,pl:[[-250,120,170],[250,120,170]]},
{n:'こおりの峰',s:'さむい！ でも ここをこえれば 都市だ。',sky:['#4a62c9','#f7c9e0'],far:'#b9cdf2',mid:'#8aa6e0',top:'#ffffff',dirt:'#7fa6d9',kind:'peak',hw:400,pl:[[0,150,200,190]]},
{n:'かみなり都市',s:'機械の街が 大王に のっとられた！',sky:['#281a5e','#f05a94'],far:'#5a2f8c',mid:'#371f66',top:'#30dcc8',dirt:'#3b3566',kind:'city',hw:420,pl:[[-210,150,170],[210,150,170]]},
{n:'ゆうれい屋敷',s:'だれもいないはずの 屋敷から 笑い声が…',sky:['#2b1546','#a34a8c'],far:'#5b2d73',mid:'#351a4d',top:'#9a7bd1',dirt:'#4a3560',kind:'house',hw:380,pl:[[-190,120,160],[190,200,160]]},
{n:'さばくの遺跡',s:'黄金の遺跡に 伝説の王が ねむる。',sky:['#f07a2e','#ffe5a3'],far:'#e8a85a',mid:'#c97f3a',top:'#ffe08a',dirt:'#b56f36',kind:'pyramid',hw:460,pl:[[0,130,300],[0,260,150]]},
{n:'てんくうの城',s:'ついに大王の城！ さいごの戦いだ！',sky:['#5b7bf0','#ffd1dc'],far:'#ffffff',mid:'#ffe6ef',top:'#ffd75e',dirt:'#e3b6d8',kind:'sky',hw:420,pl:[[-240,150,150,80],[240,150,150,80],[0,270,170]]}];
/* アドベンチャーの 全47ステージ */
const NODES=[];{let id=3;for(let w=0;w<8;w++)for(let n=0;n<(w<7?6:5);n++){const boss=n===(w<7?5:4),p=id-1;
  const kind=boss?'boss':n===2?'duo':n===3||(w>1&&n===4)?'relay':'solo';
  NODES.push({i:NODES.length,w,n,id,boss,kind,lv:Math.min(9,1+w+(boss?1:0)),teams:kind==='duo'?[[id],[p<3?3:p]]:kind==='relay'?[[p,id]]:boss?[[id,id]]:w>3?[[id,id]]:[[id]]});id++}}
const KIND={solo:'1対1',duo:'2体が同時に出てくる',relay:'リレー：次々に出てくる',boss:'ボス戦：でかくて 重い！'};
