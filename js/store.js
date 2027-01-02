// 진도 저장: 이 기기의 localStorage에만 저장한다.
import { shuffle } from './util.js';
const KEY = 'kong-study:v1';
export const SUBJECTS = ['hangul', 'english', 'math'];
export const STAGES = 6;
export const WINDOW = 10;        // 최근 몇 문제로 정답률을 계산할지
export const NEED = 8;           // 그중 몇 개를 첫 번에 맞히면 다음 단계가 열리는지 (80%)

const fresh = () => ({
  unlocked: { hangul: 1, english: 1, math: 1 },
  stats: {},                     // 'hangul-1': {recent:[1,0..], total, correct, rounds}
  basket: 0,                     // 아직 먹이지 않은 별
  fed: 0,                        // 지금까지 먹은 별
  wear: {},                      // {head:'ribbon', ...}
  bags: {},                      // 문제를 골고루 내기 위한 주머니
  parts: {},                     // 'hangul-1': 배우기를 몇 묶음 끝냈는지
  voice: {},                     // 부모 메뉴에서 고른 목소리 {'ko-KR': 주소, ...}
  rate: 0.85,                    // 말하기 속도
});

const int = (v, lo, hi, d) => Number.isInteger(v) && v >= lo && v <= hi ? v : d;
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
function load() {
  const s = fresh();
  try {
    const r = obj(JSON.parse(localStorage.getItem(KEY)));
    for (const k of SUBJECTS) {
      s.unlocked[k] = int(obj(r.unlocked)[k], 1, STAGES, 1);
      for (let n = 1; n <= STAGES; n++) {
        const t = obj(r.stats)[`${k}-${n}`];
        if (t && Array.isArray(t.recent)) s.stats[`${k}-${n}`] = {
          recent: t.recent.map(x => x ? 1 : 0).slice(-WINDOW),
          total: int(t.total, 0, 1e9, 0), correct: int(t.correct, 0, 1e9, 0), rounds: int(t.rounds, 0, 1e9, 0),
        };
      }
    }
    s.basket = int(r.basket, 0, 1e9, 0);
    s.fed = int(r.fed, 0, 1e9, 0);
    for (const [k, v] of Object.entries(obj(r.wear))) if (typeof v === 'string') s.wear[k] = v;
    for (const [k, v] of Object.entries(obj(r.bags))) if (Array.isArray(v)) s.bags[k] = v;
    for (const [k, v] of Object.entries(obj(r.parts))) s.parts[k] = int(v, 0, 9, 0);
    for (const [k, v] of Object.entries(obj(r.voice))) if (typeof v === 'string') s.voice[k] = v;
    if (r.rate >= 0.5 && r.rate <= 1.2) s.rate = r.rate;
  } catch { /* 저장된 값이 없거나 깨졌으면 처음부터 */ }
  return s;
}
export let state = load();
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 저장 공간 없음 */ } }
export function reset() { const { rate, voice } = state; state = { ...fresh(), rate, voice }; save(); }

export const stat = (sub, n) =>
  state.stats[`${sub}-${n}`] ??= { recent: [], total: 0, correct: 0, rounds: 0 };

/** 첫 번째 시도의 정답 여부를 기록 */
export function record(sub, n, ok) {
  const t = stat(sub, n);
  t.recent = [...t.recent, ok ? 1 : 0].slice(-WINDOW);
  t.total++; if (ok) t.correct++;
  save();
}
/** 최근 문제 중 첫 번에 맞힌 수 */
export const hits = (sub, n) => stat(sub, n).recent.reduce((a, b) => a + b, 0);
export const passed = (sub, n) => hits(sub, n) >= NEED;
/** 조건이 되면 다음 단계를 열고 그 번호를 돌려준다. 한번 열린 단계는 닫히지 않는다. */
export const partOf = (sub, n) => state.parts[`${sub}-${n}`] || 0;
export function finishPart(sub, n, part) {
  if (part != null && part === partOf(sub, n)) { state.parts[`${sub}-${n}`] = part + 1; save(); }
}
/** 부모 메뉴에서 바로 열기 */
export function openNext(sub) { if (state.unlocked[sub] < STAGES) { state.unlocked[sub]++; save(); } }
/** total: 그 단계의 배우기 묶음 수. 모두 배워야 다음 단계가 열린다. */
export function tryUnlock(sub, n, total = 0) {
  if (partOf(sub, n) >= total && n === state.unlocked[sub] && n < STAGES && passed(sub, n)) { state.unlocked[sub] = n + 1; save(); return n + 1; }
  return 0;
}
/** 주머니에서 하나씩 꺼내기: 모든 글자·낱말이 한 번씩 나온 뒤에 다시 섞는다 */
export function draw(id, keys) {
  let bag = (state.bags[id] || []).filter(k => keys.includes(k));
  if (!bag.length) bag = shuffle(keys);
  const k = bag.pop();
  state.bags[id] = bag;
  return k;
}
