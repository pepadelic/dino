const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const root=path.join(__dirname,'..'),manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/audio/manifest.json'),'utf8')),source=['art.js','content.js','illustrations.js','cartoon.js','narrations.js','audio.js','adventure.js','discovery.js','app.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
function setup(saved=null,brokenStorage=false){const nodes=new Map(),handlers={},timers=[];const node=()=>({innerHTML:'',textContent:'',style:{},dataset:{},classList:{add(){},toggle(){}},setAttribute(){},focus(){},appendChild(){},remove(){},querySelector(){return node()},click(){},addEventListener(){}});const document={querySelector:s=>{if(!nodes.has(s))nodes.set(s,node());return nodes.get(s)},querySelectorAll:()=>[],createElement:node,body:node(),addEventListener:(n,f)=>handlers[n]=f};let store=saved;class MockAudio{pause(){this.paused=true;}play(){this.paused=false;this.calls=(this.calls||0)+1;return this.reject?Promise.reject(Error('blocked')):Promise.resolve();}}const sandbox={Audio:MockAudio,AUDIO_SOURCES:Object.fromEntries(manifest.map(c=>[c.key,c.file])),document,window:{scrollTo(){}},localStorage:{getItem(){if(brokenStorage)throw Error('denied');return store},setItem(k,v){if(brokenStorage)throw Error('denied');store=v}},console,setTimeout:f=>(timers.push(f),timers.length),clearTimeout(){},Blob,URL};const context=vm.createContext(sandbox);vm.runInContext(source,context);return {run:s=>vm.runInContext(s,context),click:(action,id,key)=>{let el=node();el.dataset={action,id:String(id),key};el.closest=()=>el;handlers.click({target:el});},saved:()=>store,nodes,timers};}
const g=setup();let count=0;
for(let level=0;level<3;level++)for(let loc=0;loc<14;loc++)for(let step=0;step<18;step++)for(let seed=0;seed<50;seed++){let t=JSON.parse(g.run(`JSON.stringify(makeTask(${loc},${step},${level},${seed}))`));count++;if(t.options){assert.equal(t.options.filter(o=>o.correct).length,1);assert.equal(t.options.length,level===0?3:4);assert.equal(new Set(t.options.map(o=>JSON.stringify([o.label,o.icon,o.visual,o.dino,o.continent]))).size,t.options.length);}if(t.type==='math'||t.type==='nest'){let sum=t.values[0];t.ops.forEach((op,i)=>sum=op==='+'?sum+t.values[i+1]:sum-t.values[i+1]);assert.equal(sum,t.answer);assert.ok(sum>=0);if(t.options)assert.equal(t.options.find(o=>o.correct).number,sum);else{assert.notEqual(t.initial,t.answer);assert.ok(t.answer<=18);}}if(t.type==='difference'){let actual=t.left.map((v,i)=>JSON.stringify(v)!==JSON.stringify(t.right[i])?i:-1).filter(i=>i>=0);assert.deepEqual([...t.changed].sort(),actual.sort());assert.equal(actual.length,level+2);}if(t.cards)assert.deepEqual(t.cards.map(c=>c.rank).sort(),Array.from({length:t.cards.length},(_,i)=>i));if(t.type==='memory')for(let icon of new Set(t.deck))assert.equal(t.deck.filter(x=>x===icon).length,2);}
assert.equal(g.run('unlocked(0)'),true);for(let i=1;i<14;i++)assert.equal(g.run(`unlocked(${i})`),false);
g.run('state.started=true;state.sound=false;save();');
// Complete every branch through real event handlers, checking locks, rewards and duplicate submissions.
for(let loc=0;loc<14;loc++){assert.equal(g.run(`unlocked(${loc})`),true,`location ${loc} reachable`);g.click('start',loc);for(let step=0;step<18;step++){let t=JSON.parse(g.run('JSON.stringify(task)'));assert.equal(t.loc,loc);assert.equal(t.step,step);if(t.options){let wrong=t.options.findIndex(o=>!o.correct),correct=t.options.findIndex(o=>o.correct),before=g.run('total()');g.click('answer',wrong);assert.equal(g.run('total()'),before);g.click('answer',correct);}else if(t.type==='difference'){t.changed.forEach(i=>g.click('diff',i));}else if(t.cards){t.cards.map((c,i)=>[c.rank,i]).sort((a,b)=>a[0]-b[0]).forEach(([,i])=>g.click('order',i));g.click('check-order');}else if(t.type==='memory'){for(let icon of new Set(t.deck))t.deck.forEach((x,i)=>{if(x===icon)g.click('memory',i)});}else if(t.type==='dig'){g.click('dig-tool',0,'brush');t.holes.forEach((x,i)=>{if(x==='🦴')g.click('dig',i)});}else if(t.type==='maze'){t.solution.forEach(d=>g.click('maze-add',d));g.click('maze-run');for(let n=0;n<t.solution.length+1;n++)g.timers.shift()();}else if(t.type==='mirror'){t.pattern.forEach((v,i)=>{if(v)g.click('mirror-cell',Math.floor(i/t.cols)*t.cols+t.cols-1-i%t.cols)});g.click('mirror-check');}else if(t.type==='nest'){for(let n=t.initial;n!==t.answer;n+=t.answer>t.initial?1:-1)g.click('nest-change',t.answer>t.initial?1:-1);g.click('nest-check');}else if(t.type==='syllables'){for(const part of t.syllable.parts)g.click('syllable-clap');g.click('syllable-check');}else if(t.type==='listening'){g.run('session.heard=true');t.listenOrder.forEach(i=>g.click('listen-pick',i));g.click('listen-check');}else if(t.type==='spatial'){t.moves.forEach(m=>g.click('space-place',g.run(`SPACE_PLACES[${m.place}].cell`)));}else if(t.type==='puzzle'){t.pieces.forEach(i=>{g.click('puzzle-pick',i);g.click('puzzle-place',i)});g.click('puzzle-check');}else if(t.type==='tracing'){t.tracePoints.forEach(p=>g.run(`updateTrace(${p[0]},${p[1]})`));g.click('trace-check');}else if(t.type==='teamwork'){t.teamRounds.forEach(r=>g.click('team-answer',r.choices.findIndex(o=>o.correct)));}else throw Error(t.type);if(step<17){assert.equal(g.run(`unlocked(${loc+1})`),false);const key=g.run(`LOCATIONS[${loc}].reward`);if(key)assert.equal(g.run(`hasTool('${key}')`),false,'no equipment reward before every task is finished');}if(g.run('view')==='tool-reward'){assert.equal(step,17);assert.ok(g.run('state.pendingTool'));assert.ok(g.nodes.get('#app').innerHTML.includes('tool-scene'));g.click('tool-collect');}assert.equal(g.run('view'),'reward');let total=g.run('total()');g.run('win()');assert.equal(g.run('total()'),total,'double reward protection');if(g.run('lastReward.hatch')){g.click('next-task');assert.equal(g.run('view'),'reward','hatch cannot skip colouring');g.click('baby-open',g.run('hatched()-1'));assert.equal(g.run('view'),'baby-paint');g.click('baby-colour',loc%8);g.click('baby-part',1);g.click('baby-colour',(loc+3)%8);g.click('baby-finish');assert.equal(g.run('view'),step<17?'task':'map');assert.equal(g.run('state.pendingBaby'),null);assert.equal(g.run('state.pendingBabyLoc'),null);if(step<17){assert.equal(g.run('task.loc'),loc);assert.equal(g.run('task.step'),step+1);}}else if(step<17)g.click('next-task');else{g.click('map');assert.equal(g.run('view'),'map');}}assert.equal(g.run(`state.done[${loc}]`),18);}
assert.equal(g.run('total()'),252);assert.equal(g.run('hatched()'),84);assert.equal(g.run('nextSite()'),-1);
assert.equal(g.run('state.babyPaint.filter(p=>p.every(c=>c!==null)).length'),84);
const restored=setup(g.saved());assert.equal(restored.run('total()'),252);assert.equal(restored.run('hasTool("compass")'),true);
g.click('replay',0);let t=g.run('task.options.findIndex(o=>o.correct)');g.click('answer',t);assert.equal(g.run('total()'),252,'replay cannot farm hatchlings');
const broken=setup(null,true);assert.equal(broken.run('storageOK'),false);broken.run('state.started=true;state.sound=false;start(0)');assert.equal(broken.run('view'),'task');
const malformed=setup('{bad');assert.equal(malformed.run('total()'),0);
const invalid=setup(JSON.stringify({version:4,done:[-4,100,1.8,'6'],level:99,seed:'<script>',paint:[900]}));assert.equal(invalid.run('state.done[0]'),0);assert.equal(invalid.run('state.done[1]'),18);assert.equal(invalid.run('state.level'),1);
console.log(`PASS: ${count} generated task variants; full 252-task expedition; tools, hatchlings, wrong answers, replay, save/reload and unavailable storage.`);
// Every generated variant must have recordings for its wording, clues and English word.
const clipKeys=new Set(manifest.map(e=>e.key));
let spoken=0;
for(let level=0;level<3;level++)for(let loc=0;loc<14;loc++)for(let step=0;step<18;step++)for(let seed=0;seed<50;seed++){
 const lines=JSON.parse(g.run(`(()=>{const t=makeTask(${loc},${step},${level},${seed});return JSON.stringify([...taskNarration(t,true).map(x=>typeof x==='string'?audioKey(x):audioKey(x.text,x.lang)),audioKey(t.hint),audioKey(t.fact),audioKey(t.word[0],'en-GB'),...(t.type==='nature'?t.options.map(o=>audioKey(o.label)):[]),...(t.type==='letters'?[audioKey(t.text)]:[])]);})()`));
 for(const key of lines){assert.ok(clipKeys.has(key),`Missing recording ${key}`);spoken++;}
}
const markup=g.run('illustrateMarkup(\'<button aria-label="🥚"><span>🥚</span></button>\')');
assert.ok(markup.includes('aria-label="🥚"'),'attributes stay intact');assert.ok(markup.includes('<svg'),'objects become vector illustrations');
assert.notEqual(g.run('storyArt("fossil-buried")'),g.run('storyArt("fossil-rock")'),'chronological stages remain visually distinct');
// English listening has one reachable challenge per site, pictures rather than answer text,
// and distractors that each differ in a property actually spoken by the prompt.
for(let loc=0;loc<14;loc++)assert.equal(g.run(`LOCATIONS[${loc}].types.filter(t=>t==='english').length`),2);
assert.equal(g.run("englishDescription({noun:'egg',color:1,count:2})"),'2 modrá vejce');
assert.equal(g.run("englishDescription({noun:'fish',color:1,count:3})"),'3 modré ryby');
let englishCount=0;
for(let level=0;level<3;level++)for(let loc=0;loc<14;loc++)for(let seed=0;seed<50;seed++){
 const t=JSON.parse(g.run(`JSON.stringify(makeTask(${loc},LOCATIONS[${loc}].types.indexOf('english'),${level},${seed}))`));
 const correct=t.options.find(o=>o.correct);assert.equal(correct.label,t.word[1]);
 if(correct.visual){const phrase=g.run(`englishPhrase(${JSON.stringify(correct.visual)})`);assert.equal(phrase,t.word[0]);for(const o of t.options.filter(o=>!o.correct))assert.notEqual(g.run(`englishPhrase(${JSON.stringify(o.visual)})`),phrase);}
 const lines=JSON.parse(g.run(`JSON.stringify(taskNarration(${JSON.stringify(t)}))`));assert.equal(lines[1].lang,'en-GB');assert.equal(lines[1].text,t.word[0]);
 englishCount++;
}
console.log(`PASS: ${englishCount} English listening tasks; target/translation match and distinct noun, colour, count distractors.`);
async function audioTests(){
 const bilingual=setup();
 const mixed=bilingual.run("playNarration([SPOKEN_TASKS.english,{text:'red egg',lang:'en-GB'}])");
 assert.equal(bilingual.run('narratorAudio.src'),manifest.find(c=>c.key==='cs-CZ|Poslechni si anglicky a najdi obrázek!').file);
 bilingual.run('narratorAudio.onended()');await Promise.resolve();
 assert.equal(bilingual.run('narratorAudio.src'),manifest.find(c=>c.key==='en-GB|red egg').file);
 bilingual.run('narratorAudio.onended()');assert.equal(await mixed,true);
 const ep=setup();ep.run('state.started=true;state.sound=false;state.done[0]=2;start(0)');
 assert.equal(ep.run('task.type'),'english');assert.ok(ep.nodes.get('#app').innerHTML.includes('listen-word'));
 assert.ok(!ep.nodes.get('#app').innerHTML.includes('<small>'),'English options are picture-only');
 const beforeHelp=ep.run('total()');ep.click('hint');assert.ok(ep.nodes.get('#app').innerHTML.includes('english-help'));assert.equal(ep.run('total()'),beforeHelp);
 ep.click('hint');assert.ok(!ep.nodes.get('#app').innerHTML.includes('english-help'));
 ep.click('answer',ep.run('task.options.findIndex(o=>o.correct)'));assert.equal(ep.run('view'),'reward');assert.equal(ep.run('total()'),beforeHelp+1);
 const p=setup();
 const queue=p.run('playNarration([NARRATION.ready,NARRATION.success])');
 assert.equal(p.run('narratorAudio.calls'),1);
 p.run('narratorAudio.onended()');await Promise.resolve();assert.equal(p.run('narratorAudio.calls'),2);
 p.run('narratorAudio.onended()');assert.equal(await queue,true);assert.equal(p.run('narrationActive'),false);
 const cancelled=p.run('playNarration([NARRATION.ready,NARRATION.success])');
 p.run('stopSound()');assert.equal(await cancelled,false);assert.equal(p.run('narratorAudio.paused'),true);assert.equal(p.run('narratorAudio.calls'),3);
 const interrupted=p.run('playNarration([NARRATION.ready,NARRATION.success])');
 const replacement=p.run('speak("egg","en-GB",true)');assert.equal(await interrupted,false);assert.equal(p.run('narratorAudio.src'),manifest.find(c=>c.key==='en-GB|egg').file);
 p.run('narratorAudio.onended()');assert.equal(await replacement,true);
 p.run('state.sound=false');const before=p.run('narratorAudio.calls');assert.equal(await p.run('speak(NARRATION.ready)'),false);assert.equal(p.run('narratorAudio.calls'),before);
 const forced=p.run('speak(NARRATION.ready,"cs-CZ",true)');p.run('narratorAudio.onended()');assert.equal(await forced,true);
 p.run('state.sound=true;narratorAudio.reject=true');assert.equal(await p.run('speak(NARRATION.ready)'),false);assert.equal(p.run('narrationActive'),false);
 p.run('narratorAudio.reject=false');const navigation=p.run('speak(NARRATION.ready)');p.click('bag');assert.equal(await navigation,false);assert.equal(p.run('narratorAudio.paused'),true);
 console.log(`PASS: ${spoken} narration references; sequential audio, cancellation, replacement, mute, manual replay, playback rejection and navigation; vector markup.`);
}
audioTests().catch(e=>{console.error(e);process.exitCode=1;});

