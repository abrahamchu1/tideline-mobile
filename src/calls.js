function lureBirds(dt){
 if(!ac||!S.sound||ac.state!=='running'||window.lake?.underwater||hour<5||hour>19.5)return
 const i=S.spot
 TideSound.birds(ac,dt,i,season,[2,4,6,7,10,11,18,20,24].includes(i),[0,6,7,12,15,19,22,23].includes(i),(at,pan,vol,s,r)=>{
  const w=lureBirdRnd()
  if((s==='春'||s==='夏')&&w<.16+r*.16)lureBirdCuckoo(at,pan,vol)
  else if(s==='冬'||w<.35+r*.26)lureBirdChip(at,pan,vol)
  else if(w>.84)lureBirdKingfisher(at,pan,vol)
  else lureBirdWarble(at,pan,vol)
 })
}
