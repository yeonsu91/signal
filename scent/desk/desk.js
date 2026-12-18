const $=s=>document.querySelector(s);
const qin=location.search==='?qin',pair=[];
const xin=location.search==='?xin',lu=xin||location.search==='?lu';
if(lu)document.querySelector("header span").textContent=xin?"등불 사이로":"이십 리의 향기";
const targetFlower=lu?5:qin?4:location.search==='?su'?0:6;
const names=['해당화','작약','장미','복숭아꽃','오얏꽃','매화','연꽃','국화'];
const strengths=['매우 짙은 향','짙은 향',(lu||targetFlower===0)?'조금 짙은 향':'은은한 향',(lu||targetFlower===0)?'은은한 향':'희미하게 남은 잔향','거의 느껴지지 않는 향'];
let flower=-1,grind=0,drops=0,shake=0;
function paint(){
 parent.postMessage({type:'scent-recipe',flower,grind,drops,shake,pair},location.protocol==='file:'?'*':location.origin);
 const extracted=grind>=3;
 let hint=lu?'매화 한 송이를 골라 절구로 끌어 놓으세요.':!targetFlower?'시 제목 속 꽃을 골라 절구에 끌어 놓으세요.':'물 위에 피는 꽃 한 송이를 골라 절구에 끌어 놓으세요.';
 let tool=null;
 if(qin&&pair.length<2){
  const next=pair[0]===3?4:3;
  hint=pair.length?'이제 '+names[next]+'도 같은 절구에 넣어 보세요.':'복숭아꽃과 오얏꽃을 하나씩 절구로 끌어 놓으세요.';
  if(pair.length||flower>=0)tool=$('.flower:nth-child('+(next+1)+')');
 }
 else if(flower>=0 && flower!==targetFlower){hint=lu?'매화 한 송이를 골라 절구로 끌어 놓으세요.':!targetFlower?'촛불 아래 핀 해당화를 절구에 담아 보세요.':'물 위에 피는 붉은 연꽃을 찾아 절구에 다시 담아 보세요.';tool=$('.flower:nth-child('+(targetFlower+1)+')')}
 else if(flower===targetFlower){
  if(!extracted){hint='절굿공이를 잡고 좌우로 세 번 왕복해 꽃을 빻으세요. ('+grind+'/3)';tool=$('#pestle')}
  else if(drops<3){hint=(lu||targetFlower===0)?'향이 은은해지도록 스포이트로 물 세 방울을 넣으세요. ('+drops+'/3)':'희미한 잔향이 되도록 스포이트로 물 세 방울을 넣으세요. ('+drops+'/3)';tool=$('#dropper')}
  else if(drops>3){hint='향이 너무 옅어요. 되돌리기를 눌러 물 한 방울을 덜어내세요.';tool=$('#undo')}
  else{hint='향병을 잡고 좌우로 세 번 왕복해 섞으세요. ('+shake+'/3)';tool=$('#bottle')}
 }
 $('#hint').textContent=hint;
 document.querySelector('.marked')?.classList.remove('marked');
 tool?.classList.add('marked');
 $('#density').textContent=extracted?(qin?'복숭아꽃과 오얏꽃':names[flower])+' · '+strengths[drops]+' · '+drops+'방울':'';
 $('#pestle').disabled=flower!==targetFlower||extracted;$('#dropper').disabled=!extracted||drops>=4;$('#bottle').disabled=!extracted||drops!==3||shake>=3;$('#undo').disabled=drops===0;
 $('#petals').hidden=flower<0||extracted;
 if(flower>=0){$('#petals').src='flower-'+(qin&&pair.length===1?pair[0]:flower)+'.png';$('#petals').style.transform='scale('+ (1-.15*Math.min(grind,3))+')';}
 Object.assign($('#liquid').style,{opacity:extracted?String(.76-.10*drops):'0',height:(18+drops*6)+'%'});
}
function petals(count,crushed=false){
 const mortar=$('#mortar');
 for(let i=0;i<count;i++){
  const bit=document.createElement('i');
  bit.className='petal';
  bit.style.backgroundImage='url(flower-'+flower+'.png)';
  bit.style.left=(33+(i*13)%37)+'%';
  bit.style.top=(12+(i*7)%13)+'%';
  mortar.append(bit);
  const spin=i*37;
  bit.animate([{transform:'translateY(-2cqw) rotate('+spin+'deg)',opacity:0},{opacity:1,offset:.22},{transform:'translateY(0) rotate('+(spin+65)+'deg)',opacity:1}],{duration:420,delay:i*28,fill:'both'}).onfinish=()=>{if(!crushed)bit.remove()};
 }
}
function touchSound(action){
 parent.postMessage({type:'scent-touch',action},location.protocol==='file:'?'*':location.origin);
}
function choose(i){touchSound('flower');$('#mortar').querySelectorAll('.petal').forEach(n=>n.remove());if(qin){
 if(pair.length===2)return;
 if((i===3||i===4)&&!pair.includes(i))pair.push(i);
 flower=pair.length===2?4:pair.length?3:i;
 if(pair.length===1)$('#petals').src='flower-'+pair[0]+'.png';
 }else flower=i;
 grind=drops=shake=0;paint();petals(6);}
