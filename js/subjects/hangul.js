// 한글 6단계 문제. 말 속의 | 는 소리 파일을 나누는 마디(js/voice.js)
import { pick, rnd, sample, shuffle, emo, options, compose, decompose, josa, CHO, JUNG } from '../util.js';
import { draw } from '../store.js';

// 글자, 이름, 그 글자로 시작하는 낱말
export const CONS = [
  ['ㄱ', '기역', '가방', '🎒'], ['ㄴ', '니은', '나비', '🦋'], ['ㄷ', '디귿', '다람쥐', '🐿️'], ['ㄹ', '리을', '라면', '🍜'],
  ['ㅁ', '미음', '모자', '👒'], ['ㅂ', '비읍', '바나나', '🍌'], ['ㅅ', '시옷', '사과', '🍎'], ['ㅇ', '이응', '오리', '🦆'],
  ['ㅈ', '지읒', '자동차', '🚗'], ['ㅊ', '치읓', '치즈', '🧀'], ['ㅋ', '키읔', '코끼리', '🐘'], ['ㅌ', '티읕', '토마토', '🍅'],
  ['ㅍ', '피읖', '포도', '🍇'], ['ㅎ', '히읗', '하마', '🦛'],
];
export const VOWS = [
  ['ㅏ', '아', '아기', '👶'], ['ㅑ', '야', '야구', '⚾'], ['ㅓ', '어', '어묵', '🍢'], ['ㅕ', '여', '여우', '🦊'], ['ㅗ', '오', '오이', '🥒'],
  ['ㅛ', '요', '요요', '🪀'], ['ㅜ', '우', '우유', '🥛'], ['ㅠ', '유', '유니콘', '🦄'], ['ㅡ', '으', '', ''], ['ㅣ', '이', '이', '🦷'],
];
const LETTERS = [...CONS, ...VOWS];
/** 1단계는 다섯 글자씩 나눠 배운다. 2단계는 모음별로 나눠 배운다. */
export const H1 = ['ㄱㄴㄷㄹㅁ', 'ㅂㅅㅇㅈㅊ', 'ㅋㅌㅍㅎ', 'ㅏㅑㅓㅕㅣ', 'ㅗㅛㅜㅠㅡ'].map(s => [...s]);
export const H2 = ['ㅏㅓ', 'ㅗㅜ', 'ㅡㅣ', 'ㅑㅕㅛㅠ'].map(s => [...s]);
/** part가 null이면 전부 섞어서, 숫자면 그 묶음에서 낸다. 오답도 이미 배운 글자에서만 고른다. */
const now = (P, part) => part == null ? P.flat() : P[part];
const learned = (P, part) => part == null ? P.flat() : P.slice(0, part + 1).flat();
const SC = CONS.map(l => l[0]), SV = VOWS.map(l => l[0]);
export const byLetter = Object.fromEntries(LETTERS.map(l => [l[0], l]));

// '낱말 그림 [헷갈리는 묶음]' — 같은 묶음끼리는 한 문제에 같이 나오지 않는다
export const parse = s => s.trim().split(/\s*,\s*/).map(x => { const [w, e, g] = x.split(/\s+/); return { w, e, g: g || w }; });
export const WORDS3 = parse(`나비 🦋 벌레, 오리 🦆, 사자 🦁, 하마 🦛, 여우 🦊, 포도 🍇, 바나나 🍌, 기차 🚂, 모자 👒, 우유 🥛 음료, 피자 🍕,
  아기 👶, 나무 🌳, 모기 🦟 벌레, 거미 🕷️ 벌레, 고추 🌶️, 버스 🚌, 고구마 🍠, 오이 🥒, 토마토 🍅, 치즈 🧀, 지구 🌏 지도, 휴지 🧻, 바지 👖,
  구두 👞, 지도 🗺️ 지도, 파도 🌊, 스키 ⛷️, 기타 🎸, 라디오 📻, 주스 🧃 음료, 쿠키 🍪, 사다리 🪜, 너구리 🦝, 가지 🍆, 마스크 😷`);
