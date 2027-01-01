import { say as talk, sfx, hush, K } from '../speech.js';
import { state, save } from '../store.js';
import { idol, feed, formOf, FORMS, ITEMS, itemIcon, owned } from '../character.js';
import { NAV, wireNav } from './map.js';

const say = (t, o) => talk([t].flat().map(K), null, o);
/** 별하 꾸미기 방: 옷 입히기와 얼마나 자랐는지 보기 */
export function room(root, _, go) {
  const f = feed();      // 판을 끝내지 않고 나왔을 때 남은 별도 여기서 먹는다
  root.innerHTML = `<header>${NAV(false)}<div class="growbar"></div><span class="spacer"></span></header><div class="beam"></div><div class="beam b2"></div>
    <button class="pet" aria-label="별하"></button><div class="closet"></div>`;
  const pet = root.querySelector('.pet'), closet = root.querySelector('.closet');
  const form = formOf(state.fed), next = FORMS[form + 1];
  const pct = next ? (state.fed - FORMS[form].at) / (next.at - FORMS[form].at) * 100 : 100;
  root.querySelector('.growbar').innerHTML = `<span class="mini">${idol({ wear: {} })}</span><div class="bar"><i style="width:${pct}%"></i><b>⭐ ${state.fed}</b></div>${next ? `<span class="mini shadow">${idol({ fed: next.at, wear: {} })}</span>` : ''}`;
  const paint = mood => {
    pet.innerHTML = idol({ mood });
    closet.innerHTML = ITEMS.map(i => state.fed >= i.at
      ? `<button class="item ${state.wear[i.slot] === i.id ? 'on' : ''}" data-id="${i.id}" aria-label="${i.name}">${itemIcon(i)}</button>`
      : `<button class="item locked" aria-label="아직 없는 선물">🎁</button>`).join('');
    closet.querySelectorAll('.item').forEach(b => b.onclick = () => {
      const i = ITEMS.find(x => x.id === b.dataset.id);
      if (!i) return say('별을 더 모으면 선물이 열려!');
      if (state.wear[i.slot] === i.id) delete state.wear[i.slot]; else { state.wear[i.slot] = i.id; say(`${i.name}! 예쁘지?`); }
      save(); paint('happy');
    });
  };
  wireNav(root, go, () => go('home'));
  pet.onclick = () => { hush(); sfx.song(); paint('happy'); };
  paint(f.n ? 'happy' : '');
  say([...(f.grew ? [`와! ${FORMS[f.grew].name}가 됐어!`] : []), owned().length ? '무대 의상실이야! 마음대로 꾸며 줘. 나를 누르면 노래할게!' : '문제를 풀어서 별을 모으면, 예쁜 선물이 생겨!'], { lead: 700 });
}
