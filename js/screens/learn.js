// 배우기: 그림을 보고 듣고 눌러 본다. 정답도 점수도 없다. 카드를 모두 눌러 봐야 다음으로 넘어간다(이미 끝낸 책은 자유).
import { say, sfx, hush, K } from '../speech.js';
import { wait, compose } from '../util.js';
import { byLetter } from '../subjects/hangul.js';
import { partOf } from '../store.js';
import { lessonsOf } from '../subjects/index.js';
import { idol } from '../character.js';
import { ICON, NAV, wireNav } from './map.js';

const keyRow = (list, cls) => `<div>${list.map(x => `<button class="key ko ${cls}" data-x="${x}">${x}</button>`).join('')}</div>`;
const makerHTML = m => `<div class="stagev"></div><div class="keys k-hangul">${keyRow(m.c, 'con')}${keyRow(m.v, 'vow')}${m.f ? keyRow(m.f, 'fin') : ''}</div>`;
/** 고른 글자를 말하고, 합쳐진 글자를 들려준다 */
function wireMaker(box, m, made) {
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
    say([g === 'fin' ? (on.fin ? `${byLetter[x][1]} 받침.` : '받침을 뺐어.') : `${byLetter[x][1]}.`, `${compose(on.con, on.vow, on.fin)}!`]).then(ok => ok && made());
  });
  paint();
}

/** 눌러 보는 놀이: 누를 때마다 그림이 바뀌고 수를 읽는다. 다 하면 마무리 말까지 듣고 끝난다 */
function wireAct(box, game, ended) {
  const paint = () => {
    box.innerHTML = game.html();
    box.querySelectorAll('[data-t]').forEach(b => b.onclick = e => {
      e.stopPropagation(); sfx.tap();
      const was = game.done, words = game.tap(b.dataset.t);
      paint();
      if (!game.done) return words.length && say(words);
      say(was && words.length ? words : [...words, ...game.finale]).then(ok => ok && ended());
    });
  };
  paint();
}

export function learn(root, { sub, stage, part }, go) {
  const slides = lessonsOf(sub, stage)[part].slides;
  let i = 0, alive = true, busy = false, count = 0, game = null;
  const ready = new Set(partOf(sub, stage) > part ? slides.keys() : []);      // 다 본 장면
  root.classList.add(sub);
  root.innerHTML = `<header>${NAV()}<div class="pages" aria-hidden="true">${slides.map(() => '<i></i>').join('')}</div><button class="round speak" aria-label="다시 듣기">${ICON.speak}</button></header>
    <section class="slide"></section>
    <footer class="lfoot"><button class="round prev" aria-label="앞으로">${ICON.next}</button><div class="guide">${idol()}</div><button class="nextbtn" aria-label="다음">${ICON.next}</button></footer>`;
  const box = root.querySelector('.slide'), prev = root.querySelector('.prev'), next = root.querySelector('.nextbtn');
  const lit = s => box.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('lit', s?.k != null && x.dataset.k === String(s.k)));
  const paintNext = () => { const ok = ready.has(i); next.classList.toggle('glow', ok); next.classList.toggle('wait', !ok); };
  const finish = at => { if (!alive) return; ready.add(at); if (at === i) paintNext(); };
  const cardsLeft = () => [...box.querySelectorAll('button.lc:not(.heard)')];
  // 눌러 볼 것이 있는 장면은 다 눌러야 하고, 없는 장면은 설명을 끝까지 들으면 된다
  const byTap = () => slides[i].maker || slides[i].act || slides[i].need || box.querySelector('button.lc');
  const tell = async lead => { const at = i; if (game?.done) { if (await say(game.finale) && at === i) finish(at); return; } if (await say(slides[i].say.filter(s => !s.quiet), lit, { lead }) && at === i && !byTap()) finish(at); };
  const notYet = () => {
    next.classList.remove('shake'); void next.offsetWidth; next.classList.add('shake');
    if (game?.done) return tell(0);
    const left = slides[i].act ? [...box.querySelectorAll(box.querySelector('.opt') ? '.opt' : '.todo')] : cardsLeft();
    left.forEach(c => { c.classList.remove('callme'); void c.offsetWidth; c.classList.add('callme'); });
    say(slides[i].act ? '반짝이는 것을 눌러 봐!' : slides[i].maker ? '글자를 세 개 만들어 보자!' : slides[i].need ? '숫자를 열 개 눌러 보자!' : left.length ? '아직 안 들어 본 카드가 있어. 반짝이는 카드를 눌러 봐!' : '끝까지 들어 보자!')
      .then(ok => { if (ok && alive && !byTap()) tell(0); });
  };
  function show() {
    box.className = 'slide';
    box.innerHTML = slides[i].maker ? makerHTML(slides[i].maker) : slides[i].art;
    const at = i; count = 0;
    game = slides[i].act?.make() || null;
    if (game) wireAct(box, game, () => finish(at));
    if (slides[i].maker) wireMaker(box, slides[i].maker, () => { if (++count >= 3) finish(at); });
    root.querySelectorAll('.pages i').forEach((p, k) => p.classList.toggle('on', k <= i));
    prev.style.visibility = i ? '' : 'hidden';
    next.innerHTML = i === slides.length - 1 ? '⭐' + ICON.next : ICON.next;
    // 누를 수 있는 카드에는 스피커 표시, 들어 본 카드는 별 표시
    const tappable = [...box.querySelectorAll('[data-k]')];
    tappable.forEach(b => b.onclick = e => {
      e.stopPropagation(); sfx.tap();
      const mine = slides[i].say.filter(s => String(s.k) === b.dataset.k), only = mine.filter(s => s.quiet);
      b.classList.remove('callme');
      b.classList.add('heard');      // 색은 누르자마자 바뀐다
      say(only.length ? only : mine, lit).then(ok => {      // 다 누르고 마지막 소리가 끝나면 다음 버튼이 켜진다
        if (!ok || at !== i) return;
        if (slides[i].need ? box.querySelectorAll('.heard').length >= slides[i].need : byTap() && !cardsLeft().length) finish(at);
      });
    });
    if (!tappable.length && !slides[i].maker && !game) box.onclick = () => tell(0); else box.onclick = null;
    paintNext();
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
  next.onclick = () => ready.has(i) ? turn(1) : busy || notYet();
  prev.onclick = () => turn(-1);
  root.querySelector('.speak').onclick = () => tell(0);
  wireNav(root, go, () => i ? turn(-1) : go('stage', { sub, stage }));
  show();
  return () => { alive = false; };
}
