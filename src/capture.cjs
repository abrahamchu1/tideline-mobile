const {chromium}=require(process.argv[2]+'/node_modules/playwright-core'),fs=require('fs')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:800,height:490}})
 p.on('pageerror',e=>console.log(e.stack.slice(0,360)))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,280))})
 await p.goto('file:///D:/Codex/Workspaces/汐线合辑/build25/scene.html')
 await p.waitForFunction(()=>window.renderSite);await p.waitForTimeout(1200)
 const save=async(path,...arr)=>fs.writeFileSync(path,Buffer.from((await p.evaluate(a=>renderSite(...a),arr)).split(',')[1],'base64'))
 for(let [n,a] of [['left',-1.57],['right',1.57],['front',0],['corner',2.05]])await save('../build25/'+n+'.jpg',0,a,-.035,false)
 await save('covers/0.jpg',0,0,-.109)
}finally{await b.close()}
})()
