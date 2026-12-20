const fs=require('fs'),path=require('path'),root='D:/Codex/Workspaces/汐线合辑',src=path.join(root,'src27'),tools=process.argv[2]||path.resolve('work/tideline-tools'),esbuild=require(path.join(tools,'node_modules/esbuild'));
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replaceAll('\r','');
const credits='<details style="position:fixed;bottom:4px;right:6px;z-index:9999;font:12px system-ui;color:white;background:#0b263bcc;border-radius:6px;padding:4px;max-width:70vw"><summary>音源</summary>海鸥录音 Chroicocephalus philadelphia / Larus atricilla · Tony Phillips · CC BY 3.0<br>https://commons.wikimedia.org/wiki/File:Chroicocephalus_philadelphia.ogg<br>https://commons.wikimedia.org/wiki/File:Larus_atricilla.ogg<br>https://creativecommons.org/licenses/by/3.0/<br>白头鹎 Pycnonotus sinensis call · CC0<br>水花 Bathtub water splashes · gradha · 公有领域<br>录音经过剪辑、滤波及音量调整。</details>';
const sound=read(src+'/sound.js').replace('SAMPLE_BANK',()=>read(src+'/samples.json'));
const journal='/* Chroicocephalus philadelphia and Larus atricilla by Tony Phillips, trimmed, filtered and normalized. https://commons.wikimedia.org/wiki/File:Chroicocephalus_philadelphia.ogg https://commons.wikimedia.org/wiki/File:Larus_atricilla.ogg https://creativecommons.org/licenses/by/3.0/ */'+read(src+'/tide-journal.js')+';\n'+sound;
const embedded=(file,mime)=>JSON.stringify('data:image/'+mime+';base64,'+fs.readFileSync(src+'/'+file).toString('base64'));
function replaceOnce(s,a,b){if(s.split(a).length!==2)throw Error('Expected unique target '+a.slice(0,80));return s.replace(a,()=>b)}
function compile(s){return esbuild.buildSync({stdin:{contents:s,resolveDir:tools},bundle:true,minify:true,write:false,target:'chrome100'}).outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}
let source=(read(src+'/main.js')+'\n'+read(src+'/play.js')+'\n'+read(src+'/qa127.js')).replace('//BODY',()=>read(src+'/body.js'));
let old=read(root+'/摸鱼-1.11.html'),script=old.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1],prefix=script.slice(0,script.indexOf('(()=>'));
const capture=process.argv.includes('--capture');
const covers24=Array.from({length:15},(_,i)=>capture||i===7?'':'data:image/jpeg;base64,'+fs.readFileSync(src+'/covers/'+i+'.jpg').toString('base64'));
prefix=prefix.slice(0,prefix.indexOf('const views='))+'const views='+JSON.stringify(covers24)+prefix.slice(prefix.indexOf('],imgs=[')+1);
if(capture)source+='\n'+read(src+'/capture.js');

