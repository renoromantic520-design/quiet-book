import { layer, preview, sticker, icon, colors } from './svg-assets.js';
import * as audio from './audio.js';

const $=s=>document.querySelector(s);
const byId=id=>document.getElementById(id);
const drawURL=art=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art);
const cache=new Map();
function asset(key,draw) {
  if(!cache.has(key)) cache.set(key,drawURL(draw()));
  return cache.get(key);
}
function decorate(node=document) {
  node.querySelectorAll('[data-icon]').forEach(el=>{
    const id=el.dataset.icon;
    el.style.backgroundImage='url("'+asset('icon:'+id,()=>icon(id))+'")';
  });
}
function button(text,label,fn) {
  const el=document.createElement('button');
  el.type='button'; el.textContent=text; el.setAttribute('aria-label',label);
  el.addEventListener('click',fn);
  return el;
}
function img(url) {
  const el=new Image(); el.alt=''; el.draggable=false;
  el.addEventListener('error',()=>notice('有一件素材没能打开，请检查图片文件'));
  el.src=url;
  return el;
}
const prefix='peach-book.v1.';
function read(key,fallback) {
  try { return JSON.parse(localStorage.getItem(prefix+key)) ?? fallback; }
  catch { return fallback; }
}
function save(key,value) {
  try { localStorage.setItem(prefix+key,JSON.stringify(value)); return true; }
  catch { return false; }
}
const choose=arr=>arr[Math.floor(Math.random()*arr.length)];
const limit=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const categories={hair:'发型',face:'表情',dress:'裙装',top:'上衣',bottom:'下装',shoes:'鞋袜',sticker:'配饰',scene:'背景'};
const tabs={top:{top:'上衣',coat:'外套'},shoes:{shoes:'鞋子',socks:'袜子'}};
const colorNames=['茶棕','樱花粉','星空紫','奶油金','雾霾蓝','乌黑'];
let wardrobe=[], inventory=new Map();
const unlocked=new Set(read('gifts',[]));
const available=kind=>wardrobe.filter(i=>i.kind===kind&&(!i.gift||unlocked.has(i.id)));
const gifts=()=>wardrobe.filter(i=>i.gift);
const remaining=()=>gifts().filter(i=>!unlocked.has(i.id));
let category='dress',kind='dress',page=0,longOnly=false;
const pageSize=6;
// Filtering only changes the drawer. Keep the full inventory for saved outfits and gifts.
const shelfItems=()=>available(kind).filter(item=>!longOnly||item.long);
const defaults=()=>({hair:'twins',tone:'tea',face:'smile',scene:'room',stickers:[]});
let outfit, selected=null, key=0;
const space=$('#space'), doll=$('#doll'), stickers=$('#stickers'), backStickers=$('#back-stickers');
const isBehind=s=>inventory.get(s.id).behind===true;
const catalog=$('#items'), pager=$('#pager'), sub=$('#sub'), menu=$('#categories');
let toastTimer;
function notice(message,ms=2300) {
  const el=$('#toast');
  clearTimeout(toastTimer); el.textContent=message; el.hidden=false;
  toastTimer=setTimeout(()=>el.hidden=true,ms);
}
function sparkle() {
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const box=$('#sparkles');
  for(let i=0;i<16;i++){
    const ring=i*Math.PI/8,el=document.createElement('i');
    el.textContent=choose(['✦','♥','✧','★']);
    el.style.cssText='left:'+(47+Math.cos(ring)*(24+Math.random()*10))+'%;top:'+
      (55+Math.sin(ring)*38)+'%;--dx:'+Math.round(Math.random()*65-32)+'px;font-size:'+
      Math.round(14+Math.random()*17)+'px;animation-delay:'+i*.018+'s;color:'+choose(['#ff6693','#ffb429','#ff8dba']);
    box.append(el); setTimeout(()=>el.remove(),1300);
  }
}

