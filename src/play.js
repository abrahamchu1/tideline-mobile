let duel=null
const RARITY_HARD={普通:1,少见:1.1,稀有:1.26,珍稀:1.55},BIG_FISH_KG=3,BIG_EASE=.94
function duelHard(f){
 const h=min(2.2,(RARITY_HARD[f.rarity]||1)*(1+clamp((f.kg-1.2)/5,0,.7)))
 return f.kg>=BIG_FISH_KG?h*BIG_EASE:h
}
function beginDuel(){
 const big=held.kg>=BIG_FISH_KG,mass=Math.sqrt(held.kg)*(big?.95:1),hard=held.hard=duelHard(held)
 duel={energy:1,tension:.45,surging:false,surgeDur:0,surgeLeft:0,rest:(.75+Math.random()*.35)/Math.sqrt(hard),dur:(3.8+mass*.95)*Math.pow(hard,.42),force:.12,side:0,grip:.7,slip:0,beat:0,cool:0,hard,jolt:.36+Math.random()*.24,lost:''}
 mode='fight';phase=0;reach=1
}
function struggle(dt,x,z){
 const d=duel,mass=Math.sqrt(held.kg),tight=pressed!==null,h=d.hard,drop=.6+.35*(h-1)
 if(mode==='lost'){
  d.slip=smooth(0,.48,phase)
  if(phase>=.48){
   const why=d.lost
   held.m.visible=false
   fish.push({...held,m:undefined,x,z,a:yaw-PI/2,next:t+.38,burst:.85})
   ripple(x,z,2);held=null;duel=null;mode='wade';phase=0;hold=false;say(why==='escape'?'抓力见底 · 鱼挣脱了':'抓力太满 · 脱手了',2.6)
  }
  return
 }
 d.beat-=dt
 if(d.surging){
  d.surgeLeft-=dt
  d.force=min(1,d.force+dt*3.4)
  d.tension=clamp(d.tension+(tight?dt*(.46+mass*.075)*h:-dt*drop),0,1)
  d.energy=min(1,d.energy+dt*.012)
  d.jolt-=dt
  if(d.jolt<=0&&d.surgeLeft>0){
   d.jolt=.36+Math.random()*.24
   d.tension=clamp(d.tension+(.03+.05*h)*(.6+.8*Math.random()),0,1)
   ripple(x,z,.78);navigator.vibrate?.(28)
  }
  if(d.surgeLeft<=0){
   d.surging=false;d.rest=(.55+mass*.12+Math.random()*.45)/Math.sqrt(h);d.cool=.8
  }
 }else{
  d.force=max(.12,d.force-dt*1.5)
  d.tension=clamp(d.tension+(tight?dt*(.115+mass*.028)*h:-dt*drop),0,1)
  d.cool=max(0,d.cool-dt)
  if(tight)d.energy=max(0,d.energy-dt*(d.cool>0?1.5:1)/d.dur)
  else d.energy=min(1,d.energy+dt*.015)
  d.rest-=dt
  if(d.rest<=0&&d.energy>.06){
   d.surging=true;d.surgeDur=d.surgeLeft=(.62+mass*.16+Math.random()*.26)*Math.pow(h,.22)
   d.force=max(d.force,.4);d.jolt=.36+Math.random()*.24;navigator.vibrate?.([40,35,40])
  }
 }
 d.grip+=(((tight&&!d.surging)?1:tight?.46:.2)-d.grip)*min(1,dt*10)
 if(d.beat<=0){
  d.beat=.4-.2*d.force
  let off=held.size*.29*sin(t*17)
  ripple(x+off*cos(yaw),z+off*sin(yaw),.5+d.force*.78)
 }
 if(d.tension>=1){mode='lost';phase=0;d.lost='slip';d.grip=0;navigator.vibrate?.(160);return}
 if(d.tension<=0){mode='lost';phase=0;d.lost='escape';d.grip=0;ripple(x,z,.9);navigator.vibrate?.(130);return}
 if(d.energy<=0){mode='lift';phase=0;duel=null;reach=1;ripple(x,z,1.45);navigator.vibrate?.(55)}
}
function showDuel(){
 let d=duel
 $('duel').hidden=mode!=='fight'
 if(mode==='lost'){$('tip').textContent=d?.lost==='escape'?'抓力见底 · 鱼挣脱了':'抓力太满 · 脱手了';$('action').textContent='脱手';return}
 if(mode!=='fight')return
 let down=pressed!==null,rush=d.surging,low=d.tension<=.22,high=d.tension>=.8
 $('force').style.width=d.energy*100+'%'
 $('force').style.background=d.cool>0?'#57dfbc':'#ffce7d'
 $('energy').style.width=d.tension*100+'%'
 $('energy').style.background=high||low?'#ff624e':rush?'#ffba51':'#57dfbc'
 $('amount').textContent=Math.round(d.energy*100)+'%'
 $('reserve').textContent=Math.round(d.tension*100)+'%'
 $('action').textContent=rush?(down?'快松开':'等它冲完'):(held.kg>8||(held.kg>=3&&d.energy<=.5)?'用力抱稳':'用力抓')
 $('tip').textContent=held.name+'【'+held.rarity+'】'+held.kg+' kg'+(held.protect?' · 国家'+held.protect+'保护动物':'')+' · '+(high?'抓力见顶，快松手，否则脱手':low?'抓力见底，快抓紧，否则挣脱':rush?(down?'鱼在猛冲！松一点，别让抓力见底':'抓力回落中，等它冲完再抓紧'):(down?(d.cool>0?'它没劲了！趁现在用力抓':'用力抓，抓力见顶前记得松手'):'松开缓冲，抓力正在回落'))
}

