// 어른용 메뉴: 덧셈 확인 → 진도, 음성, 오프라인 상태, 기록 지우기
import { between } from '../util.js';
import { say, voices, K } from '../speech.js';
import { voiceReady } from '../voice.js';
import { state, save, reset, stat, passed, partOf, openNext, SUBJECTS, WINDOW, NEED, STAGES } from '../store.js';
import { subjects, lessonsOf } from '../subjects/index.js';
import { FORMS, formOf } from '../character.js';

export function parent(root, _, go) {
  const a = between(16, 48), b = between(15, 47);
  let typed = '', gone = false;
  root.innerHTML = `<div class="gate"><h2>어른 확인</h2><p>덧셈의 답을 눌러 주세요.</p><div class="sum">${a} + ${b} = <b>&nbsp;</b></div>
    <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '지움', 0, '확인'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div><button class="plain back">돌아가기</button></div>`;
  const out = root.querySelector('.sum b');
  root.querySelector('.back').onclick = () => go('home');
  root.querySelectorAll('.pad button').forEach(x => x.onclick = () => {
    const k = x.dataset.k;
    if (k === '확인') { if (+typed === a + b) return menu(); typed = ''; }
    else if (k === '지움') typed = typed.slice(0, -1);
    else if (typed.length < 3) typed += k;
    out.textContent = typed || '\u00a0';
  });

  function menu() {
    const row = (s, n) => {
      const t = stat(s, n), open = n <= state.unlocked[s], r = t.recent, ok = r.reduce((p, c) => p + c, 0);
      const text = !open ? '잠김' : !r.length ? '아직 안 함' : `최근 ${r.length}문제 중 ${ok}개 (${Math.round(ok / r.length * 100)}%)`;
      return `<tr class="${open ? '' : 'dim'}"><th>${n}</th><td>${subjects[s].stages[n - 1].title}</td><td>${text}${open && passed(s, n) ? ' ✅' : ''}</td><td>배우기 ${Math.min(partOf(s, n), lessonsOf(s, n).length)}/${lessonsOf(s, n).length}</td></tr>`;
    };
    root.innerHTML = `<div class="panel"><div class="phead"><h2>부모 메뉴</h2><button class="plain back">닫기</button></div>
      <section><h3>진도</h3><p class="hint">그 단계의 배우기를 모두 끝내고, 최근 ${WINDOW}문제 중 ${NEED}개를 맞히면 다음 단계가 열려요. 처음 고른 답으로 계산하고, 따라 쓰기·따라 말하기는 빼요. 지금까지 모은 별 ${state.fed + state.basket}개, 캐릭터는 ‘${FORMS[formOf(state.fed)].name}’예요.</p>
      <div class="tables">${SUBJECTS.map(s => `<table class="${s}"><caption>${subjects[s].name}</caption>${[1, 2, 3, 4, 5, 6].map(n => row(s, n)).join('')}${state.unlocked[s] < STAGES ? `<tr><td colspan="4"><button class="plain open1" data-s="${s}">${state.unlocked[s] + 1}단계 바로 열기</button></td></tr>` : ''}</table>`).join('')}</div></section>
      <section><h3>목소리</h3><div class="pickvoice">${[['ko-KR', '한국어'], ['en-US', '영어']].map(([l, n]) => `<label>${n} <select data-l="${l}"></select></label>`).join('')}</div><div class="speed"><span>느리게</span><input type="range" min="0.5" max="1.2" step="0.05" value="${state.rate}" aria-label="음성 속도"><span>빠르게</span><button class="plain try">들어 보기</button></div><p class="hint voice"></p></section>
      <section><h3>설치와 오프라인</h3><p class="hint off">확인하고 있어요…</p><button class="plain update" hidden>새 버전 적용하기</button></section>
      <section><h3>기록 지우기</h3><p class="hint">진도, 별, 별하의 성장이 모두 처음으로 돌아가요. 되돌릴 수 없어요.</p><div class="erase"><button class="plain danger ask">기록 지우기</button></div></section></div>`;
    root.querySelector('.back').onclick = () => go('home');
    root.querySelectorAll('.open1').forEach(b => b.onclick = () => { openNext(b.dataset.s); menu(); });
    const range = root.querySelector('input');
    range.oninput = () => { state.rate = +range.value; save(); };
    root.querySelector('.try').onclick = () => say([K('안녕! 나는 별하야.'), '기역은 이렇게 생겼어.', { en: 'A' }, { en: 'I like apples.' }]);
    root.querySelectorAll('select').forEach(x => {
      const l = x.dataset.l;
      x.append(new Option('별하 목소리 (추천)', ''), ...voices(l).map(v => new Option(`기기 음성: ${v.name}`, 'dev:' + v.voiceURI, false, 'dev:' + v.voiceURI === state.voice[l])));
      x.onchange = () => { state.voice[l] = x.value; save(); say(l === 'ko-KR' ? [K('안녕! 나는 별하야.'), '기역은 이렇게 생겼어.'] : [{ en: 'A' }, { en: 'I like apples.' }]); };
    });
    root.querySelector('.voice').textContent = '별하 목소리는 AI 음성 합성(Supertonic 3)으로 미리 만든 소리예요. 실제 사람의 녹음이 아니에요.';
    const wipe = root.querySelector('.erase');
    wipe.querySelector('.ask').onclick = () => {
      wipe.innerHTML = '<b>정말 지울까요?</b> <button class="plain no">아니요</button> <button class="plain danger yes">네, 모두 지워요</button>';
      wipe.querySelector('.no').onclick = menu;
      wipe.querySelector('.yes').onclick = () => { reset(); menu(); };
    };
    offline();
  }
  async function offline() {
    const p = root.querySelector('.off'), up = root.querySelector('.update');
    const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    let ready = false, reg;
    try { reg = await navigator.serviceWorker.getRegistration(); ready = !!reg?.active; } catch { /* 지원 안 함 */ }
    if (gone || !p) return;
    p.textContent = `${ready ? '✅ 인터넷 없이도 쓸 수 있어요.' : '⏳ 아직 저장 중이에요. 인터넷에 연결한 채로 앱을 다시 열어 주세요.'} ${installed ? '✅ 홈 화면에 설치된 앱이에요.' : 'Safari의 공유 버튼 → ‘홈 화면에 추가’로 설치해 주세요.'}`;
    const [have, all] = await voiceReady();
    if (gone) return;
    p.textContent += all && have === all ? ' ✅ 별하 목소리도 모두 저장했어요.' : ` ⏳ 별하 목소리를 내려받고 있어요(${have}/${all}). 인터넷에 연결한 채로 잠시 기다려 주세요.`;
    try { const v = (await caches.keys()).filter(k => k.startsWith('kong-study-')).at(-1); if (v && !gone) p.textContent += ` (버전 ${v.slice(11, 18)})`; } catch { /* 표시만 생략 */ }
    if (!reg) return;
    const offer = () => { if (reg.waiting && !gone) { up.hidden = false; up.onclick = () => { navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); reg.waiting.postMessage('update'); }; } };
    offer();
    reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', offer));
    reg.update().catch(() => {});
  }
  return () => { gone = true; };
}
