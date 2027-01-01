// 병아리 친구 '콩이': 직접 그린 캐릭터와 성장·옷 규칙
import { state, save } from './store.js';

export const FORMS = [
  { at: 0, name: '알' }, { at: 10, name: '아기 콩이' }, { at: 50, name: '어린이 콩이' }, { at: 120, name: '다 큰 콩이' },
];
export const formOf = fed => FORMS.findLastIndex ? FORMS.findLastIndex(f => fed >= f.at) : FORMS.reduce((a, f, i) => fed >= f.at ? i : a, 0);

// 각 물건은 (0,0)을 붙는 자리로 삼아 그린다
export const ITEMS = [
  { id: 'ribbon', name: '리본', at: 15, slot: 'head', svg: '<path d="M0-6C-14-30-46-32-42-6-46 20-14 18 0-6 14-30 46-32 42-6 46 20 14 18 0-6Z" fill="#FF7FA0" stroke="#E0607F" stroke-width="3"/><circle cy="-6" r="9" fill="#E0607F"/>' },
  { id: 'scarf', name: '목도리', at: 25, slot: 'neck', svg: '<path d="M-58-8Q0 22 58-8L56 14Q0 42-56 14Z" fill="#5FB4EA"/><path d="M22 18l8 44 22-4-8-46z" fill="#4A9FD6"/><path d="M-30 4l4 20M0 8v20M30 4l-4 18" stroke="#fff" stroke-width="5"/>' },
  { id: 'straw', name: '밀짚모자', at: 40, slot: 'head', svg: '<ellipse cy="2" rx="74" ry="15" fill="#F2CE7E" stroke="#D9AE55" stroke-width="3"/><path d="M-40 0Q-38-48 0-48T40 0Z" fill="#F7DB98" stroke="#D9AE55" stroke-width="3"/><path d="M-41-8Q0 6 41-8V4Q0 16-41 4Z" fill="#FF8FA8"/>' },
  { id: 'glasses', name: '안경', at: 55, slot: 'face', svg: '<g fill="#fff" fill-opacity=".35" stroke="#8E5FC9" stroke-width="6"><circle cx="-32" r="24"/><circle cx="32" r="24"/><path d="M-8 0Q0-8 8 0" fill="none"/></g>' },
  { id: 'bow', name: '나비넥타이', at: 70, slot: 'neck', svg: '<path d="M0 12L-36-8V32ZM0 12L36-8V32Z" fill="#6CC79A" stroke="#48A578" stroke-width="3" stroke-linejoin="round"/><circle cy="12" r="9" fill="#48A578"/>' },
  { id: 'flowers', name: '꽃머리띠', at: 85, slot: 'head', svg: [[-44, 14, '#FF9DB0'], [-16, -2, '#FFF'], [16, -2, '#FFC93C'], [44, 14, '#B58BE0']].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cy="-10" r="9" fill="${c}" stroke="#E8B9C6" stroke-width="1.5" transform="rotate(${a})"/>`).join('')}<circle r="7" fill="#FFB84D"/></g>`).join('') },
  { id: 'cape', name: '망토', at: 100, slot: 'back', svg: '<path d="M-44-60Q0-76 44-60L112 78Q56 96 0 82-56 96-112 78Z" fill="#E85D75" stroke="#C94660" stroke-width="4" stroke-linejoin="round"/>' },
  { id: 'party', name: '고깔모자', at: 130, slot: 'head', svg: '<path d="M-36 4L0-76 36 4Q0 18-36 4Z" fill="#7CC8F0" stroke="#4A9FD6" stroke-width="3" stroke-linejoin="round"/><circle cx="-8" cy="-12" r="6" fill="#FFC93C"/><circle cx="12" cy="-22" r="6" fill="#FF8FA8"/><circle cx="0" cy="-42" r="5" fill="#fff"/><circle cy="-78" r="11" fill="#FFC93C"/>' },
  { id: 'necklace', name: '목걸이', at: 150, slot: 'neck', svg: '<path d="M-52-10Q0 46 52-10" fill="none" stroke="#B58BE0" stroke-width="7" stroke-dasharray="1 12" stroke-linecap="round"/><path d="M0 16l6 12 13 2-10 9 3 13-12-7-12 7 3-13-10-9 13-2z" fill="#FFC93C" stroke="#E0A520" stroke-width="2"/>' },
  { id: 'starglass', name: '별 안경', at: 170, slot: 'face', svg: ['-33', '33'].map(x => `<path transform="translate(${x} 0) scale(1.35)" d="M0-20l6 13 14 1-11 10 4 14-13-8-13 8 4-14-11-10 14-1z" fill="#FFC93C" fill-opacity=".55" stroke="#F08A24" stroke-width="3.5" stroke-linejoin="round"/>`).join('') + '<path d="M-9-2h18" stroke="#F08A24" stroke-width="5"/>' },
  { id: 'wings', name: '날개', at: 190, slot: 'back', svg: '<g fill="#E9F6FF" stroke="#9FD3F2" stroke-width="4" stroke-linejoin="round"><path d="M-40 0C-80-90-150-80-142-30-160-6-136 16-122 16-122 44-70 50-40 20Z"/><path d="M40 0C80-90 150-80 142-30 160-6 136 16 122 16 122 44 70 50 40 20Z"/></g>' },
  { id: 'crown', name: '왕관', at: 220, slot: 'head', svg: '<path d="M-44 6L-50-44-22-20 0-56 22-20 50-44 44 6Q0 20-44 6Z" fill="#FFC93C" stroke="#E0A520" stroke-width="4" stroke-linejoin="round"/><circle cy="-10" r="8" fill="#E85D75"/><circle cx="-26" cy="-8" r="6" fill="#5FB4EA"/><circle cx="26" cy="-8" r="6" fill="#6CC79A"/>' },
];
export const owned = (fed = state.fed) => ITEMS.filter(i => fed >= i.at);

