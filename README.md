# Dinostopy 4 · Velká výprava

Česká příběhová vzdělávací hra pro zvídavé děti. Vychází z Dinostopy 3 a zachovává původní kresby devíti dinosaurů a geografické obrysy.

- 14 lokalit, 168 zastavení a 18 typů úkolů s generovanými variantami.
- Výchozí obtížnost Badatel (6+), dále První stopy (4–5) a Velká výzva (7+).
- Řady, počítání s vejci, písmena, rozdíly, dějové řazení, třídění podle vlastností, matice, paměť, stíny, nářadí a příroda.
- Osm nástrojů odemyká návazné výpravy. Za každé tři nové úkoly se líhne dinosauří kamarád.
- Anglické slovíčko je součástí běžných úkolů, s hlasovým přehráním. Každá lokalita navíc obsahuje dva aktivní poslechové úkoly: slovo → obrázek, barva + předmět, ve vyšší obtížnosti také počet. Obrázková nápověda vysvětluje význam. Český pokyn a anglické zadání přehrává každý svůj jazykový hlas.
- Pokrok se ukládá v localStorage. Záloha a obnova JSON v rodičovském nastavení.
- Bez účtu, reklam, analytických skriptů, knihoven nebo externích obrazových zdrojů.
- 296 pevných hlasových nahrávek: česká Kora (234) a anglická slovíčka a spojení (62). Krátké konverzační pokyny, sjednocená hlasitost, opakování a zastavení. Během hry se nepoužívá hlasový generátor zařízení.
- Vlastní velké vektorové ilustrace nástrojů, předmětů, navigace a dějových obrázků; vzhled nezávisí na emoji fontu telefonu.

## Spuštění a sestavení

Webová verze `index.html` používá nahrávky ze složky `assets/audio`. Pro hraní bez internetu otevřete samostatný `Dinostopy-4.html`, který obsahuje i všechny zvuky.

```sh
python3 build.py
python3 -m http.server 4173
node tests/game.test.cjs
python3 tests/voice_locale.py
python3 tests/audio_assets.py
```

Zdrojové soubory: `art.js` (původní kresby), `illustrations.js` (nové ilustrace), `content.js` (lokality a generátory), `narrations.js` (mluvené scénáře), `audio.js` (přehrávání), `app.js` (hraní a ukládání), `adventure.js` (plánování cest, nové úlohy a nástrojové odměny), `game.css` a `kids.css` (vzhled).

Nahrávky byly vytvořeny hlasy Microsoft `cs-CZ-VlastaNeural` pro češtinu (tempo −3 %, přirozená výška +0 Hz) a `en-GB-SoniaNeural` (−12 %) přes edge-tts 7.4.2. Manifest uchovává přesný text, hlas a kontrolní součet. Pro nové texty spusťte `node scripts/collect_audio.cjs`, poté `python scripts/generate_audio.py` v prostředí s edge-tts a ffmpeg. Generátor vynechá existující nahrávky. České názvy souborů zahrnují identitu hlasu, tempo a výšku, takže změna hlasu vytvoří nové adresy a obejde starou mezipaměť. Generátor i sestavení odmítnou hlas s jiným jazykovým kódem než text. Hlasitost se vyrovnává k −18 LUFS; zvuk je MP3, mono, 24 kHz, 64 kb/s.

Testy kontrolují 25 200 variant úloh ve třech obtížnostech, průchod všemi 168 úkoly, odemykání nástrojů, počty vylíhnutých dinosaurů, chybné odpovědi, opakované odměny, tréninkové opakování a obnovu úložiště. Navíc ověřují odkazy na nahrávky a průběh přehrávání včetně zastavení, přerušení, změny stránky, ztlumení a odmítnutého automatického přehrání.

## Vzdělávací poznámky

Hra používá původní úlohy inspirované běžnými principy logických a vizuálních úloh. Nejde o diagnostický ani standardizovaný IQ test. Neměří nadání ani nesrovnává děti. Nemá časový limit ani tresty za chyby.

Mapa je příběhová a propojuje různá místa i geologická období. Mořští plazi nejsou dinosauři. Ptáci jsou žijící dinosauři. Růst jedince není evoluce. Líheň je pohádková herní odměna; zkamenělá vejce nemohou ožít.