const allFishAssets=JSON.parse(read(root+'/路亚-1.11.html').match(/const fishSheets=(\[[\s\S]*?\])\.map\(url=>/)[1]);
const speciesAtlas='data:image/png;base64,'+fs.readFileSync(src+'/fish-atlas.png').toString('base64');

let grab=read(src+'/ui.html')+'<script>'+journal+'</script><script>'+prefix+'imgs[2]='+JSON.stringify(allFishAssets[2])+';imgs[4]='+JSON.stringify(allFishAssets[4])+';imgs[5]='+JSON.stringify(speciesAtlas)+';'+
compile(source.replace('SHELL_ATLAS',()=>embedded('shells.png','png')))+'</script></html>';
if(capture){fs.writeFileSync(root+'/build27/scene.html',grab);process.exit(0)}
fs.writeFileSync(root+'/build27/qa-grab-127.html',grab);
old=read(root+'/路亚-1.11.html');let scripts=[...old.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)],ui=scripts[0][1],engine=read(src+'/engine.js');
ui=ui.slice(0,ui.indexOf('function lureBirds(dt)'))+read(src+'/calls.js')+'\n'+ui.slice(ui.indexOf('function lureStopBuzz()'));
ui+='\nconst tideSpeciesAtlasImage=new Image();tideSpeciesAtlasImage.src='+JSON.stringify(speciesAtlas)+';fishSheets.push(tideSpeciesAtlasImage);\n';
ui=replaceOnce(ui,"JSON.parse(localStorage.tideline1||'{}')","JSON.parse(localStorage.tideline112||localStorage.tideline1||'{}')");
ui=replaceOnce(ui,'localStorage.tideline1=JSON.stringify(S)','localStorage.tideline112=JSON.stringify(S)');
const trip=['辽宁','大连金石滩','海蚀岩岸',5,9,13,9,'黑鲪 2.2 0.82 0 普通,花鲈 6 0.35 3 少见,黑鲷 3.5 0.75 1 少见,牙鲆 5 0.96 5 稀有,大黄鱼 4 0.68 1 珍稀',320,0x286d7a,'金石滩 岩拱湾 砾石岬 潮沟 外礁'];
engine=replaceOnce(engine,'const cityBank=','trip.push('+JSON.stringify(trip)+');\nconst cityBank=');
engine=replaceOnce(engine,'function block(x,y,z,w,h,d,c,tilt=0){',`if(k===10){
  patch(380,45,(u,v)=>{let x=(u-.5)*420,d=v*63-2,z=shore(x)+d;return [x,nativeBank(x,d),z,C(d<4?0xc1ae86:0x797a53).multiplyScalar(range(.85,1.1))]});
  for(let j=0;j<210;j++){let x=range(-105,105),d=range(-1,9);if(abs(x)<3)continue;let r=range(.18,1.6);put('stone',x,nativeBank(x,d),shore(x)+d,r*1.6,r*.75,r,0x8c8776,j)}
  for(let side of [-1,1])for(let k=0;k<14;k++){let x=side*(18+k*.85),z=shore(x)+7+k*.8;for(let j=0;j<7;j++)put('stone',x+j*.25,j*.62+1,z,3.7,.46,4, j%3?0x706757:0xa79a7e,.12,.16)}
  for(let k=0;k<13;k++){let a=k*PI/12;put('stone',14+5*cos(a),1+5*sin(a),shore(14)-12,1.5,1.6,3.3,0x776d5b,a)}
  for(let j=0;j<25;j++){let x=range(-90,90),z=shore(x)+range(12,30);tree(x,nativeBank(x,z-shore(x)),z,range(3,6),true)}
  return;
 }
 function block(x,y,z,w,h,d,c,tilt=0){`);
engine=replaceOnce(engine,'yaw=[.81,-.32,1.05,1.02,.24,-.17,1.03,.36,-.28,.16][site-14]','yaw=[.81,-.32,1.05,1.02,.24,-.17,.91,.36,-.28,.16,.38][site-14]');
engine=engine.replaceAll('.42*Math.cbrt(kg)','(.34*Math.sqrt(kg)+.10)').replaceAll('.42*Math.cbrt(followWeight)','(.34*Math.sqrt(followWeight)+.10)');
let location=[...trip.slice(0,7),'Asia/Shanghai',trip[7]];
const jinshi='data:image/jpeg;base64,'+fs.readFileSync(root+'/参考实景/路亚/大连金石滩/01.jpg').toString('base64');
ui=replaceOnce(ui,'const gear=',`locations.push(${JSON.stringify(location)});newViews.push(${JSON.stringify(jinshi)});const gear=`);
ui=ui.replaceAll('[14,15,16,17,18,19,20,21,22,23,13,0,1,2,3,4,5,6,7,8,9,10,11,12]','[13,5,16,22,24,8,18,2,6,20,9,17,21,1,14,15,3,7,23,0,4,19,12,10,11]');
ui=replaceOnce(ui,'function land(){\n',`function land(){
 const caughtName=fish[0],speciesLimit=Number(fish[1]),rarity=(list.find(x=>x[0]===caughtName)||[])[4]||'普通';
 TideJournal.capture({uid:'lure:'+caughtName+':'+Date.now()+':'+(S.book[caughtName]?.count||0),name:caughtName,kg,rarity,mode:'lure',where:L[0]+' · '+L[1],trophy:kg>=speciesLimit*.88},S.sound?ac:null);
 `);
