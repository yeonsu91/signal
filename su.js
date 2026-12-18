"use strict";
// Both routes share the introduction, the controls, and the modern exam films.
const liEvents = events.slice();
const suGrounds = ["suLake","suStream","suFlowers","suMarket","suRiver"];
const suPlaces = ["서호의 정자","서호의 뱃전","황주의 회랑","혜주의 포구","봄 강가"];
const suEvents = liEvents.slice(0,liEvents.findIndex(e=>e.type==="teachers")+1);
for (const shot of ["suMeet","suListen","suDusk","suDrop"]) films.add(shot);

function suTalk(id,n,lines) {
  lines.forEach(([who,words,suArt],i)=>{
    suEvents.push({id,n,i,who,words,suArt,
      bg:id==="05-C"?"garden":n===0?"study":grounds[n]||"study",
      place:id==="05-C"?"서호의 저녁 정자":suPlaces[n]||suPlaces[0],
      type:who==="시첩"?"read":"line"});
  });
}
suTalk("P03",-1,suLines[0]);
suGrounds.forEach((suArt,n)=>{
  const id="0"+(n+1);
  suTalk(id+"-A",n,suLines[1+n*2]);
  suEvents.push({n,bg:grounds[n],suArt,place:suPlaces[n],type:"mission",id:id+"-M"});
  suTalk(id+"-C",n,suLines[2+n*2]);
});
suLines[11].forEach(([who,words],i)=>suEvents.push({id:"09-A",bg:"garden",place:"서호의 저녁 정자",
  type:"line",shot:"suDusk",suArt:"suDusk",who,words,i,closeEyes:i===10}));
suEvents.push({id:"09-D",bg:"garden",type:"finalFilm",shot:"suDusk",suArt:"suDusk",sequence:"recall"});
suEvents.push(...liEvents.slice(liEvents.findIndex(e=>e.shot==="endLibrary"),liEvents.findIndex(e=>e.shot==="endHall")));
suEvents.push({id:"10-C",bg:"exam",type:"finalFilm",i:2,shot:"suDrop"},
 {id:"10-C",bg:"exam",type:"end",i:3,shot:"suEnd"});
