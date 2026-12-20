const fs=require('fs'),path=require('path'),root='D:/Codex/Workspaces/汐线合辑',src=path.join(root,'src31'),tools=process.argv[2]||path.resolve('work/tideline-tools'),esbuild=require(path.join(tools,'node_modules/esbuild'));
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replaceAll('\r','');
const credits='<details style="position:fixed;bottom:4px;right:6px;z-index:9999;font:12px system-ui;color:white;background:#0b263bcc;border-radius:6px;padding:4px;max-width:70vw"><summary>音源</summary>海鸥录音 Chroicocephalus philadelphia / Larus atricilla · Tony Phillips · CC BY 3.0<br>https://commons.wikimedia.org/wiki/File:Chroicocephalus_philadelphia.ogg<br>https://commons.wikimedia.org/wiki/File:Larus_atricilla.ogg<br>https://creativecommons.org/licenses/by/3.0/<br>白头鹎 Pycnonotus sinensis call · CC0<br>水花 Bathtub water splashes · gradha · 公有领域<br>录音经过剪辑、滤波及音量调整。</details>';
const sound=read(src+'/sound.js').replace('SAMPLE_BANK',()=>read(src+'/samples.json'));
const journal='/* Chroicocephalus philadelphia and Larus atricilla by Tony Phillips, trimmed, filtered and normalized. https://commons.wikimedia.org/wiki/File:Chroicocephalus_philadelphia.ogg https://commons.wikimedia.org/wiki/File:Larus_atricilla.ogg https://creativecommons.org/licenses/by/3.0/ */'+read(src+'/tide-journal.js')+';\n'+sound;
const embedded=(file,mime)=>JSON.stringify('data:image/'+mime+';base64,'+fs.readFileSync(src+'/'+file).toString('base64'));
function replaceOnce(s,a,b){if(s.split(a).length!==2)throw Error('Expected unique target '+a.slice(0,80));return s.replace(a,()=>b)}
function compile(s){return esbuild.buildSync({stdin:{contents:s,resolveDir:tools},bundle:true,minify:true,write:false,target:'chrome100'}).outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}
let source=(read(src+'/main.js').replace('//NATURE',()=>read(src+'/nature.js')+'\n'+read(src+'/stone.js').replace('MINERAL_DATA',read(src+'/mineral.dat')))+'\n'+read(src+'/play.js')).replace('//BODY',()=>read(src+'/body.js'));
let old=read(root+'/摸鱼-1.11.html'),script=old.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1],prefix=script.slice(0,script.indexOf('(()=>'));
const capture=process.argv.includes('--capture');
const covers24=Array.from({length:15},(_,i)=>capture||i===7?'':'data:image/jpeg;base64,'+fs.readFileSync(src+'/covers/'+i+'.jpg').toString('base64'));
prefix=prefix.slice(0,prefix.indexOf('const views='))+'const views='+JSON.stringify(covers24)+prefix.slice(prefix.indexOf('],imgs=[')+1);
if(capture)source+='\n'+read(src+'/capture.js');

const allFishAssets=JSON.parse(read(root+'/路亚-1.11.html').match(/const fishSheets=(\[[\s\S]*?\])\.map\(url=>/)[1]);
const speciesAtlas='data:image/png;base64,'+fs.readFileSync(src+'/fish-atlas.png').toString('base64');

let grab=read(src+'/ui.html')+'<script>'+journal+'</script><script>'+prefix+'imgs[2]='+JSON.stringify(allFishAssets[2])+';imgs[4]='+JSON.stringify(allFishAssets[4])+';imgs[5]='+JSON.stringify(speciesAtlas)+';'+
compile(source.replace('SHELL_ATLAS',()=>embedded('shells.png','png')))+'</script></html>';
if(capture){fs.writeFileSync(root+'/build31/scene.html',grab);process.exit(0)}
fs.writeFileSync(root+'/摸鱼-1.31.html',grab);
old=read(root+'/路亚-1.11.html');let scripts=[...old.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)],ui=scripts[0][1],engine=read(src+'/engine.js').replace('//NATURE',()=>read(src+'/nature.js')+'\n'+read(src+'/stone.js').replace('MINERAL_DATA',read(src+'/mineral.dat')));
ui=ui.slice(0,ui.indexOf('function lureBirds(dt)'))+read(src+'/calls.js')+'\n'+ui.slice(ui.indexOf('function lureStopBuzz()'));
ui+='\nconst tideSpeciesAtlasImage=new Image();tideSpeciesAtlasImage.src='+JSON.stringify(speciesAtlas)+';fishSheets.push(tideSpeciesAtlasImage);\n';
ui=replaceOnce(ui,"JSON.parse(localStorage.tideline1||'{}')","JSON.parse(localStorage.tideline112||localStorage.tideline1||'{}')");
ui=replaceOnce(ui,'localStorage.tideline1=JSON.stringify(S)','localStorage.tideline112=JSON.stringify(S)');
const trip=['玄岸','玄石滩','海蚀岩岸',5,9,13,9,'黑鲪 2.2 0.82 0 普通,花鲈 6 0.35 3 少见,黑鲷 3.5 0.75 1 少见,牙鲆 5 0.96 5 稀有,大黄鱼 4 0.68 1 珍稀',320,0x286d7a,'玄石滩 岩拱湾 砾石岬 潮沟 外礁'];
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