export const WORDS4 = parse(`곰 🐻, 별 ⭐ 하늘, 달 🌙 하늘, 공 ⚽, 문 🚪 집, 눈사람 ⛄, 수박 🍉, 당근 🥕, 밥 🍚, 집 🏠 집, 산 ⛰️, 손 ✋, 발 🦶 발,
  우산 ☂️, 양 🐑 염소, 용 🐉, 기린 🦒, 가방 🎒 가방, 안경 👓, 장갑 🧤, 풍선 🎈, 자동차 🚗, 신발 👟 발, 라면 🍜, 구름 ☁️ 하늘, 사탕 🍬,
  호랑이 🐯, 염소 🐐 염소, 악어 🐊, 거북이 🐢, 문어 🐙, 상어 🦈, 옥수수 🌽, 감자 🥔, 연필 ✏️, 지갑 👛 가방, 반지 💍, 아이스크림 🍦, 전구 💡, 종 🔔`);
export const WORDS6 = parse(`토끼 🐰, 코끼리 🐘, 딸기 🍓, 꽃 🌸, 빵 🍞, 땅콩 🥜, 꿀 🍯, 뼈 🦴, 사과 🍎, 돼지 🐷, 귀 👂, 의자 🪑, 시계 ⏰, 왕관 👑,
  원숭이 🐵, 다람쥐 🐿️, 병원 🏥, 전화 ☎️, 열쇠 🔑, 새 🐦, 게 🦀, 침대 🛏️, 비행기 ✈️, 무지개 🌈, 책 📖, 케이크 🎂, 레몬 🍋`);

const pic = w => ({ id: w.e, html: emo(w.e) });
const txt = (s, cls = '') => ({ id: s, html: `<span class="ko ${cls} ${s.length > 4 ? 'long' : ''}">${s}</span>` });
const big = s => `<span class="bigword ko">${s}</span>`;
export const drawWord = (id, list) => { const w = draw(id, list.map(x => x.w)); return list.find(x => x.w === w); };
export const others = (list, w, n) => {       // 묶음이 겹치지 않는 다른 낱말
  const out = [], used = new Set([w.g]);
  for (const x of shuffle(list)) if (!used.has(x.g)) { used.add(x.g); out.push(x); if (out.length === n) break; }
  return out;
};
// ---- 틀렸을 때 바로잡아 주는 설명: {mine: 내가 고른 것, right: 찾는 것} ----
const jcard = c => { const [, , w, e] = byLetter[c]; return `<span class="ko jamo">${c}</span>${e ? `<span class="cap2">${emo(e)} <span class="ko">${w}</span></span>` : ''}`; };
const jname = c => byLetter[c][1];
const jsay = c => byLetter[c][2] && SC.includes(c) ? `${byLetter[c][2]} 할 때,|${jname(c)}.` : `${jname(c)}.`;
const NAME = { ...Object.fromEntries(LETTERS.map(l => [l[0], l[1]])), 'ㄲ': '쌍기역', 'ㄸ': '쌍디귿', 'ㅃ': '쌍비읍', 'ㅆ': '쌍시옷', 'ㅉ': '쌍지읒',
  'ㅐ': '애', 'ㅔ': '에', 'ㅖ': '예', 'ㅘ': '와', 'ㅙ': '왜', 'ㅚ': '외', 'ㅝ': '워', 'ㅟ': '위', 'ㅢ': '의' };
export const parts = s => `<span class="eq small ko">${decompose(s).filter(Boolean).map(x => `<b>${x}</b>`).join('<i>+</i>')}<i>=</i><b>${s}</b></span>`;
const sylWhy = s => c => ({
  mine: { html: parts(c.id), say: [`이 글자는,|${c.id}.`, `${josa(NAME[decompose(c.id)[0]], '과/와')}|${josa(NAME[decompose(c.id)[1]], '이/가')}|만났어.`] },
  right: { html: parts(s), say: [`우리가 찾는 글자는,|${s}.`, `${josa(NAME[decompose(s)[0]], '과/와')}|${josa(NAME[decompose(s)[1]], '이/가')}|만난 글자야.`] },
});
const wcard = w => `${emo(w.e)}<span class="ko word">${w.w}</span>`;
const slow = w => w.length > 1 ? [[...w].join(', ') + '.', `${w}!`] : [`${w}!`];
const wordWhy = (w, list) => c => { const m = list.find(x => x.e === c.id || x.w === c.id); return {
  mine: { html: wcard(m), say: [`이건 ${josa(m.w, '이야/야')}.`] }, right: { html: wcard(w), say: ['천천히 같이 읽어 보자.', ...slow(w.w)] } }; };

