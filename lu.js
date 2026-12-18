"use strict";
const isLu=()=>document.body.dataset.teacher==="육유";
const luGrounds=["luRiver","luRainSite","luPlumSite","luSoupSite","luPassSite"];
const luNames=["남쪽을 보는 사람들","빗속의 말발굽","이십 리의 향기","서리 뒤의 한 그릇","검문관의 길손"];
const luEvents=liEvents.slice(0,liEvents.findIndex(e=>e.type==="teachers")+1);
const luScenes=["luGate","luRain","luPlum","luSoup","luPass","luPart","luCane"];
const luFilms=new Set([...luScenes.map(k=>k+"Act"),...luScenes.slice(0,6).map(k=>k+"Reply")]);
for(const k of luFilms)films.add(k);
{
 const places=["산음의 울타리","비바람 치는 밤","성도 · 완화계","산음의 텃밭","검문관"];
 const speech=(s,id,n,i,suArt)=>({type:"line",id,n,i,bg:grounds[n],suArt,place:places[n],
    who:s.startsWith("+")?"제자":"육유",words:s.replace(/^\+/,"")});
 luTalk.forEach(([before,after],n)=>{
  const prefix="0"+(n+1),key=luScenes[n]+"Act";
  before.forEach((s,i)=>luEvents.push(speech(s,n===0&&i<3?"P03":prefix+"-A",n,i,key)));
  luEvents.push({type:"read",id:prefix+"-A",n,i:before.length,bg:grounds[n],place:places[n],suArt:luGrounds[n]});
  luEvents.push({type:"mission",id:prefix+"-M",n,bg:grounds[n],place:places[n],suArt:luGrounds[n]});
  after.forEach((s,i)=>luEvents.push(speech(s,prefix+"-C",n,i,luScenes[n]+"Reply")));
 });
 const door={bg:"garden",place:places[0],shot:"luPartAct",suArt:"luPartAct"};
 luFarewell.forEach(([who,words],i)=>luEvents.push({...door,suArt:i>=8?"luPartReply":"luPartAct",id:"09-A",type:"line",i,who,words,closeEyes:i===10}));
 luEvents.push({...door,suArt:"luPartReply",id:"09-D",type:"finalFilm",sequence:"recall"});
 luEvents.push(...liEvents.slice(liEvents.findIndex(e=>e.shot==="endLibrary"),liEvents.findIndex(e=>e.shot==="endHall")));
 luEvents.push({type:"finalFilm",id:"10-C",bg:"exam",i:2,shot:"luCaneAct"},{type:"end",id:"10-C",bg:"exam",i:3,shot:"luCaneActHold"});
 const info=structuredClone(trialInfo),guide=structuredClone(trialInstructions);
 info[0][1].steps[0]=info[0][1].steps[0].replace("이청조가","육유가");
 info[0][3]="강물도 저 멀리 있는 사람들도 잘 보았구먼.";info[0][4]="먼 산부터 강가까지 차근차근 짚어 보게.";
 info[1][0]="〈돌덩이〉의 피아노 선율을 따라 연주해 보세요!";
 info[1][3]="들었나? 빗소리 사이로 말발굽이 울리던 걸.";
 info[2][0]="二十里中香不斷，青羊宮到浣花溪。<br>청양궁에서 완화계에 이르기까지, 이십 리 길에 매화 향기가 끊이지 않았네.";
 info[2][1].steps[0]="매화를 빻고 물 세 방울을 넣으세요. 향을 흔들고 자리를 편 다음, 스승이 들려준 계절을 맞추세요.";
 info[3][0]="채소를 합쳐 따뜻한 국 한 그릇을 만들어 보세요!";
 info[3][1].steps[1]="같은 종류, 같은 단계의 재료 두 개를 합치세요. 4단계 채소국을 완성하면 조리법과 양념을 고릅니다.";
 info[3][3]="그래, 서리 맞은 채소는 이 맛이지.";info[3][4]="어떻게 삶았는지 마지막 두 줄을 다시 읽어 보게.";
 info[4][0]="비 내리는 검문관에 들어서는 육유의 옷차림을 완성하세요.";
 guide[0][0]="두 폭의 산수를 비교해요";
 guide[2][1]="왼쪽 작업대에서 향을 만들고, 찬 땅에 두툼한 자리를 펼친 뒤 계절을 맞추세요.";
 guide[2][2]="스승이 들려준 이른 봄, 청양궁에서 완화계까지의 길을 떠올려 보세요.";
 guide[3][1]=guide[3][1].split("\n")[0]+"\n채소를 합쳐 4단계 채소국을 만드세요.";
 const tab=new Map([[events,luEvents],[titles,luNames],[poems,luPoems],[poemInvitations,["강 너머를 바라본다","비바람에 귀를 기울인다","꽃길을 따라간다","국 맛을 본다","옷깃을 살펴본다"]],
 [missionVerbs,["그림을 비교한다","말발굽을 듣는다","향을 만든다","채소국을 끓인다","길옷을 고른다"].map((s,i)=>[s,missionVerbs[i][1]])],
 [trialInfo,info],[trialInstructions,guide],[rainChart,luNotes],[finalQuestions,luQuestions],[resultSceneKeys,luGrounds],
 [cupNames,["어린 싹","채소 한 단","익힌 채소","채소국"]],[tasteFamilies,[["lu0","lu1","lu2","lu3"],...tasteFamilies.slice(1)]]]);
 for(const table of routeTables)table.lu=tab.get(table.target)??table.li;
}
// Object bounds on a 1152 × 648 proof. Rendering, hit areas and hints share the same registration.
const luDetails=[
 ["Flag",0,610,370,50,"돛대의 깃발","강을 건너는 배를 보게. 바람이 어디서 불어오는지 알겠나?","깃발을 단 배","돛만 단 배"],
 ["Pine",1,468,127,55,"바위 위 소나무","먼 산의 능선을 눈으로 따라가 보게. 바위틈에도 뿌리를 내린 것이 있지.","민둥 봉우리","소나무가 선 봉우리"],
 ["Heron",0,756,467,44,"물가의 백로","갈대밭이 끝나는 얕은 물가를 살펴보게.","백로가 선 물가","잔물결만 이는 물가"],
 ["Geese",0,851,115,82,"기러기 떼","해를 지나 날아가는 새들을 양쪽 그림에서 세어 보게.","기러기 다섯 마리","기러기 두 마리"],
 ["Elder",1,233,509,36,"남쪽을 바라보는 노인","정자에서 강으로 내려가는 돌계단에 눈길을 줘 보게.","빈 돌계단","강 너머를 보는 노인"]
];
const luRatios={Pine:338/347,Geese:181/345,Heron:293/256,Flag:163/325,Elder:339/172,Lamp:332/153};
const luSpots=luDetails.map(([name,,x,y,w,...text])=>[(x+w/2)/11.52,(y+w*luRatios[name]/2)/6.48,...text]);
function paintLuGarden(panel,side){
 const place=(name,x,y,w)=>{
  const img=document.createElement("img");
  img.src="art/luRiver"+name+".png";img.alt="";img.draggable=false;
  img.className="lu-river-detail";
  Object.assign(img.style,{left:x/11.52+"%",top:y/6.48+"%",width:w/11.52+"%"});
  panel.prepend(img);
 };
 place("Lamp",141,486,16);
 luDetails.forEach(([name,which,x,y,w],i)=>{
  if(side===which)place(name,x,y,w);
  panel.querySelector('[data-i="'+i+'"]').style.width=(Math.max(w,w*luRatios[name])+24)/11.52+"%";
 });
}
// LU-REF-B-v2. Trace the registered 450x800 proof on a uniform 2.04 scale.
{
 const body=structuredClone(wardrobeBodies.su),fits=body.fits;
 body.reference="lu-reference";body.regions={};
 const layer=(id,points,x=53,y=-48)=>{
   body.regions[id]={clip:"polygon("+points.split(" ").map(v=>{const [a,b]=v.split(",");return a/4.5+"% "+b/8+"%"}).join(",")+")"};
   return [id,x,y,918,1632];
 };
 body.head=layer("lu-head","92,0 315,0 305,130 252,138 245,154 223,173 204,153 196,134 178,143 137,167 120,82");
 delete body.face;
 const arm="74,174 192,143 209,126 241,126 252,142 305,161 379,218 387,464 300,454 301,350 295,339 276,354 275,468 227,473 219,350 147,342 149,460 64,462";
 const coat=layer("lu-coat",arm),carry=layer("lu-grip",arm.replace("149,460 64,462","147,342 90,325 64,333"));
 const hem=layer("lu-hem","153,309 295,309 302,374 319,455 359,636 288,657 219,634 165,660 90,623 132,455 143,408");
 const boots=layer("lu-boots","90,607 167,630 225,604 294,630 348,602 368,782 52,782");
 body.baseFeet=[boots];
 body.narrowFeet=[layer("lu-boot-tips","98,713 354,713 354,780 78,780")];
 fits.gaiters.layers[0].splice(1,4,279,618,466,809);
 body.extras={top:"lu-coat",bottom:"lu-hem"};
 body.defaults={...body.extras,hair:null,feet:null,hand:null};
 fits["lu-coat"]={layers:[coat],poses:{carry:[carry]},wrist:[251,700]};
 fits["lu-hem"]={layers:[hem]};
 for(const [part,id] of Object.entries(body.extras))wardrobeItems.set(id,{id,part,name:part==="top"?"물결무늬 남색 도포":"물결무늬 도포 자락",product:id+"-item"});
 const belt=layer("lu-sash","149,313 202,323 274,320 294,314 295,335 232,345 167,342 149,334");
 for(const part of wardrobeParts)for(const [id] of part.items){
   const fit=fits[id];
   if(part.key==="top"){
     const [key,x,y,w,h]=fit.layers.find(a=>a[0].startsWith("su-wear-"));
     const jacket=[key,x,233,w,h*.91],cx=fit.wrist[0]+33,cy=233+(fit.wrist[1]-25-y)*.91;
     const left=layer("lu-left","88,346 100,334 128,334 146,455 87,457",cx-113*2.04,cy-344*2.04);
     const right=layer("lu-right","319,334 349,335 371,451 304,458",1024-cx-337*2.04,cy-344*2.04);
     const fixed=[jacket,right,belt];
     fit.layers=[...fixed,left];fit.poses={carry:fixed};fit.wrist=[cx-34,cy+20];
   }
   if(part.key==="bottom"){
     const unique=new Set([fit.layers,...Object.values(fit.tucked||{})]);
     for(const list of unique)for(const l of list){l[2]-=82;l[4]+=82}
   }
 }
 fits.fujin={layers:[["fujin-piece-front",409,0,206,113]]};
 fits.hood.layers=[["hood-piece",388,-3,248,303]];
 fits["winged-hat"].layers=[["winged-hat-piece",254,0,516,125]];
 fits["straw-hat"].layers=[["straw-hat-piece-front",289,-11,446,168]];
 fits["straw-shoes"].layers=[["straw-shoes-left-leg",351,1191,112,328],["straw-shoes-right-leg",561,1191,112,328]];
 wardrobeBodies.lu=body;
}
