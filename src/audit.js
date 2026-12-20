window.audit=async ()=>{
 await Promise.all(fishSheets.filter(Boolean).map(x=>x.decode()))
 let out=[],rounds=[]
 __qa.setXp(17000)
 for(let i of SITE_ORDER){
  __qa.goto(i)
  if(i!==placeID||!types.every(([id,n],k)=>models[k].userData.fishName===n&&fish.some(f=>f.k===k)))throw Error('bad '+i)
  rounds.push([i,waters[i][0],types.length,fish.length])
  await new Promise(requestAnimationFrame)
 }
 modal.hidden=false
 for(const [name,[id,rate,rar,lo,hi]] of Object.entries(FISH_DB)){
  let a=anatomy(id)
  const canvas=document.createElement('canvas');canvas.width=340;canvas.height=208;drawPreview(canvas,id,false)
  out.push({name,id,rate,rar,lo,hi,ratio:(a.y1-a.y0)/a.len,url:canvas.toDataURL('image/jpeg',.94)})
 }
 return {out,rounds}
}
