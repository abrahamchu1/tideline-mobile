from pathlib import Path
p=Path('sea.txt')
s=p.read_text('utf-8-sig').replace('月眉蝴蝶鱼 g .32 disc 57 44 24 2579 13 1 bda34c e2dfad edbc28','月斑蝴蝶鱼 g .21 disc 57 44 24 2579 13 1 a86e15 efbd31 f0b51c').replace('六带鲹 fg 3.2 jack 38 41 23 3176 10 12 385662 b7c2b7 e4ae32','黄金鲹 fg 2.3 jack 38 41 23 3176 10 12 9c731d f3c648 efac22')
p.write_text(s)
p=Path('plate.js');s=p.read_text().replace('trevally:6','trevally:8').replace("let eyeX=one('mudskip')?6:gill*(is('predator')?.65:.43)","let eyeX=one('mudskip')?6:gill*(is('predator')?.65:is('up')?.56:.43)").replace("if(name!=='黄鳝'){\n  let y=edge", """if(!one('mudskip'))eyeY=max(eyeY,edge(eyeX,-1)+min(d*.124,2.6))
 if(name!=='黄鳝'){
  let y=edge""")
s=s[:s.index('  for(let j=-6;')]+"""  for(let j=0;j<9;j++)for(let n=0;n<21;n++)oval(20+j*5+n*1.48,24-2.2*n,.4,.51,'#422e13b0')
  oval(11,-9,5.6,17,'#171717',-.24);oval(20,-13,4.6,20,'#fff6d4',-.22)
  oval(32,-18,5,20,'#31251a',.43);oval(79,-2,4,7,'#2c2113')
"""+s[s.index(" }\n if(is('clown'))"):]
s=s.replace("if(is('shoulder','tail'","""if(is('tail')){
  for(let x=26;x<76;x+=8)oval(x,1.1*sin(x),2,1.25,'#453923b0')
  oval(27,2.5,2,1.8,ink);oval(28,2,1.1,1.7,light)
 }
 if(is('shoulder','tail'""")
s=s.replace("if(name!=='黄鳝')sail(cat", """if(is('tail'))for(let x=47;x<75;x+=2.4)for(let j=1;j<4;j++)oval(x,edge(x,-1)-j*.83,.37,.31,ink)
 if(name!=='黄鳝')sail(cat""")
p.write_text(s)
p=Path('make33.py')
s=p.read_text('utf-8-sig').replace("  fish[name]=", """  if name not in db:
   if f=='sea':rate=round(rate*(2.4 if 'g' in where else 1.65))
   if name in ['中华花鳅','光唇鱼','黄鳝','沙塘鳢','华鳈','中华沙鳅']:rate=round(rate*1.8)
  fish[name]=""")
p.write_text(s,encoding='utf8')
