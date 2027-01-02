// 배우기: 퀴즈를 풀기 전에 보고 듣는 그림 이야기.
// lessons[과목][단계-1] = 묶음들, 묶음 = {icon, slides}, 장면 = {art, say}
// tap은 누를 때만 나는 소리(설명에는 안 나옴). maker가 있으면 글자를 직접 만들어 보는 장면.
// 말 속의 | 는 소리 파일을 나누는 마디(js/voice.js)
// say의 k와 그림의 data-k가 같으면 말하는 동안 그 그림이 반짝이고, 누르면 그 말만 다시 들려준다.
import { emo, josa, sino, range, compose, decompose, HOURS } from '../util.js';
import { H1, H2, CONS, VOWS, WORDS3, WORDS4, WORDS6, byLetter } from './hangul.js';
import { E1, E2, PHON, LETTER_WORD, VOCAB, CATS, TALK } from './english.js';
import { SHAPES, SHAPE_INFO } from './math.js';
import { num, eq, things, frames, blocks, bond, clock, coin, shape, tapBoard } from '../visuals.js';

const ko = (t, k) => ({ ko: t, k }), en = (t, k) => ({ en: t, k });
/** 눌렀을 때만 나는 소리 */
const tap = (t, k) => ({ ko: t, k, quiet: true });
const S = (art, ...say) => ({ art, say: say.flat() });
const card = (k, html, cap = '', cls = '') => `<button class="lc ${cls}" data-k="${k}">${html}${cap ? `<small>${cap}</small>` : ''}</button>`;
const cards = (list, cls = '') => `<div class="lcards ${cls} c${list.length}">${list.join('')}</div>`;
const K = (s, cls = '') => `<b class="ko ${cls}">${s}</b>`, E = (s, cls = '') => `<b class="en ${cls}">${s}</b>`;
const plus = '<i class="op">+</i>', equals = '<i class="op">=</i>', arrow = '<i class="op">→</i>';
const row = (...x) => `<div class="lrow">${x.join('')}</div>`;
const COUNT = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];

// ================= 한글 =================
const letters = g => S(cards(g.map(c => { const [, , w, e] = byLetter[c]; return card(c, K(c), e ? `${emo(e)} ${w}` : ''); })),
  g.map(c => { const [, n, w] = byLetter[c]; return ko(!w ? `${n}.` : CONS.some(l => l[0] === c) ? `${n}.|${w} 할 때,|${n}.` : `${n}. ${w}.`, c); }));
const grow = pairs => S(pairs.map(([a, b]) => row(card(a, K(a)), arrow, card(b, K(b)))).join(''),
  pairs.flatMap(([a, b]) => [ko(`${byLetter[a][1]}에 줄을 더하면`, a), ko(`${byLetter[b][1]}!`, b), tap(`${byLetter[a][1]}.`, a), tap(`${byLetter[b][1]}.`, b)]));
const make = (c, v) => row(card('a', K(c), '자음'), plus, card('b', K(v), '모음'), equals, card('c', K(compose(c, v)), '', 'star'));
const makeSay = (c, v) => [ko(`${josa(byLetter[c][1], '과/와')}`, 'a'), ko(`${josa(byLetter[v][1], '이/가')} 만나면`, 'b'), ko(`${compose(c, v)}!`, 'c'), tap(`${byLetter[c][1]}.`, 'a'), tap(`${byLetter[v][1]}.`, 'b'), tap(`${compose(c, v)}!`, 'c')];
/** 자음과 모음을 눌러 글자를 만들어 보는 장면 */
const maker = (c, v, f) => ({ art: '', maker: { c, v, f }, say: [ko(f ? '이번에는 받침까지 골라서, 글자를 만들어 봐!' : '이제 네가 만들어 볼 차례야! 자음과 모음을 눌러 봐.')] });
// 글자마다 그 글자로 시작하는 낱말 세 개
const MORE = Object.fromEntries(`ㄱ 가방🎒 고양이🐱 기차🚂,ㄴ 나비🦋 나무🌳 눈사람⛄,ㄷ 다람쥐🐿️ 당근🥕 돼지🐷,ㄹ 라면🍜 레몬🍋 로봇🤖,ㅁ 모자👒 문어🐙 물고기🐟,ㅂ 바나나🍌 별⭐ 버스🚌,ㅅ 사과🍎 사자🦁 수박🍉,
ㅇ 오리🦆 우산☂️ 안경👓,ㅈ 자동차🚗 지구🌏 장갑🧤,ㅊ 치즈🧀 책📖 축구공⚽,ㅋ 코끼리🐘 케이크🎂 컵🥤,ㅌ 토마토🍅 토끼🐰 튤립🌷,ㅍ 포도🍇 피자🍕 풍선🎈,ㅎ 하마🦛 호랑이🐯 해🌞,
ㅏ 아기👶 악어🐊 아이스크림🍦,ㅑ 야구⚾ 양🐑 야자수🌴,ㅓ 어묵🍢 엄마👩 얼음🧊,ㅕ 여우🦊 연필✏️ 열쇠🔑,ㅣ 이🦷 인형🧸 입👄,ㅗ 오이🥒 오리🦆 옥수수🌽,ㅛ 요요🪀 요리사👩‍🍳 요정🧚,ㅜ 우유🥛 우산☂️ 우주선🚀,ㅠ 유니콘🦄 유치원🏫 유령👻,ㅡ 음악🎵 음료수🧃 은행🏦`
  .split(',').map(x => { const [c, ...w] = x.trim().split(' '); return [c, w.map(t => t.match(/^([가-힣]+)(.+)$/u).slice(1))]; }));
