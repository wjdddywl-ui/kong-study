// 배우기: 그림을 보고 듣고 눌러 본다. 정답도 점수도 없다.
import { say, sfx, hush, K } from '../speech.js';
import { wait } from '../util.js';
import { lessonsOf } from '../subjects/index.js';
import { kong } from '../character.js';
import { ICON } from './map.js';

export function learn(root, { sub, stage, part }, go) {
  const slides = lessonsOf(sub, stage)[part].slides;
  let i = 0, alive = true, busy = false;
  root.classList.add(sub);
  root.innerHTML = `<header><button class="round homebtn" aria-label="그만 보기">${ICON.home}</button><div class="pages" aria-hidden="true">${slides.map(() => '<i></i>').join('')}</div><button class="round speak" aria-label="다시 듣기">${ICON.speak}</button></header>
    <section class="slide"></section>
    <footer class="lfoot"><button class="round prev" aria-label="앞으로">${ICON.next}</button><div class="guide">${kong()}</div><button class="nextbtn" aria-label="다음">${ICON.next}</button></footer>`;
  const box = root.querySelector('.slide'), prev = root.querySelector('.prev'), next = root.querySelector('.nextbtn');
  const lit = s => box.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('lit', s?.k != null && x.dataset.k === String(s.k)));
  const tell = async lead => { next.classList.remove('glow'); if (await say(slides[i].say.filter(s => !s.quiet), lit, { lead })) next.classList.add('glow'); };
  function show() {
    box.className = 'slide';
    box.innerHTML = slides[i].art;
    root.querySelectorAll('.pages i').forEach((p, k) => p.classList.toggle('on', k <= i));
    prev.style.visibility = i ? '' : 'hidden';
    next.innerHTML = i === slides.length - 1 ? '⭐' + ICON.next : ICON.next;
    box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { sfx.tap(); say(slides[i].say.filter(s => String(s.k) === b.dataset.k), lit); });
    tell(i ? 650 : 900);
  }
  const turn = async d => {
    if (busy) return;
    if (i + d >= slides.length) return go('play', { sub, stage, part });
    busy = true; i += d; hush();
    box.classList.add('leaving');
    await wait(260);
    busy = false;
    if (alive) show();
  };
  next.onclick = () => turn(1);
  prev.onclick = () => turn(-1);
  root.querySelector('.speak').onclick = () => tell(0);
  root.querySelector('.homebtn').onclick = () => go('stage', { sub, stage });
  show();
  return () => { alive = false; };
}