// 1.31 合规：地名全面架空（TapTap 审核驳回「影射现实（真实地名）」）
{
 const _oldIntros=["鄂南丘陵间的云岚水库，湖湾深阔、水质清亮；翘嘴鲌、鳜鱼、青鱼与鳡鱼齐全，稀有鱼多，适合熟练钓手。","燕山脚下的山间湖泊，冬季可冰钓；鲫鱼、鲤鱼、草鱼、鳜鱼与鳡鱼都有，鱼情随季节起伏。","渤海湾防波堤外的近海钓场，梭鱼、花鲈、黑鲪成群；牙鲆与半滑舌鳎藏在沙泥底。","天山雪岭之间的高山湖，水冷清澈；白斑狗鱼、梭鲈与哲罗鲑是这里的招牌。","海南椰林外的珊瑚礁海域，浪人鲹、青斑、东星斑出没；礁盘落差大，大物不断。","秦岭北麓的山间溪涧，乱石浅滩水流清急；马口鱼、宽鳍鱲与麦穗鱼轻口易惊，适合入门。","闽东岚屿的近海礁岸，黑鲷、花鲈、黄鳍鲷常见；真鲷与青斑需要耐心守候。","香港东湾角的岩岸近海，大眼鲹、竹荚鱼群游；海狼与苏眉鱼让老手也心跳加速。","日本霞松湖畔的静谧湖泊，大口黑鲈与蓝鳃太阳鱼活跃；鲫鱼、鲤鱼与鲶鱼也很好钓。","落基山麓的冷杉溪流，虹鳟、褐鳟与溪红点鲑在急流里穿梭；大西洋鲑是这里的终极目标。","挪威北境峡湾，冷水深邃；大西洋鳕、黑线鳕、狼鱼出没，40 kg 大比目鱼是全场最高挑战。","澳大利亚珊瑚角外海，珊瑚鳟、西班牙鲭、牛港鲹与苏眉鱼齐聚；大物凶猛，装备要求最高。","亚马逊支流翠林湾，水色浑黄、水草密布；孔雀鲈、水虎鱼与红尾鲶凶猛，45 kg 巨骨舌鱼是传说。","北京近郊的半岛溪流，浅溪卵石、树荫遮岸；山女鳟、虹鳟与马口鱼易钓，是熟悉抛投与搏鱼的入门钓场。","阿尔山河谷的冷冽河流，哲罗鲑与褐鳟逆流而上；溪红点鲑和细鳞鲑藏在水流湍急处。","凯里清水江畔的风雨桥下，河湾水深流缓；鳜鱼、青鱼与珍稀胭脂鱼藏在桥影里。","秦岭深处布满苔石的山溪，水浅流细；马口、宽鳍鱲与麦穗鱼小巧灵动，适合初学抛投。","大渡河金口峡的峡谷深水，水流湍急；重口裂腹鱼、岩原鲤与长薄鳅都是峡谷特产。","天津港东疆的人工海岸，浪小水浑；花鲈、黑鲷、梭鱼靠岸觅食，牙鲆与松江鲈偶有惊喜。","武汉长江江滩的缓流回水湾，江面开阔；鳡鱼、鳜鱼、鲶鱼与胭脂鱼随江潮进退。","香港东岸公园的海滨长廊，岸钓方便；大眼鲹、黄脚鱲、红友常见，海狼与老鼠斑是稀有收获。","伊犁河谷的雪山河谷，雪水融流清冷；白斑狗鱼、梭鲈与伊犁裂腹鱼在急缓流交界处巡游。","抚仙湖禄充的清澈高原湖岸，浅滩鱼群密集；马口、翘嘴鲌与银鱼好钓，抗浪鱼十分珍稀。","千岛湖群岛间的深水库湾，水体辽阔；鳜鱼、翘嘴鲌、鳡鱼与光倒刺鲃都藏在水下树桩和岛湾边。","大连金石滩的海蚀岩岸，岩拱与砾石岬相连；黑鲪、花鲈、黑鲷靠礁觅食，牙鲆与大黄鱼难得一见。"],_newIntros=["岚江丘陵间的云岚水库，湖湾深阔、水质清亮；翘嘴鲌、鳜鱼、青鱼与鳡鱼齐全，稀有鱼多，适合熟练钓手。","青岬山间的湖泊，冬季可冰钓；鲫鱼、鲤鱼、草鱼、鳜鱼与鳡鱼都有，鱼情随季节起伏。","潮港防波堤外的近海钓场，梭鱼、花鲈、黑鲪成群；牙鲆与半滑舌鳎藏在沙泥底。","霜原雪岭之间的高山湖，水冷清澈；白斑狗鱼、梭鲈与哲罗鲑是这里的招牌。","晴湾椰林外的珊瑚礁海域，浪人鲹、青斑、东星斑出没；礁盘落差大，大物不断。","岫谷北麓的山间溪涧，乱石浅滩水流清急；马口鱼、宽鳍鱲与麦穗鱼轻口易惊，适合入门。","礁海岚屿的近海礁岸，黑鲷、花鲈、黄鳍鲷常见；真鲷与青斑需要耐心守候。","汐角东汐湾的岩岸近海，大眼鲹、竹荚鱼群游；海狼与苏眉鱼让老手也心跳加速。","松境霞松湖畔的静谧湖泊，大口黑鲈与蓝鳃太阳鱼活跃；鲫鱼、鲤鱼与鲶鱼也很好钓。","杉原山麓的冷杉溪流，虹鳟、褐鳟与溪红点鲑在急流里穿梭；海鲑是这里的终极目标。","霜湾的北境峡湾，冷水深邃；冷水鳕、黑线鳕、狼鱼出没，40 kg 大比目鱼是全场最高挑战。","晴礁珊瑚角外海，珊瑚鳟、马鲛、牛港鲹与苏眉鱼齐聚；大物凶猛，装备要求最高。","翠泽支流翠林湾，水色浑黄、水草密布；孔雀鲈、水虎鱼与红尾鲶凶猛，45 kg 巨骨舌鱼是传说。","青岬近郊的半岛溪流，浅溪卵石、树荫遮岸；山女鳟、虹鳟与马口鱼易钓，是熟悉抛投与搏鱼的入门钓场。","林原雪杉河谷的冷冽河流，哲罗鲑与褐鳟逆流而上；溪红点鲑和细鳞鲑藏在水流湍急处。","岚溪廊桥下的河湾，水深流缓；鳜鱼、青鱼与珍稀胭脂鱼藏在桥影里。","岫谷深处布满苔石的山溪，水浅流细；马口、宽鳍鱲与麦穗鱼小巧灵动，适合初学抛投。","岚峡金口峡的峡谷深水，水流湍急；重口裂腹鱼、岩原鲤与长薄鳅都是峡谷特产。","潮港东堤的人工海岸，浪小水浑；花鲈、黑鲷、梭鱼靠岸觅食，牙鲆与四鳃鲈偶有惊喜。","岚江长滩的缓流回水湾，江面开阔；鳡鱼、鳜鱼、鲶鱼与胭脂鱼随江潮进退。","潮角海滨长堤的海滨长廊，岸钓方便；大眼鲹、黄脚鱲、红友常见，海狼与老鼠斑是稀有收获。","雪川融雪河谷的雪山河谷，雪水融流清冷；白斑狗鱼、梭鲈与雪谷裂腹鱼在急缓流交界处巡游。","霁湖澄波湖岸的清澈高原湖岸，浅滩鱼群密集；马口、翘嘴鲌与银鱼好钓，抗浪鱼十分珍稀。","翠屿千屿湖间的深水库湾，水体辽阔；鳜鱼、翘嘴鲌、鳡鱼与光倒刺鲃都藏在水下树桩和岛湾边。","玄岸玄石滩的海蚀岩岸，岩拱与砾石岬相连；黑鲪、花鲈、黑鲷靠礁觅食，牙鲆与大黄鱼难得一见。"];
 for(let i=0;i<_oldIntros.length;i++)ui=replaceOnce(ui,_oldIntros[i],_newIntros[i]);
 const _pairs=[["['湖北','云岚湖'","['岚江','云岚湖'"],["['北京','燕山湾'","['青岬','燕栖湾'"],["['天津','渤海堤'","['潮港','望海堤'"],["['新疆','雪岭湖'","['霜原','雪岭湖'"],["['海南','椰风礁'","['晴湾','椰风礁'"],["['陕西','秦岭涧'","['岫谷','青石涧'"],["['福建','岚屿'","['礁海','岚屿'"],["['香港','东湾角'","['汐角','东汐湾'"],["['日本','霞松湖'","['松境','霞松湖'"],["['美国','冷杉河'","['杉原','冷杉河'"],["['挪威','北境湾'","['霜湾','北境湾'"],["['澳大利亚','珊瑚角'","['晴礁','珊瑚角'"],["['巴西','翠林湾'","['翠泽','翠林湾'"],["['北京','半岛溪流'","['青岬','半岛溪流'"],["[\"内蒙古\",\"阿尔山河谷\"","[\"林原\",\"雪杉河谷\""],["[\"贵州\",\"凯里风雨桥\"","[\"岚溪\",\"廊桥湾\""],["[\"陕西\",\"秦岭苔石溪\"","[\"岫谷\",\"苔石溪\""],["[\"四川\",\"大渡河金口峡\"","[\"岚峡\",\"金口峡\""],["[\"天津\",\"天津港东疆\"","[\"潮港\",\"东堤\""],["[\"湖北\",\"武汉长江滩\"","[\"岚江\",\"长滩\""],["[\"香港\",\"东岸公园\"","[\"潮角\",\"海滨长堤\""],["[\"新疆\",\"伊犁河谷\"","[\"雪川\",\"融雪河谷\""],["[\"云南\",\"抚仙湖禄充\"","[\"霁湖\",\"澄波湖岸\""],["[\"浙江\",\"千岛湖群岛\"","[\"翠屿\",\"千屿湖\""],["新增大连金石滩","新增玄石滩"],["北京半岛溪流冬季不封冻","青岬半岛溪流冬季不封冻"],["燕山湾冬季开放冰钓","燕栖湾冬季开放冰钓"]];
 for(const [a,b] of _pairs)ui=replaceOnce(ui,a,b);
 const _fish=[["中华倒刺鲃","倒刺鲃"],["伊犁裂腹鱼","雪谷裂腹鱼"],["大西洋鲑","海鲑"],["大西洋鲭","花鲭"],["大西洋鳕","冷水鳕"],["新疆裸重唇鱼","裸重唇鱼"],["日本鳗鲡","鳗鲡"],["松江鲈","四鳃鲈"],["秦岭细鳞鲑","苔石细鳞鲑"],["西班牙鲭","马鲛"],["贝加尔雅罗鱼","雅罗鱼"],["黑龙江茴鱼","寒江茴鱼"]];
 for(const [a,b] of _fish)ui=ui.split(a).join(b);
 const _pairsE=[
  ["['内蒙古','阿尔山河谷'","['林原','雪杉河谷'"],
  ["['贵州','凯里风雨桥'","['岚溪','廊桥湾'"],
  ["['陕西','秦岭苔石溪'","['岫谷','苔石溪'"],
  ["['四川','大渡河金口峡'","['岚峡','金口峡'"],
  ["['天津','天津港东疆'","['潮港','东堤'"],
  ["['湖北','武汉长江滩'","['岚江','长滩'"],
  ["['香港','东岸公园'","['潮角','海滨长堤'"],
  ["['新疆','伊犁河谷'","['雪川','融雪河谷'"],
  ["['云南','抚仙湖禄充'","['霁湖','澄波湖岸'"],
  ["['浙江','千岛湖群岛'","['翠屿','千屿湖'"],
  ["禄充沙滩","澄波沙滩"],
 ];
 for(const [a,b] of _pairsE)engine=replaceOnce(engine,a,b);
 for(const [a,b] of _fish)engine=engine.split(a).join(b);
 const _ban=["北京","天津","上海","重庆","河北","山西","内蒙古","辽宁","吉林","黑龙江","江苏","浙江","安徽","福建","江西","山东","河南","湖北","湖南","广东","广西","海南","四川","贵州","云南","西藏","陕西","甘肃","青海","宁夏","新疆","香港","澳门","台湾","日本","美国","挪威","澳大利亚","巴西","罗马湖","潮州","湘西","乌海","西递","东极岛","大奥岛","长山群岛","田横岛","涠洲岛","漳州","大屿山","顺义","舟山","徽州","桂地","鄂西","鄂南","燕山","渤海","天山","秦岭","闽东","落基山","亚马逊","阿尔山","凯里","清水江","大渡河","武汉","长江","伊犁","抚仙湖","禄充","千岛湖","金石滩","大西洋","贝加尔","西班牙","松江鲈","东岸公园","东疆"];
 const _left=_ban.filter(k=>ui.includes(k)||engine.includes(k));
 if(_left.length)throw Error('1.31 架空地名未清净: '+_left.join(','));
}

