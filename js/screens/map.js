import { say, K } from '../speech.js';
import { state, partOf, tryUnlock, STAGES } from '../store.js';
import { subjects, lessonsOf } from '../subjects/index.js';
import { idol } from '../character.js';
export const ICON = {
  book: '<svg viewBox="0 0 100 100"><path d="M50 26C40 16 24 15 12 19V77C24 73 40 74 50 84 60 74 76 73 88 77V19C76 15 60 16 50 26V84" fill="none" stroke="currentColor" stroke-width="9" stroke-linejoin="round"/></svg>',
  home: '<svg viewBox="0 0 100 100"><path d="M14 50L50 18 86 50M25 46V82H75V46" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  speak: '<svg viewBox="0 0 100 100"><path d="M14 38H32L54 20V80L32 62H14Z" fill="currentColor" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><path d="M68 36Q78 50 68 64M80 24Q98 50 80 76" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>',
  next: '<svg viewBox="0 0 100 100"><path d="M18 50H80M54 22L82 50 54 78" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  again: '<svg viewBox="0 0 100 100"><path d="M80 50A30 30 0 1 1 68 26" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round"/><path d="M58 30L78 32 76 10Z" fill="currentColor"/></svg>',
  lock: '<svg viewBox="0 0 100 100"><path d="M32 46V34a18 18 0 0 1 36 0V46" fill="none" stroke="currentColor" stroke-width="9"/><rect x="22" y="44" width="56" height="42" rx="10" fill="currentColor"/></svg>',
};

/** 모든 안쪽 화면의 왼쪽 위: 뒤로 가기와 홈 */
export const NAV = (home = true) => `<div class="nav"><button class="round back1" aria-label="뒤로 가기">${ICON.next}</button>${home ? `<button class="round homebtn" aria-label="홈으로">${ICON.home}</button>` : ''}</div>`;
export function wireNav(root, go, back) {
  root.querySelector('.back1').onclick = back;
  const h = root.querySelector('.homebtn'); if (h) h.onclick = () => go('home');
}

export function map(root, { sub, opened }, go) {
  // 조건을 이미 채웠는데 아직 안 열린 단계가 있으면 지금 연다
  const cur = state.unlocked[sub]; opened = tryUnlock(sub, cur, lessonsOf(sub, cur).length) || opened;
  const S = subjects[sub], open = state.unlocked[sub];
  root.classList.add(sub);
  root.innerHTML = `<header>${NAV(false)}<h2>${S.name}</h2><button class="round boardbtn" aria-label="${S.name} 판 보기">${{ hangul: '가', english: 'Aa', math: '100' }[sub]}</button></header>
    <ol class="path">${S.stages.map((s, i) => {
    const n = i + 1, lock = n > open, total = lessonsOf(sub, n).length, r = Math.min(total, partOf(sub, n));
    return `<li class="${lock ? 'locked' : ''} ${n === open ? 'now' : ''}"><button data-n="${n}" aria-label="${n}단계 ${s.title}${lock ? ' 잠김' : ''}"><em>${n}</em><span class="ic ${s.icon.length > 3 ? 'long' : ''}">${s.icon}</span>${lock ? `<span class="lock">${ICON.lock}</span>` : `<span class="dots">${'★'.repeat(r)}<i>${'★'.repeat(total - r)}</i></span>`}</button>${n === open ? `<div class="here">${idol()}</div>` : ''}</li>`;
  }).join('')}</ol>`;
  wireNav(root, go, () => go('home'));
  root.querySelector('.boardbtn').onclick = () => go('letters', { sub });
  root.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
    const n = +b.dataset.n;
    if (n <= open) return go('stage', { sub, stage: n });
    b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
    say(K('아직 잠겨 있어. 반짝이는 단계를 먼저 해 보자!'));
  });
  if (opened) say(K(`${opened}단계가 열렸어! 눌러 볼까?`), null, { lead: 700 });
  else say([K(`${S.name} 나라에 왔어!`), K(open < STAGES ? '반짝이는 동그라미를 눌러 봐.' : '하고 싶은 단계를 눌러 봐.')], null, { lead: 700 });
}
