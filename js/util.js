// 공통 도구 모음
export const rnd = n => Math.floor(Math.random() * n);
export const between = (a, b) => a + rnd(b - a + 1);
export const pick = a => a[rnd(a.length)];
export const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export function shuffle(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = rnd(i + 1); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
export const sample = (a, n) => shuffle(a).slice(0, n);

export const el = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
export const wait = ms => new Promise(r => setTimeout(r, ms));

// ---- 한글 도구 ----
export const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
export const JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
export const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
export const compose = (c, v, f = '') =>
  String.fromCharCode(0xAC00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(f));
export function decompose(s) {
  const n = s.charCodeAt(0) - 0xAC00;
  return [CHO[Math.floor(n / 588)], JUNG[Math.floor(n % 588 / 28)], JONG[n % 28]];
}
/** josa('곰','이/가') → '곰이' : 받침 유무에 맞는 조사를 붙인다 */
export function josa(word, pair) {
  const [withF, without] = pair.split('/');
  const f = decompose(word.at(-1))[2];
  return word + (f && !(withF === '으로' && f === 'ㄹ') ? withF : without);
}
/** 27 → '이십칠' */
export function sino(n) {
  if (n === 0) return '영';
  const d = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10;
  return (h ? (h > 1 ? d[h] : '') + '백' : '') + (t ? (t > 1 ? d[t] : '') + '십' : '') + d[o];
}
export const HOURS = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두'];

// ---- 문제 만들기 도구 ----
export const emo = (e, cls = '') => `<span class="emo ${cls}">${e}</span>`;
/** 정답과 오답 보기를 섞는다. 보기 모양: {id, html, say?} */
export function options(right, wrongs) {
  const choices = shuffle([right, ...wrongs]);
  return { choices, answer: choices.indexOf(right) };
}