/** 글자 하나를 크게 만나는 장면: 큰 글자, 낱말 세 개, 다른 글자와 만난 소리 */
const meet = c => {
  const n = byLetter[c][1], isC = CONS.some(l => l[0] === c), syl = isC ? [...'ㅏㅓㅗㅜㅣ'].map(v => compose(c, v)) : [...'ㄱㄴㄷㄹㅁ'].map(x => compose(x, c)), w = MORE[c];
  return S(`<div class="meet">${card('big', K(c), '', isC ? 'bigc' : 'bigc vowel')}${cards(w.map(([t, e], i) => card('w' + i, emo(e), `<u>${t[0]}</u>${t.slice(1)}`)))}</div>` + cards(syl.map((t, i) => card('s' + i, K(t))), 'syls'),
    ko(isC ? `이 글자는 ${josa(n, '이야/야')}.` : `이 글자는 ${josa(n, '이야/야')}. 입 모양을 보며 길게, ${n}.`, 'big'), tap(`${n}.`, 'big'),
    w.map(([t], i) => ko(`${t}.`, 'w' + i)), ko(isC ? `모두 ${josa(n, '으로/로')} 시작하는 낱말이야. 이제 하나씩 눌러 봐!` : `모두 ${n} 모음이 들어 있어. 이제 하나씩 눌러 봐!`), syl.map((t, i) => tap(`${t}.`, 's' + i)));
};
/** 낱말 그림을 눌러 듣는 장면 */
const wordsPage = (list, lead) => ({ ...S(cards(list.map(w => card(w.w, emo(w.e), w.w)), 'hw'), list.map(w => ko(`${w.w}.`, w.w))), lead });
const family = '<div class="fam">' + [['a', CONS, '자음'], ['b', VOWS, '모음']].map(([k, l, n]) => `<div class="famg" data-k="${k}"><small>${n} 가족</small><div>${l.map(([c]) => `<button class="lc" data-k="${c}">${K(c)}</button>`).join('')}</div></div>`).join('') + '</div>';

