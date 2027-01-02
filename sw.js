// 오프라인: 설치할 때 앱 파일을 모두 저장하고, 그 뒤에는 저장된 파일로만 연다.
// 목소리 묶음(voice/*.bin)은 커서 js/voice.js가 따로 저장한다('kong-voice'). 앱이 바뀌어도 다시 받지 않는다.
// 배포할 때 GitHub Actions가 'dev'를 커밋 번호로 바꿔서 새 버전을 알아차리게 한다.
const VERSION = 'dev';
const PREFIX = 'kong-study-', CACHE = PREFIX + VERSION;
const FILES = [
  'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/main.js', 'js/util.js', 'js/store.js', 'js/speech.js', 'js/voice.js', 'voice/index.json', 'js/trace.js', 'js/character.js', 'js/visuals.js',
  'js/screens/home.js', 'js/screens/map.js', 'js/screens/play.js', 'js/screens/result.js', 'js/screens/room.js', 'js/screens/parent.js',
  'js/subjects/index.js', 'js/subjects/hangul.js', 'js/subjects/english.js', 'js/subjects/math.js', 'js/subjects/lessons.js', 'js/subjects/acts.js',
  'js/screens/learn.js', 'js/screens/stage.js', 'js/screens/board.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
// 새 버전은 받자마자 준비된다. 화면을 새로 여는 일은 js/main.js가 시작 화면에서만 한다(놀이 중에는 바뀌지 않음).
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true });
    return hit || fetch(e.request);
  })());
});
