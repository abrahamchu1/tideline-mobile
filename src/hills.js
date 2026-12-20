 if(k===0){
  let angle=Math.atan2(z,x),ridge=(r,w)=>Math.exp(-(((d-r)/w)**2))
  const near=9+2.5*cos(angle*8)+1.2*sin(angle*17)
  const high=24+4.5*cos(angle*7+.35)+3*sin(angle*15)+1.5*cos(angle*32)+.7*sin(angle*63)
  return 1.46+ridge(42+3*sin(5*angle),8)*near+ridge(66+4*cos(angle*6),12)*high+smooth(30,48,d)*(.31*cos(.9*x)+.38*sin(z*.94))
 }
