// 말하기: 미리 만든 소리 파일(voice.js)을 틀고, 파일이 없을 때만 기기 음성(Web Speech API)을 쓴다. 짧은 효과음도 여기 있다
import { state } from './store.js';
import { wait } from './util.js';
import { clipsFor } from './voice.js';
const synth = globalThis.speechSynthesis;
let token = 0, current = null;    // current: iOS에서 말하는 도중 객체가 사라지는 문제 방지

// iPadOS에는 장난스러운 목소리도 섞여 있어서, 아는 목소리만 고르고 없으면 기기 기본값에 맡긴다.
const PREFER = { 'ko-KR': ['yuna', '유나'], 'en-US': ['samantha', 'ava', 'allison'] };
const norm = l => l.replace('_', '-').toLowerCase();
export const voices = lang => (synth?.getVoices() || []).filter(v => norm(v.lang) === lang.toLowerCase());
function voice(lang) {
  const all = voices(lang), mine = all.find(v => 'dev:' + v.voiceURI === state.voice[lang]);
  if (mine) return mine;            // 부모 메뉴에서 고른 목소리
  for (const name of PREFER[lang]) {
    const m = all.filter(v => v.name.toLowerCase().includes(name));
    if (m.length) return m.find(v => /premium|enhanced|고품질|향상/i.test(v.name + v.voiceURI)) || m[0];
  }
  return null;
}
synth?.getVoices();

// ---- 미리 만든 소리 파일 틀기 ----
let playing = null;                  // 지금 나는 소리를 멈추는 함수
const BASE_RATE = 0.85;              // 이 속도일 때 파일을 그대로 튼다
/** 높이는 그대로 두고 빠르기만 바꾼다 (WSOLA) */
export function stretch(x, sr, speed) {
  const win = Math.round(sr * .04), hop = win >> 1, seek = Math.round(sr * .01), out = new Float32Array(Math.ceil(x.length / speed) + win);
  let prev = 0, o = 0;
  for (let n = 0; ; n++) {
    let at = Math.round(n * hop * speed);
    if (at + win + seek >= x.length) break;
    if (n) {                         // 앞 조각과 가장 잘 이어지는 자리 찾기
      let best = -Infinity, pos = at; const want = prev + hop;
      for (let d = -seek; d <= seek; d += 2) {
        if (at + d < 0 || want + hop >= x.length) continue;
        let c = 0; for (let i = 0; i < hop; i += 4) c += x[at + d + i] * x[want + i];
        if (c > best) { best = c; pos = at + d; }
      }
      at = pos;
    }
    for (let i = 0; i < win; i++) out[o + i] += x[at + i] * (n || i >= hop ? .5 - .5 * Math.cos(2 * Math.PI * i / win) : 1);
    prev = at; o += hop;
  }
  return out.subarray(0, o + hop);
}
async function playOne(text, lang, my) {
  if (!ac || (state.voice[lang] || '').startsWith('dev:')) return false;
  const clips = await clipsFor(text, lang, ac);
  if (!clips) return false;
  if (my !== token) return true;
  if (ac.state !== 'running') { await Promise.race([ac.resume().catch(() => {}), wait(600)]); if (ac.state !== 'running') return false; }
  const speed = state.rate / BASE_RATE;
  for (const [i, raw] of clips.entries()) {
    if (my !== token) return true;
    let buf = raw;
    if (Math.abs(speed - 1) > .03) { const y = stretch(raw.getChannelData(0), raw.sampleRate, speed); if (y.length > 100) { buf = ac.createBuffer(1, y.length, raw.sampleRate); buf.getChannelData(0).set(y); } }
    await new Promise(done => {
      const s = ac.createBufferSource(); s.buffer = buf; s.connect(ac.destination);
      const end = () => { clearTimeout(t); if (playing === stop) playing = null; done(); };
      const stop = () => { try { s.stop(); } catch { /* 이미 끝남 */ } end(); };
      const t = setTimeout(end, buf.duration * 1000 + 700);    // 끝났다는 신호가 없어도 멈추지 않게
      s.onended = end; playing = stop; s.start();
    });
    if (i < clips.length - 1) await wait(30);
  }
  return true;
}