Podklady: [Natural History Museum – dinosauři](https://www.nhm.ac.uk/discover/what-are-dinosaurs.html), [vznik zkamenělin](https://www.nhm.ac.uk/discover/how-are-fossils-formed.html), [ichtyosauři](https://www.nhm.ac.uk/discover/what-is-an-ichthyosaur.html), [NAGC – Early Childhood](https://nagc.org/resource/resmgr/knowledge-center/position-statements/early_childhood_position_sta.pdf).

## Dětské rozhraní · prosinec 2026

Úvod má jednu hlavní akci Hrát. Obtížnost a technické informace patří do rodičovského nastavení. Úlohy mají krátký pokyn, velké obrázky a Koru pro poslech. Příběhy, nápovědy a fakta se zobrazují na vyžádání. Přírodovědné možnosti lze nechat přečíst a právě čtený obrázek se zvýrazní. Odměna používá obrázek a tři kroky k vejci. Barevnější prostředí zachovává textové a tvarové vodítko; animace respektují omezení pohybu v zařízení.

Při úpravě jsme vycházeli z vizuálního a hlasového vedení [Khan Academy Kids](https://blog.khanacademy.org/supporting-english-language-acquisition-with-khan-academy-kids/), doporučení pro jasné instrukce od [NN/g](https://www.nngroup.com/articles/kids-cognition/) a jednoduchého hravého pojetí [Sago Mini](https://sagomini.com/apps/). Jde o návrhovou inspiraci; hra zatím neprošla uživatelským testováním s dětmi.

Čtyři obrázkové příběhy mají 16 samostatných scén (líhnutí, zkamenění, výprava, růst stromu). Zachovávají shodný pohled a mění celý děj a prostředí. Logo v hlavičce i favicon tvoří tříprstá stopa T-rexe. Testy navíc kontrolují 2 100 variant anglického poslechu a přepnutí mezi českou a anglickou nahrávkou.

Po vylíhnutí následuje odměna: vybarvení těla a puntíků mláděte. Barvy i rozpracovaná odměna se ukládají a jsou součástí zálohy. Dokončení vybarvování nebo lokality vrací dítě na mapu, kde si samo vybírá další cestu. Mládě lze znovu vybarvit v líhni. Starší uložený pokrok zůstává zachovaný. Testy ověřují všech 56 odměn, obnovení po zavření a importu a volbu trasy z mapy.

Plesiosaurus se v úloze vynořuje pro vzduch; možnosti ukazují stejné zvíře v odlišných prostředích. Teplo z peří ilustruje opeřený dinosaurus ve sněhu. Podklady: [MNHN – plesiosauři a pliosauři](https://www.mnhn.fr/fr/plesiosaures-et-pliosaures), [Natural History Museum – peří velociraptora](https://www.nhm.ac.uk/discover/velociraptor-facts.html).

## Rozšíření výprav · 168 úkolů

Každá lokalita má dvanáct zastavení. Původních šest zůstává ve stejném pořadí; za šestý úkol se stále získává nástroj. Starší uložené hry tak neztrácejí předměty, mláďata ani otevřené cesty a mohou pokračovat novými zastaveními. Dokončení celé lokality nyní vyžaduje dvanáct úkolů. Muzeum se odemyká po základním prozkoumání všech předchozích lokalit.

- **Labyrinty T-rexe:** předem naplánovaná řada šipek, jedna šipka na políčko. Mřížky 3×3, 4×4 a 5×5 podle obtížnosti; řešení mají 4–6, 6–10 a 10–16 kroků a nejméně dvě změny směru. Po spuštění hra ukazuje jednotlivé kroky. Zeď zastaví pohyb a zvýrazní chybnou šipku; nedokončená trasa nezíská odměnu. Šipky lze jednotlivě odstranit, vrátit nebo smazat. Odchod z úlohy ruší animaci i její případnou odměnu.
- **Zrcadlení:** dítě samo doplní lístky na druhé straně osy. Kontrola vyžaduje celý správně zrcadlený vzor.
- **Příprava hnízda:** dítě přidává a odebírá vejce podle obrázkového zadání; vyšší obtížnost přidává početní operace.
- **Světadíly:** šest světadílů v českém školním členění (Amerika společně, Austrálie a Oceánie společně). Menší děti přiřazují tvar ke zvýrazněné části světa; další úrovně vybírají mapu podle názvu. Úkoly u skutečných nalezišť míří na jejich světadíl. Nápověda ukáže tvar i název, po vyřešení se správný název přečte.
- **Nástroje:** samostatná odměnová obrazovka ukazuje předmět, jeho použití a místa, kde pomůže. Poté následuje líhnutí a vybarvení, pokud je dítě získalo zároveň. Rozpracovaná nástrojová odměna se ukládá. Batoh obsahuje pouze získané předměty, včetně obrázkového vysvětlení a cest, kde je použít.

Testy navíc ověřují 360 labyrintů, průchodnost a symetrii zdí, plánování bez pohybu, neúplnou i příliš dlouhou cestu, přerušení animace, chybný zrcadlový vzor, hranice počtů vajec, geografické přiřazení nalezišť a kompatibilitu starého pokroku.
