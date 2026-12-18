"use strict";

function clothSound() {
  audioClock();
  if (!sound || !ac) return;
  const length = Math.floor(ac.sampleRate * .17);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i=0; i<length; i++) {
    const t = i / length;
    samples[i] = (Math.random()*2-1) * Math.sin(Math.PI*t) * (1-t);
  }
  const source=ac.createBufferSource(), filter=ac.createBiquadFilter(), gain=ac.createGain();
  source.buffer=buffer;filter.type="bandpass";filter.frequency.value=1450;filter.Q.value=.6;gain.gain.value=.105;
  source.connect(filter).connect(gain).connect(ac.destination);source.start();
  source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
}

function mountWardrobe(w, options) {
  const {sceneId, bodyId, initial, onWear, onSolve, onReward, onClue, onSound} = options;
  const scene=wardrobeScenes[sceneId], body=wardrobeBodies[bodyId || scene.body];
  const outfit=restoreWardrobe(body,initial);
  let part=wardrobeParts[0], index=0, selected=null, drag=null, locked=!!options.completed, paused=false;
  let revision=0, lookReady=false, displayed=null;
  let transition=null, returning=null, swallowClick=false, disposed=false;
  const listeners=new AbortController(), signal=listeners.signal;
  const motions=new Set();
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const listen=(node,name,fn)=>node.addEventListener(name,fn,{signal});
  const node=(s)=>w.querySelector(s);
  const make=(tag,cls)=>{const el=document.createElement(tag);if(cls)el.className=cls;return el;};
  const asset=id=>wardrobeAsset(body.regions?.[id]?(body.reference||"su-reference"):id);
  const product=id=>id==="straw-shoes"&&body.regions&&bodyId!=="lu"?"su-straw":wardrobeItems.get(id).product;
  const cardIds=()=>[body.extras?.[part.key],...part.items.map(([id])=>id)].filter(id=>body.fits[id]);
  function motion(el, frames, timing) {
    const anim=el.animate(frames,timing);motions.add(anim);
    anim.finished.catch(()=>{}).finally(()=>motions.delete(anim));
    return anim;
  }
  function pctStyle(el, area) {
    const [x,y,width,height,angle=0,ox=0,oy=50]=area,[cw,ch]=body.size;
    Object.assign(el.style,{left:100*x/cw+"%",top:100*y/ch+"%",width:100*width/cw+"%",height:100*height/ch+"%",transform:angle?"rotate("+angle+"deg)":"",transformOrigin:ox+"% "+oy+"%"});
  }
  w.innerHTML='<div class="ward-room"><section class="ward-stage" aria-label="착용한 전신">'+
    '<div class="ward-verse"><strong></strong><p lang="zh-Hant"></p><span></span></div>'+
    '<div class="ward-floor"></div><div class="ward-doll" role="group" aria-label="착용 위치"><div class="ward-look"></div><div class="ward-glint"></div><div class="ward-zones"></div></div></section>'+
    '<section class="ward-cabinet" aria-label="옷장"><div class="ward-panel">'+
    '<div class="ward-tabs" role="group" aria-label="부위 선택"></div>'+
    '<div class="ward-window"><button class="ward-arrow previous" aria-label="이전 아이템"></button><button class="ward-pick" aria-label="아이템 선택"><img alt="" draggable="false"></button><button class="ward-arrow next" aria-label="다음 아이템"></button></div>'+
    '<div class="ward-caption"><div class="ward-item-line"><small class="ward-count"></small><span class="ward-worn"></span></div><h3 class="ward-name"></h3></div>'+
    '<div class="ward-feedback" aria-live="polite" hidden><strong></strong><p></p><button type="button" class="ward-quote">관련 시구 다시 보기</button></div>'+
    '<div class="ward-bottom"><button type="button" class="ward-clear"></button><button type="button" class="ward-finish" id="dressed">코디 완성</button></div></div></section>'+
    '<span class="ward-live" role="status" aria-live="polite"></span></div>';
  const room=node(".ward-room"), doll=node(".ward-doll"), look=node(".ward-look"),
    picker=node(".ward-pick"), preview=picker.firstElementChild, feedback=node(".ward-feedback"),
    clear=node(".ward-clear"), finish=node(".ward-finish"), zones=node(".ward-zones");
  room.dataset.scene=sceneId;
  doll.style.aspectRatio=body.size.join(" / ");
  node(".ward-verse strong").textContent=scene.role;
  node(".ward-verse p").textContent=scene.excerpt;
  node(".ward-verse span").textContent=sceneId==="su"?scene.supplement:(scene.context || "");
  const warmed=new Set();
  function preload(id) {
    if(!id||warmed.has(id))return;
    warmed.add(id);const image=new Image();image.src=asset(id);
  }
  async function renderLook(onCommit) {
    const version=++revision, snapshot={...outfit};
    lookReady=false;finish.disabled=true;
    const full=id=>[id,0,0,...body.size];
    const prop=body.fits[outfit.hand], top=body.fits[outfit.top];
    const shoes=body.fits[outfit.feet], hair=body.fits[outfit.hair], bottom=body.fits[outfit.bottom];
    const builtIn=prop && !prop.sharedGrip && (top.poses?.[outfit.hand] || (prop.pose==="fan" && top.poses?.fan));
    const worn=builtIn || (prop && top.poses?.carry) || top.layers;
    let held=[];
    if(prop && !builtIn){
      if(prop.grip){
        const [id,x,y,w,h]=prop.grip, [wx,wy]=top.wrist;
        if(prop.continuation){
          const [shaft,sx,sy,sw,sh]=prop.continuation;
          held.push([shaft,sx+wx,sy+wy,sw,prop.ground ? prop.ground-(sy+wy) : sh]);
        }
        held.push([id,x+wx,y+wy,w,h]);
      }else if(prop.pose==="fan"){
        // The same painted grip and fan follow the receiving cuff of the bent sleeve.
        const [wx,wy]=top.wrist;
        held=[["ivory-holding-fan",289+wx-396,337+wy-559,190,268],
          ["ivory-holding-fingers",386+wx-396,502+wy-559,90,91]];
      }
    }
    const bootFront=outfit.bottom==="gaiters"?shoes?.overNarrow:[];
    const plainFeet=(outfit.bottom==="gaiters"&&body.narrowFeet)||body.baseFeet||[body.bareLegs||full(body.feet)];
    const feet=body.baseFeet&&bootFront?.length?[]:shoes?.layers||plainFeet;
    const layers=[...feet,
      ...(bottom?.tucked?.[outfit.feet]||bottom?.layers||[]),...(bootFront||[]),...worn,...held,
      ...(hair?.behind||[]),hair?.head || (hair?.capped?body.cappedHead:body.head),...(body.face&&!hair?.head?[body.face]:[]),...(hair?.layers||[])];
    const present=new Map(Array.from(look.children,el=>[el.dataset.layer,el]));
    const plates=layers.map(([layer,...box])=>{
      const id=(hair?.replaceRibbon && body.noRibbon?.[layer]) || layer;
      let el=present.get(id);
      if(!el){el=make("img");el.alt="";el.draggable=false;el.dataset.layer=id;el.src=asset(id);}
      return {el,id,box};
    });
    try { await Promise.all(plates.map(({el})=>el.decode())); }
    catch {
      if(version===revision&&!disposed&&room.isConnected){
        finish.disabled=!displayed;
        if(displayed)Object.assign(outfit,displayed);
        lookReady=!!displayed;badge();announce("착용 그림을 불러오지 못했습니다.");
      }
      return;
    }
    if(disposed||version!==revision||!room.isConnected)return;
    finish.disabled=false;
    for(const {el,id,box} of plates){
      pctStyle(el,box);
      if(body.regions?.[id])el.style.clipPath=body.regions[id].clip;
      el.classList.toggle("ward-brim",!!hair?.capped && hair.layers.some(layer=>layer[0]===id));
    }
    look.replaceChildren(...plates.map(p=>p.el));
    displayed=snapshot;lookReady=true;badge();
    look.setAttribute("role","img");
    look.setAttribute("aria-label",scene.role+" · "+Object.values(snapshot).filter(Boolean).map(id=>wardrobeItems.get(id).name).join(", "));
    onCommit?.();
  }
  function hintArea(key,active) {
    doll.classList.toggle("is-over",active);
  }
  function announce(text){node(".ward-live").textContent=text;}
  function closeFeedback(){feedback.hidden=true;room.classList.remove("answer");}
  function selectItem(){
    if(locked||paused)return;
    selected=cardIds()[index];hintArea(part.key,true);
    announce(wardrobeItems.get(selected).name+" 선택. 캐릭터를 누르세요.");
  }
  function badge(){
    const id=cardIds()[index];
    node(".ward-worn").textContent=(displayed||outfit)[part.key]===id?"착용 중":"";
    clear.hidden=body.defaults[part.key]!==null||!outfit[part.key]||locked;
    clear.toggleAttribute("data-hand",part.key==="hand");
    clear.textContent=part.key==="hand"?"손 비우기":"벗기";
  }
  function flash(target){
    const glint=node(".ward-glint");pctStyle(glint,target);
    for(const anim of glint.getAnimations())anim.cancel();
    if(!reduce)motion(glint,[{opacity:.85,scale:".72"},{opacity:0,scale:"1.1"}],{duration:390,easing:"ease-out"});
  }
  function equip(id, key){
    if(locked||paused||key!==part.key)return false;
    if(id!==null&&(!body.fits[id]||wardrobeItems.get(id)?.part!==key))return false;
    if(id===null&&body.defaults[key]!==null)return false;
    const changed=outfit[key]!==id;outfit[key]=id;selected=null;
    hintArea(key,false);closeFeedback();
    renderLook(()=>{
      if(changed){
        onSound?.();flash(key==="hand" && id==="wugou" ? [365,476,146,139] : body.zones[key][0]);
      }
      onWear?.({...outfit});
      announce(id?wardrobeItems.get(id).name+" 착용":part.label+" 해제");
    });
    return true;
  }
  function showItem(animate=false,direction=1){
    const ids=cardIds(),id=ids[index],item=wardrobeItems.get(id);
    selected=null;hintArea(part.key,false);
    for(const b of node(".ward-tabs").children)b.setAttribute("aria-pressed",String(b.dataset.part===part.key));
    preview.src=asset(product(id));preview.alt=item.name;picker.dataset.item=id;
    for(const adjacent of [index-1,index+1])preload(product(ids[(adjacent+ids.length)%ids.length]));
    const fit=body.fits[id];
    for(const layer of [...(fit.layers||[]),...(fit.behind||[]),...(fit.overNarrow||[]),...Object.values(fit.poses||{}).flat()])preload(layer[0]);
    if(fit.grip)preload(fit.grip[0]);
    if(fit.continuation)preload(fit.continuation[0]);
    picker.setAttribute("aria-label",item.name+" 선택. 캐릭터에 끌어 놓거나 선택 후 캐릭터를 누르세요.");
    node(".ward-name").textContent=item.name;
    node(".ward-count").textContent=part.label+"　"+(index+1)+" / "+ids.length;
    for(const el of w.querySelectorAll(".ward-arrow"))el.disabled=ids.length<2||locked;
    badge();
    if(animate&&!reduce){for(const a of preview.getAnimations())a.cancel();motion(preview,[{opacity:.35,translate:(direction*11)+"px 0"},{opacity:1,translate:"0 0"}],{duration:175,easing:"ease-out"});}
  }
  for(const entry of wardrobeParts){
    const b=make("button","ward-tab");b.type="button";b.dataset.part=entry.key;
    b.innerHTML='<img alt="" draggable="false" src="'+asset("tab-"+entry.key)+'"><span></span>';
    b.lastElementChild.textContent=entry.label;b.setAttribute("aria-label",entry.label);node(".ward-tabs").append(b);
    listen(b,"click",()=>{if(locked||paused)return;cancelDrag();closeFeedback();part=entry;index=0;showItem(true);});
  }
  const drop=make("button","ward-zone");
  drop.type="button";drop.setAttribute("aria-label","캐릭터에 착용");
  pctStyle(drop,[162,0,675,1536]);zones.append(drop);
  listen(drop,"click",()=>{if(selected)equip(selected,part.key);});
  function browse(delta){if(locked||paused)return;cancelDrag();closeFeedback();const n=cardIds().length;index=(index+delta+n)%n;showItem(true,delta);}
  listen(node(".previous"),"click",()=>browse(-1));listen(node(".next"),"click",()=>browse(1));
  listen(clear,"click",()=>equip(null,part.key));
  function hitFigure(x,y,d){
    const r=drop.getBoundingClientRect();
    if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return true;
    const left=x-d.dx,top=y-d.dy;
    const overlapX=Math.max(0,Math.min(r.right,left+d.r.width)-Math.max(r.left,left));
    const overlapY=Math.max(0,Math.min(r.bottom,top+d.r.height)-Math.max(r.top,top));
    return overlapX*overlapY>=.24*d.r.width*d.r.height;
  }
  function cancelDrag(){
    const d=drag;drag=null;
    if(d){
      swallowClick=true;
      if(picker.hasPointerCapture(d.pointer))picker.releasePointerCapture(d.pointer);
      d.ghost?.remove();
    }
    returning?.remove();returning=null;picker.classList.remove("lifting");selected=null;hintArea(part.key,false);
  }
  listen(picker,"pointerdown",e=>{
    if(locked||paused||!e.isPrimary||e.button!==0)return;
    cancelDrag();
    const r=preview.getBoundingClientRect();
    drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,r,id:cardIds()[index]};
    swallowClick=false;picker.setPointerCapture(e.pointerId);
  });
  listen(picker,"pointermove",e=>{
    const d=drag;if(!d||d.pointer!==e.pointerId)return;
    if(!d.ghost&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<4)return;
    if(!d.ghost){
      d.ghost=make("img","ward-drag");d.ghost.alt="";d.ghost.draggable=false;d.ghost.src=preview.src;
      d.ghost.dataset.item=d.id;
      Object.assign(d.ghost.style,{width:d.r.width+"px",height:d.r.height+"px"});document.body.append(d.ghost);
      picker.classList.add("lifting");closeFeedback();
    }
    d.ghost.style.left=(e.clientX-d.dx)+"px";d.ghost.style.top=(e.clientY-d.dy)+"px";
    hintArea(part.key,hitFigure(e.clientX,e.clientY,d));
  });
  listen(picker,"pointerup",e=>{
    const d=drag;if(!d||d.pointer!==e.pointerId)return;
    drag=null;if(picker.hasPointerCapture(e.pointerId))picker.releasePointerCapture(e.pointerId);
    picker.classList.remove("lifting");
    if(!d.ghost)return;
    swallowClick=true;const accepted=hitFigure(e.clientX,e.clientY,d);hintArea(part.key,false);
    if(accepted){d.ghost.remove();equip(d.id,part.key);}
    else {
      returning=d.ghost;
      const anim=motion(d.ghost,[{left:d.ghost.style.left,top:d.ghost.style.top,opacity:1},{left:d.r.left+"px",top:d.r.top+"px",opacity:.15}],{duration:reduce?1:180,easing:"ease-out"});
      anim.finished.catch(()=>{}).then(()=>{d.ghost.remove();if(returning===d.ghost)returning=null;});
    }
  });
  for(const evt of ["pointercancel","lostpointercapture"])listen(picker,evt,e=>{if(drag?.pointer===e.pointerId)cancelDrag();});
  listen(window,"blur",cancelDrag);
  listen(document,"visibilitychange",()=>{if(document.hidden)cancelDrag();});
  listen(window,"keydown",e=>{if(e.key==="Escape")cancelDrag();});
  listen(picker,"click",e=>{if(!e.detail||!swallowClick)selectItem();swallowClick=false;});
  function present(verdict){
    const line=wardrobeReaction(sceneId,outfit,verdict);
    feedback.hidden=false;room.classList.add("answer");feedback.querySelector("strong").textContent=line?scene.poet:"시구 단서";
    feedback.querySelector("p").textContent=line||verdict.hint;
    const quote=feedback.querySelector("button");quote.hidden=verdict.ok;quote.onclick=()=>onClue?.(verdict.hint);
    if(!reduce)motion(feedback,[{opacity:0,translate:"0 6px"},{opacity:1,translate:"0 0"}],{duration:220,easing:"ease-out"});
  }
  function finishLook(verdict){
    room.classList.add("finished");present(verdict);
    finish.textContent="촉각 조각 받기";finish.disabled=false;finish.focus({preventScroll:true});
    announce("코디 완성. "+scene.poet+"의 반응을 확인하세요.");
  }
  function lock(){
    for(const el of w.querySelectorAll(".ward-tab,.ward-arrow,.ward-pick,.ward-zone,.ward-clear"))el.disabled=true;
    clear.hidden=true;
  }
  function complete(){
    if(paused||!lookReady)return;
    if(locked){if(room.classList.contains("finished"))onReward?.();return;}
    cancelDrag();const verdict=judgeWardrobe(sceneId,outfit);
    if(!verdict.ok){present(verdict);announce(verdict.hint);return;}
    locked=true;lock();finish.disabled=true;closeFeedback();
    onSolve?.({...outfit});
    room.classList.add("revealing");
    const silk=make("div","ward-silk");doll.append(silk);
    transition=motion(silk,reduce?[{opacity:0},{opacity:0}]:[{opacity:0,transform:"translateX(-135%) skewX(-14deg)"},{opacity:.88,offset:.42},{opacity:0,transform:"translateX(145%) skewX(-14deg)"}],{duration:reduce?80:1050,easing:"ease-in-out"});
    transition.finished.then(()=>{if(!disposed){silk.remove();room.classList.remove("revealing");finishLook(verdict);}}).catch(()=>{});
  }
  listen(finish,"click",complete);
  renderLook();showItem();
  if(locked){lock();finishLook({ok:true});}
  return {
    pause(on){paused=on;if(on){cancelDrag();if(transition?.playState==="running")transition.pause();}else if(transition?.playState==="paused")transition.play();},
    dispose(){disposed=true;listeners.abort();cancelDrag();for(const a of motions)a.cancel();},
  };
}

