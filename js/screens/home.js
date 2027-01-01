import { el } from '../util.js';
import { say, unlock, K } from '../speech.js';
import { kong } from '../character.js';
import { subjects } from '../subjects/index.js';
import { state } from '../store.js';

/** 첫 화면: 한 번 눌러야 iPad에서 소리가 나온다 */
export function splash(root, _, go) {
  root.innerHTML = `<button class="start" aria-label="시작하기"><h1>콩이랑 놀자</h1>${kong()}<span class="playbtn"><svg viewBox="0 0 100 100"><path d="M34 22L80 50 34 78Z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/></svg></span></button>`;
  // 첫 소리는 누른 순간에 바로 시작해야 iPad·iPhone이 허락한다. 인사를 마치면 홈으로 간다.
  root.firstElementChild.onclick = async e => {
    e.currentTarget.onclick = null;
    e.currentTarget.classList.add('pressed');
    unlock();
    root.querySelector('.playbtn').classList.add('gone2');
    root.querySelector('.kong').classList.add('happy');
    if (await say(K('안녕! 나는 콩이야.'))) go('home', { hello: true });
  };
}

export function home(root, { hello }, go) {
  root.innerHTML = `
    <button class="secret" aria-label="부모 메뉴 (길게 누르기)"><svg viewBox="0 0 40 40"><circle class="ring" cx="20" cy="20" r="17"/><g fill="currentColor"><circle cx="12" cy="20" r="2.6"/><circle cx="20" cy="20" r="2.6"/><circle cx="28" cy="20" r="2.6"/></g></svg></button>
    <div class="starcount" aria-label="별 ${state.fed + state.basket}개"><span>⭐</span>${state.fed + state.basket}</div>
    <button class="pet" aria-label="콩이 방으로 가기">${kong()}</button>
    <nav class="subjects">${Object.values(subjects).map(s => `<button class="subject ${s.id}" data-id="${s.id}"><span class="face">${{ hangul: 'ㄱㄴ', english: 'Aa', math: '123' }[s.id]}</span><small>${s.name}</small></button>`).join('')}</nav>`;
  root.querySelector('.pet').onclick = () => go('room');
  root.querySelectorAll('.subject').forEach(b => b.onclick = () => go('map', { sub: b.dataset.id }));

  // 숨은 부모 메뉴: 2초 길게 누르기
  const s = root.querySelector('.secret'); let t;
  const off = () => { clearTimeout(t); s.classList.remove('hold'); };
  s.onpointerdown = () => { off(); s.classList.add('hold'); t = setTimeout(() => go('parent'), 2000); };
  s.onpointerup = s.onpointerleave = s.onpointercancel = off;

  say(K(hello ? '오늘은 무엇을 하고 놀까?' : '무엇을 하고 놀까?'), null, { lead: 700 });
  return off;
}
