// 한 판 5문제를 진행하는 화면
import { el, pick, compose, wait } from '../util.js';
import { say, sfx, K, hush } from '../speech.js';
import { state, record, save } from '../store.js';
import { makeRound } from '../subjects/index.js';
import { startTrace } from '../trace.js';
import { ICON } from './map.js';

const PRAISE = ['딩동댕! 정말 잘했어!', '와, 맞았어! 최고야!', '대단해! 별을 받았어!', '참 잘했어요!', '우와, 멋지다!', '맞았어! 콩이도 신나!'];
const HMM = ['괜찮아! 무엇이 다른지 같이 보자.', '아깝다! 콩이랑 같이 알아보자.', '음, 천천히 다시 살펴보자.'];

export function play(root, { sub, stage, part = null }, go) {
  const qs = makeRound(sub, stage, part);
  let i = 0, stop = null, alive = true;
  root.classList.add(sub);
  root.innerHTML = `<header><button class="round homebtn" aria-label="그만하고 돌아가기">${ICON.home}</button>
    <div class="steps" aria-hidden="true">${qs.map(() => '<span>★</span>').join('')}</div>
    <button class="round speak" aria-label="다시 듣기">${ICON.speak}</button></header><section class="q"></section>
    <footer><p class="note"></p><button class="nextbtn" aria-label="다음" hidden>${ICON.next}</button></footer>`;
  const box = root.querySelector('.q'), next = root.querySelector('.nextbtn'), steps = [...root.querySelectorAll('.steps span')];
  root.querySelector('.homebtn').onclick = () => go('stage', { sub, stage });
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

    const ask = lead => {
      const segs = [...q.say];
      if (q.sayChoices) q.choices.forEach((c, k) => segs.push({ ...c.say, choice: k }));
      return say(segs, s => box.querySelectorAll('.choice').forEach((b, k) => b.classList.toggle('talking', s?.choice === k)), { lead });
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
      await say([...q.after, K(pick(PRAISE))], null, { lead: 500 });
    };
    const miss = (segs, lead = 350) => { wrong++; sfx.soft(); return say(segs, null, { lead }); };
    /** 무엇이 다른지 나란히 보여 주고 설명한다. '다시 해 보기'를 누르면 문제로 돌아간다. */
    const explain = ({ mine, right }) => {
      const side = (x, c, t) => x ? `<button class="side2 ${c}"><small>${t}</small><div>${x.html}</div></button>` : '';
      const f = el(`<div class="fix" role="dialog" aria-label="다시 알아보기"><div class="sheet"><div class="sides">${side(mine, 'mine', '내가 고른 것')}${side(right, 'right2', mine ? '찾는 것' : '같이 해 보자')}</div><button class="nextbtn retry" aria-label="다시 해 보기">${ICON.again}</button></div></div>`);
      root.append(f);
      const lit = s => { f.querySelector('.mine')?.classList.toggle('lit', s?.at === 'mine'); f.querySelector('.right2').classList.toggle('lit', s?.at === 'right'); };
      const tag = (x, at) => (x?.say || []).map(s => ({ ...(typeof s === 'string' ? { ko: s } : s), at }));
      if (mine) f.querySelector('.mine').onclick = () => say(tag(mine, 'mine'), lit);
      f.querySelector('.right2').onclick = () => say(tag(right, 'right'), lit);
      f.querySelector('.retry').onclick = () => { f.classList.add('leaving'); setTimeout(() => f.remove(), 250); ask(500); };
      wrong++; sfx.soft();
      say([K(pick(HMM)), ...tag(mine, 'mine'), ...tag(right, 'right'), K('이제 다시 해 볼까?')], lit, { lead: 500 });
    };

    if (q.type === 'choice') {
      const g = el(`<div class="choices n${q.choices.length}">${q.choices.map((c, k) => `<button class="choice" data-k="${k}" aria-label="보기 ${k + 1}">${c.html}</button>`).join('')}</div>`);
      box.append(g);
      const btns = [...g.children];
      btns.forEach((b, k) => b.onclick = () => {
        if (done || b.classList.contains('off')) return;
        if (k === q.answer) { b.classList.add('right'); if (q.caption) b.append(el(`<small class="cap en">${q.caption}</small>`)); return win(); }
        b.classList.add('off');
        explain(q.why(q.choices[k]));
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
          const need = q.target[put.length], nm = t => q.font === 'en' ? { en: t } : q.names[t] || `${t}.`;
          miss([K('잠깐!'), '이 글자는', nm(q.tiles[k]), put.length ? '그다음에 올 글자는' : '맨 앞에 올 글자는', nm(need)]);
          slots.children[put.length].dataset.ghost = need;      // 빈칸에 흐리게 보여 주기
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
    ask(i ? 650 : 900);
  }
  next.onclick = async () => {
    if (!alive || next.hidden) return;
    next.hidden = true;
    if (++i >= qs.length) return go('result', { sub, stage, part });
    hush();
    box.classList.add('leaving');
    await wait(260);
    if (alive) show();
  };
  show();
  return () => { alive = false; stop?.(); };
}
