// 수학 6단계 문제. 말 속의 | 는 소리 파일을 나누는 마디(js/voice.js)
import { pick, rnd, between, sample, shuffle, range, emo, options, josa, sino, HOURS } from '../util.js';
import { draw } from '../store.js';
import { num, eq, things, frames, blocks, bond, clock, coin, shape, board } from '../visuals.js';

const N = n => ({ id: String(n), html: num(n) });
/** 헷갈리기 쉬운 가까운 수로 오답을 만든다 */
function near(ans, n, lo, hi, prefer = []) {
  const ok = x => x !== ans && x >= lo && x <= hi;
  const out = [...new Set(shuffle(prefer).filter(ok))].slice(0, n);
  for (const x of shuffle([ans - 1, ans + 1, ans - 2, ans + 2, ans + 3, ans - 3, ans + 4, ans - 4])) if (out.length < n && ok(x) && !out.includes(x)) out.push(x);
  return out.map(N);
}
const flip = n => n > 9 ? n % 10 * 10 + Math.floor(n / 10) : -1;
const ITEMS = ['🍎', '🍓', '🌸', '🐤', '🍪', '⭐', '🎈', '🐟'];

// ---- 틀렸을 때 설명 ----
const COUNT = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const ncard = n => `${blocks(n)}${num(n)}`;
const tens = n => { const t = Math.floor(n / 10), o = n % 10; return n === 100 ? '십 묶음이 열 개면 백.' : t ? `십 묶음이 ${COUNT[t]}${o ? `,|낱개가 ${COUNT[o]}` : ''}.|그래서|${sino(n)}.` : `낱개가 ${COUNT[o]}.|그래서|${sino(n)}.`; };
function calcWhy(a, op, b, r) {
  const both = html => html + eq(a, op === '+' ? '+' : '−', b, '=', r);
  if (Math.max(a, r) <= 10) {
    const e = '🔵';
    if (op === '+') return { html: both(`<span class="row">${things(e, a)}${things('🔴', b)}</span>`), say: ['모두 세어 보자.', range(1, r).map(x => COUNT[x]).join(', ') + '.', `모두|${josa(sino(r), '이야/야')}.`] };
    return { html: both(things(e, a, b)), say: [`${COUNT[a]}에서 ${COUNT[b]}만큼 지웠어.`, r ? '남은 것만 세어 보자.' : '하나도 안 남았어.', r ? range(1, r).map(x => COUNT[x]).join(', ') + '.' : '영이야.'] };
  }
  if (a < 20 && b < 10 && Math.max(a, r) <= 20 && (op === '+' ? r > 10 && a < 10 : a > 10 && r < 10)) {
    const g = op === '+' ? 10 - a : a - 10;
    if (op === '+') return { html: both(frames(a, b)), say: [`${josa(sino(a), '은/는')} ${josa(sino(g), '이/가')} 더 있으면 열이 돼.`, `${sino(b)}에서 ${josa(sino(g), '을/를')} 먼저 주자. 그러면 십!`, `남은 ${josa(sino(b - g), '을/를')} 더하면, ${sino(r)}.`] };
    return { html: both(frames(a, 0, b)), say: [`먼저 ${josa(sino(g), '을/를')} 빼면 열이 돼.`, b > g ? `아직 ${josa(sino(b - g), '을/를')} 더 빼야 해.` : '다 뺐어.', `십에서 ${josa(sino(b - g), '을/를')} 빼면, ${sino(r)}.`] };
  }
  const T = Math.floor(b / 10) * 10, o = b % 10, mid = op === '+' ? a + T : a - T, w = op === '+' ? '더하면' : '빼면';
  return { html: both(`<span class="row">${blocks(a)}<i class="op">${op === '+' ? '+' : '−'}</i>${blocks(b, '#7CC8F0')}</span>`),
    say: [T ? `먼저 십 묶음부터.|${sino(a)}${op === '+' ? '에' : '에서'}|${josa(sino(T), '을/를')} ${w},|${sino(mid)}.` : '낱개만 보면 돼.', o ? `그다음 낱개|${josa(sino(o), '을/를')} ${w},|${sino(r)}.` : `답은 ${josa(sino(r), '이야/야')}.`] };
}
const nwhy = (right, say) => x => ({ mine: { html: ncard(+x.id), say: [`이건|${josa(sino(+x.id), '이야/야')}.`] }, right: { html: right, say } });

