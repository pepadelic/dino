# Dinostopy 5 · Velká výprava

Česká příběhová vzdělávací hra pro zvídavé děti. Vychází z Dinostopy 3 a navazuje na devět původních dinosauřích siluet a geografické obrysy; nová edice má výraznější kreslené postavičky.

- 14 lokalit, 252 zastavení a 24 typů úkolů s generovanými variantami.
- Výchozí obtížnost Badatel (6+), dále První stopy (4–5) a Velká výzva (7+).
- Řady, počítání s vejci, písmena, rozdíly, dějové řazení, třídění podle vlastností, matice, paměť, stíny, nářadí a příroda.
- Osm nástrojů je odměnou za dokončení celého místa a pomáhá na návazných výpravách. Další lokalita se odemkne po splnění všech 18 úkolů předchozí lokality. Za každé tři nové úkoly se líhne dinosauří kamarád.
- Anglické slovíčko je součástí běžných úkolů, s hlasovým přehráním. Každá lokalita navíc obsahuje dva aktivní poslechové úkoly: slovo → obrázek, barva + předmět, ve vyšší obtížnosti také počet. Obrázková nápověda vysvětluje význam. Český pokyn a anglické zadání přehrává každý svůj jazykový hlas.
- Pokrok se ukládá v localStorage. Záloha a obnova JSON v rodičovském nastavení.
- Bez účtu, reklam, analytických skriptů, knihoven nebo externích obrazových zdrojů.
- 387 pevných hlasových nahrávek: česká Kora (319) a anglická slovíčka a spojení (67). Krátké konverzační pokyny, sjednocená hlasitost, opakování a zastavení. Během hry se nepoužívá hlasový generátor zařízení.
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

Zdrojové soubory: `art.js` (původní kresby), `illustrations.js` (předměty a scény), `cartoon.js` (kreslené postavičky, skládačky a spolupráce), `content.js` (lokality a generátory), `narrations.js` (mluvené scénáře), `audio.js` (přehrávání), `app.js` (hraní a ukládání), `adventure.js` (plánování cest a nástrojové odměny), `discovery.js` (šest nových rozvojových typů úkolů), `game.css` a `kids.css` (vzhled).

Nahrávky byly vytvořeny hlasy Microsoft `cs-CZ-VlastaNeural` pro češtinu (tempo 0 %, lehce zvýšená výška +4 Hz) a `en-GB-SoniaNeural` (−12 %) přes edge-tts 7.4.2. Manifest uchovává přesný text, hlas a kontrolní součet. Pro nové texty spusťte `node scripts/collect_audio.cjs`, poté `python scripts/generate_audio.py` v prostředí s edge-tts a ffmpeg. Generátor vynechá existující nahrávky. České názvy souborů zahrnují identitu hlasu, tempo a výšku, takže změna hlasu vytvoří nové adresy a obejde starou mezipaměť. Generátor i sestavení odmítnou hlas s jiným jazykovým kódem než text. Hlasitost se vyrovnává k −18 LUFS; zvuk je MP3, mono, 24 kHz, 64 kb/s.

Testy kontrolují 37 800 variant úloh ve třech obtížnostech, průchod všemi 252 úkoly, odemykání nástrojů, počty vylíhnutých dinosaurů, chybné odpovědi, opakované odměny, tréninkové opakování a obnovu úložiště. Navíc ověřují odkazy na nahrávky a průběh přehrávání včetně zastavení, přerušení, změny stránky, ztlumení a odmítnutého automatického přehrání.

## Vzdělávací poznámky

Hra používá původní úlohy inspirované běžnými principy logických a vizuálních úloh. Nejde o diagnostický ani standardizovaný IQ test. Neměří nadání ani nesrovnává děti. Nemá časový limit ani tresty za chyby.

Mapa je příběhová a propojuje různá místa i geologická období. Mořští plazi nejsou dinosauři. Ptáci jsou žijící dinosauři. Růst jedince není evoluce. Líheň je pohádková herní odměna; zkamenělá vejce nemohou ožít.

