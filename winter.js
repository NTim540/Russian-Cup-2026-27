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
  toggle.setAttribute('aria-label','Новогодний снег');
  toggle.style.cssText = 'position:fixed;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:75;display:grid;place-items:center;width:40px;height:40px;padding:0;border-radius:50%;border:1px solid #99cafa80;box-shadow:0 3px 14px #02163038;cursor:pointer;color:white';
  toggle.innerHTML = '<svg aria-hidden="true" width="23" height="23" viewBox="-12 -12 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    [0,60,120,180,240,300].map(a=>'<path transform="rotate('+a+')" d="M0 0V-10M-3 -7L0 -4L3 -7"/>').join('') + '</svg>';
  document.body.append(canvas,toggle);
  const hero = document.querySelector(".hero.wrap");
  if (hero && document.querySelector("#pvDashboard")) {
    toggle.style.cssText += ";position:absolute;inset:12px 0 auto auto;z-index:5;width:34px;height:34px;border-radius:10px";
    hero.append(toggle);
  }

  const header = document.querySelector('.site-header');
  const selector = '.pv-stat,.pv-panel,.pv-match-card,.team-card,.team-hero-card,.my-team-card,.rule-card,.podium-card,.doc-card,.card.table-wrap,.group-card,.news-grid>.card';
  const banks = new WeakMap();
  const powder = [];
  let visible = [], flakes = [], frame, last = 0, dirty = true;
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
  function measure() {
    visible = [];
    for (const card of document.querySelectorAll(selector)) {
      const {left,top,width,height} = card.getBoundingClientRect();
      if (width<90 || height<45 || top<-15 || top>innerHeight+18 || left>=innerWidth || left+width<=0) continue;
      const n = Math.round((width-28)/4);
      let bank = banks.get(card);
      if (!bank || bank.length!==n+1) {
        const phase = random()*6.28;
        bank = Array.from({length:n+1},(_,i)=>({
          depth:Math.sqrt(Math.min(1,i/4,(n-i)/4))*(8+2.6*Math.sin(i*.18+phase)+1.4*Math.cos(i*.39)+random()),
          cleared:0
        }));
        banks.set(card,bank);
      }
      visible.push({x:left+14,y:top+3,bank});
    }
    dirty=false;
  }
  function brush(e) {
    if (!enabled || e.clientY < (header?.getBoundingClientRect().bottom || 0)) return;
    if (dirty) measure();
    const now = performance.now();
    for (const {x,y,bank} of visible) {
      if (e.clientY<y-17 || e.clientY>y+10) continue;
      bank.forEach((v,i)=>{
        const dx = x+4*i-e.clientX;
        if (Math.abs(dx)>31 || now<v.cleared || !v.depth) return;
        v.cleared=now+6500;
        if (powder.length<140) powder.push({x:x+4*i,y:y-random()*6,vx:dx*2+random()*52-26,vy:-random()*75,life:1,r:1+random()*2.2});
      });
    }
  }
  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (now-last<32) return;
    const dt = Math.min(.06,(now-last)/1000);
    last=now;
    if (dirty) measure();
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
    for (const {x,y,bank} of visible) {
      const ice=ctx.createLinearGradient(0,y-9,0,y+1);
      ice.addColorStop(0,'#fff'); ice.addColorStop(.68,'#eaf7ff'); ice.addColorStop(1,'#93c4ec');
      ctx.fillStyle=ice;
      ctx.beginPath();
      bank.forEach(({depth,cleared},i)=>{
        const h=depth*(cleared?Math.min(1,Math.max(0,(now-cleared)/15500)):1);
        ctx.lineTo(x+i*4,y-h);
      });
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle='#f0f9ff';
    for (let i=powder.length-1;i>=0;i--) {
      const p=powder[i];
      p.x+=dt*p.vx; p.vy+=dt*520; p.y+=dt*p.vy; p.life-=dt*1.35;
      if (p.life<=0) { powder.splice(i,1); continue; }
      ctx.globalAlpha=p.life;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
    }
  }
  const invalidate = ()=>{dirty=true};
  const observer = new MutationObserver(invalidate);
  function refresh() {
    cancelAnimationFrame(frame);
    canvas.hidden=!enabled;
    toggle.title=enabled?'Выключить снег':'Включить снег';
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.style.background=enabled?'#165db8':'#354963';
    observer.disconnect();
    if (!enabled || document.hidden) return;
    observer.observe(document.body,{childList:true,subtree:true});
    resize();
    invalidate();
    frame=requestAnimationFrame(draw);
  }
  toggle.onclick=()=>{
    enabled=!enabled;
    choice=enabled?'on':'off';
    try { localStorage.setItem(key,choice); } catch {}
    refresh();
  };
  reduced.addEventListener('change',()=>{if(choice==null){enabled=!reduced.matches;refresh()}});
  addEventListener('scroll',invalidate,true);
  addEventListener('resize',refresh);
  addEventListener('load',invalidate,true);
  addEventListener('transitionend',invalidate);
  addEventListener('pointermove',brush,{passive:true});
  addEventListener('pointerdown',brush,{passive:true});
  document.addEventListener('visibilitychange',refresh);
  refresh();
})();