// Optional story and listening controls must preserve the current puzzle and progress.
const ui=setup();ui.run('state.started=true;state.sound=false;start(0)');
const original=ui.run('JSON.stringify(task)'),before=ui.run('total()');
assert.ok(!ui.nodes.get('#app').innerHTML.includes('class="context"'),'no automatic story paragraph');
ui.click('story');assert.equal(ui.run('session.story'),true);assert.equal(ui.run('JSON.stringify(task)'),original);
ui.click('story');assert.equal(ui.run('session.story'),false);assert.equal(ui.run('total()'),before);
ui.click('hint');assert.equal(ui.run('session.hint'),true);assert.equal(ui.run('JSON.stringify(task)'),original);
ui.run('stopSound();intro()');assert.equal(ui.nodes.get('#navigation').hidden,true,'single clear start on welcome screen');
ui.click('begin');assert.equal(ui.run('view'),'task');assert.equal(ui.run('state.level'),1,'default remains 6+');
console.log('PASS: optional story, hint, listening controls and simplified onboarding preserve puzzle and progress.');

// Colouring is an earned, durable reward, independent for each hatchling.
const colour=setup();colour.run('state.started=true;state.sound=false;state.done[0]=2;start(0)');
colour.click('answer',colour.run('task.options.findIndex(o=>o.correct)'));
assert.equal(colour.run('state.pendingBaby'),0);
assert.ok(colour.nodes.get('#app').innerHTML.includes('data-action="baby-open"'));
assert.ok(!colour.nodes.get('#app').innerHTML.includes('data-action="next-task"'));
const resumed=setup(colour.saved());assert.equal(resumed.run('view'),'baby-paint');
resumed.click('baby-finish');assert.equal(resumed.run('view'),'baby-paint','empty painting cannot finish');
resumed.click('baby-colour',4);resumed.click('baby-part',1);resumed.click('baby-colour',7);
const paintedReload=setup(resumed.saved());assert.equal(paintedReload.run('view'),'baby-paint');
assert.deepEqual(JSON.parse(paintedReload.run('JSON.stringify(state.babyPaint[0])')),[4,7]);
paintedReload.click('baby-finish');assert.equal(paintedReload.run('view'),'task');assert.equal(paintedReload.run('task.loc'),0);assert.equal(paintedReload.run('task.step'),3);assert.equal(paintedReload.run('state.done[0]'),3);
assert.equal(paintedReload.run('state.pendingBaby'),null);paintedReload.click('nursery');
assert.ok(paintedReload.nodes.get('#app').innerHTML.includes('data-action="baby-open"'));
paintedReload.click('baby-open',0);paintedReload.click('baby-colour',2);paintedReload.click('baby-finish');
assert.equal(paintedReload.run('total()'),3,'recolouring does not award progress');
const legacy=setup(JSON.stringify({version:4,started:true,sound:false,done:[6,...Array(13).fill(0)],level:1}));
assert.equal(legacy.run('hatched()'),2);assert.equal(legacy.run('state.pendingBaby'),null);assert.equal(legacy.run('view'),'map');
const badPaint=setup(JSON.stringify({version:4,started:true,sound:false,done:[3,...Array(13).fill(0)],level:1,babyPaint:[[99,-1]],pendingBaby:27}));
assert.equal(badPaint.run('state.babyPaint[0][0]'),null);assert.equal(badPaint.run('state.pendingBaby'),null);
const chooser=setup(g.saved());chooser.click('next-site');assert.equal(chooser.run('view'),'map','legacy next-site action returns to choice');
chooser.click('replay',0);chooser.run('session.step=17;newTask()');for(const r of JSON.parse(chooser.run('JSON.stringify(task.teamRounds)')))chooser.click('team-answer',r.choices.findIndex(o=>o.correct));
assert.equal(chooser.run('view'),'reward');assert.ok(!chooser.nodes.get('#app').innerHTML.includes('data-action="next-site"'));
assert.ok(chooser.nodes.get('#app').innerHTML.includes('Vybrat na mapě'));
assert.equal(chooser.run('TYPE_INFO.size[0]'),'Seřaď od malého k velkému');
assert.ok(chooser.run("NATURE[1].a[0]==='sea-breathe'&&NATURE[5].a[0]==='feather-warm'"));
(async()=>{
 const imported=setup();await imported.run(`importProgress({size:1000,text:async()=>${JSON.stringify(resumed.saved())}})`);
 assert.equal(imported.run('state.pendingBaby'),0);
 assert.deepEqual(JSON.parse(imported.run('JSON.stringify(state.babyPaint[0])')),[4,7]);
 imported.click('start',0);assert.equal(imported.run('view'),'baby-paint');
 console.log('PASS: 84 colouring rewards; separate saved colours; reload/import resume; old saves; same-location continuation after colouring; map only after site completion.');
})().catch(e=>{console.error(e);process.exitCode=1;});

