// 영어 6단계 문제
import { pick, rnd, sample, shuffle, emo, options } from '../util.js';
import { draw } from '../store.js';
import { parse, drawWord, others } from './hangul.js';

export const E1 = ['ABCDE', 'FGHIJ', 'KLMNO', 'PQRST', 'UVWXYZ'].map(s => [...s]);
export const E2 = ['abcdef', 'ghijkl', 'mnopqr', 'stuvwyz'].map(s => [...s]);
const now = (P, part) => part == null ? P.flat() : P[part];
const learned = (P, part) => part == null ? P.flat() : P.slice(0, part + 1).flat();
/** 글자마다 대표 낱말 */
export const LETTER_WORD = Object.fromEntries(parse(`apple 🍎 A, bear 🐻 B, cat 🐱 C, dog 🐶 D, egg 🥚 E, fish 🐟 F, goat 🐐 G, hat 👒 H, iguana 🦎 I, juice 🧃 J, key 🔑 K, lion 🦁 L, moon 🌙 M,
  nose 👃 N, octopus 🐙 O, pig 🐷 P, queen 👸 Q, rabbit 🐰 R, sun 🌞 S, tiger 🐯 T, umbrella ☂️ U, violin 🎻 V, watermelon 🍉 W, fox 🦊 X, yo-yo 🪀 Y, zebra 🦓 Z`).map(w => [w.g, w]));
const lcard = c => { const w = LETTER_WORD[c]; return `<span class="en jamo">${c}${c.toLowerCase()}</span><span class="cap2">${emo(w.e)} <span class="en">${w.w}</span></span>`; };
const lsay = c => [{ en: c }, { en: LETTER_WORD[c].w }];
const letterWhy = c => x => { const m = x.id.toUpperCase(); return { mine: { html: lcard(m), say: ['이 글자는,', ...lsay(m)] }, right: { html: lcard(c), say: ['우리가 찾는 글자는,', ...lsay(c)] } }; };
const ecard = w => `<span class="huge2">${w.html || emo(w.e)}</span><span class="en word">${w.w}</span>`;
const wordWhy = (w, list) => x => { const m = list.find(y => y.e === x.id || y.w === x.id); return { mine: { html: ecard(m), say: ['이건,', { en: m.w }] }, right: { html: ecard(w), say: ['우리가 찾는 건,', { en: w.w }, { en: w.w }] } }; };

const ABC = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const en = (s, cls = '') => ({ id: s, html: `<span class="en ${cls} ${s.length > 6 ? 'long' : ''}">${s}</span>`, say: { en: s } });
const letter = s => ({ id: s, html: `<span class="en jamo">${s}</span>` });
const pic = (w, say) => ({ id: w.e, html: w.html || emo(w.e), say: say ? { en: w.w } : undefined });

// ---- 1단계: 모양과 이름 ----
// 이름이 비슷하게 들리는 글자끼리는 '듣고 고르기'에서 같이 내지 않는다
const RHYME = ['BCDEGPTVZ', 'AHJK', 'FSXMN', 'QUW', 'IY', 'LO', 'R'];
const rhyme = c => RHYME.find(g => g.includes(c));
// 모양이 헷갈리는 글자 (I와 l)
const clash = (a, b) => 'IL'.includes(a) && 'IL'.includes(b);
function hearLetter(part) {
  const c = draw('e1hear' + part, now(E1, part)), known = learned(E1, part);
  // 처음 묶음은 글자가 적어서, 이름이 비슷한 글자는 뒤로 미뤄 고른다
  const pool = shuffle(known.filter(x => x !== c && !clash(x, c))).sort((a, b) => (rhyme(a) === rhyme(c)) - (rhyme(b) === rhyme(c)));
  const n = part === 0 ? 2 : 3;
  return { key: 'hear' + c, say: ['잘 듣고 글자를 골라 보세요.', { en: c }, { en: c }], note: '듣고 알파벳을 골라요',
    ...options(letter(c), pool.slice(0, n).map(letter)), why: letterWhy(c), after: [{ en: c }] };
}
function caseQ(part) {
  const c = draw('e1case' + part, now(E1, part)), up = rnd(2), f = up ? (x => x.toLowerCase()) : (x => x);
  const wrong = sample(learned(E1, part).filter(x => x !== c && !clash(x, c)), 2);
  return { key: 'case' + up + c, say: [{ en: c }, up ? '이 글자의 작은 글자를 찾아보세요.' : '이 글자의 큰 글자를 찾아보세요.'],
    note: up ? '소문자 짝을 찾아요' : '대문자 짝을 찾아요', show: `<span class="bigword en">${up ? c : c.toLowerCase()}</span>`,
    ...options(letter(f(c)), wrong.map(x => letter(f(x)))), why: letterWhy(c), after: [{ en: c }] };
}

