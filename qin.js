"use strict";
const isQin=()=>document.body.dataset.teacher==="진관";
const qinGrounds=[0,1,2,3,4].map(i=>"qSite"+i);
const qinNames=["봄비가 지나간 뜰","담 너머 다듬이 소리","향기가 머문 자리","처주의 한 잔","모래바람 속 옷장"];
const qinEvents=liEvents.slice(0,liEvents.findIndex(e=>e.type==="teachers")+1);
{
 const places=["비 갠 처마","첫추위가 온 회랑","청명절의 버드나무 길","처주의 주막","회하 건너편"];
 const lines=qinData.chap;
 const pose=["qPose1","qPose2","qPose3","qPose4","qPose5"];
 function talk(id,n,rows,site,actor,offset=0){
   rows.forEach(([who,words],k)=>qinEvents.push({id,n,i:offset+k,who:who==="나"?"제자":who,words,
    type:who==="시첩"?"read":"line",place:places[site],suArt:qinGrounds[site],qPose:actor,bg:grounds[site]}));
 }
 talk("P03",-1,lines[0],0,"poet1");
 qinGrounds.forEach((suArt,n)=>{
   const pre="0"+(n+1),rows=lines[n+1],stop=[4,6,5,4,4][n];
   const lead=n>0&&n<4?2:0;
   if(lead)talk(pre+"-A",n,rows.slice(0,lead),n-1,n===1?"qPose0":pose[n-1]);
   talk(pre+"-A",n,[...rows.slice(lead,stop),["시첩","작품 펼치기"]],n,pose[n],lead);
   qinEvents.push({id:pre+"-M",n,suArt,type:"mission",bg:grounds[n],place:places[n]});
   talk(pre+"-C",n,rows.slice(stop),n,n?pose[n]:"qPose0");
 });
 talk("05-C",4,lines[6].slice(0,7),0,"qPose6",2);
 const goodbye={bg:"garden",place:places[0],shot:"qSite0",suArt:"qSite0",qPose:"qPose6"};
 [["제자","저도 돌아가면 편지를 한 통 써야겠어요."],["진관","그럼 첫 줄은 정했어?"],
 ["시스템","현실로 돌아가기"],["시스템","귀환 실패"],["나","……어?"],["시스템","현실로 돌아가기"],
 ["시스템","귀환 실패"],...lines[6].slice(7)].forEach(([who,words],i)=>
 qinEvents.push({...goodbye,id:"09-A",type:"line",who,words,i,closeEyes:i===10}));
 qinEvents.push({...goodbye,id:"09-D",type:"finalFilm",sequence:"recall"});
 qinEvents.push(...liEvents.slice(liEvents.findIndex(e=>e.shot==="endLibrary"),liEvents.findIndex(e=>e.shot==="endHall")));
 films.add("qEnvelope");
 qinEvents.push({type:"finalFilm",id:"10-C",bg:"exam",i:2,shot:"qEnvelope"},
                {type:"end",id:"10-C",bg:"exam",i:3,shot:"qEnvelopeHold"});
 const info=structuredClone(trialInfo),guide=structuredClone(trialInstructions);
 info[0][1].steps[0]=info[0][1].steps[0].replace("이청조가","진관이");
 info[0][3]="비 그친 아침을 꼼꼼히도 봤구나.";info[0][4]="젖은 돌길에도 흔적이 남았어.";
 info[1][0]="〈가을 타나 봐〉의 피아노 선율에 맞춰 보세요!";
 info[1][4]="높은 음과 낮은 음이 오가는 걸 들어 봐.";
 info[2][0]="桃花香。李花香。<br>복숭아꽃은 향기롭고, 오얏꽃도 향기롭다.";
 info[2][1].steps[0]="두 꽃을 함께 빻고 물 세 방울을 넣어 흔드세요. 회전판으로 계절을 맞춰 [향 완성]을 누르세요.";
 info[3][4]="첫 줄의 술맛과 마지막 줄의 꽃을 떠올려 봐.";
 info[4][0]="모래바람을 맞으며 회하를 건넌 진관의 차림을 완성하세요.";
 guide[0][0]="비 갠 아침의 두 그림을 비교해요";
 guide[1][0]="피아노 선율을 따라가요";
 guide[1][1]=guide[1][1].split("\n")[0]+"\n낮은 음은 왼쪽, 높은 음은 오른쪽으로 떨어져요.";
 guide[2][1]="작업대에서 시에 나온 꽃 두 송이를 절구에 넣으세요. 향을 만든 뒤 회전판으로 계절을 맞추세요.";
 guide[2][2]="청명절, 늘어진 버드나무 아래에서 처음 마주쳤지.";
 const map=new Map([[events,qinEvents],[titles,qinNames],[poems,qinData.poems.map(([title,zh,ko],i)=>({title,zh,ko,sense:poems[i].sense}))],
 [poemInvitations,["비 갠 뜰을 본다","담 너머 소리를 듣는다","버드나무 길을 걷는다","맑은 술을 맛본다","회하를 건넌다"]],
 [missionVerbs,["두 그림을 비교한다","선율에 귀를 기울인다","두 꽃의 향을 섞는다","술잔을 준비한다","여행 옷을 찾는다"].map((s,i)=>[s,missionVerbs[i][1]])],
 [trialInfo,info],[trialInstructions,guide],[rainChart,qinData.notes],[finalQuestions,qinData.exam.map(r=>r.slice(2))],[resultSceneKeys,qinGrounds]]);
 for(const t of routeTables)t.qin=map.get(t.target)??t.li;
}
// Only reviewed clips are enabled. Each movement plays once across its dialogue.
const qinRates={
 qMeet:1.42,qRain:1.48,qLetter:1.34,qNight:1.4,qWillow2:1.38,
 qCup:1.52,qTravel:1.42,qBye:1.39,qEnvelope:1.22
};
const qinClips={
 qWillow2:"qPose3",
 qTravel:"qPose5",
 qRain:"qPose1",
 qLetter:"qPose0",
 qBye:"qPose6",
 qCup:"qPose4",
 qNight:"qPose2",
 qMeet:"poet1",
};
for(const [key,pose] of Object.entries(qinClips)){
 films.add(key);
 // On returning from a trial, stay on the decoded final pose.
 let interrupted=false,started=false;
 for(const event of qinEvents){
   if(event.qPose!==pose || (key==="qBye" && (event.id==="05-C" || (event.id==="09-A" && event.i===0)))){
     if(started)interrupted=true;
     continue;
   }
   event.suArt=interrupted?key+"Hold":key;
   started=true;
   delete event.qPose;
 }
}
// [clip, scene, first line, exclusive next cue, playback rate].
// Keep event offsets stable so existing saves resume on the same words.
const qinReactions=[
 ["qMemory", "09-A", 8, "10-A", null, 1.2],
 ["qWrite", "05-C", 7, "09-A", 1, 1.18],
 ["qAnswer", "05-C", 2, "05-C", 7, 1.24],
 ["qRead", "05-C", 0, "05-C", 2, 1.24],
 ["qDust", "05-A", 2, "05-M", null, 1.2],
 ["qTaste", "04-C", 0, "05-A", 0, 1.25],
 ["qPerfume", "03-C", 0, "04-A", 2, 1.24],
 ["qFold", "02-C", 0, "03-A", 2, 1.27],
 ["qHush", "02-A", 4, "02-M", null, 1.18],
 ["qSecret", "01-C", 3, "02-A", 2, 1.19],
 ["qPeony", "01-A", 2, "01-M", null, 1.2],
 ["qJoke", "P03", 2, "01-A", 0, 1.21],
];
for (const [key,id,i,endId,endIndex,rate] of qinReactions){
 const from=qinEvents.findIndex(e=>e.id===id&&e.i===i);
 const until=qinEvents.findIndex((e,k)=>k>from&&e.id===endId&&(endIndex==null||e.i===endIndex));
 if(from<0 || until<=from)throw Error("Invalid cue "+key);
 films.add(key);
 qinClips[key]=true;
 qinRates[key]=rate;
 for(const event of qinEvents.slice(from,until)){
   event.suArt=key;
   delete event.qPose;
 }
}
function paintQinActor(e){
 const backdrop=$("#backdrop");
 const actor=backdrop.querySelector(".qin-actor");
 if(actor&&actor.dataset.key!==e.qPose)actor.remove();
 if(e.qPose&&actor?.dataset.key!==e.qPose){
   const img=new Image();img.alt="";img.src=art(e.qPose);img.className="qin-actor";img.dataset.key=e.qPose;
   backdrop.append(img);
 }
}