// ---- 1단계: 100까지 수 ----
function hearNum() {
  const n = draw('m1', range(1, 100));
  return { key: 'n' + n, say: [`${josa(sino(n), '을/를')}|찾아보세요.`, sino(n)], note: '듣고 수를 골라요',
    ...options(N(n), near(n, 3, 1, 100, [flip(n), n + 10, n - 10])), why: nwhy(ncard(n), [`${josa(sino(n), '은/는')}|이렇게 생겼어.`, tens(n)]), after: [`${sino(n)}!`] };
}
function boardQ() {
  const n = draw('m1b', range(1, 100)), row = Math.floor((n - 1) / 10), first = Math.min(Math.max(0, row - rnd(3)), 7);
  return { key: 'b' + n, say: ['숫자판의 빈칸에는 어떤 수가 들어갈까요?'], note: '빈칸에 들어갈 수를 골라요', show: board(first * 10 + 1, 3, n),
    ...options(N(n), near(n, 2, 1, 100, [n + 10, n - 10, flip(n)])),
    why: nwhy(`<span class="seq">${[n - 1, n, n + 1].filter(x => x > 0 && x <= 100).map(x => `<b ${x === n ? 'class="blank"' : ''}>${x}</b>`).join('')}</span>`, n > 1 ? ['차례대로 세어 보자.', `${sino(n - 1)} 다음에는,|${sino(n)}.`] : ['맨 처음 수는 일이야.']), after: [`${sino(n)}!`] };
}
function skipQ() {
  const off = rnd(3) ? 0 : between(1, 9), from = off ? between(0, 5) * 10 + off : between(1, 6) * 10;
  const seq = range(0, 4).map(i => from + i * 10), at = between(1, 4), a = seq[at];
  return { key: 's' + from + at, say: ['열씩 뛰어 세어 보세요.', ...seq.slice(0, at).map(x => sino(x) + ','), '빈칸은 어떤 수일까요?'], note: '10씩 뛰어 세기',
    show: `<span class="seq">${seq.map((x, i) => i === at ? '<b class="blank">?</b>' : `<b>${x}</b>`).join('<i>→</i>')}</span>`,
    ...options(N(a), near(a, 2, 1, 110, [a + 1, a - 1, a + 20].filter(x => !seq.includes(x)))),
    why: nwhy(`<span class="seq"><b>${a - 10}</b><i>+10</i><b class="blank">${a}</b></span>`, [`${sino(a - 10)}에서|십만큼 더 가면,|${sino(a)}.`, '뒤의 수는 그대로고, 앞의 수만 하나 커져.']), after: [seq.map(sino).join(',|') + '!'] };
}