// PNG/WebP paths resolve against index.html, including on a repository subpath.
function full(item,part=item.kind) {
  if(item.src||item.backSrc) return part==='back'?item.backSrc:item.src;
  return asset(['layer',part,item.id,part==='front'||part==='back'?outfit.tone:''].join(':'),
    ()=>layer(part,item.id,outfit.tone));
}
function thumb(item) {
  if(item.thumb||item.src||item.backSrc) return item.thumb||item.src||item.backSrc;
  return asset('card:'+item.id+(item.kind==='hair'?outfit.tone:''),()=>preview(item,outfit.tone));
}
function decal(item) {
  return item.src||asset('decal:'+item.id,()=>sticker(item.id,...item.size));
}
// This ordered stack is also the source of truth for the camera.
function stack() {
  const get=slot=>inventory.get(outfit[slot]);
  const hair=get('hair'), garment=get('dress')||get('top');
  const parts=[];
  function push(name,url) { if(url) parts.push({name,url}); }
  if(hair) push('back',full(hair,'back'));
  push('body',asset('body',()=>layer('body','base')));
  push('face',full(get('face')));
  for(const name of ['socks','shoes','bottom','top','dress']){
    if(get(name)) push(name,full(get(name)));
  }
  const sleeve=garment?.sleeve||'short';
  if(sleeve!=='hidden') push('arms',asset('arms:'+sleeve,()=>layer('arms',sleeve)));
  if(get('coat')) push('coat',full(get('coat')));
  if(hair) push('front',full(hair,'front'));
  return parts;
}
function renderDoll() {
  const backdrop=$('#backdrop'), url=full(inventory.get(outfit.scene));
  if(backdrop.getAttribute('src')!==url) backdrop.src=url;
  const nodes=stack().map(({name,url})=>{
    const old=doll.querySelector('[data-layer="'+name+'"]');
    if(old?.getAttribute('src')===url) return old;
    const el=img(url); el.dataset.layer=name;
    return el;
  });
  doll.replaceChildren(...nodes);
}
function remember() { save('outfit',outfit); }
function mark() {
  catalog.querySelectorAll('button').forEach(el=>{
    const id=el.dataset.id;
    const worn=kind==='sticker'?outfit.stickers.some(s=>s.id===id):outfit[kind]===id;
    el.setAttribute('aria-pressed',String(worn));
  });
}
function pick(item,force=false) {
  const {kind:k,id}=item;
  select(null);
  if(k==='sticker') {
    const s=makeSticker(item);
    const dup=outfit.stickers.filter(v=>v.id===id).length;
    s.x+=dup*42; s.y+=dup*38;
    outfit.stickers.push(s); drawStickers(); select(s);
    if(!read('hint',false)) {
      notice('拖动贴纸，用两根手指放大或旋转'); save('hint',true);
    }
  } else {
    const off=!force&&outfit[k]===id&&!['scene','face'].includes(k);
    outfit[k]=off?null:id;
    if(k==='dress'&&!off) outfit.top=outfit.bottom=null;
    if((k==='top'||k==='bottom')&&!off) outfit.dress=null;
    renderDoll();
    if(off) { audio.play('off'); mark(); remember(); sparkle(); return; }
  }
  mark(); remember(); audio.play(); sparkle();
}
function changeCategory(next,group=next) {
  category=next; kind=group; page=0; longOnly=false; select(null);
  for(const el of menu.children) el.setAttribute('aria-pressed',String(el.dataset.kind===next));
  const current=menu.querySelector('[aria-pressed=true]');
  menu.scrollLeft=current.offsetLeft-menu.firstElementChild.offsetLeft-(menu.clientWidth-current.offsetWidth)/2;
  renderSub(); renderShelf();
}
function renderSub() {
  sub.replaceChildren();
  const longSkirt=(kind==='dress'||kind==='bottom')&&available(kind).find(item=>item.long);
  sub.classList.toggle('length',!!longSkirt);
  sub.hidden=kind!=='hair'&&!tabs[category]&&!longSkirt;
  if(kind==='hair'){
    Object.keys(colors).forEach((tone,i)=>{
      const swatch=button('',colorNames[i],()=>{
        outfit.tone=tone; outfit.hair ||= 'twins'; select(null);
        renderDoll(); renderSub(); renderShelf(); remember(); sparkle(); audio.play(); notice(colorNames[i],900);
      });
      swatch.className='swatch'; swatch.title=colorNames[i];
      swatch.setAttribute('aria-pressed',String(outfit.tone===tone));
      const dot=document.createElement('i');
      dot.style.background='linear-gradient(135deg,'+colors[tone].slice(1,4).reverse().join(',')+')';
      swatch.append(dot); sub.append(swatch);
    });
  } else if(longSkirt) {
    for(const only of [false,true]) {
      const label=only?'长裙':'全部';
      const el=button(label,label,()=>{
        longOnly=only; page=0; select(null); audio.play('tab');
        renderSub(); renderShelf();
      });
      if(only) el.prepend(img(thumb(longSkirt)));
      el.setAttribute('aria-pressed',String(longOnly===only));
      sub.append(el);
    }
  } else if(tabs[category]) {
    Object.entries(tabs[category]).forEach(([name,label])=>{
      const el=button(label,label,()=>{audio.play('tab');changeCategory(category,name);});
      el.setAttribute('aria-pressed',String(kind===name)); sub.append(el);
    });
  }
}
function renderShelf() {
  const all=shelfItems();
  const count=Math.ceil(all.length/pageSize);
  page=limit(page,0,count-1);
  const items=all.slice(page*pageSize,(page+1)*pageSize);
  catalog.replaceChildren(...items.map(item=>{
    const card=button('',item.name,()=>pick(item));
    card.dataset.id=item.id; card.className='item '+item.kind;
    const text=document.createElement('small'); text.textContent=item.name;
    card.append(img(thumb(item)),text);
    return card;
  }));
  mark();
  pager.classList.toggle('solo',count<2);
  const index=$('#index'); index.replaceChildren();
  index.setAttribute('aria-label','第 '+(page+1)+' 页，共 '+count+' 页');
  for(let j=0;j<count;j++) index.append(j===page?'♥':document.createElement('i'));
}
function flip(dir) {
  const count=Math.ceil(shelfItems().length/pageSize);
  if(count<2) return;
  page=(page+dir+count)%count;
  audio.play('tab'); renderShelf();
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
    catalog.animate?.([{opacity:.35,transform:'translateX('+(dir*16)+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:225});
}
function fillMenu() {
  Object.entries(categories).forEach(([name,label])=>{
    const el=button(label,label,()=>{audio.play('tab');changeCategory(name);});
    const glyph=document.createElement('span'); glyph.dataset.icon=name;
    el.prepend(glyph); el.dataset.kind=name; menu.append(el);
  });
  decorate(menu);
  $('#next').onclick=()=>flip(1); $('#prev').onclick=()=>flip(-1);
  let swipe;
  catalog.onpointerdown=e=>{swipe={x:e.clientX,y:e.clientY};};
  catalog.onpointercancel=()=>swipe=null;
  catalog.onpointerup=e=>{
    if(swipe&&Math.abs(e.clientX-swipe.x)>Math.max(32,Math.abs(e.clientY-swipe.y)*1.2)) {
      flip(e.clientX<swipe.x?1:-1);
      swipe=null;
    }
  };
}

// Coordinates are stored in the doll's 1000 by 1400 space, never in device pixels.
const pointers=new Map();
let gesture,waitingForPinch=false;
function geometry(){
  const {left,top,width,height}=space.getBoundingClientRect();
  // Crown tips extend above y=0. Use the same inset doll frame for every
  // sticker and for the print, while retaining the entire space for gestures.
  const frame=doll.getBoundingClientRect();
  const unit=Math.min(frame.width/1000,frame.height/1400);
  const dx=frame.left-left+(frame.width-1000*unit)/2;
  const dy=frame.top-top+(frame.height-1400*unit)/2;
  return {width,height,unit,dx,dy};
}
function makeSticker(item) {
  const [x,y]=item.anchor||[500,700];
  return {uid:++key,id:item.id,x,y,scale:1,angle:0};
}
function dimensions(s,geo) {
  const [w,h]=inventory.get(s.id).size||[1000,1400];
  const c=Math.abs(Math.cos(s.angle)),sn=Math.abs(Math.sin(s.angle));
  const rw=w*c+h*sn,rh=h*c+w*sn;
  const max=Math.min(3,geo.width/geo.unit/rw,geo.height/geo.unit/rh);
  s.scale=limit(s.scale,Math.min(.28,max),max);
  const halfW=Math.max(22,rw*geo.unit*s.scale/2),halfH=Math.max(22,rh*geo.unit*s.scale/2);
  const px=limit(s.x*geo.unit+geo.dx,halfW,geo.width-halfW);
  const py=limit(s.y*geo.unit+geo.dy,halfH,geo.height-halfH);
  return {px,py,width:w*geo.unit*s.scale,height:h*geo.unit*s.scale};
}
function position(s,commit=false) {
  const el=byId('sticker-'+s.uid); if(!el) return;
  const geo=geometry();
  if(!geo.unit) return;
  const {px,py,width,height}=dimensions(s,geo);
  if(commit) {
    s.x=(px-geo.dx)/geo.unit; s.y=(py-geo.dy)/geo.unit;
  }
  el.style.cssText='left:'+px+'px;top:'+py+'px;width:'+width+'px;height:'+height+'px;transform:translate(-50%,-50%) rotate('+s.angle+'rad)';
  el.firstChild.style.width=width+'px'; el.firstChild.style.height=height+'px';
}
function drawStickers() {
  space.classList.toggle('crowned',outfit.stickers.some(s=>s.id==='crown'||s.id==='royal'));
  backStickers.replaceChildren();
  stickers.replaceChildren();
  for(const s of outfit.stickers) {
    const item=inventory.get(s.id);
    const el=button('',item.name,e=>{ if(e.detail===0)select(s); });
    el.id='sticker-'+s.uid;
    el.dataset.uid=s.uid; el.append(img(decal(item)));
    (isBehind(s)?backStickers:stickers).append(el);
  }
  outfit.stickers.forEach(s=>position(s));
}
function select(s) {
  if(!s) { pointers.clear(); waitingForPinch=false; }
  selected=s;
  $('#actions').hidden=!!s; $('#tools').hidden=!s;
  for(const el of space.querySelectorAll('[data-uid]')) el.classList.toggle('selected',+el.dataset.uid===s?.uid);
}
function metric(){
  const [a,b]=Array.from(pointers.values());
  return !b?{x:a.x,y:a.y,d:1,a:0}:
    {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y)),a:Math.atan2(b.y-a.y,b.x-a.x)};
}
function startGesture() {
  if(!selected||!pointers.size) return;
  position(selected,true);
  gesture={...metric(),start:{...selected},unit:geometry().unit};
}
space.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2) return;
  if(!pointers.size){
    const el=e.target.closest('[data-uid]');
    if(el) select(outfit.stickers.find(v=>v.uid===+el.dataset.uid));
    if(!selected) return;
    // The first finger of a pinch may land just outside a small hair clip.
    waitingForPinch=!el;
  } else waitingForPinch=false;
  e.preventDefault(); space.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY}); startGesture();
};
space.onpointermove=e=>{
  if(!selected||!pointers.has(e.pointerId))return;
  e.preventDefault(); pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(waitingForPinch) return;
  const m=metric(), {start,unit,x,y,d,a}=gesture;
  selected.x=start.x+(m.x-x)/unit; selected.y=start.y+(m.y-y)/unit;
  selected.scale=start.scale*m.d/d;
  selected.angle=start.angle+m.a-a;
  position(selected,true);
};
function release(e){
  if(!pointers.delete(e.pointerId)) return;
  if(pointers.size) startGesture();
  else if(waitingForPinch) { waitingForPinch=false; select(null); }
  else remember();
}
space.onpointerup=space.onpointercancel=space.onlostpointercapture=release;
for(const event of ['gesturestart','gesturechange','gestureend'])
  $('#stage').addEventListener(event,e=>e.preventDefault(),{passive:false});