ui=replaceOnce(ui,'S.book[f]=v\n','S.book[f]=v;save()\n');
ui=ui.replace('山河十景 · 前十处为新增钓场','山河与海岸 · 新增大连金石滩');
ui=replaceOnce(ui,"const SITE_LEVELS=[10,7,4,8,10,1,4,9,3,5,12,12,11,0,7,8,1,6,3,11,5,6,2,9,2];const siteLv=i=>SITE_LEVELS[i]??0;","const SITE_LEVELS=[19,13,7,16,20,1,8,17,5,10,23,24,22,0,14,15,2,11,6,21,9,12,3,18,4];const siteLv=i=>SITE_LEVELS[i]??0;const siteNeed=i=>{let l=siteLv(i);return 100*l+35*l*(l-1)/2};const spotUnlocked=i=>S.xp>=siteNeed(i);");
ui=replaceOnce(ui,"if(!S.peninsulaSeen){S.spot=13;S.peninsulaSeen=true;save()}","S.xp??=0;if(!S.peninsulaSeen){S.spot=13;S.peninsulaSeen=true;save()}if(!spotUnlocked(S.spot)){S.spot=13;save()}");
ui=replaceOnce(ui,"function travel(i){S.spot=i;save();aim=.48;reset();closeMenu();window.lake?.keys.clear()}","function travel(i){if(!spotUnlocked(i)){let n=$('notice');if(n)n.innerText='「'+locations[i][0]+' · '+locations[i][1]+'」需要 '+siteNeed(i)+' 经验解锁，当前经验 '+S.xp+'（还差 '+(siteNeed(i)-S.xp)+'）';return}S.spot=i;save();aim=.48;reset();closeMenu();window.lake?.keys.clear()}");
ui=replaceOnce(ui,"money=()=>'<em>◈ '+S.cash+'</em>　Lv.'+(1+Math.floor(Math.sqrt(S.xp/100)))","money=()=>'<em>◈ '+S.cash+'</em>　Lv.'+(1+Math.floor(Math.sqrt(S.xp/100)))+' · 经验 '+S.xp");
ui=replaceOnce(ui,"渔场等级按鱼种稀有度与经济价值估算，每两个渔场一级；半岛溪流为 0 级入门钓场。","共 25 个钓场，按难度由低到高排列，每个钓场独立一级（Lv.0–Lv.24）；开始只有 0 级「半岛溪流」免费开放，其余钓场累计经验达标后解锁，越往后所需经验越多。");
old_list=".map(([a,i])=>'<button class=\"card '+(i===S.spot?'chosen':'')+'\" onclick=\"travel('+i+')\"><canvas class=\"thumb\"></canvas><span><b>'+a[0]+' · '+a[1]+'</b>　'+(i===1&&isWinter()?'冰钓':a[2])+' <em class=\"lv\">Lv.'+siteLv(i)+'</em><small>'+fishBrief(a[8])+'</small><small class=\"spotDesc\">'+SITE_INTRO[i]+'</small></span>›</button>').join('')";
new_list=".map(([a,i])=>{let lk=!spotUnlocked(i);return '<button class=\"card '+(i===S.spot?'chosen':'')+(lk?' locked':'')+'\" onclick=\"travel('+i+')\"><canvas class=\"thumb\"></canvas><span><b>'+a[0]+' · '+a[1]+'</b>　'+(i===1&&isWinter()?'冰钓':a[2])+' <em class=\"lv\">Lv.'+siteLv(i)+'</em>'+(lk?' <em class=\"lockTag\">未解锁 · 需经验 '+siteNeed(i)+'</em>':'')+'<small>'+fishBrief(a[8])+'</small><small class=\"spotDesc\">'+SITE_INTRO[i]+'</small>'+(lk?'<small class=\"lockNeed\">当前经验 '+S.xp+' / '+siteNeed(i)+'</small>':'')+'</span>›</button>'}).join('')";
ui=replaceOnce(ui,old_list,new_list);

