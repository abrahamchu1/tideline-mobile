window.__qa={
 state(){return {site:placeID,pond,day:save.day,xp:save.xp,gold:save.gold,coins,best:save.best,loot:loot.length,wallet:$('wallet').textContent}},
 unlock(i){return siteUnlocked(i)}, need(i){return SITE_UNLOCK_XP(SITE_LEVEL[i]||0)}, level(i){return SITE_LEVEL[i]||0}, order(){return [...document.querySelectorAll('#atlas [data-site]')].map(b=>+b.dataset.site)}, fee(){return pondFee()},
 setXp(n){save.xp=n;persist();hud();return save.xp},
 setSite(i){if(!siteUnlocked(i))return 'locked';placeID=save.waterID=i;pond=save.pond=i<7;persist();reset();return placeID},
 reset, site(i){placeID=i;pond=i<7;reset()},
 toss(k,kg){let t=types[k];if(!t)throw Error('no type '+k);let f={k,kg,name:t[1],rarity:t[3],value:Math.round(kg*t[2]),size:.3,m:{visible:true,traverse(){}},shadow:{material:{dispose(){}},geometry:{dispose(){}}}};coins+=f.value;loot.push(f);save.xp+=catchXP(f);persist();pricePop(f);hud();return {coins,xp:save.xp,value:f.value,catchXP:catchXP(f),name:t[1],pop:$('catchPop').querySelector('.cp-name').textContent}},
 end(){menu('end');return {text:document.querySelector('article').innerText,gold:save.gold,day:save.day,xp:save.xp,fee:document.querySelector('article').innerText.match(/鱼塘费[^\n]*/) ?.[0]||''}},
 pause(){menu('pause');return document.querySelector('article').innerText},
 openChange(){document.getElementById('change').click();return {notice:$('atlasNotice')?.textContent,buttons:[...document.querySelectorAll('#atlas [data-site]')].map(b=>({i:+b.dataset.site,cls:b.className,txt:b.innerText.replace(/\n/g,' | ').slice(0,150)}))}},
 clickSite(i){document.querySelector('#atlas [data-site="'+i+'"]').click();return {site:placeID,notice:$('atlasNotice')?.textContent||'',gold:save.gold,coins,loot:loot.length,xp:save.xp}},
 closeCard(){modal.hidden=true;document.getElementById('atlasNotice')&&($('atlasNotice').textContent='')},
 wallet(){menu('wallet');return document.querySelector('article').innerText},
 rate(k){return types[k][2]},
 kIndex(name){return types.findIndex(t=>t[1]===name)},
 save:()=>save, persist, hud
};
