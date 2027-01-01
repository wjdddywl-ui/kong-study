import { el } from '../util.js';
import { say, unlock, K } from '../speech.js';
import { idol } from '../character.js';
import { subjects } from '../subjects/index.js';
import { state } from '../store.js';

/** 첫 화면: 한 번 눌러야 iPad에서 소리가 나온다 */
export function splash(root, _, go) {
  root.innerHTML = `<button class="start" aria-label="시작하기"><h1>별하랑 놀자</h1>${idol()}<span class="playbtn"><svg viewBox="0 0 100 100"><path d="M34 22L80 50 34 78Z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/></svg></span></button>`;
  // 첫 소리는 누른 순간에 바로 시작해야 iPad·iPhone이 허락한다. 인사를 마치면 홈으로 간다.
  root.firstElementChild.onclick = async e => {
    e.currentTarget.onclick = null;
    e.currentTarget.classList.add('pressed');
    unlock();
    root.querySelector('.playbtn').classList.add('gone2');
    root.querySelector('.idol').classList.add('happy');
    if (await say(K('안녕! 나는 별하야.'))) go('home', { hello: true });
  };
}

export function home(root, { hello }, go) {
  root.innerHTML = `
    <button class="secret" aria-label="부모 메뉴 (길게 누르기)"><svg class="rsvg" viewBox="0 0 40 40"><circle class="ring" cx="20" cy="20" r="17"/></svg><svg class="gear" viewBox="0 0 100 100"><path d="M50 8v84M8 50h84M20 20l60 60M80 20L20 80" stroke="currentColor" stroke-width="17"/><circle cx="50" cy="50" r="31" fill="currentColor"/><circle cx="50" cy="50" r="13" fill="#fff"/></svg></button>
    <div class="starcount" aria-label="별 ${state.fed + state.basket}개"><span>⭐</span>${state.fed + state.basket}</div>
    <button class="pet" aria-label="별하 꾸미기">${idol()}</button>
    <nav class="subjects">${Object.values(subjects).map(s => `<button class="subject ${s.id}" data-id="${s.id}"><span class="face">${{ hangul: 'ㄱㄴ', english: 'Aa', math: '123' }[s.id]}</span><small>${s.name}</small></button>`).join('')}</nav>`;
  root.querySelector('.pet').onclick = () => go('room');
  root.querySelectorAll('.subject').forEach(b => b.onclick = () => go('map', { sub: b.dataset.id }));

  // 숨은 부모 메뉴: 길게 누르기
  const s = root.querySelector('.secret'); let t, hint;
  const off = () => { clearTimeout(t); s.classList.remove('hold'); };
  s.onpointerdown = () => { off(); s.classList.add('hold'); t = setTimeout(() => { off(); go('parent'); }, 1500); };
  s.onpointerleave = s.onpointercancel = off;
  // 짧게 누르면 여는 방법을 글로 알려 준다
  s.onpointerup = () => {
    if (!s.classList.contains('hold')) return;
    off(); clearTimeout(hint);
    root.querySelector('.bubble')?.remove();
    const b = el('<p class="bubble">어른 메뉴예요. 동그라미가 다 찰 때까지 <b>2초쯤 꾹</b> 눌러 주세요.</p>');
    root.append(b); hint = setTimeout(() => b.remove(), 4000);
  };

  say(K(hello ? '오늘은 무엇을 하고 놀까?' : '무엇을 하고 놀까?'), null, { lead: 700 });
  return off;
}
