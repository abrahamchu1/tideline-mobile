from pathlib import Path
for v in [30,31]:
 s=Path(f'../src{v}/build.cjs').read_text().replace("fs.writeFileSync(root+'/路亚-1."+str(v)+".html',lure)","fs.writeFileSync(root+'/build31/lure"+str(v)+".html',lure)")
 s=s.replace("fs.writeFileSync(root+'/摸鱼-1.31.html',grab);",'')
 s=s.replace('compile(engine)',"""compile(engine.replace('function update(dt){','function update(dt){window.stonePhoto=()=>{bodyRig.visible=rodRig.visible=fishingLine.visible=false;renderer.render(scene,cam);return root.toDataURL("image/jpeg",.95)};'))""")
 Path(f'lure{v}.cjs').write_text(s)
s=Path('detail.cjs').read_text()
s=s[:s.index(' for(let ver')]+""" for(let ver of [30,31]){
  await p.goto(root+'build31/lure'+ver+'.html');await p.waitForFunction(()=>window.stonePhoto)
  await p.evaluate(()=>{S.xp=9999999;S.weather=1})
  for(let i of [16,24,13]){
   let pic=await p.evaluate(async i=>{travel(i);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))));return stonePhoto()},i)
   fs.writeFileSync(dir+'river'+i+'-'+ver+'.jpg',Buffer.from(pic.split(',')[1],'base64'))
  }
 }
"""+s[s.index(" console.log('errors'"):]
Path('streamdetail.cjs').write_text(s)