// Planning is not movement. Exhaustively validate maze walls, solutions and termination.
for(let level=0;level<3;level++)for(let seed=0;seed<120;seed++){
 const m=JSON.parse(g.run(`JSON.stringify(makeTask(0,6,${level},${seed}))`));
 assert.equal(m.type,'maze');assert.ok(m.solution.length>=[4,6,10][level]);assert.ok(m.solution.length<=[6,10,16][level]);
 let cell=m.start;for(const d of m.solution){assert.equal(m.walls[cell][d],false);cell=g.run(`mazeNeighbour(${cell},${d},${m.size})`);assert.ok(cell>=0);}
 assert.equal(cell,m.goal);assert.ok(m.solution.filter((d,i)=>i&&d!==m.solution[i-1]).length>=2);
 m.walls.forEach((walls,i)=>walls.forEach((wall,d)=>{const n=g.run(`mazeNeighbour(${i},${d},${m.size})`);if(n<0)assert.equal(wall,true);else assert.equal(wall,m.walls[n][(d+2)%4]);}));
}
function mazeSetup(){const x=setup();x.run('state.started=true;state.sound=false;state.done[0]=6;start(0)');return x}
const maze=mazeSetup(),mt=JSON.parse(maze.run('JSON.stringify(task)')),mazeBefore=maze.run('total()');
maze.click('maze-run');assert.equal(maze.run('session.busy'),false);
maze.click('maze-add',mt.solution[0]);assert.equal(maze.run('session.mazeCell'),mt.start,'planning does not move the dinosaur');
maze.click('maze-run');maze.click('maze-add',1);assert.equal(maze.run('session.route.length'),1,'no editing while moving');
maze.timers.shift()();maze.timers.shift()();assert.equal(maze.run('view'),'task');assert.equal(maze.run('total()'),mazeBefore,'partial path cannot earn reward');
maze.click('maze-clear');const wall=mt.walls[mt.start].findIndex(Boolean);maze.click('maze-add',wall);maze.click('maze-run');maze.timers.shift()();
assert.equal(maze.run('session.mazeCell'),mt.start);assert.equal(maze.run('session.mazeBlocked'),0);assert.equal(maze.run('total()'),mazeBefore);
maze.click('maze-clear');mt.solution.forEach(d=>maze.click('maze-add',d));maze.click('maze-run');maze.click('map');for(const timer of maze.timers.splice(0))timer();assert.equal(maze.run('view'),'map');assert.equal(maze.run('total()'),mazeBefore,'navigating away cancels delayed reward');
const stop=mazeSetup();stop.click('maze-add',stop.run('task.solution[0]'));stop.click('maze-run');stop.click('maze-stop');stop.timers.shift()();assert.equal(stop.run('session.mazeCell'),stop.run('task.start'));assert.equal(stop.run('session.busy'),false);
const extra=mazeSetup();extra.run('session.route=[...task.solution,0]');extra.click('maze-run');for(let n=0;n<mt.maxCommands+2&&extra.timers.length;n++)extra.timers.shift()();assert.equal(extra.run('total()'),6,'reaching the egg before the route ends is not a win');
const cap=mazeSetup();for(let i=0;i<100;i++)cap.click('maze-add',0);assert.equal(cap.run('session.route.length'),cap.run('task.maxCommands'));cap.click('maze-remove',0);assert.equal(cap.run('session.route.length'),cap.run('task.maxCommands-1'));
// A copied picture is not its mirror; an incorrect nest must not advance progress.
const mir=setup();mir.run('state.started=true;state.sound=false;state.done[0]=7;start(0);session.mirror=[...task.pattern]');mir.click('mirror-check');assert.equal(mir.run('total()'),7);assert.equal(mir.run('view'),'task');
const nest=setup();nest.run('state.started=true;state.sound=false;state.done[0]=9;start(0)');nest.click('nest-check');assert.equal(nest.run('total()'),9);for(let i=0;i<30;i++)nest.click('nest-change',-1);assert.equal(nest.run('session.nestCount'),0);for(let i=0;i<40;i++)nest.click('nest-change',1);assert.equal(nest.run('session.nestCount'),18);
// Old progress retains all tools; the first incomplete location must now be finished.
const oldAll=setup(JSON.stringify({version:4,started:true,sound:false,level:1,done:Array(14).fill(6),babyPaint:[[1,2]]}));
assert.equal(oldAll.run('hatched()'),28);assert.equal(oldAll.run('Object.keys(TOOLS).filter(hasTool).length'),8);assert.equal(oldAll.run('LOCATIONS.filter((_,i)=>unlocked(i)).length'),1);oldAll.click('start',0);assert.equal(oldAll.run('task.type'),'maze');assert.equal(oldAll.run('state.babyPaint[0][1]'),2);
const bagEmpty=setup();bagEmpty.click('bag');assert.ok(!bagEmpty.nodes.get('#app').innerHTML.includes('collect-card'));const bagOne=setup(JSON.stringify({version:4,started:true,sound:false,level:1,done:[6,...Array(13).fill(0)]}));bagOne.click('bag');assert.equal((bagOne.nodes.get('#app').innerHTML.match(/collect-card/g)||[]).length,1);assert.ok(!bagOne.nodes.get('#app').innerHTML.includes('tool-waiting'));
// Tool discoveries survive refresh and are followed by the pending colouring reward.
const toolSave=JSON.stringify({version:4,started:true,sound:false,level:1,done:[6,...Array(13).fill(0)],pendingTool:'pick',pendingBaby:1});
const toolReload=setup(toolSave);assert.equal(toolReload.run('view'),'tool-reward');assert.ok(!toolReload.nodes.get('#app').innerHTML.includes('Údolí tří rohů'));assert.equal(toolReload.run('unlocked(1)'),false);toolReload.click('tool-collect');assert.equal(toolReload.run('view'),'baby-paint');assert.equal(toolReload.run('state.pendingTool'),null);assert.equal(toolReload.run('paintingBaby'),1);
for(let level=0;level<3;level++)for(let loc=0;loc<14;loc++){const geo=JSON.parse(g.run(`JSON.stringify(makeTask(${loc},8,${level},99))`));assert.equal(geo.type,'geography');assert.equal(geo.options.find(o=>o.correct).continent,geo.continent);assert.equal(new Set(geo.options.map(o=>o.continent)).size,geo.options.length);}
console.log('PASS: 360 mazes; wall symmetry, bounded routes, full-route validation, animation cancellation; mirror and nest errors; geography; legacy tools and durable discoveries; acquired-only bag.');

