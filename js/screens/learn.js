// 배우기: 그림을 보고 듣고 눌러 본다. 정답도 점수도 없다.
import { say, sfx, hush, K } from '../speech.js';
import { wait, compose } from '../util.js';
import { byLetter } from '../subjects/hangul.js';
import { lessonsOf } from '../subjects/index.js';
import { idol } from '../character.js';
import { ICON, NAV, wireNav } from './map.js';

const keyRow = (list, cls) => `<div>${list.map(x => `<button class="key ko ${cls}" data-x="${x}">${x}</button>`).join('')}</div>`;
const makerHTML = m => `<div class="stagev"></div><div class="keys k-hangul">${keyRow(m.c, 'con')}${keyRow(m.v, 'vow')}${m.f ? keyRow(m.f, 'fin') : ''}</div>`;
/** 고른 글자를 말하고, 합쳐진 글자를 들려준다 */
function wireMaker(box, m) {
  const on = { con: m.c[0], vow: m.v[0], fin: '' }, view = box.querySelector('.stagev'), keys = [...box.querySelectorAll('.key')];
  const paint = () => {
    view.innerHTML = `<span class="eq ko"><b class="con">${on.con}</b><i>+</i><b class="vow">${on.vow}</b>${on.fin ? `<i>+</i><b class="fin">${on.fin}</b>` : ''}<i>=</i><button class="made2">${compose(on.con, on.vow, on.fin)}</button></span>`;
    view.querySelector('.made2').onclick = () => say(`${compose(on.con, on.vow, on.fin)}!`);
    keys.forEach(k => k.classList.toggle('on', ['con', 'vow', 'fin'].some(g => k.classList.contains(g) && k.dataset.x === on[g])));
  };
  keys.forEach(k => k.onclick = () => {
    const g = ['con', 'vow', 'fin'].find(x => k.classList.contains(x)), x = k.dataset.x;
    on[g] = g === 'fin' && on.fin === x ? '' : x;      // 받침은 다시 누르면 빠진다
    paint();
    say([g === 'fin' ? (on.fin ? `${byLetter[x][1]} 받침.` : '받침을 뺐어.') : `${byLetter[x][1]}.`, `${compose(on.con, on.vow, on.fin)}!`]);
  });
  paint();
}

export function learn(root, { sub, stage, part }, go) {
  const slides = lessonsOf(sub, stage)[part].slides;
  let i = 0, alive = true, busy = false;
  root.classList.add(sub);
  root.innerHTML = `<header>${NAV()}<div class="pages" aria-hidden="true">${slides.map(() => '<i></i>').join('')}</div><button class="round speak" aria-label="다시 듣기">${ICON.speak}</button></header>
    <section class="slide"></section>
    <footer class="lfoot"><button class="round prev" aria-label="앞으로">${ICON.next}</button><div class="guide">${idol()}</div><button class="nextbtn" aria-label="다음">${ICON.next}</button></footer>`;
  const box = root.querySelector('.slide'), prev = root.querySelector('.prev'), next = root.querySelector('.nextbtn');
  const lit = s => box.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('lit', s?.k != null && x.dataset.k === String(s.k)));
  const tell = async lead => { next.classList.remove('glow'); if (await say(slides[i].say.filter(s => !s.quiet), lit, { lead })) next.classList.add('glow'); };
  function show() {
    box.className = 'slide';
    box.innerHTML = slides[i].maker ? makerHTML(slides[i].maker) : slides[i].art;
    if (slides[i].maker) wireMaker(box, slides[i].maker);
    root.querySelectorAll('.pages i').forEach((p, k) => p.classList.toggle('on', k <= i));
    prev.style.visibility = i ? '' : 'hidden';
    next.innerHTML = i === slides.length - 1 ? '⭐' + ICON.next : ICON.next;
    // 누를 수 있는 카드에는 스피커 표시, 들어 본 카드는 별 표시
    const tappable = [...box.querySelectorAll('[data-k]')];
    tappable.forEach(b => b.onclick = e => {
      e.stopPropagation(); sfx.tap();
      b.classList.add('heard');
      const mine = slides[i].say.filter(s => String(s.k) === b.dataset.k), only = mine.filter(s => s.quiet);
      say(only.length ? only : mine, lit);
      if (box.querySelectorAll('button.lc').length && !box.querySelector('button.lc:not(.heard)')) next.classList.add('glow');
    });
    if (!tappable.length && !slides[i].maker) box.onclick = () => tell(0); else box.onclick = null;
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
  wireNav(root, go, () => i ? turn(-1) : go('stage', { sub, stage }));
  show();
  return () => { alive = false; };
}
