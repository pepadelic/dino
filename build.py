from pathlib import Path
import json,base64,re
from urllib.parse import quote
p=Path(__file__).parent
css=(p/'game.css').read_text()+'\n'+(p/'kids.css').read_text()
manifest=json.loads((p/'assets/audio/manifest.json').read_text())
for entry in manifest:
 if not entry['voice'].startswith(entry['lang']+'-'):
  raise ValueError('Voice language mismatch: '+entry['key'])
shared='\n'.join((p/f).read_text() for f in ['art.js','content.js','illustrations.js','cartoon.js','narrations.js'])
player='\n'.join((p/f).read_text() for f in ['audio.js','adventure.js','discovery.js','app.js'])
js=shared+'\nconst AUDIO_SOURCES='+json.dumps({e['key']:e['file'] for e in manifest},ensure_ascii=False)+';\n'+player
html='''<!doctype html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="application-version" content="5.2"><meta name="theme-color" content="#285346"><meta name="description" content="Příběhová výprava mladého paleontologa. 14 lokalit, logické hádanky, dinosauří líheň a objevy pro zvídavé děti."><title>Dinostopy · Velká výprava</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='85'%3E🦕%3C/text%3E%3C/svg%3E"><style>'''+css+'''</style></head><body><header><div class="header"><button class="brand" data-action="map" aria-label="Dinostopy, mapa výpravy"><span class="brandmark" aria-hidden="true">✦</span><span>Dinostopy<small>Velká výprava</small></span></button><nav aria-label="Nastavení hry"><button id="sound" class="btn small" data-action="sound" aria-label="Vypnout zvuk">🔊</button><button class="btn small" data-action="settings" aria-label="Nastavení pro rodiče">⚙️ <span class="label">Pro rodiče</span></button></nav></div></header><main id="app"></main><nav id="navigation" class="bottom-nav" aria-label="Hlavní nabídka"></nav><noscript>Pro hraní Dinostop je potřeba povolit JavaScript.</noscript><script>'''+js+'''</script></body></html>'''
logo=(p/'assets/trex-footprint.svg').read_text().strip()
html=html.replace('<span class="brandmark" aria-hidden="true">✦</span>','<span class="brandmark" aria-hidden="true">'+logo+'</span>')
html=re.sub(r'<link rel="icon" href="[^"]+">','<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,'+quote(logo,safe='')+'">',html)
(p/'index.html').write_text(html)
if all((p/e['file']).exists() for e in manifest):
 embedded={e['key']:'data:audio/mpeg;base64,'+base64.b64encode((p/e['file']).read_bytes()).decode() for e in manifest}
 offline_js=shared+'\nconst AUDIO_SOURCES='+json.dumps(embedded,ensure_ascii=False)+';\n'+player
 (p/'Dinostopy-4.html').write_text(html.replace(js,offline_js))
 print('Offline HTML includes',len(embedded),'recordings')
else:print('Offline build pending complete audio set')
print('Built web HTML:',len(html.encode()),'bytes')
