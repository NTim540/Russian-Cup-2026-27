// Third-round schedule confirmed by FHR on 2026-12-26.
// Database IDs are assigned only to matches with confirmed teams.
// Unresolved crossover slots are presentation-only; never use their IDs for writes.
(()=>{
  'use strict';
  const STAGE_ID=4;
  const TEAM_NAMES={"1":"Динамо Москва","2":"МАХ","3":"Торпедо","4":"Локомотив","5":"Авангард","6":"Локомотив 2004","7":"Крылья Советов","8":"Сибирь","9":"СКА-Стрельна","10":"Трактор","11":"Ак Барс","12":"Спартак","13":"Динамо СПБ","14":"Динамо-Джуниверс","15":"АКМ","16":"ЦСКА","17":"Армия СКА","18":"Нефтехимик","19":"Северсталь","20":"Красная Машина Юниор"};
  const GROUPS={"1":{"id":205,"name":"Группа 1 (А-III)","code":"А"},"2":{"id":206,"name":"Группа 2 (Б-III)","code":"Б"},"3":{"id":207,"name":"Группа 3 (В-III)","code":"В"},"4":{"id":208,"name":"Группа 4 (Г-III)","code":"Г"}};
  const VENUE='ЛА «Море спорта»';
  const ROWS=[
    [91,5,"13:00",3,0,1,2,0,27363258,94],
    [92,5,"17:00",3,0,8,4,0,27363259,95],
    [93,6,"13:00",3,0,1,8,0,27363260,96],
    [94,6,"17:00",3,0,12,2,0,27363262,97],
    [95,7,"13:00",3,0,8,12,0,27363263,98],
    [96,7,"17:00",3,0,4,1,0,27363264,99],
    [97,9,"13:00",3,0,2,4,0,27363266,100],
    [98,9,"17:00",3,0,12,1,0,27363267,101],
    [99,10,"13:00",3,0,4,12,0,27363268,102],
    [100,10,"17:00",3,0,2,8,0,27363269,103],
    [101,5,"13:30",4,0,15,3,0,27363270,104],
    [102,5,"17:30",4,0,13,9,0,27363276,105],
    [103,6,"13:30",4,0,15,13,0,27363282,106],
    [104,6,"17:30",4,0,5,3,0,27363283,107],
    [105,7,"13:30",4,0,13,5,0,27363285,108],
    [106,7,"17:30",4,0,9,15,0,27363290,109],
    [107,9,"13:30",4,0,3,9,0,27363291,110],
    [108,9,"17:30",4,0,5,15,0,27363298,111],
    [109,10,"13:30",4,0,9,5,0,27363299,112],
    [110,10,"17:30",4,0,3,13,0,27363301,113],
    [111,11,"13:00",3,4,0,0,2,27363484,0],
    [112,11,"17:00",3,4,0,0,1,27363485,0],
    [113,11,"10:00",3,4,0,0,5,27363489,0],
    [114,11,"13:30",3,4,0,0,3,27363518,0],
    [115,11,"17:30",3,4,0,0,4,27363519,0],
    [116,14,"13:00",1,0,10,18,0,27363432,114],
    [117,14,"17:00",1,0,14,20,0,27363436,115],
    [118,15,"13:00",1,0,10,14,0,27363438,116],
    [119,15,"17:00",1,0,16,18,0,27363446,117],
    [120,16,"13:00",1,0,14,16,0,27363448,118],
    [121,16,"17:00",1,0,20,10,0,27363450,119],
    [122,18,"13:00",1,0,18,20,0,27363453,120],
    [123,18,"17:00",1,0,16,10,0,27363456,121],
    [124,19,"13:00",1,0,20,16,0,27363459,122],
    [125,19,"17:00",1,0,18,14,0,27363462,123],
    [126,14,"13:30",2,0,6,7,0,27363465,124],
    [127,14,"17:30",2,0,19,17,0,27363466,125],
    [128,15,"13:30",2,0,6,19,0,27363468,126],
    [129,15,"17:30",2,0,11,7,0,27363470,127],
    [130,16,"13:30",2,0,19,11,0,27363473,128],
    [131,16,"17:30",2,0,17,6,0,27363474,129],
    [132,18,"13:30",2,0,7,17,0,27363475,130],
    [133,18,"17:30",2,0,11,6,0,27363476,131],
    [134,19,"13:30",2,0,17,11,0,27363477,132],
    [135,19,"17:30",2,0,7,19,0,27363478,133],
    [136,20,"13:00",1,2,0,0,2,27363480,0],
    [137,20,"17:00",1,2,0,0,1,27363521,0],
    [138,20,"10:00",1,2,0,0,5,27363522,0],
    [139,20,"13:30",1,2,0,0,3,27363523,0],
    [140,20,"17:30",1,2,0,0,4,27363525,0]
  ];
  const fixtures=()=>ROWS.map(([no,day,time,a,b,home,away,place,fhrId,dbId])=>({
    no,day,time,groups:b?[a,b]:[a],ids:home?[home,away]:undefined,place:place||undefined,
    fhrId:String(fhrId),dbId:dbId||undefined,venue:VENUE
  })).sort((a,b)=>a.day-b.day||a.time.localeCompare(b.time)||a.no-b.no);
  const label=(n,place)=>place+'-е место группы '+n;
  const team=(id)=>({id,name:TEAM_NAMES[id]||'Команда уточняется'});
  function asMatch(g){
    const unassigned=!!g.place;
    const h=unassigned?{name:label(g.groups[0],g.place)}:team(g.ids[0]);
    const a=unassigned?{name:label(g.groups[1],g.place)}:team(g.ids[1]);
    return {id:g.dbId||-g.no,stage_id:STAGE_ID,group_id:GROUPS[g.groups[0]].id,
      game_no:g.no,game_date:'2027-01-'+String(g.day).padStart(2,'0'),start_time:g.time,
      city:'Городецкий район',arena:VENUE,home_team_id:h.id,away_team_id:a.id,
      home_team:h,away_team:a,fhr_match_url:'https://junior.fhr.ru/games/'+g.fhrId+'/',
      is_crossover:unassigned,pending_slot:unassigned,slot_groups:g.groups,slot_place:g.place,
      home_score:null,away_score:null,fhr_live_state:'IDLE'};
  }
  function previewPayload(g,actual){
    const found=new Map((actual?.matches||[]).map(m=>[Number(m.game_no),m]));
    const allTeams=actual?.teams||[];
    const schedule=fixtures().map(f=>{
      const fallback=asMatch(f),live=found.get(f.no);
      if(!live)return fallback;
      return {...live,home_team:allTeams.find(t=>Number(t.id)===Number(live.home_team_id))||team(live.home_team_id),away_team:allTeams.find(t=>Number(t.id)===Number(live.away_team_id))||team(live.away_team_id)};
    });
    const m=asMatch(g);
    return {ok:true,calendar_preview:true,stage:{id:STAGE_ID,name:'3-й тур'},group:{name:g.place?'Стыковая игра':GROUPS[g.groups[0]].name},match:m,
      home_team:m.home_team,away_team:m.away_team,schedule,lineups:{home:[],away:[]},live:{status:'SCHEDULED',events:[],period_scores:[]}};
  }
  window.CupThirdCalendar={stageId:STAGE_ID,fixtures,asMatch,previewPayload,groupLabel:label};
})();