const hangul1 = [
  { icon: 'ㄱㄴ', slides: [
    S(family, ko('한글 나라에는 글자 가족이 둘 있어.'), ko('분홍색은 자음 가족이야. 모두 열네 명!', 'a'), ko('파란색은 모음 가족이야. 모두 열 명!', 'b'), ko('궁금한 글자를 눌러서, 이름을 들어 봐!'), [...CONS, ...VOWS].map(([c, n]) => tap(`${n}.`, c))),
    S(make('ㄱ', 'ㅏ'), ko('자음과 모음이 만나면, 소리 나는 글자가 돼.'), makeSay('ㄱ', 'ㅏ')),
    S(make('ㄴ', 'ㅏ'), ko('이번에는 니은을 만나게 해 볼까?'), makeSay('ㄴ', 'ㅏ')),
    ...H1[0].map(meet),
    { ...letters(H1[0]), lead: '오늘 만난 친구들이 다 모였어. 다시 들어 볼까?' },
    maker(H1[0], ['ㅏ', 'ㅗ', 'ㅣ']),
  ] },
  { icon: 'ㅁㅅㅇ', slides: [
    S(cards([card('m', K('ㅁ'), `${emo('👄')} 입 모양`), card('s', K('ㅅ'), `${emo('🦷')} 이 모양`), card('o', K('ㅇ'), `${emo('⭕')} 목구멍 모양`)]), ko('옛날 세종 대왕님은, 소리 낼 때의 입 모양을 보고 한글을 만드셨어.'), ko('미음은 네모난 입 모양.', 'm'), ko('시옷은 뾰족한 이 모양.', 's'), ko('이응은 동그란 목구멍 모양.', 'o')),
    ...H1[1].map(meet),
    { ...letters(H1[1]), lead: '오늘 만난 친구들이 다 모였어. 다시 들어 볼까?' },
    maker([...H1[0], ...H1[1]], ['ㅏ', 'ㅗ', 'ㅣ']),
  ] },
  { icon: 'ㄱ→ㅋ', slides: [
    { ...grow([['ㄱ', 'ㅋ'], ['ㄷ', 'ㅌ'], ['ㅈ', 'ㅊ']]), lead: '자음에 줄을 하나 더하면, 바람이 세게 나오는 글자가 돼.' },
    ...H1[2].map(meet),
    { ...letters(H1[2]), lead: '오늘 만난 친구들이 다 모였어. 다시 들어 볼까?' },
    maker(H1.slice(0, 3).flat(), ['ㅏ', 'ㅗ', 'ㅣ']),
  ] },
  { icon: 'ㅏㅓ', slides: [
    S(make('ㄴ', 'ㅓ'), ko('이제 모음 가족을 만나 보자. 서 있는 모음은, 자음의 오른쪽에 서.'), makeSay('ㄴ', 'ㅓ')),
    S(row(card('a', K('ㅏ')), arrow, card('b', K('ㅑ'))) + row(card('c', K('ㅓ')), arrow, card('d', K('ㅕ'))), ko('짧은 줄이 하나면 아.', 'a'), ko('두 개면 야.', 'b'), ko('왼쪽에 하나면 어.', 'c'), ko('두 개면 여.', 'd'), ['아', '야', '어', '여'].map((t, i) => tap(t + '.', 'abcd'[i]))),
    ...H1[3].map(meet),
    { ...letters(H1[3]), lead: '오늘 만난 친구들이 다 모였어. 다시 들어 볼까?' },
    maker(H1[0], H1[3]),
  ] },
  { icon: 'ㅗㅜ', slides: [
    S(make('ㄴ', 'ㅗ'), ko('누워 있는 모음은, 자음의 아래에 있어.'), makeSay('ㄴ', 'ㅗ')),
    S(row(card('a', K('ㅗ')), arrow, card('b', K('ㅛ'))) + row(card('c', K('ㅜ')), arrow, card('d', K('ㅠ'))), ko('위로 하나면 오.', 'a'), ko('두 개면 요.', 'b'), ko('아래로 하나면 우.', 'c'), ko('두 개면 유.', 'd'), ['오', '요', '우', '유'].map((t, i) => tap(t + '.', 'abcd'[i]))),
    ...H1[4].map(meet),
    { ...letters(H1[4]), lead: '오늘 만난 친구들이 다 모였어. 다시 들어 볼까?' },
    maker(H1[0], H1[4]),
  ] },
];
const sylRow = v => S(cards(CONS.map(([c]) => card(c, K(compose(c, v)))), 'many'), ko('따라 읽어 보자.'), CONS.map(([c]) => ko(compose(c, v) + '.', c)));
const hangul2 = H2.map((vs, i) => ({ icon: vs.slice(0, 2).map(v => compose('ㄱ', v)).join(''), slides: [
  S(make('ㄱ', vs[0]), ko(['자음 옆에 모음이 서면 글자가 돼.', '모음이 아래에 누워도 글자가 돼.', '으는 아래에 눕고, 이는 옆에 서.', '줄이 두 개인 모음도 만나 보자.'][i]), makeSay('ㄱ', vs[0])),
  S(make('ㄷ', vs[1]), ko('다른 글자도 만들어 보자.'), makeSay('ㄷ', vs[1])),
  ...vs.map(sylRow),
  maker(CONS.map(l => l[0]), vs),
] }));
const picTap = (e, cls = '') => `<button class="lc lpic ${cls}" data-k="pic">${e}</button>`;
const spell = (w, e) => S(picTap(emo(e)) + cards([...w].map((s, i) => card('s' + i, K(s)))), ko('한 글자씩 읽고, 이어서 읽어 보자.'), [...w].map((s, i) => ko(s + '.', 's' + i)), ko(`${w}!`, 'pic'));
const floor = (w, e) => { const [c, v, f] = decompose(w), n = byLetter[f][1]; return S(picTap(emo(e)) + row(card('a', K(compose(c, v))), plus, card('b', K(f), '받침'), equals, card('c', K(w), '', 'star')),
  ko(`${compose(c, v)} 아래에`, 'a'), ko(`${n} 받침이 오면`, 'b'), ko(`${w}!`, 'c'), tap(`${compose(c, v)}.`, 'a'), tap(`${n} 받침.`, 'b'), tap(`${w}!`, 'pic')); };
