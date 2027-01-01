// 아이돌 친구 '별하': 직접 그린 캐릭터(실제 인물·기존 작품과 무관)와 성장·꾸미기 규칙
import { state, save } from './store.js';

export const FORMS = [
  { at: 0, name: '연습생 별하' }, { at: 30, name: '새내기 아이돌 별하' }, { at: 80, name: '인기 아이돌 별하' }, { at: 150, name: '슈퍼스타 별하' },
];
export const formOf = fed => FORMS.reduce((a, f, i) => fed >= f.at ? i : a, 0);

const star = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-20l6 13 14 1-11 10 4 14-13-8-13 8 4-14-11-10 14-1z" fill="${c}"/>`;
const heart = (x, y, s, c, more = '') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 16C-30-4-18-24 0-10 18-24 30-4 0 16Z" fill="${c}" ${more}/>`;
// 머리 색과 옷 색은 color: [밝은 색, 진한 색]. 나머지는 (0,0)을 붙는 자리로 삼아 그린다
export const ITEMS = [
  { id: 'ribbon', name: '리본', at: 5, slot: 'head', svg: '<path d="M0-6C-14-30-46-32-42-6-46 20-14 18 0-6 14-30 46-32 42-6 46 20 14 18 0-6Z" fill="#FF7FA0" stroke="#E0607F" stroke-width="3"/><circle cy="-6" r="9" fill="#E0607F"/>' },
  { id: 'mic', name: '마이크', at: 10, slot: 'hand', svg: '<g transform="rotate(-24)"><path d="M-7-4L-5 40H5L7-4Z" fill="#8E5FC9"/><circle cy="-18" r="17" fill="#F4F0FA" stroke="#C9B8E4" stroke-width="3"/><path d="M-14-18h28M-10-28h20M-10-8h20M0-34v32" stroke="#C9B8E4" stroke-width="2.5"/><rect x="-11" y="-6" width="22" height="8" rx="4" fill="#FFC93C"/></g>' },
  { id: 'hairpink', name: '분홍 머리', at: 15, slot: 'hair', color: ['#FF9CC2', '#E8709F'] },
  { id: 'heartglass', name: '하트 안경', at: 25, slot: 'face', svg: [-25, 25].map(x => heart(x, 2, 1.15, '#FF7FA0', 'fill-opacity=".45" stroke="#E0447A" stroke-width="4"')).join('') + '<path d="M-7-3h14" stroke="#E0447A" stroke-width="4.5"/>' },
  { id: 'dresssky', name: '하늘색 무대 옷', at: 35, slot: 'dress', color: ['#7CC8F0', '#3F9BD0'] },
  { id: 'starpins', name: '별 머리핀', at: 45, slot: 'head', svg: star(-44, 26, .95, '#FFC93C') + star(-26, 8, .6, '#FF8FC0') + star(44, 26, .95, '#FFC93C') + star(26, 8, .6, '#7CC8F0') },
  { id: 'necklace', name: '별 목걸이', at: 55, slot: 'neck', svg: `<path d="M-26-10Q0 30 26-10" fill="none" stroke="#F59BC4" stroke-width="6" stroke-dasharray="1 9" stroke-linecap="round"/>${star(0, 16, .6, '#FFC93C')}` },
  { id: 'hairpurple', name: '보라 머리', at: 70, slot: 'hair', color: ['#B58BE0', '#8E5FC9'] },
  { id: 'headset', name: '무대 헤드셋', view: '-82 -34 164 156', at: 85, slot: 'head', svg: '<path d="M-64 66C-70-22 70-22 64 66" fill="none" stroke="#6B5D8E" stroke-width="9"/><rect x="-76" y="52" width="24" height="38" rx="11" fill="#FF8FC0" stroke="#E0607F" stroke-width="3"/><rect x="52" y="52" width="24" height="38" rx="11" fill="#FF8FC0" stroke="#E0607F" stroke-width="3"/><path d="M-62 88Q-58 112-34 106" fill="none" stroke="#6B5D8E" stroke-width="5"/><circle cx="-32" cy="105" r="7" fill="#6B5D8E"/>' },
  { id: 'dresspurple', name: '보라색 무대 옷', at: 100, slot: 'dress', color: ['#B99AEB', '#8760CC'] },
  { id: 'wings', name: '반짝 날개', at: 115, slot: 'back', svg: '<g fill="#F1F8FF" stroke="#9FD3F2" stroke-width="4" stroke-linejoin="round"><path d="M-20 0C-60-90-130-80-122-30-140-6-116 16-102 16-102 44-50 50-20 20Z"/><path d="M20 0C60-90 130-80 122-30 140-6 116 16 102 16 102 44 50 50 20 20Z"/></g>' + star(-88, -22, .7, '#FFD25E') + star(88, -22, .7, '#FFD25E') },
  { id: 'lightstick', name: '별 응원봉', at: 130, slot: 'hand', svg: `<g transform="rotate(14)"><rect x="-6" y="-6" width="12" height="46" rx="6" fill="#fff" stroke="#E3D6EE" stroke-width="2"/><circle cy="-26" r="27" fill="#FFF3C4" fill-opacity=".85" stroke="#FFC93C" stroke-width="4"/>${star(0, -25, .85, '#FFC93C')}</g>` },
  { id: 'hairblue', name: '파랑 머리', at: 145, slot: 'hair', color: ['#7FB6F5', '#4A86D0'] },
  { id: 'dressgold', name: '황금 무대 옷', at: 165, slot: 'dress', color: ['#FFD25E', '#E5A520'] },
  { id: 'catears', name: '고양이 귀 머리띠', at: 190, slot: 'head', svg: '<path d="M-56 30Q0-26 56 30" fill="none" stroke="#4A3B4F" stroke-width="7"/><path d="M-54 18L-48-34-14-2Z M54 18L48-34 14-2Z" fill="#4A3B4F" stroke="#4A3B4F" stroke-width="6" stroke-linejoin="round"/><path d="M-46 4L-43-18-28-4Z M46 4L43-18 28-4Z" fill="#FF9DC4"/>' },
  { id: 'tiara', name: '왕관', at: 220, slot: 'head', svg: '<path d="M-46 14L-52-26-24-8 0-46 24-8 52-26 46 14Q0 0-46 14Z" fill="#FFC93C" stroke="#E0A520" stroke-width="4" stroke-linejoin="round"/>' + heart(0, -10, .55, '#E85D8E') + '<circle cx="-28" cy="0" r="6" fill="#7CC8F0"/><circle cx="28" cy="0" r="6" fill="#7CC8F0"/>' },
];
export const owned = (fed = state.fed) => ITEMS.filter(i => fed >= i.at);
const SKIN = '#FFE1CF', SKIN2 = '#F6C6AC', INK = '#4A3B4F';
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ARM_L = 'M122 190Q100 206 102 228', ARM_R = 'M178 190Q204 204 217 180';