$('#tools').onclick=e=>{
  const action=e.target.closest('button')?.dataset.do;
  if(!selected||!action)return;
  const s=selected;
  if(action==='done') { select(null); return; }
  if(action==='shrink') s.scale/=1.16;
  if(action==='grow') s.scale*=1.16;
  if(action==='turn') s.angle+=Math.PI/12;
  if(action==='raise'||action==='delete') {
    outfit.stickers=outfit.stickers.filter(v=>v!==s);
    const el=byId('sticker-'+s.uid);
    if(action==='raise') {
      outfit.stickers.push(s); el.parentElement.append(el);
      notice(isBehind(s)?'已放到身后装饰的最上面':'已经放到最上面啦',1050);
    } else { select(null); drawStickers(); mark(); }
  } else position(s,true);
  audio.play(action==='delete'?'off':'tab'); remember();
};
function refresh(){
  select(null); renderDoll(); drawStickers(); renderSub(); renderShelf(); sparkle(); remember();
}
$('#random').onclick=()=>{
  const take=k=>choose(available(k)).id;
  outfit={...defaults(),hair:take('hair'),tone:choose(Object.keys(colors)),face:take('face'),shoes:take('shoes'),socks:take('socks'),scene:take('scene')};
  if(longOnly) {
    const pool=shelfItems(), skirt=choose(pool);
    outfit[kind]=skirt.id;
    if(kind==='bottom') outfit.top=take('top');
    page=Math.floor(pool.indexOf(skirt)/pageSize);
  } else if(Math.random()<.7) outfit.dress=take('dress');
  else { outfit.top=take('top'); outfit.bottom=take('bottom'); }
  outfit.stickers=[makeSticker(choose(available('sticker').filter(i=>i.anchor?.[1]<220))),makeSticker(inventory.get(choose(['kitty','corgi'])))];
  refresh(); audio.play('gift');
};
$('#reset').onclick=()=>{outfit=defaults(); refresh(); audio.play('off');};
function sound(muted){
  audio.mute(muted);
  $('#sound').setAttribute('aria-pressed',String(!muted));
  $('#sound').setAttribute('aria-label',muted?'打开声音':'关闭声音');
  $('#sound span').dataset.icon=muted?'quiet':'sound'; decorate($('#sound'));
}
$('#sound').onclick=()=>{sound(!audio.muted); save('mute',audio.muted); audio.play('tab');};

