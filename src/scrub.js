 // Bank scrub is patchy, with gaps in the casting lanes.
 if(!urban&&k!==7&&k!==8&&k!==3){
  const rr=artRandom(1814+site)
  for(let side of [-1,1])for(let i=0;i<450;i++){
   let x=rr()*194-97,d=1.1+rr()**2*8,z=(side===1?shore(x):far(x))+side*d
   if((side===1&&abs(x)<3.6)||cos(x*.43)+sin(z*.81)<-.55||k===1&&side===-1&&abs(x)<47)continue
   let h=.34+rr()**1.4*1.76,y=nativeBank(x,d)
   put('leaf',x,y+h*.41,z,h*.87,h*.72,h*.87,autumn?(i%3?0x99702c:0x6b752f):(i%3?0x496536:0x788435),i)
   if(i%4===0)put('stone',x+.3,y,z+.2,h*.49,h*.37,h*.42,0x716d59,z)
  }
 }