// 모습마다 다른 뒷머리와 옷
const HAIR = [
  (c, d) => `<path d="M196 62C246 50 262 104 240 168 232 186 220 176 222 160 226 124 214 96 190 90Z" fill="${c}"/><ellipse cx="198" cy="76" rx="9" ry="14" fill="#FFC93C" transform="rotate(-28 198 76)"/><circle cx="150" cy="104" r="67" fill="${d}"/>`,
  (c, d) => [1, -1].map(s => `<g transform="translate(150 0) scale(${s} 1)"><path d="M52 66C112 48 126 116 108 178 102 196 86 190 88 172 90 138 78 108 48 100Z" fill="${c}"/><circle cx="58" cy="80" r="10" fill="#FF7FA0"/></g>`).join('') + `<circle cx="150" cy="104" r="67" fill="${d}"/>`,
  (c, d) => `<path d="M84 100C64 150 92 176 72 222 96 240 112 226 116 210H184C188 226 204 240 228 222 208 176 236 150 216 100Z" fill="${c}"/><circle cx="150" cy="104" r="68" fill="${d}"/>`,
  (c, d) => `<path d="M82 98C56 150 88 184 58 244 86 268 112 244 118 214H182C188 244 214 268 242 244 212 184 244 150 218 98Z" fill="${c}"/><circle cx="150" cy="104" r="69" fill="${d}"/>`,
];
const shoes = (c, y = 278) => [132, 168].map(x => `<ellipse cx="${x}" cy="${y}" rx="17" ry="10" fill="${c}"/>`).join('');
const legs = sock => [134, 166].map(x => line(`M${x} 246V270`, SKIN, 14) + line(`M${x} 262V272`, sock, 15)).join('');
const arms = (sleeve, w) => line(ARM_L, SKIN, 14) + line(ARM_R, SKIN, 14) + (w ? line('M122 190Q104 203 102 216', sleeve, 19) + line('M178 190Q200 203 212 188', sleeve, 19) : [122, 178].map(x => `<circle cx="${x}" cy="190" r="15" fill="${sleeve}"/>`).join(''));
const OUTFIT = [
  (c, d) => [134, 166].map(x => line(`M${x} 232V266`, '#8D83A8', 22)).join('') + shoes('#fff') + [132, 168].map(x => line(`M${x - 12} 284H${x + 12}`, c, 5)).join('') + arms(c, 1)
    + `<path d="M118 182Q150 168 182 182L186 236Q150 248 114 236Z" fill="${c}"/><path d="M130 176Q150 200 170 176" fill="none" stroke="${d}" stroke-width="7" stroke-linecap="round"/>${star(150, 216, .8, '#fff')}`,
  (c, d) => legs('#FFD3E5') + shoes(d) + arms(c) + `<path d="M124 180Q150 170 176 180L176 206 204 250Q150 268 96 250L124 206Z" fill="${c}"/><path d="M123 204Q150 212 177 204" stroke="${d}" stroke-width="8" fill="none"/><path d="M128 178L150 194 172 178" fill="#fff"/>${heart(150, 208, .55, '#fff')}`,
  (c, d) => legs('#F3E3FA') + shoes('#FFF') + arms(c) + `<path d="M118 214L88 258Q104 268 116 258 128 270 140 260 150 270 160 260 172 270 184 258 196 268 212 258L182 214Z" fill="${d}"/><path d="M122 204L98 240Q110 250 122 241 136 252 150 242 164 252 178 241 190 250 202 240L178 204Z" fill="#fff" opacity=".92"/><path d="M124 180Q150 170 176 180L178 204 192 226Q150 240 108 226L122 204Z" fill="${c}"/><path d="M122 204Q150 212 178 204" stroke="${d}" stroke-width="8" fill="none"/>${star(150, 194, .7, '#FFF3C4')}${star(122, 222, .35, '#fff')}${star(178, 222, .35, '#fff')}`,
  (c, d) => arms(c) + `<path d="M122 204Q100 250 74 274 92 290 108 280 128 294 150 283 172 294 192 280 208 290 226 274 200 250 178 204Z" fill="${d}"/><path d="M122 204Q110 240 92 264 120 280 150 270 180 280 208 264 190 240 178 204Z" fill="${c}"/><path d="M124 180Q150 170 176 180L180 208Q150 218 120 208Z" fill="${c}"/><path d="M121 206Q150 216 179 206" stroke="#FFF3C4" stroke-width="8" fill="none"/>${star(150, 196, .8, '#FFF3C4')}${star(124, 246, .5, '#fff')}${star(160, 232, .4, '#fff')}${star(178, 254, .55, '#fff')}${star(146, 258, .42, '#FFF3C4')}`,
];
const eyes = happy => happy
  ? line('M114 120q11-15 22 0M164 120q11-15 22 0', INK, 5.5)
  : [125, 175].map((x, i) => `<g class="eye"><ellipse cx="${x}" cy="118" rx="10" ry="13" fill="${INK}"/><ellipse cx="${x}" cy="123" rx="7" ry="6.5" fill="#8E6BC4"/><circle cx="${x + 3.5}" cy="112" r="4" fill="#fff"/><circle cx="${x - 3.5}" cy="123" r="2" fill="#fff"/></g>${line(i ? 'M184 114q5 1 9-2' : 'M116 114q-5 1-9-2', INK, 3.5)}`).join('');