const line = (words, pics) => S(picTap(pics.map(p => emo(p)).join('')) + cards(words.map((w, i) => card('w' + i, K(w), ['누가?', words.length > 2 ? '무엇을?' : '어떻게 해?', '어떻게 해?'][i])), 'words'),
  words.map((w, i) => ko(w + '.', 'w' + i)), ko(words.join(' ') + '!', 'pic'));
const join2 = (a, b, c, na, nb, nc, w, e) => S(row(card('a', K(a)), plus, card('b', K(b)), equals, card('c', K(c), `${emo(e)} ${w}`, 'star')), ko(`${na}.`, 'a'), ko(`${nb}.`, 'b'), ko(`빨리 이어 말하면, ${nc}. ${w}!`, 'c'), tap(`${nc}. ${w}!`, 'c'));

const hangul = [hangul1, hangul2,
  [{ icon: '나비', slides: [S(make('ㅂ', 'ㅣ'), ko('글자가 모이면 낱말이 돼. 먼저 글자 하나를 만들고'), makeSay('ㅂ', 'ㅣ')), spell('나비', '🦋'), spell('포도', '🍇'), spell('바나나', '🍌'), wordsPage(WORDS3.slice(0, 8), '이제 여러 낱말을 눌러서 들어 봐.'), wordsPage(WORDS3.slice(8, 16), '낱말 친구들이 더 있어.')] }],
  [{ icon: '곰', slides: [
    S(`<div class="house"><span data-k="a">${K('고')}</span><span data-k="b">${K('ㅁ')}</span></div>`, ko('글자에도 집처럼 아래층이 있어.'), ko('위층에는 자음과 모음이 살고', 'a'), ko('아래층에 사는 자음을, 받침이라고 해.', 'b'), tap('고.', 'a'), tap('미음 받침.', 'b')),
    floor('곰', '🐻'), floor('손', '✋'), floor('별', '⭐'), floor('공', '⚽'), floor('집', '🏠'),
    S(cards(['각', '간', '갈', '감', '갑', '강'].map((s, i) => card(i, K(s), `가 + ${decompose(s)[2]}`)), 'six'), ko('받침이 바뀌면 소리도 바뀌어. 잘 들어 봐.'), ['각', '간', '갈', '감', '갑', '강'].map((s, i) => ko(s + '.', i))),
    maker(H1[0], ['ㅏ', 'ㅗ', 'ㅣ'], [...'ㄱㄴㄹㅁㅂㅇ']),
    wordsPage(WORDS4.slice(0, 8), '받침이 있는 낱말을 눌러서 들어 봐.'), wordsPage(WORDS4.slice(12, 20), '받침 낱말 친구들이 더 있어.'),
  ] }],
  [{ icon: '📖', slides: [
    S(cards([card('a', emo('🐰'), '토끼'), card('b', emo('🍎'), '사과')]), ko('토끼.', 'a'), ko('사과.', 'b'), ko('낱말이 모이면, 이야기가 되는 문장이 돼.'), ko('누가, 무엇을, 어떻게 하는지 찾아보자.')),
    line(['토끼가', '사과를', '먹어요'], ['🐰', '🍎']), line(['곰이', '버스를', '타요'], ['🐻', '🚌']), line(['아기가', '자요'], ['👶', '💤'])] }],
  [{ icon: 'ㄲ', slides: [
    S([['ㄱ', 'ㄲ', '가', '까'], ['ㅂ', 'ㅃ', '바', '빠'], ['ㅈ', 'ㅉ', '자', '짜']].map(([a, b, x, y]) => row(card(a, K(a), x), arrow, card(b, K(b), y))).join('').replaceAll('lrow', 'lrow tight'), ko('똑같은 자음 둘이 꼭 붙으면, 쌍자음이야. 목에 힘을 주고 말해.'), ko('가.', 'ㄱ'), ko('까!', 'ㄲ'), ko('바.', 'ㅂ'), ko('빠!', 'ㅃ'), ko('자.', 'ㅈ'), ko('짜!', 'ㅉ')),
    join2('ㅗ', 'ㅏ', 'ㅘ', '오', '아', '와', '왕관', '👑'), join2('ㅜ', 'ㅓ', 'ㅝ', '우', '어', '워', '원숭이', '🐵'), join2('ㅜ', 'ㅣ', 'ㅟ', '우', '이', '위', '귀', '👂'),
    S(cards([card('a', K('ㅐ'), `${emo('🐦')} 새`), card('b', K('ㅔ'), `${emo('🦀')} 게`)]), ko('애. 새.', 'a'), ko('에. 게.', 'b'), ko('둘은 소리가 비슷해서, 낱말로 기억하면 좋아.')),
    wordsPage(WORDS6.slice(0, 8), '쌍자음이 들어 있는 낱말이야. 눌러서 들어 봐.'), wordsPage(WORDS6.slice(8, 16), '이중모음이 들어 있는 낱말이야.'),
  ] }],
];

