(function(root){
  'use strict';

  const TECH_TYPES=new Set(['INELIGIBLE_PLAYER','NO_SHOW','DISCIPLINARY','OTHER']);
  const same=(a,b)=>String(a)===String(b);
  const hasNumericScore=m=>Number.isInteger(m?.home_score)&&Number.isInteger(m?.away_score)&&m.home_score!==m.away_score;
  const technicalType=m=>TECH_TYPES.has(String(m?.technical_result_type||'').toUpperCase())?String(m.technical_result_type).toUpperCase():'NONE';
  const isTechnical=m=>technicalType(m)!=='NONE'&&m?.technical_winner_team_id!==null&&m?.technical_winner_team_id!==undefined;
  // AKM withdrew before Tour 3. Display the four decisions now; official points
  // are not counted until the guarded database job activates them on January 5.
  const AKM_WITHDRAWAL=Object.freeze({104:[15,3,3],106:[15,13,13],111:[5,15,5],109:[9,15,9]});
  const pendingTechnicalWinner=m=>{
    const row=AKM_WITHDRAWAL[Number(m?.id)];
    if(!row||isTechnical(m)||technicalType(m)!=='NONE'||hasNumericScore(m)||(m.stage_id!=null&&Number(m.stage_id)!==4))return null;
    const home=Number(m.home_team_id??m.home_team?.id),away=Number(m.away_team_id??m.away_team?.id);
    return home===row[0]&&away===row[1]&&m.home_score==null&&m.away_score==null?row[2]:null;
  };
  const isPendingTechnical=m=>pendingTechnicalWinner(m)!==null;
  const hasTechnicalDecision=m=>isTechnical(m)||isPendingTechnical(m);
  const displayWinnerId=m=>isTechnical(m)?m.technical_winner_team_id:pendingTechnicalWinner(m);
  const displayTechnicalScore=m=>same(displayWinnerId(m),m.home_team_id??m.home_team?.id)?'+:-':'-:+';
  // An in-progress FHR match may already have a non-draw score. Do not award points until FINAL.
  const done=m=>{
    if(isTechnical(m))return true;
    if(!hasNumericScore(m))return false;
    const state=String(m?.fhr_live_state||'').toUpperCase();
    if(state==='FINAL'||m?.fhr_live_final_at)return true;
    if(state==='WATCHING'||(m?.fhr_live_started_at&&!m?.fhr_live_final_at))return false;
    if(m?.protocol_last_good_payload?.final===false)return false;
    return true; // Legacy and manually entered results without FHR live tracking
  };
  const finish=m=>isTechnical(m)?'REG':(m?.finish_type==='OT'||m?.finish_type==='SO'?m.finish_type:'REG');
  const winnerId=m=>isTechnical(m)?m.technical_winner_team_id:(hasNumericScore(m)?(m.home_score>m.away_score?m.home_team_id:m.away_team_id):null);
  const goalsCount=m=>!isTechnical(m)||Boolean(m?.technical_goals_count);

  function points(m,id,s){
    if(!done(m))return 0;
    const won=same(winnerId(m),id);
    if(won)return Number(s.win_points);
    if(isTechnical(m))return Number(s.regulation_loss_points);
    return finish(m)==='REG'?Number(s.regulation_loss_points):Number(s.ot_loss_points);
  }

  function stats(t,g,matches,s){
    const r={team_id:t.id,team:t.name,group_id:g?.id??null,group_code:g?.code??null,gp:0,w:0,rw:0,ow:0,tw:0,l:0,rl:0,ol:0,tl:0,gf:0,ga:0,gd:0,pts:0,unresolved:false,disqualified:Boolean(t.is_disqualified),disqualification_note:t.disqualification_note||null};
    for(const m of matches||[]){
      if(!done(m)||(!same(m.home_team_id,t.id)&&!same(m.away_team_id,t.id)))continue;
      const won=same(winnerId(m),t.id),type=finish(m),home=same(m.home_team_id,t.id),technical=isTechnical(m);
      r.gp++;r.pts+=points(m,t.id,s);
      if(goalsCount(m)&&hasNumericScore(m)){
        const f=home?m.home_score:m.away_score,a=home?m.away_score:m.home_score;
        r.gf+=f;r.ga+=a;
      }
      if(won){
        r.w++;
        if(technical)r.tw++;
        else if(type==='REG')r.rw++;
        else r.ow++;
      }else{
        r.l++;
        if(technical)r.tl++;
        else if(type==='REG')r.rl++;
        else r.ol++;
      }
    }
    r.gd=r.gf-r.ga;
    return r;
  }

  function split(rows,key){
    const groups=new Map();
    for(const row of rows){const value=Number(key(row));if(!groups.has(value))groups.set(value,[]);groups.get(value).push(row);}
    return [...groups.entries()].sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
  }

  // Regulation, Article 17 (2026/27) — SINGLE SOURCE OF TRUTH FOR TIE-BREAKS.
  // Tour/group table, criteria 1-6:
  // 1) H2H points; 2) H2H goal difference; 3) overall goal difference;
  // 4) all wins; 5) regulation wins; 6) goals scored.
  // General/overall table when the tied set has NOT played the required H2H
  // mini-tournament, criteria 7-9:
  // 7) regulation wins; 8) overall goal difference; 9) goals scored.
  // If a criterion separates one or more teams, every still-tied subgroup
  // restarts from the first applicable criterion (last paragraph of Art. 17).
  const ARTICLE_17=Object.freeze({
    group:['H2H_POINTS','H2H_GD','OVERALL_GD','WINS','REGULATION_WINS','GOALS_FOR'],
    overallWithoutCompleteH2H:['REGULATION_WINS','OVERALL_GD','GOALS_FOR']
  });

  function resolve(rows,matches,s,mode='overall'){
    if(rows.length<2)return rows;
    const ids=new Set(rows.map(r=>String(r.team_id)));
    const personal=(matches||[]).filter(m=>done(m)&&ids.has(String(m.home_team_id))&&ids.has(String(m.away_team_id)));
    const mini=new Map(rows.map(r=>[r.team_id,stats({id:r.team_id,name:r.team},null,personal,s)]));

    // For two tied teams one played H2H game is a complete H2H set.
    // For 3+ tied teams every pair in the CURRENT tied subgroup must have met.
    // A lone match inside a larger tied set (for example MAX–Lokomotiv inside
    // a five-team tie) must not incorrectly promote those two teams.
    const pairKey=(a,b)=>[String(a),String(b)].sort().join('::');
    const playedPairs=new Set(personal.map(m=>pairKey(m.home_team_id,m.away_team_id)));
    const hasCompleteH2H=rows.every((r,i)=>rows.slice(i+1).every(x=>playedPairs.has(pairKey(r.team_id,x.team_id))));
    const usePersonal=mode==='group'||mode==='competition'||hasCompleteH2H;
    const criterionNames=usePersonal?ARTICLE_17.group:ARTICLE_17.overallWithoutCompleteH2H;
    const criterion={
      H2H_POINTS:r=>mini.get(r.team_id).pts,
      H2H_GD:r=>mini.get(r.team_id).gd,
      OVERALL_GD:r=>r.gd,
      WINS:r=>r.w,
      REGULATION_WINS:r=>r.rw,
      GOALS_FOR:r=>r.gf
    };
    const keys=criterionNames.map(name=>criterion[name]);

    for(const key of keys){
      const groups=split(rows,key);
      if(groups.length>1)return groups.flatMap(group=>resolve(group,matches,s,mode));
    }
    return rows.map(r=>({...r,unresolved:true}));
  }

  function rank(rows,matches,s,mode){
    return split(rows.map(r=>({...r,unresolved:false})),r=>r.pts)
      .flatMap(group=>resolve(group,matches,s,mode))
      .map((r,i)=>({...r,place:i+1}));
  }

  function isCrossover(m){
    return m?.is_crossover===true||m?.counts_for_tour===false||String(m?.match_type||'').toUpperCase()==='CROSSOVER';
  }

  function groupRows(data,g,s=data.settings){
    // Article 4: crossover matches in Tours 2-3 do not affect a Tour's places.
    const matches=(data.matches||[]).filter(m=>same(m.group_id,g.id)&&!isCrossover(m));
    const members=(data.memberships||[]).filter(m=>same(m.group_id,g.id)).sort((a,b)=>(a.seed??999)-(b.seed??999));
    const rows=members.map(m=>(data.teams||[]).find(t=>same(t.id,m.team_id))).filter(Boolean).map(t=>stats(t,g,matches,s));
    return rank(rows,matches,s,'group');
  }

  function matchesThroughSelectedTour(data){
    const source=Array.isArray(data.all_matches)?data.all_matches:(data.matches||[]);
    if(!data.stage||!Array.isArray(data.stages)||!data.stages.length)return source;
    const current=Number(data.stage.sort_order);
    if(!Number.isFinite(current))return source;
    const order=new Map(data.stages.map(x=>[String(x.id),Number(x.sort_order)]));
    return source.filter(m=>{
      const value=order.get(String(m.stage_id));
      return !Number.isFinite(value)||value<=current;
    });
  }

  function currentGroup(data,teamId){
    const mem=(data.memberships||[]).find(m=>same(m.team_id,teamId));
    return mem?(data.groups||[]).find(g=>same(g.id,mem.group_id))||null:null;
  }

  function finalStageComplete(data){
    const stages=(data.stages||[]).map(x=>Number(x.sort_order)).filter(Number.isFinite);
    const maxStage=stages.length?Math.max(...stages):0;
    const current=Number(data.stage?.sort_order);
    return current>=5&&current===maxStage&&(data.matches||[]).length>0&&(data.matches||[]).every(done);
  }

  function hasVerifiedCountries(data){
    return (data.teams||[]).length>0&&(data.teams||[]).every(t=>/^[A-Z]{2}$/.test(String(t.country_code||'').toUpperCase()));
  }

  // Article 17 general tournament table: accumulated points from all Tours up
  // to the selected Tour. Crossover matches count here. Once Tour 5 is fully
  // complete, the same surface becomes the Article 18 final classification.
  function overall(data,s=data.settings){
    const matches=matchesThroughSelectedTour(data);
    if(finalStageComplete(data)&&hasVerifiedCountries(data)){
      return competition({...data,all_matches:matches},{final:true,isForeign:t=>String(t.country_code).toUpperCase()!=='RU'});
    }
    const rows=(data.teams||[]).map(t=>stats(t,currentGroup(data,t.id),matches,s));
    return rank(rows,matches,s,'overall');
  }

  // Article 18: the final classification uses all competition matches. Article
  // 38 leaves a disqualified team's previously earned points intact in history,
  // but those points are not used when final places are distributed. Such a
  // team is therefore shown outside the numbered sporting places.
  function competition(data,{final=false,isForeign}={}){
    const matches=Array.isArray(data.all_matches)?data.all_matches:(data.matches||[]);
    const teams=data.teams||[];
    const eligible=final?teams.filter(t=>!t.is_disqualified):teams;
    let rows=rank(eligible.map(t=>stats(t,null,matches,data.settings)),matches,data.settings,'competition');
    if(final){
      if(typeof isForeign!=='function')throw Error('Final classification requires verified nationality');
      const foreign=new Map(eligible.map(t=>[t.id,isForeign(t)]));
      if([...foreign.values()].some(v=>typeof v!=='boolean'))throw Error('Unknown team nationality');
      rows=[...rows.filter(r=>!foreign.get(r.team_id)),...rows.filter(r=>foreign.get(r.team_id))].map((r,i)=>({...r,place:i+1}));
      const dq=teams.filter(t=>t.is_disqualified).map(t=>({...stats(t,null,matches,data.settings),place:null,disqualified:true,unresolved:false}));
      rows.push(...dq);
    }
    return rows;
  }

  function matchScore(m){
    if(hasTechnicalDecision(m))return displayTechnicalScore(m);
    return hasNumericScore(m)?`${m.home_score}:${m.away_score}`:'—';
  }
  function technicalReasonLabel(m){
    if(isPendingTechnical(m))return 'Технический результат · очки с 5 января';
    return ({INELIGIBLE_PLAYER:'тех. результат · ст. 34',NO_SHOW:'тех. результат · неявка',DISCIPLINARY:'тех. результат · матч прекращён',OTHER:'технический результат'})[technicalType(m)]||'';
  }
  function matchFinishLabel(m){
    if(hasTechnicalDecision(m))return technicalReasonLabel(m);
    return m?.finish_type==='OT'?'ОТ':m?.finish_type==='SO'?'буллиты':'осн. время';
  }

  const api={TECH_TYPES,ARTICLE_17,hasNumericScore,technicalType,isTechnical,isPendingTechnical,hasTechnicalDecision,displayWinnerId,displayTechnicalScore,done,finish,winnerId,goalsCount,points,stats,resolve,rank,isCrossover,groupRows,matchesThroughSelectedTour,currentGroup,finalStageComplete,hasVerifiedCountries,overall,competition,matchScore,technicalReasonLabel,matchFinishLabel};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.CupStandings=api;

  function installBrowserDataEnricher(){
    if(typeof window==='undefined'||typeof window.fetch!=='function'||window.__cupStandingsFetchPatched)return;
    const nativeFetch=window.fetch.bind(window);
    const dataEndpoints=['/functions/v1/russian-cup/api/data','/public-api/russian-cup/api/data'];
    window.__cupStandingsFetchPatched=true;
    window.fetch=async function(input,init){
      const response=await nativeFetch(input,init);
      try{
        const rawUrl=typeof input==='string'?input:input instanceof URL?input.href:input?.url;
        if(!response.ok||!rawUrl||!dataEndpoints.includes(new URL(rawUrl,window.location.href).pathname))return response;
        const data=await response.clone().json();
        if(!data?.stage||!Array.isArray(data?.stages)||!Array.isArray(data?.matches))return response;
        const current=Number(data.stage.sort_order);
        const prior=data.stages.filter(stage=>Number(stage.sort_order)<current);
        const previous=prior.length?await Promise.all(prior.map(async stage=>{
          const u=new URL(rawUrl,window.location.href);
          u.searchParams.set('stage_id',String(stage.id));
          const r=await nativeFetch(u.toString(),init);
          if(!r.ok)return[];
          const d=await r.json();
          return Array.isArray(d?.matches)?d.matches:[];
        })) : [];
        const byId=new Map();
        for(const m of [...previous.flat(),...data.matches])byId.set(String(m.id??`${m.stage_id}:${m.game_no}:${m.home_team_id}:${m.away_team_id}`),m);
        data.all_matches=[...byId.values()];
        const headers=new Headers(response.headers);
        headers.delete('content-length');
        headers.set('content-type','application/json; charset=utf-8');
        return new Response(JSON.stringify(data),{status:response.status,statusText:response.statusText,headers});
      }catch(error){
        console.warn('Standings cumulative data:',error);
        return response;
      }
    };
  }

  function applyRegulationHelp(){
    if(typeof document==='undefined')return;
    const overallTip=document.querySelector('#overall .help .tip');
    if(overallTip)overallTip.textContent='Как распределяются места при равенстве очков? Если команды с одинаковым количеством очков играли в одной группе в любом из прошедших туров, учитываются результаты личных встреч: очки в личных встречах → разница шайб в личных встречах → общая разница шайб → количество побед → победы в основное время → заброшенные шайбы. Если команды играли в разных группах и не встречались между собой, применяются: победы в основное время → общая разница шайб → заброшенные шайбы. Если после применения одного из критериев несколько команд по-прежнему равны, для них сравнение начинается заново. Основание: статья 17 Регламента Кубка России U16.';
    const groupTip=document.querySelector('#groups .help .tip');
    if(groupTip)groupTip.textContent='Таблица группы показывает результат именно выбранного тура. Во 2-м и 3-м турах стыковые матчи не влияют на итоговые места в группе. При равенстве очков: очки в личных встречах → разница шайб в личных встречах → общая разница шайб → все победы → победы в основное время → заброшенные шайбы. Если одна из трёх и более равных команд отделилась, оставшиеся сравниваются заново с первого критерия. Технический результат учитывается как победа/поражение; при техническом поражении по ст. 34 результат не включается в разницу забитых и пропущенных шайб. Техническая победа без отдельного официального указания не приравнивается к победе в основное время для отдельного критерия. Основание: статьи 4, 17 и 34 Регламента.';
    const points=document.querySelector('#pointsRule');
    if(points&&!points.dataset.regulationNote)points.dataset.regulationNote='article-14';
  }

  installBrowserDataEnricher();
  if(typeof document!=='undefined'){
    applyRegulationHelp();
    document.addEventListener('DOMContentLoaded',applyRegulationHelp,{once:true});
  }
})(typeof window!=='undefined'?window:globalThis);