const head = (c, d, happy) => `<path d="M142 160h16v20q-8 7-16 0z" fill="${SKIN2}"/><circle cx="91" cy="122" r="10" fill="${SKIN}"/><circle cx="209" cy="122" r="10" fill="${SKIN}"/><ellipse cx="150" cy="114" rx="59" ry="55" fill="${SKIN}"/>
  ${eyes(happy)}<g fill="#FF9DB0" opacity=".65"><ellipse cx="108" cy="138" rx="11" ry="7"/><ellipse cx="192" cy="138" rx="11" ry="7"/></g>
  ${happy ? '<path d="M137 138Q150 143 163 138 161 157 150 157 139 157 137 138Z" fill="#D9506F"/><path d="M143 151q7-5 14 0-3 6-7 6t-7-6z" fill="#FF9DB0"/>' : line('M141 141q9 9 18 0', '#D9506F', 4)}
  <path d="M84 128C78 62 112 36 150 36S222 62 216 128C212 104 204 90 190 78 182 92 166 96 152 78 140 96 112 96 106 82 94 92 88 106 84 128Z" fill="${c}"/><path d="M118 52q14-9 30-9" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".45"/><path d="M84 116q-6 30 6 50 10-10 6-44zM216 116q6 30-6 50-10-10-6-44z" fill="${c}"/>`;
