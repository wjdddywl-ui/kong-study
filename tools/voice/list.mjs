// 앱이 말하는 모든 글을 모은다. node tools/voice/list.mjs [판 수] > 목록.json
import { readFileSync, readdirSync } from 'node:fs';
import { makeRound, lessonsOf, subjects } from '../../js/subjects/index.js';
import { CONS, VOWS, byLetter } from '../../js/subjects/hangul.js';
import { LETTER_WORD } from '../../js/subjects/english.js';
import { compose, range, sino } from '../../js/util.js';
import { ITEMS, FORMS } from '../../js/character.js';
import { split } from '../../js/voice.js';

export function collect(rounds = 300) {
  const found = new Map();
  const add = (x, pack) => { for (const s of [x].flat(9)) if (s) { const ko = typeof s === 'string' ? s : s.ko, en = s.en; if (ko || en) for (const k of split(en ?? ko, en ? 'en' : 'ko')) if (!found.has(k)) found.set(k, pack); } };
  // 화면에서 하는 말: 작은따옴표 글은 그대로, 바뀌는 글은 아래에 적는다
  const dir = new URL('../../js/screens/', import.meta.url);
  for (const f of readdirSync(dir)) for (const line of readFileSync(new URL(f, dir), 'utf8').split('\n'))
    if (/say|talk|miss\(|PRAISE|HMM/.test(line)) for (const [, t] of line.matchAll(/'([^'<$]*[가-힣][^'<$]*)'/g)) add(t, 'base');
  for (const n of range(2, 6)) add(`${n}단계가 열렸어! 눌러 볼까?`, 'base'), add(`${n}단계가 열렸어!`, 'base');
  for (const s of Object.values(subjects)) add(`${s.name} 나라에 왔어!`, 'base');
  for (const f of FORMS) add(`와! ${f.name}가 됐어!`, 'base');
  for (const i of ITEMS) add([`${i.name}! 예쁘지?`, `선물이야! ${i.name}!`], 'base');
  for (const sub of Object.keys(subjects)) for (const n of range(1, 6)) {
    const L = lessonsOf(sub, n);
    for (const p of L) for (const s of p.slides) add([s.say, s.lead], sub);
    for (let r = 0; r < rounds; r++) for (const q of makeRound(sub, n, r % (L.length + 1) === L.length ? null : r % (L.length + 1))) {
      add([q.say, q.after, q.phrase, Object.values(q.names || {})], sub);
      if (q.type === 'tiles') add(q.tiles.map(t => q.font === 'en' ? { en: t } : q.names[t] || `${t}.`), sub);
      for (const c of q.choices || []) { add(c.say, sub); if (q.why) { const w = q.why(c); add([w.mine?.say, w.right?.say], sub); } }
    }
  }
  // 글자판
  for (const [c, n] of [...CONS, ...VOWS]) add(`${n}.`, 'hangul');
  for (const f of 'ㄱㄴㄹㅁㅂㅇ') add([`받침 ${byLetter[f][1]}.`, `${byLetter[f][1]} 받침.`], 'hangul');
  for (const [c] of CONS) for (const [v] of VOWS) for (const f of ['', ...'ㄱㄴㄹㅁㅂㅇ']) add(compose(c, v, f), 'hangul');
  for (const [c, w] of Object.entries(LETTER_WORD)) add([{ en: c }, { en: w.w }], 'english');
  for (const n of range(0, 110)) add(sino(n), 'math');
  return found;
}
if (process.argv[1]?.endsWith('list.mjs')) console.log(JSON.stringify([...collect(+process.argv[2] || 3000)]));
