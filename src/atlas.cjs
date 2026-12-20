const fs=require('fs'),{chromium}=require(process.argv[2]+'/node_modules/playwright-core')
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:950,height:950}})
let s=fs.readFileSync('../摸鱼-1.32.html','utf8'),a=s.indexOf('const views='),end=s.indexOf('imgs[5]=',a)
console.log(a,end)
let assets=s.slice(a,s.indexOf(';',s.indexOf("';",end)>0?s.indexOf("';",end):end+2000000))
let imgs=JSON.parse(s.match(/\],imgs=(\[.*?\]),beach/s)[1])
for(let i of [2,4,5])imgs[i]=JSON.parse(s.split('imgs['+i+']=')[1].split('";')[0]+'"')
await p.setContent('<body style="background:#ccc;margin:0">'+imgs.map((u,i)=>u?'<div style="display:inline-block;vertical-align:top;width:305px">'+i+'<img width=300 height=405 src="'+u+'"></div>':'').join('')+'</body>')
await p.screenshot({path:'../build33/atlas.jpg'})
}finally{await b.close()}})().catch(e=>console.log(e.message.slice(0,150)))

