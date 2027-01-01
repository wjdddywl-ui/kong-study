// 시작점: 화면 전환과 iPad 터치 설정
import { unlock, hush, sfx } from './speech.js';
import { home, splash } from './screens/home.js';
import { map } from './screens/map.js';
import { play } from './screens/play.js';
import { result } from './screens/result.js';
import { room } from './screens/room.js';
import { parent } from './screens/parent.js';

const screens = { splash, home, map, play, result, room, parent };
const app = document.getElementById('app');
let cleanup;
export function go(name, params = {}) {
  cleanup?.(); hush();
  const root = document.createElement('main');
  root.className = `screen ${name}`;
  app.replaceChildren(root);
  cleanup = screens[name](root, params, go);
}
// 누를 때마다 소리를 다시 열어 준다 (앱을 나갔다 오면 iPad가 소리를 닫기 때문)
document.addEventListener('pointerup', unlock, true);
document.addEventListener('click', e => { if (e.target.closest('button:not(.choice):not(.tile)')) sfx.tap(); }, true);
for (const t of ['contextmenu', 'gesturestart', 'dragstart']) document.addEventListener(t, e => e.preventDefault());

go('splash');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
