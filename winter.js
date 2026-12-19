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
    canvas.hidden=!enabled;
    toggle.title=enabled?'Выключить снег':'Включить снег';
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.style.background=enabled?'#165db8':'#354963';
    if (!enabled || document.hidden) return;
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
  refresh();
})();