const eyes = (x, y, r, gap, mood) => mood === 'happy'
  ? `<path d="M${x - gap - r} ${y + 3}q${r}-${r * 1.6} ${r * 2} 0M${x + gap - r} ${y + 3}q${r}-${r * 1.6} ${r * 2} 0" fill="none" stroke="#4A3B4F" stroke-width="5" stroke-linecap="round"/>`
  : [-gap, gap].map(d => `<g class="eye"><circle cx="${x + d}" cy="${y}" r="${r}" fill="#4A3B4F"/><circle cx="${x + d + r * .3}" cy="${y - r * .35}" r="${r * .36}" fill="#fff"/></g>`).join('');
const cheeks = (x, y, gap, r) => `<g fill="#FF9DB0" opacity=".7"><ellipse cx="${x - gap}" cy="${y}" rx="${r}" ry="${r * .65}"/><ellipse cx="${x + gap}" cy="${y}" rx="${r}" ry="${r * .65}"/></g>`;
const beak = (x, y, s, open) => `<path d="M${x - 13 * s} ${y}Q${x} ${y - 11 * s} ${x + 13 * s} ${y}Q${x} ${y + (open ? 7 : 14) * s} ${x - 13 * s} ${y}Z" fill="#FF9F45"/>${open ? `<path d="M${x - 9 * s} ${y + 4 * s}Q${x} ${y + 24 * s} ${x + 9 * s} ${y + 4 * s}Z" fill="#E8743B"/>` : ''}`;
const feet = (x, y, g) => [-g, g].map(d => `<path d="M${x + d} ${y - 12}V${y}M${x + d - 13} ${y + 5}L${x + d} ${y - 2}L${x + d + 13} ${y + 5}M${x + d} ${y}V${y + 7}" stroke="#FF9F45" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`).join('');

