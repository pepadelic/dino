"""Validate delivered audio files, manifest hashes and actual MP3 decoding."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import hashlib,json,subprocess,re
root=Path(__file__).resolve().parents[1]
clips=json.loads((root/'assets/audio/manifest.json').read_text())
def check(clip):
 assert clip['voice'].startswith(clip['lang']+'-'),('Voice language mismatch',clip['key'],clip['voice'])
 p=root/clip['file'];data=p.read_bytes()
 assert len(data)==clip['bytes'] and hashlib.sha256(data).hexdigest()==clip['sha256'],p
 assert clip['duration']>.35
 result=subprocess.run(['ffmpeg','-hide_banner','-i',str(p),'-af','volumedetect','-f','null','-'],capture_output=True,text=True,check=True)
 peak=float(re.search(r'max_volume: ([\-\d.]+) dB',result.stderr)[1])
 assert -40<peak<0,(p,peak)
 return peak
with ThreadPoolExecutor(max_workers=4) as pool:peaks=list(pool.map(check,clips))
assert len(clips)==len({c['key'] for c in clips})==len({c['file'] for c in clips})
web=(root/'index.html').read_text();offline=(root/'Dinostopy-4.html').read_text()
assert offline.count('data:audio/mpeg;base64,')==len(clips)
assert 'speechSynthesis' not in web
print(f'PASS: {len(clips)} MP3 files decoded; hashes and non-silent peaks verified ({min(peaks):.1f} to {max(peaks):.1f} dB); complete offline audio bundle.')
