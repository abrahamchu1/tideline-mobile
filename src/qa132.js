window.__qa={
 state(){return {site:placeID,pond,day:save.day,xp:save.xp,gold:save.gold,coins,net:sessionStarted?coins-sessionFee:0,loot:loot.length,started:sessionStarted,ended:sessionEnded,left:sessionLeft,fee:sessionFee,hotValue,wallet:$('wallet').textContent,timer:$('timer').textContent,profit:$('profit').textContent}},
 setXp(n){save.xp=n;persist();hud();return save.xp},
 need(i){return SITE_UNLOCK_XP(SITE_LEVEL[i]||0)},
 unlock(i){return siteUnlocked(i)},
 goto(i){if(!siteUnlocked(i))return 'locked';chooseSite(i);return placeID},
 toss(name,kg){let k=types.findIndex(t=>t[1]===name);if(k<0)throw Error('no type '+name);let t=types[k];let f={k,kg,name:t[1],rarity:t[3],value:Math.round(kg*t[2]),size:.3,uid:'qa:'+Date.now()+Math.random(),m:{visible:true,traverse(){}},shadow:{material:{dispose(){}},geometry:{dispose(){}}}};if(held){held.m.visible=false;held=null;mode='wade';phase=0}coins+=f.value;loot.push(f);save.xp+=catchXP(f);persist();pricePop(f);hud();return {coins,value:f.value,name:f.name,pop:$('catchPop').innerText}},
 hold(name,kg){let k=types.findIndex(t=>t[1]===name);if(k<0)throw Error('no type '+name);let t=types[k];models.forEach(x=>x.visible=false);let m=models[k];m.visible=true;let f={k,kg,name:t[1],rarity:t[3],value:Math.round(kg*t[2]),size:Math.min(.9,.17+.30*Math.sqrt(kg)),uid:'qa:'+Date.now()+Math.random(),m,protect:protectionOf(t[1]),x:X,z:Z,a:0,next:1e9,hidden:false};held=f;contact=null;fish.length=0;duel=null;mode='carry';phase=0;reach=0;progress=0;hold=false;recordHeldFish();hud();return {name:f.name,kg:f.kg,size:f.size,protect:f.protect||''}},
 settle(){endSession('manual');return true},
 openChange(){renderChangeMenu();return true},
 bag(){menu('bag');return document.querySelector('article').innerText},
 closeModal(){modal.hidden=true}
};
