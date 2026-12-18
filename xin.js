"use strict";
const isXin=()=>document.body.dataset.teacher==="신기질";
const xinGrounds=["xinRiverside","xinLampSite","xinLanternSite","xinFishSite","xinRailSite"];
const xinNames=["북고루에 올라","군영을 깨우는 소리","등불 사이로","노을 한 잔","난간을 두드리며"];
const xinEvents=liEvents.slice(0,liEvents.findIndex(e=>e.type==="teachers")+1);
const xinScenes=["xinTower","xinLamp","xinLantern","xinFish","xinRail","xinPart","xinDrop"];
const xinFilms=new Set([...xinScenes.map(k=>k+"Act"),...xinScenes.slice(0,6).map(k=>k+"Reply")]);
for(const k of xinFilms)films.add(k);
{
 const places=["경구 · 북고루","등불 아래 서재","원석의 거리","강가 포구","건강 · 상심정"];
 const speech=(s,id,n,i,suArt)=>({type:"line",id,n,i,bg:grounds[n],suArt,place:places[n],
    who:s.startsWith("+")?"제자":"신기질",words:s.replace(/^\+/,"")});
 xinTalk.forEach(([before,after],n)=>{
  const prefix="0"+(n+1),key=xinScenes[n]+"Act";
  before.forEach((s,i)=>xinEvents.push(speech(s,n===0&&i<2?"P03":prefix+"-A",n,i,key)));
  xinEvents.push({type:"read",id:prefix+"-A",n,i:before.length,bg:grounds[n],place:places[n],suArt:xinGrounds[n]});
  xinEvents.push({type:"mission",id:prefix+"-M",n,bg:grounds[n],place:places[n],suArt:xinGrounds[n]});
  after.forEach((s,i)=>xinEvents.push(speech(s,prefix+"-C",n,i,xinScenes[n]+"Reply")));
 });
 const door={bg:"garden",place:places[4],shot:"xinPartAct",suArt:"xinPartAct"};
 xinFarewell.forEach(([who,words],i)=>xinEvents.push({...door,suArt:i>=8?"xinPartReply":"xinPartAct",id:"09-A",type:"line",i,who,words,closeEyes:i===10}));
 xinEvents.push({...door,suArt:"xinPartReply",id:"09-D",type:"finalFilm",sequence:"recall"});
 xinEvents.push(...liEvents.slice(liEvents.findIndex(e=>e.shot==="endLibrary"),liEvents.findIndex(e=>e.shot==="endHall")));
 xinEvents.push({type:"finalFilm",id:"10-C",bg:"exam",i:2,shot:"xinDropAct"},{type:"end",id:"10-C",bg:"exam",i:3,shot:"xinDropActHold"});
 const info=structuredClone(trialInfo),guide=structuredClone(trialInstructions);
 info[0][1].steps[0]=info[0][1].steps[0].replace("이청조가","신기질이");
 info[0][3]="저 멀리 강 건너까지 잘 살폈군.";info[0][4]="먼 산부터 강가까지 차근차근 짚어 보게.";
 info[1][0]="〈질풍가도〉의 피아노 선율을 따라 연주해 보세요!";
 info[1][3]="들었나? 나팔 소리에 군영이 깨어나는 걸.";
 info[2][0]="笑語盈盈暗香去。<br>웃음소리 가득히 은은한 향기 남기고 가네.";
 info[2][1].steps[0]="매화를 빻고 물 세 방울을 넣으세요. 향을 흔들고 자리를 편 다음, 스승이 들려준 계절을 맞추세요.";
 info[2][3]="그래, 웃음소리가 지나간 자리에 이 향이 남았지.";
 info[3][0]="포구의 물고기를 합쳐 회 한 접시를 차려 보세요!";
 info[3][1].steps[1]="같은 종류, 같은 단계의 재료 두 개를 합치세요. 회 한 접시를 완성하면 물고기와 술을 어디서 구했는지 고릅니다.";
 info[3][3]="이 맛이야. 한 잔 더 하세.";info[3][4]="물고기와 술이 나오는 구절을 다시 읽어 보게.";
 info[4][0]="상심정에서 신기질이 손에 쥐고 바라본 물건을 찾아 주세요.";
 guide[0][0]="두 폭의 산수를 비교해요";
 guide[2][1]="왼쪽 작업대에서 향을 만들고, 등불 아래 비단 자리를 펼친 뒤 계절을 맞추세요.";
 guide[2][2]="정월 대보름은 음력으로 봄의 첫 달이에요.";
 guide[3][1]=guide[3][1].split("\n")[0]+"\n물고기를 합쳐 회 한 접시를 만드세요.";
 const tab=new Map([[events,xinEvents],[titles,xinNames],[poems,xinPoems],[poemInvitations,["장강을 바라본다","나팔에 귀를 기울인다","등불을 따라간다","포구에 들른다","난간에 다가간다"]],
 [missionVerbs,["그림을 비교한다","군가를 듣는다","향을 만든다","회를 차린다","손에 쥘 것을 찾는다"].map((s,i)=>[s,missionVerbs[i][1]])],
 [trialInfo,info],[trialInstructions,guide],[rainChart,xinNotes],[finalQuestions,xinQuestions],[resultSceneKeys,xinGrounds],
 [cupNames,["물고기","물고기 바구니","생선 살","회 한 접시"]],[tasteFamilies,[["xin0","xin1","xin2","xin3"],...tasteFamilies.slice(1)]]]);
 for(const table of routeTables)table.xin=tab.get(table.target)??table.li;
}
// Layout in the 690 x 388 background proof. All three markers use each object's painted bounds.
const xinDetails=[
 ["Boat",1,203,297,78,27,"어부의 배","강 가까이에서 노를 젓는 이가 있는지 살펴보게.","빈 물결","어부와 나룻배"],
 ["Swallows",0,151,32,44,40,"제비 떼","먼 산 너머로 날아갈 만한 것들이 보이나?","제비가 나는 하늘","구름만 남은 하늘"],
 ["Carp",1,560,268,24,24,"물고기 등","작은 정자 처마 밑을 보게. 해가 지면 무엇이 길을 밝힐까?","정자의 빈 처마","처마 아래 물고기 등"],
 ["Banner",0,112,152,38,36,"군기","절집과 탑이 있는 언덕에서 바람의 방향을 짐작해 보게.","나부끼는 군기","깃발 없는 언덕"],
 ["Magpie",1,493,42,37,28,"가지 위 까치","꽃이 핀 가지 사이로 쉬어 가는 손님이 있네.","꽃만 핀 가지","까치가 앉은 가지"]
];
const xinSpots=xinDetails.map(([,,x,y,w,h,...words])=>[(x+w/2)/6.9,(y+h/2)/3.88125,...words]);
function paintXinGarden(panel,side){
 xinDetails.forEach(([name,which,x,y,w,h],i)=>{
  panel.querySelector('[data-i="'+i+'"]').style.width=(Math.max(w,h)+15)/6.9+'%';
  if(side!==which)return;
  const img=document.createElement("img");
  img.src='art/xinView'+name+'.png';img.alt="";img.draggable=false;
  img.className="lu-river-detail";
  Object.assign(img.style,{left:x/6.9+"%",top:y/3.88125+"%",width:w/6.9+"%"});
  panel.prepend(img);
 });
}
// Keep the locked model's own head, hands, collar, robe and boots in the same coordinate space.
{
 const body=structuredClone(wardrobeBodies.lu),fits=body.fits;
 body.reference="xin-reference";body.regions={};
 const layer=(id,points,x=60,y=-64)=>{
   body.regions[id]={clip:"polygon("+points.split(" ").map(v=>{const [a,b]=v.split(",");return a/3.24+"% "+b/5.76+"%"}).join(",")+")"};
   return [id,x,y,904,904*16/9];
 };
 body.head=layer("xin-head","81,0 223,0 205,103 177,125 161,134 146,124 129,110 119,128 82,132");
 const outline="65,140 137,119 146,106 176,106 194,123 236,140 268,343 216,340 221,307 208,259 115,259 103,300 107,341 55,340";
 const coat=layer("xin-coat",outline),carry=layer("xin-grip",outline.replace("103,300 107,341 55,340","105,289 71,289 54,285"));
 const hem=layer("xin-hem","120,236 204,236 223,357 248,428 205,456 150,449 133,465 72,428 103,340");
 body.baseFeet=[layer("xin-boot","75,425 238,427 258,570 71,574")];
 body.narrowFeet=[layer("xin-toes","79,508 235,508 253,571 75,571")];
 body.extras={top:"xin-coat",bottom:"xin-hem"};
 body.defaults={...body.extras,hair:null,feet:null,hand:null};
 fits["xin-coat"]={layers:[coat],poses:{carry:[carry]},wrist:[294,739]};
 fits["xin-hem"]={layers:[hem]};
 for(const [part,id] of Object.entries(body.extras))wardrobeItems.set(id,{id,part,name:part==="top"?"기린을 수놓은 붉은 포":"붉은 포 자락",product:id+"-item"});
 const belt=layer("xin-belt","120,236 205,236 204,258 147,258 139,311 124,309 131,258 119,258");
 for(const part of wardrobeParts)for(const [id] of part.items){
   const fit=fits[id];
   if(part.key==="top"){
     const [key,x,y,w,h]=fit.layers[0],cx=fit.wrist[0]+34,cy=fit.wrist[1]-20;
     const left=layer("xin-left","77,289 100,289 105,336 77,336",cx-92*2.79,cy-294*2.79);
     const right=layer("xin-right","222,289 246,289 246,336 216,336",1024-cx-232*2.79,cy-294*2.79);
     const fixed=[[key,x,258,w,h*.97],right,belt];
     fit.layers=[...fixed,left];fit.poses={carry:fixed};
   }
 }
 fits.fujin={layers:[["fujin-piece-front",406,4,212,129]]};
 fits.hood.layers=[["hood-piece",388,0,248,312]];
 fits["winged-hat"].layers=[["winged-hat-piece",254,0,516,141]];
 fits["straw-hat"].layers=[["straw-hat-piece-front",289,-6,446,178]];
 wardrobeBodies.xin=body;
}