// Keep the 1.11 bird and bite patches in the UI script; only rebuild its 3D engine.
let frame=scripts[1][1].slice(scripts[1][1].indexOf('let prev=0,lastHUD=-1'));
frame=frame.replace("if($('overlay').hidden)tick(dt)","if($('overlay').hidden&&!TideJournal.isOpen)tick(dt)").replace('lake.update(dt)','if(!TideJournal.isOpen)lake.update(dt)');
let lure=old.slice(0,scripts[0].index)+'<script>'+journal+'</script><script>'+ui+'</script><script>'+compile(engine)+'\nTideJournal.mount();\n'+frame+'</script>'+old.slice(scripts[1].index+scripts[1][0].length);
lure=replaceOnce(lure,'<button id="place" onclick="menu(0)"></button>','<div id="place"></div>');
lure=replaceOnce(lure,'</style><canvas id="view3">','#change{display:inline-block;vertical-align:middle;margin-left:8px;white-space:nowrap;padding:5px 11px;font-size:13px;font-weight:700;line-height:1.25;border-radius:12px;color:#08212b;background:#91f3d7;box-shadow:0 2px 10px #91f3d755}\n@media(max-width:720px){#change{margin-left:5px;padding:4px 8px;font-size:11px;border-radius:10px}}\n</style><canvas id="view3">');
lure=replaceOnce(lure,'</style><canvas id="view3">','.card.locked{opacity:.62;filter:saturate(.5)}.lockTag{display:inline-block;font-size:11px;color:#ffd27a;border:1px solid #ffd27a88;border-radius:6px;padding:0 6px;margin-left:6px;vertical-align:middle;font-weight:600;font-style:normal}.lockNeed{color:#ffd27a!important;opacity:.95}\n</style><canvas id="view3">');
lure=replaceOnce(lure,"'</small><br><b>'+L[1]+' ﹀</b>'","'</small><br><b>'+L[1]+'</b><button id=\"change\" onclick=\"menu(0)\" aria-label=\"换场\" title=\"换场 · 打开钓场\">换场</button>'");
lure=replaceOnce(lure,'<title>汐线 · 路亚 · 全球路亚</title>','<title>环游-路亚 · 全球路亚</title>');lure=replaceOnce(lure,'<small>汐 线　/　','<small>环 游　/　');lure=lure.replaceAll('1.11','1.31');fs.writeFileSync(root+'/路亚-1.31.html',lure);

if(/辽宁|大连|金石滩/.test(engine+ui))throw Error('1.31 engine/ui 地名残留');
console.log('1.31 standalone games built')