// ---- 2단계: 글자 소리. 기기 음성은 낱소리만 따로 정확히 내지 못해서 낱말의 첫소리로 익힌다 ----
export const PHON = parse(`apple 🍎 a, ant 🐜 a, bear 🐻 b, banana 🍌 b, cat 🐱 c, car 🚗 c, dog 🐶 d, duck 🦆 d, egg 🥚 e, elephant 🐘 e, fish 🐟 f, frog 🐸 f,
  goat 🐐 g, grapes 🍇 g, hat 👒 h, horse 🐴 h, iguana 🦎 i, juice 🧃 j, jellyfish 🪼 j, key 🔑 k, kite 🪁 k, lion 🦁 l, lemon 🍋 l, moon 🌙 m, monkey 🐵 m, nose 👃 n, nut 🥜 n,
  octopus 🐙 o, pig 🐷 p, penguin 🐧 p, queen 👸 q, rabbit 🐰 r, rainbow 🌈 r, sun 🌞 s, socks 🧦 s, tiger 🐯 t, tomato 🍅 t, umbrella ☂️ u, violin 🎻 v,
  watermelon 🍉 w, wolf 🐺 w, yo-yo 🪀 y, zebra 🦓 z`);
const SAME = ['ckq', 'ie', 'gj', 'sz', 'ao', 'vf'];          // 소리가 같거나 아주 비슷한 글자
const apart = (a, b) => a !== b && !SAME.some(g => g.includes(a) && g.includes(b));
function farSounds(c, n, part) {
  const out = [];
  for (const x of shuffle(learned(E2, part))) if (apart(x, c) && out.every(y => apart(x, y))) { out.push(x); if (out.length === n) break; }
  return out;
}
const soundWhy = (w, get) => x => { const m = PHON.find(y => y.e === x.id) || get(x.id); return {
  mine: { html: `<span class="en jamo">${m.g}</span>${ecard(m)}`, say: [{ en: m.w }, '이 낱말의 첫 글자는,', { en: m.g }] },
  right: { html: `<span class="en jamo">${w.g}</span>${ecard(w)}`, say: [{ en: w.w }, '이 낱말의 첫 글자는,', { en: w.g }] } }; };
const getP = x => pick(PHON.filter(w => w.g === x));
function firstSound(part) {
  const w = drawWord('e2a' + part, PHON.filter(x => now(E2, part).includes(x.g)));
  return { key: 'first' + w.w, say: [{ en: w.w }, '첫소리는 어떤 글자일까요?', { en: w.w }], note: '첫소리 글자를 골라요', show: emo(w.e, 'huge'),
    ...options(letter(w.g), farSounds(w.g, 2, part).map(letter)), why: soundWhy(w, getP), after: [{ en: w.g.toUpperCase() }, { en: w.w }] };
}
function startsWith(part) {
  const c = draw('e2b' + part, now(E2, part)), w = getP(c);
  return { key: 'starts' + c, say: ['이 글자 소리로 시작하는 그림은 무엇일까요?'], note: '이 글자로 시작하는 그림을 골라요', show: `<span class="bigword en">${c}</span>`, sayChoices: true,
    ...options(pic(w, 1), farSounds(c, 2, part).map(x => pic(getP(x), 1))), why: soundWhy(w, getP), after: [{ en: c.toUpperCase() }, { en: w.w }] };
}

// ---- 3단계: 그림 낱말 ----
const swatch = c => `<span class="swatch" style="background:${c}"></span>`;
const NUMS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const VOCAB = {
  animal: parse('cat 🐱, dog 🐶, rabbit 🐰, bear 🐻, lion 🦁, tiger 🐯, pig 🐷, cow 🐮, monkey 🐵, duck 🦆, fish 🐟, bird 🐦, frog 🐸, elephant 🐘, penguin 🐧, horse 🐴'),
  color: [['red', '#F0483E'], ['blue', '#2F7BE8'], ['yellow', '#FFD21F'], ['green', '#35A84C'], ['purple', '#8E4FD0'], ['pink', '#FF8FC0'], ['black', '#2B2B2B'], ['white', '#FFFFFF'], ['brown', '#8A5430'], ['orange', '#FF8A1F']]
    .map(([w, c]) => ({ w, e: c, g: w, html: swatch(c) })),
  fruit: parse('apple 🍎, banana 🍌, grapes 🍇, strawberry 🍓, watermelon 🍉, lemon 🍋, peach 🍑, cherry 🍒, pineapple 🍍, kiwi 🥝'),
  number: NUMS.map((w, i) => ({ w, e: String(i + 1), g: w, html: `<span class="num">${i + 1}</span>` })),
};
export const CATS = Object.keys(VOCAB);
function vocabQ(i, part) {
  const cat = CATS[part ?? i % 4], list = VOCAB[cat], w = drawWord('e3' + cat, list);
  return { key: 'voc' + w.w, say: ['잘 듣고 그림을 골라 보세요.', { en: w.w }, { en: w.w }], note: '듣고 그림을 골라요',
    ...options(pic(w), others(list, w, 3).map(x => pic(x))), why: wordWhy(w, list), after: [{ en: w.w }], caption: w.w };
}
function vocabName(part) {
  const cat = CATS[part ?? rnd(4)], list = VOCAB[cat], w = drawWord('e3n' + cat, list);
  return { key: 'vname' + w.w, say: ['영어로 뭐라고 할까요?'], note: '영어 이름을 골라요', show: `<span class="huge">${w.html || emo(w.e)}</span>`, sayChoices: true,
    ...options(en(w.w), others(list, w, 2).map(x => en(x.w))), why: wordWhy(w, list), after: [{ en: w.w }] };
}

