// 수학 그림 (모두 직접 그린 SVG)
import { emo, range } from './util.js';
const svg = (w, h, body, cls = '') => `<svg class="vis ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;

export const num = n => `<span class="num">${n}</span>`;
export const eq = (...p) => `<span class="eq">${p.map(x => x === '?' ? '<b class="blank">?</b>' : /^[+−=]$/.test(x) ? `<i>${x}</i>` : `<b>${x}</b>`).join('')}</span>`;
/** 그림 n개, 뒤에서 gone개는 X 표시 */
export const things = (e, n, gone = 0) => `<span class="things">${range(1, n).map(i => emo(e, i > n - gone ? 'gone' : '')).join('')}</span>`;

/** 십틀(2×5칸). a개는 분홍, 이어서 b개는 파랑, 뒤에서 cross개는 X */
export function frames(a, b = 0, cross = 0, boxes = Math.ceil((a + b) / 10) || 1) {
  let s = '';
  for (let f = 0; f < boxes; f++) for (let i = 0; i < 10; i++) {
    const x = f * 230 + 5 + i % 5 * 42, y = 5 + Math.floor(i / 5) * 42, n = f * 10 + i + 1;
    s += `<rect x="${x}" y="${y}" width="42" height="42" fill="#fff" stroke="#D9C7B8" stroke-width="2.5"/>`;
    if (n <= a + b) s += `<circle cx="${x + 21}" cy="${y + 21}" r="15" fill="${n <= a ? '#FF8FA8' : '#5FB4EA'}"/>`;
    if (n <= a + b && n > a + b - cross) s += `<path d="M${x + 7} ${y + 7}l28 28m0-28l-28 28" stroke="#4A3B4F" stroke-width="4" stroke-linecap="round"/>`;
  }
  return svg(boxes * 230 - 10, 94, s, 'frames');
}
/** 십 모형과 낱개 */
export function blocks(n, color = '#FFB84D') {
  const t = Math.floor(n / 10), o = n % 10;
  let s = '';
  for (let i = 0; i < t; i++) for (let k = 0; k < 10; k++) s += `<rect x="${4 + i * 17}" y="${4 + k * 12}" width="13" height="12" fill="${color}" stroke="#fff" stroke-width="1.5"/>`;
  const x0 = 4 + t * 17 + (t ? 6 : 0);
  for (let i = 0; i < o; i++) s += `<rect x="${x0 + Math.floor(i / 5) * 17}" y="${112 - i % 5 * 15}" width="13" height="12" rx="2" fill="#6CC79A"/>`;
  return svg(Math.max(30, x0 + Math.ceil(o / 5) * 17), 128, s, 'blocks');
}
/** 누르기 좋은 큰 낱개 조각과 막대 */
export const piece = () => svg(100, 100, '<rect x="14" y="14" width="72" height="72" rx="14" fill="#6CC79A"/>', 'piece');
export const rod = () => svg(100, 100, range(0, 9).map(k => `<rect x="41" y="${k * 10}" width="18" height="10" fill="#FFB84D" stroke="#fff" stroke-width="1.5"/>`).join(''), 'rod');
/** 가르기·모으기 */
export function bond(whole, a, b) {
  const c = (x, y, v, col) => `<circle cx="${x}" cy="${y}" r="36" fill="${v === '?' ? '#fff' : col}" stroke="${v === '?' ? '#E0607F' : '#fff'}" stroke-width="4" ${v === '?' ? 'stroke-dasharray="9 7"' : ''}/>
    <text x="${x}" y="${y + 14}" text-anchor="middle" font-size="40" font-weight="800" fill="#4A3B4F">${v}</text>`;
  return svg(260, 200, `<path d="M130 45L60 150M130 45L200 150" stroke="#D9C7B8" stroke-width="7"/>` + c(130, 42, whole, '#FFD25E') + c(60, 154, a, '#FFB3C1') + c(200, 154, b, '#A9DBF7'), 'bond');
}
export function clock(h, m) {
  const rad = d => (d - 90) * Math.PI / 180, pt = (d, r) => `${(100 + r * Math.cos(rad(d))).toFixed(1)} ${(100 + r * Math.sin(rad(d))).toFixed(1)}`;
  let s = '<circle cx="100" cy="100" r="94" fill="#fff" stroke="#7DBFE8" stroke-width="9"/>';
  for (let i = 1; i <= 12; i++) { const [x, y] = pt(i * 30, 74).split(' '); s += `<text x="${x}" y="${+y + 7.5}" text-anchor="middle" font-size="21" font-weight="700" fill="#4A3B4F">${i}</text>`; }
  s += `<path d="M100 100L${pt((h % 12) * 30 + m / 2, 38)}" stroke="#E0607F" stroke-width="10" stroke-linecap="round"/>
    <path d="M100 100L${pt(m * 6, 60)}" stroke="#3D7EA6" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="100" r="7" fill="#4A3B4F"/>`;
  return svg(200, 200, s, 'clock');
}
/** 장난감 동전 (실제 동전 그림은 쓰지 않음) */
export const coin = v => {
  const r = { 10: 34, 50: 40, 100: 46 }[v], f = v === 10 ? '#E3A76F' : '#CBD3DB', d = v === 10 ? '#B97B43' : '#93A0AD';
  return svg(100, 100, `<circle cx="50" cy="50" r="${r}" fill="${f}" stroke="${d}" stroke-width="4"/><circle cx="50" cy="50" r="${r - 7}" fill="none" stroke="${d}" stroke-width="1.5" stroke-dasharray="3 3"/>
    <text x="50" y="${50 + r * .24}" text-anchor="middle" font-size="${r * .72}" font-weight="800" fill="#4A3B4F">${v}</text>`, 'coin');
};
const SHAPE = {
  circle: '<circle cx="50" cy="50" r="42"/>', triangle: '<path d="M50 8L94 88H6Z"/>', square: '<rect x="11" y="11" width="78" height="78"/>',
  rect: '<rect x="3" y="26" width="94" height="48"/>', star: '<path d="M50 5l13 30 33 3-25 22 8 33-29-18-29 18 8-33L4 38l33-3z"/>',
  heart: '<path d="M50 90C10 62 4 42 8 28 14 8 40 6 50 28 60 6 86 8 92 28 96 42 90 62 50 90Z"/>',
};
export const shape = (k, color) => svg(100, 100, `<g fill="${color}" stroke="${color}" stroke-width="4" stroke-linejoin="round">${SHAPE[k]}</g>`, 'shape');
/** 숫자판: start부터 rows줄, blank 자리는 ? */
export const tapBoard = () => `<span class="board tapb">${range(1, 100).map(n => `<b role="button" data-k="${n}">${n}</b>`).join('')}</span>`;
export const board = (start, rows, blank) =>
  `<span class="board">${range(start, start + rows * 10 - 1).map(n => n === blank ? '<b class="blank">?</b>' : `<b>${n}</b>`).join('')}</span>`;