names.forEach((name,i)=>{
 const b=document.createElement('button');b.className='flower';b.style.left=(3.5+i%4*10.3)+'%';b.style.top=(38+Math.floor(i/4)*23)+'%';b.setAttribute('aria-label',name);
 b.innerHTML='<img src="plate.png" alt=""><img class="bloom" src="flower-'+i+'.png" alt=""><span>'+name+'</span>';$('#flowers').append(b);
 let origin;
 b.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;origin=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId);b.classList.add('active')};
 b.onpointermove=e=>{if(origin)b.children[1].style.transform='translate('+(e.clientX-origin[0])+'px,'+(e.clientY-origin[1])+'px)'};
 function release(){origin=null;b.children[1].style.transform='';b.classList.remove('active')}
 b.onpointerup=e=>{if(!origin)return;const r=$('#mortar').getBoundingClientRect();release();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)choose(i)};
 b.onlostpointercapture=release;b.onclick=e=>{if(e.detail===0)choose(i)};
});
function reciprocate(el,isPestle){
 let handle;
 el.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;handle={start:e.clientX,far:false};el.setPointerCapture(e.pointerId)};
 function end(){handle=null;el.style.transform=''}
 el.onpointermove=e=>{
  if(!handle)return;const dx=e.clientX-handle.start,threshold=$('main').clientWidth*.025;
  if(isPestle){const target=$('#mortar').getBoundingClientRect(),self=el.offsetParent.getBoundingClientRect();el.style.transform='translate('+(target.left+target.width*.32-(self.left+el.offsetLeft)+Math.max(-threshold,Math.min(threshold,dx)))+'px,'+(target.top-(self.top+el.offsetTop)-target.height*.2)+'px) rotate(-20deg)';}
  else el.style.transform='translateX('+Math.max(-threshold,Math.min(threshold,dx))+'px) rotate('+Math.max(-12,Math.min(12,dx/threshold*9))+'deg)';
  if(!handle.far&&Math.abs(dx)>=threshold)handle.far=Math.sign(dx);
  if(handle.far&&dx*handle.far<threshold*.16){handle.far=false;touchSound(isPestle?'grind':'shake');if(isPestle){grind++;if(grind<3)petals(4,true);else $('#mortar').querySelectorAll('.petal').forEach(n=>n.remove())}else shake++;if((isPestle?grind:shake)>=3)end();paint();}
 };
 el.onpointerup=end;el.onlostpointercapture=end;
}
reciprocate($('#pestle'),true);reciprocate($('#bottle'),false);
$('#dropper').onclick=()=>{if(grind<3||drops>=4)return;drops++;shake=0;paint();touchSound('drop');$('#dropper').animate([{transform:'translateY(0)'},{transform:'translateY(-.6cqw)',offset:.45},{transform:'translateY(0)'}],320);$('#liquid').animate([{transform:'scaleY(.9)'},{transform:'scaleY(1.08)'},{transform:'scaleY(1)'}],370);const drop=$('#drop');drop.hidden=false;drop.getAnimations().forEach(a=>a.cancel());drop.animate([{transform:'translateY(-1.5cqw)',opacity:1},{transform:'translateY(1cqw)',opacity:0}],320).onfinish=()=>drop.hidden=true};
$('#undo').onclick=()=>{if(drops){drops--;shake=0;paint()}};
$('#back').onclick=()=>{if(parent!==window)parent.postMessage('scent-desk-close',location.protocol==='file:'?'*':location.origin);else location.href='../index.html'};
paint();