let X,Z,yaw,pitch,t=0,depth,mode,hold,reach,phase,fish,loot,held,contact,progress,coins,elapsed,step,until=0,message='',save={gold:0,best:0,level:0,day:0,xp:0},keys=new Set(),stick=[0,0],modal=document.querySelector('aside'),card=document.querySelector('article')
try{Object.assign(save,JSON.parse(localStorage.reef112||localStorage.reef01||'{}'))}catch{}
placeID=save.waterID??0;if(placeID===7)placeID=0;const RARITY_COLOR={普通:'#d7e3e2',少见:'#8fe3b0',稀有:'#6cc6ff',珍稀:'#ffcf5c'};
const PROTECTED={'胭脂鱼':'二级','岩原鲤':'二级'},protectionOf=n=>PROTECTED[n]||'';
const SESSION_SEC=300
const FISH_DB={"银鲫":[0,34,"普通",0.26,1.2],"麦穗鱼":[1,56,"普通",0.02,0.06],"团头鲂":[2,40,"少见",0.55,3.0],"黄尾鲴":[3,49,"少见",0.19,0.9],"鲮":[4,33,"稀有",0.63,3.0],"斑鳢":[5,33,"稀有",0.63,3.0],"鳡鱼":[6,68,"珍稀",3.6,12.0],"大口黑鲈":[7,23,"普通",0.88,4.0],"胭脂鱼":[8,80,"珍稀",2.1,7.0],"白甲鱼":[9,43,"少见",0.45,1.8],"兰州鲇":[10,22,"珍稀",2.1,10.0],"赤眼鳟":[11,32,"稀有",0.67,3.2],"光唇鱼":[12,110,"稀有",0.09,0.45],"中华花鳅":[13,221,"稀有",0.01,0.05],"鲤鱼":[14,21,"普通",1.21,5.5],"鲫鱼":[15,36,"普通",0.22,1.0],"草鱼":[16,29,"少见",1.5,6.0],"鲢鱼":[17,22,"普通",0.99,4.5],"青鱼":[18,46,"稀有",2.52,9.0],"鳙鱼":[19,19,"普通",1.76,8.0],"翘嘴鲌":[20,29,"少见",1.5,6.0],"红鳍鲌":[21,29,"普通",0.44,2.0],"乌鳢":[22,33,"少见",1,4.0],"鲶鱼":[23,19,"普通",1.76,8.0],"黄颡鱼":[24,48,"普通",0.09,0.4],"鳜鱼":[25,59,"稀有",1.12,4.0],"白条":[26,79,"普通",0.04,0.2],"马口鱼":[27,48,"普通",0.09,0.42],"宽鳍鱲":[28,55,"普通",0.06,0.26],"倒刺鲃":[29,37,"少见",0.75,3.0],"黄鳝":[30,79,"少见",0.25,1.2],"泥鳅":[31,93,"普通",0.03,0.12],"棒花鱼":[32,83,"普通",0.04,0.17],"中华鳑鲏":[33,123,"普通",0.01,0.04],"高体鳑鲏":[34,123,"普通",0.01,0.05],"鳗鲡":[35,93,"珍稀",1.35,4.5],"黄黝鱼":[36,123,"普通",0.01,0.05],"沙塘鳢":[37,133,"普通",0.05,0.24],"粗唇鮠":[38,47,"少见",0.21,1.0],"银鲴":[39,49,"少见",0.19,0.9],"光倒刺鲃":[40,62,"稀有",0.98,4.0],"大眼鳜":[41,40,"少见",0.36,1.7],"三角鲂":[42,38,"少见",0.42,2.0],"长春鳊":[43,40,"少见",0.34,1.6],"斑点叉尾鮰":[44,20,"普通",1.32,7.0],"华鳈":[45,151,"普通",0.03,0.16],"银鱼":[46,56,"普通",0.01,0.03],"瓦氏黄颡鱼":[47,50,"少见",0.18,0.85],"长吻鮠":[48,55,"稀有",1.4,5.0],"青梢鲌":[49,38,"少见",0.42,2.0],"似鳊":[50,75,"普通",0.05,0.23],"黑鳍鳈":[51,81,"普通",0.04,0.18],"银鮈":[52,93,"普通",0.03,0.12],"青鳉":[53,123,"普通",0.01,0.01],"细鳞斜颌鲴":[54,44,"少见",0.25,1.2],"花䱻":[55,35,"少见",0.53,2.5],"子陵吻虾虎鱼":[56,98,"普通",0.02,0.1],"尖头鱥":[57,102,"普通",0.02,0.09],"中华沙鳅":[58,189,"普通",0.02,0.08],"六线鱼":[59,92,"少见",0.27,1.3],"黑鲪":[60,40,"少见",0.55,2.2],"牙鲆":[61,55,"稀有",1.4,5.0],"斑尾刺虾虎鱼":[62,172,"少见",0.04,0.19],"花鲈":[63,19,"普通",1.54,7.0],"黄姑鱼":[64,31,"少见",1.2,4.8],"金目鲈":[65,26,"少见",2.25,9.0],"弹涂鱼":[66,218,"稀有",0.02,0.09],"东星斑":[67,62,"稀有",0.98,3.5],"老鼠斑":[68,124,"珍稀",0.54,1.8],"大黄鱼":[69,96,"珍稀",1.2,4.0],"花尾胡椒鲷":[70,71,"稀有",0.63,3.0],"蓝鳍鲹":[71,26,"少见",2.25,6.0],"月斑蝴蝶鱼":[72,242,"少见",0.04,0.21],"黑鲷":[73,24,"普通",0.77,3.5],"黄鳍鲷":[74,42,"少见",0.5,2.0],"真鲷":[75,62,"稀有",0.98,3.5],"鲻鱼":[76,27,"普通",0.57,2.6],"梭鱼":[77,22,"普通",0.99,3.0],"暗缟虾虎鱼":[78,218,"普通",0.02,0.09],"矛尾虾虎鱼":[79,175,"普通",0.04,0.18],"鲬鱼":[80,28,"普通",0.48,1.8],"小黄鱼":[81,49,"少见",0.21,0.55],"褐菖鲉":[82,130,"普通",0.09,0.45],"海鲫":[83,125,"少见",0.1,0.5],"星鳗":[84,86,"少见",0.34,1.6],"条纹石鲷":[85,64,"稀有",0.84,4.0],"斑石鲷":[86,103,"稀有",0.63,3.0],"沙尖鱼":[87,45,"普通",0.11,0.5],"青斑":[88,52,"稀有",1.68,6.0],"红鳍笛鲷":[89,31,"少见",1.25,5.0],"花身鯻":[90,119,"少见",0.13,0.6],"金钱鱼":[91,116,"少见",0.14,0.65],"黄斑篮子鱼":[92,132,"少见",0.29,1.4],"褐篮子鱼":[93,101,"少见",0.21,1.0],"白点河鲀":[94,173,"少见",0.13,0.6],"黑边石斑鱼":[95,118,"少见",0.42,2.0],"青衣":[96,118,"少见",0.42,2.0],"双带海葵鱼":[97,329,"普通",0.02,0.08],"五带豆娘鱼":[98,281,"普通",0.03,0.13],"三斑宅泥鱼":[99,317,"普通",0.02,0.09],"大眼鲹":[100,20,"普通",1.14,3.0],"蓝圆鲹":[101,36,"普通",0.22,0.6],"竹荚鱼":[102,36,"普通",0.22,0.65],"蓝带笛鲷":[103,134,"少见",0.27,1.3],"线纹鳗鲶":[104,140,"普通",0.07,0.35],"黄金鲹":[105,113,"少见",0.48,2.3]};
const SITE_NAMES={"0":["银鲫","麦穗鱼","鲤鱼","鲫鱼","草鱼","鲢鱼","鳙鱼","翘嘴鲌","红鳍鲌","乌鳢","鲶鱼","白条","泥鳅","棒花鱼","中华鳑鲏","斑点叉尾鮰","银鱼","银鮈","青鳉"],"1":["团头鲂","黄尾鲴","鲤鱼","鲫鱼","草鱼","鲢鱼","青鱼","红鳍鲌","黄颡鱼","黄鳝","泥鳅","高体鳑鲏","黄黝鱼","沙塘鳢","三角鲂","长春鳊","似鳊","黑鳍鳈","花䱻"],"2":["鲮","斑鳢","草鱼","鲢鱼","青鱼","鳙鱼","翘嘴鲌","鳜鱼","倒刺鲃","粗唇鮠","银鲴","光倒刺鲃","大眼鳜","瓦氏黄颡鱼","长吻鮠","青梢鲌","细鳞斜颌鲴"],"3":["鳡鱼","大口黑鲈","鲤鱼","鲫鱼","草鱼","鲢鱼","青鱼","鳙鱼","翘嘴鲌","红鳍鲌","乌鳢","鲶鱼","黄颡鱼","鳜鱼","黄鳝","三角鲂","长春鳊","斑点叉尾鮰","银鱼","青梢鲌","黑鳍鳈","花䱻"],"4":["胭脂鱼","白甲鱼","鳜鱼","马口鱼","宽鳍鱲","倒刺鲃","鳗鲡","粗唇鮠","银鲴","光倒刺鲃","大眼鳜","华鳈","瓦氏黄颡鱼","长吻鮠","细鳞斜颌鲴","子陵吻虾虎鱼","尖头鱥","中华沙鳅"],"5":["兰州鲇","赤眼鳟","鲤鱼","鲫鱼","草鱼","鲢鱼","鳙鱼","乌鳢","鲶鱼","鳜鱼","白条","棒花鱼","银鮈"],"6":["光唇鱼","中华花鳅","鲤鱼","鲫鱼","草鱼","黄颡鱼","白条","马口鱼","宽鳍鱲","黄鳝","泥鳅","中华鳑鲏","高体鳑鲏","鳗鲡","黄黝鱼","沙塘鳢","华鳈","似鳊","青鳉","子陵吻虾虎鱼","尖头鱥","中华沙鳅"],"8":["花鲈","黄姑鱼","黑鲷","黄鳍鲷","真鲷","鲻鱼","梭鱼","矛尾虾虎鱼","鲬鱼","小黄鱼","星鳗","条纹石鲷","斑石鲷","花身鯻","蓝圆鲹","竹荚鱼"],"9":["金目鲈","弹涂鱼","黑鲷","黄鳍鲷","鲻鱼","沙尖鱼","青斑","红鳍笛鲷","花身鯻","金钱鱼","黄斑篮子鱼","褐篮子鱼","白点河鲀","线纹鳗鲶"],"10":["六线鱼","黑鲪","黑鲷","真鲷","鲻鱼","梭鱼","暗缟虾虎鱼","鲬鱼","褐菖鲉","海鲫","星鳗","条纹石鲷"],"11":["牙鲆","斑尾刺虾虎鱼","黑鲷","真鲷","鲻鱼","梭鱼","暗缟虾虎鱼","矛尾虾虎鱼","鲬鱼","小黄鱼","褐菖鲉","海鲫","星鳗"],"12":["东星斑","老鼠斑","青斑","红鳍笛鲷","金钱鱼","黄斑篮子鱼","褐篮子鱼","白点河鲀","黑边石斑鱼","青衣","双带海葵鱼","五带豆娘鱼","三斑宅泥鱼","蓝带笛鲷","线纹鳗鲶"],"13":["大黄鱼","花尾胡椒鲷","黑鲷","黄鳍鲷","真鲷","鲻鱼","条纹石鲷","斑石鲷","沙尖鱼","青斑","花身鯻","褐篮子鱼","黑边石斑鱼","大眼鲹","蓝圆鲹","竹荚鱼","黄金鲹"],"14":["蓝鳍鲹","月斑蝴蝶鱼","斑石鲷","沙尖鱼","黄斑篮子鱼","白点河鲀","黑边石斑鱼","青衣","双带海葵鱼","五带豆娘鱼","三斑宅泥鱼","大眼鲹","蓝带笛鲷","黄金鲹"]};
const PACKAGE_FEE={0:150,1:530,2:890,3:810,4:610,5:920,6:640,8:450,9:800,10:780,11:880,12:820,13:1400,14:1320};
let pond=placeID<7,types,sets=[]
let sessionFee=0,sessionLeft=SESSION_SEC,sessionStarted=false,sessionEnded=false,warn30=false,warn10=false,settleNext=null,lastHudNet=null,lastHudSec=null
let hotValue=100
function siteBrief(i){const a=SITE_NAMES[i]||[];return '特有：'+(a[0]||'')+' · '+(a[1]||'')+'　共 '+a.length+' 种鱼'}
function packageFee(i=placeID){return PACKAGE_FEE[i]||0}
// 渔场等级：每个渔场独立一级，按难度由低到高排列（0-13 级）；月弦湖固定 0 级免费。
const SITE_LEVEL=[0,1,3,5,2,4,6,0,7,8,9,10,11,12,13]
const SITE_ORDER=[0,1,4,2,5,3,6,8,9,10,11,12,13,14]
// 经验解锁：等级 L 的渔场需要 100*L+35*L*(L-1)/2 经验（逐级递增）；0 级渔场免费。
const SITE_UNLOCK_XP=lv=>100*lv+35*lv*(lv-1)/2
function siteUnlocked(i){return save.xp>=SITE_UNLOCK_XP(SITE_LEVEL[i]||0)}
function pondNext(){let best=null;for(let i of SITE_ORDER){let lv=SITE_LEVEL[i];if(lv>0&&save.xp<SITE_UNLOCK_XP(lv)&&(!best||lv<best.lv))best={lv,need:SITE_UNLOCK_XP(lv)}}return best?('下一档 '+best.lv+' 级渔场需 '+best.need+' 经验'):'已解锁全部渔场'}
const SITE_INTRO=["步道沿着弧形浅湾展开。静水区的水草给小鱼提供了藏身处。","飞檐水榭倒映在塘心。草食鱼常在缓流接入池塘的地方觅食。","石岸下水深变化大，暖水库湾连着山间支流。","芦苇围着葫芦形深塘。水草边和开阔水面各有伏击猎物的鱼。","石塔与吊脚楼隔水相望，山溪穿过卵石浅滩。摸到胭脂鱼须放生。","沙丘间的月牙形水塘与北方大河相通，岸边浅滩向泥沙深槽延伸。","山溪沿石渠流入古村，白墙黛瓦映在水面。石缝和沙底适合小型底栖鱼藏身。","","草坡下的浅色花岗岩围出潮池，潮沟通向近岸沙底。","咸淡水在棚屋下交汇，木桩和红树林根系间有大片泥滩。","北方近海的灰白卵石滩。水温偏低，礁隙是近岸鱼的藏身处。","松林下的岩池连着浅海沙滩，退潮后留意贴着沙底的鱼。","暖海中的玄武岩柱围住珊瑚沙岸，礁盘藏着斑点各异的石斑鱼。","倾斜的岩层延伸到浅湾。涨潮时，沙底和礁区的鱼会沿潮沟进入。","暖流经过山湾外的岛礁。清澈的岩池与珊瑚礁相通。"]
if(!siteUnlocked(placeID)){placeID=save.waterID=0;pond=true;save.pond=true;persist()}
let models=[]
let spawnSequence=0,releasedRun=[];save.released??={};save.xp??=0
const CATCH_RARITY_XP={普通:1,少见:1.5,稀有:2.4,珍稀:4}
function catchXP(f){return Math.max(1,Math.round((8+f.kg*2)*(CATCH_RARITY_XP[f.rarity]||1)))}
function rollKg(t){const lo=t[4],hi=t[5],u=Math.pow(R(0,1),.58);return +(lo+(hi-lo)*u).toFixed(2)}
function spawn(k,x,z){let uid=['fish33',placeID,save.day,types[k][1],spawnSequence++].join(':');if(save.released[uid])return;let kg=rollKg(types[k]);fish.push({uid,k,x,z,hidden:types[k][0]>=200,wild:true,a:R(0,6.28),kg,next:t+R(.3,4),size:min(.9,.17+.30*Math.sqrt(kg))})}
function reset(){
 const cp=$('catchPop');if(cp){cp.hidden=true;cp.className=''}clearTimeout(pricePopTimer);clearTimeout(pricePopHide)
 const fx=$('endFx');if(fx){fx.hidden=true;fx.className='';fx.innerHTML=''}
 card.className='';settleNext=null;spawnSequence=0;releasedRun=[];duel=null;clearTub();rebuild();rebuildReferenceCoast();seed^=Math.imul(save.day+1,419983);pressed=null;pace=searching=0;jetAge=view=0;tail=3;
 models.forEach(m=>m.visible=false)
 types=SITE_NAMES[placeID].map(n=>{const d=FISH_DB[n];return [d[0],n,d[1],d[2],d[3],d[4]]})
 models=sets[placeID]??=types.map(([id])=>{let m=model(id);cam.add(m);return m})
 valley.visible=pond;sea.visible=ocean.visible=!pond;frames=0;U.inland.value=+pond;U.spl.value.forEach(a=>a.z=-10)
 scene.fog.density=placeID===0?.014:pond?.019:.025;scene.background.set(waters[placeID][5])
 const mv=types.map(t=>t[5]*t[2]).sort((a,b)=>b-a);hotValue=max(80,Math.round((mv.slice(0,4).reduce((a,b)=>a+b,0)/min(4,mv.length))*.55))
 X=0;Z=bankZ;depth=1.31;yaw=0;pitch=pond?([0,4,5,6].includes(placeID)?-.105:-.215):-.234;mode='bank';hold=false;reach=phase=progress=coins=elapsed=step=0;loot=[];held=contact=null;fish=[]
 sessionFee=packageFee(placeID);sessionLeft=SESSION_SEC;sessionStarted=false;sessionEnded=false;warn30=false;warn10=false
 for(let k=0;k<types.length;k++){
  const r=types[k][3],ex=k<2
  const cnt=ex?({普通:4,少见:3,稀有:2,珍稀:2}[r]||2):(pond?({普通:3,少见:2,稀有:1,珍稀:1}[r]||1):({普通:2,少见:2,稀有:1,珍稀:1}[r]||1))
  for(let j=0;j<cnt;j++){let a=R(0,PI*2),d=rimAt(a)*(pond?R(.24,.76):R(.22,.54));spawn(k,cos(a)*d,sin(a)*d)}
 }
 if(pond)fish.slice(0,14).forEach((f,i)=>{
  let home=refuges[i%6],a=i*2.4
  f.home=home;f.x=home.x+cos(a)*.94;f.z=home.z+sin(a)*.94
 })
 $('site').textContent=waters[placeID][0];const _rn=$('runNo');if(_rn)_rn.textContent='　·　包场第 '+(save.day+1)+' 场'
 models.forEach(m=>m.visible=false);modal.hidden=true;until=0
 initSessionHud()
}
function say(s,d=2){message=s;until=t+d}
let pricePopTimer=0,pricePopHide=0
function pricePop(f){
 const el=$('catchPop');if(!el)return
 const hot=f.value>=hotValue,burst=el.querySelector('.cp-burst'),badge=el.querySelector('.cp-badge')
 el.className=hot?'hot':''
 el.querySelector('.cp-name').textContent=f.name+'【'+f.rarity+'】 · '+f.kg+' kg · +'+catchXP(f)+' 经验'
 el.querySelector('.cp-price').textContent='¥ '+f.value
 badge.textContent=hot?'高价值鱼获':''
 badge.hidden=!hot;burst.innerHTML=''
 if(hot){
  for(let i=0;i<18;i++){
   let a=i/18*6.283+R(-.19,.19),d=R(96,168),s=document.createElement('i')
   s.style.cssText='--dx:'+Math.round(cos(a)*d)+'px;--dy:'+Math.round(sin(a)*d*.62)+'px;--rz:'+Math.round(R(-160,160))+'deg;--dl:'+Math.round(R(30,150))+'ms;--sc:'+R(.6,1.25).toFixed(2)
   burst.appendChild(s)
  }
  navigator.vibrate?.([55,45,120])
 }
 el.hidden=false;void el.offsetWidth;el.classList.add('show')
 clearTimeout(pricePopTimer);clearTimeout(pricePopHide)
 pricePopTimer=setTimeout(()=>{el.classList.remove('show');pricePopHide=setTimeout(()=>{if(!el.classList.contains('show'))el.hidden=true},400)},hot?2700:1800)
}
function action(){
 if(!modal.hidden||!mode)return
 audio()
 if(mode==='bank'){mode='pump';phase=0}
 else if(mode==='ready'){mode='enter';phase=0}
 else if(mode==='wade'){hold=true}
 else if(mode==='carry'){
  if(held?.protect){mode='releaseFish';phase=0}
  else if(distanceToTub()<=2.55&&abs(direction())<=1.12){mode='charge';phase=0}
 }
}
function stepGame(dt){
 if(boat){boat.position.y=depth+.026+.012*sin(t*2);let docked=smooth(0,.95,1.31-depth);boat.position.x=.46+6.15*docked;boat.rotation.y=-.18-1.36*docked;boat.position.y+=.17*docked;boat.visible=true}
 t+=dt;phase+=dt;U.time.value=t;let speed=0
 if(sessionStarted&&!sessionEnded){
  sessionLeft=max(0,sessionLeft-dt)
  if(sessionLeft<=0){endSession('timeout');return}
  if(!warn30&&sessionLeft<=30){warn30=true;say('还剩 30 秒！加快节奏',1.9);navigator.vibrate?.([60,50,60])}
  else if(!warn10&&sessionLeft<=10){warn10=true;say('最后 10 秒！',1.6);navigator.vibrate?.([90,60,90])}
 }
 if(mode==='pump'){depth=max(.245,depth-dt*(.108+save.level*.025));if(phase>.32){ripple(-1.94,1.6,.5);phase=0}if(depth<=.245)mode='ready'}
 if(mode==='enter'){
 let span=pond?bankZ/2.85:3.08,u=smooth(0,span,phase)
 Z=bankZ-(bankZ-.24)*u;X=1.97*sin(PI*u)
 if(Z<B&&step<=0){ripple(X,Z,.52);step=.35}
 if(phase>=span){mode='wade';X=0;if(!sessionStarted)startSessionTimer();else say('按住摸鱼，双手探入面前的水里',2.5)}
 }
 if(lotus)lotus.position.y=depth-1.31
 discharge(dt);droplets();step-=dt;pool.position.y=depth
 if(motor)motor.gain.value=mode==='pump'?.105:0
 turnStep(dt);pace=0
 if(['wade','carry','charge'].includes(mode)){
 yaw+=dt*2.2*(keys.has('ArrowRight')-keys.has('ArrowLeft'))
 pitch=clamp(pitch+dt*1.35*(keys.has('ArrowUp')-keys.has('ArrowDown')),-1.42,.25)
searching=max(0,searching-dt);
 elapsed+=dt
 let dx=stick[0]+ +keys.has('KeyD')-keys.has('KeyA'),dz=stick[1]+ +keys.has('KeyW')-keys.has('KeyS')
 speed=min(1,hypot(dx,dz));let v=dt*(hold?.73:held?1.78/(1+.043*held.kg):1.98)/max(1,hypot(dx,dz))
 let prevX=X,prevZ=Z;X+=v*(dx*cos(yaw)+dz*sin(yaw));Z+=v*(dx*sin(yaw)-dz*cos(yaw))
 if(boat&&X>5.71&&abs(Z-.4)<2.73)X=5.71;let bound=max(1,radius(X,Z)/(pond?1:.695));X/=bound;Z/=bound
 if(abs(X)<1.32&&abs(Z-B)<.88){
  if(abs(prevX)>=1.32)X=Math.sign(prevX)*1.32
  else Z=B+Math.sign(prevZ-B)*.88
 }
 pace=speed;gait+=speed*v*PI/.62
 if(speed>.12&&step<=0){step=hold?.78:.45;ripple(X,Z,.29)}
 }
 if(mode!=='wade')hold=false;if(hold&&reach===0)ripple(X+.64*sin(yaw),Z-.64*cos(yaw),.36);reach=clamp(reach+(hold?1:-1)*dt*2.55)
 let hx=X+.64*sin(yaw),hz=Z-.64*cos(yaw),near=null,best=.6
 for(let f of fish){
 if(boat&&abs(f.z-.4)<2.97&&f.x>5.51){f.x=5.51;f.a=PI}
 let d=hypot(f.x-X,f.z-Z),u=hypot(f.x-hx,f.z-hz)
 if(mode==='wade'&&reach>.7&&u<best&&hold){near=f;best=u}
 if(!f.hidden&&f.next<t){ripple(f.x,f.z,1+f.kg*.043,"burst");f.next=t+R(2.9,6.8);f.burst=.35}
 if(f.burst>0)f.burst-=dt
 let goal={x:0,z:0}
 if(abs(f.z-B)<.96&&abs(f.x)<1.4)f.a=Math.atan2(f.z-B,f.x);else if(radius(f.x,f.z)>(pond?.91:.574))f.a=Math.atan2(-f.z,-f.x)
 else if(speed>.75&&!hold&&d<1.28)f.a=Math.atan2(f.z-Z,f.x-X)
 else if(f.home&&contact!==f){
  let dx=f.x-f.home.x,dz=f.z-f.home.z
  f.a=Math.atan2(dz,dx)+PI/2+clamp((hypot(dx,dz)-1-.24*sin(t*.8+f.kg*5))*2,-1.4,1.4)
 }
 else f.a+=sin(t*1.84+f.kg)*dt*1.45
 let v=dt*(f.hidden?.025:contact===f?.095:f.burst>0?.92:.19)
 f.x+=v*cos(f.a);f.z+=v*sin(f.a);for(let h of refuges){
  let dx=f.x-h.x,dz=f.z-h.z,q=hypot(dx,dz)
  if(q<.68){let a=Math.atan2(dz,dx);f.x=h.x+.68*cos(a);f.z=h.z+.68*sin(a)}
 }
 let lim=max(1,radius(f.x,f.z)/(pond?.96:.61));f.x/=lim;f.z/=lim
 }
 if(!hold){contact=null;progress=0}if(contact&&hold&&hypot(contact.x-hx,contact.z-hz)<.72)near=contact
 if(near!==contact){progress=0;contact=near;if(contact){if(!contact.hidden)ripple(contact.x,contact.z,.88);navigator.vibrate?.([65,40,65])}}
 if(contact){
 progress+=dt/(.65+contact.kg*.097)
 if(progress>=1){
 held=contact;fish.splice(fish.indexOf(held),1);contact=null;progress=0;hold=false;beginDuel()
 let [id,name,rate,rar]=types[held.k];held.m=models[held.k];held.m.visible=true;held.name=name;held.rarity=rar;held.protect=protectionOf(name);held.value=Math.round(held.kg*rate);ripple(hx,hz,2);navigator.vibrate?.(120)
 }}
 if(duel)struggle(dt,hx,hz)
 let show=mode==='lift',liftTime=held?(held.kg<.85?.83:held.kg<3?1.19:1.81):1
 if(mode==='lift'&&phase>.24&&phase-dt<=.24)ripple(hx,hz,1.14);if(mode==='lift'&&phase>=liftTime){mode='carry';phase=reach=0;recordHeldFish()}
 let g=duel?1:show&&mode==='lift'?1-smooth(0,liftTime,phase):max(smooth(0,1,reach),.25*sin(PI*searching/.66)),bob=.012*sin(t*9)*speed
 let height=max(depth+.52,floor(X,Z)+1.47)
 cam.position.set(X,height*(1-g)+(depth+.50)*g+bob,Z)
 cam.rotation.set(pitch*(1-g)-.77*g,-yaw,duel?.012*sin(phase*14)*duel.force:0,'YXZ')
 animateGrip(g,bob)
 if(mode==='releaseFish'&&phase>=1.8)finishWildRelease()
}
function hud(){drawMap();updateSessionHud()
 $('level').textContent='水深 '+Math.round(depth*100)+' cm'
 if($('wallet'))$('wallet').textContent='钱包 ¥ '+(save.gold+(sessionStarted?coins-sessionFee:0)).toLocaleString('en-US')+' · 经验 '+save.xp
 $('bag').textContent='白盆 '+loot.length+' 尾 · 放生 '+releasedRun.length+' 尾'

 let d=distanceToTub(),a=direction(),can=d<=2.55&&abs(a)<=1.12,prot=held?.protect
 let busy=['lift','wind','flight','enter','pump','releaseFish'].includes(mode)
 $('action').style.opacity=busy||mode==='carry'&&!prot&&!can?'.58':'1'
 $('action').textContent=({bank:'启动水泵',pump:'抽水中',ready:'下水',enter:'下水中',wade:contact?Math.round(progress*100)+'%':hold?'摸索中':'按住摸鱼',lift:'抓稳中',carry:prot?(pressed!==null?'先松开':'放生'):!can?'抱鱼去白盆':pressed!==null?'先松开':'按住蓄力',charge:'松开扔鱼',wind:'出手',flight:'抛出',releaseFish:'放生中'})[mode]
 marker.visible=mode==='charge'
 let guide='白盆 '+d.toFixed(1)+' m · '+(abs(a)>1.12?(a>0?'向右转':'向左转'):d>2.55?'走近白盆':pitch>-.32?'向下看，按住蓄力':'对准白盆，按住蓄力')
 if(marker.visible){
  let p=target(),ok=inTub(p)
  marker.position.copy(p);marker.position.y=.61;marker.material.color.setHex(ok?0x45ff95:0xffb741)
  guide=Math.round(power()*100)+'% · '+(ok?'已对准，松开扔鱼':'橙圈在盆外 · 调整方向或脚步')
 }
 if(prot)guide='国家'+prot+'保护动物 · '+(mode==='lift'?'抓稳后放生回原水域':mode==='releaseFish'?'正在放生回原水域':'按行动键放生回原水域')
 $('tip').hidden=false
 $('tip').textContent=contact?'摸到了！保持按住，双手合拢':held?held.name+'【'+held.rarity+'】'+held.kg+' kg · '+(mode==='wind'||mode==='flight'?'抛出中':guide):t<until?message:({bank:'启动水泵，降低水位',pump:'正在向池外排水',ready:'水泵已停 · 点击下水走进池底',enter:'正在走入浅水',wade:!fish.length?'已全部捕获，点击收摊':hold?'慢慢移动双手，摸到鱼后保持按住':'靠近涟漪，按住摸鱼'})[mode]
}
function recordHeldFish(){
 if(!held||held.recorded)return;held.recorded=true;const limit=types[held.k][5];const recorded=TideJournal.capture({uid:held.uid,name:held.name,kg:held.kg,lengthCm:held.size*100,rarity:held.rarity,protect:held.protect||'',where:waters[placeID][0],trophy:held.kg>=limit*.88},ac);if(!recorded?.duplicate)save.xp+=Math.round(12+held.kg*3);persist()
}
function finishWildRelease(){
 const f=held;if(!f?.protect)return;save.released[f.uid]=true;const reward=Math.round(10+f.kg*2);coins+=reward;releasedRun.push({name:f.name,rarity:f.rarity,kg:f.kg,protect:f.protect,value:reward});persist();f.m.visible=false;cam.add(f.m);splash(X+.4*sin(yaw),Z-.4*cos(yaw),.65);held=null;duel=null;mode='wade';phase=reach=0;say(f.name+'（国家'+f.protect+'保护动物）已放生回原水域 · 本场不会再次摸到',3)
}
function stop(){release(pressed,true);hold=false;stick=[0,0];keys.clear();$('pad').firstChild.style.transform='';if(motor)motor.gain.value=0;if(rush){rush.gain.cancelScheduledValues(ac.currentTime);rush.gain.value=0}}
function fmtTime(s){s=max(0,Math.ceil(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function fmtMoney(n){n=Math.round(n);return n<0?'−¥ '+Math.abs(n).toLocaleString('en-US'):n>0?'+¥ '+n.toLocaleString('en-US'):'¥ 0'}
function sessionNetNow(){return sessionStarted?coins-sessionFee:0}
function initSessionHud(){
 const tn=$('feeNote'),tm=$('timer'),tc=$('timerCard'),th=$('timerHint'),pr=$('profit'),pc=$('profitCard'),pb=$('profitBar'),db=$('deltaBox')
 if(!tm||!pr)return
 if(tn)tn.textContent='包场费 −¥ '+sessionFee
 tm.textContent=fmtTime(sessionLeft)
 tc.classList.remove('warn','danger','run');tc.classList.add('idle')
 if(th)th.textContent='下水后开始计时'
 pr.textContent=fmtMoney(-sessionFee)
 pc.className='sh-card sh-profit neg'
 if(pb)pb.style.width='0%'
 if(db)db.innerHTML=''
 lastHudNet=null;lastHudSec=null
}
function updateSessionHud(){
 const tm=$('timer'),pr=$('profit');if(!tm||!pr)return
 const ts=max(0,Math.ceil(sessionLeft))
 if(ts!==lastHudSec){
  lastHudSec=ts;tm.textContent=fmtTime(ts)
  const tc=$('timerCard'),th=$('timerHint')
  tc.style.setProperty('--p',sessionStarted&&!sessionEnded?clamp(sessionLeft/SESSION_SEC,0,1):1)
  tc.classList.toggle('idle',!sessionStarted&&!sessionEnded)
  tc.classList.toggle('run',sessionStarted&&!sessionEnded)
  tc.classList.toggle('warn',sessionStarted&&ts<=60&&ts>20)
  tc.classList.toggle('danger',sessionStarted&&ts<=20)
  if(th)th.textContent=sessionEnded?'已结束':sessionStarted?(ts<=20?'最后冲刺！':ts<=60?'抓紧时间':'包场进行中'):'下水后开始计时'
 }
 const net=sessionStarted?coins-sessionFee:0
 if(net!==lastHudNet){
  const prev=lastHudNet;lastHudNet=net
  pr.textContent=fmtMoney(net)
  const pc=$('profitCard'),pb=$('profitBar')
  pc.classList.toggle('neg',net<0);pc.classList.toggle('pos',net>=0);pc.classList.toggle('recovered',sessionStarted&&coins>=sessionFee)
  if(pb)pb.style.width=(sessionFee>0?clamp(coins/sessionFee,0,1)*100:100)+'%'
  if(prev!==null&&net>prev){
   const db=$('deltaBox')
   if(db){const el=document.createElement('span');el.className='delta-up';el.textContent='+¥ '+(net-prev);el.style.left=(30+Math.random()*40)+'%';db.appendChild(el);setTimeout(()=>el.remove(),1000)}
   pc.classList.remove('bump');void pc.offsetWidth;pc.classList.add('bump')
  }
 }
}
function startSessionTimer(){sessionStarted=true;say('包场开始！5 分钟内尽量多摸鱼',2.6);navigator.vibrate?.(45)}
function countUp(el,target,dur){
 const t0=performance.now()
 const step=now=>{let u=min(1,(now-t0)/dur),e=1-Math.pow(1-u,3),v=Math.round(target*e);el.textContent=(target<0?'−¥ ':(target>0?'+¥ ':'¥ '))+Math.abs(v).toLocaleString('en-US');if(u<1)requestAnimationFrame(step)}
 requestAnimationFrame(step)
}
function makeWinFx(big){
 let h='',n=big?56:38
 for(let i=0;i<n;i++){let x=(Math.random()*106-3).toFixed(1),dr=(Math.random()*260-130).toFixed(0),rot=(Math.random()*900-450).toFixed(0),dur=(1500+Math.random()*1700).toFixed(0),d=(Math.random()*700).toFixed(0),s=(.65+Math.random()*.9).toFixed(2);h+='<i class="fx-coin" style="--x:'+x+'%;--dr:'+dr+'px;--rot:'+rot+'deg;--d:'+d+'ms;--dur:'+dur+'ms;--s:'+s+'"></i>'}
 const sparks=big?22:14
 for(let i=0;i<sparks;i++){let a=(i/sparks*360+Math.random()*10).toFixed(0),d=(Math.random()*220).toFixed(0),dur=(700+Math.random()*700).toFixed(0);h+='<i class="fx-spark" style="--a:'+a+'deg;--d:'+d+'ms;--dur:'+dur+'ms"></i>'}
 return h
}
function makeLoseFx(){
 let h='',n=26
 for(let i=0;i<n;i++){let x=(Math.random()*100).toFixed(1),d=(Math.random()*900).toFixed(0),dur=(1100+Math.random()*1200).toFixed(0),len=(7+Math.random()*12).toFixed(0),o=(.2+Math.random()*.45).toFixed(2);h+='<i class="fx-drop" style="--x:'+x+'%;--d:'+d+'ms;--dur:'+dur+'ms;--len:'+len+'vh;--o:'+o+'"></i>'}
 for(let i=0;i<9;i++){let a=(-40+Math.random()*80).toFixed(0),d=(Math.random()*180).toFixed(0),dur=(500+Math.random()*500).toFixed(0),x=(Math.random()*100).toFixed(0);h+='<i class="fx-crack" style="--x:'+x+'%;--a:'+a+'deg;--d:'+d+'ms;--dur:'+dur+'ms"></i>'}
 return h
}
function fxSound(win,big){
 try{
  if(!ac)return
  const now=ac.currentTime,notes=win?(big?[523,659,784,1046,1318]:[523,659,784]):[330,262,196]
  notes.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=win?'triangle':'sawtooth';o.frequency.value=f;g.gain.setValueAtTime(.0001,now+i*.11);g.gain.exponentialRampToValueAtTime(win?.085:.06,now+i*.11+.035);g.gain.exponentialRampToValueAtTime(.0001,now+i*.11+.42);o.connect(g).connect(ac.destination);o.start(now+i*.11);o.stop(now+i*.11+.46)})
 }catch(e){}
}
function showSettlement(reason,fee,net,started){
 const win=started&&net>=0,big=started&&fee>0&&net>=fee*1.5,rc=reason==='timeout'
 const bestF=loot.reduce((a,b)=>!a||b.value>a.value?b:a,null)
 const fx=$('endFx'),badge=!started?'—':win?(big?'大赚':'赚了'):'赔了',head=!started?'本场未开始':win?(big?'大赚特赚！':'本场盈利！'):'本场亏损'
 card.className='settle-card'
 card.innerHTML='<div class="settle '+(win?'win':started?'lose':'idle')+'">'+
  '<small>环 游　/　包场结算</small>'+
  '<div class="settle-badge"><b>'+badge+'</b><i>'+(started?(rc?'时间到':'提前收摊'):'未开场')+'</i></div>'+
  '<h2>'+head+'</h2>'+
  '<div class="settle-net" id="settleNet">¥ 0</div>'+
  '<div class="settle-formula">鱼获收入 ¥ '+coins+'　·　包场费 −¥ '+fee+'　·　本场净收益 <b>'+fmtMoney(net)+'</b></div>'+
  '<div class="settle-stats"><span><b>'+loot.length+'</b> 尾入盆</span><span><b>'+releasedRun.length+'</b> 尾放生</span>'+
  (started?'<span>'+(rc?'<b>5:00</b> 用满':'剩 <b>'+fmtTime(sessionLeft)+'</b> 收摊')+'</span>':'')+
  (bestF?'<span>最大 <b>'+bestF.name+'</b> '+bestF.kg+' kg</span>':'')+'</div>'+
  '<p class="settle-note">'+(!started?'还没下水所以不收包场费。':win?(big?'这趟包场赚得漂亮！手感和挑鱼塘的眼光都在线。':'回了包场费还有盈余，下一场可以挑更难的鱼塘试试。'):'本场收入没盖过包场费，换个鱼塘或者多摸几尾大鱼再来。')+'</p>'+
  '<div class="settle-actions"><button id="again">'+(settleNext==='change'?'选择新鱼塘':(started?'再来一场 · 包场费 ¥ '+sessionFee:'返回鱼塘'))+'</button>'+(settleNext==='change'?'':' <button id="toswitch">换场</button>')+'</div>'+
 '</div>'
 modal.hidden=false
 if(started&&fx){fx.hidden=false;fx.className=(win?'win':'lose')+(big?' big':'');fx.innerHTML=win?makeWinFx(big):makeLoseFx()}
 $('again').onclick=()=>{if(fx)fx.hidden=true;modal.hidden=true;card.className='';if(settleNext==='change'){settleNext=null;renderChangeMenu()}else reset()}
 if($('toswitch'))$('toswitch').onclick=()=>{if(fx)fx.hidden=true;modal.hidden=true;card.className='';settleNext=null;renderChangeMenu()}
 countUp($('settleNet'),started?net:0,win?(big?1100:850):700)
 fxSound(win,big)
}
function endSession(reason,next=null){
 if(sessionEnded)return
 stop();hold=false;pressed=null;duel=null;held=null;contact=null;mode='settled'
 const started=sessionStarted,fee=started?sessionFee:0,net=started?coins-fee:0
 sessionEnded=true;settleNext=next
 if(started){save.day++;save.gold+=net;save.best=max(save.best,net);persist()}
 showSettlement(reason,fee,net,started)
}
function showSwitchConfirm(){
 stop();modal.hidden=false;card.className='';if($('endFx'))$('endFx').hidden=true
 const net=coins-sessionFee
 card.innerHTML='<small>环 游　/　换场</small><h2>提前结算并换场？</h2><p>当前场次还剩 <b>'+fmtTime(sessionLeft)+'</b>，本场收益 <strong>'+fmtMoney(net)+'</strong>。</p><p>换场前会先按当前收益结算本场，再打开鱼塘列表选择新鱼塘。</p><button id=ok>提前结算</button> <button id=next>继续摸鱼</button>'
 $('ok').onclick=()=>{modal.hidden=true;endSession('manual','change')}
 $('next').onclick=()=>{modal.hidden=true}
}
function chooseSite(i){placeID=save.waterID=i;pond=save.pond=i<7;persist();reset()}
function renderChangeMenu(){
 stop();modal.hidden=false;card.className='';if($('endFx'))$('endFx').hidden=true
 const ended=sessionEnded
 card.innerHTML='<small>环 游　/　选择水域</small><h2>鱼塘与海岛潮池 · 包场价目表</h2>'+
  '<p>包场制：每场限时 5 分钟，下水后开始倒计时；每处鱼塘包场费不同，本场鱼获与放生奖励 100% 计入当场收益，时间到或收摊时结算。每个渔场独立一级，按难度由低到高排列，累计经验达标自动解锁；每处鱼塘都有 2 种只在本处出现的特有鱼种。</p>'+
  '<p class="note">已入账 '+fmtMoney(save.gold)+' · 经验 '+save.xp+' · 当前鱼塘「'+waters[placeID][0]+'」包场费 ¥ '+packageFee()+' / 5 分钟</p><p id="atlasNotice" class="note"></p>'+
  '<div id="atlas">'+SITE_ORDER.map(i=>{let [name,shape,tag]=waters[i],lk=!siteUnlocked(i);return '<button data-site="'+i+'" class="'+(lk?'locked':'')+'"><img src="'+views[i]+'"><b>'+name+'<em class=lv>'+SITE_LEVEL[i]+'级</em>'+(lk?'<em class=lockTag>未解锁 · 需经验 '+SITE_UNLOCK_XP(SITE_LEVEL[i])+'</em>':'')+'</b><small>'+shape+' · '+tag+' · 包场 ¥ '+(PACKAGE_FEE[i]||0)+' / 5 分钟</small><small>'+siteBrief(i)+'</small><small class=spotDesc>'+SITE_INTRO[i]+'</small>'+(lk?'<small class=lockNeed>当前经验 '+save.xp+' / '+SITE_UNLOCK_XP(SITE_LEVEL[i])+'</small>':'')+'</button>'}).join('')+'</div>'+(!ended?'<button id=next>返回</button>':'')
 if($('next'))$('next').onclick=()=>{modal.hidden=true}
 card.querySelectorAll('[data-site]').forEach(b=>b.onclick=()=>{
  let i=Number(b.dataset.site)
  if(!siteUnlocked(i)){let need=SITE_UNLOCK_XP(SITE_LEVEL[i]);if($('atlasNotice'))$('atlasNotice').textContent='「'+waters[i][0]+'」需要 '+need+' 经验解锁，当前经验 '+save.xp+'（还差 '+(need-save.xp)+'）';return}
  if(i===placeID&&!ended){modal.hidden=true;return}
  chooseSite(i)
 })
}
function openChange(){
 if(!mode||pending())return
 if(sessionStarted&&!sessionEnded){showSwitchConfirm();return}
 renderChangeMenu()
}
function menu(kind){
 if(kind==='finish'&&pending())return
 stop();modal.hidden=false;card.className='';if($('endFx'))$('endFx').hidden=true
 const cost=300*(save.level+1)
 if(kind==='finish'){
  if(!sessionStarted){
   card.innerHTML='<small>环 游　/　收摊</small><h2>还没下水</h2><p>还没开始计时，现在离开不收包场费。</p><button id=ok>离开鱼塘</button> <button id=next>继续准备</button>'
   $('ok').onclick=()=>{modal.hidden=true;reset()}
   $('next').onclick=()=>{modal.hidden=true}
   return
  }
  const net=coins-sessionFee
  card.innerHTML='<small>环 游　/　收摊</small><h2>现在收摊？</h2><p>本场还剩 <b>'+fmtTime(sessionLeft)+'</b>。提前收摊将立即结算：鱼获收入 ¥ '+coins+' − 包场费 ¥ '+sessionFee+' = <strong>'+fmtMoney(net)+'</strong>。</p><button id=ok>提前结算</button> <button id=next>继续摸鱼</button>'
  $('ok').onclick=()=>{modal.hidden=true;endSession('manual')}
  $('next').onclick=()=>{modal.hidden=true}
  return
 }
 if(kind==='wallet'){
  const pend=sessionNetNow(),total=save.gold+pend
  card.innerHTML='<small>环 游　/　钱包</small><h2>钱包 ¥ '+total.toLocaleString('en-US')+'</h2><p>已入账 '+fmtMoney(save.gold)+'　·　本场待结 '+fmtMoney(pend)+(sessionStarted?'（收入 ¥ '+coins+' − 包场费 ¥ '+sessionFee+'）':'（未下水，不收包场费）')+'</p><p>水泵 Lv.'+(save.level+1)+'　·　历史最高单场净收益 ¥ '+save.best+'</p><p>经验 '+save.xp+'　·　'+pondNext()+'</p><p>每场包场限时 5 分钟，下水后开始计时；每个鱼塘包场费不同，本场鱼获与放生奖励全数计入本场收益，时间到或收摊时自动结算。可用已入账金额升级水泵，提高抽水速度。</p>'+(save.level<3?'<button id=wup '+(save.gold<cost?'disabled':'')+'>升级水泵 ¥ '+cost+'</button> ':'')+'<button id=next>返回</button>'
  $('next').onclick=()=>{modal.hidden=true}
  if($('wup'))$('wup').onclick=()=>{if(save.gold<cost)return;save.gold-=cost;save.level++;persist();menu('wallet')}
  return
 }
 if(kind==='intro'){
  const caught=TideJournal.snapshot().species||{},lvl=SITE_LEVEL[placeID],ts=types||[],ns=SITE_NAMES[placeID]||[]
  card.innerHTML='<small>环 游　/　渔场介绍</small><h2>'+waters[placeID][0]+' <em class=lv>'+lvl+'级渔场</em></h2><p class=intro>'+SITE_INTRO[placeID]+'</p><p class=note>本场共 '+ts.length+' 种鱼 · 特有 2 种：<strong>'+ns[0]+'</strong>、<strong>'+ns[1]+'</strong> · 包场费 ¥ '+packageFee()+' / 5 分钟。未碰到的鱼种只显示剪影、不写名字，碰到后才显示名字与模型。</p><div id="fishGrid">'+ts.map((t,i)=>{let c=caught[t[1]];return '<div class="fishCell"'+(c?' data-name="'+t[1]+'"':'')+'><canvas width="150" height="96" data-fish="'+i+'"></canvas>'+(c?'<b>'+t[1]+'</b><small>'+t[3]+' · '+t[4]+'–'+t[5]+' kg'+(protectionOf(t[1])?' · 国家'+protectionOf(t[1])+'保护':'')+'</small><em>已碰到 · 模型</em>':'<b>？？？</b><small>未碰到 · 剪影</small>')+'</div>'}).join('')+'</div><button id=next>返回</button>'
  $('next').onclick=()=>{modal.hidden=true}
  card.querySelectorAll('#fishGrid canvas').forEach(c=>{let t=ts[+c.dataset.fish];drawPreview(c,t[0],!caught[t[1]])})
  return
 }
 if(kind==='pause'){
  card.innerHTML='<small>环 游　/　玩法</small><h2>包场摸鱼</h2>'+
   '<p><strong>包场规则</strong>：每个鱼塘按 5 分钟一场收费，下水后开始倒计时。屏幕上方实时显示倒计时与「本场收益」——收益从 −包场费 起步，每入盆一尾鱼或放生保护动物都会把它往上推；时间到或收摊即结算，收益为正就是赚、为负就是赔。</p>'+
   '<p><strong>怎么摸鱼</strong>：启动水泵、下水，用摇杆或 WASD 行走，拖动画面环视，按住空格或摸鱼键搜索。靠近涟漪按住不放，摸到鱼后保持合拢，随即进入搏鱼：抓力条要压在中间，抓满会脱手、松手过久鱼会挣脱；鱼猛冲时松一点缓冲，回落后再抓紧，把鱼力耗到 0 即抓稳。六斤以上的大鱼会改用双臂环抱。</p>'+
   '<p><strong>入盆卖鱼</strong>：非保护鱼获抓稳后抱到岸边白盆，对准白盆按住蓄力、松开扔入盆中，入盆即按重量与稀有度计价并计入当场收益；高价值鱼获会弹出金色特效。</p>'+
   '<p><strong>放生保护动物</strong>：胭脂鱼、岩原鲤为国家二级保护动物，必须放生，不入盆、不出售；按行动键托住鱼腹放回原水域，放生奖励计入本场收益，本场放生的个体不会再次摸到。</p>'+
   '<p><strong>鱼种</strong>：14 处鱼塘潮池共 '+Object.keys(FISH_DB).length+' 种鱼，每处都有 2 种只在本处出现的特有鱼种（换场与渔场介绍可查看）；未碰到的鱼在图鉴里只显示剪影。</p><button id=next>返回</button>'
  $('next').onclick=()=>{modal.hidden=true}
  return
 }
 if(kind==='bag'){
  card.innerHTML='<small>环 游　/　本场鱼获</small><h2>鱼获与放生</h2>'+
   '<p>鱼获收入 <strong>'+fmtMoney(coins)+'</strong>　·　包场费 −¥ '+sessionFee+'　·　当前收益 <strong>'+fmtMoney(sessionStarted?coins-sessionFee:0)+'</strong></p>'+
   '<p>'+(loot.map(f=>'<span style="color:'+(RARITY_COLOR[f.rarity]||'#fff')+'">'+f.name+'【'+f.rarity+'】</span>　'+f.kg+' kg　¥ '+f.value).join('<br>')||'白盆还是空的')+'</p>'+
   (releasedRun.length?'<p><strong>本场放生 · 国家保护动物</strong><br>'+releasedRun.map(f=>'<span style="color:'+(RARITY_COLOR[f.rarity]||'#fff')+'">'+f.name+'【'+f.rarity+'】</span>　国家'+f.protect+'保护 · '+f.kg+' kg　放生奖励 ¥ '+f.value).join('<br>')+'</p>':'<p>本场还没有放生国家保护动物</p>')+
   '<p>白盆 '+loot.length+' 尾　·　放生 '+releasedRun.length+' 尾　·　剩余时间 '+fmtTime(sessionLeft)+'</p><button id=next>返回</button>'
  $('next').onclick=()=>{modal.hidden=true}
  return
 }
}
function persist(){try{localStorage.reef112=JSON.stringify(save)}catch{}}
$('change').onclick=()=>{if(!mode||pending())return;openChange()}
for(let k of ['pause','bag','finish','wallet','intro'])$(k).onclick=()=>mode&&menu(k)

$('action').onpointerdown=e=>{if(pressed!==null)return;e.target.setPointerCapture(e.pointerId);pressed=e.pointerId;action()}
$('action').onpointerup=e=>release(e.pointerId)
$('action').onpointercancel=$('action').onlostpointercapture=e=>release(e.pointerId,true)

let pad=$('pad')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return;let b=pad.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5,d=max(.34,hypot(x,y));stick=[x/d,-y/d];pad.firstChild.style.transform='translate('+x/d*66+'%,'+y/d*66+'%)'}
pad.onlostpointercapture=()=>{stick=[0,0];pad.firstChild.style.transform=''}
let lx,ly
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);lx=e.clientX;ly=e.clientY}
cv.onpointermove=e=>{if(modal.hidden&&!duel&&!['wind','flight'].includes(mode)&&cv.hasPointerCapture(e.pointerId)){yaw-=(e.clientX-lx)*3/innerHeight;pitch=clamp(pitch-(e.clientY-ly)*1.9/innerHeight,-1.42,.25);lx=e.clientX;ly=e.clientY}}
TideJournal.mount();
window.lake={back:()=>{if(modal.hidden)return menu('pause');if($('again'))return $('again').click();if($('next'))return $('next').click();modal.hidden=true}}
window.onkeydown=e=>{if(e.repeat||!mode)return;if(e.code==='Escape')return lake.back();if(!modal.hidden)return;keys.add(e.code);if(e.code==='Space'){e.preventDefault();if(pressed===null){pressed='key';action()}}if(e.code==='KeyB')menu('bag')}
window.onkeyup=e=>{keys.delete(e.code);if(e.code==='Space')release('key')}
window.onblur=stop;document.onvisibilitychange=()=>{if(document.hidden&&modal.hidden&&mode)menu('pause')}
let last=0
function frame(ms){let dt=min(.075,(ms-last)/1000);last=ms;if(modal.hidden&&!TideJournal.isOpen){stepGame(dt);hud();showDuel();birds(dt);reflection();r.render(scene,cam)}requestAnimationFrame(frame)}
Promise.all([shellPhoto,...fishSheets].filter(Boolean).map(a=>a.decode())).then(()=>{reset();requestAnimationFrame(frame)})

