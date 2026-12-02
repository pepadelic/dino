"""Generate fixed narration assets; no speech service is contacted during gameplay."""
from pathlib import Path
import argparse,asyncio,json,subprocess,hashlib,tempfile
import edge_tts
ROOT=Path(__file__).resolve().parents[1]
async def main():
 parser=argparse.ArgumentParser();parser.add_argument('--limit',type=int);parser.add_argument('--force',action='store_true');args=parser.parse_args()
 entries=json.loads((ROOT/'assets/audio/manifest.json').read_text());pending=entries[:args.limit] if args.limit else entries
 for entry in entries:
  if not entry['voice'].startswith(entry['lang']+'-'):
   raise ValueError('Voice language mismatch: '+entry['key'])
 semaphore=asyncio.Semaphore(2);completed=0
 async def generate(entry):
  nonlocal completed
  path=ROOT/entry['file']
  async with semaphore:
   if not path.exists() or path.stat().st_size<1000 or args.force:
    temp=Path(tempfile.gettempdir())/('dinostopy-'+path.stem+'.mp3')
    for attempt in range(5):
     try:
      await edge_tts.Communicate(entry['text'],entry['voice'],rate=entry['rate'],pitch=entry.get('pitch','+0Hz'),connect_timeout=20,receive_timeout=45).save(str(temp))
      subprocess.run(['ffmpeg','-v','error','-y','-i',str(temp),'-af','loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-codec:a','libmp3lame','-b:a','64k',str(path)],check=True)
      temp.unlink(missing_ok=True);break
     except Exception as error:
      if attempt==4:raise
      print('Retry',path.name,type(error).__name__,flush=True);await asyncio.sleep(min(12,3*(attempt+1)))
   duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(path)],text=True))
   if duration<.35:raise RuntimeError('Audio too short: '+entry['file'])
   entry.update(duration=round(duration,3),bytes=path.stat().st_size,sha256=hashlib.sha256(path.read_bytes()).hexdigest())
   completed+=1
   if completed%10==0 or len(pending)<=3:print('Generated',completed,'/',len(pending),path.name,round(duration,1),'seconds',flush=True)
 await asyncio.gather(*(generate(e) for e in pending))
 (ROOT/'assets/audio/manifest.json').write_text(json.dumps(entries,ensure_ascii=False,indent=2))
 print('Total audio bytes:',sum(e.get('bytes',0) for e in entries),flush=True)
if __name__=='__main__':asyncio.run(main())
