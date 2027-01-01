// 영어 6단계 문제
import { pick, rnd, sample, shuffle, emo, options } from '../util.js';
import { draw } from '../store.js';
import { parse, drawWord, others } from './hangul.js';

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
function hearLetter() {
  const c = draw('e1hear', ABC);
  return { key: 'hear' + c, say: ['잘 듣고 글자를 골라 보세요.', { en: c }, { en: c }], note: '듣고 알파벳을 골라요',
    ...options(letter(c), sample(ABC.filter(x => x !== c && rhyme(x) !== rhyme(c) && !clash(x, c)), 3).map(letter)), hint: [{ en: c }], after: [{ en: c }] };
}
function caseQ() {
  const c = draw('e1case', ABC), up = rnd(2), f = up ? (x => x.toLowerCase()) : (x => x);
  const wrong = sample(ABC.filter(x => x !== c && !clash(x, c)), 2);
  return { key: 'case' + up + c, say: [{ en: c }, up ? '이 글자의 작은 글자를 찾아보세요.' : '이 글자의 큰 글자를 찾아보세요.'],
    note: up ? '소문자 짝을 찾아요' : '대문자 짝을 찾아요', show: `<span class="bigword en">${up ? c : c.toLowerCase()}</span>`,
    ...options(letter(f(c)), wrong.map(x => letter(f(x)))), hint: [{ en: c }], after: [{ en: c }] };
}

// ---- 2단계: 글자 소리. 기기 음성은 낱소리만 따로 정확히 내지 못해서 낱말의 첫소리로 익힌다 ----
export const PHON = parse(`apple 🍎 a, ant 🐜 a, bear 🐻 b, banana 🍌 b, cat 🐱 c, car 🚗 c, dog 🐶 d, duck 🦆 d, egg 🥚 e, elephant 🐘 e, fish 🐟 f, frog 🐸 f,
  goat 🐐 g, grapes 🍇 g, hat 👒 h, horse 🐴 h, iguana 🦎 i, juice 🧃 j, jellyfish 🪼 j, key 🔑 k, kite 🪁 k, lion 🦁 l, lemon 🍋 l, moon 🌙 m, monkey 🐵 m, nose 👃 n, nut 🥜 n,
  octopus 🐙 o, pig 🐷 p, penguin 🐧 p, queen 👸 q, rabbit 🐰 r, rainbow 🌈 r, sun 🌞 s, socks 🧦 s, tiger 🐯 t, tomato 🍅 t, umbrella ☂️ u, violin 🎻 v,
  watermelon 🍉 w, wolf 🐺 w, yo-yo 🪀 y, zebra 🦓 z`);
const SOUNDS = [...new Set(PHON.map(w => w.g))];
const SAME = ['ckq', 'ie', 'gj', 'sz', 'ao', 'vf'];          // 소리가 같거나 아주 비슷한 글자
const apart = (a, b) => a !== b && !SAME.some(g => g.includes(a) && g.includes(b));
function farSounds(c, n) {
  const out = [];
  for (const x of shuffle(SOUNDS)) if (apart(x, c) && out.every(y => apart(x, y))) { out.push(x); if (out.length === n) break; }
  return out;
}
function firstSound() {
  const w = drawWord('e2a', PHON);
  return { key: 'first' + w.w, say: [{ en: w.w }, '첫소리는 어떤 글자일까요?', { en: w.w }], note: '첫소리 글자를 골라요', show: emo(w.e, 'huge'),
    ...options(letter(w.g), farSounds(w.g, 2).map(letter)), hint: [{ en: w.w }], after: [{ en: w.g.toUpperCase() }, { en: w.w }] };
}
function startsWith() {
  const c = draw('e2b', SOUNDS), get = x => pick(PHON.filter(w => w.g === x));
  const w = get(c);
  return { key: 'starts' + c, say: ['이 글자 소리로 시작하는 그림은 무엇일까요?'], note: '이 글자로 시작하는 그림을 골라요', show: `<span class="bigword en">${c}</span>`, sayChoices: true,
    ...options(pic(w, 1), farSounds(c, 2).map(x => pic(get(x), 1))), after: [{ en: c.toUpperCase() }, { en: w.w }] };
}