// ================= 영어 =================
const abc = g => ({ ...S(cards(g.map(c => card(c, E(c + c.toLowerCase()), `${emo(LETTER_WORD[c].e)} ${LETTER_WORD[c].w}`))), g.flatMap(c => [en(c, c), en(LETTER_WORD[c].w, c)])), lead: '새로운 알파벳 친구들이야. 눌러서 들어 봐.' });
const pairOf = c => `<span class="pair">${E(c)}${E(c.toLowerCase(), 'low')}</span>`;
const bigSmall = (list, lead) => ({ ...S(cards(list.map(c => card(c, pairOf(c)))), list.map(c => en(c, c))), lead });
const english1 = [
  [S(`<div class="lcards many abc">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c => card(c, pairOf(c))).join('')}</div>`, ko('영어 글자는 알파벳이라고 해. 모두 스물여섯 개야!'), ko('알파벳은 큰 글자와 작은 글자가 짝꿍이야. 모양은 달라도 이름은 같아.'), ko('눌러서 이름을 들어 봐.'), [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c => ({ en: c, k: c, quiet: true }))),
    bigSmall(['A', 'B', 'D'], '큰 글자와 작은 글자 짝꿍을 보자.')],
  [bigSmall(['F', 'G', 'H'], '큰 글자와 작은 글자 짝꿍을 보자.')],
  [bigSmall(['K', 'O', 'L'], '모양이 거의 같은 짝꿍도 있고, 다른 짝꿍도 있어.')],
  [bigSmall(['P', 'S', 'R'], '어떤 짝꿍이 닮았는지 볼까?')],
  [bigSmall(['U', 'W', 'Z'], '이 친구들은 큰 글자와 작은 글자가 똑 닮았어.')],
].map((s, i) => ({ icon: E1[i][0] + '~' + E1[i].at(-1), slides: [...s, abc(E1[i])] }));
const english2 = E2.map((g, i) => ({ icon: g[0] + '~' + g.at(-1), slides: [
  ...(i ? [] : [S(`<div class="lpic">${emo('🐻')}</div>` + cards([card('a', E('b')), card('b', `${E('b')}${E('ear', 'pale')}`)], 'words'), ko('알파벳은 이름도 있고, 낱말에서 내는 소리도 있어.'), ko('이 글자의 이름은', 'a'), en('B', 'a'), ko('낱말의 맨 앞에서는 이런 소리가 나. 잘 들어 봐.', 'b'), en('bear', 'b'), en('ball', 'b'), en('banana', 'b'))]),
  ...[g.slice(0, 3), g.slice(3)].map(h => ({ ...S(cards(h.map(c => { const w = PHON.find(x => x.g === c); return card(c, E(c), `${emo(w.e)} <u>${w.w[0]}</u>${w.w.slice(1)}`); })), h.flatMap(c => PHON.filter(x => x.g === c).slice(0, 2).map(w => en(w.w, c)))), lead: '낱말의 첫소리를 잘 들어 봐.' })),
] }));
const vocabCards = (list, lead) => ({ ...S(cards(list.map(w => card(w.w, w.html || emo(w.e), w.w))), list.map(w => en(w.w, w.w))), lead });
const halves = l => l.length > 6 ? [l.slice(0, Math.ceil(l.length / 2)), l.slice(Math.ceil(l.length / 2))] : [l];
const english3 = CATS.map((c, i) => ({ icon: ['🐶', '🎨', '🍎', '123'][i], slides: halves(VOCAB[c]).map((h, k) => vocabCards(h, k ? '조금 더 만나 보자.' : ['동물 친구들의 영어 이름이야.', '색깔을 영어로 말해 보자.', '맛있는 과일의 영어 이름이야.', '영어로 수를 세어 보자.'][i])) }));
const cvc = (w, e) => S(picTap(emo(e)) + cards([...w].map((c, i) => card('l' + i, E(c)))), [...w].map((c, i) => en(c, 'l' + i)), ko('세 글자를 이어서 읽으면'), en(w, 'pic'), { en: w, k: 'pic' });
const rhymes = (end, list) => S(cards(list.map(([w, e]) => card(w, `<span class="pair">${E(w[0], 'hot')}${E(end)}</span>`, emo(e)))), ko('뒤의 글자는 그대로고, 앞 글자만 바뀌었어. 소리가 비슷하지?'), list.map(([w]) => en(w, w)));
const pattern = (s, list, lead) => ({ ...S(cards(list.map(([w, e], i) => card('p' + i, `<span class="pics">${e.map(x => emo(x)).join('')}</span>`, `<u>${s}</u> ${w}.`)), 'words'), list.map(([w], i) => en(`${s} ${w}.`, 'p' + i))), lead });
const talk = (from, to, lead) => ({ ...S(cards(TALK.slice(from, to).map(t => card(t.w, `<span class="pics">${emo(t.e)}</span>`, t.w)), 'words'), TALK.slice(from, to).map(t => en(t.w, t.w))), lead });
const english = [english1, english2, english3,
  [{ icon: 'cat', slides: [cvc('cat', '🐱'), cvc('dog', '🐶'), cvc('sun', '🌞'), rhymes('at', [['cat', '🐱'], ['hat', '👒'], ['bat', '🦇'], ['rat', '🐀']]), rhymes('en', [['hen', '🐔'], ['pen', '🖊️']])] }],
  [{ icon: '💬', slides: [
    pattern('I like', [['apples', ['💗', '🍎']], ['bananas', ['💗', '🍌']], ['grapes', ['💗', '🍇']]], '좋아하는 것을 말할 때는, 이렇게 시작해.'),
    pattern("I don't like", [['lemons', ['👎', '🍋']], ['cherries', ['👎', '🍒']]], '좋아하지 않을 때는, 이렇게 말해.'),
    pattern('I see a', [['cat', ['👀', '🐱']], ['dog', ['👀', '🐶']], ['lion', ['👀', '🦁']]], '무엇이 보이는지 말해 보자.'),
    pattern('The pig is', [['sleeping', ['🐷', '💤']], ['eating an apple', ['🐷', '🍎']]], '돼지가 무엇을 하고 있을까?')] }],
  [{ icon: '👋', slides: [talk(0, 4, '만나고 헤어질 때 하는 인사야.'), talk(4, 6, '고마울 때와 미안할 때 하는 말이야.'), talk(6, 11, '내 기분을 말해 보자.'), talk(11, 13, '마음을 전하는 말이야.')] }],
];

