const {chromium}=require(process.argv[2]+'/node_modules/playwright-core'),fs=require('fs')
;(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:720,height:440},hasTouch:true,isMobile:true})
p.on('pageerror',e=>console.log(e.stack.slice(0,440)));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-300))})
await p.goto('file:///D:/Codex/Workspaces/汐线合辑/build34/test.html');await p.waitForTimeout(1200)
let data=await p.evaluate(()=>audit())
console.log(data.rounds,data.out.filter(o=>o.ratio<.09||o.ratio>.88).map(o=>o.name))
fs.writeFileSync('../build34/data.json',JSON.stringify(data))
for(let i=0;i<106;i+=30){
 await p.setViewportSize({width:1000,height:834})
 await p.setContent('<body style="margin:0;background:#cfe6e2">'+data.out.slice(i,i+30).map(v=>'<div style="display:inline-block;text-align:center;width:200px;height:139px"><img width=194 src="'+v.url+'"><br>'+v.id+' '+v.name+'</div>').join('')+'</body>')
 await p.screenshot({path:'../build34/page'+i+'.jpg',quality:92})
}
}finally{await b.close()}})()
