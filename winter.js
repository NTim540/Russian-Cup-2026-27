(() => {
  // Holiday period in Moscow, inclusive through January 14.
  const end = Date.parse('2027-01-15T00:00:00+03:00');
  if (Date.now() < Date.parse('2026-12-01T00:00:00+03:00') || Date.now() >= end) return;

  const key = 'cup-winter-2627';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  let enabled = choice == null ? !reduced.matches : choice === 'on';
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:32';
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.setAttribute('aria-label','Новогоднее оформление');
  toggle.style.cssText = 'position:fixed;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:75;display:grid;place-items:center;width:40px;height:40px;padding:0;border-radius:50%;border:1px solid #99cafa80;box-shadow:0 3px 14px #02163038;cursor:pointer;color:white';
  toggle.innerHTML = '<svg aria-hidden="true" width="23" height="23" viewBox="-12 -12 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    [0,60,120,180,240,300].map(a=>'<path transform="rotate('+a+')" d="M0 0V-10M-3 -7L0 -4L3 -7"/>').join('') + '</svg>';
  document.body.append(canvas,toggle);
  const hero = document.querySelector(".hero.wrap");
  if (hero && document.querySelector("#pvDashboard")) {
    toggle.style.cssText += ";position:absolute;inset:12px 0 auto auto;z-index:5;width:34px;height:34px;border-radius:10px";
    hero.append(toggle);
  }

  const logos={
    'Динамо-Джуниверс':'https://drive.google.com/thumbnail?id=1HTqvh6fg5ZzOLFwOtY62zucjnRZyOXmu&sz=w256',
    'Динамо Москва':'https://drive.google.com/thumbnail?id=1I3KuJZEajmksDKtoBsdj4h_75fU0e_KY&sz=w256',
    'МАХ':'https://drive.google.com/thumbnail?id=1Veii4NYgKc06nRtxKmCRQv1YCE164YZP&sz=w256',
    'Торпедо':'https://drive.google.com/thumbnail?id=17NYLCFaSrX6q4g0T7jhBnmidrI1JzKl9&sz=w256',
    'Локомотив':'https://drive.google.com/thumbnail?id=1D6wJnaawN4kMt-1ZWTSvf-trYkslzyKi&sz=w256',
    'Авангард':'https://drive.google.com/thumbnail?id=1y6CZfZSXYDVqCAjOvv6xB_7Fwu1AQwvn&sz=w256',
    'Локомотив 2004':'https://drive.google.com/thumbnail?id=1sq7UHtBq_xiexekxmzWawF3yVTaEl-J-&sz=w256',
    'Крылья Советов':'https://drive.google.com/thumbnail?id=1n6ViHZhkRvq_R_Ul1PEHnFnX7HVNk6-p&sz=w256',
    'Сибирь':'https://drive.google.com/thumbnail?id=1Xul8VXC7juk2NHQfb28Cl9Jt_Kj0Obw-&sz=w256',
    'Лада':'https://drive.google.com/thumbnail?id=15mcwMoXT7OaH46jj8w90PCeTtJY54UAF&sz=w256',
    'Трактор':'https://drive.google.com/thumbnail?id=1qWTRWy-p36RDSMlAy4AqA60PrrUTaczd&sz=w256',
    'Ак Барс':'https://drive.google.com/thumbnail?id=1I09r6XwD-9L4r5ojPGKCHsJ5WGUyOFy1&sz=w256',
    'Спартак':'https://drive.google.com/thumbnail?id=19kJ3uz-yyb1Z2y8qvRbFwuw_2kjUUD2f&sz=w256',
    'Динамо СПБ':'https://drive.google.com/thumbnail?id=1x4KaAFMJ_qfmi26oVjnsc-huKpWtqBbh&sz=w256',
    'СКА-Стрельна':'https://drive.google.com/thumbnail?id=1DH_sKpyVZsh6vnt8Q1_ovBpDuVkPHrNh&sz=w256',
    'АКМ':'https://drive.google.com/thumbnail?id=1NmPj1OwI3C1yuNmgt2XX57HbEiiDauB7&sz=w256',
    'ЦСКА':'https://drive.google.com/thumbnail?id=1bT6o4afTqonyA05keLbe_nfQ78sAmNda&sz=w256',
    'Армия СКА':'https://drive.google.com/thumbnail?id=14XZX2FRyR5x_aVkU2SMLhW-Emk0RUkTo&sz=w256',
    'Нефтехимик':'https://drive.google.com/thumbnail?id=1csEdtjesEvgAFSsfnfhmWUnUE23Tnqeg&sz=w256',
    'Северсталь':'https://drive.google.com/thumbnail?id=10xBTOFy_ps1G3LNaHV3WpbQkuZ74pjRn&sz=w256',
    'Красная Машина Юниор':'https://drive.google.com/thumbnail?id=1qATM0WxWDCgYfemDQvhdy30Ub0sWSWWV&sz=w256'
  };
  const root=document.documentElement;
  const css=document.createElement('style');
  css.textContent=`
  .cupFestive .site-header{border-bottom:1px solid #e8c98788!important}
  .cupFestive #overallTable tbody tr:nth-child(-n+3) td:first-child{box-shadow:inset 3px 0 #e8c987}
  .cupFestive .pv-panel{border-top-color:#e8c98766!important}
  .cupFestive .btn:hover{box-shadow:0 0 16px #f7cd8538}
  #firStrip,#firDialog{color:#fff;background:radial-gradient(ellipse at 70% 0,#12544c,transparent 58%),linear-gradient(115deg,#081735,#0c2940);border:1px solid #dfbe786b;border-radius:16px;overflow:hidden}
  #firStrip{position:relative;display:flex;align-items:center;justify-content:center;gap:clamp(22px,6vw,110px);padding:19px 0;margin-bottom:18px;isolation:isolate}
  html:not(.cupFestive) #firStrip,#firDialog:not([open]){display:none!important}
  #firStrip canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
  #firTime{display:flex;align-items:center;gap:18px;font-size:12px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#ffe4a8}
  #firTime b{font-weight:800;line-height:1.1;font-size:24px;color:white;font-variant-numeric:tabular-nums;letter-spacing:.5px}
  #firOpen,#firLink{display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:12px 19px;border:1px solid #ff93a36b;background:linear-gradient(#dd344b,#ae1831);color:white;border-radius:10px;font:700 14px/1.2 system-ui;cursor:pointer;text-decoration:none}
  #firOpen:hover,#firLink:hover{filter:brightness(1.16)}
  #firDialog{margin:auto;padding:17px 10px;width:min(440px,96vw);max-width:96vw;max-height:95dvh;overflow:auto;text-align:center;box-sizing:border-box}
  #firDialog::backdrop{background:#010a1dda;backdrop-filter:blur(5px)}
  html:has(#firDialog[open]){overflow:hidden}
  #firClose{position:absolute;right:9px;top:8px;background:#ffffff14;border:none;border-radius:50%;width:36px;height:36px;cursor:pointer;color:white;font-size:25px}
  #firDialog strong{font-size:21px;color:#ffe2a1}
  #firDialog small{display:block;color:#ceebff;margin-top:5px}
  #firTree{position:relative;width:min(100%,52dvh);min-width:min(100%,300px);aspect-ratio:1;margin:auto}
  #firTree canvas{width:100%;height:100%}
  .firBall{position:absolute;transform:translate(-50%,-50%);width:14%;aspect-ratio:1;border:2px solid #edca88;border-radius:50%;background:radial-gradient(circle at 38% 30%,white 25%,#e0efff 60%,#7192b5 84%);box-shadow:0 4px 8px #0008;color:#072348;display:grid;place-items:center;cursor:pointer;padding:0;font:800 11px system-ui}
  .firBall:before{content:'';position:absolute;top:-6px;background:#dfb46c;width:11px;height:5px;border-radius:2px}
  .firBall img{position:absolute;width:76%;height:76%;object-fit:contain;inset:12%}
  .firBall[aria-pressed=true]{box-shadow:0 0 0 3px #ed334a,0 0 22px #ffc966;z-index:1}
  #firInfo{display:grid;gap:4px;justify-items:center;font-size:13px;line-height:1.35;min-height:110px}
  #firInfo b{font-size:18px}
  #firLink{margin-top:5px;padding:9px 16px}
  @media(max-width:950px){#firTime{flex-direction:column;gap:3px;font-size:10px}#firTime b{font-size:19px}}
  @media(max-width:600px){#firStrip{gap:12px;padding:26px 0 13px}#firOpen{padding:10px;font-size:12px;gap:4px}#firTime b{font-size:16px}}
  @media(prefers-reduced-motion:no-preference){
  .firBall:hover{animation:firSwing .65s ease}
  @keyframes firSwing{30%{transform:translate(-47%,-50%) rotate(9deg)}70%{transform:translate(-53%,-50%) rotate(-6deg)}}
  #firStrip:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,transparent 20%,#fce0a11a,transparent 75%);animation:firGlow 3s infinite alternate;z-index:-1}
  @keyframes firGlow{from{opacity:0}to{opacity:1}}}
  `;
  document.head.append(css);
  const strip=document.createElement('section'),dlg=document.createElement('dialog');
  strip.id='firStrip';strip.className='wrap';
  strip.innerHTML='<canvas aria-hidden="true"></canvas><div id="firTime"><span>До Нового года</span><b></b></div><button id="firOpen" type="button"><svg width="17" height="19" viewBox="0 0 20 24" fill="#ffe5ae" aria-hidden="true"><path d="M10 0 3 10H6L1 15H5L0 21H9V24H11V21H20L15 15H19L14 10H17Z"/></svg>Ёлка команд ›</button>';
  dlg.id='firDialog';dlg.setAttribute('aria-label','Ёлка команд');
  dlg.innerHTML='<button id="firClose" aria-label="Закрыть">×</button><strong>Ёлка команд</strong><small>Выберите шар с эмблемой клуба</small><div id="firTree"><canvas aria-hidden="true"></canvas></div><div id="firInfo" aria-live="polite"></div>';
  const tree=dlg.querySelector('#firTree'),info=dlg.querySelector('#firInfo');
  const dashboard=document.querySelector('#pvDashboard');
  if(dashboard){dashboard.before(strip);document.body.append(dlg)}
  const newYear=Date.parse('2027-01-01T00:00:00+03:00');
  let previous=Date.now();
  function tick(){
    const now=Date.now();
    if(now>=end){enabled=false;refresh();toggle.remove();clearInterval(clock);return}
    if(!enabled||document.hidden){previous=now;return}
    const seconds=Math.ceil((newYear-now)/1000);
    if(seconds>0){
      const hms=[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
      strip.querySelector('b').textContent=Math.floor(seconds/86400)+' дн. '+hms.map(v=>String(v).padStart(2,'0')).join(':');
    }else{
      strip.querySelector('#firTime').textContent='С Новым 2027 годом!';
      if(previous<newYear&&!reduced.matches)for(let i=0;i<120;i++){
        const dot=document.createElement('i'),a=i*2.4,r=40+Math.random()*110;
        dot.style.cssText='pointer-events:none;position:fixed;z-index:80;border-radius:50%;width:5px;height:5px;left:'+[22,50,78][i%3]+'%;top:'+[35,23,42][i%3]+'%;background:'+['#fff','#ff4659','#ffd27b'][i%3];
        document.body.append(dot);
        dot.animate([{transform:'translate(0,0)'},{transform:'translate('+r*Math.cos(a)+'px,'+r*Math.sin(a)+'px)',opacity:0}],{duration:1600,delay:i%3*450,easing:'ease-out'}).onfinish=()=>dot.remove();
      }
    }
    previous=now;
  }
  const clock=setInterval(tick,1000);
  // Preserve the tournament mark in the tab.
  const icon=document.querySelector('link[rel="icon"]'),original=icon?.getAttribute('href');
  let festiveIcon;
  if(original?.startsWith('/cup-')){
    const mark=new Image();
    mark.onload=()=>{
      const tile=document.createElement('canvas');tile.width=tile.height=96;
      const pen=tile.getContext('2d');pen.drawImage(mark,0,10,86,86);
      pen.fillStyle='#cf203c';pen.fill(new Path2D('M29 22 Q50 -12 78 21 L64 15 L65 29Z'));
      pen.strokeStyle='white';pen.lineWidth=7;pen.lineCap='round';pen.beginPath();pen.moveTo(29,22);pen.lineTo(65,29);pen.stroke();
      pen.beginPath();pen.arc(79,22,6,0,7);pen.fillStyle='white';pen.fill();
      festiveIcon=tile.toDataURL();if(enabled)icon.href=festiveIcon;
    };
    mark.src=original;
  }
  const forest=document.createElement('div');
  forest.setAttribute('aria-hidden','true');
  forest.style.cssText='position:fixed;inset:auto 0 0;height:52vh;pointer-events:none;z-index:1;display:flex;justify-content:space-between';
  for(let side=0;side<2;side++){
    const edge=document.createElement('div');
    edge.style.cssText='position:relative;overflow:hidden;background:radial-gradient(ellipse at left bottom,#0d806a66,transparent 70%);transform:scaleX('+(side?-1:1)+')';
    for(let i=0;i<13;i++){
      const fir=document.createElement('i');
      fir.style.cssText='position:absolute;bottom:0;left:'+((i*37)%95-25)+'%;height:'+(20+((i*47+side*12)%70))+'%;width:60%;background:linear-gradient(#41a38e,#074238 78%);opacity:'+(i<6?.24:.58)+';clip-path:polygon(50% 0,68% 29%,60% 26%,78% 52%,66% 47%,91% 76%,72% 68%,100% 100%,0 100%,28% 68%,9% 76%,34% 47%,22% 52%,40% 26%,32% 29%)';
      edge.append(fir);
    }
    forest.append(edge);
  }
  document.body.append(forest);
  function margins(){
    const space=dashboard?.getBoundingClientRect().left||0;
    for(const edge of forest.children)edge.style.width=(space>54?space-9:0)+'px';
    forest.style.visibility=enabled?'visible':'hidden';
  }
  strip.querySelector('button').disabled=true;
  const ready=setInterval(()=>{
    if(typeof D!=='undefined'&&D?.teams?.length){strip.querySelector('button').disabled=false;clearInterval(ready)}
    else if(!dashboard||Date.now()>=end)clearInterval(ready)
  },350);
  function paint(el,w,h,isTree){
    const c=el.getContext('2d');el.width=w*2;el.height=h*2;c.scale(2,2);
    let seed=27;
    const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
    function ball(x,y,r,col){
      const g=c.createRadialGradient(x-r*.34,y-r*.45,0,x,y,r);
      g.addColorStop(0,'#fffada');g.addColorStop(.33,col);g.addColorStop(1,r<5?'#ffbf4900':'#370e21');
      c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();
    }
    function twig(x,y,len,angle,depth){
      c.save();c.translate(x,y);c.rotate(angle);
      c.fillStyle=depth?'#184435':'#397768';c.fillRect(0,-1,len,2);
      for(let j=0;j<len;j+=depth?7:1.3){
        const side=rnd()<.5?-1:1;
        if(depth)twig(j,0,(len-j)*.26+12,side*(.35+rnd()*.65),depth-1);
        else{
          c.strokeStyle=['#073e37','#17715a','#54957b','#94c4a8','#105746'][Math.floor(rnd()*5)];
          c.beginPath();c.moveTo(j,0);c.lineTo(j+5+rnd()*8,side*(3+rnd()*9));c.stroke();
        }
      }
      c.restore();
    }
    for(let i=0;i<w*h/650;i++)ball(rnd()*w,rnd()*h,rnd()*2,'#fff');
    c.shadowColor='#ffc54a';
    if(isTree){
      for(let i=0;i<39;i++)for(const s of [-1,1])twig(200,45+i*7,23+i*4.25,s>0?.46:Math.PI-.46,1);
      for(let i=0;i<95;i++){
        const y=70+rnd()*290;c.shadowBlur=8;ball(200+(rnd()-.5)*y,y,3.8,'#ffc450')
      }
      c.fillStyle='#ffda82';c.translate(180,6);c.scale(2,2);
      c.fill(new Path2D('M4 1H16V3H20Q20 11 14 11Q13 13 11 14V17H15V19H5V17H9V14Q7 13 6 11Q0 11 0 3H4ZM4 5H2Q2 8 5 9ZM16 5L15 9Q18 8 18 5Z'));
    }else{
      for(let k=0;k<2;k++){
        c.save();if(k){c.translate(w,0);c.scale(-1,1)}
        const l=w<600?55:Math.min(w*.2,245);
        for(let i=0;i<6;i++)twig(-12,-10,l-i*l*.09,.03+i*.14,1);
        for(let i=0;i<3;i++){
          const x=l*[.2,.51,.79][i],y=(w<600?13:h*.58)-i*5;
          c.fillStyle='#ddb365';c.fillRect(x,0,1,y);ball(x,y,(w<600?6:15)-i*2,i===1?'#ffc459':'#f32b48');
        }
        c.restore()
      }
      c.strokeStyle='#cbaa65';c.beginPath();
      for(let i=0;i<=w;i++){const y=3+8*Math.abs(Math.sin(i/w*Math.PI*4));c.lineTo(i,y)}
      c.stroke();c.shadowBlur=9;
      for(let x=9;x<w;x+=23)ball(x,4+8*Math.abs(Math.sin(x/w*Math.PI*4)),4,'#ffcb64');
    }
  }
  if(dashboard)new ResizeObserver(()=>{if(strip.clientWidth)paint(strip.firstChild,strip.clientWidth,strip.clientHeight,false)}).observe(strip);
  dlg.querySelector('#firClose').onclick=()=>dlg.close();
  dlg.onclick=e=>{if(e.target===dlg&&e.target.closest('dialog')&& (e.clientX<dlg.getBoundingClientRect().left||e.clientX>dlg.getBoundingClientRect().right||e.clientY<dlg.getBoundingClientRect().top||e.clientY>dlg.getBoundingClientRect().bottom))dlg.close()};
  strip.querySelector('button').onclick=()=>{
    tree.querySelectorAll('button').forEach(b=>b.remove());
    paint(tree.firstChild,400,400,true);
    dlg.showModal();
    info.textContent='Данные команд загружаются…';
    if(typeof D==='undefined'||!D?.teams?.length)return;
    const rows=overall(D.settings);
    const teams=rows.length?rows:D.teams.map(t=>({team:t.name,team_id:t.id}));
    let i=0;
    for(const [j,n] of [2,3,4,5,6].entries())for(let k=0;k<n&&i<teams.length;k++){
      const row=teams[i++],id=row.team_id,name=row.team;
      const b=document.createElement('button');b.className='firBall';b.setAttribute('aria-label',name);
      b.style.left=(50+(k-(n-1)/2)*16)+'%';b.style.top=(22+j*16.5)+'%';
      const fallback=name.split(/[ -]+/).map(x=>x[0]).join('').slice(0,3).toUpperCase();
      b.textContent=fallback.length>1?fallback:name.slice(0,3).toUpperCase();
      const src=logos[name];
      if(src){const img=new Image();img.alt='';img.onload=()=>b.replaceChildren(img);img.src=src}
      tree.append(b);
      function select(){
        tree.querySelectorAll('button').forEach(other=>other.setAttribute('aria-pressed',String(other===b)));
        const today=new Date(Date.now()+10800000).toISOString().slice(0,10);
        const m=D.matches.filter(m=>[m.home_team_id,m.away_team_id].includes(id)&&!done(m)&&m.game_date>=today).sort((a,b)=>a.game_date.localeCompare(b.game_date))[0];
        info.innerHTML='<b></b><span></span><span></span><a id="firLink">Страница команды ›</a>';
        info.firstChild.textContent=name;
        info.children[1].textContent=row.place?row.place+'-е место · Очки — '+row.pts:'';
        info.children[2].textContent=m?m.game_date.split('-').reverse().slice(0,2).join('.')+' · '+teamName(m.home_team_id)+' — '+teamName(m.away_team_id):'В этом туре ближайших игр нет';
        info.lastChild.href='/team.html?team='+encodeURIComponent(id);
      }
      b.onmouseenter=b.onfocus=b.onclick=select;
      if(i===1)select()
    }
  };

  let flakes = [], frame, last = 0;
  const random = Math.random;
  function resize() {
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = innerWidth * scale;
    canvas.height = innerHeight * scale;
    canvas.style.width = innerWidth+'px';
    canvas.style.height = innerHeight+'px';
    ctx.setTransform(scale,0,0,scale,0,0);
    flakes = Array.from({length:Math.min(115,Math.ceil(innerWidth*innerHeight/11700))},()=>{
      const r = .7 + random()*1.9;
      return {x:random()*innerWidth,y:random()*innerHeight,r,speed:14+r*13,phase:random()*6.28};
    });
  }
  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (now-last<32) return;
    const dt = Math.min(.06,(now-last)/1000);
    last=now;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    const light = document.documentElement.dataset.theme==='light';
    ctx.fillStyle=light?'#81b5df':'#fff';
    for (const f of flakes) {
      f.y+=dt*f.speed;
      f.x+=dt*(6+12*Math.sin(now*.001+f.phase));
      if (f.y>innerHeight+4) { f.y=-4; f.x=random()*innerWidth; }
      if (f.x>innerWidth+4) f.x=-4;
      ctx.globalAlpha=.13+f.r*.14;
      ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function refresh() {
    cancelAnimationFrame(frame);
    canvas.hidden=!enabled||reduced.matches;
    root.classList.toggle('cupFestive',enabled);
    margins();if(festiveIcon)icon.href=enabled?festiveIcon:original;
    if(!enabled&&dlg.open)dlg.close();
    toggle.title=enabled?'Выключить новогоднее оформление':'Включить новогоднее оформление';
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.style.background=enabled?'#165db8':'#354963';
    if (!enabled || document.hidden || reduced.matches) return;
    resize();
    frame=requestAnimationFrame(draw);
  }
  toggle.onclick=()=>{
    enabled=!enabled;
    choice=enabled?'on':'off';
    try { localStorage.setItem(key,choice); } catch {}
    refresh();
  };
  reduced.addEventListener('change',()=>{if(choice==null){enabled=!reduced.matches;refresh()}});
  addEventListener('resize',refresh);
  document.addEventListener('visibilitychange',refresh);
  refresh();tick();
})();
