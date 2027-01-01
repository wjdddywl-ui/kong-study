// 손가락 따라 쓰기 (캔버스 + 터치). 좌표는 100×100 칸 기준, 획은 쓰는 순서와 방향대로.
const circle = (cx, cy, r) => Array.from({ length: 33 }, (_, i) => {
  const a = -Math.PI / 2 - i / 32 * Math.PI * 2;     // 위에서 시작해 시계 반대 방향
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
export const STROKES = {
  'ㄱ': [[[22, 22], [78, 22], [78, 82]]],
  'ㄴ': [[[24, 18], [24, 78], [80, 78]]],
  'ㄷ': [[[24, 22], [78, 22]], [[24, 22], [24, 78], [80, 78]]],
  'ㄹ': [[[22, 18], [78, 18], [78, 49]], [[22, 49], [78, 49]], [[22, 49], [22, 82], [80, 82]]],
  'ㅁ': [[[24, 22], [24, 78]], [[24, 22], [76, 22], [76, 78]], [[24, 78], [76, 78]]],
  'ㅂ': [[[26, 18], [26, 80]], [[74, 18], [74, 80]], [[26, 48], [74, 48]], [[26, 80], [74, 80]]],
  'ㅅ': [[[50, 18], [44, 46], [18, 82]], [[46, 42], [82, 82]]],
  'ㅇ': [circle(50, 50, 31)],
  'ㅈ': [[[22, 22], [78, 22], [52, 52], [20, 82]], [[54, 50], [82, 82]]],
  'ㅊ': [[[40, 10], [60, 10]], [[22, 30], [78, 30], [52, 56], [20, 86]], [[54, 54], [82, 86]]],
  'ㅋ': [[[22, 20], [78, 20], [78, 84]], [[22, 50], [78, 50]]],
  'ㅌ': [[[24, 18], [78, 18]], [[24, 49], [76, 49]], [[24, 18], [24, 81], [80, 81]]],
  'ㅍ': [[[18, 20], [82, 20]], [[36, 20], [36, 78]], [[64, 20], [64, 78]], [[16, 78], [84, 78]]],
  'ㅎ': [[[40, 9], [60, 9]], [[20, 28], [80, 28]], [...circle(50, 65, 22)]],
  'ㅏ': [[[42, 12], [42, 88]], [[42, 50], [72, 50]]],
  'ㅑ': [[[42, 12], [42, 88]], [[42, 37], [72, 37]], [[42, 63], [72, 63]]],
  'ㅓ': [[[28, 50], [58, 50]], [[58, 12], [58, 88]]],
  'ㅕ': [[[28, 37], [58, 37]], [[28, 63], [58, 63]], [[58, 12], [58, 88]]],
  'ㅗ': [[[50, 28], [50, 62]], [[12, 62], [88, 62]]],
  'ㅛ': [[[36, 28], [36, 62]], [[64, 28], [64, 62]], [[12, 62], [88, 62]]],
  'ㅜ': [[[12, 38], [88, 38]], [[50, 38], [50, 76]]],
  'ㅠ': [[[12, 38], [88, 38]], [[36, 38], [36, 76]], [[64, 38], [64, 76]]],
  'ㅡ': [[[12, 50], [88, 50]]],
  'ㅣ': [[[50, 12], [50, 88]]],
};
/** 획을 2칸 간격의 점들로 나눈다 */
export function resample(pts, gap = 2) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / gap));
    for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  return out;
}
const NEAR = 14, AHEAD = 6, WIDE = 15;

/** 캔버스에 글자를 띄우고, 다 쓰면 onDone을 부른다. 돌려주는 함수는 정리용 */
export function startTrace(canvas, letter, { onStroke, onDone }) {
  const strokes = STROKES[letter].map(s => resample(s)), ctx = canvas.getContext('2d');
  let cur = 0, at = 0, pid = null, last = null, size = 0, raf, over = false;

  const fit = () => {
    const w = canvas.clientWidth, r = Math.min(devicePixelRatio || 1, 2);
    if (w && (size !== w || canvas.width !== Math.round(w * r))) {
      size = w; canvas.width = canvas.height = Math.round(w * r);
    }
  };
  const line = (pts, color, width, dash = []) => {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); ctx.setLineDash([]);
  };
  const dot = (p, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); };
  function paint(now) {
    fit();
    const k = canvas.width / 100;
    ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, 100, 100);
    ctx.lineCap = ctx.lineJoin = 'round';
    strokes.forEach(s => line(s, '#F1E4EA', WIDE));
    strokes.slice(0, cur).forEach(s => line(s, '#FF8FA8', WIDE));
    if (!over) {
      const s = strokes[cur];
      line(s, '#FFD9E1', WIDE);
      if (at > 0) line(s.slice(0, at + 1), '#FF8FA8', WIDE);
      line(s, '#fff', 1, [2, 3]);
      const e = s.at(-1), f = s[Math.max(0, s.length - 4)], a = Math.atan2(e[1] - f[1], e[0] - f[0]);   // 화살표
      ctx.fillStyle = '#E0607F'; ctx.beginPath();
      for (const t of [0, 2.5, -2.5]) ctx.lineTo(e[0] + 5 * Math.cos(a + t), e[1] + 5 * Math.sin(a + t));
      ctx.fill();
      const p = s[at];
      dot(p, 7 + Math.sin(now / 250), '#FFC93C');
      ctx.fillStyle = '#5B4636'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(cur + 1), p[0], p[1] + .5);
    }
    raf = requestAnimationFrame(paint);
  }
  const pos = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function feed(p) {
    const s = strokes[cur];
    for (let i = Math.min(s.length - 1, at + AHEAD); i > at; i--) if (dist(s[i], p) < NEAR) { at = i; break; }
    if (at >= s.length - 2) {
      cur++; at = 0; pid = null;       // 획마다 손을 떼고 다시 시작
      if (cur === strokes.length) { over = true; onDone(); } else onStroke?.(cur);
    }
  }
  const down = e => {
    e.preventDefault();
    if (over || pid !== null) return;
    const p = pos(e);
    if (dist(p, strokes[cur][at]) > NEAR + 6) return;
    pid = e.pointerId; last = p;
    try { canvas.setPointerCapture(pid); } catch { /* 이미 뗀 손가락 */ }
  };
  const move = e => {
    if (e.pointerId !== pid) return;
    const p = pos(e), n = Math.ceil(dist(p, last) / 3), from = last;
    last = p;
    for (let i = 1; i <= n && pid !== null; i++) feed([from[0] + (p[0] - from[0]) * i / n, from[1] + (p[1] - from[1]) * i / n]);
  };
  const up = e => { if (e.pointerId === pid) pid = null; };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  raf = requestAnimationFrame(paint);
  return () => cancelAnimationFrame(raf);
}