// Keep the 1.11 bird and bite patches in the UI script; only rebuild its 3D engine.
let frame=scripts[1][1].slice(scripts[1][1].indexOf('let prev=0,lastHUD=-1'));
frame=frame.replace("if($('overlay').hidden)tick(dt)","if($('overlay').hidden&&!TideJournal.isOpen)tick(dt)").replace('lake.update(dt)','if(!TideJournal.isOpen)lake.update(dt)');
let lure=old.slice(0,scripts[0].index)+'<script>'+journal+'</script><script>'+ui+'</script><script>'+compile(engine)+'\nTideJournal.mount();\n'+frame+'</script>'+old.slice(scripts[1].index+scripts[1][0].length);
lure=replaceOnce(lure,'<button id="place" onclick="menu(0)"></button>','<div id="place"></div>');
lure=replaceOnce(lure,'</style><canvas id="view3">','#change{display:inline-block;vertical-align:middle;margin-left:8px;white-space:nowrap;padding:5px 11px;font-size:13px;font-weight:700;line-height:1.25;border-radius:12px;color:#08212b;background:#91f3d7;box-shadow:0 2px 10px #91f3d755}\n@media(max-width:720px){#change{margin-left:5px;padding:4px 8px;font-size:11px;border-radius:10px}}\n</style><canvas id="view3">');
lure=replaceOnce(lure,'</style><canvas id="view3">','.card.locked{opacity:.62;filter:saturate(.5)}.lockTag{display:inline-block;font-size:11px;color:#ffd27a;border:1px solid #ffd27a88;border-radius:6px;padding:0 6px;margin-left:6px;vertical-align:middle;font-weight:600;font-style:normal}.lockNeed{color:#ffd27a!important;opacity:.95}\n</style><canvas id="view3">');
lure=replaceOnce(lure,"'</small><br><b>'+L[1]+' ﹀</b>'","'</small><br><b>'+L[1]+'</b><button id=\"change\" onclick=\"menu(0)\" aria-label=\"换场\" title=\"换场 · 打开钓场\">换场</button>'");
lure=lure.replaceAll('1.11','1.27');fs.writeFileSync(root+'/路亚-1.27.html',lure);
// Package the two self-contained documents with exact shared image deduplication.
let images=[],covers=['grab','cast'].map(n=>'data:image/jpeg;base64,'+fs.readFileSync(root+'/build18/'+n+'Cover.jpg').toString('base64'));
const hook=`<script>(()=>{let raf=requestAnimationFrame.bind(window),hold=false,pending=[],sound=[];window.requestAnimationFrame=cb=>raf(t=>{if(hold)pending.push(cb);else cb(t)});window.AudioContext=class extends AudioContext{constructor(...p){super(...p);sound.push(this)}};window.pauseGame=on=>{hold=on;for(let a of sound){if(on)a.suspend();else a.resume()}if(on)dispatchEvent(new Event('blur'));else pending.splice(0).forEach(f=>requestAnimationFrame(f))}})()</script>`;
const html=[grab,lure].map(s=>s.replace('<script>',()=>hook+'<script>').replace(/data:image\/png;base64,[\w+/=]{2000,}/g,a=>{let i=images.indexOf(a);if(i<0)i=images.push(a)-1;return '###'+i+'###'}));
let combined=read(src+'/lobby.html').replace('<main>', '<main>'+credits).replace('DATA_HERE',()=>JSON.stringify({images,covers,html}).replaceAll('<','\\u003c')).replace('第一人称 · 离线游玩','1.27 · 第一人称 · 离线游玩');
fs.writeFileSync(root+'/build27/qa-combined-127.html',combined);
console.log('Built 1.27: grabbing, lure fishing, combined lobby.');