const geolearn=setup();geolearn.run('state.started=true;state.sound=false;state.done[0]=8;start(0)');geolearn.click('hint');assert.ok(geolearn.nodes.get('#app').innerHTML.includes('geo-hint'));geolearn.click('answer',geolearn.run('task.options.findIndex(o=>o.correct)'));assert.ok(geolearn.nodes.get('#app').innerHTML.includes('learned-continent'));assert.equal(geolearn.run('rewardNarration()[0]'),geolearn.run('CONTINENTS[task.continent].name'));
for(const [loc,continent] of [[1,0],[2,0],[3,3],[4,2],[5,2],[6,4],[7,1],[8,1],[9,1],[10,2],[11,5]])assert.equal(g.run(`makeTask(${loc},8,1,42).continent`),continent);
assert.equal(g.run('CONTINENTS.length'),6);assert.equal(g.run('Object.keys(TYPE_INFO).length'),24);

// Independently checked language facts and non-trivial interactions for the new stops.
const syllableCounts={kost:1,list:1,strom:1,roh:1,mapa:2,lupa:2,ryba:2,vejce:2,pero:2,lano:2,lopata:3,kapradí:3,kamínek:3,dinosaurus:4};
for(const w of JSON.parse(g.run('JSON.stringify(SYLLABLE_WORDS)'))){assert.equal(w.parts.join(''),w.text);assert.equal(w.parts.length,syllableCounts[w.text]);}
function discoverySetup(type,level=1){const x=setup();x.run(`state.started=true;state.sound=false;state.level=${level};state.done[0]=LOCATIONS[0].types.indexOf('${type}');start(0)`);return x;}
const syll=discoverySetup('syllables');syll.click('syllable-clap');syll.click('syllable-check');assert.equal(syll.run('view'),'task','one clap does not solve a multisyllable word');for(let n=0;n<10;n++)syll.click('syllable-clap');assert.equal(syll.run('session.claps'),6);for(let n=0;n<10;n++)syll.click('syllable-undo');assert.equal(syll.run('session.claps'),0);
const listen=discoverySetup('listening',2);listen.click('listen-pick',listen.run('task.listenOrder[0]'));assert.equal(listen.run('session.listenPicked.length'),0,'must hear instructions before answering');listen.click('listen-check');assert.equal(listen.run('view'),'task');listen.run('session.heard=true;session.listenPicked=[...task.listenOrder].reverse()');if(listen.run('JSON.stringify(session.listenPicked)===JSON.stringify(task.listenOrder)'))listen.run('session.listenPicked[0]=task.listenChoices.find(i=>i!==task.listenOrder[0])');listen.click('listen-check');assert.equal(listen.run('view'),'task');listen.click('listen-undo');assert.equal(listen.run('session.listenPicked.length'),3);
const expectedCells={'nad kost':1,'pod kost':7,'vlevo od kosti':3,'vpravo od kosti':5,'do levého horního rohu':0,'do pravého horního rohu':2,'do levého dolního rohu':6,'do pravého dolního rohu':8};
for(const p of JSON.parse(g.run('JSON.stringify(SPACE_PLACES)')))assert.equal(p.cell,expectedCells[p.phrase]);
for(let level=0;level<3;level++)for(let seed=0;seed<100;seed++){const d=JSON.parse(g.run(`JSON.stringify(makeTask(0,14,${level},${seed}))`));assert.equal(d.moves.length,level+1);assert.equal(new Set(d.moves.map(m=>m.place)).size,d.moves.length);assert.equal(new Set(d.moves.map(m=>m.object)).size,d.moves.length);}
const space=discoverySetup('spatial',2);space.click('space-place',4);assert.equal(space.run('session.spaceDone'),0);space.click('space-place',space.run('SPACE_PLACES[task.moves[0].place].cell'));assert.equal(space.run('session.spaceDone'),1);assert.equal(space.run('total()'),14,'all instructions must be completed');
const puzzle=discoverySetup('puzzle',2);puzzle.click('puzzle-check');assert.equal(puzzle.run('total()'),15);for(let i=0;i<9;i++){puzzle.click('puzzle-pick',i);puzzle.click('puzzle-place',(i+1)%9);}puzzle.click('puzzle-check');assert.equal(puzzle.run('view'),'task','complete but scrambled picture must fail');puzzle.click('puzzle-place',0);assert.equal(puzzle.run('session.puzzleSlots[0]'),null);assert.equal(puzzle.run('session.selectedPiece'),8);puzzle.click('puzzle-place',8);assert.equal(puzzle.run('session.puzzleSlots[8]'),8);assert.equal(puzzle.run('session.selectedPiece'),7);assert.equal(puzzle.run('new Set(session.puzzleSlots.filter(x=>x!==null)).size'),8,'moving and swapping never duplicate a piece');puzzle.click('puzzle-reset');assert.equal(puzzle.run('session.puzzleSlots.filter(x=>x!==null).length'),0);
const trace=discoverySetup('tracing',2);trace.click('trace-check');assert.equal(trace.run('view'),'task');trace.run('updateTrace(...task.tracePoints.at(-1))');assert.equal(trace.run('session.traceIndex'),0,'teleport to the egg cannot solve the path');trace.run('updateTrace(-500,-500)');assert.equal(trace.run('session.traceIndex'),0);trace.run('task.tracePoints.slice(0,25).forEach(p=>updateTrace(...p))');assert.equal(trace.run('session.traceIndex'),24);trace.run('updateTrace(...task.tracePoints[0])');assert.equal(trace.run('session.traceIndex'),24,'backtracking does not erase work');trace.click('trace-check');assert.equal(trace.run('view'),'task');trace.click('trace-reset');assert.equal(trace.run('session.traceIndex'),0);
const team=discoverySetup('teamwork',2);team.click('team-answer',team.run('task.teamRounds[0].choices.findIndex(c=>!c.correct)'));assert.equal(team.run('session.teamRound'),0);team.click('team-answer',team.run('task.teamRounds[0].choices.findIndex(c=>c.correct)'));assert.equal(team.run('session.teamRound'),1);assert.equal(team.run('view'),'task');assert.equal(team.run('total()'),17);
const oldTwelve=setup(JSON.stringify({version:4,started:true,sound:false,level:1,done:Array(14).fill(12),babyPaint:[[5,6]],pendingBaby:55}));assert.equal(oldTwelve.run('hatched()'),56);assert.equal(oldTwelve.run('state.babyPaint.length'),84);assert.equal(oldTwelve.run('Object.keys(TOOLS).filter(hasTool).length'),8);assert.equal(oldTwelve.run('view'),'baby-paint');assert.equal(oldTwelve.run('paintingBaby'),55);assert.equal(oldTwelve.run('state.babyPaint[0][0]'),5);
assert.equal(new Set(JSON.parse(g.run('JSON.stringify(Array.from({length:MAX_BABIES},(_,i)=>babyName(i)))'))).size,84);assert.equal(g.run('babyName(83).includes("undefined")'),false);
console.log('PASS: Czech syllables, mandatory listening, spatial relations, multi-step completion, puzzle swaps, trace teleport rejection, collaboration rounds and preservation of all 56 older hatchlings.');
(async()=>{
 const x=discoverySetup('listening');const played=x.run('playTaskVoice(true)');const length=x.run('task.listenOrder.length+1');
 for(let i=0;i<length;i++){assert.equal(x.run('session.heard'),false);x.run('narratorAudio.onended()');await Promise.resolve();}
 assert.equal(await played,true);assert.equal(x.run('session.heard'),true);
 const interrupted=discoverySetup('listening');const pending=interrupted.run('playTaskVoice(true)');interrupted.click('map');assert.equal(await pending,false);assert.equal(interrupted.run('session.heard'),false,'cancelled narration never unlocks an unheard answer');
 const failed=discoverySetup('listening');failed.run('narratorAudio.reject=true');assert.equal(await failed.run('playTaskVoice(true)'),false);assert.equal(failed.run('session.heard'),false);
 console.log('PASS: listening unlocks only after the entire successful audio queue; navigation and playback failure cannot unlock it.');
})().catch(e=>{console.error(e);process.exitCode=1;});

