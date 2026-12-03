const fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto');
const root=path.join(__dirname,'..'),ctx=vm.createContext({});
vm.runInContext(['art.js','content.js','narrations.js','adventure.js','discovery.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n'),ctx);
const run=s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',ctx)),entries=new Map();
// Czech narration must use a Czech-native voice. English vocabulary has its own voice.
const voices={
 'cs-CZ':{voice:'cs-CZ-VlastaNeural',rate:'+0%',pitch:'+4Hz'},
 'en-GB':{voice:'en-GB-SoniaNeural',rate:'-12%',pitch:'+0Hz'}
};
function add(text,lang='cs-CZ'){
 if(!text)return;
 const key=lang+'|'+text.trim().replace(/\s+/g,' ');
 if(entries.has(key))return;
 const config=voices[lang];
 if(!config||!config.voice.startsWith(lang+'-'))throw new Error('Voice must match narration language: '+lang);
 // Include Czech voice settings in asset identity so cached recordings cannot keep an old accent.
 // Preserve existing English filenames: their voice and settings have not changed.
 const identity=lang==='cs-CZ'?key+'|'+JSON.stringify(config):key;
 const id=crypto.createHash('sha256').update(identity).digest('hex').slice(0,16);
 entries.set(key,{key,text:lang==='cs-CZ'&&/^[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]+$/.test(text)?text.toLocaleLowerCase('cs'):text,lang,...config,file:'assets/audio/'+id+'.mp3'});
}
Object.values(run('NARRATION')).forEach(s=>add(s));Object.values(run('SPOKEN_TASKS')).forEach(s=>add(s));
run('Object.values(TYPE_INFO).map(x=>x[2])').forEach(s=>add(s));
run('LOCATIONS').forEach(l=>{add(l.story);add(l.fact)});
run('Object.values(TOOLS)').forEach(t=>{add(t.name+'.');add(t.use);add(t.english,'en-GB')});
run('NATURE').forEach(q=>{add(q.q);add(q.fact);[q.a,...q.no].forEach(x=>add(x[1]))});
run('Object.values(TOOL_GUIDE)').forEach(t=>add(t.short));
run('CONTINENTS').forEach(c=>{add(c.name);add(c.fact);add('Najdi na mapě: '+c.name+'.')});
run('STORIES').forEach(s=>add(s.fact));
run('ENGLISH_WORDS').forEach(w=>add(w.en,'en-GB'));
for(const noun of ['egg','fish'])for(let color=0;color<4;color++)for(const count of [1,2,3])add(run(`englishPhrase({noun:'${noun}',color:${color},count:${count}})`),'en-GB');
run('WORDS').forEach(w=>{add(w[0]);add('Řekni si: '+w[0].toLocaleLowerCase('cs')+'. Které písmenko slyšíš?');add(w[2],'en-GB')});
run('PAL').forEach(c=>{add('Barva: '+c.cs+'.');add(c.en,'en-GB')});
['kruh','trojúhelník','čtverec'].forEach(s=>add('Tvar: '+s+'.'));['malý','velký'].forEach(s=>add('Velikost: '+s+'.'));
for(let l=0;l<14;l++)for(let step=0;step<run('SITE_STEPS');step++)for(let level=0;level<3;level++)for(let seed=0;seed<30;seed++){let t=run(`makeTask(${l},${step},${level},${seed})`);if(t.scenario)add(t.scenario);add(t.fact);if(t.hint)add(t.hint);add(t.word[0],'en-GB');}
run('SYLLABLE_WORDS').forEach(w=>add(w.text));
run('LISTEN_OBJECTS').forEach(w=>add(w.text));
run('SPACE_OBJECTS').forEach((w,object)=>run('SPACE_PLACES').forEach((p,place)=>add(run(`spacePrompt({object:${object},place:${place}})`))));
run('TEAM_STORIES').forEach(s=>{add(s.question);add(s.fact);s.answers.forEach(a=>add(a[1]));});
const previous=new Map(JSON.parse(fs.readFileSync(path.join(root,'assets/audio/manifest.json'),'utf8')).map(e=>[e.file,e]));const manifest=[...entries.values()].map(e=>({...previous.get(e.file),...e}));fs.writeFileSync(path.join(root,'assets/audio/manifest.json'),JSON.stringify(manifest,null,2));console.log('Narration clips:',manifest.length,'Czech:',manifest.filter(e=>e.lang==='cs-CZ').length,'English:',manifest.filter(e=>e.lang!=='cs-CZ').length);
