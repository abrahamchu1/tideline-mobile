window.renderSite=(i,heading=0,tilt=-.12,clean=true)=>{
 placeID=i;pond=i<7;reset();yaw=heading;pitch=tilt;stepGame(.01)
 if(clean){
  cam.position.set(0,pond?3.44:3.54,bankZ-(pond?.18:.64))
  cam.rotation.set(tilt,-heading,0,'YXZ')
 }
 frames=0;reflection()
 const visible=cam.children.map(o=>o.visible)
 if(clean){cam.children.forEach(o=>o.visible=false);bodyRig.visible=false}
 r.render(scene,cam)
 let result=r.domElement.toDataURL('image/jpeg',.92)
 cam.children.forEach((o,i)=>o.visible=visible[i]);bodyRig.visible=true
 return result
}