// Sequential progression: no later location may hide an unfinished earlier task.
const gates=setup();gates.run('state.started=true;state.sound=false;state.done[0]=17;map()');
assert.equal(gates.run('unlocked(1)'),false);assert.equal(gates.run('hasTool("pick")'),false,'unfinished locations cannot award new equipment');
gates.click('start',1);assert.equal(gates.run('view'),'locked');assert.ok(gates.nodes.get('#app').innerHTML.includes('17 / 18 úkolů'));assert.ok(gates.nodes.get('#app').innerHTML.includes('Tábor objevitelů'));
gates.click('route',1);assert.equal(gates.run('task.loc'),0);assert.equal(gates.run('task.step'),17);
gates.run('state.done[0]=18');assert.equal(gates.run('unlocked(1)'),true);assert.equal(gates.run('unlocked(2)'),false);
gates.run('state.done[0]=6;state.done[1]=18;state.last=1');assert.equal(gates.run('unlocked(2)'),false,'a completed immediate predecessor cannot hide an older gap');gates.click('route',13);assert.equal(gates.run('task.loc'),0);assert.equal(gates.run('task.step'),6);assert.equal(gates.run('state.done[1]'),18,'old progress is preserved');
// Mid-location colour reward: retain its origin even if last visited location changes.
const origin=setup();origin.run('state.started=true;state.sound=false;state.done[0]=18;state.done[1]=2;start(1)');origin.click('answer',origin.run('task.options.findIndex(o=>o.correct)'));
assert.equal(origin.run('state.pendingBabyLoc'),1);origin.run('state.last=0;save()');
const originReload=setup(origin.saved());assert.equal(originReload.run('view'),'baby-paint');originReload.click('baby-colour',2);originReload.click('baby-part',1);originReload.click('baby-colour',4);originReload.click('baby-finish');assert.equal(originReload.run('view'),'task');assert.equal(originReload.run('task.loc'),1);assert.equal(originReload.run('task.step'),3);assert.equal(originReload.run('state.pendingBabyLoc'),null);const once=originReload.run('total()');originReload.click('baby-finish');assert.equal(originReload.run('total()'),once,'duplicate finish cannot skip another task');assert.equal(originReload.run('task.step'),3);
// The final hatchling of a location returns to the map and unlocks exactly the next site.
const end=setup(JSON.stringify({version:4,started:true,sound:false,level:1,done:[18,...Array(13).fill(0)],pendingBaby:5,pendingBabyLoc:0,last:0}));end.click('baby-colour',0);end.click('baby-part',1);end.click('baby-colour',1);assert.ok(end.nodes.get('#app').innerHTML.includes('Hotovo, na mapu'));end.click('baby-finish');assert.equal(end.run('view'),'map');assert.equal(end.run('unlocked(1)'),true);assert.equal(end.run('unlocked(2)'),false);
// Legacy pending rewards still resume; optional nursery repainting does not resume a stale session.
const oldReward=setup(JSON.stringify({version:4,started:true,sound:false,level:1,done:[18,3,...Array(12).fill(0)],pendingBaby:6,last:1}));oldReward.click('baby-colour',0);oldReward.click('baby-part',1);oldReward.click('baby-colour',1);oldReward.click('baby-finish');assert.equal(oldReward.run('task.loc'),1);assert.equal(oldReward.run('task.step'),3);oldReward.click('nursery');oldReward.click('baby-open',0);oldReward.click('baby-colour',2);oldReward.click('baby-part',1);oldReward.click('baby-colour',3);oldReward.click('baby-finish');assert.equal(oldReward.run('view'),'nursery');assert.equal(oldReward.run('state.done[1]'),3);
const holeReward=setup(JSON.stringify({version:4,started:true,sound:false,level:1,done:[12,6,...Array(12).fill(0)],pendingBaby:5,last:1}));holeReward.click('baby-colour',0);holeReward.click('baby-part',1);holeReward.click('baby-colour',1);holeReward.click('baby-finish');assert.equal(holeReward.run('task.loc'),0);assert.equal(holeReward.run('task.step'),12);
const priority=setup(toolSave);priority.click('map');priority.click('baby-open',1);assert.equal(priority.run('view'),'tool-reward');priority.click('tool-collect');assert.equal(priority.run('view'),'baby-paint');priority.click('baby-colour',0);priority.click('baby-part',1);priority.click('baby-colour',1);priority.click('baby-finish');assert.equal(priority.run('view'),'task');assert.equal(priority.run('task.step'),6);
(async()=>{const imported=setup();await imported.run(`importProgress({size:1000,text:async()=>${JSON.stringify(origin.saved())}})`);imported.click('start',0);assert.equal(imported.run('view'),'baby-paint');imported.click('baby-colour',3);imported.click('baby-part',1);imported.click('baby-colour',4);imported.click('baby-finish');assert.equal(imported.run('task.loc'),1);assert.equal(imported.run('task.step'),3);console.log('PASS: sequential site gates; all colouring rewards continue locally; final reward returns to map; durable origin, import, legacy gaps, nursery repainting and tool priority.');})().catch(e=>{console.error(e);process.exitCode=1;});