const readWord = (id, list) => {
  const w = drawWord(id, list);
  return { key: 'read' + w.w, say: ['글자를 읽고, 맞는 그림을 골라 보세요.'], note: '글자를 읽고 그림을 골라요', show: big(w.w),
    ...options(pic(w), others(list, w, 3).map(pic)), why: wordWhy(w, list), after: [`${w.w}!`] };
};
const nameWord = (id, list) => {
  const w = drawWord(id, list);
  return { key: 'name' + w.w, say: ['이 그림의 이름은 어느 글자일까요?', w.w], note: '그림에 맞는 글자를 골라요', show: emo(w.e, 'huge'),
    ...options(txt(w.w), others(list, w, 2).map(x => txt(x.w))), why: wordWhy(w, list), after: [`${w.w}!`] };
};

// ---- 1단계 ----
function letterQ(part) {
  const [c, name] = byLetter[draw('h1find' + part, now(H1, part))], known = learned(H1, part);
  const pool = (SC.includes(c) ? CONS : VOWS).filter(l => l[0] !== c && known.includes(l[0]));
  return { key: 'find' + c, say: [`${josa(name, '을/를')} 찾아보세요.`, name], note: `‘${name}’ 찾기`,
    ...options(txt(c, 'jamo'), sample(pool, 3).map(l => txt(l[0], 'jamo'))), after: [`${name}!`],
    why: x => ({ mine: { html: jcard(x.id), say: [`이 글자는 ${josa(jname(x.id), '이야/야')}.`, jsay(x.id)] }, right: { html: jcard(c), say: [`${josa(name, '은/는')} 이렇게 생겼어.`, jsay(c)] } }) };
}
function soundQ(part) {
  const known = learned(H1, part), c = draw('h1sound' + part, now(H1, part).filter(x => SC.includes(x))), [, name, w, e] = byLetter[c];
  return { key: 'sound' + c, say: [`${w}.`, `${josa(w, '은/는')} 어떤 글자로 시작할까요?`], note: '첫소리 글자를 골라요', show: emo(e, 'huge'),
    ...options(txt(c, 'jamo'), sample(CONS.filter(l => l[0] !== c && known.includes(l[0])), 2).map(l => txt(l[0], 'jamo'))),
    after: [`${name},|${w}!`],
    why: x => ({ mine: { html: jcard(x.id), say: [`${josa(jname(x.id), '은/는')}, ${byLetter[x.id][2]}의 첫소리야.`] }, right: { html: jcard(c), say: [`${w}.`, `첫 글자가 ${w[0]}. ${josa(name, '으로/로')} 시작해.`] } }) };
}
function traceQ(part) {
  const c = draw('h1trace' + part, now(H1, part)), [, name, w, e] = byLetter[c];
  return { type: 'trace', key: 'trace' + c, letter: c, practice: true, side: e,
    say: [`${josa(name, '을/를')} 손가락으로 따라 써 보세요.`, '노란 동그라미에서 시작해요.'], note: `‘${name}’ 따라 쓰기`, after: [w ? `${name}!|${w}!` : `${name}!`] };
}

