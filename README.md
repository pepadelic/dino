# Dinostopy 4 · Velká výprava

Česká příběhová vzdělávací hra pro zvídavé děti. Vychází z Dinostopy 3 a zachovává původní kresby devíti dinosaurů a geografické obrysy.

- 14 lokalit, 84 zastavení a 13 typů úkolů s generovanými variantami.
- Výchozí obtížnost Badatel (6+), dále První stopy (4–5) a Velká výzva (7+).
- Řady, počítání s vejci, písmena, rozdíly, dějové řazení, třídění podle vlastností, matice, paměť, stíny, nářadí a příroda.
- Osm nástrojů odemyká návazné výpravy. Za každé tři nové úkoly se líhne dinosauří kamarád.
- Anglické slovíčko je součástí běžných úkolů, s hlasovým přehráním.
- Pokrok se ukládá v localStorage. Záloha a obnova JSON v rodičovském nastavení.
- Bez účtu, reklam, analytických skriptů, knihoven nebo externích obrazových zdrojů.
- Český a anglický hlas používají SpeechSynthesis zařízení; dostupnost se liší podle prohlížeče. Všechny úkoly mají také text a obrázky.

## Spuštění a sestavení

Otevřete `index.html` nebo `Dinostopy-4.html`. Oba jsou samostatné soubory, které obsahují CSS, kresby a herní kód.

```sh
python3 build.py
python3 -m http.server 4173
node tests/game.test.cjs
```

Zdrojové soubory: `art.js` (původní kresby), `content.js` (lokality a generátory), `app.js` (hraní a ukládání), `game.css` (vzhled).

Testy kontrolují 12 600 variant úloh ve třech obtížnostech, průchod všemi 84 úkoly, odemykání nástrojů, počty vylíhnutých dinosaurů, chybné odpovědi, opakované odměny, tréninkové opakování a obnovu úložiště.

## Vzdělávací poznámky

Hra používá původní úlohy inspirované běžnými principy logických a vizuálních úloh. Nejde o diagnostický ani standardizovaný IQ test. Neměří nadání ani nesrovnává děti. Nemá časový limit ani tresty za chyby.

Mapa je příběhová a propojuje různá místa i geologická období. Mořští plazi nejsou dinosauři. Ptáci jsou žijící dinosauři. Růst jedince není evoluce. Líheň je pohádková herní odměna; zkamenělá vejce nemohou ožít.

Podklady: [Natural History Museum – dinosauři](https://www.nhm.ac.uk/discover/what-are-dinosaurs.html), [vznik zkamenělin](https://www.nhm.ac.uk/discover/how-are-fossils-formed.html), [ichtyosauři](https://www.nhm.ac.uk/discover/what-is-an-ichthyosaur.html), [NAGC – Early Childhood](https://nagc.org/resource/resmgr/knowledge-center/position-statements/early_childhood_position_sta.pdf).
