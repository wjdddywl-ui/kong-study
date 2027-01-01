// 미리 만든 목소리 파일: voice/index.json에 글 → 자리(묶음, 시작, 길이)가 있고, 소리는 묶음 파일에 이어 붙어 있다.
// 파일은 tools/voice 로 만든다. 묶음은 기기에 저장해 두어 오프라인에서도 난다.
const STORE = 'kong-voice';
/** 낱말 하나는 문장부호가 달라도 같은 소리를 쓴다 */
export function keyOf(text, lang) {
  let t = text.trim();
  if (lang.startsWith('en')) { t = t.replace(/\.$/, ''); return 'en|' + (/^[a-z]$/.test(t) ? t.toUpperCase() : t); }
  if (!t.includes(' ')) t = t.replace(/[.,!]+$/, '');
  return 'ko|' + t;
}
export const split = (text, lang) => text.split('|').filter(x => x.trim()).map(x => keyOf(x, lang));

let index, packs = {}, decoded = new Map();
const loadIndex = () => index ??= fetch('voice/index.json').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { index = null; return null; });
const url = name => new URL(`voice/${name}`, document.baseURI).href;
async function fetchPack(name) {
  let box; try { box = await caches.open(STORE); } catch { /* 저장 없이 진행 */ }
  const hit = await box?.match(url(name));
  if (hit) return hit.arrayBuffer();
  const r = await fetch(url(name));
  if (!r.ok) throw new Error('voice ' + r.status);
  const data = await r.arrayBuffer();
  await box?.put(url(name), new Response(data.slice(0), { headers: { 'Content-Type': 'application/octet-stream' } })).catch(() => {});
  return data;
}
const loadPack = name => packs[name] ??= fetchPack(name).catch(e => { delete packs[name]; throw e; });

/** 글에 맞는 소리들. 하나라도 없으면 null (그때는 기기 음성을 쓴다) */
export async function clipsFor(text, lang, ac) {
  const limit = new Promise(r => setTimeout(r, 9000, null));     // 처음 내려받는 동안 너무 오래 기다리지 않게
  return Promise.race([limit, (async () => {
    const ix = await loadIndex(), keys = split(text, lang);
    if (!ix || !keys.every(k => ix.clips[k])) { if (ix) console.warn('소리 없음', text); return null; }
    return Promise.all(keys.map(async k => {
      if (decoded.has(k)) return decoded.get(k);
      const [p, at, len] = ix.clips[k], data = await loadPack(ix.packs[p]);
      const buf = await ac.decodeAudioData(data.slice(at, at + len));
      decoded.set(k, buf); if (decoded.size > 80) decoded.delete(decoded.keys().next().value);
      return buf;
    }));
  })()]);
}
/** 모든 묶음을 차례로 내려받아 저장하고, 옛 묶음은 지운다 */
export async function prepare() {
  const ix = await loadIndex(); if (!ix) return;
  for (const p of ix.packs) { try { await loadPack(p); } catch { return; } }
  try { const box = await caches.open(STORE), keep = new Set(ix.packs.map(url)); for (const r of await box.keys()) if (!keep.has(r.url)) await box.delete(r); } catch { /* 다음에 다시 */ }
}
/** [저장된 묶음 수, 전체 묶음 수] */
export async function voiceReady() {
  try { const ix = await loadIndex(), box = await caches.open(STORE), have = new Set((await box.keys()).map(r => r.url)); return [ix.packs.filter(p => have.has(url(p))).length, ix.packs.length]; } catch { return [0, 0]; }
}
