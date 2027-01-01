import { say as talk, sfx, K } from '../speech.js';
import { state, save } from '../store.js';
import { kong, feed, formOf, FORMS, ITEMS, itemIcon, owned } from '../character.js';
import { ICON } from './map.js';

const say = (t, o) => talk([t].flat().map(K), null, o);
/** 콩이 방: 옷 입히기와 얼마나 자랐는지 보기 */
export function room(root, _, go) {
  const f = feed();      // 판을 끝내지 않고 나왔을 때 남은 별도 여기서 먹는다
  root.innerHTML = `<header><button class="round homebtn" aria-label="홈으로">${ICON.home}</button><div class="growbar"></div><span></span></header>
    <button class="pet" aria-label="콩이"></button><div class="closet"></div>`;
  const pet = root.querySelector('.pet'), closet = root.querySelector('.closet');
  const form = formOf(state.fed), next = FORMS[form + 1];
  const pct = next ? (state.fed - FORMS[form].at) / (next.at - FORMS[form].at) * 100 : 100;
  root.querySelector('.growbar').innerHTML = `<span class="mini">${kong({ wear: {} })}</span><div class="bar"><i style="width:${pct}%"></i><b>⭐ ${state.fed}</b></div>${next ? `<span class="mini shadow">${kong({ fed: next.at, wear: {} })}</span>` : ''}`;
  const paint = mood => {
    pet.innerHTML = kong({ mood });
    closet.innerHTML = ITEMS.map(i => state.fed >= i.at
      ? `<button class="item ${state.wear[i.slot] === i.id ? 'on' : ''}" data-id="${i.id}" aria-label="${i.name}">${itemIcon(i)}</button>`
      : `<button class="item locked" aria-label="아직 없는 선물">🎁</button>`).join('');
    closet.querySelectorAll('.item').forEach(b => b.onclick = () => {
      const i = ITEMS.find(x => x.id === b.dataset.id);
      if (!i) return say('별을 더 모으면 선물이 열려!');
      if (!form) return say('알에서 태어나면 입을 수 있어!');
      if (state.wear[i.slot] === i.id) delete state.wear[i.slot]; else { state.wear[i.slot] = i.id; say(`${i.name}! 예쁘지?`); }
      save(); paint('happy');
    });
  };
  root.querySelector('.homebtn').onclick = () => go('home');
  pet.onclick = () => { sfx.good(); paint('happy'); say(form ? '삐약삐약! 간지러워!' : '톡톡! 별을 먹으면 곧 태어날 거야!'); };
  paint(f.n ? 'happy' : '');
  const hello = form ? (owned().length ? '콩이 방이야! 옷을 골라 입혀 줘.' : '콩이 방이야! 별을 모으면 옷이 생겨.') : '별을 먹으면 알에서 태어날 거야!';
  say([...(f.n ? ['냠냠, 별이 맛있다!'] : []), ...(f.grew ? ['와! 콩이가 쑥쑥 자랐어!'] : []), hello], { lead: 700 });
}