// ================= 수학 =================
const numCard = (k, n) => card(k, blocks(n), String(n));
const step = (a, op, b, r, art, ...say) => S(art + eq(a, op, b, '=', r), ...say);
const unit = (...e) => `<span class="units">${[0, 1, 2].map(i => `<span data-k="u${i}">${e.map(x => emo(x)).join('')}</span>`).join('')}</span>`;
const time = (h, m) => S(clock(h, m), ko(m ? '긴 바늘이 육에 있으면, 삼십 분이야.' : '긴 바늘이 십이에 있으면, 딱 몇 시야.'), ko(m ? `짧은 바늘은 ${josa(sino(h), '을/를')} 지나고 있어.` : `짧은 바늘이 ${josa(sino(h), '을/를')} 가리켜.`), ko(`${HOURS[h]} 시${m ? ' 삼십 분' : ''}!`));
const math = [
  [{ icon: '27', slides: [
    S(cards([numCard('a', 1), numCard('b', 10)]), ko('초록 조각 하나는 일.', 'a'), ko('열 개를 모으면, 주황 막대 하나. 십이야.', 'b')),
    S(cards([numCard('a', 10), numCard('b', 20), numCard('c', 30), numCard('d', 50)]), ko('막대가 늘어나면, 십씩 커져.'), ko('십.', 'a'), ko('이십.', 'b'), ko('삼십.', 'c'), ko('오십.', 'd')),
    S(row(numCard('a', 20), plus, numCard('b', 7), equals, numCard('c', 27)), ko('막대 두 개는 이십.', 'a'), ko('조각 일곱 개는 칠.', 'b'), ko('합치면 이십칠!', 'c')),
    S(cards([numCard('a', 27), numCard('b', 72)]), ko('앞의 수는 막대, 뒤의 수는 조각이야. 그래서 이 둘은 서로 달라.'), ko('이십칠.', 'a'), ko('칠십이.', 'b')),
  ] }, { icon: '▦', slides: [
    { ...S(tapBoard(), ko('일부터 백까지, 수가 모두 사는 숫자판이야.'), ko('옆으로 한 칸 가면 하나 커지고, 아래로 한 칸 가면 십이 커져.'), ko('궁금한 숫자를 눌러 봐!'), range(1, 100).map(n => tap(`${sino(n)}.`, n))), need: 10 },
    S(`<span class="seq"><b data-k="a">34</b><i>→</i><b data-k="b">35</b><i>→</i><b data-k="c">36</b></span>`, ko('옆으로 가 보자.'), ko('삼십사.', 'a'), ko('삼십오.', 'b'), ko('삼십육.', 'c')),
  ] }, { icon: '+10', slides: [
    S(`<span class="seq">${[10, 20, 30, 40, 50].map(n => `<b data-k="${n}">${n}</b>`).join('<i>→</i>')}</span>`, ko('십씩 폴짝폴짝 뛰어 보자.'), [10, 20, 30, 40, 50].map(n => ko(sino(n) + '.', n))),
    S(cards([numCard('a', 23), numCard('b', 33), numCard('c', 43)]), ko('막대만 하나씩 늘어나. 뒤의 수는 그대로야.'), ko('이십삼.', 'a'), ko('삼십삼.', 'b'), ko('사십삼.', 'c')),
  ] }],
  [{ icon: '🍎+', slides: [
    S(`<span class="row"><span data-k="a">${things('🍎', 3)}</span><i class="op">+</i><span data-k="b">${things('🍎', 2)}</span></span>`, ko('사과가 세 개 있었어.', 'a'), ko('두 개가 더 왔어.', 'b'), ko('모두 모아서 세어 보자. 하나, 둘, 셋, 넷, 다섯.')),
    step(3, '+', 2, 5, things('🍎', 5), ko('이것을 더하기라고 해.'), ko('삼 더하기 이는 오!')),
    step(4, '+', 3, 7, `<span class="row">${things('🐟', 4)}<i class="op">+</i>${things('🐟', 3)}</span>`, ko('넷에서 시작해서 세 번 더 세면 쉬워.'), ko('넷. 다섯, 여섯, 일곱.'), ko('사 더하기 삼은 칠!')),
  ] }, { icon: '🍪−', slides: [
    S(things('🍪', 5), ko('쿠키가 다섯 개 있었어.')),
    step(5, '−', 2, 3, things('🍪', 5, 2), ko('두 개를 먹었어. 이제 몇 개 남았을까?'), ko('하나, 둘, 셋.'), ko('오 빼기 이는 삼! 없어지는 것이 빼기야.')),
    step(4, '−', 4, 0, things('🍪', 4, 4), ko('모두 먹으면, 하나도 안 남아. 이것을 영이라고 해.'), ko('사 빼기 사는 영!')),
  ] }],
  [{ icon: '↕', slides: [
    S(cards([numCard('a', 34), numCard('b', 52)]), ko('어느 쪽이 더 클까? 막대가 몇 개인지 먼저 봐.'), ko('막대 세 개.', 'a'), ko('막대 다섯 개. 그래서 오십이가 더 커!', 'b')),
    S(cards([numCard('a', 43), numCard('b', 46)]), ko('막대가 똑같으면, 조각을 세어 봐.'), ko('조각 세 개.', 'a'), ko('조각 여섯 개. 사십육이 더 커!', 'b')),
  ] }, { icon: '⋀', slides: [
    S(frames(5) + bond(5, 3, 2), ko('다섯을 둘로 나눠 보자.'), ko('셋과 둘. 이것을 가르기라고 해.')),
    S(frames(3, 2) + bond(5, 3, 2), ko('거꾸로, 셋과 둘을 모으면 다시 다섯. 이것은 모으기야.')),
    S(frames(4, 3) + bond(7, 4, 3), ko('넷과 셋을 모으면, 일곱!')),
  ] }, { icon: '10', slides: [
    S(frames(7), ko('칸이 열 개 있어. 일곱 칸이 찼네.'), ko('빈칸은 몇 개일까? 하나, 둘, 셋.')),
    S(frames(7, 3) + eq(7, '+', 3, '=', 10), ko('칠에 삼을 더하면, 꽉 차서 십!')),
    S(`<div class="tens">${[[9, 1], [8, 2], [7, 3], [6, 4], [5, 5]].map(([a, b]) => `<button class="lc" data-k="${a}">${frames(a, b)}<small>${a} + ${b}</small></button>`).join('')}</div>`, ko('십을 만드는 짝꿍들이야.'), [[9, 1], [8, 2], [7, 3], [6, 4], [5, 5]].map(([a, b]) => ko(`${josa(sino(a), '과/와')} ${sino(b)}.`, a))),
  ] }],
  [{ icon: '8+5', slides: [
    S(frames(8, 0, 0, 2), ko('팔 더하기 오를 해 보자. 먼저 여덟 칸이 찼어.'), ko('십이 되려면 두 개가 더 필요해.')),
    S(frames(8, 2, 0, 2), ko('다섯에서 두 개를 먼저 주자. 그러면 십!')),
    step(8, '+', 5, 13, frames(8, 5), ko('이제 남은 세 개를 더하면, 십삼!'), ko('십을 먼저 만들면 쉬워.')),
  ] }, { icon: '13−5', slides: [
    S(frames(13), ko('십삼 빼기 오를 해 보자. 열 개와 세 개가 있어.')),
    S(frames(13, 0, 3), ko('먼저 세 개를 빼면, 딱 십이 남아.')),
    step(13, '−', 5, 8, frames(13, 0, 5), ko('다섯을 빼야 하니까, 두 개를 더 빼자.'), ko('남은 것은 여덟!')),
  ] }],
  [{ icon: '23+14', slides: [
    S(row(blocks(23), plus, blocks(14, '#7CC8F0')), ko('이십삼 더하기 십사를 해 보자. 막대끼리, 조각끼리 모을 거야.')),
    S(row(numCard('a', 30), plus, numCard('b', 7)), ko('막대끼리 모으면 세 개, 삼십.', 'a'), ko('조각끼리 모으면 일곱 개, 칠.', 'b')),
    step(23, '+', 14, 37, blocks(37), ko('합치면 삼십칠!')),
    step(28, '+', 15, 43, row(blocks(28), plus, blocks(15, '#7CC8F0')), ko('조각이 열 개가 넘으면, 막대 하나로 바꿔.'), ko('팔 더하기 오는 십삼. 막대 하나와 조각 세 개가 돼.'), ko('그래서 사십삼!')),
  ] }, { icon: '37−14', slides: [
    S(blocks(37), ko('삼십칠 빼기 십사를 해 보자.')),
    step(37, '−', 10, 27, blocks(27), ko('먼저 막대 하나를 빼면, 이십칠.')),
    step(27, '−', 4, 23, blocks(23), ko('그다음 조각 네 개를 빼면, 이십삼!')),
    step(32, '−', 5, 27, blocks(32), ko('조각이 모자라면, 막대 하나를 조각 열 개로 바꿔서 빼.'), ko('삼십이 빼기 오는 이십칠!')),
  ] }],
  [{ icon: '🔺', slides: [S(cards(Object.keys(SHAPES).map((k, i) => card(k, shape(k, ['#FF8FA8', '#5FB4EA', '#FFC93C', '#6CC79A', '#B58BE0', '#FF9F6B'][i]), SHAPES[k])), 'six'), ko('모양 친구들을 만나 보자.'), Object.keys(SHAPES).map(k => ko(`${SHAPES[k]}. ${SHAPE_INFO[k]}`, k)))] },
  { icon: '🔁', slides: [
    S(unit('🍎', '🍌'), ko('똑같이 되풀이되는 묶음을 찾아보자.'), range(0, 2).map(i => ko('사과, 바나나.', 'u' + i)), ko('이런 것을 규칙이라고 해.')),
    S(unit('⭐', '⭐', '🌸'), ko('이번 묶음은 그림이 세 개야.'), range(0, 2).map(i => ko('별, 별, 꽃.', 'u' + i)), ko('그다음은? 다시 별부터 시작해!')),
  ] }, { icon: '⏰', slides: [S(clock(3, 0), ko('시계에는 바늘이 두 개 있어.'), ko('짧은 분홍 바늘은 시, 긴 파란 바늘은 분을 알려 줘.')), time(3, 0), time(7, 0), time(3, 30), time(9, 30)] },
  { icon: '🪙', slides: [
    S(cards([10, 50, 100].map(v => card(v, coin(v), `${v}원`))), ko('우리나라 동전을 보자.'), [10, 50, 100].map(v => ko(`${sino(v)} 원.`, v)), ko('십 원이 다섯 개 모이면, 오십 원과 같아.')),
    S(`<span class="coins">${[50, 10, 10].map((v, i) => `<span data-k="c${i}">${coin(v)}</span>`).join('')}</span>`, ko('큰 동전부터 이어서 세면 쉬워.'), ko('오십.', 'c0'), ko('육십.', 'c1'), ko('칠십. 모두 칠십 원!', 'c2')),
  ] }],
];
// '자, 오늘은...' 같은 여는 말을 맨 앞에 붙인다
for (const sub of [hangul, english, math]) for (const st of sub) for (const p of st) for (const s of p.slides) if (s.lead) s.say = [ko(s.lead), ...s.say];
export const lessons = { hangul, english, math };
