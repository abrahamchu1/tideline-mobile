from pathlib import Path
def update(n,old,new):
 p=Path(n);s=p.read_text('utf-8-sig');assert old in s,old;p.write_text(s.replace(old,new),encoding='utf8')
f='freshwater.txt'
update(f,'鳊鱼 13 2 carp 36 44 18 4757 13 11 455757 a4b6b1 777462 bream','三角鲂 13 2 carp 41 44 19 4455 15 10 455757 a4b6b1 777462 triangle')
update(f,'长鳍鱲 46 .12 dart 21 40 20 4860 12 8 395961 bfbeaa c58954 stripe','尖头鱥 46 .09 dart 17 37 20 5262 8 6 475541 c4b079 b68a54 line')
update(f,'青梢鲌 23 5 dart 16 46 19 5363 9 9 3c5051 bac6b7 9c8b62 silver','青梢鲌 23 2 dart 25 42 19 4859 11 8 395854 aac7bd 667368 up')
update(f,'鳙鱼 0235 8 carp 30 34 31 5262 10 8 353e42 958f85 686166 bighead','鳙鱼 0235 8 carp 31 32 33 5262 10 8 353e42 958f85 686166 bighead')
update('sea.txt','红笛鲷 eg 4 bass 34 36 26 2775 12 4 81302b d66952 a22e25 red','蓝带笛鲷 eg 1.3 bass 30 38 25 2876 11 6 91681a edbb36 d79c32 bluestripe')
update('sea.txt','斜带蝴蝶鱼 g .35 disc 59 46 22 2879 13 1 987926 f6e46a edbc28 butterfly','月眉蝴蝶鱼 g .32 disc 57 44 24 2579 13 1 bda34c e2dfad edbc28 butterfly')
update('sea.txt','六带鲹 fg 3.2 jack 38 41 23 3176 10 12 385662 b7c2b7 e4ae32 trevally','六带鲹 fg 3.2 jack 38 41 23 3176 10 12 385662 b7c2b7 e4ae32 trevally')
p=Path('plate.js')
s=p.read_text('utf-8-sig')
s=s.replace('const v=x<peak?',"""const archPower=is('triangle')&&j<0?1.2:is('bighead')?.44:is('predator','up','butterfly')?1.06:is('bream')?.55:root
  const v=x<peak?""").replace('1.5708),root)','1.5708),archPower)').replace("eel?1.36:.93","eel?1.36:is('triangle')?.63:short?1.28:.89")
s=s.replace('return lip*',"""const jaw=(is('predator','up','horse')&&x<gill?sin(PI*x/gill)*d*.09:0)
  const brow=j===-1&&x<gill&&short?.055*d*sin(x/gill*PI*2):0
  const nape=(is('bighead')&&x<gill?.04*d*sin(x/gill*PI):0)
  return brow+jaw+nape+lip*""")
s=s.replace('pts.push([fork>1?99-fork*(1-Math.abs(v)**1.4):99-4.1*v*v+fork*Math.abs(v),cy+h*v])',"""const arch=Math.abs(v),r=one('jack')?1.73:one('carp')?1.22:1.47
   const end=fork>1?98-fork*(1-arch**r)+1.3*arch-v*.53:99-(one('snake','cat','goby')?5.6:3.1)*v*v+fork*arch
   pts.push([end+(random()-.5)*.49,cy+h*v*(1+.058*sin(id*2))])""")
s=s.replace('const z=eel?',"""const z=(eel?""").replace(':.19+.82*(1-u**1.45)', """:.19+.82*(1-u**1.45))*(.68+.32*sin(.59+3.6*u)+.052*sin(i*2))""")
s=s.replace("is('bream','up')?51","is('bream','up','triangle')?48")
s=s.replace("if(is('butterfly','clown'))", """if(is('bighead'))for(let i=0;i<69;i++)oval(gill+random()*48,d*(random()*.67-.47),random()*4+.6,random()*2+.25,'#22201c6a',random()-.5)
 if(is('bluestripe'))for(let j=0;j<4;j++){
  let pts=[];for(let x=9;x<75;x++)pts.push([x,edge(x,-1)*(.76-j*.25)])
  curve(pts,'#26505b',1.42);curve(pts,'#87e8ff',.83)
 }
 if(is('butterfly')){
  for(let j=-6;j<6;j++)curve([[6,-j*3],[79,24-j*3]],'#352d37ba',.47)
  oval(12,-7,4,28,'#131b22',-.3);oval(75,-3,7,28,'#171616',.12)
 }
 if(is('clown'))""")
s=s.replace("if(is('three'))for(let [x,y] of [[12,-13],[39,-15],[71,-3]])","if(is('three'))for(let [x,y] of [[14,-14],[46,-11]])")
s=s.replace("let step=one('carp')?2.05:one('disc')?1.6:1.14","let step=is('bighead','glass')?.81:one('carp')?2.35:one('disc')?1.84:1.46")
s=s.replace('(.09+random()*.24)','(.26+random()*.44)').replace('c.lineWidth=.16;c.stroke()', 'c.lineWidth=.22;c.stroke()').replace('step*.23,.094','step*.22,.18')
s=s.replace('let eyeX=',"""for(let i=0;i<290;i++){
  let x=random()*tip,y=edge(x,-1)+random()*(edge(x,1)-edge(x,-1))
  oval(x,y,random()*1.8+.1,random()*.55,random()>.48?'#fffdeb22':'#170e0824',random()-.5)
 }
 let eyeX=""")
s=s.replace("const gape=", """if(!eel){
  const gleam=c.createRadialGradient(gill*.72,0,.3,gill*.72,0,gill*.49)
  gleam.addColorStop(0,'#f4f6dc8c');gleam.addColorStop(.7,'#d3c79810');gleam.addColorStop(1,'#19150739')
  oval(gill*.67,0,gill*.44,d*.46,gleam)
  for(let j=0;j<4;j++){
   c.beginPath();c.moveTo(gill*(.61+j*.06),edge(gill,-1)*.61)
   c.quadraticCurveTo(gill*(1.02+j*.05),d*.26,gill*(.43+j*.055),edge(gill,1)*.82)
   c.strokeStyle=j%2?'#3f2f228c':'#fff9df91';c.lineWidth=.36;c.stroke()
  }
 }
 const gape=""").replace('cat?1.27','cat?1.54')
s=s.replace("c.moveTo(1,lip+1);c.quadraticCurveTo(5,lip+2+i*3,(cat?30:9)-i*2,lip+(cat?8:4)+2*i)","""c.moveTo(1+i*.7,lip+.2+i*.58);c.bezierCurveTo(7,lip+i*2.8,9,lip+5+i*2.2,cat?[36,28,16,11][i]:9-i,lip+(cat?[3,12,11,12][i]:4+i))""")
s=s.replace('let v=(random()+random()-1)*26','let v=(random()+random()-1)*49')
p.write_text(s)