// ---- 3단계: 그림 낱말 ----
const swatch = c => `<span class="swatch" style="background:${c}"></span>`;
const NUMS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const VOCAB = {
  animal: parse('cat 🐱, dog 🐶, rabbit 🐰, bear 🐻, lion 🦁, tiger 🐯, pig 🐷, cow 🐮, monkey 🐵, duck 🦆, fish 🐟, bird 🐦, frog 🐸, elephant 🐘, penguin 🐧, horse 🐴'),
  color: [['red', '#F0483E'], ['blue', '#2F7BE8'], ['yellow', '#FFD21F'], ['green', '#35A84C'], ['purple', '#8E4FD0'], ['pink', '#FF8FC0'], ['black', '#2B2B2B'], ['white', '#FFFFFF'], ['brown', '#8A5430'], ['orange', '#FF8A1F']]
    .map(([w, c]) => ({ w, e: c, g: w, html: swatch(c) })),
  fruit: parse('apple 🍎, banana 🍌, grapes 🍇, strawberry 🍓, watermelon 🍉, lemon 🍋, peach 🍑, cherry 🍒, pineapple 🍍, kiwi 🥝'),
  number: NUMS.map((w, i) => ({ w, e: String(i + 1), g: w, html: `<span class="num">${i + 1}</span>` })),
};
const CATS = Object.keys(VOCAB);
function vocabQ(i) {
  const cat = CATS[i % 4], list = VOCAB[cat], w = drawWord('e3' + cat, list);
  return { key: 'voc' + w.w, say: ['잘 듣고 그림을 골라 보세요.', { en: w.w }, { en: w.w }], note: '듣고 그림을 골라요',
    ...options(pic(w), others(list, w, 3).map(x => pic(x))), hint: [{ en: w.w }], after: [{ en: w.w }], caption: w.w };
}
function vocabName() {
  const cat = pick(CATS), list = VOCAB[cat], w = drawWord('e3n' + cat, list);
  return { key: 'vname' + w.w, say: ['영어로 뭐라고 할까요?'], note: '영어 이름을 골라요', show: `<span class="huge">${w.html || emo(w.e)}</span>`, sayChoices: true,
    ...options(en(w.w), others(list, w, 2).map(x => en(x.w))), after: [{ en: w.w }] };
}

// ---- 4단계: 세 글자 낱말 ----
const CVC = parse(`cat 🐱, dog 🐶, pig 🐷, hen 🐔, fox 🦊, bus 🚌 car, sun 🌞, hat 👒, bed 🛏️, box 📦, bat 🦇, bug 🐛, ant 🐜, pen 🖊️, map 🗺️, nut 🥜,
  leg 🦵, van 🚐 car, bag 👜, web 🕸️, rat 🐀, gem 💎, pan 🍳, log 🪵, jet ✈️`);
function readCvc() {
  const w = drawWord('e4r', CVC);
  return { key: 'cvc' + w.w, say: ['영어 낱말을 읽고, 맞는 그림을 골라 보세요.'], note: '읽고 그림을 골라요', show: `<span class="bigword en">${w.w}</span>`,
    ...options(pic(w), others(CVC, w, 3).map(x => pic(x))), hint: [{ en: w.w }], after: [{ en: w.w }] };
}
function spellCvc() {
  const w = drawWord('e4s', CVC), target = [...w.w];
  const extra = sample([...'aeioubdfgmnprst'].filter(c => !target.includes(c)), 2);
  return { type: 'tiles', key: 'spell' + w.w, target, tiles: shuffle([...target, ...extra]), font: 'en', word: w.w, show: emo(w.e, 'huge'),
    say: ['잘 듣고, 글자를 차례대로 눌러 보세요.', { en: w.w }, { en: w.w }], note: '글자를 모아 낱말 만들기', hint: [{ en: w.w }], after: [{ en: w.w }] };
}