function startStoryWardrobe() {
  const t=trial, saved=state.records?.[4];
  if(saved&&(state.collected.includes(4)||saved.kind!=="wardrobe")){rewardTrial();return;}
  trialStage("play");
  const entry=saved || (state.trialStep?.n===4?state.trialStep:null);
  let initial=entry?.outfit;
  const revision=isSu()?{suFit:2}:{};
  if(isSu()&&!entry?.suFit&&initial?.top==="hemp-coat"&&initial.bottom==="rolled-hemp"){
    initial={...initial, ...wardrobeBodies.su.extras};
  }
  if(isSu()&&!initial)initial={hair:"fujin"};
  const config=mountWardrobe($("#work"),{
    sceneId:isXin()?"xin":isLu()?"lu":isQin()?"qin":isSu()?"su":"li",
    initial,completed:!!saved,
    onClue:hint=>trialDialog(isXin()?"〈수룡음〉 · 시구 단서":isLu()?"〈검문도중우미우〉 · 시구 단서":isQin()?"〈어가오〉 · 시구 단서":isSu()?"〈혜숭춘강만경〉 · 시구 단서":"〈점강순〉 · 시구 단서","<p>"+esc(hint)+"</p>"+poemHTML(4),true),
    onWear:outfit=>{state.trialStep={n:4,stage:"wardrobe",...revision,outfit};save();},
    onSolve:outfit=>{(state.records??={})[4]={kind:"wardrobe",...revision,outfit};delete state.trialStep;save();playAwardSound("clear");},
    onSound:clothSound,
    onReward:()=>{if(trial!==t||trial.phase==="award")return;config.dispose();cleanup=()=>{};trial.onPause=null;rewardTrial();},
  });
  cleanup=()=>config.dispose();trial.onPause=on=>config.pause(on);
  if(!saved && state.trialStep?.n===4 && state.trialStep.stage!=="wardrobe"){
    state.trialStep={n:4,stage:"wardrobe",...revision,outfit:restoreWardrobe(wardrobeBodies[isXin()?"xin":isLu()?"lu":isQin()?"qin":isSu()?"su":"li"],initial)};save();
  }
}