const AT = { head: [150, 44, .85], face: [150, 118, .92], neck: [150, 186, .9], back: [150, 196, 1.05], hand: [218, 172, .95] };

export function idol({ fed = state.fed, wear = state.wear, mood = '' } = {}) {
  const f = formOf(fed), on = ITEMS.filter(i => wear[i.slot] === i.id);
  const tint = (slot, base) => on.find(i => i.slot === slot)?.color || base;
  const [h, h2] = tint('hair', ['#8A5743', '#6E4232']), [c, d] = tint('dress', ['#FF8FC0', '#E0609A']);
  const put = slot => on.filter(i => i.slot === slot).map(i => { const [x, y, s] = AT[slot]; return `<g transform="translate(${x} ${y}) scale(${s})">${i.svg}</g>`; }).join('');
  return `<svg class="idol ${mood}" viewBox="0 -24 300 324" role="img" aria-label="${FORMS[f].name}"><ellipse cx="150" cy="288" rx="84" ry="9" fill="${INK}" opacity=".1"/>
    <g class="sway">${put('back')}${HAIR[f](h, h2)}${OUTFIT[f](c, d)}${put('hand')}<circle cx="217" cy="180" r="9" fill="${SKIN}"/>${head(h, h2, mood === 'happy')}${put('neck')}${put('face')}${put('head')}</g>
    ${f === 3 ? `<g class="twinkle">${star(40, 60, .7, '#FFD25E')}${star(262, 40, .55, '#FF9DC4')}${star(28, 170, .5, '#A9DBF7')}${star(276, 120, .6, '#FFD25E')}</g>` : ''}</svg>`;
}
const VIEW = { head: '-82 -62 164 130', neck: '-46 -20 92 60', face: '-62 -36 124 72', back: '-140 -90 280 140', hand: '-50 -60 100 110', hair: '78 30 144 142', dress: '94 168 112 92' };
export const itemIcon = i => `<svg viewBox="${i.view || VIEW[i.slot]}" aria-hidden="true">${i.slot === 'hair' ? HAIR[1](...i.color) + head(...i.color, false) : i.slot === 'dress' ? OUTFIT[1](...i.color) : i.svg}</svg>`;

/** 모은 별빛을 모두 주고, 무엇이 달라졌는지 알려 준다 */
export function feed() {
  const before = state.fed, n = state.basket;
  state.fed += n; state.basket = 0;
  const grew = formOf(state.fed) > formOf(before) ? formOf(state.fed) : 0;
  const items = ITEMS.filter(i => before < i.at && state.fed >= i.at);
  for (const i of items) state.wear[i.slot] = i.id;     // 새 선물은 바로 입어 본다
  save();
  return { n, before, grew, items };
}
