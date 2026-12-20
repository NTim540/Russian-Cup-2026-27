(()=>{
  const STREAM_API='https://wcucbtdfkghjirpbqzzk.supabase.co/functions/v1/russian-cup-stream';
  const style=document.createElement('style');
  style.textContent=`
    .stream-admin-field{grid-column:1/-1}
    .stream-admin-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center}
    .stream-admin-help{margin-top:5px;color:var(--muted);font-size:11px;line-height:1.45}
    .stream-admin-btn.saved{background:rgba(72,195,139,.16);border:1px solid rgba(72,195,139,.35);color:#bdf4d7}
    @media(max-width:560px){.stream-admin-row{grid-template-columns:1fr}.stream-admin-btn{width:100%}}
  `;
  document.head.appendChild(style);

  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function matchById(id){return typeof D!=='undefined'&&Array.isArray(D?.matches)?D.matches.find(m=>Number(m.id)===Number(id)):null}
  function isValidUrl(v){if(!v)return true;try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)}catch{return false}}
  async function saveStream(card){
    const input=card.querySelector('.mstream'),btn=card.querySelector('.stream-admin-btn');if(!input||!btn)return;
    let value=input.value.trim();
    if(/^<iframe\b/i.test(value)){
      const src=value.match(/\ssrc\s*=\s*(["'])(.*?)\1/i)?.[2]?.replace(/&amp;/gi,'&');
      const embedded=src&&vkFrame(src);
      if(!embedded){alert('Вставьте код плеера VK Видео из меню «Поделиться».');return}
      input.value=value=embedded;
    }
    if(!isValidUrl(value)){alert('Ссылка должна начинаться с http:// или https://');input.focus();return}
    const old=btn.textContent;btn.disabled=true;btn.textContent='Сохраняю…';btn.classList.remove('saved');
    try{
      const r=await fetch(STREAM_API,{method:'POST',headers:{'Content-Type':'application/json','x-admin-password':PW},body:JSON.stringify({match_id:Number(card.dataset.id),stream_url:value||null})});
      const b=await r.json().catch(()=>({}));if(!r.ok)throw Error(b.error||'Ошибка сохранения');
      const m=matchById(card.dataset.id);if(m)m.stream_url=value||null;
      btn.textContent='Сохранено';btn.classList.add('saved');
      setTimeout(()=>{btn.textContent='Сохранить ссылку';btn.classList.remove('saved')},1600);
    }catch(e){alert(e.message||String(e));btn.textContent=old}
    finally{btn.disabled=false}
  }
function vkFrame(raw){
 try{
 const u=new URL(raw);
 if(!/^(?:(?:m|www)\.)?(vkvideo\.ru|vk\.com|vk\.ru)$/i.test(u.hostname)||!/^https?:$/.test(u.protocol))return '';
 const v=(u.searchParams.get('z')||u.pathname).match(/(?:^|\/)(?:video|live)(-?\d+)_(\d+)(?:[/?]|$)/i);
 const ext=u.pathname==='/video_ext.php';
 const owner=ext?u.searchParams.get('oid'):v?.[1],num=ext?u.searchParams.get('id'):v?.[2];
 if(!/^-?\d+$/.test(owner)||!/^\d+$/.test(num))return '';
 if(ext&&!u.username&&!u.password&&!u.port){
   u.protocol='https:';u.searchParams.set('autoplay','0');u.searchParams.delete('t');return u.href
 }
 const p=new URLSearchParams({oid:owner,id:num,hd:'2',autoplay:'0'});
 if(u.searchParams.get('hash'))p.set('hash',u.searchParams.get('hash'));
 return 'https://vkvideo.ru/video_ext.php?'+p
 }catch{return ''}
}
  function timeValue(s){
    if(!/^\d{1,3}:[0-5]\d(?::[0-5]\d)?$/.test(s)||s.split(':').length===3&&Number(s.split(':')[1])>59)throw Error('Введите время в формате ММ:СС или ЧЧ:ММ:СС');
    const n=s.split(':').reduce((a,v)=>a*60+Number(v),0);
    if(n>=86400)throw Error('Проверьте длительность записи');return n;
  }
  async function editClips(card,body){
    const id=Number(card.dataset.id);
    body.textContent='Загружаем протокол…';
    try{
      const r=await fetch('https://wcucbtdfkghjirpbqzzk.supabase.co/functions/v1/russian-cup-match-center-v3?match_id='+id,{cache:'no-store'});
      if(!r.ok)throw Error('Не удалось открыть протокол');
      const d=await r.json(),source=d.match.stream_url;
      if(!source)throw Error('Сначала сохраните ссылку на запись.');
      const src=vkFrame(source);
      if(!src)throw Error('Для разметки нужна прямая ссылка на видео VK.');
      const list=(d.live?.events||[]).filter(e=>['GOAL','PENALTY','PENALTY_SHOT'].includes(e.event_type)&&e.key).sort((a,b)=>a.absolute_seconds-b.absolute_seconds);
      if(!list.length)throw Error('В протоколе нет голов или удалений.');
      const saved=d.match.video_moments;
      let rev=saved?.rev||'';
      const times=saved?.source===source?saved.times:{};
      body.innerHTML='<p>Укажите момент события на записи в формате ЧЧ:ММ:СС. Повтор начнётся на 12 секунд раньше. Пустое поле снимает ручную отметку. Чтобы скрыть ошибочную подсказку, отметьте «Скрыть».</p><iframe style="width:100%;aspect-ratio:16/9;border:0" title="Запись для разметки" allowfullscreen allow="autoplay; fullscreen" src="'+esc(src)+'"></iframe><div style="max-height:300px;overflow:auto" class="clipRows"></div><button type="button" class="btn publishTimes">Сохранить видеомоменты</button> <span role="status"></span>';
      const rows=body.querySelector('.clipRows');
      for(const e of list){
        const value=times[e.key],row=document.createElement('div');
        row.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:9px 0';
        const title=e.event_type==='GOAL'?'Гол':e.event_type==='PENALTY'?'Удаление':'Штрафной бросок';
        row.innerHTML='<span style="flex:1 1 145px">'+esc(e.absolute_clock||e.clock)+' · '+title+' · '+esc(e.player||e.team_name||'')+'</span><input aria-label="Время на записи" class="input stamp" style="max-width:115px" placeholder="00:00:00" value="'+(Number.isInteger(value)&&value>=0?new Date(value*1000).toISOString().slice(11,19):'')+'"><button class="btn sec" type="button">▶</button><label><input type="checkbox" '+(value===-1?'checked':'')+'> Скрыть</label>';
        row.querySelector('button').onclick=()=>{try{const u=new URL(src);u.searchParams.set('t',Math.max(0,timeValue(row.querySelector('.stamp').value.trim())-12)+'s');u.searchParams.set('autoplay','1');body.querySelector('iframe').src=u.href}catch(e){alert(e.message)}};
        rows.append(row);
      }
      const btn=body.querySelector('.publishTimes'),status=body.querySelector('[role=status]');
      btn.onclick=async()=>{
        btn.disabled=true;status.textContent='Сохранение…';
        try{
          const values=Object.create(null);
          list.forEach((e,i)=>{const row=rows.children[i],v=row.querySelector('.stamp').value.trim();if(row.querySelector('input[type=checkbox]').checked)values[e.key]=-1;else if(v)values[e.key]=timeValue(v)});
          const res=await fetch(STREAM_API.replace(/-stream$/,'-save-moments'),{method:'POST',headers:{'Content-Type':'application/json','x-admin-password':PW},body:JSON.stringify({match_id:id,source,times:values,rev})});
          const result=await res.json();if(!res.ok||!result.ok)throw Error(result.error||'Ошибка сохранения');
          rev=result.rev;status.textContent='Сохранено. На сайте отметки появятся после обновления кеша.';
        }catch(e){status.textContent=e.message}finally{btn.disabled=false}
      };
    }catch(e){body.textContent=e.message}
  }
  function decorate(){
    if(typeof D==='undefined'||!Array.isArray(D?.matches))return;
    document.querySelectorAll('.match-card').forEach(card=>{
      if(card.querySelector('.mstream'))return;
      const m=matchById(card.dataset.id),extra=card.querySelector('.match-extra');if(!m||!extra)return;
      const field=document.createElement('div');field.className='field stream-admin-field';
      field.innerHTML='<label>Ссылка на трансляцию или код плеера VK</label><div class="stream-admin-row"><input class="input mstream" type="text" inputmode="url" placeholder="https://..." value="'+esc(m.stream_url||'')+'"><button class="btn sec stream-admin-btn" type="button">Сохранить ссылку</button></div><div class="stream-admin-help">Если запись не открывается, вставьте код iframe из VK Видео. Сохранится только адрес плеера. При смене ссылки проверьте отметки заново.</div>';
      const clips=document.createElement('details');
      clips.style.marginTop='12px';
      clips.innerHTML='<summary style="cursor:pointer">Видеомоменты · Разметить запись</summary><div></div>';
      clips.ontoggle=()=>{if(clips.open)editClips(card,clips.lastChild);else clips.lastChild.replaceChildren()};
      field.append(clips);
      extra.appendChild(field);field.querySelector('.stream-admin-btn').onclick=()=>saveStream(card);
      field.querySelector('.mstream').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();saveStream(card)}});
    });
  }
  let queued=false;const queue=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;decorate()})};
  new MutationObserver(queue).observe(document.body,{childList:true,subtree:true});
  setInterval(queue,1000);decorate();
})();