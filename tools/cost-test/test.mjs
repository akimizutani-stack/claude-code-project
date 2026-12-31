// 1行に1つ、子どもの言葉を書いた words.txt を読み、レシピ作りの費用と成功率を測る。
//   node test.mjs                     件数の確認だけ（お金はかからない）
//   node test.mjs --yes --max=3       実際にAPIを呼ぶ。合計が3ドルを超えたら止まる
//   --model=claude-haiku-5-5          ほかのモデルで測る
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), here = new URL('.', import.meta.url);
const Asobi = require('../../oyako/engine.js'), Tanomi = require('../../oyako/prompt.js');
const opt = (n, d) => process.argv.find(a => a.startsWith(`--${n}=`))?.split('=')[1] ?? d;
const PRICE = { 'claude-opus-5-6': [4, 20], 'claude-sonnet-5-6': [2, 10], 'claude-haiku-5-5': [.1, .5] }; // ドル / 100万トークン
const model = opt('model', 'claude-sonnet-5-6'), max = Number(opt('max', 3)), yen = Number(opt('yen', 150));
const words = fs.readFileSync(new URL('words.txt', here), 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
if (!PRICE[model] || !(max > 0)) { console.error('model か max の指定が正しくありません'); process.exit(1); }
console.log(`${words.length}件 / ${model} / 上限 ${max}ドル / 頼む文 ${Tanomi.make(words[0]).length}文字`);
if (!process.argv.includes('--yes')) { console.log('確認だけです。実際に測るには --yes を付けます（お金がかかります）。'); process.exit(0); }

const { default: Anthropic } = await import('@anthropic-ai/sdk');
const client = new Anthropic(), fallback = model !== 'claude-haiku-5-5', rows = []; let total = 0;
for (const w of words) {
  if (total >= max) { console.log('上限に達したので止めました'); break; }
  const t = Date.now(), row = { words: w, ok: false };
  try {
    const m = await client.beta.messages.create({
      model, max_tokens: 8000, output_config: { effort: 'low' }, messages: [{ role: 'user', content: Tanomi.make(w) }],
      ...(fallback ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {})
    });
    const u = m.usage, [i, o] = PRICE[model]; row.usd = (u.input_tokens * i + u.output_tokens * o) / 1e6; row.in = u.input_tokens; row.out = u.output_tokens; row.stop = m.stop_reason;
    if (m.stop_reason === 'end_turn') { const s = m.content.filter(b => b.type === 'text').map(b => b.text).join(''); row.recipe = Asobi.clean(JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1))); row.ok = !!row.recipe; }
  } catch (e) { row.error = e.message; if (e.status === 401 || e.status === 403 || /authentication/.test(e.message)) { console.error('APIキーを確認してください'); process.exit(1); } }
  row.sec = (Date.now() - t) / 1000; total += row.usd || 0; rows.push(row);
  console.log(`${row.ok ? '○' : '×'} ${row.sec.toFixed(1)}秒 ${((row.usd || 0) * yen).toFixed(1)}円 ${row.recipe?.title ?? row.error ?? row.stop}`);
}
fs.mkdirSync(new URL('out/', here), { recursive: true }); fs.writeFileSync(new URL(`out/${model}.json`, here), JSON.stringify(rows, null, 1));
const good = rows.filter(r => r.ok).length; console.log(`1回で使えた ${good}/${rows.length}、平均 ${(total * yen / (rows.length || 1)).toFixed(1)}円、合計 ${(total * yen).toFixed(0)}円`);
