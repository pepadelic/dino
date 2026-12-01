from pathlib import Path
p=Path(__file__).parent
css=(p/'game.css').read_text()
js='\n'.join((p/f).read_text() for f in ['art.js','content.js','app.js'])
html='''<!doctype html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#285346"><meta name="description" content="Příběhová výprava mladého paleontologa. 14 lokalit, logické hádanky, dinosauří líheň a objevy pro zvídavé děti."><title>Dinostopy · Velká výprava</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='85'%3E🦕%3C/text%3E%3C/svg%3E"><style>'''+css+'''</style></head><body><header><div class="header"><button class="brand" data-action="map" aria-label="Dinostopy, mapa výpravy"><span class="brandmark" aria-hidden="true">✦</span><span>Dinostopy<small>Velká výprava</small></span></button><nav aria-label="Nastavení hry"><button id="sound" class="btn small" data-action="sound" aria-label="Vypnout zvuk">🔊</button><button class="btn small" data-action="settings" aria-label="Nastavení pro rodiče">⚙️ <span class="label">Pro rodiče</span></button></nav></div></header><main id="app"></main><nav id="navigation" class="bottom-nav" aria-label="Hlavní nabídka"></nav><noscript>Pro hraní Dinostop je potřeba povolit JavaScript.</noscript><script>'''+js+'''</script></body></html>'''
(p/'index.html').write_text(html)
(p/'Dinostopy-4.html').write_text(html)
print('Built standalone HTML:',len(html.encode()),'bytes')
