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
 for(let ver of [30,31]){
  await p.goto(root+'build31/lure'+ver+'.html');await p.waitForFunction(()=>window.stonePhoto)
  await p.evaluate(()=>{S.xp=9999999;S.weather=1})
  for(let i of [16,24,13]){
   let pic=await p.evaluate(async i=>{travel(i);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))));return stonePhoto()},i)
   fs.writeFileSync(dir+'river'+i+'-'+ver+'.jpg',Buffer.from(pic.split(',')[1],'base64'))
  }
 }
 console.log('errors',errs)
}finally{await b.close()}
})()