// ---- 더하기·빼기 공통 ----
const sayOp = (a, op, b) => `${sino(a)} ${op === '+' ? '더하기' : '빼기'}|${josa(sino(b), '은/는')}|얼마일까요?`;
function calc(prefix, a, op, b, art, prefer = [], max = 100) {
  const r = op === '+' ? a + b : a - b;
  return { key: prefix + a + op + b, say: [sayOp(a, op, b)], note: op === '+' ? '더하기' : '빼기', show: (art || '') + eq(a, op === '+' ? '+' : '−', b, '=', '?'),
    ...options(N(r), near(r, 2, 0, max, prefer)), why: () => ({ right: calcWhy(a, op, b, r) }), after: [`${sino(a)} ${op === '+' ? '더하기' : '빼기'}|${josa(sino(b), '은/는')}|${sino(r)}!`] };
}
// ---- 2단계 ----
function small(i, part) {
  const add = part == null ? rnd(2) : part === 0, e = pick(ITEMS);      // 앞의 세 문제는 그림, 뒤는 숫자만
  if (add) { const a = between(1, 8), b = between(1, 9 - a + 1); return calc('m2', a, '+', b, i < 3 && `<span class="row">${things(e, a)}<i class="op">+</i>${things(e, b)}</span>`, [], 10); }
  const a = between(2, 10), b = between(1, a);
  return calc('m2', a, '-', b, i < 3 && `<span class="row">${things(e, a, b)}</span>`, [], 10);
}
// ---- 3단계 ----
function compareQ() {
  const d = between(1, 9), set = rnd(2) ? sample(range(1, 99), 3) : sample(range(1, 9), 3).map(x => x * 10 + d);
  const big = rnd(2), a = big ? Math.max(...set) : Math.min(...set);
  return { key: 'c' + set + big, say: [big ? '가장 큰 수를 골라 보세요.' : '가장 작은 수를 골라 보세요.', ...set.map(sino)], note: big ? '가장 큰 수' : '가장 작은 수',
    ...options(N(a), set.filter(x => x !== a).map(N)),
    why: x => ({ mine: { html: ncard(+x.id), say: [tens(+x.id)] }, right: { html: ncard(a), say: [tens(a), `십 묶음이 ${big ? '많을수록 큰' : '적을수록 작은'} 수야.|그래서|${josa(sino(a), '이/가')}|가장 ${big ? '커' : '작아'}.`] } }), after: [`${sino(a)}!`] };
}
function bondQ() {
  const w = between(3, 10), a = between(1, w - 1), b = w - a, join = rnd(2);
  return { key: 'd' + w + a + join, note: join ? '모으기' : '가르기', show: join ? bond('?', a, b) : bond(w, a, '?'),
    say: [join ? `${josa(sino(a), '과/와')} ${josa(sino(b), '을/를')} 모으면 얼마일까요?` : `${josa(sino(w), '은/는')} ${josa(sino(a), '과/와')} 몇으로 가를 수 있을까요?`],
    ...options(N(join ? w : b), near(join ? w : b, 2, 1, 12)),
    why: () => ({ right: { html: frames(a, b) + bond(w, a, b), say: [`분홍 동그라미가 ${COUNT[a]}, 파란 동그라미가 ${COUNT[b]}.`, `모두 세면 ${josa(sino(w), '이야/야')}.`] } }), after: [`${josa(sino(a), '과/와')} ${josa(sino(b), '을/를')} 모으면 ${sino(w)}!`] };
}
function tenQ() {
  const a = draw('m3t', range(1, 9));
  return { key: 't' + a, say: [`${josa(sino(a), '이/가')} 있어요. 십이 되려면 몇이 더 필요할까요?`], note: '10 만들기', show: frames(a) + eq(a, '+', '?', '=', 10),
    ...options(N(10 - a), near(10 - a, 2, 1, 9)),
    why: () => ({ right: { html: frames(a, 10 - a) + eq(a, '+', 10 - a, '=', 10), say: ['빈칸을 파란 동그라미로 채워 보자.', range(1, 10 - a).map(x => COUNT[x]).join(', ') + '.', `${josa(sino(10 - a), '을/를')} 더 채우면 열이 돼.`] } }), after: [`${sino(a)} 더하기 ${josa(sino(10 - a), '은/는')} 십!`] };
}
// ---- 4단계: 받아올림·받아내림 ----
function teen(i, part) {
  if (part == null ? rnd(2) : part === 0) { const a = between(2, 9), b = between(11 - a, 9); return calc('m4', a, '+', b, frames(a, b), [a + b - 10, a + b + 10], 20); }
  const a = between(11, 18), b = between(a - 9, 9); return calc('m4', a, '-', b, frames(a, 0, b), [a - b + 10], 20);
}
// ---- 5단계: 두 자리 ----
function two(i, part) {
  const add = part == null ? rnd(2) : part === 0, lv = Math.min(i, 3);   // 뒤로 갈수록 조금씩 어렵게
  let a, b;
  if (lv === 0) { a = between(1, 8) * 10; b = between(1, 9 - a / 10) * 10; if (!add) a += b; }
  else if (lv === 1) { a = between(1, 9) * 10 + between(1, 8); b = add ? between(1, 9 - a % 10) : between(1, a % 10); }
  else if (lv === 2) {
    const t = between(1, 8), o = between(0, 8), u = between(1, 9 - t), v = between(1, 9 - o);
    [a, b] = add ? [t * 10 + o, u * 10 + v] : [(t + u) * 10 + o + v, u * 10 + v];
  } else {                                   // 받아올림·받아내림
    const o = between(2, 9), v = between(11 - o, 9), t = between(1, 7), u = between(1, 8 - t), s = (t + u) * 10 + o + v;
    [a, b] = add ? [t * 10 + o, u * 10 + v] : [s, u * 10 + v];
  }
  const r = add ? a + b : a - b;
  return calc('m5', a, add ? '+' : '-', b, `<span class="row">${blocks(a)}<i class="op">${add ? '+' : '−'}</i>${blocks(b, '#7CC8F0')}</span>`, [r + 10, r - 10], 99);
}
// ---- 6단계 ----
export const SHAPE_INFO = { circle: '둥글고, 뾰족한 곳이 없어.', triangle: '뾰족한 곳이 세 개야.', square: '뾰족한 곳이 네 개고, 네 변의 길이가 모두 같아.', rect: '뾰족한 곳이 네 개고, 옆으로 길쭉해.', star: '반짝반짝 별 모양이야.', heart: '사랑하는 마음 모양이야.' };
export const SHAPES = { circle: '동그라미', triangle: '세모', square: '정사각형', rect: '직사각형', star: '별', heart: '하트' };
const COLORS = ['#FF8FA8', '#5FB4EA', '#FFC93C', '#6CC79A', '#B58BE0'];
function shapeQ() {
  const k = draw('m6s', Object.keys(SHAPES)), col = shuffle(COLORS);
  const info = SHAPE_INFO[k];
  return { key: 'sh' + k, say: [`${josa(SHAPES[k], '을/를')} 찾아보세요.`, info], note: `${SHAPES[k]} 찾기`,
    ...options({ id: k, html: shape(k, col[0]) }, sample(Object.keys(SHAPES).filter(x => x !== k), 3).map((x, i) => ({ id: x, html: shape(x, col[i + 1]) }))),
    why: x => ({ mine: { html: shape(x.id, '#C9BFC6'), say: [`이건 ${josa(SHAPES[x.id], '이야/야')}.`, SHAPE_INFO[x.id]] }, right: { html: shape(k, col[0]), say: [`${josa(SHAPES[k], '은/는')} 이렇게 생겼어.`, SHAPE_INFO[k]] } }), after: [`${SHAPES[k]}!`] };
}
function patternQ() {
  const p = pick(['AB', 'AAB', 'ABB', 'ABC']), pool = sample(['🍎', '🍌', '🐰', '🐻', '⭐', '🌸', '🚗', '🎈'], 4), at = { A: 0, B: 1, C: 2 };
  const len = p.length * 2 + rnd(p.length), full = range(0, len).map(i => pool[at[p[i % p.length]]]), a = full[len];
  return { key: 'p' + full.join(''), say: ['규칙을 잘 보세요. 다음에는 무엇이 올까요?'], note: '다음에 올 그림을 골라요',
    show: `<span class="seq pattern">${full.slice(0, len).map(e => emo(e)).join('')}<b class="blank">?</b></span>`,
    ...options({ id: a, html: emo(a) }, pool.filter(x => x !== a).slice(0, 2).map(e => ({ id: e, html: emo(e) }))), after: [],
    why: () => { const unit = [...p].map(x => emo(pool[at[x]])).join(''); return { right: { html: `<span class="units"><span>${unit}</span><span>${unit}</span></span>`, say: ['이 묶음이 똑같이 되풀이되고 있어.', `한 묶음은 그림이 ${COUNT[p.length]}야.`, '처음부터 차례대로 짚어 보자.'] } }; } };
}
const timeKo = (h, m) => `${HOURS[h]} 시${m ? ' 삼십 분' : ''}`;
function clockQ() {
  const h = draw('m6c', range(1, 12)), m = rnd(2) * 30, next = h % 12 + 1, prev = (h + 10) % 12 + 1;
  const read = (a, b) => b ? [`긴 바늘이 육에 있으면, 삼십 분.`, `짧은 바늘은 ${sino(a)}을 지나고 있어. 그래서 ${timeKo(a, b)}.`.replace(`${sino(a)}을`, josa(sino(a), '을/를'))] : ['긴 바늘이 십이에 있으면, 딱 몇 시야.', `짧은 바늘이 ${josa(sino(a), '을/를')} 가리켜. 그래서 ${timeKo(a, b)}.`],
    why = x => { const [a, b] = x.id.split(':').map(Number); return { mine: { html: clock(a, b), say: [`${timeKo(a, b)}는 이 모양이야.`.replace('분는', '분은')] }, right: { html: clock(h, m), say: read(h, m) } }; },
    wrong = sample([[h, 30 - m], [next, m], [prev, m]], 2), key = `k${h}${m}`, after = [`${timeKo(h, m)}!`];
  if (rnd(2)) return { key, say: [`${josa(timeKo(h, m), '을/를')} 가리키는 시계를 골라 보세요.`], note: `${h}시${m ? ' 30분' : ''} 시계 찾기`,
    ...options({ id: `${h}:${m}`, html: clock(h, m) }, wrong.map(([a, b]) => ({ id: `${a}:${b}`, html: clock(a, b) }))), why, after };
  const t = ([a, b]) => ({ id: `${a}:${b}`, html: `<span class="time">${a}시${b ? ' 30분' : ''}</span>`, say: { ko: timeKo(a, b) } });
  return { key, say: ['시계를 보세요. 몇 시일까요?'], note: '몇 시일까요?', show: clock(h, m), sayChoices: true, ...options(t([h, m]), wrong.map(t)), why, after };
}
function coinQ() {
  const k = rnd(3), c = k === 0 ? [0, 0, between(2, 9)] : k === 1 ? [0, 1, between(1, 4)] : [1, rnd(2), between(1, 4)];
  const list = [...Array(c[0]).fill(100), ...Array(c[1]).fill(50), ...Array(c[2]).fill(10)], sum = list.reduce((a, b) => a + b);
  const won = n => ({ id: String(n), html: `<span class="time">${n}원</span>` });
  return { key: 'w' + list, say: ['동전을 세어 보세요. 모두 얼마일까요?'], note: '모두 얼마일까요?', show: `<span class="coins">${list.map(coin).join('')}</span>`,
    ...options(won(sum), sample([sum + 10, sum - 10, sum + 20], 2).map(won)),
    why: () => { let s = 0; return { right: { html: `<span class="coins">${list.map(v => `<span>${coin(v)}<small>${s += v}</small></span>`).join('')}</span>`, say: ['큰 동전부터 이어서 세어 보자.', (s = 0, list.map(v => sino(s += v)).join(',|')) + '.', `모두|${sino(sum)} 원이야.`] } }; }, after: [`${sino(sum)} 원!`] };
}

export const math = {
  id: 'math', name: '수학', face: '1', stages: [
    { icon: '100', title: '100까지의 수', make: (i, part) => [hearNum, boardQ, skipQ][part ?? i % 3]() },
    { icon: '🍎+', title: '10 안 더하기·빼기', make: small },
    { icon: '10', title: '비교·가르기·모으기·10 만들기', make: (i, part) => [compareQ, bondQ, tenQ][part ?? i % 3]() },
    { icon: '8+5', title: '20 안 받아올림·받아내림', make: teen },
    { icon: '23+14', title: '두 자리 더하기·빼기', make: two },
    { icon: '⏰', title: '도형·규칙·시계·동전', make: (i, part) => [shapeQ, patternQ, clockQ, coinQ][part ?? i % 4]() },
  ],
};
