/* Short, child-friendly scripts recorded with a native Czech neural voice. */
const NARRATION={
intro:'Ahoj, malý badateli! Já jsem Kora. Společně se vydáme po stopách dinosaurů. Budeme hledat kosti, počítat vajíčka a objevovat dávné moře. Za splněné úkoly získáš nástroje do batohu. A za každé tři nové úkoly se vylíhne dinosauří kamarád! Když si nebudeš vědět rady, ťukni na žárovku. Nikam nespěcháme. Tak pojď, naše výprava začíná!',
map:'Vítej na mapě výpravy! Ťukni na místo, které chceš prozkoumat. Nebo zmáčkni žluté tlačítko a vyrazíme spolu. U zamčených míst nejprve potřebujeme získat nástroj.',
bag:'Tohle je tvůj badatelský batoh. Každý nástroj má svou práci. Pod obrázkem zjistíš, kde ho získáš a kam tě pustí dál.',
journal:'V deníku najdeš všechny své objevy. Prohlédni si dinosaury, připomeň si zajímavosti nebo si zahraj novou sadu hádanek.',
nursery:'Vítej v dinosauří líhni! Za každé tři nové splněné úkoly se vylíhne další kamarád. Vajíčka na tebe klidně počkají.',
success:'Výborně! Tuhle stopu máme vyřešenou. Až budeš chtít, ťukni na další stopu.',
finished:'Skvělá práce! Tohle místo už máme prozkoumané. Další dobrodružství čeká na mapě.',
hatch:'Poslouchej! Ve vajíčku to zapraskalo. Právě se vylíhl nový dinosauří kamarád! Najdeš ho ve své líhni.',
newTool:'Hurá! Do batohu získáváš nový nástroj. Pomůže ti otevřít další cestu.',
retry:'To nevadí. Podívej se ještě jednou a zkus jiný obrázek. Máš dost času.',
locked:'Tady ještě potřebujeme správné vybavení. Ťukni na tlačítko Najít cestu a ukážu ti, kde ho získáme.',
criteria:'Hledej obrázek, který splňuje všechny podmínky.',
letterHelp:'Řekni si název obrázku pomalu. Jaké písmeno chybí?',
ready:'Ahoj! Já jsem Kora. Budu ti číst zadání. Můžeš poslouchat a přitom si prohlížet obrázky.',
};
const SPOKEN_TASKS={
pattern:'Podívej se na řadu obrázků. Něco se v ní opakuje. Co patří místo otazníku? Ťukni na správný obrázek.',
math:'Teď budeme počítat vajíčka. Plus znamená přidat. Mínus znamená ubrat. Spočítej příklad a ťukni na správné číslo.',
letters:'Prohlédni si obrázek. Ve slově chybí jedno písmeno. Najdi ho a ťukni na něj. Název obrázku si můžeš poslechnout tlačítkem s ouškem.',
difference:'Podívej se na oba obrázky. Vypadají skoro stejně. Najdi, co se změnilo. Všechny rozdíly označ na pravém obrázku.',
order:'Tyhle obrázky vyprávějí příběh. Co se stalo nejdřív? Ťukni na první obrázek. Potom přidej další, až bude celý příběh hotový.',
tool:'Čeká nás badatelská práce. Poslechni si, co potřebujeme udělat. Pak vyber správný nástroj.',
size:'Prohlédni si velikosti dinosaurů. Nejdřív ťukni na nejmenšího. Pokračuj k větším. Největší přijde poslední.',
matrix:'V téhle tabulce se schovává pravidlo. Sleduj tvary a barvy v řádcích i ve sloupcích. Který obrázek patří místo otazníku?',
nature:'Teď zkusíme rozluštit jednu stopu z přírody. Poslechni si otázku a vyber odpověď.',
shadow:'Komu patří tenhle stín? Prohlédni si hlavu, krk a ocas. Pak vyber živočicha se stejným tvarem těla.',
memory:'Otoč dvě kartičky. Jsou na nich stejné obrázky? Najdi všechny dvojice. Zkus si zapamatovat, kde jsi který obrázek viděl.',
dig:'Pod pískem se ukrývají kosti. Nejdřív vyber jemný nástroj. Potom ťukej na písek a opatrně nález očisti.',
classify:'Prohlédni si značky nad obrázky. Hledej nález, který splňuje všechny podmínky najednou. Nezapomeň zkontrolovat každou značku.',
};
function taskNarration(t,includeStory=false){const clips=[];if(includeStory&&t.step===0)clips.push(LOCATIONS[t.loc].story);clips.push(SPOKEN_TASKS[t.type]);if(t.scenario)clips.push(t.scenario);if(t.type==='classify'){clips.push('Barva: '+PAL[t.target.color].cs+'.');if(t.level>0)clips.push('Tvar: '+['kruh','trojúhelník','čtverec'][t.target.shape]+'.');if(t.level===2)clips.push('Velikost: '+(t.target.size===45?'malý':'velký')+'.');}return clips;}
function rewardNarration(){const r=lastReward,clips=[r.newTool?NARRATION.newTool:r.finished?NARRATION.finished:NARRATION.success];if(r.newTool)clips.push(TOOLS[r.newTool].name+'.',TOOLS[r.newTool].use);if(r.hatch)clips.push(NARRATION.hatch);return clips;}