// The former centre-piece prompt and three corridor lines occupied four slots.
function restoreQinPosition(save){
 if(save.route!=="qin"||save.qinRevision)return;
 const library=qinEvents.findIndex(e=>e.shot==="endLibrary");
 const drop=qinEvents.findIndex(e=>e.shot==="qEnvelope");
 if(save.pos===library)delete save.media;
 if(save.pos>library)save.pos--;
 if(save.pos>=drop){
   save.pos=save.pos>=drop+3?drop+1:drop;
   delete save.media;
 }
}
const qinSpots=[
 [17,13,"기와의 빛깔","비가 갠 뒤 지붕에 어떤 빛이 감도는지 봐.","푸른 기와","잿빛 기와"],
 [16,87,"작약의 빛깔","뜰 앞쪽에 활짝 핀 큼직한 꽃부터 볼까?","분홍 작약","흰 작약"],
 [73,33,"장미 한 송이","둥근 문을 타고 오르는 장미를 따라가 봐.","장미 덩굴","장미 한 송이"],
 [59,16,"처마 풍경","빗물이 떨어지는 처마 끝에 뭐가 걸렸는지 보자.","풍경","빈 처마"],
 [53,83,"젖은 돌길의 꽃","발밑에 비친 하늘만 보지 말고 돌 위도 살펴봐.","돌길","떨어진 꽃"]
];
function paintQinGarden(panel,side){
 const pieces=["tile","peony","rose","bell","petal"];
 const src=[null,null,"scent/desk/flower-2.png",art("suBell"),art("suBlossom")];
 qinSpots.forEach(([x,y],i)=>{
  if(side!==(i===3?0:1))return;
  const el=document.createElement(src[i]?"img":"i");
  el.className="su-detail q-"+pieces[i];
  if(src[i]){el.src=src[i];el.alt=""}
  Object.assign(el.style,{left:x+"%",top:y+"%"});
  panel.prepend(el);
 });
}
// QG-REF-A-v01. Use the same 1024 × 1536 origin for every body layer.
{
 const body=structuredClone(wardrobeBodies.su),fits=body.fits;
 body.reference="qin-reference";
 body.regions={};
 function cut(id,coords){
   body.regions[id]={clip:"polygon("+coords.split(" ").map(s=>{const [x,y]=s.split(",");return (x/10.24)+"% "+(y/15.36)+"%"}).join(",")+")"};
   return [id,0,0,1024,1536];
 }
 body.head=cut("q-head","276,0 740,0 681,290 575,267 554,245 550,270 512,317 464,268 461,249 434,272 385,310 333,346 274,413");
 delete body.face;
 body.extras={top:"q-coat",bottom:"q-hem"};
 body.defaults={...body.extras,hair:null,feet:null,hand:null};
 const top="197,200 414,198 459,237 507,250 565,232 629,210 850,240 860,1090 731,1080 691,1015 667,918 616,685 404,685 360,919 338,1003 304,1099 188,1046";
 const hem=cut("q-hem","407,656 616,656 641,945 736,1413 719,1417 717,1447 675,1461 647,1463 640,1472 580,1478 521,1476 417,1478 366,1468 365,1460 328,1451 323,1422 285,1410 382,938");
 const shoes=cut("q-shoes","359,1464 416,1477 449,1477 454,1536 310,1536 310,1498 359,1464 570,1477 620,1475 664,1462 701,1529 562,1536 570,1477");
 body.baseFeet[2]=shoes;
 const coat=cut("q-coat",top);
 const grip=cut("q-grip",top.replace("360,919","373,944 373,894 362,835 316,835 315,909 360,945"));
 fits["q-coat"]={layers:[coat],poses:{carry:[grip]},wrist:[317,840]};
 fits["q-hem"]={layers:[hem]};
 for(const [part,id] of Object.entries(body.extras))wardrobeItems.set(id,{id,part,name:part==="top"?"살구빛 꽃무늬 도포":"살구빛 도포 자락",product:"qin-reference"});
 fits.fujin={layers:[["fujin-piece-front",415,-13,194,149]]};
 fits.hood.layers=[["hood-piece",394,-21,236,307]];
 fits["winged-hat"].layers=[["winged-hat-piece",262,-15,500,164]];
 fits["straw-hat"].layers=[["straw-hat-piece-front",303,-27,418,181]];
 const belt=cut("q-belt","403,649 464,656 563,656 619,648 619,685 556,692 451,692 403,687");
 const left=cut("q-left","316,844 338,829 350,828 362,835 374,904 364,911 357,895 356,906 371,932 368,941 344,931 318,904");
 const right=cut("q-right","641,903 651,840 665,828 691,839 701,852 696,902 676,928 648,940 642,931 658,909 659,887 651,911");
 for(const part of wardrobeParts)for(const [id] of part.items){
  const f=fits[id];
  if(part.key==="top"){
    const [key,x,y,w,h]=f.layers.find(l=>l[0].startsWith("su-wear-"));
    const jacket=[key,512-w*.46,244,w*.92,h*.95];
    const lx=512+(f.wrist[0]+33-512)*.92,ly=244+(f.wrist[1]-25-y)*.95;
    const hand=(l,dx)=>[l[0],dx,ly-833,1024,1536];
    const fixed=[jacket,hand(right,1024-lx-674),belt];
    f.layers=[...fixed,hand(left,lx-339)];f.poses={carry:fixed};f.wrist=[lx-29,ly+16];
  }
  if(part.key==="bottom"){
    for(const layers of [f.layers,...Object.values(f.tucked||{})]){
     for(const l of layers){l[2]-=49;l[4]+=49}
    }
  }
 }
 wardrobeBodies.qin=body;
}

// Match the side walls and landscape to the preceding master, including holds.
function qinGrade(key){
 const match={
  qJoke:[.921,1.005],qPeony:[.937,.978],qSecret:[.922,1.018],
  qHush:[.908,.974],qFold:[.901,.976],qPerfume:[.963,1.034],
  qTaste:[.909,.996],qDust:[.943,1.024],qRead:[.939,1.057],
  qAnswer:[.924,1.004],qWrite:[.919,1.018],qMemory:[.931,1]
 }[key.replace(/Hold$/,"")];
 return match?'brightness('+match[0]+') saturate('+match[1]+')':'none';
}

// Chrome composites BT.709 video and canvas PNGs differently. Match the still
// and outgoing dissolve to the video, using the same room-specific correction.
function qinStillGrade(key){
 const base=qinGrade(key);
 const k=key.replace(/Hold$/,"");
 const [light,color]=
  ["qWillow2","qPerfume","qTravel","qDust","qRead"].includes(k)?[1.049,.90]:
  ["qNight","qHush","qFold"].includes(k)?[1.089,.93]:
  ["qCup","qTaste"].includes(k)?[1.076,.956]:[1.07,.936];
 return (base==="none"?"":base+" ")+"brightness("+light+") saturate("+color+")";
}
