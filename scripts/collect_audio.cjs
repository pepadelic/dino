const fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto');
const root=path.join(__dirname,'..'),ctx=vm.createContext({});
vm.runInContext(['art.js','content.js','narrations.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n'),ctx);
const run=s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',ctx)),entries=new Map();
function add(text,lang='cs-CZ'){if(!text)return;const key=lang+'|'+text.trim().replace(/\s+/g,' ');if(entries.has(key))return;const id=crypto.createHash('sha256').update(lang==='cs-CZ'?key+'|Emma-playful-v1':key).digest('hex').slice(0,16);entries.set(key,{key,text:lang==='cs-CZ'&&/^[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]+$/.test(text)?text.toLocaleLowerCase('cs'):text,lang,voice:lang==='cs-CZ'?'en-US-EmmaMultilingualNeural':'en-GB-SoniaNeural',rate:lang==='cs-CZ'?'+0%':'-12%',pitch:lang==='cs-CZ'?'+2Hz':'+0Hz',file:'assets/audio/'+id+'.mp3'});}
Object.values(run('NARRATION')).forEach(s=>add(s));Object.values(run('SPOKEN_TASKS')).forEach(s=>add(s));
run('Object.values(TYPE_INFO).map(x=>x[2])').forEach(s=>add(s));
run('LOCATIONS').forEach(l=>{add(l.story);add(l.fact)});
run('Object.values(TOOLS)').forEach(t=>{add(t.name+'.');add(t.use);add(t.english,'en-GB')});
run('NATURE').forEach(q=>{add(q.q);add(q.fact);[q.a,...q.no].forEach(x=>add(x[1]))});
run('STORIES').forEach(s=>add(s.fact));
run('WORDS').forEach(w=>{add(w[0]);add('Řekni si: '+w[0].toLocaleLowerCase('cs')+'. Které písmenko slyšíš?');add(w[2],'en-GB')});
run('PAL').forEach(c=>{add('Barva: '+c.cs+'.');add(c.en,'en-GB')});
['kruh','trojúhelník','čtverec'].forEach(s=>add('Tvar: '+s+'.'));['malý','velký'].forEach(s=>add('Velikost: '+s+'.'));
for(let l=0;l<14;l++)for(let step=0;step<6;step++)for(let level=0;level<3;level++)for(let seed=0;seed<30;seed++){let t=run(`makeTask(${l},${step},${level},${seed})`);if(t.scenario)add(t.scenario);add(t.fact);if(t.hint)add(t.hint);add(t.word[0],'en-GB');}
const previous=new Map(JSON.parse(fs.readFileSync(path.join(root,'assets/audio/manifest.json'),'utf8')).map(e=>[e.file,e]));const manifest=[...entries.values()].map(e=>({...previous.get(e.file),...e}));fs.writeFileSync(path.join(root,'assets/audio/manifest.json'),JSON.stringify(manifest,null,2));console.log('Narration clips:',manifest.length,'Czech:',manifest.filter(e=>e.lang==='cs-CZ').length,'English:',manifest.filter(e=>e.lang!=='cs-CZ').length);