// 渔场介绍的鱼种缩略图：未碰到渲染暗色剪影，碰到后渲染带纹理的 3D 模型
let pvScene,pvCam
function silhouetteModel(root){
 root.traverse(o=>{
  if(!o.isMesh||!o.material)return
  for(let i=0;i<(Array.isArray(o.material)?o.material.length:1);i++){
   let old=Array.isArray(o.material)?o.material[i]:o.material,sil=new T.MeshBasicMaterial({color:0x0b2529,map:old.map||null,alphaTest:old.map?(old.alphaTest||.46):0,side:old.side})
   old.dispose();if(Array.isArray(o.material))o.material[i]=sil;else o.material=sil
  }
 })
}
function drawPreview(canvas,id,silhouette){
 if(!pvScene){
  pvScene=new T.Scene();pvScene.background=new T.Color(0xcfe6e2)
  pvCam=new T.PerspectiveCamera(28,1,.03,14);pvCam.position.set(0,.02,1.5);pvCam.lookAt(0,0,0)
  pvScene.add(new T.HemisphereLight(0xffffff,0x9fc4bd,2.05))
  const dl=new T.DirectionalLight(0xfff4db,1.9);dl.position.set(-2,3,3);pvScene.add(dl)
 }
 canvas.dataset.mode=silhouette?'silhouette':'model'
 pvCam.aspect=r.domElement.width/r.domElement.height;pvCam.updateProjectionMatrix()
 const m=model(id);if(silhouette)silhouetteModel(m)
 
 m.userData.swim?.(1.2,3.4,.055)
 const aspect=canvas.width/canvas.height,viewW=2*1.5*Math.tan(14*PI/180)*min(aspect,pvCam.aspect)
 m.scale.setScalar(min(viewW*.86,viewW/aspect*.79/(m.userData.ratio||.45)))
 m.position.x=-m.scale.x*.5
 pvScene.add(m);r.render(pvScene,pvCam)
 const rw=r.domElement.width,rh=r.domElement.height,sw=min(rw,rh*aspect),sh=sw/aspect
 canvas.getContext('2d').drawImage(r.domElement,(rw-sw)/2,(rh-sh)/2,sw,sh,0,0,canvas.width,canvas.height)
 pvScene.remove(m);m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(x=>{x.map?.dispose();x.dispose()})}})
}

