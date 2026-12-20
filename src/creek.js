  const oldSeed=seed
  // Secondary trees and dry seed heads grouped in breaks along the winter bank.
  const rng=artRandom(7142),rootPatches=[]
  for(let side of [-1,1])for(let j=0;j<194;j++){
   let x=rng()*188-94,dist=2.4+rng()*9,z=(side>0?shore(x):far(x))+side*dist,y=bankY(x,dist)
   if(side>0&&Math.abs(x+28)<3.3||sin(x*.26+side)+cos(z*.32)<-.48)continue
   let h=.55+rng()*1.54
   for(let q=0;q<7;q++){
    let t=q*2.4+x,dx=cos(t)*h*.52,dz=sin(t)*h*.52
    let a=V(x,y-.058,z),b=V(x+dx,y+h*(.48+.46*rng()),z+dz)
    pole(a,b,.014+h*.007,0x574535)
    spray(b,b.clone().add(V(.15*cos(t),.21,.16*sin(t))),1)
    if(q%2===0)put('leaf',b.x,b.y-.13,b.z,h*.42,h*.35,h*.43,season==='冬'?0x80613b:season==='秋'?0xa45522:0x57642e,t)
   }
   rootPatches.push([x,z,h*.84])
  }
  const bankLevel=(x,z)=>bankY(x,z>far(x)+12?z-shore(x):far(x)-z)
  groundShade(world,rootPatches,bankLevel)
  seed=oldSeed
