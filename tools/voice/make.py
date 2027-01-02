"""목소리 만들기: 목록.json의 글을 소리로 만들고, 받아쓰기로 발음을 확인해 가장 좋은 것을 남긴다.
사용: python make.py 목록.json 작업폴더 모델폴더 받아쓰기모델폴더 나누기번호 전체나누기
이미 만든 글은 건너뛴다. REDO=12 를 앞에 붙이면 목록의 글을 12번씩 다시 만들어 더 또렷할 때만 바꾼다. 준비물: pip install sherpa-onnx numpy soundfile, ffmpeg"""
import sys, json, hashlib, re, os
import numpy as np, soundfile as sf, sherpa_onnx as so
LIST, WORK, TTS, ASR, PART, PARTS = sys.argv[1], sys.argv[2], sys.argv[3] + '/', sys.argv[4] + '/', int(sys.argv[5]), int(sys.argv[6])
REDO = int(os.environ.get('REDO', 0))
VOICE, SPEED, SLOW, STEPS = 1, 0.82, 0.72, 8      # SLOW: 글자·낱말 하나는 더 천천히

# 자음 이름은 소리 나는 대로 적어 준다 (키읔을 → 키으글)
LET = {'디귿': ('디귿', '디그', 'ㅅ'), '시옷': ('시옫', '시오', 'ㅅ'), '지읒': ('지읃', '지으', 'ㅅ'), '치읓': ('치읃', '치으', 'ㅅ'), '키읔': ('키윽', '키으', 'ㄱ'), '티읕': ('티읃', '티으', 'ㅅ'), '피읖': ('피읍', '피으', 'ㅂ'), '히읗': ('히읃', '히으', 'ㅅ')}
CHO, JUNG = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
JONG = [''] + list('ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ')
def dec(c): n = ord(c) - 0xAC00; return CHO[n // 588], JUNG[n % 588 // 28], JONG[n % 28]
def com(c, v, f=''): return chr(0xAC00 + (CHO.index(c) * 21 + JUNG.index(v)) * 28 + JONG.index(f))
def spoken(t):
    def r(m):
        full, stem, c = LET[m[1]]; nxt = m[2]
        if nxt and dec(nxt)[0] == 'ㅇ' and not m[1] == '': _, v, f = dec(nxt); return stem + com(c, v, f)
        return full + nxt
    t = re.sub('(' + '|'.join(LET) + ')([가-힣]?)', r, t)
    for a, b in {'2단계': '이 단계', '3단계': '삼 단계', '4단계': '사 단계', '5단계': '오 단계', '6단계': '육 단계'}.items(): t = t.replace(a, b)
    return t if re.search(r'[.!?,]$', t) else t + (',' if re.search(r'(더하기|빼기|은|는|을|를|과|와|에서|에|이|가|면)$', t) and len(t) > 2 else '.')

# ---- 발음 비교: 들은 글과 쓴 글을 소리 기준으로 견준다 ----
F = {**{c: 'ㄱ' for c in 'ㄱㄲㅋㄳㄺ'}, **{c: 'ㄷ' for c in 'ㄷㅅㅆㅈㅊㅌㅎ'}, **{c: 'ㅂ' for c in 'ㅂㅍㅄㄿ'}, 'ㄵ': 'ㄴ', 'ㄶ': 'ㄴ', 'ㄼ': 'ㄹ', 'ㄽ': 'ㄹ', 'ㄾ': 'ㄹ', 'ㅀ': 'ㄹ', 'ㄻ': 'ㅁ'}
V = {'ㅐ': 'ㅔ', 'ㅒ': 'ㅔ', 'ㅖ': 'ㅔ', 'ㅙ': 'ㅚ', 'ㅞ': 'ㅚ'}
def sino(n):
    if not 0 < n < 1000: return '영'
    d = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구']; h, t, o = n // 100, n // 10 % 10, n % 10
    return (('' if h == 1 else d[h]) + '백' if h else '') + (('' if t == 1 else d[t]) + '십' if t else '') + d[o]
# 알파벳 이름이 낱말로 들릴 때
NAMES = {'see': 'C', 'sea': 'C', 'zee': 'Z', 'bee': 'B', 'be': 'B', 'tea': 'T', 'tee': 'T', 'you': 'U', 'why': 'Y', 'are': 'R', 'oh': 'O', 'eye': 'I', 'jay': 'J', 'kay': 'K', 'pea': 'P', 'hey': 'A', 'ex': 'X', 'em': 'M', 'an': 'N', 'en': 'N', 'el': 'L', 'ok': 'K', 'double u': 'W', 'dee': 'D', 'gee': 'G', 'queue': 'Q', 'cue': 'Q', 'ye': 'E', 'eh': 'A'}
SPELL = {'C': 'See.', 'Z': 'Zee.', 'G': 'Gee.', 'J': 'Jay.', 'K': 'Kay.', 'Y': 'Why.', 'Q': 'Cue.', 'R': 'Are.', 'U': 'You.', 'T': 'Tee.', 'P': 'Pea.', 'B': 'Bee.', 'O': 'Oh.', 'I': 'Eye.', 'X': 'Ex.', 'M': 'Em.', 'N': 'En.', 'L': 'Ell.', 'F': 'Eff.', 'S': 'Ess.'}
def phon(t):
    t = re.sub(r'\d+', lambda m: sino(int(m[0])), t); t = re.sub('[^가-힣a-zA-Z]', '', t); out = []; carry = ''
    for i, ch in enumerate(t):
        if not '가' <= ch <= '힣': out.append(ch.lower()); continue
        c, v, f = dec(ch); c = carry if c == 'ㅇ' and carry else c; carry = ''
        if f and i + 1 < len(t) and '가' <= t[i + 1] <= '힣' and dec(t[i + 1])[0] == 'ㅇ' and f != 'ㅇ' and len(f) == 1: carry, f = f, ''
        v = V.get(v, v)
        if c in 'ㅈㅉㅊ': v = {'ㅑ': 'ㅏ', 'ㅕ': 'ㅓ', 'ㅛ': 'ㅗ', 'ㅠ': 'ㅜ'}.get(v, v)
        out += [x for x in (c if c != 'ㅇ' else '', v, F.get(f, f)) if x]
    return out
def dist(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1] / max(1, len(a))

cfg = so.OfflineTtsSupertonicModelConfig(**{k: TTS + k + '.int8.onnx' for k in ('duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder')}, tts_json=TTS + 'tts.json', unicode_indexer=TTS + 'unicode_indexer.bin', voice_style=TTS + 'voice.bin')
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=cfg, num_threads=1)))
ears = {l: so.OfflineRecognizer.from_sense_voice(model=ASR + 'model.int8.onnx', tokens=ASR + 'tokens.txt', num_threads=1, language=l) for l in ('ko', 'en')}
def hear(x, sr, l):
    s = ears[l].create_stream(); pad = np.zeros(8000, np.float32); y = np.interp(np.arange(0, len(x), sr / 16000), np.arange(len(x)), x).astype(np.float32)
    s.accept_waveform(16000, np.concatenate([pad, y, pad])); ears[l].decode_stream(s); return s.result.text