// 山塘/潮池环境鸟鸣：按概率抽取不同鸟种，与路亚场景使用完全不同的鸟声与频率
let birdNext=1.2,birdSeed=20261217
function birdRand(){birdSeed=(Math.imul(birdSeed,1664525)+1013904223)>>>0;return birdSeed/4294967296}
function birdTone(at,dur,f0,f1,vol,type,pan){
 let o=ac.createOscillator(),g=ac.createGain()
 o.type=type||'sine';o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+dur)
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(vol,at+dur*.22);g.gain.exponentialRampToValueAtTime(.0001,at+dur)
 if(ac.createStereoPanner){let p=ac.createStereoPanner();p.pan.value=pan||0;o.connect(g).connect(p).connect(ac.destination)}else o.connect(g).connect(ac.destination)
 o.start(at);o.stop(at+dur+.03)
}
function birdCoos(at,pan,vol){ // 斑鸠：低沉的两声咕咕
 let f=365+birdRand()*27
 for(let i=0;i<2;i++){let t0=at+i*.43;birdTone(t0,.31,f*(1-.035*i),f*(.9-.035*i),.085*vol,'sine',pan)}
}
function birdChirps(at,pan,vol){ // 山雀/麻雀：短促的上扬啾啾
 let n=2+Math.floor(birdRand()*3),base=2450+birdRand()*1250
 for(let i=0;i<n;i++){let t0=at+i*(.095+birdRand()*.045);birdTone(t0,.052,base*(.9+birdRand()*.22),base*1.46,.072*vol,'sine',pan)}
}
function birdCuckoos(at,pan,vol){ // 布谷：远处两声布谷
 let f=548+birdRand()*55
 birdTone(at,.2,f,f*.94,.078*vol,'sine',pan)
 birdTone(at+.29,.3,f*.78,f*.72,.07*vol,'sine',pan)
}
function birds(dt){
 if(!ac||ac.state!=='running')return
 const season='冬春夏秋'[Math.floor(((new Date().getMonth()+1)%12)/3)]
 TideSound.birds(ac,dt,placeID,season,!pond,[1,2,3,4,6].includes(placeID),(at,pan,vol,s,r)=>{
  const w=birdRand()
  if((s==='春'||s==='夏')&&placeID!==5&&w<.18+r*.21)birdCuckoos(at,pan,vol)
  else if(w<.32+r*.37)birdCoos(at,pan,vol)
  else birdChirps(at,pan,vol)
 })
}