// The first local release stored offsets including five chapter covers.
// Preserve each reading, trial, reward and ending boundary from those saves.
function restoreSuPosition(save) {
  if (save.suRevision || save.route!=="su") return;
  const start=suEvents.findIndex(e=>e.id==="P03");
  if (save.pos<start) return;
  const old=save.pos;
  let cursor=start;
  const segments=[["P03",20]];
  [[19,12,8],[10,7,10],[7,4,16],[7,4,10],[8,3,2]].forEach(([before,read,after],n)=>{
    const id="0"+(n+1);
    segments.push([id+"-A",1],[id+"-A",before,read],[id+"-M",1],[id+"-C",after]);
  });
  for (const [id,count,read] of segments) {
    if (old<cursor+count) {
      const group=suEvents.filter(e=>e.id===id);
      const offset=old-cursor;
      const scroll=group.findIndex(e=>e.type==="read");
      let index=Math.floor(offset*group.length/count);
      if (read!==undefined) {
        if (offset===read) index=scroll;
        else if (offset<read) index=Math.floor(offset*scroll/read);
        else index=scroll+1+Math.floor((offset-read-1)*(group.length-scroll-1)/(count-read-1));
      }
      save.pos=suEvents.indexOf(group[Math.min(index,group.length-1)]);
      if (save.openPoemAt===old && offset===read) save.openPoemAt=save.pos;
      else delete save.openPoemAt;
      if (save.media?.key!==suEvents[save.pos].suArt) delete save.media;
      return;
    }
    cursor+=count;
  }
  save.pos=suEvents.findIndex(e=>e.id==="09-A")+(old-cursor);
}
const isSu=()=>document.body.dataset.teacher==="소식";
const suInfo=structuredClone(trialInfo),suInstructions=structuredClone(trialInstructions);
suInfo[0][1].steps[0]=suInfo[0][1].steps[0].replace("이청조가","소식이");
suInfo[0][3]="거봐. 비가 와도 제법 볼 만하지?";
suInfo[0][4]="배와 다리, 물새가 있던 자리를 떠올려 봐.";
suInfo[1][0]="시냇물에 박자를 맞춰 보세요!";
suInfo[1][3]="어때, 듣다 보니 벌써 날이 밝았지?";
suInfo[1][4]="첫 소리는 그냥 듣고, 그다음부터 들어와 봐.";
suInfo[2][0]=suPoems[2][1].split("\n")[0]+"<br>"+suPoems[2][2].split("\n")[0];
suInfo[2][1].steps[0]="조향 작업대에서 시 속의 꽃을 빻고 물 세 방울을 넣어 향병을 흔드세요. 회전판으로 계절을 맞춘 뒤 [향 완성]을 누르세요.";
suInstructions[2][1]="왼쪽 작업대에서 향을 만드세요. 그런 다음 시 첫 구절의 바람이 어느 계절에 부는지 떠올려 회전판을 맞춰 보세요.";
suInfo[3][0]="여지를 한 접시 모아 스승님께 건네세요!";
suInfo[3][1].steps[1]="같은 과일 두 개를 합쳐 4단계 여지 접시를 만드세요.";
suInfo[3][4]="해가 질 때 배가 드나드는 곳으로 오게.";
suInfo[4][0]="봄 강가를 걷는 차림을 완성하세요.";
suInstructions[0][0]="두 서호 그림을 비교해요";
suInstructions[2][2]="촛불을 켠 밤, 열린 창으로 무슨 향이 들어왔을까요?";
suInstructions[3][1]=suInstructions[3][1].split("\n")[0]+"\n여지를 합쳐 4단계 여지 접시를 만드세요.";
const liGameNames=titles.slice();
const suGameNames=["비가 그친 서호","여산의 물소리","향기가 머문 자리","혜주의 한 접시","봄 강가의 옷장"];
const routeTables=[
 [events,suEvents],[poems,suPoems.map(([title,zh,ko],i)=>({title,zh,ko,sense:poems[i].sense}))],
 [titles,suGameNames],
 [poemInvitations,["서호를 바라본다","여울에 귀를 기울인다","꽃향기를 떠올린다","여지를 맛본다","강가를 걷는다"]],
 [missionVerbs,["두 그림을 살펴본다","물소리에 귀를 기울인다","향병을 들어 본다","여지를 한 접시 담는다","강가에 나갈 채비를 한다"].map((s,i)=>[s,missionVerbs[i][1]])],
 [trialInfo,suInfo],[trialInstructions,suInstructions],[rainChart,suNotes],
 [finalQuestions,suExam.map(row=>row.slice(2))],[resultSceneKeys,suGrounds],
 [cupNames,["여지 한 알","여지 두 알","여지 한 송이","여지 한 접시"]],
 [tasteFamilies,["Lychee","Loquat","Berry"].map(name=>[0,1,2,3].map(i=>"su"+name+i))]
].map(([target,su])=>({target,su,li:target.slice()}));
const liTasteResult=trialResultText[3];
function selectPoet(route){
 const su=route==="su";
 const qin=route==="qin",lu=route==="lu",xin=route==="xin";
 if(xin===isXin()&&lu===isLu()&&su===isSu()&&qin===isQin())return;
 for(const table of routeTables)table.target.splice(0,table.target.length,...(xin?table.xin:lu?table.lu:qin?table.qin:su?table.su:table.li));
 preparedTrialScene=null;
 trialResultText[3]=xin?"포구의 회와 앞 마을 술을 차렸다.":lu?"양념 없이 삶은 채소국을 육유와 나눴다.":qin?"국화 곁에서 진관에게 맑은 술을 건넸다.":su?"해 질 무렵, 포구에서 소식에게 여지를 건넸다.":liTasteResult;
 const data=document.body.dataset;
 if(xin){data.teacher="신기질";data.rhythmTitle="질풍가도 · 피아노";data.rhythmBpm="157";}
 else if(lu){data.teacher="육유";data.rhythmTitle="돌덩이 · 피아노";data.rhythmBpm="130";}
 else if(qin){data.teacher="진관";data.rhythmTitle="가을 타나 봐 · 피아노";data.rhythmBpm="88";}
 else if(su){data.teacher="소식";data.rhythmTitle="가을 아침";data.rhythmBpm="80";}
 else {delete data.teacher;delete data.rhythmTitle;delete data.rhythmBpm;}
 document.title=xin?"詩:그널 · 신기질 편":lu?"詩:그널 · 육유 편":qin?"詩:그널 · 진관 편":su?"詩:그널 · 소식 편":"詩:그널";
 rainCountBeat=60/(xin?157:lu?130:qin?88:su?80:79);
 rainSong.pause();
 rainSong.src=xin?"music/xinWind.wav?v=2":lu?"music/luStone.wav":qin?"music/qinAutumn.wav?v=2":su?"music/suMorning.wav":"music/you-clouds-rain.wav";
}
function runSuSequence(c){
 const audio=new Audio("art/endRecall.mp4");
 audio.preload="auto";
 const sync=()=>{
   audio.muted=!sound;
   if(document.hidden||overlay.open) audio.pause();
   else if(!audio.ended) audio.play().catch(()=>{});
 };
 document.addEventListener("visibilitychange",sync);
 overlay.addEventListener("close",sync);
 sync();
 const seq=document.createElement("div");
 seq.className="su-sequence";
 c.append(seq);
 const pictures=isXin()?xinGrounds:isLu()?luGrounds:isQin()?qinGrounds:["suShelter","suRapid","suBloom","suOffer","suBank"];
 const shots=pictures.map(key=>{
   const el=document.createElement("div");
   el.style.backgroundImage="url("+art(key)+")";
   seq.append(el);return el;
 });
 if(!isXin()&&!isLu()&&!isQin())shots[4].innerHTML='<img class="su-shoes" src="art/wardrobe/straw-shoes-pair.png" alt="">';
 const veil=document.createElement("div");seq.append(veil);
 let elapsed=0,frame,previous=performance.now();
 const camera=$("#camera");
 function tick(now){
   if(!overlay.open&&!document.hidden)elapsed+=Math.min(100,now-previous);
   else if(!audio.paused)audio.pause();
   previous=now;
   const length=Number.isFinite(audio.duration)?audio.duration*1000:17250;
   const t=elapsed/length;
   camera.style.clipPath=t<.105?"ellipse(110% "+(100*Math.pow(1-t/.105,1.6))+"% at center)":"inset(100%)";
   shots.forEach((el,i)=>{
     const age=(t-.14-i*.15)/.15;
     el.style.opacity=Math.max(0,Math.min(1,age*5,(1.22-age)*5));
   });
   veil.style.background="white";
   veil.style.opacity=Math.min(1,Math.max(0,(t-.88)*19),Math.max(0,(1-t)*22));
   if(elapsed>=length && !overlay.open && !document.hidden){advance();return;}
   frame=requestAnimationFrame(tick);
 }
 frame=requestAnimationFrame(tick);
 cleanup=()=>{
   cancelAnimationFrame(frame);audio.pause();camera.style.clipPath="";
   document.removeEventListener("visibilitychange",sync);
   overlay.removeEventListener("close",sync);
 };
}
const suIcon=key=>'<img class="item" alt="" src="'+art('su'+key)+'">';
const suSpots=[
 [33,43,"돛의 잇댄 천","배가 바람을 받는 곳을 보게."],
 [15,23,"버들잎 한 묶음","물가에 늘어진 나뭇가지를 따라가 봐."],
 [77.5,44,"정자 풍경","지붕 끝에 매달린 건 다 제자리에 있나?"],
 [58,45,"돌다리 난간","다리를 건넌다고 생각하고 양옆을 살펴보게."],
 [69,85,"물새의 짝","물 위에 쉬러 온 녀석들이 몇인지 세어 봐."]
];
const suComparison=[["흰 돛","덧댄 천"],["늘어진 잎","성긴 가지"],["풍경","빈 처마"],["낮은 난간","돌기둥"],["한 마리","두 마리"]];
function paintWestLake(panel,side){
 const changes=side?["patch","","","rail","Duck"]:["","Willow","Bell","",""];
 changes.forEach((key,i)=>{
   if(!key)return;
   const [x,y]=suSpots[i];
   const piece=document.createElement(key==="patch"||key==="rail"?"i":"img");
   if(piece.tagName==="IMG")piece.src=art("su"+key);
   piece.className="su-detail "+key;
   Object.assign(piece.style,{left:x+"%",top:y+"%"});
   panel.prepend(piece);
 });
}
// Fade with media time so pausing a video cannot expose its poster.
function suCorridorFade(){
 const camera=$("#camera");
 let frame;
 const tick=()=>{
   const remaining=film.duration-film.currentTime;
   if(!film.hidden&&Number.isFinite(remaining))
     camera.style.opacity=Math.min(1,film.currentTime/.32,Math.max(0,remaining/.45));
   else camera.style.opacity="";
   frame=requestAnimationFrame(tick);
 };
 tick();
 return ()=>{cancelAnimationFrame(frame);camera.style.opacity="";};
}

