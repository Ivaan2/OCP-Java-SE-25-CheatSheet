const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const run = vm.createContext({console,assert,location:{hash:''},innerWidth:1280,matchMedia:()=>({addEventListener(){}}),
  document:{querySelector:()=>({focus(){},close(){},addEventListener(){}}),addEventListener(){},documentElement:{classList:{toggle(){}}}},
  localStorage:{getItem(){},setItem(){}},window:{addEventListener(){},scrollTo(){}},setInterval(){}});
for(const f of ['content','history','icons','app'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),run);
vm.runInContext(`
assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
for(const q of bank){
  assert.ok(topic(q.topic)&&q.options.length===4&&q.why);
  assert.match(q.key,/^(?=.)A?B?C?D?$/);
}
for(const t of topics)assert.ok(bank.filter(q=>q.topic===t.id).length>=4);
assert.equal(sum(archive.map(count)).join('/'),'49/98');
assert.equal(archive.map(score).join(','),'70,45,63,30,50,44,60,80,20,40');
assert.equal(rank(summary(all()))[0].id,4);
assert.equal(summary(all())[9].value,null);
assert.equal(sum(selectSessions('weekly').map(count)).join('/'),'32/69');
for (const mode of ['learn','exam']) {
  setupMode=mode;start(false);
  assert.equal(session.ids.length,10);
  assert.equal(new Set(session.ids).size,10);
  session.ids.forEach(id=>session.answers[id]=question(id).key);
  session.answers[session.ids[0]]='';
  finish(false);if(mode==='learn'){attempts[0].time-=1000;attempts[0].id='local-'+attempts[0].time;}
  assert.equal(score(attempts.at(-1)),90);
}
assert.equal(missed().length,2);
assert.equal(merge({version:1,attempts}),0);
assert.throws(()=>merge({version:1,attempts:[{mode:'exam',time:1,duration:20,answers:{bad:'A'}}]}));
const item=externalRecord("2026-12-20",21,{4:[2,3]});
assert.equal(merge({version:1,attempts:[item]}),1);
assert.equal(merge({version:1,attempts:[item]}),0);
assert.throws(()=>externalRecord("2026-12-20",22,{undefined:[1,1]}));
assert.throws(()=>externalRecord("2026-12-20",22,{4:[4,3]}));
console.log('Datos, banco, selección, puntuación e importación correctos');
`,run);
