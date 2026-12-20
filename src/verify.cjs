const {chromium}=require(process.argv[2]+'/node_modules/playwright-core'),fs=require('fs')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1000,height:575}})
 p.on('pageerror',e=>console.log(e.stack.slice(0,360)))
 p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('vibrate'))console.log(m.text().slice(0,280))})
 const base='file:///D:/Codex/Workspaces/汐线合辑/'
 await p.goto(base+'路亚-1.25.html')
 console.log('water',await p.evaluate(async()=>{
 let ctx=new AudioContext(),v=[],mk=ctx.createGain.bind(ctx);await ctx.resume()
 ctx.createGain=()=>{let g=mk(),original=g.gain.linearRampToValueAtTime.bind(g.gain);g.gain.linearRampToValueAtTime=(x,t)=>{if(x>0)v.push(x);return original(x,t)};return g}
 for(let name of ['burst','fight','land','step'])TideSound.water(ctx,0,1,0,name)
 return v
 }))
 await p.evaluate(()=>{travel(20);hour=15.5});await p.waitForTimeout(900)
 for(let [name,yaw] of [['pier',.91],['west',-.78],['bridge',-1.49],['gap',-.15],['across',.32]]){
 let x=await p.evaluate(()=>lake.position[3]),d=(yaw-x)/.0041
 await p.mouse.move(510-d*.5,310);await p.mouse.down();await p.mouse.move(510+d*.5,310,{steps:5});await p.mouse.up()
 await p.waitForTimeout(380)
 console.log(name,await p.evaluate(()=>lake.position))
 await p.screenshot({path:'../build25/'+name+'.jpg'})
 }
 await p.goto(base+'汐线合辑-1.25.html')
 await p.click('#grab');let f=p.frames()[1]
 await f.waitForSelector('#action');await p.waitForTimeout(1000);await f.click('#change')
 console.log(await f.evaluate(async()=>{let imgs=[...document.querySelectorAll('[data-site] img')];await Promise.all(imgs.map(a=>a.decode()));return imgs.map(a=>a.naturalWidth)}))
 await f.evaluate(()=>document.querySelector('[data-site="10"]').scrollIntoView({block:'center'}));await p.screenshot({path:'../build25/atlas.jpg'})
 await f.click('[data-site="12"]');await p.waitForTimeout(500);console.log(await f.locator('#site').innerText())
}finally{await b.close()}
})()

