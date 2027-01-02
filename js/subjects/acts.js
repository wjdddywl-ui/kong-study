// 배우기에서 직접 눌러 보는 수학 놀이. 화면 없이 도는 순수한 상태 기계라서 검사하기 쉽다.
// 놀이 = { make(), words }, make() = { html(), tap(id) → 할 말 목록, done, finale }
// 아직 눌러야 할 것에는 todo를 붙인다. words에는 나올 수 있는 말을 모두 적는다(소리 파일을 만들 때 쓴다).
import { range, sino, josa, HOURS } from '../util.js';
import { num, eq, blocks, bond, clock, piece, rod } from '../visuals.js';

const N = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘', '열셋'];
const one = n => `${N[n]}.`, read = n => `${sino(n)}.`;
const result = (e, done) => e ? eq(...e.slice(0, -1), done ? e.at(-1) : '?') : '';
const wrap = (...x) => `<div class="act">${x.filter(Boolean).join('')}</div>`;

/** 그림을 하나씩 눌러 센다. groups = [[그림, 개수, 값]], from개는 이미 센 것. 값이 있으면 더한 값을 읽는다 */
export function count({ groups, from = 0, op = '+', e, after = '', finale }) {
  const items = groups.flatMap(([html, n, v], g) => range(1, n).map(() => ({ html, v, g }))), money = groups[0][2] != null;
  const say = money ? read : one, sums = money ? range(0, 20).map(i => i * 10).filter(x => x && x <= items.reduce((t, i) => t + i.v, 0)) : range(1, items.length);
  return { words: [...sums.map(say), ...finale], make() {
    const got = new Map(items.slice(0, from).map((_, i) => [i, i + 1])); let total = from, last = -1;
    return { finale, get done() { return got.size === items.length; },
      html() {
        const group = g => `<span class="grp">${items.map((x, i) => x.g === g ? `<button class="it ${got.has(i) ? 'got' : 'todo'} ${i === last ? 'now' : ''}" data-t="${i}">${x.html}${got.has(i) ? `<small>${got.get(i)}</small>` : ''}</button>` : '').join('')}</span>`;
        return wrap(`<div class="grps">${groups.map((_, g) => group(g)).join(op ? `<i class="op">${op}</i>` : '')}</div>`, this.done ? after : '', result(e, this.done));
      },
      tap(id) { const i = +id; if (!got.has(i)) { total += money ? items[i].v : 1; got.set(i, total); } last = i; return [say(got.get(i))]; } };
  } };
}

/** 먹어서 빼고, 남은 것을 센다 */
export function eat({ html, n, gone, e, finale }) {
  const left = n - gone, ask = '이제 남은 것을 세어 보자.';
  return { words: ['맛있다!', ask, ...range(1, left).map(one), ...finale], make() {
    const ate = new Set(), got = new Map(); let last = -1;
    return { finale, get done() { return ate.size === gone && got.size === left; },
      html() {
        return wrap(`<div class="grps"><span class="grp">${range(0, n - 1).map(i => `<button class="it ${ate.has(i) ? 'ate' : got.has(i) ? 'got' : 'todo'} ${i === last ? 'now' : ''}" data-t="${i}">${html}${got.has(i) ? `<small>${got.get(i)}</small>` : ''}</button>`).join('')}</span></div>`, result(e, this.done));
      },
      tap(id) {
        const i = +id; if (ate.has(i)) return [];
        last = i;
        if (ate.size < gone) { ate.add(i); return ['맛있다!', ...(ate.size === gone && left ? [ask] : [])]; }
        if (!got.has(i)) got.set(i, got.size + 1);
        return [one(got.get(i))];
      } };
  } };
}

const PAD = { 10: [rod(), '+'], 1: [piece(), '+'], [-10]: [rod(), '−'], [-1]: [piece(), '−'] };
const MANY = '조각 열 개를, 막대 하나로 바꿨어!', BREAK = '막대 하나를, 조각 열 개로 바꿨어!';
/** 버튼을 눌러 수를 바꾼다. pads = [[바뀌는 수, 몇 번, 그림]] */
export function pads({ start, pads: P, view = n => `<div class="pv">${blocks(n)}${num(n)}</div>`, word = read, trade = true, e, finale }) {
  const reach = P.reduce((l, [d, t]) => l.flatMap(x => range(0, t).map(k => x + d * k)), [start]);
  const swaps = (a, d) => !trade || Math.abs(d) !== 1 ? [] : d > 0 && a % 10 === 9 ? [MANY] : d < 0 && a % 10 === 0 ? [BREAK] : [];
  return { words: [...new Set([...reach.map(word), ...(trade ? [MANY, BREAK] : []), ...finale])], make() {
    let n = start; const left = P.map(p => p[1]);
    return { finale, get done() { return left.every(x => !x); },
      html() {
        return wrap(view(n), result(e, this.done), `<div class="padrow">${P.map(([d, , art], i) => `<button class="tbtn ${left[i] ? 'todo' : 'off'}" data-t="${i}">${art || `<b>${PAD[d][1]}</b>${PAD[d][0]}`}<small>${'●'.repeat(left[i]) || '✓'}</small></button>`).join('')}</div>`);
      },
      tap(id) { const i = +id, d = P[i][0]; if (!left[i]) return [word(n)]; const s = swaps(n, d); left[i]--; n += d; return [...s, word(n)]; } };
  } };
}

