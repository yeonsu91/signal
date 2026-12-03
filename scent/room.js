'use strict';
const $ = selector => document.querySelector(selector);
const room = $('#room'), dial = $('#dial'), matView = $('#matView');
const types = ['silk','cotton','bamboo'], materials = ['비단 자리','솜 자리','대자리'];
const seasons = ['봄','여름','초가을','겨울'];
const src = key => './' + key + '.webp';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
let season = 1, angle = 0, opening = 0, selected = -1, progress = 0;
let audio, soundOn=true, seasonSet=false, windSet=false, spraying=false, hintKey='';
const recipe={flower:-1,grind:0,drops:0,shake:0};
const attempts=new Map();
const relay=(target,data)=>target.postMessage(data,location.protocol==='file:'?'*':location.origin);
function rustle(pitch, duration=.22, gain=.045) {
  if(!soundOn)return;
  const ctx = audio ??= new AudioContext();
  if(ctx.state==='suspended') ctx.resume().catch(()=>{});
  const n=Math.ceil(ctx.sampleRate*duration), buffer=ctx.createBuffer(1,n,ctx.sampleRate);
  const data=buffer.getChannelData(0);
  for(let i=0;i<n;i++) data[i]=(Math.random()*2-1)*Math.sin(i/n*Math.PI);
  const noise=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), volume=ctx.createGain();
  noise.buffer=buffer;filter.type='bandpass';filter.frequency.value=pitch;filter.Q.value=.65;
  volume.gain.value=gain;noise.connect(filter).connect(volume).connect(ctx.destination);noise.start();
}
function drag(el,start,move,end){
  let gesture=null;
  el.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||gesture)return;
    const data=start(e);if(!data)return;
    gesture={id:e.pointerId,data};el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove',e=>{if(gesture?.id===e.pointerId)move(e,gesture.data)});
  function stop(e,cancel){
    if(gesture?.id!==e.pointerId)return;
    const data=gesture.data;gesture=null;end(e,data,cancel);
  }
  el.addEventListener('pointerup',e=>stop(e,false));
  el.addEventListener('lostpointercapture',e=>stop(e,true));
}
const say=text=>$('#message').textContent=text;
function showSeason(userSet=true){
 if(userSet)seasonSet=true;
  season=((1-Math.round(angle/90))%4+4)%4;
  [...$('#seasons').children].forEach((img,i)=>img.classList.toggle('on',[0,2,3][i]===season));
  dial.style.setProperty('--turn',angle+'deg');
  dial.setAttribute('aria-label','사계절 회전판 · '+seasons[season]);
  room.style.setProperty('--leaf',['#d7bdad','#a2b981','#d0a05e','#e3ecf1'][season]);
  say(seasons[season]+' · 회전판을 돌려 계절을 바꾸세요.');
 updateScroll();
}
function polar(e){const b=dial.getBoundingClientRect();return Math.atan2(e.clientY-b.y-b.height/2,e.clientX-b.x-b.width/2)*180/Math.PI}
function dialSteps(degrees){
 const distance=Math.abs(degrees);
 return distance<15?0:Math.sign(degrees)*Math.max(1,Math.round(distance/90));
}
drag(dial,e=>{
 const rect=dial.getBoundingClientRect();
 const nearHub=Math.hypot(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2)<rect.width*.18;
 dial.classList.add('drag');
 return {origin:angle,last:polar(e),travel:0,x:e.clientX,y:e.clientY,nearHub,width:rect.width,label:e.target.closest('.wheel b')};
},(e,g)=>{
 const a=polar(e);
 if(g.nearHub){
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  g.travel=(Math.abs(dx)>Math.abs(dy)?dx:-dy)*270/g.width;
 }else g.travel+=(a-g.last+540)%360-180;
 g.last=a;
 dial.style.setProperty('--turn',(g.origin+g.travel)+'deg');
},(e,g,cancel)=>{
 dial.classList.remove('drag');
 let steps=dialSteps(g.travel);
 if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<5){
  const index=[...dial.querySelectorAll('.wheel b')].indexOf(g.label);
  steps=index<0?-1:((season-index+6)%4)-2;
 }
 angle=g.origin+(cancel?0:90*steps);
 showSeason();
 if(angle!==g.origin)rustle(1500,.055);
});
dial.onkeydown=e=>{if(['ArrowRight','ArrowLeft','Enter',' '].includes(e.key)){e.preventDefault();angle+=e.key==='ArrowLeft'?90:-90;showSeason();rustle(1500,.055)}};
const windNames=['닫힘','반쯤 열림','활짝 열림'];
function setWind(amount){
 room.style.setProperty('--open',amount);room.style.setProperty('--breeze',(amount*5.2)+'deg');room.style.setProperty('--period',(4.8-amount*2.8)+'s');
}
function snapWindow(value,chosen=true){
 if(chosen)windSet=true;
 opening=clamp(Math.round(value*2)/2,0,1);setWind(opening);say('창문 · '+windNames[opening*2]);
 for(const panel of $('.sash').parentNode.children)panel.title='창문 '+windNames[opening*2]+' · 가로로 밀기';
 updateScroll();rustle(270,.16);if(opening)rustle(670,.48,opening*.045);
}
let tapDirection=1;
const aperture=$('#opening');
drag(aperture,e=>{
 const r=aperture.getBoundingClientRect();
 aperture.classList.add('drag');
 return {x:e.clientX,from:opening,sign:e.clientX<r.left+r.width/2?-1:1,width:r.width*.46};
},(e,g)=>{
 setWind(clamp(g.from+g.sign*(e.clientX-g.x)/g.width,0,1));
},(e,g,cancel)=>{
 aperture.classList.remove('drag');
 const dx=(e.clientX-g.x)*g.sign;
 let next=g.from;
 if(!cancel){
  if(Math.abs(dx)<5){
   if(opening===0)tapDirection=1;
   if(opening===1)tapDirection=-1;
   next+=tapDirection*.5;
  }else if(Math.abs(dx)>=10){
   const steps=Math.max(1,Math.round(2*Math.abs(dx)/g.width));
   next+=Math.sign(dx)*steps*.5;
  }
 }
 snapWindow(next,!cancel);
});
for(const panel of aperture.children){
 const sign=panel.classList.contains('left')?-1:1;
 panel.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;
  e.preventDefault();
  if(e.key==='Enter'||e.key===' '){
   if(opening===0)tapDirection=1;
   if(opening===1)tapDirection=-1;
   snapWindow(opening+tapDirection*.5);
  }else snapWindow(opening+(e.key==='ArrowRight'?1:-1)*sign*.5);
 };
}
for (const curtain of document.querySelectorAll('.cloth')) {
 const direction = curtain.classList.contains('left') ? 1 : -1;
 let closed = false;
 function settle(next) {
  closed = next;
  curtain.classList.remove('pulling');
  curtain.style.setProperty('--draw', closed ? 1 : 0);
  curtain.setAttribute('aria-expanded', String(!closed));
  curtain.title = closed ? '커튼 열기 · 바깥쪽으로 밀기' : '커튼 닫기 · 안쪽으로 당기기';
 }
 settle(false);
 drag(curtain, e => {
  curtain.dataset.dragged = 'no';
  curtain.classList.add('pulling');
  return { x: e.clientX, travel: room.clientWidth * .457 };
 }, (e, g) => {
  const change = direction * (e.clientX - g.x) / g.travel;
  curtain.style.setProperty('--draw', clamp(Number(closed) + change, 0, 1));
 }, (e, g, cancel) => {
  const distance = direction * (e.clientX - g.x);
  curtain.dataset.dragged = cancel || Math.abs(distance) >= 5 ? 'yes' : 'no';
  if (cancel || Math.abs(distance) < 5) {
   settle(closed);
   return;
  }
  settle(distance > 0);
  rustle(1000,.18,.025);
 });
 curtain.addEventListener('click', e => {
  // A drag also ends in a click. Only toggle for keyboard or stationary presses.
  if (e.detail && curtain.dataset.dragged === 'yes') return;
  settle(!closed);
  rustle(1000,.18,.025);
 });
}
for(let i=0;i<7;i++){const bit=document.createElement('i');bit.style.left=(4+i*12)+'%';bit.style.top=(8+(i*23)%60)+'%';bit.style.animationDelay=(-i*.76)+'s';$('#wind').append(bit)}
function renderMats(){
 const spread=$('#spread'), flat=$('.flat'), roller=$('.roller');
 spread.hidden=selected<0;
 const overview=$('#openMats');overview.replaceChildren();
 types.forEach((key,i)=>{
  const laid=selected===i && progress>0;
  const img=document.createElement('img');img.src=src(key+(laid?'-flat':'-roll'));img.alt='';
  Object.assign(img.style,laid?{left:'4%',top:'0%',width:'62%',height:'100%',clipPath:'inset(0 0 '+((1-progress)*100)+'% 0)'}:{left:(selected>=0?68:12+i*22)+'%',top:(selected>=0?i*26:18+i*17)+'%',width:(selected>=0?29:39)+'%',height:'35%',transform:'rotate(-12deg)'});
  overview.append(img);$('#rack').children[i].classList.toggle('used',selected===i);
 });
 if(selected>=0){
  flat.src=src(types[selected]+'-flat');roller.src=src(types[selected]+'-roll');
  spread.style.setProperty('--pct',(100*progress)+'%');spread.style.setProperty('--edge',(8+86*progress)+'%');
  spread.style.setProperty('--width',(55+35*progress)+'%');spread.style.setProperty('--thick',(17-13*progress)+'%');
  roller.hidden=progress===1;
 }
 updateScroll();
 $('#reroll').hidden=selected<0;
 $('#matHint').textContent=selected<0?'원하는 자리를 오른쪽 빈 바닥으로 끌어 놓으세요.':materials[selected]+(progress===1?'를 펼쳤어요. 위로 밀면 다시 말립니다.':' · 말린 끝을 아래로 밀어 펼치세요.');
}
function place(i){selected=i;progress=0;renderMats();rustle([1500,650,950][i],.16)}
types.forEach((key,i)=>{
 const b=document.createElement('button');b.className='roll';b.innerHTML='<img src="'+src(key+'-roll')+'" alt=""><span>'+materials[i]+'</span>';$('#rack').append(b);
 drag(b,e=>{const ghost=document.createElement('img');ghost.className='ghost';ghost.src=src(key+'-roll');matView.append(ghost);const rect=room.getBoundingClientRect();ghost.style.left=e.clientX-rect.left+'px';ghost.style.top=e.clientY-rect.top+'px';$('#lay').classList.add('target');return {ghost,rect}},(e,g)=>{
  g.ghost.style.left=(e.clientX-g.rect.left)+'px';g.ghost.style.top=(e.clientY-g.rect.top)+'px';
 },(e,g,cancel)=>{g.ghost.remove();$('#lay').classList.remove('target');const r=$('#lay').getBoundingClientRect();if(!cancel&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)place(i)});
 b.onclick=e=>{if(e.detail===0)place(i)};
});
function rewind(){if(selected<0)return;rustle([1400,600,1100][selected]);selected=-1;progress=0;renderMats()}
$('#reroll').onclick=rewind;
drag($('#spread'),e=>selected>=0?{y:e.clientY,from:progress,band:-1}:null,(e,g)=>{
 progress=clamp(g.from+(e.clientY-g.y)/($('#lay').clientHeight*.68),0,1);const band=Math.floor(progress*6);
 if(band!==g.band){rustle([1800,640,1200][selected],.12);g.band=band}renderMats();
},(e,g,cancel)=>{if(cancel)progress=g.from;else if(progress>.85)progress=1;else if(g.from>0&&progress<.07){rewind();return}renderMats()});
const desk=$('#deskView');
$('#openDesk').onclick=()=>{desk.hidden=false;desk.focus()};
window.addEventListener('message',e=>{if(e.source===desk.contentWindow&&e.data==='scent-desk-close'){desk.hidden=true;$('#openDesk').focus()}});
$('#openMats').onclick=()=>{matView.hidden=false;renderMats();$('#return').focus()};
$('#return').onclick=()=>{matView.hidden=true;$('#openMats').focus();say(selected<0?'세 자리가 말려 있어요.':materials[selected]+(progress===1?'를 펼쳤어요.':' 펼치는 중'))};