async function speakOne(text, lang, my) {
  if (!text) return wait(200);
  if (await playOne(text, lang, my).catch(() => false)) return;
  if (my !== token) return;
  return deviceSpeak(text.replaceAll('|', ' '), lang);
}
function deviceSpeak(text, lang) {
  if (!synth || !text) return wait(200);
  // 대문자 한 글자는 'Capital A'라고 읽어서 소문자로 바꿔 읽힌다
  if (/^[A-Z]$/.test(text)) text = text.toLowerCase();
  return new Promise(done => {
    const u = current = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = state.rate; u.pitch = 1;   // 높이를 바꾸면 기계 소리처럼 들려서 원래 목소리를 그대로 쓴다
    const v = voice(lang); if (v) u.voice = v;
    let waited = 0;
    const step = 1200 + text.length * 260;
    // 가끔 끝났다는 신호(onend)가 오지 않는 경우에도 멈추지 않게
    const check = () => { waited += step; synth.speaking && waited < 20000 ? t = setTimeout(check, step) : fin(); };
    let t = setTimeout(check, step);
    const fin = () => { clearTimeout(t); done(); };
    u.onend = u.onerror = fin;
    synth.speak(u);
  });
}
export function hush() { token++; playing?.(); synth?.cancel(); }

/** say('안녕') / say(['잘 들어 봐', {en:'apple'}]) — 새로 말하면 앞의 말은 멈춘다. 끝까지 말하면 true.
 *  lead: 말하기 전에 쉬는 시간(화면이 바뀐 것을 먼저 보게) */
export async function say(segs, onSeg, { lead = 0 } = {}) {
  const busy = synth && (synth.speaking || synth.pending);
  hush();
  const my = token;
  if (busy) await wait(80);       // cancel 직후 speak가 무시되는 Safari 문제 방지
  if (lead) await wait(lead);
  let first = true;
  for (const s of [segs].flat()) {
    if (!first) await wait(320);    // 문장 사이에 한 박자 쉬기
    first = false;
    if (my !== token) return false;
    onSeg?.(s);
    if (typeof s === 'string') await speakOne(s, 'ko-KR', my);
    else await speakOne(s.en ?? s.ko, s.en ? 'en-US' : 'ko-KR', my);
  }
  if (my !== token) return false;
  onSeg?.(null);
  return true;
}

/** 별하가 하는 말 */
export const K = t => ({ ko: t });

// ---- 효과음 (파일 없이 직접 소리를 만든다) ----
let ac;
/** 화면을 누른 순간에 불러야 소리가 열린다 (iPad 제약) */
export function unlock() {
  try {
    // 무음 스위치가 켜져 있어도 말소리가 나게 한다 (Safari 17 이상)
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
  } catch { /* 지원 안 함 */ }
  try {
    ac ??= new (globalThis.AudioContext || globalThis.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch { /* 효과음 없이 진행 */ }
}
function tones(list, type = 'sine', vol = 0.16) {
  if (!ac || ac.state !== 'running') return;
  for (const [f, at, len] of list) {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  }
}
export const sfx = {
  good: () => tones([[659, 0, .25], [784, .1, .25], [1047, .2, .4]]),
  soft: () => tones([[330, 0, .22], [294, .12, .3]], 'sine', .1),
  tap: () => tones([[700, 0, .08]], 'sine', .07),
  eat: () => tones([[500, 0, .09], [620, .08, .1]], 'triangle', .12),
  // 직접 지은 짧은 무대 노래
  song: () => { tones([[659, 0, .2], [784, .2, .2], [880, .4, .35], [784, .8, .2], [880, 1, .2], [1047, 1.2, .5], [988, 1.8, .2], [880, 2, .2], [784, 2.2, .2], [880, 2.4, .7]], 'triangle', .11); tones([[262, 0, .3], [330, .4, .3], [349, .8, .3], [440, 1.2, .3], [392, 1.8, .3], [349, 2.2, .3], [262, 2.6, .5]], 'sine', .08); },
  grow: () => tones([[523, 0, .3], [659, .15, .3], [784, .3, .3], [1047, .45, .7]]),
};
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
