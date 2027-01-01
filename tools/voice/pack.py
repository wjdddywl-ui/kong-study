"""만든 소리를 mp3로 줄여 묶음 파일로 잇는다. python pack.py 목록.json 작업폴더 저장소/voice"""
import sys, json, hashlib, subprocess, os, glob
from concurrent.futures import ThreadPoolExecutor
LIST, WORK, OUT = sys.argv[1:4]; MAX = 2_500_000
items = json.load(open(LIST)); name = lambda k: f'{WORK}/{hashlib.sha1(k.encode()).hexdigest()[:16]}'
def enc(it):
    f = name(it[0])
    if not os.path.exists(f + '.mp3') or os.path.getmtime(f + '.mp3') < os.path.getmtime(f + '.wav'): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f + '.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-write_xing', '0', '-id3v2_version', '0', f + '.mp3'], check=True)
    return open(f + '.mp3', 'rb').read()
with ThreadPoolExecutor(4) as ex: data = list(ex.map(enc, items))
os.makedirs(OUT, exist_ok=True)
packs, clips, keep = [], {}, set()
def flush(group, buf):
    n = f'{group}-{hashlib.sha1(buf).hexdigest()[:10]}.bin'; open(f'{OUT}/{n}', 'wb').write(buf); packs.append(n)
for group in ('base', 'hangul', 'math', 'english'):
    buf = b''
    for (k, g), d in zip(items, data):
        if g != group: continue
        if len(buf) + len(d) > MAX: flush(group, buf); buf = b''
        clips[k] = [len(packs), len(buf), len(d)]; buf += d
    flush(group, buf)
json.dump({'packs': packs, 'clips': clips}, open(f'{OUT}/index.json', 'w'), ensure_ascii=False, separators=(',', ':'))
for f in glob.glob(f'{OUT}/*.bin'):
    if os.path.basename(f) not in packs: print('옛 파일(지워도 됨):', f)
print(len(clips), '개', round(sum(map(len, data)) / 1e6, 1), 'MB', packs)
