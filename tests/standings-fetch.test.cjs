const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../standings-rules.js'),'utf8');
for(const endpoint of ['/public-api/russian-cup/api/data','/functions/v1/russian-cup/api/data']){
 test(`cumulative standings fetch includes previous tour: ${endpoint}`,async()=>{
  const calls=[];
  const stages=[{id:1,sort_order:1},{id:2,sort_order:2}];
  const window={location:{href:'https://tournamentu16.ru/'},fetch:async input=>{
   const u=new URL(String(input),'https://tournamentu16.ru');calls.push(u);
   const id=Number(u.searchParams.get('stage_id'));
   return new Response(JSON.stringify({stage:stages[id-1],stages,matches:[{id,stage_id:id}]}));
  }};
  vm.runInNewContext(source,{window,URL,Response,Headers,console});
  const response=await window.fetch(endpoint+'?stage_id=2&tournament_slug=cup');
  const data=await response.json();
  assert.deepEqual(data.all_matches.map(x=>x.id),[1,2]);
  assert.deepEqual(data.matches.map(x=>x.id),[2]);
  assert.equal(calls.length,2);
  assert.equal(calls[1].pathname,endpoint);
  assert.equal(calls[1].searchParams.get('tournament_slug'),'cup');
 });
}