// A single location plane survives dialogue and scroll changes. Only the
// transparent actor is replaced. Both layers decode before the click commits.
function prepareSuPose(key) {
 const index=Number(key.slice(6));
 const site=index<5?0:index<8?1:index<11?2:index<13?3:4;
 const actor=prepareSceneImage(art(key));
 const plate=prepareSceneImage(art("suSite"+site));
 const frame=site===0?(index<3?"suMeetHold":"suListenStart"):null;
 const table=frame && prepareSceneImage(art(frame));
 const wood=frame==="suListenStart" && prepareSceneImage(art("suMeetHold"));
 const cue={url:actor.url,site,actor:actor.image,plate:plate.image,table:table?.image,frame,ready:false};
 cue.loaded=Promise.all([actor.loaded,plate.loaded,table?.loaded,wood?.loaded]).then(()=>{
   cue.ready=true;
   cue.onReady?.();
 });
 return cue;
}
function showSuPose(backdrop,key,prepared) {
 const cue=prepared?.url===art(key)?prepared:prepareSuPose(key);
 const paint=()=>{
   if(activeBg!==key)return;
   let place=backdrop.querySelector(".su-place");
   if(!place || place.dataset.site!==String(cue.site)){
     const moved=!!place;
     place=document.createElement("div");
     place.className="su-place";
     place.dataset.site=cue.site;
     const ratio=cue.site===0?16/10:cue.plate.naturalWidth/cue.plate.naturalHeight;
     place.style.setProperty("--site-ratio",ratio);
     cue.plate.alt="";
     place.append(cue.plate);
     backdrop.style.backgroundImage="none";
     backdrop.replaceChildren(place);
     if(moved && !stillMode && !matchMedia("(prefers-reduced-motion: reduce)").matches)
       place.animate([{opacity:.15},{opacity:1}],{duration:460,easing:"ease-out"});
   }
   if(cue.table && place.querySelector(".su-table")?.dataset.frame!==cue.frame){
     cue.table.alt="";
     cue.table.className="su-table";
     cue.table.dataset.frame=cue.frame;
     place.querySelector(".su-table")?.remove();
     place.firstElementChild.after(cue.table);
   }
   cue.actor.alt="";
   cue.actor.className="su-actor";
   cue.actor.dataset.pose=key.slice(6);
   const previous=place.querySelector(".su-actor");
   if(previous)previous.replaceWith(cue.actor);
   else place.append(cue.actor);
 };
 if(cue.ready)paint();
 else cue.loaded.then(paint);
}