async function start() {
  decorate();
  const res=await fetch('./data/wardrobe.json');
  if(!res.ok) throw new Error('wardrobe '+res.status);
  wardrobe=await res.json();
  wardrobe.sort((a,b)=>Number(!!b.featured)-Number(!!a.featured));
  inventory=new Map(wardrobe.map(i=>[i.id,i]));
  const first={...defaults(),dress:'princess',shoes:'mary',socks:'frills',stickers:[makeSticker(inventory.get('kitty'))]};
  const stored=read('outfit',null);
  outfit=stored&&Array.isArray(stored.stickers)?stored:first;
  for(const slot of ['scene','hair','face','top','dress','bottom','coat','socks','shoes']){
    if(!available(slot).some(i=>i.id===outfit[slot])) outfit[slot]=['scene','face'].includes(slot)?defaults()[slot]:null;
  }
  if(!colors[outfit.tone]) outfit.tone='tea';
  outfit.stickers=outfit.stickers.filter(s=>available('sticker').some(i=>i.id===s.id));
  for(const s of outfit.stickers) {
    s.uid=++key;
    // Migrate only unedited v2 crowns, preserving hand-placed decorations.
    const oldY={crown:86,royal:94}[s.id];
    if(oldY && s.x===500 && s.y===oldY && s.scale===1 && s.angle===0)
      [s.x,s.y]=inventory.get(s.id).anchor;
  }
  sound(read('mute',false)); fillMenu(); changeCategory('dress');
  renderDoll(); drawStickers(); updateGift();
  const positionAll=()=>outfit.stickers.forEach(s=>position(s));
  if('ResizeObserver' in window) new ResizeObserver(positionAll).observe(space);
  window.addEventListener('resize',positionAll);
  if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js',{scope:'./'})
    .catch(()=>notice('请联网重新打开一次，以便离线玩耍'));
}
const sheet=$('.shade'),content=$('#content'),panel=$('#dialog');
let returnFocus;
function show(title,wide=false) {
  if(sheet.hidden) returnFocus=document.activeElement;
  $('#title').textContent=title;
  panel.classList.toggle('gallery',wide);
  content.replaceChildren(); sheet.hidden=false; $('.game').inert=true; $('#close').focus();
}
function close() {
  $('.game').inert=false; sheet.hidden=true; content.replaceChildren(); returnFocus?.focus?.({preventScroll:true});
}
$('#close').onclick=close;
sheet.onclick=e=>{ if(e.target===sheet) close(); };
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') { if(!sheet.hidden)close(); else select(null); }
});
function paragraph(text) {
  const p=document.createElement('p'); p.textContent=text; content.append(p);
}
function action(label,fn,color='',glyph=''){
  const el=button(label,label,fn);
  el.className='pill '+color;
  if(glyph) {
    const span=document.createElement('span'); span.dataset.icon=glyph; el.prepend(span); decorate(el);
  }
  return el;
}
function row(...controls){
  const el=document.createElement('div'); el.className='row'; el.append(...controls); content.append(el);
}
function updateGift() {
  $('#gift').classList.toggle('has-gifts',remaining().length>0);
}
function showGift(item) {
  show(item.name);
  const art=img(thumb(item)); art.className='prize'; content.append(art);
  paragraph('已经放进我的衣橱啦！');
  row(action('试一试',()=>{
    close(); changeCategory(item.kind);
    page=Math.floor(available(kind).indexOf(item)/pageSize);
    renderShelf(); pick(item,true);
  },'rose'),action('再看看',openGifts));
}
function openGifts(){
  show('惊喜盲袋');
  const rest=remaining();
  if(!rest.length){
    paragraph('集齐啦！点一下就能试穿。');
    const grid=document.createElement('div'); grid.id='photos'; content.append(grid);
    gifts().forEach(item=>{
      const b=button('',item.name,()=>{close();pick(item,true);});
      const image=img(thumb(item)); image.style.height='115px'; image.style.boxShadow='none';
      b.append(image,item.name); grid.append(b);
    });
    return;
  }
  const pouch=button('','撕开盲袋',()=>{
    pouch.disabled=true; pouch.classList.add('opening'); audio.play('tear');
    const item=choose(rest);
    unlocked.add(item.id);
    if(!save('gifts',[...unlocked]))notice('存储空间不足，本次解锁只能临时保留');
    updateGift(); renderShelf();
    setTimeout(()=>{
      if(!pouch.isConnected) return;
      audio.play('gift'); showGift(item);
    },560);
  });
  pouch.id='pouch';
  const glyph=document.createElement('span'); glyph.dataset.icon='gift';
  pouch.append(glyph); decorate(pouch); content.append(pouch);
  paragraph('点一点，撕开包装吧！  '+(gifts().length-rest.length)+' / '+gifts().length);
}
$('#gift').onclick=openGifts;



