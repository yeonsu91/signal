'use strict';
const $ = selector => document.querySelector(selector);
const room = $('#room'), dial = $('#dial'), matView = $('#matView');
const types = ['silk','cotton','bamboo'], materials = ['비단 자리','솜 자리','대자리'];
const seasons = ['봄','여름','초가을','겨울'];
const src = key => './' + key + '.webp';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
let season = 1, angle = 0, selected = -1, progress = 0;
let audio, soundOn=true, spraying=false;
let stage='scent';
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

  season=((1-Math.round(angle/90))%4+4)%4;
  [...$('#seasons').children].forEach((img,i)=>img.classList.toggle('on',[0,2,3][i]===season));
  dial.style.setProperty('--turn',angle+'deg');
  dial.setAttribute('aria-label','사계절 회전판 · '+seasons[season]);
  if(userSet && stage==='season'){
   if(season===2)showStage('finish');
   else say(seasons[season]+'이네요. 시구 끝의 秋는 가을이에요. 회전판의 秋를 눌러 보세요.');
  }
}
function polar(e){const b=dial.getBoundingClientRect();return Math.atan2(e.clientY-b.y-b.height/2,e.clientX-b.x-b.width/2)*180/Math.PI}
function dialSteps(degrees){
 const distance=Math.abs(degrees);
 return distance<15?0:Math.sign(degrees)*Math.max(1,Math.round(distance/90));
}
drag(dial,e=>{
 if(stage!=='season')return null;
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
 showSeason(!cancel);
 if(angle!==g.origin)rustle(1500,.055);
});
dial.onkeydown=e=>{if(['ArrowRight','ArrowLeft','Enter',' '].includes(e.key)){e.preventDefault();angle+=e.key==='ArrowLeft'?90:-90;showSeason();rustle(1500,.055)}};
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

 $('#reroll').hidden=selected<0;
 $('#matHint').textContent=selected>=0 && selected!==2 ? '옥처럼 서늘한 것은 대나무로 엮은 자리예요. 왼쪽 대자리를 오른쪽 바닥에 옮겨 보세요.' : selected<0?'옥처럼 서늘한 돗자리를 골라 오른쪽 빈 바닥으로 끌어 놓으세요.':materials[selected]+(progress===1?'를 펼쳤어요. 위로 밀면 다시 말립니다.':' · 말린 끝을 아래로 밀어 펼치세요.');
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
},(e,g,cancel)=>{if(cancel)progress=g.from;else if(progress>.85)progress=1;else if(g.from>0&&progress<.07){rewind();return}renderMats();if(!cancel && selected===2 && progress===1){matView.hidden=true;showStage('season');dial.focus()}});
const desk=$('#deskView');
const stages={
 scent:['1 / 3　향 만들기','왼쪽 아래의 빛나는 조향 작업대를 눌러 향을 만들어 보세요.'],
 mat:['2 / 3　돗자리 펼치기','향이 준비됐어요. 오른쪽 아래의 돗자리를 눌러 옥처럼 서늘한 자리를 찾아보세요.'],
 season:['3 / 3　계절 맞추기','돗자리를 펼쳤어요. 오른쪽 회전판을 돌리거나 계절 글자를 눌러 시구 속 계절을 맞춰 보세요.'],
 finish:['향기가 머문 자리','향과 돗자리, 계절이 모두 어우러졌어요. 향 완성을 눌러 보세요.']
};
function showStage(next){
 stage=next;
 const targets={scent:$('#openDesk'),mat:$('#openMats'),season:dial};
 for(const [key,button] of Object.entries(targets)){
  button.disabled=key!==stage;
  button.classList.toggle('guided',key===stage);
 }
 $('#stepTitle').textContent=stages[stage][0];
 say(stages[stage][1]);
 $('.spray').hidden=stage!=='finish';
 if(stage==='finish')$('.spray').focus();
}
$('#openDesk').onclick=()=>{desk.hidden=false;desk.focus()};
$('#openMats').onclick=()=>{matView.hidden=false;renderMats();$('#return').focus()};
$('#return').onclick=()=>{matView.hidden=true;$('#openMats').focus()};
window.addEventListener('message',e=>{
 if(e.source===parent&&e.data?.type==='scent-sound')soundOn=e.data.enabled;
 if(e.source!==desk.contentWindow)return;
 if(e.data?.type==='scent-touch'){
  const timbre={flower:1800,grind:520,drop:1400,shake:800}[e.data.action];
  if(timbre)rustle(timbre,e.data.action==='grind'?.16:.08,.035);
  return;
 }
 if(stage!=='scent')return;
 if(e.data==='scent-desk-close'){desk.hidden=true;$('#openDesk').focus();return}
 const blend=e.data;
 if(blend?.type==='scent-recipe' && blend.flower===6 && blend.grind===3 && blend.drops===3 && blend.shake===3){
  desk.hidden=true;showStage('mat');$('#openMats').focus();
 }
});
$('.spray').onclick=()=>{
 if(stage!=='finish'||spraying)return;
 spraying=true;room.inert=true;rustle(2200,.36,.035);
 const mist=document.createElement('div');mist.className='mist';room.append(mist);
 for(let i=0;i<12;i++){
  const mote=document.createElement('i');mist.append(mote);
  mote.animate([{opacity:0,transform:'scale(.4)'},{opacity:.65,offset:.3},{opacity:0,transform:'translate('+ (5+i*1.6)+'cqw,'+(-3-i%5*1.7)+'cqw) scale(2)'}],{duration:540,delay:i*6});
 }
 setTimeout(()=>{mist.remove();relay(parent,'scent-complete')},620);
};
showSeason(false);renderMats();showStage('scent');
relay(parent,'scent-ready');