// ---- 5단계: 짧은 문장 ----
const scene = (...e) => ({ id: e.join(''), html: `<span class="scene">${e.map(x => emo(x)).join('')}</span>` });
const FRUITS = parse('apples 🍎, bananas 🍌, grapes 🍇, strawberries 🍓, lemons 🍋, cherries 🍒');
const PETS = parse('cat 🐱, dog 🐶, rabbit 🐰, bear 🐻, pig 🐷, lion 🦁, monkey 🐵');
const EAT = parse('an-apple 🍎, a-banana 🍌, a-carrot 🥕, a-cookie 🍪');
function sentenceEn() {
  const k = draw('e5', ['like', 'dont', 'see', 'sleep', 'eat', 'count']);
  const [f, g] = sample(FRUITS, 2), [a, b] = sample(PETS, 2);
  if (k === 'like' || k === 'dont') {
    const [y, n] = k === 'like' ? ['💗', '👎'] : ['👎', '💗'];
    return [k === 'like' ? `I like ${f.w}.` : `I don't like ${f.w}.`, scene(y, f.e), [scene(n, f.e), scene(y, g.e)]];
  }
  if (k === 'see') return [`I see a ${a.w}.`, scene('👀', a.e), [scene('👀', b.e), scene('👀', f.e)]];
  if (k === 'sleep') return [`The ${a.w} is sleeping.`, scene(a.e, '💤'), [scene(b.e, '💤'), scene(a.e, pick(EAT).e)]];
  if (k === 'eat') { const [x, y] = sample(EAT, 2); return [`The ${a.w} is eating ${x.w.replace('-', ' ')}.`, scene(a.e, x.e), [scene(a.e, y.e), scene(b.e, x.e)]]; }
  const [n, m] = sample([2, 3, 4], 2), c = pick(FRUITS.filter(x => x.w !== 'grapes' && x.w !== 'cherries')), d = pick(FRUITS.filter(x => x !== c));
  const many = (x, q) => scene(...Array(q).fill(x.e));
  return [`I have ${NUMS[n - 1]} ${c.w}.`, many(c, n), [many(c, m), many(d, n)]];
}
function sentenceQ() {
  const [s, right, wrong] = sentenceEn();
  return { key: 'es' + s, say: ['잘 듣고 그림을 골라 보세요.', { en: s }, { en: s }], note: '듣고 그림을 골라요', show: `<span class="sentence en">${s}</span>`,
    ...options(right, wrong), hint: [{ en: s }], after: [{ en: s }] };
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
    ...options(face(t), others(TALK, t, 2).map(face)), hint: [{ en: t.w }], after: [{ en: t.w }] };
}
function talkWhen() {
  const t = drawWord('e6w', TALK);
  return { key: 'tw' + t.w, say: [t.when], note: t.when, show: emo(t.e, 'huge'), sayChoices: true,
    ...options(en(t.w, 'phrase'), others(TALK, t, 2).map(x => en(x.w, 'phrase'))), after: [{ en: t.w }] };
}

export const english = {
  id: 'english', name: '영어', face: 'A', stages: [
    { icon: 'Aa', title: '알파벳 모양과 이름', make: i => i % 2 ? caseQ() : hearLetter() },
    { icon: 'b🐻', title: '글자 소리(파닉스)', make: i => i % 2 ? startsWith() : firstSound() },
    { icon: '🍎', title: '동물·색·과일·숫자', make: i => i % 5 === 4 ? vocabName() : vocabQ(i) },
    { icon: 'cat', title: '세 글자 낱말', make: i => i % 2 ? spellCvc() : readCvc() },
    { icon: '💬', title: '짧은 문장 듣기', make: sentenceQ },
    { icon: '👋', title: '인사와 기분 표현', make: i => i % 2 ? repeatQ() : rnd(2) ? talkPic() : talkWhen(), review: talkPic },
  ],
};
