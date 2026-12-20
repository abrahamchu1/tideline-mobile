const fs=require('fs'),path=require('path'),{chromium}=require('C:/Users/abrah/Documents/Codex/2026-10-28/markdown-markdown-6-png-16-360/work/tideline-tools/node_modules/playwright-core'),{pathToFileURL}=require('url');
const root='D:/Codex/Workspaces/汐线合辑';
const grabSvg=fs.readFileSync(root+'/src26/icons/grab/res/drawable-xxxhdpi/launcher.png');
// rerender icons at 512 from original svg sources by reading make_icons.cjs templates
const src=fs.readFileSync(root+'/src26/icons/make_icons.cjs','utf8');
function svgOf(name){let m=src.match(new RegExp('const '+name+'=`([\\s\\S]*?)`;'));if(!m)throw Error('no svg '+name);return m[1].replace('width="192" height="192"','width="512" height="512"')}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
 for(const name of ['grab','lure']){let p=await b.newPage({viewport:{width:512,height:512}});await p.setContent('<style>html,body{margin:0;width:512px;height:512px;overflow:hidden}</style>'+svgOf(name));await p.screenshot({path:root+'/build26/taptap/'+name+'/icon-512.png'});await p.close()}
 // grab screenshots 1280x720
 {
  let c=await b.newContext({viewport:{width:1280,height:720}});let p=await c.newPage();
  await p.goto(pathToFileURL(root+'/摸鱼-1.26.html').href,{waitUntil:'load'});await p.waitForFunction('!!window.TideJournal',null,{timeout:40000});await p.waitForTimeout(2200);
  await p.screenshot({path:root+'/build26/taptap/grab/01-gameplay.png'});
  await p.locator('#change').click();await p.waitForTimeout(500);await p.screenshot({path:root+'/build26/taptap/grab/02-atlas.png'});
  await p.evaluate(()=>document.getElementById('next').click());await p.locator('#intro').click();await p.waitForTimeout(500);await p.screenshot({path:root+'/build26/taptap/grab/03-journal.png'});
  await p.evaluate(()=>document.querySelector('article #next')?.click());await p.waitForTimeout(200);
  await p.locator('#wallet').click();await p.waitForTimeout(300);await p.screenshot({path:root+'/build26/taptap/grab/04-wallet.png'});
  await c.close();
 }
 // grab catch popup from QA page (same rendering)
 {
  let c=await b.newContext({viewport:{width:1280,height:720}});let p=await c.newPage();
  await p.goto(pathToFileURL(root+'/build26/qa-grab-126.html').href,{waitUntil:'load'});await p.waitForFunction('!!window.__qa',null,{timeout:40000});await p.waitForTimeout(2000);
  await p.evaluate(()=>{let k=__qa.kIndex('鳊鱼');__qa.toss(k,1.5);});await p.waitForTimeout(420);
  await p.screenshot({path:root+'/build26/taptap/grab/01b-catch.png'});
  await c.close();
 }
 // lure screenshots
 {
  let c=await b.newContext({viewport:{width:1280,height:720}});let p=await c.newPage();
  await p.goto(pathToFileURL(root+'/路亚-1.26.html').href,{waitUntil:'load'});await p.waitForFunction('!!window.lake',null,{timeout:60000});await p.waitForTimeout(2200);
  await p.screenshot({path:root+'/build26/taptap/lure/01-start.png'});
  await p.locator('#change').click();await p.waitForTimeout(500);await p.screenshot({path:root+'/build26/taptap/lure/02-atlas-locked.png'});
  await p.evaluate(()=>{document.getElementById('overlay').hidden=true;menu(4)});await p.waitForTimeout(600);await p.screenshot({path:root+'/build26/taptap/lure/03-journal.png'});
  await p.evaluate(()=>{closeMenu();S.xp=2000;travel(24)});await p.waitForTimeout(2600);await p.screenshot({path:root+'/build26/taptap/lure/04-jinshitan.png'});
  await c.close();
 }
 console.log('materials done');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
