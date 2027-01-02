import { el, wait } from '../util.js';
import { say, sfx, K } from '../speech.js';
import { state, stat, save, STAGES, tryUnlock, partOf, finishPart } from '../store.js';
import { lessonsOf } from '../subjects/index.js';
import { idol, feed, itemIcon, FORMS } from '../character.js';
import { ICON } from './map.js';

export function result(root, { sub, stage, part = null }, go) {
  let alive = true;
  stat(sub, stage).rounds++; save();
  finishPart(sub, stage, part);
  const total = lessonsOf(sub, stage).length, left = partOf(sub, stage) < total;
  const opened = tryUnlock(sub, stage, total), before = idol(), f = feed();
  root.innerHTML = `<div class="beam"></div><div class="beam b2"></div><div class="party" aria-hidden="true"></div><div class="stagebox"><div class="idolbox">${before}</div><div class="gift"></div></div>
    <div class="meal">${'<span>⭐</span>'.repeat(Math.min(f.n, 10))}</div>
    <div class="actions" hidden><button class="bigbtn again" aria-label="한 번 더">${ICON.again}</button><button class="bigbtn gomap ${opened ? 'glow' : ''}" aria-label="단계 지도로">${opened ? `<b>${opened}</b>` : ''}${ICON.next}</button><button class="bigbtn gohome" aria-label="홈으로">${ICON.home}</button></div>`;
  const box = root.querySelector('.idolbox'), gift = root.querySelector('.gift'), acts = root.querySelector('.actions');
  root.querySelector('.again').onclick = () => go('play', { sub, stage, part });
  root.querySelector('.gomap').onclick = () => opened ? go('map', { sub, opened }) : go('stage', { sub, stage });
  root.querySelector('.gohome').onclick = () => go('home');
  (async () => {
    say(K('다섯 문제를 다 풀었어! 별빛을 받아서 무대에 설 거야!'), null, { lead: 600 });
    await wait(1500);
    for (const s of root.querySelectorAll('.meal span')) { if (!alive) return; s.classList.add('fly'); await wait(330); sfx.eat(); }
    await wait(300);
    if (!alive) return;
    box.innerHTML = idol({ mood: 'happy' });
    acts.hidden = false;
    sfx.song();
    const talk = ['고마워! 네 덕분에 반짝반짝 빛나!'];
    if (f.grew || f.items.length || opened) {
      box.classList.add('grow');
      root.querySelector('.party').innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="left:${i * 37 % 100}%;animation-delay:${i % 7 * .12}s;background:${['#FF9DB0', '#7CC8F0', '#FFD25E', '#7DD3A8', '#B58BE0'][i % 5]}"></i>`).join('');
    }
    if (f.grew) talk.push(`와! ${FORMS[f.grew].name}가 됐어!`);
    for (const it of f.items) { gift.append(el(`<span>${itemIcon(it)}</span>`)); talk.push(`선물이야! ${it.name}!`); }
    if (opened) talk.push(`${opened}단계가 열렸어!`);
    if (!opened && left) talk.push('다음에는 새로운 것을 배워 보자!');
    else if (!opened && stage === state.unlocked[sub] && stage < STAGES) talk.push('별 여덟 개를 채우면, 다음 단계가 열려!');
    say(talk.map(K), null, { lead: 3200 });   // 노래가 끝난 다음에 말한다
  })();
  return () => { alive = false; };
}