// ---- 4단계: 세 글자 낱말 ----
const CVC = parse(`cat 🐱, dog 🐶, pig 🐷, hen 🐔, fox 🦊, bus 🚌 car, sun 🌞, hat 👒, bed 🛏️, box 📦, bat 🦇, bug 🐛, ant 🐜, pen 🖊️, map 🗺️, nut 🥜,
  leg 🦵, van 🚐 car, bag 👜, web 🕸️, rat 🐀, gem 💎, pan 🍳, log 🪵, jet ✈️`);
function readCvc() {
  const w = drawWord('e4r', CVC);
  return { key: 'cvc' + w.w, say: ['영어 낱말을 읽고, 맞는 그림을 골라 보세요.'], note: '읽고 그림을 골라요', show: `<span class="bigword en">${w.w}</span>`,
    ...options(pic(w), others(CVC, w, 3).map(x => pic(x))), why: wordWhy(w, CVC), after: [{ en: w.w }] };
}
function spellCvc() {
  const w = drawWord('e4s', CVC), target = [...w.w];
  const extra = sample([...'aeioubdfgmnprst'].filter(c => !target.includes(c)), 2);
  return { type: 'tiles', key: 'spell' + w.w, target, tiles: shuffle([...target, ...extra]), font: 'en', word: w.w, show: emo(w.e, 'huge'),
    say: ['잘 듣고, 글자를 차례대로 눌러 보세요.', { en: w.w }, { en: w.w }], note: '글자를 모아 낱말 만들기', after: [{ en: w.w }] };
}

// ---- 5단계: 짧은 문장 ----
const scene = (name, ...e) => ({ id: e.join(''), name, html: `<span class="scene">${e.map(x => emo(x)).join('')}</span>` });
const FRUITS = parse('apples 🍎, bananas 🍌, grapes 🍇, strawberries 🍓, lemons 🍋, cherries 🍒');
const PETS = parse('cat 🐱, dog 🐶, rabbit 🐰, bear 🐻, pig 🐷, lion 🦁, monkey 🐵');
const EAT = parse('an-apple 🍎, a-banana 🍌, a-carrot 🥕, a-cookie 🍪');
const eats = (a, x) => `The ${a.w} is eating ${x.w.replace('-', ' ')}.`;
function sentenceEn() {
  const k = draw('e5', ['like', 'dont', 'see', 'sleep', 'eat', 'count']);
  const [f, g] = sample(FRUITS, 2), [a, b] = sample(PETS, 2);
  if (k === 'like' || k === 'dont') {
    const [y, n] = k === 'like' ? ['💗', '👎'] : ['👎', '💗'];
    return [k === 'like' ? `I like ${f.w}.` : `I don't like ${f.w}.`, scene('', y, f.e), [scene(k === 'like' ? `I don't like ${f.w}.` : `I like ${f.w}.`, n, f.e), scene(k === 'like' ? `I like ${g.w}.` : `I don't like ${g.w}.`, y, g.e)]];
  }
  if (k === 'see') return [`I see a ${a.w}.`, scene('', '👀', a.e), [scene(`I see a ${b.w}.`, '👀', b.e), scene(`I see ${f.w}.`, '👀', f.e)]];
  if (k === 'sleep') { const x = pick(EAT); return [`The ${a.w} is sleeping.`, scene('', a.e, '💤'), [scene(`The ${b.w} is sleeping.`, b.e, '💤'), scene(eats(a, x), a.e, x.e)]]; }
  if (k === 'eat') { const [x, y] = sample(EAT, 2); return [eats(a, x), scene('', a.e, x.e), [scene(eats(a, y), a.e, y.e), scene(eats(b, x), b.e, x.e)]]; }
  const [n, m] = sample([2, 3, 4], 2), c = pick(FRUITS.filter(x => x.w !== 'grapes' && x.w !== 'cherries')), d = pick(FRUITS.filter(x => x !== c));
  const have = (x, q) => `I have ${NUMS[q - 1]} ${x.w}.`, many = (x, q) => scene(have(x, q), ...Array(q).fill(x.e));
  return [have(c, n), many(c, n), [many(c, m), many(d, n)]];
}
function sentenceQ() {
  const [s, right, wrong] = sentenceEn();
  return { key: 'es' + s, say: ['잘 듣고 그림을 골라 보세요.', { en: s }, { en: s }], note: '듣고 그림을 골라요', show: `<span class="sentence en">${s}</span>`,
    ...options(right, wrong),
    why: x => ({ mine: { html: `${x.html}<span class="en line">${x.name}</span>`, say: ['이 그림은,', { en: x.name }] }, right: { html: `${right.html}<span class="en line">${s}</span>`, say: ['우리가 들은 말은,', { en: s }] } }), after: [{ en: s }] };
}