Podklady: [Natural History Museum – dinosauři](https://www.nhm.ac.uk/discover/what-are-dinosaurs.html), [vznik zkamenělin](https://www.nhm.ac.uk/discover/how-are-fossils-formed.html), [ichtyosauři](https://www.nhm.ac.uk/discover/what-is-an-ichthyosaur.html), [NAGC – Early Childhood](https://nagc.org/resource/resmgr/knowledge-center/position-statements/early_childhood_position_sta.pdf).

## Dětské rozhraní · prosinec 2026

Úvod má jednu hlavní akci Hrát. Obtížnost a technické informace patří do rodičovského nastavení. Úlohy mají krátký pokyn, velké obrázky a Koru pro poslech. Příběhy, nápovědy a fakta se zobrazují na vyžádání. Přírodovědné možnosti lze nechat přečíst a právě čtený obrázek se zvýrazní. Odměna používá obrázek a tři kroky k vejci. Barevnější prostředí zachovává textové a tvarové vodítko; animace respektují omezení pohybu v zařízení.

Při úpravě jsme vycházeli z vizuálního a hlasového vedení [Khan Academy Kids](https://blog.khanacademy.org/supporting-english-language-acquisition-with-khan-academy-kids/), doporučení pro jasné instrukce od [NN/g](https://www.nngroup.com/articles/kids-cognition/) a jednoduchého hravého pojetí [Sago Mini](https://sagomini.com/apps/). Jde o návrhovou inspiraci; hra zatím neprošla uživatelským testováním s dětmi.

Čtyři obrázkové příběhy mají 16 samostatných scén (líhnutí, zkamenění, výprava, růst stromu). Zachovávají shodný pohled a mění celý děj a prostředí. Logo v hlavičce i favicon tvoří tříprstá stopa T-rexe. Testy navíc kontrolují 2 100 variant anglického poslechu a přepnutí mezi českou a anglickou nahrávkou.

Po vylíhnutí následuje odměna: vybarvení těla a puntíků mláděte. Barvy i rozpracovaná odměna se ukládají a jsou součástí zálohy. Po vybarvení nově vylíhnutého mláděte dítě pokračuje dalším úkolem stejné lokality. Na mapu se automaticky vrátí až po dokončení celé lokality. Mládě lze znovu vybarvit v líhni. Starší uložený pokrok zůstává zachovaný. Testy ověřují všech 84 odměn, obnovení po zavření a importu a návaznost na další úkol po vybarvení.

Plesiosaurus se v úloze vynořuje pro vzduch; možnosti ukazují stejné zvíře v odlišných prostředích. Teplo z peří ilustruje opeřený dinosaurus ve sněhu. Podklady: [MNHN – plesiosauři a pliosauři](https://www.mnhn.fr/fr/plesiosaures-et-pliosaures), [Natural History Museum – peří velociraptora](https://www.nhm.ac.uk/discover/velociraptor-facts.html).

## Návaznost starších rozšíření

Každá lokalita má nyní osmnáct zastavení. Původních dvanáct zůstává ve stejném pořadí; od edice 5.2 se nový nástroj získává až po dokončení všech osmnácti úkolů. Starší uložené hry tak neztrácejí předměty, mláďata ani splněné úkoly a mohou pokračovat novými zastaveními. Dokončení celé lokality nyní vyžaduje osmnáct úkolů. Muzeum se odemyká po úplném dokončení všech předchozích lokalit.

- **Labyrinty T-rexe:** předem naplánovaná řada šipek, jedna šipka na políčko. Mřížky 3×3, 4×4 a 5×5 podle obtížnosti; řešení mají 4–6, 6–10 a 10–16 kroků a nejméně dvě změny směru. Po spuštění hra ukazuje jednotlivé kroky. Zeď zastaví pohyb a zvýrazní chybnou šipku; nedokončená trasa nezíská odměnu. Šipky lze jednotlivě odstranit, vrátit nebo smazat. Odchod z úlohy ruší animaci i její případnou odměnu.
- **Zrcadlení:** dítě samo doplní lístky na druhé straně osy. Kontrola vyžaduje celý správně zrcadlený vzor.
- **Příprava hnízda:** dítě přidává a odebírá vejce podle obrázkového zadání; vyšší obtížnost přidává početní operace.
- **Světadíly:** šest světadílů v českém školním členění (Amerika společně, Austrálie a Oceánie společně). Menší děti přiřazují tvar ke zvýrazněné části světa; další úrovně vybírají mapu podle názvu. Úkoly u skutečných nalezišť míří na jejich světadíl. Nápověda ukáže tvar i název, po vyřešení se správný název přečte.
- **Nástroje:** samostatná odměnová obrazovka ukazuje předmět, jeho použití a místa, kde pomůže. Poté následuje líhnutí a vybarvení, pokud je dítě získalo zároveň. Rozpracovaná nástrojová odměna se ukládá. Batoh obsahuje pouze získané předměty, včetně obrázkového vysvětlení použití. Cestování patří na mapu.

Testy navíc ověřují 360 labyrintů, průchodnost a symetrii zdí, plánování bez pohybu, neúplnou i příliš dlouhou cestu, přerušení animace, chybný zrcadlový vzor, hranice počtů vajec, geografické přiřazení nalezišť a kompatibilitu starého pokroku.


## Rozvojové úkoly v edici 5 · 3. prosince 2026

Do každé ze 14 lokalit přibylo šest běžných zastavení. Celkem 18 úkolů na lokalitu, 252 v celé výpravě a 84 odměn s vybarvováním. Není tu oddělená přípravná sekce. Pořadí původních úkolů, získané předměty, uložená mláďata i rozpracované vybarvování zůstávají zachované. Verze úložiště zůstává 4 kvůli kompatibilitě. Soubor pro hraní bez internetu se nadále jmenuje `Dinostopy-4.html`, ale obsahuje aktuální edici 5.

Vycházíme z oblastí, které veřejně uvádí [PORG pro zápis 2026/27 v Praze a Ostravě](https://www.porg.cz/wp-content/uploads/2025/12/Vyhlaseni-prijimaciho-rizeni-2026-zakladni-skola-Praha-Ostrava.pdf): sluchové a zrakové vnímání, grafomotorika, řeč a porozumění, matematické představy a sociální, emoční a pracovní dovednosti. Vytvořili jsme vlastní herní cvičení, nikoli kopie přijímacích úloh, bodování školy nebo predikci výsledku zápisu. Hra nemůže ověřovat skutečnou spolupráci dítěte s vrstevníky; obrázkové situace slouží k rozhovoru a porozumění. Vedení prstu po obrazovce doplňuje, nenahrazuje kreslení tužkou.

- **Vytleskej nález:** dítě slyší české slovo a zadá počet slabik tleskáním. Ručně ověřená databáze jednoslabičných až čtyřslabičných slov. Po chybě může počet opravit, nápověda slovo rozloží.
- **Co vezmeme s sebou:** poslech a rekonstrukce pořadí 2, 3 nebo 4 předmětů. Výzva může obsahovat i opakování téhož předmětu. Zadání není vypsané; tlačítka odpovědí se aktivují po úspěšném přehrání celé řady. Opakování je bez omezení.
- **Uspořádej nálezy:** 1, 2 nebo 3 pokyny nad mřížkou s kostí uprostřed. Nahoře, dole, vlevo, vpravo a ve výzvě i rohy; cílová místa a předměty se obměňují bez překryvů.
- **Slož dino obrázek:** 4, 6 nebo 9 dílků. Dítě vybere dílek a jeho místo, může dílky přesouvat i prohazovat. Kontrola vyžaduje celý správně sestavený obrázek místního dinosaura.
- **Cestička k vajíčku:** souvislé vedení prstu, stylusu nebo myši po vlnce či lomené čáře. Obrazec má 61 postupných kontrolních bodů; skok rovnou k cíli nestačí. Po zvednutí prstu lze pokračovat. Klávesnice: zaměřit plochu Tabem, mezerníkem začít/přerušit, šipkami postupovat.
- **Společně to zvládneme:** dvě nebo tři obrázkové situace o uklízení, sdílení, pomoci při skládání a společném uvolnění stezky. Krátké popisky, vyprávění a zvláštní poslech jednotlivých možností.

Česká průvodkyně používá rodilý ženský hlas [Microsoft cs-CZ-VlastaNeural](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=text-to-speech). Znovu vytvořené české klipy mají svižnější tempo a jemně vyšší hlas než předchozí edice, nové uvítání a povzbuzení. Nepoužíváme cizojazyčný mnohojazyčný hlas. Jde o syntetický hlas; jeho dojem je subjektivní a lze ho posoudit na ukázce v rodičovském nastavení.

Nové regresní kontroly navíc ověřují české slabiky, správné prostorové vztahy, chybnou i rozpracovanou skládačku, prohazování bez duplikace dílků, odmítnutí přeskočené kreslicí trasy, dokončení více příběhů, čekání na celý poslech a přenos všech 56 mláďat ze starší edice. Ruční kontrola prohlížečem zahrnuje mobilní rozložení, skládání tlačítky a skutečné tahy po kreslicí cestičce.


## Postup lokalitami · edice 5.1

Lokality se odemykají v pořadí výpravy až po dokončení všech úkolů předchozí lokality. Při obnově starší rozehrané hry se kontroluje celý předchozí úsek výpravy, aby nezůstal přeskočený úkol ani ve vzdálenější lokalitě. Již získané nástroje, splněné úkoly a barvy mláďat zůstávají uložené.

Vybarvení nově vylíhnutého mláděte navazuje přímo dalším úkolem ve stejné lokalitě. Když je lokalita hotová, následuje mapa; dítě si otevře nově dostupné místo. Rozpracovaná odměna uchovává také původní lokalitu, takže pokračování funguje po obnovení stránky i po importu zálohy. Samostatné přebarvování starších mláďat vrací do líhně. Ruční návrat na mapu umožňuje přestávku, ale neodemyká další lokality. Od edice 5.2 se nový nástroj získá za dokončení celé lokality a jeho odměna předchází poslednímu vybarvování.


## Výbava za dokončenou výpravu · edice 5.2

Nová výbava se uděluje jen jednou, po splnění všech 18 úkolů příslušné lokality. Průběžnou odměnou zůstává mládě a vybarvování za každé tři nové úkoly. Mapa ukazuje počet hotových úkolů a nástroj jako odměnu za celé místo. Závěrečné předání ukazuje hotovou lokalitu, nástroj a obrázek jeho použití. Po uložení do batohu následuje poslední mládě, vybarvení a mapa.

Vlastnictví výbavy se ukládá v `earnedTools`. Staré zálohy bez tohoto pole jednorázově převezmou nástroje podle původní hranice šesti úkolů; nové uložené hry už z tohoto počtu žádný nástroj nezískají. Import, obnovení stránky ani opakované hraní nevytvoří další odměnu. Výbava neovlivňuje přístup do lokalit. Batoh ukazuje jen získané předměty a jejich použití, bez tlačítek vedoucích do dalších lokalit; pokračování míří na první dostupný nedokončený úkol.
