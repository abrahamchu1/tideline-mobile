from pathlib import Path
p=Path('plate.js')
s=p.read_text()
s=s[:s.index(" if(cat||k==='loach'||k==='gudgeon')")]+s[s.index(' c.resetTransform()'):]
s=s.replace("let v=(random()+random()-1)*49","let v=(random()+random()-1)*(cat?23:39)")
s=s.replace("if(!eel){\n  const gleam", "if(!eel&&!cat){\n  const gleam")
s=s.replace("c.lineWidth=.5;c.stroke()", "c.lineWidth=cat?.2:.5;c.stroke()")
s=s.replace('const gape=gill*','const gape=gill*').replace('lip+1.45],[gape+.45,lip+.63','lip+1.45],[gape+.25,lip+1.38')
s=s.replace("if(is('bighead'))", """if(is('clouds','marble')){
  for(let j=0;j<110;j++){
   let x=8+random()*70,y=edge(x,-1)*random()
   oval(x,y,random()*2+.28,random()*.71+.21,'#17161140',random()-.45)
  }
 }
 if(is('bighead'))""")
p.write_text(s)
p=Path('make33.py');s=p.read_text('utf-8-sig')
s=s.replace(" if(SPECIES[id][0]==='鲤鱼'){",""" const [fishName,form,bodyDepth]=SPECIES[id]
 if(['cat','eeltail','loach','gudgeon'].includes(form)){
  const isCat=form==='cat'||form==='eeltail',silurus=['兰州鲇','鲶鱼'].includes(fishName)
  const pairCount=isCat?(silurus?2:4):form==='gudgeon'?1:fishName==='泥鳅'?5:3
  const whisker=mat(isCat?0x785941:0x846e46,{roughness:.42,side:T.DoubleSide})
  const y=(cy-mid[x0+Math.round(len*.018)])/len
  for(let side of [-1,1])for(let j=0;j<pairCount;j++){
   let l=(isCat?[silurus?.29:.39,.145,.105,.079]:[.072,.054,.049,.039,.032])[j],dy=(j===0?.062:.10-j*.008)*(isCat?1:.45)
   let dx=.015+j*.003,z=.011*side
   tube3(group,[[dx,y-.004,z],[dx+l*.19,y-dy*.36,z*3],[dx+l*.57,y-dy,z*(isCat?9:4)],[dx+l,y-dy*(j===0?.73:1.27),z*(isCat?12:5)]],isCat?.0027:.0019,whisker)
  }
 }
 if(SPECIES[id][0]==='鲤鱼'){""")
p.write_text(s,encoding='utf8')