// ---- 2단계 ----
// 쟈·자, 쳐·처 같은 글자는 소리가 같아서 '듣고 고르기'에서는 뺀다
const SYL = SC.flatMap(c => SV.filter(v => !('ㅈㅊ'.includes(c) && 'ㅑㅕㅛㅠ'.includes(v))).map(v => compose(c, v)));
const sylOf = vs => SYL.filter(s => vs.includes(decompose(s)[1]));
function nearSyl(s, n, part) {
  const [c, v] = decompose(s);
  const same = sylOf(learned(H2, part)).filter(x => { const [a, b] = decompose(x); return x !== s && (a === c || b === v); });
  return sample(same, n);
}
function sylQ(part) {
  const s = draw('h2' + part, sylOf(now(H2, part)));
  return { key: 'syl' + s, say: ['잘 듣고 글자를 골라 보세요.', s, s], note: '듣고 글자를 골라요',
    ...options(txt(s, 'jamo'), nearSyl(s, 3, part).map(x => txt(x, 'jamo'))), why: sylWhy(s), after: [`${s}!`] };
}
function joinQ(part) {
  const s = draw('h2join' + part, sylOf(now(H2, part))), [c, v] = decompose(s);
  return { key: 'join' + s, say: [`${josa(byLetter[c][1], '과/와')}|${josa(byLetter[v][1], '이/가')}|만나면 어떤 글자가 될까요?`], note: '두 글자를 합쳐요',
    show: `<span class="eq ko"><b>${c}</b><i>+</i><b>${v}</b></span>`,
    ...options(txt(s, 'jamo'), nearSyl(s, 2, part).map(x => txt(x, 'jamo'))), why: sylWhy(s), after: [`${s}!`] };
}

// ---- 4단계: 알맞은 받침 고르기 ----
const FINALS = [...'ㄱㄴㄹㅁㅂㅇ'];
const ONE = WORDS4.filter(w => w.w.length === 1);
function finalQ() {
  const w = drawWord('h4final', ONE), [c, v, f] = decompose(w.w);
  return { key: 'final' + w.w, say: ['이 그림의 이름은 어느 글자일까요?', w.w], note: '받침을 잘 보고 골라요', show: emo(w.e, 'huge'),
    ...options(txt(w.w, 'jamo'), sample(FINALS.filter(x => x !== f), 2).map(x => txt(compose(c, v, x), 'jamo'))), after: [`${w.w}!`],
    why: x => ({ mine: { html: parts(x.id), say: [`이 글자는,|${x.id}.`, `받침이 ${josa(jname(decompose(x.id)[2]), '이야/야')}.`] }, right: { html: `${emo(w.e)}${parts(w.w)}`, say: [`${w.w}!`, `아래 받침이 ${josa(jname(f), '이야/야')}.`] } }) };
}

// ---- 5단계: 짧은 문장 ----
const WHO = parse('토끼 🐰, 곰 🐻, 사자 🦁, 돼지 🐷, 여우 🦊, 호랑이 🐯, 원숭이 🐵, 아기 👶');
const FOOD = parse('사과 🍎, 수박 🍉, 바나나 🍌, 포도 🍇, 당근 🥕, 빵 🍞, 피자 🍕');
const RIDE = parse('버스 🚌, 기차 🚂, 자동차 🚗, 비행기 ✈️');
const SKY = [['비가 와요', '🌧️'], ['눈이 와요', '🌨️'], ['해가 떠요', '🌞'], ['별이 반짝여요', '✨'], ['무지개가 떴어요', '🌈']];
const scene = (name, ...e) => ({ id: e.join(''), name, html: `<span class="scene">${e.map(x => emo(x)).join('')}</span>` });
const act = (a, x, verb) => `${josa(a.w, '이/가')} ${x ? josa(x.w, '을/를') + ' ' : ''}${verb}`;
function sentence() {
  const k = draw('h5', ['eat', 'eat2', 'ride', 'sleep', 'sky']);
  const [a, b] = sample(WHO, 2);
  if (k === 'sky') { const [s, ...o] = sample(SKY, 3); return [s[0], scene(...s), o.map(x => scene(...x))]; }
  if (k === 'sleep') { const f = pick(FOOD); return [act(a, 0, '자요'), scene('', a.e, '💤'), [scene(act(b, 0, '자요'), b.e, '💤'), scene(act(a, f, '먹어요'), a.e, f.e)]]; }
  const [x, y] = sample(k === 'ride' ? RIDE : FOOD, 2);
  const verb = k === 'ride' ? '타요' : '먹어요';
  return [act(a, x, verb), scene('', a.e, x.e), [scene(act(b, x, verb), b.e, x.e), scene(act(a, y, verb), a.e, y.e)]];
}
function sentenceQ() {
  const [s, right, wrong] = sentence();
  return { key: 'sen' + s, say: ['문장을 읽고, 맞는 그림을 골라 보세요.'], note: '문장을 읽고 그림을 골라요',
    show: `<span class="sentence ko">${s}</span>`, ...options(right, wrong), after: [`${s}!`],
    why: x => ({ mine: { html: `${x.html}<span class="ko line">${x.name}</span>`, say: [`이 그림은, ${x.name}.`] }, right: { html: `${right.html}<span class="ko line">${s}</span>`, say: ['한 낱말씩 읽어 보자.', ...s.split(' ').map(t => t + '.')] } }) };
}