// Edition 5.2: tool ownership is a durable reward, never an access key.
const sixth=setup();sixth.run('state.started=true;state.sound=false;state.done[0]=5;start(0)');
sixth.click('answer',sixth.run('task.options.findIndex(o=>o.correct)'));
assert.equal(sixth.run('state.done[0]'),6);assert.equal(sixth.run('view'),'reward');assert.equal(sixth.run('hasTool("pick")'),false);assert.equal(sixth.run('state.pendingTool'),null);assert.equal(sixth.run('unlocked(1)'),false);
const sixthReload=setup(sixth.saved());assert.equal(sixthReload.run('hasTool("pick")'),false,'new saves must not migrate to an old six-task reward');sixthReload.click('baby-colour',0);sixthReload.click('baby-part',1);sixthReload.click('baby-colour',1);sixthReload.click('baby-finish');assert.equal(sixthReload.run('task.step'),6);sixthReload.click('bag');assert.ok(!sixthReload.nodes.get('#app').innerHTML.includes('tool-earned'));assert.ok(!sixthReload.nodes.get('#app').innerHTML.includes('data-action="start"'));
const finalTool=setup();finalTool.run('state.started=true;state.sound=false;state.done[0]=17;start(0)');
const finalRounds=JSON.parse(finalTool.run('JSON.stringify(task.teamRounds)'));finalRounds.forEach(r=>finalTool.click('team-answer',r.choices.findIndex(o=>o.correct)));
assert.equal(finalTool.run('view'),'tool-reward');assert.equal(finalTool.run('state.pendingTool'),'pick');assert.equal(finalTool.run('state.earnedTools.length'),1);assert.ok(finalTool.nodes.get('#app').innerHTML.includes('18/18'));assert.ok(!finalTool.nodes.get('#app').innerHTML.includes('Údolí tří rohů'));assert.equal(finalTool.run('toolRewardNarration()[0]'),finalTool.run('NARRATION.toolEarned'));
const finalReload=setup(finalTool.saved());assert.equal(finalReload.run('view'),'tool-reward');finalReload.click('tool-collect');assert.equal(finalReload.run('view'),'baby-paint');finalReload.click('baby-colour',3);finalReload.click('baby-part',1);finalReload.click('baby-colour',5);finalReload.click('baby-finish');assert.equal(finalReload.run('view'),'map');assert.equal(finalReload.run('unlocked(1)'),true);assert.equal(finalReload.run('unlocked(2)'),false);finalReload.click('bag');assert.ok(!finalReload.nodes.get('#app').innerHTML.includes('data-action="start"'));assert.equal(finalReload.run('state.earnedTools.length'),1);
const kept=setup(toolSave);kept.click('tool-collect');kept.run('save()');const keptReload=setup(kept.saved());assert.equal(keptReload.run('hasTool("pick")'),true);assert.equal(keptReload.run('unlocked(1)'),false);keptReload.run('state.pendingBaby=null;state.pendingBabyLoc=null;state.done[0]=17;start(0)');JSON.parse(keptReload.run('JSON.stringify(task.teamRounds)')).forEach(r=>keptReload.click('team-answer',r.choices.findIndex(o=>o.correct)));assert.equal(keptReload.run('view'),'reward','legacy item is not awarded a second time');assert.equal(keptReload.run('state.earnedTools.length'),1);
const bogusTools=setup(JSON.stringify({version:4,started:true,sound:false,level:1,done:[6,...Array(13).fill(0)],earnedTools:['pick','pick','constructor','unknown'],pendingTool:'constructor'}));assert.equal(bogusTools.run('state.earnedTools.join()'),'pick');assert.equal(bogusTools.run('state.pendingTool'),null);assert.equal(bogusTools.run('unlocked(1)'),false);
(async()=>{const imported=setup();await imported.run(`importProgress({size:1000,text:async()=>${JSON.stringify(sixth.saved())}})`);assert.equal(imported.run('hasTool("pick")'),false);await imported.run(`importProgress({size:1000,text:async()=>${JSON.stringify(toolSave)}})`);assert.equal(imported.run('hasTool("pick")'),true);assert.equal(imported.run('unlocked(1)'),false);console.log('PASS: equipment awarded only after 18 tasks; no early reward after reload/import; legacy inventory retained without access, duplicates or misleading travel buttons; final equipment/colour/map flow.');})().catch(e=>{console.error(e);process.exitCode=1;});