const BODY = [
  (m, fed) => `<g class="egg"><path d="M150 62C206 62 236 142 236 192 236 246 198 274 150 274S64 246 64 192C64 142 94 62 150 62Z" fill="#FFF6DF" stroke="#F0D9A8" stroke-width="5"/>
    <g fill="#FFD7DF"><circle cx="112" cy="118" r="14"/><circle cx="196" cy="140" r="11"/><circle cx="92" cy="226" r="12"/></g><g fill="#CDEBFB"><circle cx="160" cy="96" r="9"/><circle cx="206" cy="220" r="15"/><circle cx="142" cy="250" r="9"/></g>
    ${eyes(150, 180, 9, 32, m)}${cheeks(150, 200, 52, 13)}<path d="M140 198q10 10 20 0" stroke="#4A3B4F" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${fed >= 4 ? '<path d="M150 64l-10 20 16 12-12 20" stroke="#B89A66" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' : ''}${fed >= 7 ? '<path d="M144 116l18 10-8 16M156 96l24 4 8 18" stroke="#B89A66" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' : ''}</g>`,
  m => `${feet(150, 276, 26)}<path d="M150 104q-16-22-2-32M152 104q2-24 18-28" stroke="#FFC93C" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M150 100C212 100 236 148 236 190S200 270 150 270 64 232 64 190 88 100 150 100Z" fill="#FFE07A"/><ellipse cx="150" cy="226" rx="48" ry="36" fill="#FFF0B8"/>
    <path class="wing l" d="M70 184q-30 14-18 42 22 0 32-20z" fill="#FFCF4D"/><path class="wing r" d="M230 184q30 14 18 42-22 0-32-20z" fill="#FFCF4D"/>${eyes(150, 168, 12, 34, m)}${cheeks(150, 194, 60, 15)}${beak(150, 188, 1.1, m === 'happy')}`,
  m => `${feet(150, 280, 26)}<ellipse cx="150" cy="216" rx="70" ry="56" fill="#FFD95E"/><ellipse cx="150" cy="228" rx="42" ry="36" fill="#FFF0B8"/>
    <path class="wing l" d="M88 192q-30 22-12 54 28-6 32-36z" fill="#FFC93C"/><path class="wing r" d="M212 192q30 22 12 54-28-6-32-36z" fill="#FFC93C"/>
    <path d="M132 58q-10-26 8-32 4 10 10 14 4-16 20-14 4 18-10 32z" fill="#FF9F6B"/><circle cx="150" cy="114" r="64" fill="#FFE07A"/>${eyes(150, 112, 11, 29, m)}${cheeks(150, 134, 48, 13)}${beak(150, 130, 1, m === 'happy')}`,
  m => `${feet(150, 284, 30)}<g stroke="#fff" stroke-width="3"><path d="M214 220q52-10 66-70-40-2-72 34z" fill="#7CC8F0"/><path d="M216 232q60 6 80-44-44-14-82 20z" fill="#FF9DB0"/><path d="M212 246q56 22 84-14-34-28-82-8z" fill="#8FD9B4"/></g>
    <ellipse cx="150" cy="212" rx="86" ry="66" fill="#FFD25E"/><ellipse cx="150" cy="228" rx="52" ry="44" fill="#FFF6DF"/><g fill="none" stroke="#FFE3A0" stroke-width="5" stroke-linecap="round"><path d="M124 214q8 9 16 0M160 214q8 9 16 0M142 236q8 9 16 0"/></g>
    <g fill="#FFB93C" stroke="#F0A324" stroke-width="3"><path class="wing l" d="M74 182q-34 30-10 72 36-8 40-50z"/><path class="wing r" d="M226 182q34 30 10 72-36-8-40-50z"/></g>
    <path d="M118 54q-12-28 8-32 10 4 12 14 2-22 16-24 14 4 12 24 8-10 18-8 14 10-4 32z" fill="#FF7B7B"/><circle cx="150" cy="104" r="62" fill="#FFDC72"/>${eyes(150, 100, 11, 28, m)}${cheeks(150, 124, 46, 13)}${beak(150, 120, 1.1, m === 'happy')}<path d="M144 140q6 18 12 0z" fill="#FF7B7B"/>`,
];
// 자라는 모습마다 모자·안경·목도리가 붙는 자리 [x, y, 크기]
const AT = [
  { head: [150, 76, .8], face: [150, 180, .95], neck: [150, 226, 1.1], back: [150, 190, 1] },
  { head: [150, 110, .95], face: [150, 168, 1.05], neck: [150, 222, 1.15], back: [150, 200, .95] },
  { head: [150, 62, .85], face: [150, 112, .9], neck: [150, 168, .9], back: [150, 206, .95] },
  { head: [150, 56, .85], face: [150, 100, .87], neck: [150, 158, .9], back: [150, 200, 1.1] },
];
export function kong({ fed = state.fed, wear = state.wear, mood = '' } = {}) {
  const f = formOf(fed), on = ITEMS.filter(i => wear[i.slot] === i.id && f > 0);
  const put = slot => on.filter(i => i.slot === slot).map(i => { const [x, y, s] = AT[f][slot]; return `<g transform="translate(${x} ${y}) scale(${s})">${i.svg}</g>`; }).join('');
  return `<svg class="kong ${mood}" viewBox="0 -24 300 324" role="img" aria-label="콩이"><ellipse cx="150" cy="288" rx="84" ry="10" fill="#4A3B4F" opacity=".1"/>
    <g class="sway">${put('back')}${BODY[f](mood, fed)}${put('neck')}${put('face')}${put('head')}</g></svg>`;
}
const VIEW = { head: '-82 -92 164 124', neck: '-66 -24 132 100', face: '-66 -40 132 80', back: '-160 -100 320 200' };
export const itemIcon = i => `<svg viewBox="${VIEW[i.slot]}" aria-hidden="true">${i.svg}</svg>`;

/** 모은 별을 모두 먹이고, 무엇이 달라졌는지 알려 준다 */
export function feed() {
  const before = state.fed, n = state.basket;
  state.fed += n; state.basket = 0;
  const grew = formOf(state.fed) > formOf(before) ? formOf(state.fed) : 0;
  const items = ITEMS.filter(i => before < i.at && state.fed >= i.at);
  for (const i of items) state.wear[i.slot] = i.id;     // 새 옷은 바로 입어 본다
  save();
  return { n, before, grew, items };
}
