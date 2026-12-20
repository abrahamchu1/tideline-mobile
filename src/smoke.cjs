const {chromium}=require(process.argv[2]+'/node_modules/playwright-core'),fs=require('fs')
;(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:920,height:510},hasTouch:true,isMobile:true})
let errs=[]
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(-300))})
await p.addInitScript(()=>{localStorage.reef112=JSON.stringify({gold:8989,day:7,xp:12000,level:1,waterID:5});localStorage['tideline.player.records.v1']=JSON.stringify({version:1,species:{巨骨舌鱼:{name:'巨骨舌鱼',count:1,maxKg:12}},events:[]})})
let dir='file:///D:/Codex/Workspaces/汐线合辑/'
await p.goto(dir+'摸鱼-1.34.html')
await p.waitForFunction(()=>document.querySelector('#site').textContent.includes('沙丘塘'),null,{timeout:12000})
console.log(await p.evaluate(()=>[wallet.innerText,typeof window.__qa,JSON.parse(localStorage['tideline.player.records.v1']).species['巨骨舌鱼'].maxKg]))
await p.click('#intro');console.log(await p.evaluate(()=>[document.querySelector('.intro')?.innerText,document.querySelectorAll('#fishGrid canvas').length]))
await p.goto(dir+'build34/test.html');await p.waitForTimeout(1000)
for(let [id,n,kg] of [[5,'兰州鲇',3],[6,'光唇鱼',.28],[4,'胭脂鱼',2],[14,'月斑蝴蝶鱼',.17]]){
 console.log(await p.evaluate(([id,n,kg])=>{__qa.goto(id);return __qa.hold(n,kg)},[id,n,kg]))
 await p.waitForTimeout(420);await p.screenshot({path:'../build34/hold'+id+'.jpg'})
}
console.log('errors',errs)
}finally{await b.close()}})()