/** 십틀. 분홍 a개에 파랑 b개를 채우거나(b > 0), a개에서 b개를 뺀다(b < 0). 열에서 한 번 쉬어 간다 */
export function tenframe({ a, b, e, mid, finale }) {
  const end = a + b, cells = Math.ceil(Math.max(a, end) / 10) * 10, steps = Math.abs(b);
  // 열을 지나가면 먼저 열까지만 한다
  const first = (a - 10) * (end - 10) < 0 ? Math.abs(10 - a) : steps;
  const words = [...range(1, steps).map(k => one(b > 0 ? a + k : k)), ...(mid ? [mid] : []), ...finale];
  return { words, make() {
    const hit = new Set(); let last = -1;
    const open = i => {      // 지금 눌러도 되는 칸
      if (hit.has(i) || hit.size === steps) return false;
      if (b > 0) return i >= a && i < (hit.size < first ? a + first : end);
      return i < a && (hit.size < first ? i >= a - first : i < a - first || first === steps);
    };
    return { finale, get done() { return hit.size === steps; },
      html() {
        const cell = i => { const full = i < a, on = hit.has(i), dot = b > 0 ? full ? 'pink' : on ? 'blue' : '' : full ? on ? 'pink out' : 'pink' : '';
          return `<button class="cell ${open(i) ? 'todo' : ''} ${i === last ? 'now' : ''}" data-t="${i}"><i class="${dot}"></i></button>`; };
        return wrap(`<div class="tfs">${range(0, cells / 10 - 1).map(f => `<div class="tf">${range(0, 9).map(k => cell(f * 10 + k)).join('')}</div>`).join('')}</div>`, result(e, this.done));
      },
      tap(id) {
        const i = +id; if (!open(i)) return [];
        hit.add(i); last = i;
        return [one(b > 0 ? a + hit.size : hit.size), ...(mid && hit.size === first && first < steps ? [mid] : [])];
      } };
  } };
}

/** 가르기: 동그라미를 누르면 색이 바뀌고 두 수가 따라 바뀐다 */
export function split({ n, finale }) {
  const say = a => `${josa(sino(a), '과/와')} ${sino(n - a)}.`;
  return { words: [...range(0, n).map(say), ...finale], make() {
    const blue = new Set(); let taps = 0, last = -1;
    return { finale, get done() { return taps >= 3; },
      html() { return wrap(`<div class="grps"><span class="grp">${range(0, n - 1).map(i => `<button class="it dot ${blue.has(i) ? 'blue' : 'pink'} ${taps < 3 ? 'todo' : ''} ${i === last ? 'now' : ''}" data-t="${i}"></button>`).join('')}</span></div>`, bond(n, n - blue.size, blue.size)); },
      tap(id) { const i = +id; blue.has(i) ? blue.delete(i) : blue.add(i); taps++; last = i; return [say(n - blue.size)]; } };
  } };
}

/** 알맞은 것을 고른다. 틀리면 까닭을 듣고 다시 고른다 */
export function choose({ top = '', opts, ans, no, finale }) {
  return { words: [no, ...finale], make() {
    let ok = false; const bad = new Set();
    return { finale, get done() { return ok; },
      html() { return wrap(top && `<div class="top">${top}${ok ? opts[ans] : '<b class="blank">?</b>'}</div>`, `<div class="opts">${opts.map((o, i) => `<button class="opt ${i === ans ? ok ? 'right' : 'todo' : bad.has(i) ? 'bad' : ''}" data-t="${i}">${o}</button>`).join('')}</div>`); },
      tap(id) { if (ok) return []; if (+id === ans) { ok = true; return []; } bad.add(+id); return [no]; } };
  } };
}

/** 시계 바늘을 삼십 분씩 돌린다 */
export const turnClock = ({ h, times, finale }) => {
  const at = n => [(h * 2 + n - 2) % 24 / 2 | 0, n % 2 ? 30 : 0], hour = n => at(n)[0] + 1;
  return pads({ start: 0, trade: false, pads: [[1, times, `${clock(0, 30)}<b>→</b>`]], view: n => clock(hour(n), at(n)[1]), word: n => `${HOURS[hour(n)]} 시${n % 2 ? ' 삼십 분' : ''}.`, finale });
};
/** 숫자판 세 줄에서 옆으로, 아래로 걸어간다 */
export const walk = ({ start, right, down, finale }) => {
  const top = Math.floor((start - 1) / 10) * 10 + 1;
  return pads({ start, trade: false, pads: [[1, right, '<b>→</b>'], [10, down, '<b>↓</b>']], view: n => `<span class="board">${range(top, top + 29).map(x => `<b class="${x === n ? 'stand' : ''}">${x}</b>`).join('')}</span>`, finale });
};
