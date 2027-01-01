// 글자판: 마음대로 눌러 보는 놀이터. 한글은 자음·모음·받침을 골라 글자를 만든다.
import { say, K } from '../speech.js';
import { compose, emo, sino, range } from '../util.js';
import { CONS, VOWS, byLetter } from '../subjects/hangul.js';
import { LETTER_WORD } from '../subjects/english.js';
import { blocks } from '../visuals.js';
import { ICON } from './map.js';

export function board(root, { sub }, go) {
  root.classList.add(sub);
  const key = (k, cls = '') => `<button class="key ${cls}" data-x="${k}">${k}</button>`;
  const name = { hangul: '글자 만들기', english: '알파벳', math: '숫자판' }[sub];
  root.innerHTML = `<header><button class="round homebtn" aria-label="지도로">${ICON.home}</button><h2>${name}</h2><span></span></header><div class="stagev"></div>
    <div class="keys k-${sub}">${sub === 'hangul' ? `<div>${CONS.map(c => key(c[0], 'con ko')).join('')}</div><div>${VOWS.map(c => key(c[0], 'vow ko')).join('')}</div><div>${[...'ㄱㄴㄹㅁㅂㅇ'].map(c => key(c, 'fin ko')).join('')}${key('✕', 'fin none')}</div>`
      : sub === 'english' ? [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c => `<button class="key en" data-x="${c}">${c}<small>${c.toLowerCase()}</small></button>`).join('') : range(1, 100).map(n => key(n)).join('')}</div>`;
  root.querySelector('.homebtn').onclick = () => go('map', { sub });
  const view = root.querySelector('.stagev'), keys = [...root.querySelectorAll('.key')];
  const mark = (b, group) => { keys.forEach(x => { if (!group || x.classList.contains(group)) x.classList.toggle('on', x === b); }); };

  if (sub === 'hangul') {
    let c = 'ㄱ', v = 'ㅏ', f = '';
    const paint = () => { view.innerHTML = `<span class="eq ko"><b class="con">${c}</b><i>+</i><b class="vow">${v}</b>${f ? `<i>+</i><b class="fin">${f}</b>` : ''}<i>=</i><b class="made2">${compose(c, v, f)}</b></span>`; };
    paint();
    ['con', 'vow'].forEach((g, i) => mark(keys.find(k => k.classList.contains(g) && k.dataset.x === (i ? v : c)), g));
    keys.forEach(b => b.onclick = () => {
      const x = b.dataset.x, g = ['con', 'vow', 'fin'].find(t => b.classList.contains(t));
      if (g === 'con') c = x; else if (g === 'vow') v = x; else f = x === '✕' ? '' : x;
      mark(x === '✕' ? null : b, g); paint();
      say([...(x === '✕' ? [] : [g === 'fin' ? `받침 ${byLetter[x][1]}.` : `${byLetter[x][1]}.`]), `${compose(c, v, f)}!`]);
    });
    say(K('자음과 모음을 눌러서, 글자를 만들어 봐!'), null, { lead: 700 });
  } else if (sub === 'english') {
    const show = c => { const w = LETTER_WORD[c]; view.innerHTML = `<span class="bigword en">${c}${c.toLowerCase()}</span><span class="huge2">${emo(w.e)}</span><span class="en word">${w.w}</span>`; };
    show('A');
    keys.forEach(b => b.onclick = () => { const c = b.dataset.x; mark(b); show(c); say([{ en: c }, { en: LETTER_WORD[c].w }]); });
    say(K('알파벳을 눌러서, 이름을 들어 봐!'), null, { lead: 700 });
  } else {
    const show = n => { view.innerHTML = `${blocks(n)}<span class="bigword num">${n}</span>`; };
    show(1);
    keys.forEach(b => b.onclick = () => { const n = +b.dataset.x; mark(b); show(n); say(`${sino(n)}.`); });
    say(K('숫자를 눌러서, 얼마나 큰지 봐!'), null, { lead: 700 });
  }
}
