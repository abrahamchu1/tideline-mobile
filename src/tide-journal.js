// Original catch feedback and versioned local player journal, shared by both games.
window.TideJournal=(()=>{
 const key='tideline.player.records.v1';let data={version:1,species:{},events:[]},open=false,timer;
 try{const s=JSON.parse(localStorage.getItem(key));if(s?.version===1&&s.species)data=s}catch{}
 const persist=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{}};
 const refresh=()=>{try{const latest=JSON.parse(localStorage.getItem(key));if(latest?.version===1&&latest.species)data=latest}catch{}};
 if(!data.legacyImported){
  try{const old=JSON.parse(localStorage.getItem('tideline1')||'{}').book||{};
   for(const [name,v] of Object.entries(old))if(Number(v.best)>0&&!data.species[name])data.species[name]={name,count:Number(v.count)||1,maxKg:Number(v.best),maxLengthCm:0,where:v.where||'1.11历史纪录',rarity:'普通'};
  }catch{}data.legacyImported=true;persist();
 }
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const style=document.createElement('style');style.textContent=`
 #tideAward{position:fixed;z-index:900;top:18%;left:50%;transform:translateX(-50%);max-width:82vw;padding:14px 26px;border:1px solid #98e5d4;background:#08292de8;color:#effff8;text-align:center;pointer-events:none;border-radius:18px;box-shadow:0 0 42px #55e8b036;animation:tideAppear .45s ease-out}
 #tideAward.rare{border-color:#81c8ff;box-shadow:0 0 70px #55baff70}#tideAward.trophy{border-color:#ffdf88;background:radial-gradient(ellipse,#534122ed,#08292df5);box-shadow:0 0 70px #e6bd5f70}
 #tideAward b{display:block;font-size:22px;margin-bottom:6px}#tideAward span{font-size:14px;color:#e3eee9}#tideAward i{position:absolute;width:4px;height:4px;background:#ffe5a4;border-radius:50%;left:50%;top:50%;animation:tideSpark 2s ease-out both;transform:rotate(var(--a))}
 @keyframes tideAppear{from{opacity:0;transform:translate(-50%,16px) scale(.94)}}@keyframes tideSpark{to{transform:rotate(var(--a)) translateX(130px);opacity:0}}
 #tideRecords{position:fixed;inset:7%;z-index:1100;display:block;text-align:left;background:#08262af5;color:#e8f6f1;border:1px solid #66847d;border-radius:20px;padding:20px;overflow:auto;touch-action:pan-y}#tideRecords *{touch-action:pan-y}#tideRecords h2{margin:0 0 8px;display:block}#tideRecords p{display:block}#tideRecords table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}#tideRecords td,#tideRecords th{text-align:left;padding:9px 6px;border-bottom:1px solid #ffffff22;font-size:13px}#tideRecords button{float:right;padding:10px 16px}#tideRecords small{color:#aac4bb}
 `;document.head.append(style);
 function sound(ac,special){
  if(!ac||ac.state!=='running')return;
  const start=ac.currentTime;[523.25,659.25,783.99,...(special?[1046.5]:[])].forEach((f,i)=>{
   const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;
   g.gain.setValueAtTime(.0001,start+i*.11);g.gain.exponentialRampToValueAtTime(.055,start+i*.11+.025);g.gain.exponentialRampToValueAtTime(.0001,start+i*.11+.48);
   o.connect(g).connect(ac.destination);o.start(start+i*.11);o.stop(start+i*.11+.5);o.onended=()=>{o.disconnect();g.disconnect()};
  });
 }
 function celebrate(f,record,ac){
  const rare=['稀有','珍稀'].includes(f.rarity),trophy=!!f.trophy||record;
  sound(ac,rare||trophy);document.getElementById('tideAward')?.remove();clearTimeout(timer);
  const a=document.createElement('div');a.id='tideAward';a.setAttribute('role','status');a.className=trophy?'trophy':rare?'rare':'';
  if(f.mode==='lure'){a.style.top='auto';a.style.bottom='3%'}
  a.innerHTML='<b>'+esc(record?'刷新个人纪录':trophy?'同类巨物':rare?'稀有发现':'成功捕获')+'</b><span>'+esc(f.name)+(f.protect?'（国家'+esc(f.protect)+'保护）':'')+' · '+(f.kg*2).toFixed(2)+' 斤 / '+f.kg.toFixed(2)+' kg'+(f.lengthCm?' · 估长 '+f.lengthCm.toFixed(1)+' cm':'')+'</span>';
  if(rare||trophy)for(let j=0;j<18;j++){const i=document.createElement('i');i.style.setProperty('--a',j*20+'deg');a.append(i)}
  document.body.append(a);timer=setTimeout(()=>a.remove(),rare||trophy?4200:1900);
 }
 function capture(f,ac){
  refresh();
  if(!(f.kg>0)||!f.name)return null;
  if(f.uid&&data.events.includes(f.uid))return {duplicate:true};
  const old=data.species[f.name],record=!!old&&f.kg>old.maxKg;
  const s=old||{name:f.name,count:0,maxKg:0,maxLengthCm:0};s.count++;
  if(f.kg>s.maxKg){s.maxKg=f.kg;s.where=f.where;s.at=new Date().toISOString()}
  s.maxLengthCm=Math.max(s.maxLengthCm||0,f.lengthCm||0);s.rarity=f.rarity||s.rarity||'普通';if(f.protect)s.protect=f.protect;data.species[f.name]=s;
  if(f.uid){data.events.push(f.uid);if(data.events.length>10000)data.events.splice(0,1000)}persist();celebrate(f,record,ac);return {record,...s};
 }
 function show(){
  if(open)return;refresh();open=true;window.dispatchEvent(new Event('blur'));
  const el=document.createElement('section');el.id='tideRecords';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','玩家鱼获纪录');
  const entries=Object.values(data.species).sort((a,b)=>b.maxKg-a.maxKg);
  el.innerHTML='<button type="button">返回游戏</button><h2>我的鱼获纪录</h2><small>每个鱼种的历史最大重量、估算体长及捕获次数 · 自动保存在本机</small><p>'+entries.length+' 种 · '+entries.reduce((a,s)=>a+s.count,0)+' 次成功捕获</p>'+(entries.length?'<table><thead><tr><th>鱼种</th><th>最大重量</th><th>估算体长</th><th>次数</th></tr></thead><tbody>'+entries.map(s=>'<tr><td>'+esc(s.name)+(s.protect?' <small>国家'+esc(s.protect)+'保护</small>':'')+'<br><small>'+esc(s.where||'')+'</small></td><td>'+s.maxKg.toFixed(2)+' kg<br><small>'+(s.maxKg*2).toFixed(2)+' 斤</small></td><td>'+(s.maxLengthCm?s.maxLengthCm.toFixed(1)+' cm':'—')+'</td><td>'+s.count+'</td></tr>').join('')+'</tbody></table>':'<p>还没有鱼获，成功抓稳或钓获后自动记录。</p>');
  el.querySelector('button').onclick=()=>{el.remove();open=false};document.body.append(el);el.querySelector('button').focus();
 }
 function mount(){if(document.getElementById('tideRecordsButton'))return;const b=document.createElement('button');b.id='tideRecordsButton';b.textContent='鱼获纪录';b.onclick=show;const host=document.querySelector('header')||document.querySelector('nav');if(host)host.append(b)}
 addEventListener('keydown',e=>{if(open&&e.code==='Escape'){document.getElementById('tideRecords')?.remove();open=false;e.preventDefault();e.stopImmediatePropagation()}},true);
 return {capture,show,mount,get isOpen(){return open},snapshot:()=>{refresh();return JSON.parse(JSON.stringify(data))},sound};
})();
