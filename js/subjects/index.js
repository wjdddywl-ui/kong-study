import { hangul } from './hangul.js';
import { english } from './english.js';
import { math } from './math.js';
import { lessons } from './lessons.js';
import { rnd, between } from '../util.js';
export const subjects = { hangul, english, math };
export const PER_ROUND = 5;
export const lessonsOf = (sub, stage) => lessons[sub][stage - 1];

/** 한 판(5문제)을 만든다. part가 있으면 방금 배운 묶음에서만 낸다. 2단계부터는 지난 단계 복습 문제가 하나 섞인다. */
export function makeRound(sub, stage, part = null) {
  const S = subjects[sub].stages, keys = new Set(), out = [];
  const add = (n, make) => {
    let q;
    for (let t = 0; t < 30; t++) { q = make(); if (!keys.has(q.key)) break; }
    keys.add(q.key); q.type ??= 'choice'; q.stage = n;
    return q;
  };
  for (let i = 0; i < PER_ROUND; i++) out.push(add(stage, () => S[stage - 1].make(i, part)));
  // 두 번째 묶음부터는 마지막 문제로 앞 묶음을 한 번 되짚는다
  if (part > 0) out[PER_ROUND - 1] = add(stage, () => S[stage - 1].make(2, rnd(part)));
  if (stage > 1) {
    const old = between(1, stage - 1), s = S[old - 1], at = between(1, PER_ROUND - 2);
    out[at] = add(old, () => (s.review || s.make)(rnd(PER_ROUND)));
    out[at].isReview = true;
  }
  return out;
}
