// 단계 안: 배우기 묶음들과 전체 놀이
import { say, K } from '../speech.js';
import { partOf } from '../store.js';
import { subjects, lessonsOf } from '../subjects/index.js';
import { ICON } from './map.js';

export function stage(root, { sub, stage: n }, go) {
  const list = lessonsOf(sub, n), done = Math.min(partOf(sub, n), list.length), all = done === list.length;
  root.classList.add(sub);
  root.innerHTML = `<header><button class="round homebtn" aria-label="지도로">${ICON.home}</button><h2>${subjects[sub].stages[n - 1].title}</h2><span></span></header>
    <div class="partlist p${list.length}">${list.map((p, i) => `<button class="part ${i < done ? 'ok' : ''} ${i === done ? 'glow' : ''}" data-i="${i}" aria-label="배우기 ${i + 1}">${ICON.book}<span class="ic">${p.icon}</span>${i < done ? '<em>✔</em>' : ''}</button>`).join('')}</div>
    <button class="playall ${all ? 'glow' : 'wait'}" aria-label="놀이하기"><span>⭐</span><svg viewBox="0 0 100 100"><path d="M34 22L80 50 34 78Z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/></svg></button>`;
  root.querySelector('.homebtn').onclick = () => go('map', { sub });
  root.querySelectorAll('.part').forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (i > done) return say(K('반짝이는 책을 먼저 보자!'));
    go('learn', { sub, stage: n, part: i });
  });
  root.querySelector('.playall').onclick = () => all ? go('play', { sub, stage: n }) : say(K('책을 먼저 다 보고 나서, 별 놀이를 하자!'));
  say(K(all ? '다 배웠네! 별을 누르면 놀이를 할 수 있어. 책을 누르면 다시 볼 수 있어.' : done ? '잘했어! 이제 다음 책을 볼까?' : '먼저 콩이랑 같이 배워 보자. 반짝이는 책을 눌러 봐.'), null, { lead: 700 });
}