// ---- 6단계: 일상 표현 ---- [표현, 그림, 상황, 묶음]
export const TALK = [
  ['Hello!', '👋🙂', '친구를 만났을 때는 뭐라고 할까요?', 'hi'], ['Good morning!', '🌅', '아침에 일어나서 인사할 때는 뭐라고 할까요?', 'hi'],
  ['Good night!', '🌙🛏️', '잠자기 전에는 뭐라고 할까요?', 'bye'], ['Goodbye!', '👋🚗', '헤어질 때는 뭐라고 할까요?', 'bye'],
  ['Thank you!', '🎁😊', '선물을 받았을 때는 뭐라고 할까요?', 'thank'], ["I'm sorry.", '🙇', '친구에게 미안할 때는 뭐라고 할까요?', 'sorry'],
  ["I'm happy.", '😄', '기분이 좋을 때는 뭐라고 할까요?', 'happy'], ["I'm sad.", '😢', '슬플 때는 뭐라고 할까요?', 'sad'],
  ["I'm angry.", '😠', '화가 났을 때는 뭐라고 할까요?', 'angry'], ["I'm sleepy.", '🥱', '졸릴 때는 뭐라고 할까요?', 'bye'],
  ["I'm hungry.", '🍽️😋', '배가 고플 때는 뭐라고 할까요?', 'hungry'], ['I love you.', '🥰💗', '사랑하는 마음을 말할 때는 뭐라고 할까요?', 'happy'],
  ['Happy birthday!', '🎂🎉', '친구 생일에는 뭐라고 할까요?', 'happy'],
].map(([w, e, when, g]) => ({ w, e, when, g }));
const face = t => ({ id: t.e, html: `<span class="scene">${emo(t.e)}</span>` });
function repeatQ() {
  const t = drawWord('e6r', TALK);
  return { type: 'speak', practice: true, key: 'rep' + t.w, phrase: { en: t.w }, show: `${emo(t.e, 'huge')}<span class="sentence en">${t.w}</span>`,
    say: ['잘 듣고 큰 소리로 따라 해 보세요.', { en: t.w }, { en: t.w }], note: '듣고 따라 말해요', after: [] };
}
function talkPic() {
  const t = drawWord('e6p', TALK);
  return { key: 'tp' + t.w, say: ['잘 듣고 그림을 골라 보세요.', { en: t.w }, { en: t.w }], note: '듣고 그림을 골라요',
    ...options(face(t), others(TALK, t, 2).map(face)), why: wordWhy(t, TALK), after: [{ en: t.w }] };
}
function talkWhen() {
  const t = drawWord('e6w', TALK);
  return { key: 'tw' + t.w, say: [t.when], note: t.when, show: emo(t.e, 'huge'), sayChoices: true,
    ...options(en(t.w, 'phrase'), others(TALK, t, 2).map(x => en(x.w, 'phrase'))), why: wordWhy(t, TALK), after: [{ en: t.w }] };
}

export const english = {
  id: 'english', name: '영어', face: 'A', stages: [
    { icon: 'Aa', title: '알파벳 모양과 이름', make: (i, part) => i % 2 ? caseQ(part) : hearLetter(part) },
    { icon: 'b🐻', title: '글자 소리(파닉스)', make: (i, part) => i % 2 ? startsWith(part) : firstSound(part) },
    { icon: '🍎', title: '동물·색·과일·숫자', make: (i, part) => i % 5 === 4 ? vocabName(part) : vocabQ(i, part) },
    { icon: 'cat', title: '세 글자 낱말', make: i => i % 2 ? spellCvc() : readCvc() },
    { icon: '💬', title: '짧은 문장 듣기', make: () => sentenceQ() },
    { icon: '👋', title: '인사와 기분 표현', make: i => i % 2 ? repeatQ() : rnd(2) ? talkPic() : talkWhen(), review: talkPic },
  ],
};
