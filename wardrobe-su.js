"use strict";
// SU-REF-A-v01, front elevation. All silhouettes use one origin in the PNG,
// (150,60), so the garment seams never move relative to the face.
{
  const fits=structuredClone(wardrobeBodies.li.fits);
  const regions={};
  const layer=(id,outline)=>{
    const points=outline.trim().split(/\s+/).map(p=>p.split(",").map(Number));
    const clip="polygon("+points.map(([x,y])=>((150+x)/24.96)+"% "+((60+y)/16.64)+"%").join(",")+")";
    regions[id]={clip};
    return [id,3,-60,2496,1664];
  };
  const crown="274,218 270,184 259,140 263,135 249,69 256,64 309,41 358,23 376,29 428,56 432,59 462,67 468,72 455,137 458,142 446,185 442,218";
  const jaw="447,232 446,253 435,282 427,288 423,307 415,322 405,332 394,342 387,368 361,408 336,383 321,338 306,323 296,303 292,287 282,282 270,253 269,233";
  const head=layer("su-crowned",crown+" "+jaw);
  const face=layer("su-face","273,217 277,206 304,190 333,183 360,180 390,182 416,189 439,205 442,218 "+jaw);
  const left="304,321 291,328 269,360 249,368 212,385 181,401 165,414 155,431 143,463 128,514 107,591 84,669 78,705 50,816 37,866 26,930 30,941 44,955 66,970 63,1046 69,1067 97,1110 105,1116 122,1111 148,1091 161,1074";
  const right="551,1004 560,1077 584,1101 606,1115 617,1113 638,1085 654,1052 652,971 679,950 691,932 679,862 649,745 641,715 635,672 596,530 569,448 552,417 534,403 490,382 449,360 427,333 416,322 391,308 318,306";
  const belt="189,905 190,852 202,789 213,770 301,783 396,783 376,835 381,844 418,863 408,1155 431,1162 456,1185 456,1118 499,1083 475,861 507,831 487,772 507,769 522,823 530,913";
  const openHand="176,1000 180,996";
  const coat=layer("su-bamboo",left+" "+openHand+" "+belt+" "+right);
  const grip=layer("su-bamboo-grip",left+" 169,1010 156,1009 144,991 104,951 113,916 160,913 179,932 "+belt+" "+right);
  const hem=layer("su-hem","214,706 504,706 533,904 547,991 570,1175 601,1408 589,1418 563,1428 563,1440 550,1449 524,1461 477,1467 407,1463 302,1476 274,1473 221,1460 175,1452 175,1435 139,1428 117,1412 140,1216 162,1057 184,917 192,834");
  const black=layer("su-cloth","201,1459 250,1470 305,1477 306,1487 264,1509 245,1522 224,1527 181,1523 160,1514 164,1496 171,1486 201,1459 410,1464 475,1468 520,1462 552,1487 557,1509 552,1518 517,1527 491,1526 466,1517 446,1503 412,1488 410,1464");
  const hats={
    "gold-pin":["gold-pin",393,111,224,44,-6],
    "jade-pin":["jade-pin-piece",397,110,222,39,-6],
    ribbon:["ribbon-piece-front",441,89,127,76],
    hood:["hood-piece",376,30,272,342],
    "winged-hat":["winged-hat-piece",228,20,568,192],
    "straw-hat":["straw-hat-piece-front",273,45,478,199],
  };
  for(const [id,hat] of Object.entries(hats)) fits[id]={layers:[hat]};
  fits.fujin={head,layers:[]};
  // Art registration in the same 1024 x 1536 pose as the master.
  // Hands and sash are cut from the reference, not from the clothing previews.
  const shift=([id,x,y,w,h],dx,dy)=>[id,x+dx,y+dy,w,h];
  const near=layer("su-hand-l","108,910 132,895 148,890 162,892 171,902 177,947 177,975 169,976 162,962 152,935 143,944 146,970 170,997 163,1008 126,987 104,948");
  const far=layer("su-hand-r","551,895 566,891 579,894 608,911 615,949 596,985 555,1009 548,998 572,968 574,944 566,935 553,973 542,974 545,931");
  const sash=layer("su-sash","213,705 252,712 328,717 416,717 506,705 507,769 490,774 508,834 474,862 499,1083 457,1118 456,1185 430,1163 408,1156 417,861 377,836 399,783 306,783 211,770");
  // Width, neckline, image height, wrist centres, cuff line.
  const cuts={
    "thin-robe":[636,298,620,264,760,872],
    "dust-robe":[658,299,636,268,756,875],
    "travel-robe":[656,298,640,265,759,868],
    "round-robe":[619,294,619,254,770,862],
    "hemp-coat":[630,292,632,263,761,866],
    "clean-silk":[650,296,624,260,764,878],
    "rain-cape":[648,280,652,263,761,875]
  };
  for(const [id,[w,y,h,l,r,line]] of Object.entries(cuts)){
    const jacket=["su-wear-"+id,512-w/2,y,w,h];
    const rightHand=shift(far,r-730,line-890);
    const leftHand=shift(near,l-292,line-890);
    const closed=id==="clean-silk"||id==="round-robe";
    const fixed=closed?[rightHand,jacket,sash]:[jacket,rightHand,sash];
    fits[id]={layers:closed?[leftHand,...fixed]:[...fixed,leftHand],poses:{carry:fixed},wrist:[l-33,line+25]};
  }
  const legFit={
    "fine-skirt":[-155,193,1334,1350],
    "wrap-skirt":[302,698,438,778],
    "formal-skirt":[293,693,451,775],
    "rolled-hemp":[329,695,397,733],
    "wide-pants":[285,696,454,782],
    gaiters:[307,700,410,753],
    "quilt-pants":[302,699,426,741]
  };
  for(const [id,box] of Object.entries(legFit)){
    const f=fits[id];
    f.layers=[[f.layers[0][0],...box]];
    for(const [boot,front] of Object.entries(f.tucked||{})){
      const edge={"tall-boots":1270,"ankle-boots":1355,"fur-boots":1358}[boot];
      f.tucked[boot]=[[front[0][0],box[0],box[1],box[2],edge-box[1]]];
    }
  }
  const footwear={
    socks:[108,104,1519],"silk-slippers":[110,106,1522],clogs:[115,106,1521],
    "ankle-boots":[118,111,1521],"tall-boots":[111,108,1521],"fur-boots":[149,113,1523]
  };
  for(const [id,[width,spread,ground]] of Object.entries(footwear)){
    const f=fits[id];
    const position=([key,,y],i)=>[key,512+(i?spread:-spread)-width/2,y,width,ground-y];
    f.layers=f.layers.map(position);
    if(f.overNarrow){
      // The leg is already wrapped. Register the two boot openings to
      // the gaiter ends, hiding the bare-shin layers behind the fabric.
      f.overNarrow=f.overNarrow.map(([key,,y],i)=>[key,512+(i?89:-89)-width/2,y,width,ground-y]);
    }
  }
  fits["straw-shoes"]={layers:[["su-straw",275,1372,474,159]]};
  // Line the hollow behind the fist with the inside of the same sleeve.
  const cuff=shift(layer("su-lining","77,1011 147,1011 150,1071 119,1097 88,1083 75,1053"),32,-91);
  const fold=shift(layer("su-fold","84,1015 144,1015 148,1069 142,1091 124,1095 101,1083"),31,-78);
  const lip=shift(layer("su-lip","87,1013 136,1013 130,1063 118,1089 90,1074"),32,-121);
  fits["su-bamboo"]={layers:[coat],poses:{carry:[fold,cuff,lip,grip]},wrist:[260,951]};
  fits["su-hem"]={layers:[hem]};
  const holds={
    wugou:[-196,-140,352,532],
    letter:[-18,-168,139,201],
    gourd:[-20,-67,115,231],
    "plum-sprig":[-48,-181,141,213],
    fan:[-117,-271,202,312],
    "reed-basket":[-9,-50,148,225]
  };
  for(const [id,coords] of Object.entries(holds))fits[id].grip=[fits[id].grip[0],...coords];
  fits.staff.grip=["w06-staff-held",-9,-165,100,372];
  fits.staff.continuation=["w06-staff-shaft",45,205,28,814];
  const extras={top:"su-bamboo",bottom:"su-hem"};
  for(const [part,id] of Object.entries(extras))
    wardrobeItems.set(id,{id,part,name:part==="top"?"대나무 무늬 도포":"녹색 도포 자락",product:id+"-item"});
  wardrobeBodies.su={
    size:[1024,1536],regions,extras,
    head:["su-head",387,83,250,312],face,
    defaults:{...extras,feet:null,hair:null,hand:null},
    baseFeet:[["socks-left-leg",358,1191,98,290],["socks-right-leg",568,1191,98,290],black],fits,
    zones:{hair:[[366,0,292,348]],top:[[243,350,536,390]],bottom:[[306,761,412,620]],
      feet:[[290,1380,444,156]],hand:[[211,843,147,183],[663,843,150,183]]},
  };
}
