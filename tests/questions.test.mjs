// 모든 단계의 문제를 많이 만들어 보고 정답·보기가 올바른지 확인한다. 실행: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { subjects, makeRound, lessonsOf } from '../js/subjects/index.js';
import { STROKES } from '../js/trace.js';
import { CONS, VOWS, WORDS3, WORDS4 } from '../js/subjects/hangul.js';
import { decompose, josa, sino } from '../js/util.js';
import * as store from '../js/store.js';

for (const sub of store.SUBJECTS) for (let n = 1; n <= 6; n++) test(`${sub} ${n}단계`, () => {
  const total = lessonsOf(sub, n).length;
  for (let r = 0; r < 600; r++) {
    const part = r % (total + 1) === total ? null : r % (total + 1), qs = makeRound(sub, n, part);
    assert.equal(qs.length, 5);
    assert.equal(new Set(qs.map(q => q.key)).size, 5, '한 판에 같은 문제가 없어야 함');
    assert.equal(qs.filter(q => q.isReview).length, n > 1 ? 1 : 0);
    for (const q of qs) {
      const at = JSON.stringify(q);
      assert.ok(!/undefined|NaN|null/.test(at), at);
      assert.ok(q.say.length && q.note, at);
      if (q.type === 'choice') {
        assert.ok(q.choices.length >= 3 && q.choices.length <= 4, at);
        assert.ok(q.answer >= 0, at);
        assert.equal(new Set(q.choices.map(c => c.id)).size, q.choices.length, at);
        for (const c of q.choices) if (c !== q.choices[q.answer]) {       // 틀렸을 때 설명이 제대로 나오는지
          assert.ok(q.why, at);
          const w = JSON.stringify(q.why(c));
          assert.ok(!/undefined|NaN|null|"say":\[\]/.test(w), `${q.key} ${w}`);
        }
        if (q.sayChoices) assert.ok(q.choices.every(c => c.say), at);
      } else if (q.type === 'tiles') {
        const left = [...q.tiles];
        for (const t of q.target) { const i = left.indexOf(t); assert.ok(i >= 0, at); left.splice(i, 1); }
        assert.ok(left.length > 0, at);
      } else if (q.type === 'trace') assert.ok(STROKES[q.letter], at);
    }
  }
});
test('계산 문제의 정답과 범위', () => {
  for (const [n, max] of [[2, 10], [4, 20], [5, 99]]) for (let i = 0; i < 5000; i++) {
    const q = subjects.math.stages[n - 1].make(i % 5), [, a, op, b] = q.key.match(/^m\d(\d+)([+-])(\d+)$/).map((x, k) => k % 2 ? +x : x);
    const r = op === '+' ? a + b : a - b;
    assert.equal(+q.choices[q.answer].id, r, q.key);
    assert.ok(r >= 0 && r <= max && a <= max, q.key);
    if (n === 4) assert.ok(op === '+' ? r > 10 : a > 10 && r < 10, q.key);
  }
});
test('한글 단계별 글자 범위', () => {
  for (const w of WORDS3) { assert.ok(w.w.length >= 2 && w.w.length <= 3, w.w); for (const s of w.w) assert.equal(decompose(s)[2], '', w.w); }
  const basic = new Set([...CONS, ...VOWS].map(l => l[0]));
  for (const w of [...WORDS3, ...WORDS4]) for (const s of w.w) { const [c, v, f] = decompose(s); assert.ok(basic.has(c) && basic.has(v), w.w); assert.ok(!f || 'ㄱㄴㄹㅁㅂㅇ'.includes(f), w.w); }
  for (const w of WORDS4) assert.ok([...w.w].some(s => decompose(s)[2]), w.w);
  for (const [c] of [...CONS, ...VOWS]) assert.ok(STROKES[c], c);
  for (const [c, , w] of [...CONS, ...VOWS]) if (w) assert.ok(decompose(w[0]).includes(c), w);
});
test('배우기 장면', () => {
  for (const sub of store.SUBJECTS) for (let n = 1; n <= 6; n++) for (const p of lessonsOf(sub, n)) {
    assert.ok(p.icon && p.slides.length, `${sub} ${n}`);
    for (const s of p.slides) {
      if (s.act) {      // 아무렇게나 눌러도 끝나고, 나오는 말은 모두 소리 목록에 있다
        for (let t = 0; t < 25; t++) {
          const g = s.act.make(), words = new Set(s.act.words); let k = 0;
          while (!g.done) {
            assert.ok(k++ < 300, `${sub}${n} 끝나지 않는 놀이`);
            const h = g.html(); assert.ok(!/undefined|NaN/.test(h), h); assert.ok(/ todo/.test(h), '누를 것이 없음');
            const ids = [...h.matchAll(/data-t="(\d+)"/g)].map(m => m[1]);
            for (const w of g.tap(ids[Math.floor(Math.random() * ids.length)])) assert.ok(words.has(w), w);
          }
          assert.ok(!/undefined|NaN/.test(g.html())); for (const w of g.finale) assert.ok(words.has(w), w);
        }
        continue;
      }
      if (s.maker) { assert.ok(s.maker.c.length && s.maker.v.length); continue; }
      assert.ok(!/undefined|NaN/.test(s.art + JSON.stringify(s.say)), s.art);
      const keys = new Set([...s.art.matchAll(/data-k="([^"]+)"/g)].map(m => m[1]));
      for (const x of s.say) { assert.ok(x.ko || x.en); if (x.k != null) assert.ok(keys.has(String(x.k)), `${sub}${n} ${x.k}`); }
      for (const k of keys) assert.ok(s.say.some(x => String(x.k) === k), `${sub}${n} 눌러도 소리 없는 카드 ${k}`);
    }
  }
});
test('처음 묶음에서는 배운 글자만 나온다', () => {
  for (let i = 0; i < 300; i++) for (const q of makeRound('hangul', 1, 0)) for (const c of q.choices || [{ id: q.letter }]) assert.ok('ㄱㄴㄷㄹㅁ'.includes(c.id), c.id);
});
test('조사와 수 읽기', () => {
  assert.equal(josa('곰', '이/가'), '곰이'); assert.equal(josa('사자', '이/가'), '사자가');
  assert.deepEqual([1, 10, 27, 100, 140].map(sino), ['일', '십', '이십칠', '백', '백사십']);
});
test('최근 10문제 중 8개를 맞히면 다음 단계가 열린다', () => {
  store.reset();
  for (let i = 0; i < 10; i++) store.record('math', 1, i >= 3);
  assert.equal(store.tryUnlock('math', 1), 0);          // 7개는 아직
  store.record('math', 1, true);
  assert.equal(store.tryUnlock('math', 1, 3), 0);       // 배우기를 다 끝내지 않음
  for (let p = 0; p < 3; p++) store.finishPart('math', 1, p);
  assert.equal(store.tryUnlock('math', 1, 3), 2);       // 8개
  for (let i = 0; i < 10; i++) store.record('math', 1, false);
  assert.equal(store.state.unlocked.math, 2);           // 다시 닫히지 않음
});
test('오프라인 저장 목록에 앱 파일이 모두 있다', () => {
  const sw = readFileSync('sw.js', 'utf8');
  const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(`${d}/${f.name}`) : `${d}/${f.name}`);
  for (const f of ['index.html', 'manifest.webmanifest', ...walk('js'), ...walk('css'), ...walk('icons')]) assert.ok(sw.includes(`'${f}'`), f);
  for (const [, f] of sw.matchAll(/'([\w./-]+\.\w+)'/g)) assert.ok(existsSync(f), f);
});
test('불러오는 이름이 모두 실제로 있다', () => {
  const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(`${d}/${f.name}`) : `${d}/${f.name}`);
  for (const f of walk('js')) for (const [, names, from] of readFileSync(f, 'utf8').matchAll(/^import \{([^}]+)\} from '([^']+)'/gm)) {
    const target = new URL(from, `file:///${f}`).pathname.slice(1), src = readFileSync(target, 'utf8');
    for (const n of names.split(',').map(x => x.trim().split(' as ')[0])) assert.match(src, new RegExp(`export (const|let|async function|function) ([^=;]*, )?${n}\\b`), `${f}: ${n} ← ${target}`);
  }
});
test('앱이 하는 모든 말에 소리 파일이 있다', async () => {
  const { collect } = await import('../tools/voice/list.mjs');
  const ix = JSON.parse(readFileSync('voice/index.json', 'utf8')), size = ix.packs.map(p => readFileSync(`voice/${p}`).length);
  const missing = [...collect(400).keys()].filter(k => !ix.clips[k]);
  assert.deepEqual(missing.slice(0, 20), [], `${missing.length}개 없음: tools/voice/README.md를 보고 다시 만드세요`);
  for (const [k, [p, at, len]] of Object.entries(ix.clips)) assert.ok(len > 200 && at + len <= size[p], k);
});