const symbols=['scent','season','mat','air'].map((name,i)=>{
 const icon=document.createElement('img');
 icon.src=src(name);icon.alt=['향기','계절','자리','바람'][i];
 $('#symbols').append(icon);return icon;
});
const firstHints={
 flower:'내가 기억하는 꽃은 물 위에 피어 있었단다.',
 density:()=>recipe.drops<3?'꽃은 이미 지고 있었지. 그 향이 이리 짙지는 않았단다.':'향기가 거의 느껴지지 않는구나. 조금은 남아 있어야 한단다.',
 season:'여름의 온기가 물러가던 때였단다.',mat:'옥처럼 매끄럽고 서늘한 자리를 떠올려 보렴.',
 air:()=>opening===0?'서늘한 바람이 살며시 들어오면 좋겠구나.':'이렇게 세찬 바람은 아니었단다.'
};
const nextHints={flower:'紅藕는 붉은 연꽃을 뜻한단다.',density:'물 세 방울을 넣어 희미하게 남은 향기를 만들어 보렴.',season:'秋는 가을을 뜻한단다.',mat:'대나무로 엮어 만든 자리를 찾아보렴.',air:'창문을 반쯤 열어 보렴.'};
function correct(key){
 switch(key){
 case 'flower':return recipe.flower===6;
 case 'density':return recipe.drops===3;
 case 'season':return season===2;
 case 'mat':return selected===2&&progress===1;
 case 'air':return opening===.5;
 }
}
function clearHint(){
 $('#advice').hidden=true;$('#message').hidden=false;
 document.querySelectorAll('.marked').forEach(el=>el.classList.remove('marked'));
 if(desk.contentWindow)relay(desk.contentWindow,{type:'scent-mark',target:''});
 hintKey='';
}
function updateScroll(){
 const states=[recipe.grind===3&&recipe.shake===3,seasonSet,selected>=0&&progress===1,windSet];
 symbols.forEach((el,i)=>{el.classList.toggle('done',states[i]);el.title=el.alt+(states[i]?' 완료':' 미완료')});
 $('.spray').disabled=spraying||!states.every(Boolean);
 if(hintKey&&correct(hintKey))clearHint();
}
function advise(key,direct){
 clearHint();hintKey=key;
 const line=direct?nextHints[key]:firstHints[key];
 $('#line').textContent=typeof line==='function'?line():line;
 $('#advice').hidden=false;$('#message').hidden=true;$('#more').hidden=direct;
 if(!direct)return;
 if(key==='flower'||key==='density'){
  $('#openDesk').classList.add('marked');
  relay(desk.contentWindow,{type:'scent-mark',target:key==='flower'?'flower':recipe.drops>3?'undo':'dropper'});
 }else if(key==='mat'){
  $('#openMats').classList.add('marked');$('#rack').children[2].classList.add('marked');
 }else if(key==='air'){
  $('#opening').classList.add('marked');
 }else dial.querySelectorAll('.wheel b')[2].classList.add('marked');
}
$('#more').onclick=()=>{if(hintKey)advise(hintKey,true)};
window.addEventListener('message',e=>{
 if(e.source===parent&&e.data?.type==='scent-sound')soundOn=e.data.enabled;
 if(e.source!==desk.contentWindow)return;
 if(e.data?.type==='scent-touch'){
  const timbre={flower:1800,grind:520,drop:1400,shake:800}[e.data.action];
  if(timbre)rustle(timbre,e.data.action==='grind'?.16:.08,.035);
  return;
 }
 if(e.data?.type!=='scent-recipe')return;
 for(const key of Object.keys(recipe))recipe[key]=e.data[key];
 updateScroll();
});
$('.spray').onclick=()=>{
 if($('.spray').disabled||spraying)return;
 spraying=true;updateScroll();room.inert=true;rustle(2200,.36,.035);
 const mist=document.createElement('div');mist.className='mist';room.append(mist);
 for(let i=0;i<12;i++){
  const mote=document.createElement('i');mist.append(mote);
  mote.animate([{opacity:0,transform:'scale(.4)'},{opacity:.65,offset:.3},{opacity:0,transform:'translate('+ (5+i*1.6+opening*4)+'cqw,'+(-3-i%5*1.7)+'cqw) scale(2)'}],{duration:540,delay:i*6});
 }
 const error=['flower','density','season','mat','air'].find(key=>!correct(key));
 setTimeout(()=>{
  mist.remove();
  if(!error){relay(parent,'scent-complete');return}
  room.inert=false;spraying=false;
  const count=(attempts.get(error)||0)+1;attempts.set(error,count);
  advise(error,count>1);updateScroll();
 },620);
};
showSeason(false);setWind(0);renderMats();say('작업대와 자리를 살펴보고 창문과 회전판을 움직여 보세요.');
relay(parent,'scent-ready');
