(function(root){
'use strict';
const LOGOS={'Динамо Москва':'https://drive.google.com/thumbnail?id=1I3KuJZEajmksDKtoBsdj4h_75fU0e_KY&sz=w512','МАХ':'https://drive.google.com/thumbnail?id=1Veii4NYgKc06nRtxKmCRQv1YCE164YZP&sz=w512','Торпедо':'https://drive.google.com/thumbnail?id=17NYLCFaSrX6q4g0T7jhBnmidrI1JzKl9&sz=w512','Локомотив':'https://drive.google.com/thumbnail?id=1D6wJnaawN4kMt-1ZWTSvf-trYkslzyKi&sz=w512','Авангард':'https://drive.google.com/thumbnail?id=1y6CZfZSXYDVqCAjOvv6xB_7Fwu1AQwvn&sz=w512','Локомотив 2004':'https://drive.google.com/thumbnail?id=1sq7UHtBq_xiexekxmzWawF3yVTaEl-J-&sz=w512','Крылья Советов':'https://drive.google.com/thumbnail?id=1n6ViHZhkRvq_R_Ul1PEHnFnX7HVNk6-p&sz=w512','Сибирь':'https://drive.google.com/thumbnail?id=1Xul8VXC7juk2NHQfb28Cl9Jt_Kj0Obw-&sz=w512','СКА-Стрельна':'https://drive.google.com/thumbnail?id=1DH_sKpyVZsh6vnt8Q1_ovBpDuVkPHrNh&sz=w512','Трактор':'https://drive.google.com/thumbnail?id=1qWTRWy-p36RDSMlAy4AqA60PrrUTaczd&sz=w512','Ак Барс':'https://drive.google.com/thumbnail?id=1I09r6XwD-9L4r5ojPGKCHsJ5WGUyOFy1&sz=w512','Спартак':'https://drive.google.com/thumbnail?id=19kJ3uz-yyb1Z2y8qvRbFwuw_2kjUUD2f&sz=w512','Динамо СПБ':'https://drive.google.com/thumbnail?id=1x4KaAFMJ_qfmi26oVjnsc-huKpWtqBbh&sz=w512','Динамо-Джуниверс':'https://drive.google.com/thumbnail?id=1HTqvh6fg5ZzOLFwOtY62zucjnRZyOXmu&sz=w512','АКМ':'https://drive.google.com/thumbnail?id=1NmPj1OwI3C1yuNmgt2XX57HbEiiDauB7&sz=w512','ЦСКА':'https://drive.google.com/thumbnail?id=1bT6o4afTqonyA05keLbe_nfQ78sAmNda&sz=w512','Армия СКА':'https://drive.google.com/thumbnail?id=14XZX2FRyR5x_aVkU2SMLhW-Emk0RUkTo&sz=w512','Нефтехимик':'https://drive.google.com/thumbnail?id=1csEdtjesEvgAFSsfnfhmWUnUE23Tnqeg&sz=w512','Северсталь':'https://drive.google.com/thumbnail?id=10xBTOFy_ps1G3LNaHV3WpbQkuZ74pjRn&sz=w512','Красная Машина Юниор':'https://drive.google.com/thumbnail?id=1qATM0WxWDCgYfemDQvhdy30Ub0sWSWWV&sz=w512'};
const GOLD_SLOTS=8,SILVER_SLOTS=12,WITHDRAWN=new Set([15]);
const relevant=m=>Number(m.stage_id)>0;
const includes=(m,id)=>Number(m.home_team_id)===Number(id)||Number(m.away_team_id)===Number(id);
const same=(a,b)=>Number(a)===Number(b);
function buildModel(stagePayloads, stages, standings, plannedThird){
  const payloads=stagePayloads.slice().sort((a,b)=>Number(a.stage.sort_order)-Number(b.stage.sort_order));
  const latest=payloads.at(-1),byId=new Map();
  if(!latest||!latest.teams?.length||!latest.settings)throw Error('Не найдена общая таблица');
  const orders=new Map(stages.map(s=>[Number(s.id),Number(s.sort_order)]));
  for(const payload of payloads)for(const m of payload.matches||[]){
    const id=Number(m.stage_id??payload.stage.id);
    if((orders.get(id)??Number(payload.stage.sort_order))<=3)byId.set(String(m.id??id+':'+m.game_no),{...m,stage_id:id});
  }
  const matches=[...byId.values()];
  const rows=standings.overall({...latest,stages,all_matches:matches}).map(r=>{
    const team=latest.teams.find(t=>same(t.id,r.team_id));
    const perTour=[1,2,3].map(n=>standings.stats(team,null,matches.filter(m=>orders.get(Number(m.stage_id))===n),latest.settings).pts);
    return {...r,teamData:team,perTour,withdrawn:WITHDRAWN.has(Number(r.team_id))||Boolean(team?.is_disqualified)};
  });
  const excluded=rows.filter(r=>r.withdrawn);
  const active=rows.filter(r=>!r.withdrawn).map((r,i)=>({...r,projection:i+1}));
  const gold=active.slice(0,GOLD_SLOTS),silver=active.slice(GOLD_SLOTS,GOLD_SLOTS+SILVER_SLOTS);
  const third=matches.filter(m=>orders.get(Number(m.stage_id))===3);
  const thirdDone=third.filter(standings.done).length, thirdPlanned=Math.max(third.length,plannedThird||0);
  const pending=third.filter(standings.isPendingTechnical).length;
  const hasThird=payloads.some(p=>Number(p.stage.sort_order)===3);
  const hasAllPrior=[1,2].every(n=>payloads.some(p=>Number(p.stage.sort_order)===n));
  const boundaryTie=!!(gold.at(-1)&&silver[0]&&gold.at(-1).unresolved&&silver[0].unresolved&&gold.at(-1).pts===silver[0].pts);
  return {rows,active,gold,silver,excluded,thirdDone,thirdPlanned,pending,hasThird,hasAllPrior,boundaryTie,cutoff:gold.at(-1)?.pts??null,complete:hasThird&&thirdPlanned>0&&thirdDone>=thirdPlanned};
}
if(typeof module==='object'&&module.exports){module.exports={buildModel};return}
const $=s=>document.querySelector(s),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const API='/public-api/russian-cup',rawFetch=root.cupFinalFetch||root.fetch.bind(root),REG=root.CupStandings;
let model=null,loading=false,lastLoad=0;
const teamUrl=t=>'/team.html?team='+encodeURIComponent(t.id);
function logo(t,style=''){
  const url=t.logo_url||LOGOS[t.name]||'';
  return /^https:\/\//.test(url)||url.startsWith('/')?'<img '+(style?'class="'+style+'" ':'')+'loading="lazy" src="'+esc(url)+'" alt="">':'<span class="logo-fallback">'+esc(t.name.slice(0,2).toUpperCase())+'</span>';
}
function formatTime(d){return new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(d)+' МСК'}
async function get(path){
  try{const response=await rawFetch(API+path,{cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);const data=await response.json();if(data?.ok===false)throw Error(data.error||'Ошибка API');return {data,fallback:Boolean(data.fallback)}}
  catch(error){if(!root.CupFallback)throw error;return {data:await root.CupFallback.request(path),fallback:true}}
}
function teamRow(r){
  const t=r.teamData,selected=String($('#teamPicker').value)===String(t.id);
  return '<tr data-team-id="'+Number(t.id)+'" class="'+(selected?'selected':'')+'"><td class="rank">'+r.projection+(r.unresolved?'*':'')+'</td><td class="team"><a class="team-link" href="'+teamUrl(t)+'">'+logo(t)+'<span><strong>'+esc(t.name)+'</strong><small>Общая таблица: '+r.place+'-е место</small></span></a></td>'+r.perTour.map((p,i)=>'<td class="'+(i===2?'tour3':'tour-cell')+'">'+p+'</td>').join('')+'<td class="points">'+r.pts+'</td></tr>';
}
function panel(rows,kind){
  const gold=kind==='gold',capacity=gold?GOLD_SLOTS:SILVER_SLOTS,start=gold?1:9,label=gold?'Золотой финал':'Серебряный финал';
  const empty=Array.from({length:Math.max(0,capacity-rows.length)},(_,i)=>'<tr class="vacancy"><td class="rank">'+(start+rows.length+i)+'</td><td class="team" colspan="4">Место не определено</td><td>—</td></tr>').join('');
  const foot=gold?'<strong>Граница на данный момент: '+(model.cutoff??'—')+' очк.</strong> · '+(model.boundaryTie?'на границе не разрешено равенство показателей.':'8-е место среди продолжающих участие команд.'): 'Места с 9-го по 20-е по регламенту. '+(rows.length<capacity?'Оставшееся место ожидает решения ФХР.':'');
  return '<article class="target '+kind+'"><header class="target-head"><div class="target-kicker"><span>'+(gold?'МЕСТА 1–8':'МЕСТА 9–20')+'</span><span class="target-counter">'+rows.length+' / '+capacity+'</span></div><h2>'+label+'</h2><p>'+(gold?'8 команд по регламенту · апрель 2027':'12 команд по регламенту · апрель 2027')+'</p></header><table class="team-table" aria-label="'+label+'"><thead><tr><th scope="col" title="Место в прогнозе">№</th><th scope="col" class="team">Команда</th><th scope="col" class="metric" title="Очки в первом туре">1 тур</th><th scope="col" class="metric" title="Очки во втором туре и стыковых играх">2 тур</th><th scope="col" class="metric" title="Очки в третьем туре и стыковых играх">3 тур</th><th scope="col" class="points" title="Очки за три тура">Очки</th></tr></thead><tbody>'+rows.map(teamRow).join('')+empty+'</tbody></table><div class="panel-foot">'+foot+'</div></article>';
}
function route(){
  if(!model)return;
  const id=Number($('#teamPicker').value),r=model.active.find(x=>same(x.team_id,id)),ex=model.excluded.find(x=>same(x.team_id,id)),box=$('#teamRoute');
  document.querySelectorAll('[data-team-id]').forEach(tr=>tr.classList.toggle('selected',Number(tr.dataset.teamId)===id));
  if(ex){const why=WITHDRAWN.has(id)?'Снялся с турнира':'Дисквалифицирован';box.innerHTML=logo(ex.teamData)+'<div><strong>'+esc(ex.team)+' · '+why+'</strong><small>'+ex.pts+' очк. · '+ex.place+'-е место в общей таблице · вне прогноза финалов.</small></div><a href="'+teamUrl(ex.teamData)+'">Команда ↗</a>';return}
  if(!r){box.textContent='Выберите команду, чтобы увидеть её положение относительно границы золотого финала.';return}
  const gold=r.projection<=GOLD_SLOTS,delta=r.pts-(model.cutoff??r.pts),zone=gold?'Золотой финал':'Серебряный финал';
  let gap=delta>0?'На '+delta+' очк. выше текущей границы золота':delta<0?'До текущей границы золота — '+(-delta)+' очк.':'На границе золота или равенство по очкам';
  const tech=model.pending&&model.hasThird?' Очки за ожидающие начисления технические результаты пока не включены.':'';
  box.innerHTML=logo(r.teamData)+'<div><strong>'+esc(r.team)+' · <span class="'+(gold?'gold-text':'silver-text')+'">'+zone+' (прогноз)</span></strong><small>'+r.projection+'-е место среди продолжающих участие · '+r.pts+' очк. · '+gap+'.'+tech+'</small></div><a href="'+teamUrl(r.teamData)+'">Команда ↗</a>';
}
function render(next,notice){
  const old=$('#teamPicker').value;
  model=next;
  $('#teamPicker').innerHTML='<option value="">Все команды</option>'+model.rows.slice().sort((a,b)=>a.team.localeCompare(b.team,'ru')).map(r=>'<option value="'+Number(r.team_id)+'">'+esc(r.team)+(r.withdrawn?' — вне прогноза':'')+'</option>').join('');
  if([...$('#teamPicker').options].some(o=>o.value===old))$('#teamPicker').value=old;
  $('#pathGrid').innerHTML=panel(model.gold,'gold')+panel(model.silver,'silver');
  $('#loading').hidden=true;
  const pct=model.thirdPlanned?Math.min(100,Math.round(model.thirdDone/model.thirdPlanned*100)):0;
  $('#progressCount').textContent=model.hasThird?model.thirdDone+' / '+model.thirdPlanned+' результатов учтено':'Данные 3-го тура недоступны';
  $('#progressBar').style.width=pct+'%';$('#progressTrack').setAttribute('aria-valuenow',String(pct));
  $('#stageStatus').textContent=model.complete?'Отборочные матчи завершены · ждём подтверждения ФХР':'Предварительное распределение';
  $('#updated').textContent=notice?'Отображаются последние доступные данные':'Обновлено: '+formatTime(new Date());
  const warning=$('#warning'),notes=[];
  if(notice)notes.push(notice);
  if(model.pending)notes.push('Технические результаты матчей АКМ учтутся в очках после начисления 5 января.');
  if(model.boundaryTie||model.active.some(r=>r.unresolved))notes.push('* Место предварительное: сохраняется равенство по всем применимым дополнительным показателям.');
  warning.hidden=!notes.length;warning.textContent=notes.join(' ');
  const out=$('#withdrawn'),withdrawn=model.excluded.find(r=>WITHDRAWN.has(Number(r.team_id)));
  out.hidden=!withdrawn;
  if(withdrawn)out.innerHTML=logo(withdrawn.teamData)+'<span><strong>'+esc(withdrawn.team)+' · снялся с турнира</strong>Из распределения в финалы исключён только для прогноза.</span><span>'+withdrawn.place+'-е место в общей таблице · '+withdrawn.pts+' очк.</span>';
  route();
}
async function load(){
  if(loading)return;loading=true;$('#refresh').disabled=true;
  try{
    const c=await get('/api/catalog'),catalog=c.data,tournament=catalog.tournaments.find(t=>t.slug==='kubok-rossii-2026-27')||catalog.tournaments[0];
    if(!tournament)throw Error('Турнир не найден');
    const stages=catalog.stages.filter(s=>same(s.tournament_id,tournament.id)&&Number(s.sort_order)>=1&&Number(s.sort_order)<=3).sort((a,b)=>a.sort_order-b.sort_order);
    const fetched=await Promise.all(stages.map(async s=>{try{return await get('/api/data?tournament_slug='+encodeURIComponent(tournament.slug)+'&stage_id='+s.id)}catch(e){return null}}));
    const usable=fetched.filter(x=>x?.data?.stage&&Array.isArray(x.data.matches)&&Array.isArray(x.data.teams));
    const next=buildModel(usable.map(x=>x.data),stages,REG,root.CupThirdCalendar?.fixtures()?.length||50);
    if(!next.hasAllPrior)throw Error('Доступны не все отборочные туры');
    const fallback=Boolean(c.fallback||usable.some(x=>x.fallback)||!next.hasThird||usable.length!==stages.length);
    if(fallback&&model?.hasThird&&(!next.hasThird||next.thirdDone<model.thirdDone))throw Error('Часть актуальных результатов недоступна');
    render(next,fallback?'Часть данных недоступна; показаны последние доступные результаты. Составы могут измениться.':'');
    lastLoad=Date.now();
  }catch(e){
    $('#warning').hidden=false;$('#warning').textContent=model?'Не удалось обновить результаты. Сохранены предыдущие данные.':'Не удалось загрузить результаты. Нажмите «Обновить», чтобы попробовать снова.';
    if(!model){$('#loading').textContent='Таблица временно недоступна';$('#updated').textContent='Ошибка загрузки'}
  }finally{loading=false;$('#refresh').disabled=false}
}
$('#teamPicker').addEventListener('change',route);
$('#refresh').addEventListener('click',load);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastLoad>60000)load()});
setInterval(()=>{if(!document.hidden)load()},300000);
load();
})(typeof window!=='undefined'?window:globalThis);
