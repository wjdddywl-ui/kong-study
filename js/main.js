// 시작점: 화면 전환과 iPad 터치 설정
import { unlock, hush, sfx } from './speech.js';
import { wait } from './util.js';
import { prepare } from './voice.js';
import { home, splash } from './screens/home.js';
import { map } from './screens/map.js';
import { play } from './screens/play.js';
import { stage } from './screens/stage.js';
import { learn } from './screens/learn.js';
import { board } from './screens/board.js';
import { result } from './screens/result.js';
import { room } from './screens/room.js';
import { parent } from './screens/parent.js';

const screens = { splash, home, map, stage, learn, letters: board, play, result, room, parent };
const app = document.getElementById('app');
let cleanup, moving = false;
/** 부드럽게 사라진 다음 새 화면이 떠오른다 */
export async function go(name, params = {}) {
  if (moving) return;
  moving = true;
  cleanup?.(); cleanup = null; hush();
  const old = app.firstElementChild;
  if (old) { old.classList.add('leaving'); await wait(260); }
  const root = document.createElement('main');
  root.className = `screen ${name}`;
  app.replaceChildren(root);
  moving = false;
  cleanup = screens[name](root, params, go);
}
// 누를 때마다 소리를 다시 열어 준다 (앱을 나갔다 오면 iPad가 소리를 닫기 때문)
document.addEventListener('pointerup', unlock, true);
document.addEventListener('click', e => { if (e.target.closest('button:not(.choice):not(.tile)')) sfx.tap(); }, true);
for (const t of ['contextmenu', 'gesturestart', 'dragstart']) document.addEventListener(t, e => e.preventDefault());

go('splash');
prepare();
addEventListener('online', prepare);
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker, had = !!sw.controller;
  // 새 버전이 준비되면, 아직 시작 버튼을 누르기 전일 때만 새로 연다
  sw.addEventListener('controllerchange', () => { if (had && app.querySelector('.start:not(.pressed)')) location.reload(); });
  sw.register('./sw.js').then(reg => {
    // 앱을 닫지 않고 다시 꺼냈을 때도 새 버전을 확인한다
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
}
navigator.storage?.persist?.().catch(() => {});