// ---- 6단계: 쌍자음·이중모음·받아쓰기 ----
const FAMILY = [['ㄱ', 'ㄲ', 'ㅋ'], ['ㄷ', 'ㄸ', 'ㅌ'], ['ㅂ', 'ㅃ', 'ㅍ'], ['ㅈ', 'ㅉ', 'ㅊ']];
function tenseQ() {
  const [fam, v] = draw('h6tense', FAMILY.flatMap((_, i) => ['ㅏ', 'ㅗ', 'ㅜ', 'ㅣ'].map(x => i + x)));
  const set = FAMILY[fam].map(c => compose(c, v)), s = pick(set);
  return { key: 'tense' + s, say: ['잘 듣고 글자를 골라 보세요.', s, s], note: '듣고 글자를 골라요',
    ...options(txt(s, 'jamo'), set.filter(x => x !== s).map(x => txt(x, 'jamo'))), why: sylWhy(s), after: [`${s}!`] };
}
const ALT_C = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' };
const ALT_V = { 'ㅘ': 'ㅗ', 'ㅙ': 'ㅗ', 'ㅚ': 'ㅗ', 'ㅝ': 'ㅜ', 'ㅟ': 'ㅜ', 'ㅢ': 'ㅡ', 'ㅐ': 'ㅏ', 'ㅔ': 'ㅓ', 'ㅖ': 'ㅕ' };
const plain = v => ALT_V[v] || { 'ㅏ': 'ㅗ', 'ㅗ': 'ㅏ', 'ㅜ': 'ㅣ', 'ㅕ': 'ㅛ' }[v] || 'ㅜ';
function dictationQ() {
  const w = drawWord('h6dict', WORDS6);
  const one = w.w.length === 1;      // 한 글자 낱말은 자음·모음으로, 긴 낱말은 글자로 받아쓰기
  const target = one ? decompose(w.w).filter(Boolean) : [...w.w];
  let extra;
  if (one) extra = [ALT_C[target[0]] || pick(['ㅁ', 'ㄹ', 'ㅎ'].filter(c => !target.includes(c))), plain(target[1])];
  else extra = sample(target, 2).map(s => { const [c, v, f] = decompose(s); return ALT_C[c] ? compose(ALT_C[c], v, f) : compose(c, plain(v), f); });
  extra = [...new Set(extra)].filter(x => !target.includes(x));
  return { type: 'tiles', key: 'dict' + w.w, target, tiles: shuffle([...target, ...extra]), jamo: one, font: 'ko',
    say: ['잘 듣고, 글자를 차례대로 눌러서 만들어 보세요.', w.w], note: '받아쓰기', show: emo(w.e, 'huge'), names: one ? NAME : {}, after: [`${w.w}!`], word: w.w };
}

export const hangul = {
  id: 'hangul', name: '한글', face: 'ㄱ', stages: [
    { icon: 'ㄱㅏ', title: '자음과 모음', make: (i, part) => i % 2 ? traceQ(part) : (part > 2 || rnd(2) ? letterQ(part) : soundQ(part)), review: () => letterQ() },
    { icon: '가', title: '받침 없는 글자', make: (i, part) => i % 3 === 2 ? joinQ(part) : sylQ(part) },
    { icon: '나비', title: '받침 없는 낱말', make: i => i % 3 === 1 ? nameWord('h3n', WORDS3) : readWord('h3r', WORDS3) },
    { icon: '곰', title: '받침 있는 낱말', make: i => [readWord, nameWord, finalQ][i % 3]('h4' + i % 3, WORDS4) },
    { icon: '📖', title: '짧은 문장 읽기', make: () => sentenceQ() },
    { icon: '빵', title: '쌍자음·이중모음·받아쓰기', make: i => i % 2 ? dictationQ() : rnd(3) ? readWord('h6r', WORDS6) : tenseQ() },
  ],
};
