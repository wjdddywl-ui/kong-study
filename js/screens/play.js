// 한 판 5문제를 진행하는 화면
import { el, pick, compose } from '../util.js';
import { say, sfx } from '../speech.js';
import { state, record, save } from '../store.js';
import { makeRound } from '../subjects/index.js';
import { startTrace } from '../trace.js';
import { ICON } from './map.js';

const PRAISE = ['딩동댕! 정말 잘했어!', '와, 맞았어! 최고야!', '대단해! 별을 받았어!', '참 잘했어요!', '우와, 멋지다!', '맞았어! 콩이도 신나!'];
const RETRY = ['괜찮아, 다시 골라 볼까?', '음, 한 번 더 생각해 보자!', '아깝다! 다른 걸 골라 볼까?'];

export function play(root, { sub, stage }, go) {
  const qs = makeRound(sub, stage);
  let i = 0, stop = null, alive = true;
  root.classList.add(sub);
  root.innerHTML = `<header><button class="round homebtn" aria-label="그만하고 돌아가기">${ICON.home}</button>
    <div class="steps" aria-hidden="true">${qs.map(() => '<span>★</span>').join('')}</div>
    <button class="round speak" aria-label="다시 듣기">${ICON.speak}</button></header><section class="q"></section>
    <footer><p class="note"></p><button class="nextbtn" aria-label="다음" hidden>${ICON.next}</button></footer>`;
  const box = root.querySelector('.q'), next = root.querySelector('.nextbtn'), steps = [...root.querySelectorAll('.steps span')];
  root.querySelector('.homebtn').onclick = () => go('map', { sub });
  const speaker = root.querySelector('.speak');

  function show() {
    const q = qs[i];
    let wrong = 0, done = false;
    stop?.(); stop = null;
    next.hidden = true;
    steps.forEach((s, k) => { s.classList.toggle('now', k === i); });
    root.querySelector('.note').textContent = q.note;
    box.className = `q t-${q.type} ${q.show ? 'has-show' : ''}`;
    box.innerHTML = q.show ? `<div class="show">${q.show}</div>` : '';

    const ask = () => {
      const segs = [...q.say];
      if (q.sayChoices) q.choices.forEach((c, k) => segs.push({ ...c.say, choice: k }));
      return say(segs, s => box.querySelectorAll('.choice').forEach((b, k) => b.classList.toggle('talking', s?.choice === k)));
    };
    speaker.onclick = () => done ? say(q.after.length ? q.after : q.say) : ask();

    // 정답: 별 하나. 따라 쓰기·따라 말하기(practice)는 별만 받고 정답률에는 넣지 않는다.
    const win = async () => {
      if (done) return;
      done = true;
      sfx.good();
      if (!q.practice) record(sub, q.stage, wrong === 0);
      state.basket++; save();
      steps[i].classList.add('got');
      box.classList.add('done');
      next.hidden = false;
      await say([...q.after, pick(PRAISE)]);
    };
    const miss = () => { wrong++; sfx.soft(); say([pick(RETRY), ...(q.hint || [])]); };

    if (q.type === 'choice') {
      const g = el(`<div class="choices n${q.choices.length}">${q.choices.map((c, k) => `<button class="choice" data-k="${k}" aria-label="보기 ${k + 1}">${c.html}</button>`).join('')}</div>`);
      box.append(g);
      const btns = [...g.children];
      btns.forEach((b, k) => b.onclick = () => {
        if (done || b.classList.contains('off')) return;
        if (k === q.answer) { b.classList.add('right'); if (q.caption) b.append(el(`<small class="cap en">${q.caption}</small>`)); return win(); }
        b.classList.add('off');
        miss();
        if (wrong >= 2) btns[q.answer].classList.add('help');      // 두 번 틀리면 살짝 알려 주기
      });
    } else if (q.type === 'tiles') {
      const put = [];
      const slots = el(`<div class="slots ${q.font}">${q.target.map(() => '<span></span>').join('')}</div>`);
      const g = el(`<div class="tiles ${q.font}">${q.tiles.map(t => `<button class="tile">${t}</button>`).join('')}</div>`);
      box.append(slots, g);
      let slips = 0;
      [...g.children].forEach((b, k) => b.onclick = () => {
        if (done || b.classList.contains('used')) return;
        if (q.tiles[k] === q.target[put.length]) {
          sfx.tap(); b.classList.add('used'); slots.children[put.length].textContent = q.tiles[k]; slots.children[put.length].className = 'in';
          put.push(q.tiles[k]); slips = 0;
          g.querySelectorAll('.help').forEach(x => x.classList.remove('help'));
          if (put.length === q.target.length) {
            if (q.jamo) slots.append(el(`<b class="made">${compose(...q.target)}</b>`));
            win();
          }
        } else {
          b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          miss();
          if (++slips >= 2) [...g.children].find((x, j) => !x.classList.contains('used') && q.tiles[j] === q.target[put.length])?.classList.add('help');
        }
      });
    } else if (q.type === 'trace') {
      const c = el(`<div class="tracebox"><canvas aria-label="${q.note}"></canvas>${q.side ? `<span class="side emo">${q.side}</span>` : ''}</div>`);
      box.append(c);
      stop = startTrace(c.firstElementChild, q.letter, { onStroke: () => sfx.tap(), onDone: win });
    } else if (q.type === 'speak') {
      const g = el(`<div class="speakrow"><button class="bigbtn listen" aria-label="다시 듣기">${ICON.speak}</button><button class="bigbtn said" aria-label="따라 말했어요">🗣️<span>✔</span></button></div>`);
      box.append(g);
      g.querySelector('.listen').onclick = () => say(q.phrase);
      g.querySelector('.said').onclick = win;
    }
    ask();
  }
  next.onclick = () => { if (!alive) return; if (++i < qs.length) show(); else go('result', { sub, stage }); };
  show();
  return () => { alive = false; stop?.(); };
}