// Capture a snapshot before awaiting any image loads. No DOM-to-canvas library,
// foreignObject or cross-origin request is involved.
function readyImage(src) {
  const url=new URL(src,document.baseURI);
  if(url.protocol!=='data:'&&url.origin!==location.origin)
    throw new Error('Only local wardrobe artwork can be photographed.');
  return new Promise((resolve,reject)=>{
    const el=new Image();
    el.onload=()=>el.naturalWidth?resolve(el):reject(new Error('Empty image'));
    el.onerror=()=>reject(new Error('Unable to decode wardrobe image'));
    el.src=url.href;
  });
}
function dateStamp() {
  const now=new Date();
  return [now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('.');
}
function drawCover(ctx,image,width,height) {
  const ratio=Math.max(width/image.naturalWidth,height/image.naturalHeight);
  const w=image.naturalWidth*ratio,h=image.naturalHeight*ratio;
  ctx.drawImage(image,(width-w)/2,(height-h)/2,w,h);
}
async function printPhoto(){
  const geo=geometry(), room=$('#stage').getBoundingClientRect();
  const factor=1850/Math.max(room.width,room.height);
  const w=Math.round(room.width*factor),h=Math.round(room.height*factor);
  const sources=[$('#backdrop').src,...Array.from(doll.children,el=>el.src)];
  const decals=outfit.stickers.map(s=>({...dimensions(s,geo),angle:s.angle,behind:isBehind(s),src:decal(inventory.get(s.id))}));
  const [bg,...layers]=await Promise.all(sources.map(readyImage));
  const extras=await Promise.all(decals.map(d=>readyImage(d.src)));
  const [bow,star]=await Promise.all(['logo','star'].map(id=>readyImage(drawURL(icon(id)))));
  const canvas=document.createElement('canvas');
  const rim=Math.round(w*.043), foot=Math.round(w*.14);
  canvas.width=w+rim*2; canvas.height=h+rim+foot;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fffbef'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.save(); ctx.translate(rim,rim); ctx.scale(factor,factor);
  ctx.beginPath(); ctx.rect(0,0,room.width,room.height); ctx.clip();
  function drawStickersAt(behind) {
    decals.forEach((d,i)=>{
      if(d.behind!==behind) return;
      ctx.save(); ctx.translate(d.px,d.py); ctx.rotate(d.angle);
      ctx.drawImage(extras[i],-d.width/2,-d.height/2,d.width,d.height); ctx.restore();
    });
  }
  drawCover(ctx,bg,room.width,room.height);
  drawStickersAt(true);
  for(const part of layers) ctx.drawImage(part,geo.dx,geo.dy,1000*geo.unit,1400*geo.unit);
  drawStickersAt(false);
  ctx.restore();
  ctx.strokeStyle='#f6a3b1'; ctx.lineWidth=w*.003;
  ctx.setLineDash([w*.009,w*.006]); ctx.strokeRect(rim*.47,rim*.47,canvas.width-rim*.94,canvas.height-rim*.94);
  const y=rim+h+foot*.47;
  ctx.drawImage(bow,rim*.7,y-w*.061,w*.122,w*.122);
  ctx.drawImage(star,w+rim-w*.064,y-w*.038,w*.076,w*.076);
  ctx.fillStyle='#b2536b'; ctx.textBaseline='middle';
  ctx.font='bold '+Math.round(.044*w)+'px "PingFang SC", sans-serif';
  ctx.fillText('桃桃换装屋',rim+w*.115,y);
  ctx.textAlign='right'; ctx.fillStyle='#956157';
  ctx.font='bold '+Math.round(.039*w)+'px "Trebuchet MS", sans-serif';
  ctx.fillText(dateStamp(),w+rim-w*.079,y);
  const data=canvas.toDataURL('image/jpeg',.89);
  canvas.width=canvas.height=1;
  if(!data.startsWith('data:image/jpeg')||data.length<8000) throw new Error('Empty photograph');
  return data;
}
function photoKeys(){
  try {return Object.keys(localStorage).filter(k=>k.startsWith(prefix+'photo.')).sort().reverse();}
  catch {return [];}
}
function photoFile(data,name) {
  const raw=atob(data.split(',')[1]);
  const bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++) bytes[i]=raw.charCodeAt(i);
  return new File([bytes],name,{type:'image/jpeg'});
}
function download(data,name) {
  const link=document.createElement('a');
  link.href=data; link.download=name;
  document.body.append(link); link.click(); link.remove();
}
function viewPhoto(data,savedKey='') {
  show(savedKey?'我的拍立得':'咔嚓！拍好啦');
  const image=img(data); image.className='print'; image.alt='桃桃的穿搭照片'; content.append(image);
  const name='桃桃换装屋-'+(savedKey?savedKey.split('.').pop():Date.now())+'.jpg';
  const controls=[];
  if(!savedKey) controls.push(action('存入相册',()=>{
    const id='photo.'+Date.now();
    if(!save(id,data)) return notice('网页相册空间不足，可以先下载这张照片，再整理相册。',4000);
    audio.play('gift'); viewPhoto(data,prefix+id); notice('已经存入网页相册啦！');
  },'rose','album'));
  if(navigator.share&&navigator.canShare) {
    const files=[photoFile(data,name)];
    if(navigator.canShare({files})) controls.push(action('存到手机',async()=>{
      try {await navigator.share({files});}
      catch(error) {if(error.name!=='AbortError')notice('请点下载，再从文件中保存图像');}
    },'butter','share'));
  }
  controls.push(action('下载',()=>download(data,name),'','save'));
  if(savedKey) controls.push(action('删除',()=>{
    show('删除这张照片？');
    const pic=img(data); pic.className='print'; content.append(pic);
    row(action('保留',()=>viewPhoto(data,savedKey)),action('确认删除',()=>{
      try {localStorage.removeItem(savedKey); audio.play('off'); openAlbum();}
      catch {notice('无法访问网页相册');}
    },'rose'));
  },'','delete'));
  row(...controls);
  if(savedKey)row(action('返回相册',openAlbum,'lavender'));
  if(controls.some(b=>b.textContent==='存到手机')) paragraph('在分享菜单中选择“存储图像”，就能保存到系统相册。');
}
function openAlbum(){
  show('我的相册',true);
  const keys=photoKeys();
  if(!keys.length) {
    const art=img(drawURL(icon('album'))); art.className='prize'; art.style.height='135px';
    content.append(art); paragraph('还没有照片，去拍一张吧！');
    row(action('去拍照',()=>{close();takePhoto();},'rose','camera')); return;
  }
  const grid=document.createElement('div'); grid.id='photos'; content.append(grid);
  keys.forEach((id,i)=>{
    const data=read(id.slice(prefix.length),null);
    if(!data) return;
    const b=button('','查看第 '+(i+1)+' 张照片',()=>viewPhoto(data,id));
    b.append(img(data)); grid.append(b);
  });
}
let busy=false;
async function takePhoto(){
  if(busy)return;
  busy=true; audio.play('photo');
  try {
    show('正在冲印…');
    const marker=document.createElement('p'); marker.textContent='请稍等一下'; content.append(marker);
    const data=await printPhoto();
    if(marker.isConnected) viewPhoto(data);
  } catch(error) {
    close(); notice('照片没能生成，请检查服饰图片是否已加载完整。',4000); console.error(error);
  } finally {busy=false;}
}
$('#photo').onclick=takePhoto;
$('#album').onclick=openAlbum;

start().catch(error=>{ console.error(error); notice('衣橱没能打开，请从本地预览地址进入',12000); });