def trim(x, sr):
    if len(x) < sr // 10 or np.abs(x).max() < .01: return None      # 소리 없이 나온 결과
    n = sr // 100; e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same')); on = np.where(e > max(e.max() * .025, 1e-4))[0]
    x = x[max(0, on[0] - sr * 35 // 1000): on[-1] + sr * 70 // 1000].copy(); k = sr // 100
    x[:k] *= np.linspace(0, 1, k); x[-k * 2:] *= np.linspace(1, 0, k * 2)
    e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same')); loud = np.sqrt((x[e > e.max() * .2] ** 2).mean())
    return x * min(.13 / loud, .95 / np.abs(x).max())
def tighten(x, sr):
    """소리 사이의 긴 쉼을 0.04초로 줄인다"""
    n = sr // 100; e = np.array([np.sqrt((x[i:i + n] ** 2).mean()) for i in range(0, len(x), n)]); q = e < e.max() * .03; out = []; run = 0
    for i, s in enumerate(q):
        run = run + 1 if s else 0
        if run <= 4: out.append(x[i * n:(i + 1) * n])
    return np.concatenate(out)
def make_name(text):
    """'키읔'처럼 짧은 이름은 '키, 윽'으로 천천히 읽힌 다음 이어 붙인다"""
    full = LET[text][0]; want, best = phon(full), None
    for i in range(24):
        g = so.GenerationConfig(); g.sid, g.speed, g.num_steps, g.extra = VOICE, (.65, .75, .85)[i % 3], 12, {'lang': 'ko'}
        a = tts.generate(f'{full[0]}, {full[1]}' + ('.', '!')[i // 3 % 2], g); sr = a.sample_rate; x = trim(np.array(a.samples, np.float32), sr)
        if x is None: continue
        x = tighten(x, sr); h = hear(x, sr, 'ko'); d = dist(want, phon(h))
        if best is None or d < best[0]: best = (d, h, x, sr)
        if d == 0: break
    return best
def make(key):
    lang, text = key.split('|', 1)
    own = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixed', text + '.wav')
    if os.path.exists(own): x, sr = sf.read(own, dtype='float32'); return 0, '손으로 고름', x, sr      # 따로 다듬어 둔 소리
    if text in LET: return make_name(text)
    say = spoken(text) if lang == 'ko' else (text if re.search(r'[.!?]$', text) else text + '.')
    want = phon(say); best = None; tries = [say, say, say.rstrip('.') + '!', say.rstrip('.,'), say]
    if text in SPELL and lang == 'en': tries += [SPELL[text]] * 3
    if text in LET: tries += [text + '.', say, say]
    if REDO: b = say.rstrip('.,!'); tries = ([b + '.', b + '!', b, text + '.', b + ',', b + '~'] * 9)[:REDO]
    for i, t in enumerate(tries if REDO or len(text) < 12 else tries[:3]):
        g = so.GenerationConfig(); g.sid, g.speed, g.num_steps, g.extra = VOICE, (SLOW if len(text) < 5 else SPEED) * (1, 1.12, .9)[i // 6 % 3 if REDO else 0], STEPS + i % 4, {'lang': lang}
        a = tts.generate(t, g); x = trim(np.array(a.samples, np.float32), a.sample_rate)
        if x is None: continue
        h = hear(x, a.sample_rate, lang); h = NAMES.get(h.strip().lower(), h) if len(text) == 1 else h; d = dist(want, phon(h))
        if best is None or d < best[0]: best = (d, h, x, a.sample_rate)
        if d <= (.1 if len(text) > 4 else 0): break
    return best
os.makedirs(WORK, exist_ok=True)
for n, (key, _) in enumerate(json.load(open(LIST))):
    f = f'{WORK}/{hashlib.sha1(key.encode()).hexdigest()[:16]}'
    if n % PARTS != PART or (os.path.exists(f + '.json') and not REDO): continue
    got = make(key)
    if got is None: print('실패', key, flush=True); continue
    d, h, x, sr = got
    if REDO and os.path.exists(f + '.json') and json.load(open(f + '.json'))[1] <= d: continue
    sf.write(f + '.wav', x, sr); json.dump([key, round(d, 3), h, round(len(x) / sr, 2)], open(f + '.json', 'w'), ensure_ascii=False)
