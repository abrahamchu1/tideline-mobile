const {chromium}=require(process.argv[2]+'/node_modules/playwright-core'),fs=require('fs')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:890,height:482},hasTouch:true,isMobile:true})
 p.setDefaultTimeout(12000)
 let errs=0
 p.on('pageerror',e=>{if(errs++<4) console.log('page error',e.stack.slice(0,540))})
 p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('vibrate')&&errs++<4)console.log('ERROR',m.text().slice(-650))})
 const root='file:///D:/Codex/Workspaces/汐线合辑/',dir='../build31/'
 const shot=n=>p.screenshot({path:dir+n+'.jpg',quality:92})
 await p.goto(root+'build31/scene.html')
 await p.waitForFunction(()=>window.renderSite);await p.waitForTimeout(850)
 for(let i of [0,3,4,5,6,8,9,10,11,12,13,14,1,2]){
  const a=await p.evaluate(i=>renderSite(i,0,i===11?-.082:i>=8?-.154:-.109,true),i)
  fs.writeFileSync('covers/'+i+'.jpg',Buffer.from(a.split(',')[1],'base64'));console.log('pond',i)
 }
 for(let version of [31]){
  await p.goto(root+'摸鱼-1.'+version+'.html');await p.waitForTimeout(1200);await shot('pond'+version)
  await p.goto(root+'路亚-1.'+version+'.html');await p.waitForTimeout(1600);await shot('stream'+version)
  await p.evaluate(()=>{S.xp=9999999})
  for(let i of version===31?[5,14,16,21,20,24,0,1,2,3,4,6,7,8,9,10,11,12,13,15,17,18,19,22,23]:[5,14,16,21]){
   let result=await p.evaluate(async i=>{travel(i);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));return [S.spot,lake.calls]},i)
   console.log('spot',i,result)
   if([5,14,16,21,20,24,0,8].includes(i))await shot('lure'+i+'-'+version)
  }
 }
 console.log('errors',errs)
}finally{await b.close()}
})()
