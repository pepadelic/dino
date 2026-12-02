/* Conversational, brief prompts. Details are available on request. */
const NARRATION={
intro:'Ahoj! Já jsem Kora. Hele, dinosauří vajíčko! Pojď ho se mnou prozkoumat!',
map:'Kam vyrazíme? Ťukni na žluté tlačítko a jdeme!',
bag:'To je náš batoh! Co si vezmeme na další výpravu?',
journal:'Páni, naše objevy! Který si prohlédneme?',
nursery:'Pššt, tady spí vajíčka. Za tři nové úkoly se jedno vylíhne!',
success:'Jupí, máme to! Další stopa je naše!',
success2:'Paráda! Tohle se nám povedlo!',
success3:'Jo! Záhada vyřešena!',
finished:'Hurá! Tohle místo už známe. Kam se vydáme teď?',
hatch:'Křup! Ahoj, malý kamaráde! Vajíčko se vylíhlo!',
newTool:'Jé, nový nástroj! Další cesta je otevřená!',
retry:'Zkusíme to ještě jednou. Já ti věřím!',
locked:'Tady nám chybí nástroj. Pojď, najdeme ho!',
criteria:'Který obrázek má všechny tyhle vlastnosti?',
letterHelp:'Řekni slovo pomalu. Co chybí?',
ready:'Ahoj! Jsem Kora, tvoje parťačka na výpravě. Pojď, čeká nás dino dobrodružství!',
choices:'Poslechni si obrázky zleva doprava.',
englishHelp:'Tenhle obrázek patří ke slovu. Poslechni si ho a zkus ho najít.',
};
const SPOKEN_TASKS={
english:'Poslechni si anglicky a najdi obrázek!',
pattern:'Co patří místo otazníku? Ťukni na obrázek!',
math:'Kolik vajíček? Spočítej je a vyber číslo!',
letters:'Jedno písmenko se schovalo. Najdeš ho? Ouško ti řekne, co je na obrázku.',
difference:'Co se změnilo? Ťukej na rozdíly vpravo!',
order:'Poskládáme příběh! Ťukni na začátek. Co přijde potom?',
tool:'Co si vezmeme?',
size:'Od malého k velkému. Ťukni nejdřív na nejmenšího!',
matrix:'Který obrázek doplní tabulku? Koukni na tvary a barvy!',
nature:'Pojď rozluštit záhadu!',
shadow:'Čí je tenhle stín? Najdi jeho kamaráda!',
memory:'Otoč dvě kartičky. Najdeme stejné dvojice!',
dig:'Pod pískem jsou kosti! Vyber jemný nástroj a očisti je.',
classify:'Který obrázek patří ke značkám?',
};
function taskNarration(t){if(t.type==='english')return [SPOKEN_TASKS.english,{text:t.word[0],lang:'en-GB'}];const clips=t.scenario?[t.scenario]:[SPOKEN_TASKS[t.type]];if(t.type==='classify'){clips.push('Barva: '+PAL[t.target.color].cs+'.');if(t.level>0)clips.push('Tvar: '+['kruh','trojúhelník','čtverec'][t.target.shape]+'.');if(t.level===2)clips.push('Velikost: '+(t.target.size===45?'malý':'velký')+'.');}return clips;}
function rewardNarration(){const r=lastReward;return [r.hatch?NARRATION.hatch:r.newTool?NARRATION.newTool:r.finished?NARRATION.finished:[NARRATION.success,NARRATION.success2,NARRATION.success3][total()%3]];}
