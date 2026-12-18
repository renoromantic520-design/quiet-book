// All art is original, in doll coordinates. Each SVG is a self-contained image.
export const NS = 'http://www.w3.org/2000/svg';
export const wrap = (content, box = '0 0 1000 1400', fit = 'xMidYMid meet', [width,height] = box.split(' ').slice(2)) =>
  `<svg xmlns="${NS}" width="${width}" height="${height}" viewBox="${box}" preserveAspectRatio="${fit}">${content}</svg>`;

const ink = '#8c4b45', choc = '#693e38', milk = '#fffdf2', pink = '#f98eac', gold = '#ffce60';
const paint = color => color?.startsWith('@') ? 'url(#' + color.slice(1) + ')' : color || 'none';
const style = (f, s, w = 4) => `fill="${paint(f)}" stroke="${paint(s)}" stroke-width="${w}"`;
const p = (d, f, s, w, more = '') => `<path d="${d}" ${style(f,s,w)} ${more}/>`;
const l = (d, s, w, more) => p(d, null, s, w, more);
const e = (x,y,rx,ry,f,s,w) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${style(f,s,w)}/>`;
const c = (x,y,r,f,s,w) => e(x,y,r,r,f,s,w);
const rect = (x,y,width,height,r,f,s,w) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" ${style(f,s,w)}/>`;
const g = (art,transform='',opacity=1) => `<g transform="${transform}" opacity="${opacity}">${art}</g>`;
const at = (x,y,s,art,a=0,sy=s) => g(art,`translate(${x} ${y}) rotate(${a}) scale(${s} ${sy})`);
const both = (art,x=500) => art + at(2*x,0,-1,art,0,1);
const n = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
const stops = colors => colors.map((v,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${v[0]}" stop-opacity="${v[1]??1}"/>`).join('');
function gradient(id,colors,type='v') {
  const radial = type === 'r', tag = radial ? 'radialGradient' : 'linearGradient';
  const axis = radial ? 'cx=".46" cy=".38" r=".66"' : type==='v' ? 'x2="0" y2="1"' : type==='h' ? 'x2="1" y2="0"' : 'x2=".75" y2="1"';
  return `<${tag} id="${id}" ${axis}>${stops(colors.map(v=>Array.isArray(v)?v:[v]))}</${tag}>`;
}
const pattern = (id,w,h,art) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${art}</pattern>`;
const clip = (id,shape,art) => `<defs><clipPath id="${id}">${shape}</clipPath></defs><g clip-path="url(#${id})">${art}</g>`;
const heart = (x,y,s,f=milk,st=null,w=2) => at(x,y,s/20,p('M0 18C-4 14-26 1-19-12Q-11-23 0-10Q11-23 19-12C26 1 4 14 0 18Z',f,st,w));
const star = (x,y,r,f=gold,st=null,w=2,a=0) => at(x,y,r/20,p('M-3-17Q0-23 3-17L8-8 18-6Q23-5 19 0L12 7 13 17Q13 22 8 19L0 15 -9 19Q-14 21-13 15L-12 7 -19 0Q-23-5-17-6L-7-8Z',f,st,w),a);
const tw = (x,y,r,f=milk) => at(x,y,r/20,p('M0-24Q2-2 18 0Q2 2 0 24Q-2 2-18 0Q-2-2 0-24',f));
const glitter = (pts,f) => pts.map(([x,y,r])=>tw(x,y,r,f)+c(x+r*.8,y-r*.8,r*.18,f||milk)).join('');
const flower = (x,y,r,f=milk,m=gold,stroke=null) => at(x,y,r/20,n(5,i=>at(0,0,1,e(0,-11,8,10,f,stroke,1.3),i*72))+c(0,0,6,m,stroke,1.3));
const pearl = (x,y,r=6) => c(x,y,r,'@pearl','#b57357',1.4)+c(x-1.8,y-2,r*.34,'white');
const bow = (x,y,size=1,f='@rose',a=0,tail=true,edge=ink) => at(x,y,size,
  both((tail?p('M-4 3Q-14 35-38 53L-34 32 -54 28Q-27 22-19-2Z',f,edge,3)+l('M-14 8Q-22 23-36 29',milk,2):'')+
  p('M-7-7C-34-27-55-37-58-16Q-65 7-53 23C-42 31-22 13-6 8Z',f,edge,3.5)+p('M-10 1Q-47-16-49-2Q-54 15-10 1','#892c4a55')+
  l('M-52-13Q-51-29-33-17M-33 12L-43 17','#fff9e7',3)+l('M-13-3L-27-8M-13 5L-24 9',edge,2),0)+rect(-12,-12,24,26,8,f,edge,3)+l('M-6 0V-5H0',milk,3),a);
const baseDefs = gradient('pearl',['white','#fff5df','#e1c5d3'],'r')+gradient('rose',['#ffd2da','#ff8ba8','#e94d78','#ff9aaa'],'d')+
  gradient('butter',['#fff9bc','#ffc44c','#ffdf76','#fff5c7','#ed9a34'],'d')+gradient('ice',['#fff','#eae7ff','#c3aede'])+
  gradient('lace',['#fffdf5','#fff','#ffd9df'])+gradient('pink',['#fff0ef','#ffbacd','#ff8faf'])+
  pattern('dot',32,32,c(8,8,3,'#ffffffba')+c(24,24,3,'#ffffffba'))+
  pattern('check',42,42,rect(0,0,21,42,0,'#94416b32')+rect(0,0,42,21,0,'#94416b32')+l('M0 5H42M5 0V42','#fff2cfaa',2));
const skinDefs = gradient('skin',['#ffdbca','#fff4e8','#ffeadd','#ffc0ab'],'h')+
  gradient('face',['#fff7e9','#ffeddd','#ffdeca','#fdbea6'],'r')+
  gradient('blush',[['#ff7e87',.69],['#ff9b8a',.36],['#ff957b',0]],'r')+
  gradient('leg',['#efab95','#ffd7c1','#fff1dc','#ffddc8','#ffc1a8'],'h');
const skinLine = '#934f43';
// Cut the same contours at the elbow so the two independent images meet
// seamlessly. A diagonal mask leaves the cuff fabric on top for long sleeves.
const arms = () => both(p('M406 416Q379 420 358 511L327 599Q316 625 263 701Q256 712 239 718C225 722 218 730 228 733Q236 735 245 731C239 744 224 755 224 761Q225 768 235 764Q228 777 244 773Q248 780 257 772Q263 775 272 765Q287 747 296 728Q361 662 375 623L420 481','@skin',skinLine,5)+
    l('M235 764Q244 756 249 748M244 773Q255 763 260 754M257 772L270 758',skinLine,3)+l('M275 705Q337 619 336 610','#fff9ed',6)+e(347,609,20,28,'@blush'));
function forearms(sleeveType) {
  const cut = sleeveType==='long' ? 'M0 513L500 877L1000 513V840H0Z' :
    sleeveType==='wide' ? 'M0 475L500 896L1000 475V870H0Z' :
    'M0 561H1000V800H0Z';
  return '<defs>'+skinDefs+'</defs>'+clip('lower',p(cut,milk),arms());
}
const body = () => `<defs>${skinDefs}</defs>` +
  both(p('M408 689C391 794 416 893 417 984C416 1010 407 1041 411 1079C416 1125 435 1197 420 1235C416 1253 389 1264 382 1281C380 1306 447 1305 452 1282C454 1260 449 1248 455 1215C463 1174 479 1111 476 1065Q473 1020 478 990C495 895 500 810 500 740Z','@leg',skinLine,5)+
    e(446,989,30,36,'@blush')+l('M427 1017Q413 1053 430 1113','#fff2da',5))+
  p('M463 343L461 388Q451 401 411 410Q388 415 376 451L395 514L429 598Q413 644 406 708L500 753L594 708Q587 644 571 598L605 514L624 451Q612 415 589 410Q549 401 539 388L537 343Z','@skin',skinLine,5)+
  p('M464 355L538 354L537 388Q518 407 467 413L449 401Q464 398 464 355','#ef9f87')+
  clip('upper',rect(0,0,1000,564,0,milk),arms())+
  // A permanent opaque camisole and bloomers under every outfit.
  p('M405 415L430 404Q500 494 570 404L595 415L584 500L568 592Q594 640 602 733Q548 742 511 758L500 742L489 758Q452 742 398 733Q406 640 432 592L416 500Z','@lace','#b76b68',4)+
  l('M433 419Q500 501 567 419M430 594Q500 607 570 594M404 722L485 745M596 722L515 745','#ffabb6',6)+
  p('M418 506Q500 519 582 506L569 596Q500 606 431 596Z','@dot')+bow(500,475,.43)+heart(500,611,10,pink)+
  both(e(352,267,26,37,'@skin',skinLine,5)+l('M343 264Q350 244 359 271M350 277Q360 269 361 291','#e3917e',4))+
  p('M350 218C350 128 417 87 500 87C583 87 650 128 650 218L641 286C638 338 547 374 500 374C453 374 362 338 359 286Z','@face',choc,5.4);
function face(id,withSkin=true) {
  const shy=id==='shy', joy=id==='laugh', stars=id==='stars', surprised=id==='wow';
  const eye = (closed) => l('M402 229Q424 213 450 227','#965943',5)+
    (closed?l('M401 275Q429 246 455 273M405 268L392 263M410 263L401 254',choc,7):
    e(430,269,34,39,'white')+e(432,267,26,35,'@iris','#603438',4)+e(433,261,16,24,'#49293a')+
    p('M412 276Q430 300 451 275Q448 294 432 297Q418 294 412 276','#ffbd71')+
    l('M399 264C402 222 454 223 460 262Q440 227 406 250Q399 249 391 237', '#502834',7)+
    l('M402 252L388 247M407 242L400 231','#502834',4.6)+
    (stars?star(430,262,19,'#fff99c',null,0,-12):c(422,251,10,'white')+c(443,271,5.4,'white')+tw(420,283,6))+c(442,246,3.7,'#fff5dc'))+
    l('M418 307q11 4 21 0','#d67b68',2);
  return '<defs>'+(withSkin?skinDefs:'')+gradient('iris',['#532943','#763741','#ac583c','#ffad59'])+'</defs>'+
    both(e(402,303,shy?59:46,shy?37:25,'@blush')+l('M387 303l-3 7M399 303l-3 8M411 303l-3 7','#eb857d',2.4))+
    eye(joy)+at(1000,0,-1,eye(joy||id==='wink'),0,1)+l('M497 292q-1 3 5 2','#df9277',3)+
    (shy?l('M487 324q13 12 26 0',ink,4):surprised?e(500,327,12,15,'#ee8580',ink):
      joy||stars?p('M471 316Q500 323 529 316C523 361 477 361 471 316Z','#ae4650',ink)+p('M479 332Q500 321 521 332Q500 361 479 332','#ff9e9a'):
      p('M481 318Q500 326 519 318Q503 346 481 318Z','#ff9691',ink,3.6))+
    (shy?l('M442 305l-6 12M451 306l-6 10M555 305l-6 10M566 305l-6 10','#fc9891',3):'');
}
export const colors = {
  tea: ['#582f35','#874533','#bf7049','#eb9f67','#ffdfae'],
  sakura: ['#873859','#c8557d','#ed87a1','#ffbbcb','#fff1cc'],
  violet: ['#493262','#744196','#a168c4','#d398ef','#ffdfec'],
  honey: ['#98542f','#cc853b','#f5be63','#ffe396','#fffbd4'],
  mist: ['#384773','#4b689d','#739aca','#aaceef','#edfffb'],
  night: ['#2f2136','#382940','#574059','#816078','#dba5a9']
};
function hair(style,shade,front,withDefs=true) {
  const [edge,dark,mid,soft,light]=colors[shade];
  const cosmic=style==='galaxy', short=style==='bob';
  const defs='<defs>'+gradient('hair',[soft,mid,mid,dark,edge],'r')+gradient('bang',[mid,soft,mid,dark])+
    gradient('locks',cosmic?[edge,dark,mid,'#925fcd','#9dbdfa','#ffd0ed']:[mid,soft,mid,dark,mid,dark])+
    gradient('sheen',[[light,0],[light,.85],[light,.35],[light,.85],[light,0]],'h')+'</defs>';
  const strand=(d,f='@hair',w=5)=>p(d,f,edge,w);
  const shine=(d,w=4)=>l(d,light,w,'opacity=".65"');
  const curl=strand('M373 167C330 94 203 113 220 257C228 326 269 334 212 413C161 484 196 541 226 563C268 596 224 641 197 594C195 672 291 650 278 581C329 650 243 674 292 710Q291 675 334 651C399 601 284 543 348 479C388 442 364 382 337 347C280 277 349 251 373 167Z','@locks')+
    p('M336 175Q238 192 267 279C291 355 274 383 231 429C185 481 223 533 241 542C205 460 368 428 305 306Q271 224 336 175',mid)+
    l('M319 157Q217 168 249 283C297 401 182 406 211 498M338 208C209 302 399 364 265 475Q199 520 277 580M333 363C357 449 275 468 276 519Q276 534 288 558M307 560Q333 582 312 630',dark,4)+
    l('M337 154C224 95 158 256 263 351M249 365C220 448 130 495 224 566M278 480Q232 543 305 588Q344 616 308 652',edge,2.6)+
    p('M230 262Q242 142 331 161Q271 169 264 217L254 206L250 232L237 221Z','@sheen')+
    p('M222 451Q247 416 271 405L275 421L289 414Q238 465 235 494L232 472L220 487Z','@sheen')+
    shine('M240 200Q254 170 279 165M243 244L247 266M272 381Q264 402 251 416M220 536Q245 565 254 581M214 626Q240 648 257 618');
  const bun=strand('M380 163C314 207 243 157 259 100C236 45 330 10 386 56Q451 93 408 152Z')+
    l('M262 100Q308 28 388 65M276 152Q287 79 388 60M336 173Q290 105 370 75M368 169Q303 107 393 82',edge,3)+
    shine('M273 80Q300 50 340 53M282 115L298 93M332 118L337 103',8);
  if(!front){
    const mane=strand(short?'M500 69C265 75 362 307 289 358Q319 361 330 341L305 386Q360 427 412 390L401 417Q460 414 500 381Q540 414 599 417L588 390Q640 427 695 386L670 341Q681 361 711 358C638 307 735 75 500 69Z':
      'M500 67C314 67 300 203 340 305Q359 371 456 375L544 375Q641 371 660 305C700 203 686 67 500 67Z');
    const long=strand('M508 98C288 51 325 269 292 365C270 448 173 482 235 590Q251 621 221 661C177 728 278 797 232 822C342 819 256 703 316 687C277 817 435 753 331 886C418 882 420 792 419 773C445 821 488 860 514 818Z','@locks')+
       l('M352 191Q341 365 283 437C209 528 330 583 265 685Q236 734 271 768M347 339Q346 414 298 473C250 529 359 591 305 662M376 408Q295 501 343 584Q376 633 333 702M396 568Q366 674 399 733',edge,3.6)+
       shine('M318 330Q309 386 283 408M262 459Q230 510 251 554M252 668Q221 713 244 742M291 492Q284 509 292 527',6)+
       p('M228 503Q243 469 259 467L263 457L305 446L267 476L263 496L251 487L230 520Z','@sheen');
    const space=strand('M501 85Q327 67 311 261C291 528 92 570 223 859Q228 796 265 767Q221 930 360 937Q294 872 351 806Q355 975 506 1003Z','@locks')+
      l('M336 232C327 558 100 606 215 802M343 351C331 552 229 597 279 754M378 394C367 589 233 703 305 852','#f7dcff',4)+glitter([[296,442,15],[247,562,9],[209,702,22],[322,763,11],[310,620,32],[245,675,8]]);
    return defs+(style==='twins'?both(curl):style==='waves'?both(long):cosmic?both(space):style==='bun'?both(bun):
      style==='han'?both(at(109,0,.83,bun,-6)+strand('M321 205Q252 129 303 94Q343 72 373 155L353 182Q319 88 312 132Q306 173 359 199Z')+
        p('M332 187Q280 343 301 461L327 431L351 466Q318 386 364 191Z','@rose',ink)+l('M312 216Q278 438 325 533','#ffbc60',5)+flower(325,530,14)):'')+mane;
  }
  const frame=strand('M347 277C276 153 376 49 500 65C627 50 729 170 650 282L629 223Q581 171 493 183Q422 212 372 217Z');
  const side=strand(short?'M370 167C287 202 381 299 311 351Q334 366 353 342Q349 366 328 380Q421 368 375 263Q366 221 408 176Z':
    'M367 152C307 227 368 268 356 326Q348 367 372 399Q365 366 377 342Q395 314 380 268Q368 238 406 182Z','@bang',4.5)+
    l('M361 188Q336 221 364 286Q368 312 362 335',dark,3)+shine('M355 217L355 231M369 314L367 332',5);
  const fringe=style==='waves'||cosmic?
    strand('M440 120C478 225 614 245 658 220Q606 219 578 176Q618 207 663 193C641 139 549 56 458 85','@bang')+
    strand('M450 119Q439 215 348 227Q387 202 382 176L340 207Q339 133 456 87','@hair')+
    l('M460 111Q509 194 593 209M473 100Q520 165 579 178M432 110Q400 186 368 198',dark,3):
    style==='han'||short?strand('M346 217Q387 228 436 221L454 185L453 225Q494 230 548 221L557 190L565 218Q612 227 654 208C629 37 383 35 346 217','@bang')+
    l('M409 140Q396 188 400 215M521 138Q519 164 527 213M577 123L604 208',dark,3):
    strand('M344 220C365 224 398 208 414 184L397 219Q452 230 491 181Q483 208 465 218Q534 228 550 169Q575 227 621 217L593 185Q615 206 653 206C635 74 367 47 344 220','@bang')+
    l('M469 118Q461 182 422 210M511 119Q516 164 498 189M558 125Q567 176 597 197M426 129Q412 173 383 191',dark,3);
  return (withDefs?defs:'')+p('M358 238Q354 143 485 137Q639 123 640 262Q592 242 579 213Q538 241 451 238Q416 241 398 225L363 259Z','#d7737233')+frame+both(side)+fringe+
    l('M348 167Q380 85 475 80M501 82Q617 71 664 192M505 86Q529 45 573 63',dark,3.5)+
    p('M352 173Q411 115 500 120Q604 120 648 166L622 161L629 175L580 157L573 164L546 144L537 157L480 146L453 158L447 149L411 171L407 159L369 188Z','@sheen')+
    shine('M379 150L370 165M410 127L398 142M437 118L427 138M460 128L455 144M532 115L543 131M584 122L596 137M608 145L619 159',6)+
    l('M451 69Q475 52 504 71Q519 27 558 53M480 72Q439 36 415 69',edge,3)+
    (style==='twins'?both(bow(330,172,.89,'@rose',-32,true)+heart(330,172,11,'@butter',ink,3)):
     style==='han'?both(flower(349,158,33,'#fe7e9c',gold,edge)+flower(320,185,20,milk,gold,edge)+pearl(313,230,9)+pearl(312,253,8)+at(312,274,.7,heart(0,0,11,'@rose',ink))):
     style==='bun'?both(bow(353,132,.73,'@butter',-24)):cosmic?glitter([[411,135,11],[612,164,12],[551,99,6]]):'');
}
// Garments share neckline, cuff and waist anchors. Hem decorations follow the fabric's arc.
const palettes = {
  petal:['#fff4f3','#ffbed2','#f681a5','#c24c74','#893d56'],
  moon:['#dccfff','#9981ea','#664ec4','#3b318e','#452f72'],
  sea:['#d6fff7','#7edeea','#379ec6','#306999','#324565'],
  mint:['#e0fff1','#92e3bf','#58b898','#378b83','#34555a'],
  sky:['#edffff','#a6d9ff','#65a3dd','#4974ba','#354678'],
  silk:['#ffe9ca','#ff9e8c','#f35b60','#ba344e','#822748'],
  sun:['#ffffd2','#ffdf72','#ffac32','#ec7b28','#98512d'],
  cream:['#ffffff','#fff8e5','#fcdcc5','#ce8d75','#884c43'],
  bear:['#ffeabb','#f4b56e','#d88648','#b06139','#71372d'],
  lilac:['#ffebff','#ddbafa','#be84dd','#8958bb','#71427c'],
  navy:['#a9c6e7','#6486bf','#3f568c','#2a375e','#302c50'],
  berry:['#ffc4cd','#ff6786','#e43862','#af1e4c','#822f48']
};
function fabric(name) {
  const [a,b,d,h,k]=palettes[name];
  return '<defs>'+gradient('cloth',[a,b,d]) + gradient('puff',[a,b,d],'r')+
    gradient('fold',[h,d,b,d,b,a,b,d,b,d,h],'h') + gradient('band',[h,d,b,d,h],'h')+
    pattern('starry',88,74,star(19,18,9,'#fff6a3',null,1,-14)+c(42,51,3,milk)+tw(65,34,10)+c(78,68,1.8,milk))+
    pattern('floral',62,62,flower(15,15,10,milk,'#ffbe4e')+flower(43,46,7,milk,d)+p('M24 21q14 0 10-12q-10 3-10 12',h))+
    pattern('plaid',48,48,rect(0,0,24,48,0,k+'55')+rect(0,0,48,24,0,k+'55')+l('M0 8H48M8 0V48','#fff8eb9c',3)+l('M0 33H48M33 0V48','#ffcb66ad',1.8))+'</defs>';
}
const hem = (r,y,drop,num,fn) => n(num,i=>{
  const t=(i+.5)*2/num-1;
  return at(500+r*t,y+drop*(1-t*t),1,fn(i),Math.atan(-2*drop*t/r)*180/Math.PI);
});
const lace = (r,y,b,count=19,f=milk,s='#c0757f') => hem(r,y,b,count,()=>{
  const w=r/count;
  return p(`M${-w-1} -2q${w} ${w*2.9} ${w*2+2} 0`,f,s,2.5)+c(0,w*.52,w*.21,'#e493a9')+c(-w*.5,w*.14,1.75,'#e493a9')+c(w*.5,w*.14,1.75,'#e493a9');
});
function skirt(r,y,b,edge,print='',pleats=false,fill='@cloth',frill=true,top=594) {
  const left=500-r,right=500+r;
  const outline=pleats?`M416 ${top}L${left} ${y}`:`M416 ${top}Q${left+34} ${top+41} ${left} ${y}`;
  const shape=outline+`Q500 ${y+2*b} ${right} ${y}`+(pleats?`L584 ${top}`:`Q${right-34} ${top+41} 584 ${top}`)+'Z';
  const folds=n(10,i=>{
    const u=(i-4.5)/5, x=500+u*r, end=y+b*(1-u*u), start=500+u*90;
    return pleats?p(`M${start} ${top+8}L${x-18} ${end-6}l29 ${-u*9}Z`,'#47214350')+
      l(`M${start} ${top+8}L${x+11} ${end-9}`,edge,2.5):
      p(`M${start} ${top}Q${x-18*u} ${top+(end-top)*.48} ${x-21} ${end-12}q26 12 44 ${-u*14}Q${x} ${top+(end-top)*.36} ${start} ${top}Z`,i%2?'#89315829':'#ffffff64')+
      l(`M${x+5} ${end-27}Q${x-13*u} ${end-72} ${x*.68+start*.32} ${end-97}`,i%2?'#7b28474a':'#fff6de99',4);
  });
  return (frill?lace(r,y-1,b,Math.round(r/14),milk,edge):'')+p(shape,fill,edge,5)+folds+(print?p(shape,print):'')+
    l(`M${left+4} ${y-15}Q500 ${y+2*b-15} ${right-4} ${y-15}`,milk,6)+
    l(`M${left+9} ${y-25}Q500 ${y+2*b-25} ${right-9} ${y-25}`,milk,2.5,'stroke-dasharray="6 6"');
}
const belt = (f='@band',edge=ink) => p('M414 573Q500 588 586 573L592 614Q500 628 408 614Z',f,edge,4)+l('M422 582Q500 595 578 582',milk,3);
const puff = (f,edge) => both(p('M429 409C373 364 313 441 345 493L402 516Q451 475 429 409Z',f,edge,5)+
  l('M351 476Q348 424 398 413M369 469L366 450M403 488L417 465','#fffaf0bf',7)+
  l('M362 492L357 476M387 498L396 478M419 422Q407 426 400 432',edge,3)+
  at(372,501,1,n(6,i=>c(-34+i*13,9,8,milk,edge,2))+rect(-37,-10,75,21,7,'@lace',edge,3)+l('M-30 0H30',pink,4),22));
const bodice = (f,edge) => p('M409 408L456 392Q500 458 544 392L591 408L600 478Q579 520 579 581Q500 604 421 581Q421 520 400 478Z',f,edge,5)+
  both(l('M440 479Q435 518 448 568','#fffbef80',6));
const collar = (f='@lace',edge=ink) => both(p('M455 390L415 404Q422 467 500 449V427Q476 416 455 390Z',f,edge,3.5)+
   l('M424 412Q439 448 484 444',pink,2.5,'stroke-dasharray="3 5"'));
const sleeve = (f,edge) => both(p('M423 406Q371 382 353 494L318 591Q303 636 268 679Q262 702 305 724Q353 686 383 624L426 508Z',f,edge,5)+
  p('M399 494Q367 621 285 701L307 715Q378 667 401 573L424 510Z','#75355526')+
  l('M378 442L355 533M336 597Q327 630 296 672','#fff9dd85',7)+
  l('M327 599Q338 626 359 624M330 610L348 627',edge,3)+at(291,703,1,rect(-32,-15,64,31,8,'@lace',edge,4)+l('M-29 1H28',pink,4),36));
const bib = (edge) => both(p('M417 403L444 393Q443 489 500 491V572H443Z','@lace',edge,3))+
  n(4,i=>pearl(500,480+i*27,6));
const sunflower = (x,y,r) => at(x,y,r/28,n(12,i=>at(0,0,1,e(0,-17,6,12,i%2?'#ffd839':'#ffad20','#ba601e',1.1),i*30))+
   c(0,0,13,'#804033','#ffbd2a',2)+n(7,i=>at(0,0,1,c(0,-8,2.4,'#c67d36'),i*51)));
const crescent = (x,y,s) => at(x,y,s,p('M13-34A36 36 0 1 0 34 9Q-15 20 13-34Z','@butter','#b15c36',3)+star(22,-14,14,'#ffe05e','#a85332',1.8,14),-15);
function princess() {
  const edge='#a04764';
  return at(50,0,.9,skirt(273,921,58,edge,'@dot',false,'@lace')+
    skirt(285,878,54,edge,'@dot',false,'@fold')+lace(275,849,49,25,'#ffeadd',edge)+
    skirt(274,814,56,edge,'@dot')+
    p('M474 603Q415 704 384 856Q500 880 616 856Q585 704 526 603Z','@lace',edge,3)+
    n(4,i=>{const r=49+i*18,y=672+i*50;return lace(r,y,11,9,milk,edge)+l(`M${500-r} ${y}q${r} 21 ${2*r} 0`,pink,7)})+
    both(p('M489 605Q302 569 229 799C284 837 376 805 421 740Q466 679 489 605Z','@pink',edge,5)+
    p('M466 618Q368 620 275 793Q367 761 378 701L385 745Z','#fff9ef86')+
    l('M245 788Q383 836 477 615','#fffde8',12)+l('M252 778Q388 818 474 611',edge,2.5,'stroke-dasharray="4 7"')+
    n(8,i=>pearl(265+i*20,794+12*Math.sin(i/2)-i*i*1.45,6))+
    bow(315,803,.89,'@rose',-12)+heart(315,805,10,'@butter',edge)+flower(272,785,13)+flower(347,780,12)),0,1)+
    puff('@puff',edge)+both(bow(368,500,.45,'@rose',20))+
    bodice('@pink',edge)+p('M445 440Q450 540 459 584L541 584Q550 540 555 440Z','@lace',edge,3)+
    both(l('M456 471L536 509L464 544L531 579','#ee7199',6)+n(5,i=>pearl(445+i*3,476+i*23)))+
    collar(milk,edge)+bow(500,451,.83,'@rose')+heart(500,450,12,'@butter',edge)+
    belt('@rose',edge)+bow(500,598,1.22,'@rose')+heart(500,599,15,'@butter',edge)+heart(500,596,8,'#fe648b')+
    hem(242,900,58,13,i=>i%2?heart(0,0,10,milk):flower(0,0,10,milk,gold))+glitter([[369,695,16],[583,669,10],[707,787,11],[429,930,11],[280,849,9],[680,860,14]]);
}
function magic() {
  const k='#44327d';
  return both(p('M429 558Q360 783 223 994Q303 1024 380 990L500 1093V573Z','@fold',k,5)+
    p('M427 610Q346 839 246 985Q314 1005 380 969L500 1068V642Z','@starry')+l('M238 989Q328 1016 383 978L500 1079','#ffe499',7))+
    skirt(248,821,47,k,'@starry',true,'@fold')+
    skirt(241,776,46,k,'',false,'@ice')+
    skirt(229,737,46,k,'@starry',false,'@cloth',false)+
    hem(223,736,44,11,i=>star(0,0,i%2?9:16,'@butter',k,2))+
    puff('@ice',k)+bodice('@band',k)+
    both(p('M424 414L458 391L500 429V513Q414 480 382 417Z','@fold',k,4)+l('M403 427Q436 473 500 495',gold,7)+
      l('M418 488L500 573L412 581',milk,9)+star(371,513,17,'@butter',k,2))+
    belt('@butter',k)+bow(500,478,1.18,'@rose')+crescent(499,468,.82)+star(500,596,36,'@butter',k,2)+
    both(l('M479 606Q376 719 321 661',gold,4)+star(327,667,14,'@butter',k,2))+glitter([[291,936,14],[578,740,18],[647,956,22]]);
}
function hanfu() {
  const k='#922e46';
  return skirt(208,1117,39,k,'@dot',true,'@fold',false,551)+
    p('M427 573L573 573L623 1146Q500 1168 377 1146Z','@band','#fec774',6)+
    l('M300 1082Q500 1161 700 1082M307 1056Q500 1129 693 1056','#ffda7f',5)+
    both(l('M416 1076Q511 972 444 893Q403 831 482 777M467 973Q454 923 420 928M462 828Q475 880 493 864','#ffce85',4)+
      flower(430,930,24,'#ffafaa',gold,'#fcd39e')+flower(469,808,19,milk,gold)+
      flower(367,1021,26,'#ffe9ae','#fc6067')+flower(340,1054,10)+flower(448,1041,15,milk)+
      n(5,i=>flower(330+i*35,1091+3*i*2,8,'#ffce65',milk)))+
    both(p('M440 405C343 363 354 535 258 676L340 808Q424 774 451 574Z','@lace',k,5)+
      p('M278 648Q339 751 370 790L343 810L258 676Z','@band',k,4)+l('M283 644L373 777','#f2b056',5)+
      l('M399 525Q373 629 312 696M389 544L368 583','#e3a4a6',4)+flower(370,703,24,pink,gold,k)+flower(353,670,12,pink))+
    bodice('@lace',k)+p('M441 394L456 382L571 513L541 535Z','@cloth',k)+
    p('M550 385L571 401L434 567L410 542Z','@band',k)+l('M557 396L428 551',gold,4)+
    belt('@band',k)+l('M414 585H586M413 606H587','#ffe29b',4)+
    bow(500,598,.98,'@butter')+both(l('M499 612Q458 691 483 753',gold,4)+pearl(483,727,10)+p('M482 737L466 803L493 809Z','@butter',k,2));
}
function onesie(bunny=false) {
  const k=bunny?'#995079':'#814736';
  return both(p('M418 571Q360 693 390 899Q380 1088 400 1230L466 1234Q502 964 500 767L501 582Z','@cloth',k,5)+
    l('M404 834L414 1157M411 786L409 800','#fff3d689',10)+
    rect(391,1197,81,57,16,'@puff',k,5)+at(433,1099,1,heart(0,0,34,milk),-15))+
    sleeve('@cloth',k)+p('M397 418Q500 377 603 418L600 655Q500 743 400 655Z','@cloth')+
    both(l('M396 428Q423 519 400 634',k,5))+
    e(500,641,81,120,'@lace',k,3)+l('M500 546V711','#ce897c',3,'stroke-dasharray="7 8"')+n(3,i=>heart(500,584+i*42,9,pink,k))+
    both(at(418,406,1,e(0,0,34,bunny?56:34,'@cloth',k,5)+e(0,0,21,bunny?36:19,pink),-32))+
    e(500,479,106,82,'@puff',k,5)+both(c(453,477,10,choc)+c(450,474,3,milk)+e(438,505,17,9,pink))+
    e(500,513,40,29,milk)+e(500,498,13,8,choc)+l('M500 503Q500 530 480 517M500 503Q500 530 520 517',choc,4)+bow(500,555,.55,'@rose');
}
function school() {
  const k=palettes.navy[4];
  return skirt(199,818,30,k,'@plaid',true,'@fold',false)+sailor(k)+belt('@band',k)+both(pearl(432,595,7));
}
function sailor(k) {
  return puff('@lace',k)+bodice('@lace',k)+
    both(p('M457 391L401 403L418 469L500 532V461Z','@band',k,4)+l('M422 419L434 453L500 507',milk,6)+
      l('M432 416L441 447L500 493',milk,3)+star(417,422,10,'@butter',k,2))+
    p('M478 468L522 468L532 555L500 577L467 555Z','@rose',k,4)+bow(500,480,.84,'@rose',0,false,k)+star(500,482,11,'@butter');
}
function garden(straw=false) {
  const k=straw?'#96314a':'#a45335', motif=straw?(x,y,r)=>berry(x,y,r/28):sunflower;
  return skirt(242,960,57,k,straw?'@check':'@floral',false,'@cloth')+
    hem(222,907,49,9,i=>motif(0,0,i%2?16:28))+
    both(p('M452 402L418 397L403 499L438 546Z','@cloth',k,4)+bow(422,412,.61,'@cloth',-26))+
    p('M403 464Q500 479 597 464L584 590H416Z','@fold',k,5)+
    rect(402,454,196,30,10,'@lace',k,3)+n(3,i=>heart(500,498+31*i,10,milk,k))+
    belt('@lace',k)+bow(438,602,.96,'@fold',-14)+motif(436,601,27)+
    (straw?p('M418 616Q350 694 342 809Q500 944 658 809Q650 693 582 616Z','@lace',k,4)+
      lace(158,809,65,16,milk,k)+berry(500,740,1.84)+both(flower(417,787,16)):'');
}
function fairy(name) {
  const k=palettes[name][4], water=name==='sea',rainbow=name==='rainbow';
  return skirt(263,water?1055:881,42,k,'@starry',false,rainbow?'@rain':'@fold')+
    (water?skirt(246,949,44,k,'@dot',false,'@puff'):'')+
    n(7,i=>{const u=i-3;return at(500,603,.92,
      p('M-30-8Q-114 181 0 321Q106 171 30-8Z',rainbow?'@rain':'@cloth',k,4)+l('M2 15Q-44 143 0 304','#fff1dc90',10)+
      (water?pearl(0,291,10):flower(0,268,17,milk,gold,k))+tw(-27,224,12),u*15)})+
    bodice('@band',k)+both(p('M500 549Q386 521 348 391Q479 377 500 471Z',rainbow?'@rain':'@puff',k,5)+
      l('M496 524Q430 468 375 406M502 484L421 411',milk,5)+
      flower(384,418,27,'@lace',gold,k)+flower(410,447,16,'@lace',gold,k))+
    belt('@band',k)+hem(78,588,13,5,i=>flower(0,0,i%2?19:27,'@lace',gold,k))+heart(500,510,22,'@rose',k);
}
palettes.rainbow=palettes.lilac;
const clothes = {
  princess:['petal',princess],magic:['moon',magic],hanfu:['silk',hanfu],bear:['bear',()=>onesie()],
  school:['navy',school],sunny:['sun',()=>garden()], strawberry:['berry',()=>garden(true)],
  fairy:['mint',()=>fairy('mint')],ocean:['sea',()=>fairy('sea')],bunny:['lilac',()=>onesie(true)],
  ballet:['lilac',k=>skirt(225,790,31,k,'@dot')+skirt(228,742,38,k,'@floral',false,'@ice')+
    puff('@ice',k)+bodice('@puff',k)+both(l('M419 440L567 523L428 577',milk,12))+bow(500,459,.65,'@butter')+belt('@lace',k)+bow(500,606,.97,'@cloth')],
  denim:['sky',k=>skirt(187,904,58,k,'',true,'@fold',false)+sleeve('@lace',k)+bodice('@lace',k)+collar()+
    both(rect(421,406,31,190,10,'@band',k,4))+rect(412,478,176,111,8,'@cloth',k)+both(pearl(435,501,9)+flower(388,831,28))+heart(500,536,32,milk,k)+belt('@band',k)],
  rainbow:['rainbow',()=>'<defs>'+gradient('rain',['#ff8ca5','#ffbd87','#fff481','#94eabc','#7cc5ff','#ab8eff','#ffd3ef'])+'</defs>'+fairy('rainbow')],
  blouse:['cream',k=>puff('@lace',k)+bodice('@lace',k)+collar('@pink')+n(4,i=>pearl(500,482+i*27))+bow(500,454,.61)],
  cardigan:['petal',k=>sleeve('@puff',k)+bodice('@puff',k)+p('M436 397L500 533L564 397L541 391Q500 448 459 391Z',milk,k)+l('M500 517V585',k,4)+
    both(l('M421 536L458 547',milk,9)+flower(427,469,17))+n(3,i=>heart(500,526+24*i,10,'@butter',k))],
  hoodie:['lilac',k=>sleeve('@puff',k)+p('M393 409H607L597 604Q500 623 403 604Z','@cloth',k,5)+
    both(p('M500 467Q319 439 409 381Q462 380 500 443','@fold',k)+l('M472 445L468 521',milk,7)+pearl(468,522,7))+
    p('M454 537H546L567 581H433Z','@puff',k,4)+star(500,502,28,'@butter',k)],
  sailor:['sea',sailor],
  tee:['sun',k=>p('M450 391Q500 439 550 391Q616 394 665 484L596 519L580 486L590 602L410 602L420 486L404 519L335 484Q384 394 450 391Z','@puff',k,5)+
    l('M444 399Q500 451 556 399M353 483L396 507M647 483L604 507M421 585H579',milk,9)+flower(500,506,48,milk,'#ffb529',k)+both(c(492,504,3,k))+l('M496 511q5 6 10 0',k,2)],
  knit:['mint',k=>sleeve('@cloth',k)+bodice('@cloth',k)+rect(437,386,126,50,11,'@fold',k,4)+
    n(4,i=>at(443+38*i,453,1,p('M0 0L17 27L0 55L-17 27Z',milk)+p('M0 55L17 83L0 110L-17 83Z',i%2?'#59b7ac':'#dcf4f0')))],
  tutu:['petal',k=>skirt(238,839,55,k,'@dot')+skirt(242,780,54,k,'@dot',false,'@fold')+skirt(210,729,43,k,'@floral')+belt('@rose',k)+bow(500,601,.8)],
  plaid:['navy',k=>skirt(208,827,38,k,'@plaid',true,'@fold',false)+belt('@band',k)+both(pearl(436,593,9))],
  overalls:['sky',k=>pants(k,false)+both(p('M422 591L410 416L439 406L473 584Z','@band',k,5))+
    rect(410,514,180,159,15,'@cloth',k,4)+both(pearl(433,536,10))+p('M450 558H550V621L500 641L450 621Z','@band',k)+heart(500,593,21,milk)],
  shorts:['mint',k=>pants(k,true)+belt('@band',k)+bow(500,595,.62,'@butter')],
  meadow:['lilac',k=>skirt(223,980,55,k,'@floral',false,'@cloth')+belt('@fold',k)+hem(206,956,46,7,()=>flower(0,0,17,milk))],
  jeans:['navy',k=>pants(k,false)+belt('@band',k)+both(star(443,970,32,'@butter',k,2,14))],
};
function pants(k,short) {
  return both(p(short?'M416 597L500 595V746L487 840L374 813Q372 668 416 597Z':
    'M416 597L500 595V765Q493 991 482 1222L378 1213Q403 971 383 802Q380 665 416 597Z','@cloth',k,5)+
    l(short?'M406 673L393 790M380 793L484 816':'M410 690Q425 957 398 1188M383 1196L473 1204','#ffffff98',7)+
    p('M405 633H460Q451 694 391 691Z','@band',k,3)+pearl(425,650,6));
}
function coat(id,k) {
  if(['cape','snow','cloud'].includes(id)){
    const fur=id==='snow';
    return both(p('M452 390Q364 369 313 570Q417 591 500 458L499 425Z','@cloth',k,5)+
      p('M440 413Q381 413 346 544Q386 536 440 413','#fff9ed65')+
      n(8,i=>c(321+i*22,571-2.2*i*i,fur?21:11,fur?'@lace':'@puff',k,2.6))+
      (fur?flower(386,488,19):star(386,488,15,'@butter',k)))+collar('@lace',k)+bow(500,448,.8,fur?'@rose':'@butter');
  }
  const long=id==='trench',y=long?853:615;
  return sleeve('@puff',k)+both(p(`M452 395L414 401Q379 422 395 484L392 549L${long?288:371} ${y}L427 ${y+9}L477 474Z`,'@cloth',k,5)+
    p('M451 388L393 430L423 456L402 470L467 545L478 466Z','@puff',k)+
    n(long?5:2,i=>pearl(443-i*6,540+i*56,8))+l(`M${long?310:380} ${y-18}L420 ${y-11}`,milk,6)+
    (id==='denimcoat'?star(417,516,17,'@butter',k):flower(431,443,14)));
}
const coats={cape:'berry',snow:'cream',cloud:'lilac',denimcoat:'sky',trench:'bear',jacket:'mint'};
function socks(id,k) {
  const y={frills:1091,stripes:875,lace:935,dots:1032,starsock:985,anklet:1179}[id];
  const shape=`M403 ${y}Q445 ${y+12} 492 ${y}`+
    (y<1100?'Q482 1030 481 1096Q476 1152 461 1238':'L464 1238')+
    'L467 1287Q432 1326 374 1295L412 1235'+(y<1084?'Q417 1206 405 1084':'')+'Z';
  const striped=id==='stripes';
  const print=striped?clip('sock',both(p(shape,milk)),n(8,i=>rect(365,y+52*i,270,24,0,'@cloth'))):
    both(p(shape,id==='starsock'?'@starry':id==='dots'?'@check':'@dot'));
  return both(p(shape,'@lace',k,4))+print+both(
    (id==='frills'||id==='lace'?n(7,i=>e(397+i*16,y-4,13,18,milk,k,2)):'')+
    rect(398,y,98,33,8,'@cloth',k,4)+l(`M401 ${y+25}h92`,milk,5)+
    (id==='starsock'?star(439,y+75,23,'@butter',k):id==='dots'?flower(416,y+12,21):bow(404,y+19,.45,striped?'@butter':'@rose',-18)));
}
const sockColors={frills:'petal',stripes:'lilac',lace:'navy',dots:'mint',starsock:'sky',anklet:'sun'};
const shoeColors={mary:'berry',boots:'moon',embroider:'silk',canvas:'sky',slippers:'petal',flats:'sun'};
function shoes(id,k) {
  const boot=id==='boots', slipper=id==='slippers',chinese=id==='embroider',sport=id==='canvas';
  return both((boot?p('M387 1009Q428 1023 498 1009L472 1226L471 1280L378 1272Q422 1227 387 1009Z','@fold',k,5)+
    rect(384,1009,116,50,16,'@ice',k,4)+l('M411 1064L425 1208',milk,5)+n(4,i=>pearl(413,1077+i*34,8))+bow(399,1063,.72,'@rose',-21):'')+
    p('M357 1275Q344 1308 374 1318Q413 1332 446 1319L472 1319L473 1271Z',sport?milk:'@band',k,5)+
    p(boot||sport?'M401 1215Q442 1224 471 1210L475 1297Q418 1318 361 1303C326 1270 390 1254 401 1215Z':
      'M380 1254Q428 1266 465 1240Q476 1256 472 1296Q416 1317 363 1303Q338 1277 380 1254Z','@puff',k,5)+
    l('M365 1297Q406 1312 462 1292',milk,3)+
    (sport?n(3,i=>l(`M${413-i*7} ${1233+i*15}l37 4`,milk,7))+star(458,1254,12,milk)+p('M355 1289Q370 1255 399 1269L410 1305Q356 1309 355 1289',milk,k,3):
     slipper?both(at(390,1227,1,e(0,0,14,40,milk,k,4)+e(0,0,7,28,pink),-18),409)+e(407,1275,54,43,milk,k)+both(c(390,1272,6,choc)+e(378,1286,9,5,pink),407)+heart(408,1281,7,pink):
     chinese?l('M383 1274Q435 1296 451 1256','#ffe47d',4)+flower(402,1278,20,milk,gold,k)+flower(436,1270,11,'#ffc5c2',gold):
     (boot?'':p('M402 1228L465 1217L469 1236L393 1247Z','@band',k,3)+pearl(403,1235,9))+
     bow(414,1265,.55,boot?'@rose':'@puff',-8,false,k)+heart(414,1264,9,'@butter',k)+shineShoe()));
}
const shineShoe=()=>l('M367 1284Q372 1273 381 1275','#fff7da',6)+tw(451,1279,9);
// Stickers have a movable local origin. The same art is also used in the illustrated controls.
function berry(x=0,y=0,s=1) {
  return at(x,y,s,p('M0-19C-51-38-19 35 0 32C19 35 51-38 0-19Z','@rose','#9b364d',3)+
    p('M0-20Q-32-38-20-21L-32-10L-7-15L0-5L9-15L29-10Q27-25 7-21L10-33L0-36Z','#9cce74','#588643',2.5)+
    n(3,i=>n(3-i,j=>e(j*12-12+6*i,i*10-4,1.9,3.2,'#fff6b4')))+l('M-22-5L-19 2',milk,3));
}
// Local drawing bounds stay fixed when the wearable size changes in the catalog.
// Center the card on the jewel and band together, leaving space for the star.
const crownFrames = {
  crown: {width:200,height:156,cardCenter:-12},
  royal: {width:202,height:174,cardCenter:-18}
};
function crown(special=false) {
  const k=special?'#583477':'#ad592f',f=special?'@ice':'@butter';
  return p('M-82-33L-39-7L0-57L39-7L82-33L63 33Q0 49-63 33Z',f,k,5)+
    both(c(-79,-37,10,'@pearl',k,3)+heart(-48,11,12,special?'#66cffa':'@rose',k,3),0)+
    (special?star(0,-56,24,'@butter',k,2)+star(0,4,28,'#8a60eb',k):heart(0,-54,15,'@rose',k,3)+heart(0,4,24,'@rose',k))+
    l('M-61 26Q0 40 61 26',k,4)+n(9,i=>pearl(-57+i*14,32+6*Math.sin(i*Math.PI/8),6))+glitter([[-49,-14,12],[23,-23,8],[62,6,14]]);
}
function pet(cat=false) {
  const k='#87432e', f=cat?'@lace':'@puff';
  return (cat?p('M60 62Q138 73 113 16Q93-22 126-31Q167-33 151 43Q145 103 64 103Z',f,k,5)+
    l('M117 16L148 5M123 37L148 27','#fbb072',9):e(76,73,50,36,milk,k,4))+
    e(0,55,82,74,f,k,5)+e(0,68,53,56,milk)+
    both(e(-46,111,34,23,milk,k,5)+l('M-52 130l2-11M-67 125l4-8',k,3)+
      p(cat?'M-99-21Q-113-146-84-124L-24-74Z':'M-87 0Q-125-28-120-113C-116-162-46-102-17-71Z',cat?'#ffc080':f,k,5)+
      p('M-93-48Q-109-129-76-100L-43-69Z','#ffa598',k,3),0)+
    e(0,-21,109,86,f,k,5)+
    (cat?p('M-89-65Q-62-107-13-104Q-22-65-89-65','#ffc381')+both(l('M-77 1L-120-5M-79 10L-114 17',k,3),0):
      p('M0-98Q-13-24-52-13Q-103 3-84 30Q-10 98 84 30Q104 1 52-13Q13-24 0-98',milk))+
    both(e(-49,-20,12,16,choc)+c(-53,-26,4,milk)+e(-70,6,16,9,'#ffadb0'),0)+
    (cat?'':p('M-20 15Q0 68 20 15Z','#ff7084',k,3))+e(0,0,cat?9:14,8,cat?pink:choc)+l('M0 6Q-2 26-20 13M0 6Q2 26 20 13',choc,4)+
    bow(0,65,.66,cat?'@rose':'@butter',0,false)+pearl(0,65,9)+(cat?flower(-78,-66,21,pink,gold,k):'');
}
function teddy() {
  return both(c(-54,-83,32,'@puff',ink,5)+c(-54,-83,18,pink)+
    at(-62,40,1,e(0,0,25,48,'@puff',ink,5),24),0)+
    e(0,48,60,75,'@puff',ink,5)+e(0,54,43,52,'#fff2dc')+
    both(e(-46,100,37,34,'@puff',ink,5)+e(-46,104,24,21,'#ffdfad')+heart(-47,105,13,pink),0)+
    e(0,-46,82,68,'@puff',ink,5)+both(e(-38,-49,8,11,choc)+c(-39,-53,3,milk)+e(-55,-29,14,8,pink),0)+
    e(0,-20,34,23,milk)+heart(0,-29,12,choc)+l('M0-22Q0-6-14-13M0-22Q0-6 14-13',choc,3)+bow(0,20,.66);
}
function wand() {
  return at(0,0,1,rect(-9,-84,18,232,9,'@rose',ink,4)+n(6,i=>l(`M-6 ${i*31-47}l12-10`,milk,4))+
    both(p('M-31-121Q-117-151-91-116Q-94-97-78-94Q-85-72-39-76Z',milk,ink,4)+l('M-47-98L-86-110','#efb0ba',4),0)+
    star(0,-104,68,'@butter',ink,1.6)+heart(0,-99,27,'@rose',ink,3)+glitter([[34,-118,14],[-53,-151,10]])+bow(0,-42,.73),-25);
}
function wings() {
  return both(p('M-173 47C-414-4-435-267-446-199Q-473-131-423-82C-495-84-423 33-384 39C-429 65-344 133-298 122Q-334 176-222 151L-174 147Z','@ice','#885ca1',5)+
    n(3,i=>at(-223,104-i*31,1,p('M0 0Q-74 20-176-86Q-79-56 0 0','@lace','#ba8ac7',3),i*13))+
    glitter([[-339,5,15],[-416,-117,19],[-305,115,23]])+star(-227,86,29,'@butter',ink),0);
}
const charms = {
  berry:()=>at(0,0,1.45,berry(),-15),pearls:()=>l('M-56 6Q0-25 56 6',ink,9)+n(7,i=>pearl((i-3)*17,(i-3)**2*1.5-4,12))+flower(0,-8,22,pink,gold,ink),
  ribbon:()=>bow(0,-8,1.16,'@rose',9)+heart(0,-8,14,'@butter',ink),
  starclip:()=>star(-13,-1,38,'@butter',ink,2.5,-12)+star(27,6,23,'@rose',ink,3,17)+tw(-23,-12,13),
  daisy:()=>flower(0,0,41,milk,gold,ink)+flower(35,11,19,pink,gold,ink)+heart(-5,0,9,'#fc8851'),
  crown:()=>crown(),royal:()=>crown(true),ear:()=>both(pearl(-143,-10,10)+l('M-143 0V23',gold,5)+heart(-143,29,15,'@rose',ink),0),
  wand,tea:()=>rect(-10,-93,18,83,8,'@rose',ink,4)+p('M-50-36H50L38 78Q0 91-38 78Z','@butter',ink,5)+
    p('M-46-4Q-25-23 0-5Q25 9 46-7L39 38L-40 40Z','#ffd6b1')+
    n(7,i=>c(-27+(i%4)*17,62-17*(i%2),8,choc))+rect(-58,-45,116,23,9,'@pink',ink,5)+heart(0,4,25,'@rose',ink)+l('M-33-11L-29 34',milk,4),
  fan:()=>at(0,0,1,rect(-6,12,12,150,5,'@butter',ink,4)+c(0,-48,97,'@lace',ink,5)+c(0,-48,86,'none','#dd9263',3)+
    l('M-78-7Q-14-24 51-103M-38-22L-44-90M-9-40L40-36',ink,4)+
    [[-44,-76,21],[-22,-49,14],[33,-85,19],[2,-37,15],[43,-41,12],[8,-93,9]].map(([x,y,r])=>flower(x,y,r,'@rose',gold)).join('')+bow(0,55,.57),22),
  bag:()=>l('M-147-165Q-42-56 129 104',ink,19)+l('M-147-165Q-42-56 129 104','#ffa3b2',12)+
    at(108,105,1,rect(-86,-60,172,127,30,'@rose',ink,5)+p('M-85-33Q0 66 85-33L85-50Q84-69 60-69H-60Q-85-69-85-49Z','@pink',ink,4)+heart(0,3,24,'@butter',ink)+bow(52,-49,.51),-12),
  teddy,kitty:()=>pet(true),corgi:()=>pet(),wings,
  glasses:()=>both(heart(-70,0,56,'#ffb1d26b','#983359',2.2)+l('M-120-19L-139-29','#983359',7)+tw(-100,-18,13),0)+l('M-18-5Q0-25 18-5','#983359',7),
  butterfly:()=>both(p('M-4-4Q-82-86-67-10Q-63 12-35 9Q-74 31-43 46Q-16 54-3 11Z','@ice','#9055ab',4)+heart(-42,-12,14,milk)+pearl(-32,27,9)+l('M0 0Q-2-29-17-33',ink,3),0)+rect(-7,-12,14,47,6,'@butter',ink,3),
  balloon:()=>l('M0-105C-56 3 54 12 0 167',ink,4)+heart(0,-100,88,'@rose',ink,1.1)+l('M-66-127Q-64-149-43-151',milk,8)+bow(0,-21,.71,'@butter'),
  flowerbag:()=>at(0,0,1,l('M-55 25Q0-173 55 25',ink,13)+l('M-55 25Q0-173 55 25',gold,7)+rect(-77,-5,154,98,27,'@butter',ink,4)+rect(-77,-5,154,98,27,'@check')+n(4,i=>flower(-56+i*36,i%2?-18:3,26,i%2?milk:pink,gold,ink))+bow(0,20,.68)),
  moonwand:()=>at(0,0,1,rect(-9,-67,18,228,7,'@ice',ink)+crescent(0,-80,2.1)+bow(0,-19,.7,'@rose')+glitter([[43,-54,17],[-51,-139,13],[23,-170,20]]),24),
  cloudcat:()=>c(-85,26,48,'@ice','#926eab',5)+c(91,19,52,'@ice','#926eab',5)+pet(true)+at(0,-123,.61,crown(true))+glitter([[-130,39,15],[118,-40,17]])
};
// Room paintings use a square design grid, mapped to the common 1000 × 1400 stage.
const roomLine='#b96e6b',cream='#fff4dd',wallPink='#fbaabe';
const sceneDefs=gradient('wall',['#ffb4c4','#fff2d7','#ffc8c9'])+
  gradient('sky',['#90cdee','#c7ebff','#fffae1'])+gradient('night',['#4a479a','#8475c2','#f2aadf'])+
  gradient('glass',['#bde2f3','#e6fcff','#fffdde','#ffcfe1'],'d')+
  gradient('curtain',['#f597aa','#ffd9d9','#ffadba','#f180a1','#ffc6c9','#ff8fa8','#ee748e'],'h')+
  gradient('wood',['#ffddab','#fff6db','#ffd89d'])+gradient('floor',['#f4ae91','#ffe0b8','#ffbfac'])+
  gradient('rug',['#fff4db','#ffdee0','#ffafbf'],'r')+gradient('velvet',['#d983cf','#9356ac','#73499c','#522d7d','#9d65b8'],'h')+
  gradient('grass',['#93d899','#cdf399','#78d18a'])+gradient('leaf',['#cced7d','#47bd81'])+
  gradient('light',[['#fffdeb',.79],['#fffaca',.32],['#fff6d4',0]],'r')+
  pattern('ticking',110,151,rect(0,0,46,151,0,'#fff3e845')+flower(23,30,11,'#fff4e7af','#ffd6c2')+heart(78,103,10,'#fffde4bd'))+
  pattern('dots',57,57,c(14,15,5,'#fff5eba6')+c(43,44,5,'#fff5eba6'));
const cloud=(x,y,s)=>at(x,y,s,p('M-125 20C-166 0-129-49-94-42C-86-115 24-138 48-61Q104-88 115-36Q179-31 154 13Q110 40-125 20','#fffdf6dc'));
const sparkles = () => glitter([[347,278,24],[429,464,33],[290,692,18],[363,919,25],[1072,164,15],[1084,453,24],[958,600,18],[1029,837,32],[903,1056,19],[511,1033,14],[57,727,15],[1254,632,17],[1198,1044,25]]);
function floor(dark=false) {
  return rect(-10,937,1420,480,0,dark?'@night':'@floor')+
    n(11,i=>l(`M${i*160-100} 939L${(i-5)*330+700} 1400`,'#ab556731',4))+
    n(4,i=>l(`M0 ${973+i*68+i*i*15}H1400`,'#b9677530',4))+
    rect(-5,893,1410,57,0,dark?'#7b579f':'@wood',roomLine,3)+rect(-9,875,1418,21,10,cream,roomLine,3);
}
function rug(y=1166,f='@rug'){
  return e(702,y+20,567,191,'#9c4f603b')+
   n(42,i=>at(700+539*Math.cos(i*.1496),y+158*Math.sin(i*.1496),1,e(0,0,49,25,cream,'#e89095',3)+e(0,0,13,8,'#fab5be'),i*.1496*180/Math.PI))+
    e(700,y,549,161,f,'#ec929b',5)+e(700,y,505,144,'none',cream,11)+
    n(35,i=>heart(700+474*Math.cos(i*.17952),y+127*Math.sin(i*.17952),11,cream))+
    e(700,y,433,110,'none','#fff7edac',4);
}
function windowLight(night=false){
  const arch='M345 850V402A355 344 0 0 1 1055 402V850Z';
  return p(arch,milk,roomLine,42)+p(arch,night?'@night':'@sky',cream,32)+
    clip('arch',p(arch,milk),(night?n(50,i=>star(350+(i*137)%730,90+(i*219)%730,3+i%8,milk))+crescent(867,267,2.2):
      cloud(449,456,.94)+cloud(960,308,1.2)+cloud(762,597,.8)+cloud(343,247,.65)+
      n(8,i=>e(316+i*122,821-i%3*37,127,125,i%2?'#bae6ac':'#a1dca5')))+
      p('M331 602L687 52L794 52L334 733ZM1080 361L737 851H659L1077 262Z','#ffffff52')+
      l('M704 34V847M491 132V845M911 119V845M341 399H1075M345 639H1071M449 137L700 399L953 147',cream,20))+
    rect(296,829,809,40,16,'@wood',roomLine,3);
}
function curtains(dark=false) {
  const shade=dark?'@velvet':'@curtain',edge=dark?'#643b87':'#cf627b';
  return both(p('M-20-30H507Q471 375 65 487Q188 564 111 874L-25 907Z',shade,edge,5)+
    p('M-1-40H428Q275 277-14 325Z',shade,edge,4)+
    l('M-9 363Q268 321 424-31M-10 276Q278 170 343-35M107 879Q162 607 56 502','#fff1df9c',13)+
    l('M-10 217Q174 180 295-55M-27 440Q284 395 449 14M70 849Q102 653 53 534',edge,6)+
    n(24,i=>pearl(52+i*31-i*i*.52,476-i*10-i*i*.64,9))+
    bow(66,479,1.34,dark?'@ice':'@rose',-17)+heart(66,478,19,'@butter',roomLine)+
    p('M-37-20C38 179 296 178 356 0Q509 189 700 35V-44Z',shade,edge,4)+
    l('M-19-16Q152 236 357-19Q525 144 701 16',cream,9)+
    l('M-12-25Q151 180 355-31Q526 95 700 2',edge,5)+
    bow(327,78,1.45,dark?'@ice':'@rose',9)+heart(327,77,19,'@butter',roomLine),700);
}
function pendants(night=false) {
  return [[89,255],[222,325],[386,187],[519,234],[893,197],[1032,284],[1213,246],[1321,369]].map(([x,y],i)=>
    l(`M${x} 0V${y}`,night?'#fcdb94':'#fac781',4)+n(3,j=>pearl(x,y-57-j*41,6))+
    (i%3===1?heart(x,y,26,'@rose',roomLine):star(x,y,i%3?28:37,'@butter','#c88049',1.6,i%2?-12:12))+
    tw(x-9,y-8,11)).join('');
}
function vanity() {
  return e(178,1023,225,29,'#9c54642b')+
    e(173,581,155,213,'@wood',roomLine,5)+e(173,581,135,191,'@glass','#dc9266',4)+
    clip('mirror',e(173,581,130,187,milk),p('M25 613L252 367L289 412L23 720ZM37 733L311 445L338 464L58 748Z','#ffffff94'))+
    n(19,i=>pearl(174+145*Math.cos(i*.331),583+202*Math.sin(i*.331),10))+
    bow(173,384,1.23,'@rose',0,false,roomLine)+heart(173,384,15,'@butter',roomLine)+
    both(p('M29 884Q44 958 17 1024L45 1029Q88 948 92 903Z','@wood',roomLine,4)+e(37,1025,25,11,'@butter',roomLine,3),174)+
    rect(-14,817,381,114,35,'@wood',roomLine,5)+rect(8,835,332,71,18,'@pink',roomLine,3)+
    l('M171 841V901',roomLine,3)+both(heart(92,864,18,'@butter',roomLine),174)+
    rect(-34,780,413,49,21,'@wood',roomLine,4)+l('M-5 813H359',milk,5)+
    at(165,749,1,rect(-33,-19,66,50,16,'@ice',roomLine,4)+rect(-16,-32,32,16,5,'@butter',roomLine,3)+
       heart(0,-44,15,'@rose',roomLine)+heart(0,4,12,milk))+
    rect(68,727,46,54,10,'@pink',roomLine,3)+rect(64,715,54,23,8,'@butter',roomLine,3)+
    at(281,750,1,l('M0 0L-29-87M-6-3L25-105M3-5L53-49','#80aa60',6)+
     n(6,i=>flower((i%3-1)*38+(i%2)*14,-94+Math.floor(i/3)*39-i%3*10,24+i,i%2?'#ff8fa8':cream,gold,roomLine))+
     p('M-30-39Q-67 41 0 30Q66 41 30-39Z','@pink',roomLine,4)+bow(0,-29,.48,'@rose',0,false));
}
function rack() {
  return e(1221,1017,208,33,'#9044562c')+
    l('M1068 1001V434Q1068 402 1103 402H1351Q1378 402 1378 431V1001','#ba775a',25)+
    l('M1068 1001V434Q1068 402 1103 402H1351Q1378 402 1378 431V1001','@butter',17)+
    n(3,i=>at(1134+86*i,437+i%2*29,.66,
      l('M-19-53Q-22-90 13-76Q44-62 0-25V-8L-99 38L95 38L0-8','#d68561',8)+
      p('M-47 11Q0 54 47 11L103 42L82 108L48 92L42 172Q108 271 120 377Q0 417-120 377Q-97 242-42 172L-48 92L-82 108L-103 42Z',
         ['@ice','@pink','@sky'][i],roomLine,5)+
      p('M-43 168Q-107 300-120 377Q0 417 120 377Q107 300 43 168Z',i===1?'@check':'@dots')+
      l('M-100 345Q0 380 100 345M-49 173H45',milk,15)+bow(0,53,.53,'@rose')+heart(0,176,17,'@rose',roomLine),-5))+
    rect(1040,975,389,42,15,'@wood',roomLine,4)+
    rect(1103,818,246,157,30,'@pink',roomLine,4)+rect(1103,818,246,157,30,'@dots')+rect(1091,802,268,42,13,'@lace',roomLine)+
    rect(1203,844,45,130,3,cream,roomLine,3)+bow(1224,811,1.19,'@rose');
}
function room() {
  return rect(0,0,1400,1000,0,'@wall')+rect(0,0,1400,925,0,'@ticking')+windowLight()+floor()+
    p('M385 950L86 1216L694 1091L1151 942Z','#fffbe554')+rug()+curtains()+pendants()+
    vanity()+rack()+e(715,514,516,720,'@light')+sparkles();
}
function gardenScene() {
  return rect(0,0,1400,1400,0,'@sky')+cloud(227,293,1.3)+cloud(920,177,1.15)+cloud(1211,405,.93)+
    n(10,i=>e(i*171,895-i%3*88,233,242,i%2?'#80cda0':'#aff0af'))+
    rect(0,760,1400,640,0,'@grass')+
    p('M562 744Q567 1033-30 1362V1447H1402Q891 1056 810 744Z','@wood')+
    both(n(5,i=>p(`M${-37+i*92} 962v-291l38-49 38 49v291Z`,cream,'#d89c83',4))+
      rect(-10,700,444,36,5,cream,'#d89c83',3)+rect(-10,822,444,36,5,cream,'#d89c83',3),700)+
    l('M196 932V535C196-108 1204-108 1204 535V932','#5b9464',67)+
    l('M196 932V535C196-108 1204-108 1204 535V932','#bcde73',52)+
    n(28,i=>at(700+512*Math.cos(i*Math.PI/27),567-505*Math.sin(i*Math.PI/27),1,
      e(0,-5,66,92,'@leaf')+flower(0,1,46,[pink,cream,'#ffd55c','#ff8e83'][i%4],gold,roomLine)+flower(53,43,24,milk),i*37))+
    both(n(7,i=>flower(181+27*Math.sin(i*2),542+i*45,35,i%2?pink:milk,gold,roomLine))+
    n(15,i=>at(i*34-65,1020+i%3*33,.7+i%5*.13,p('M0 0Q-108-22-80-123Q-3-83 0 0','@leaf','#6ab377',3)+flower(-45,-97,32,i%2?milk:pink,gold,roomLine),i%2?22:-19)),700)+
    n(22,i=>flower(19+(i*299)%1390,1127+i*57%282,9+i%4*3,milk,gold))+
    at(282,393,1.12,charms.butterfly(),-23)+at(1079,674,.87,charms.butterfly(),25)+sparkles();
}
function shop() {
  return rect(0,0,1400,1400,0,'@wall')+rect(0,0,1400,1000,0,'@dots')+windowLight()+floor()+
    n(16,i=>at(44+i*88,0,1,p('M-45-10H45V168Q0 256-45 168Z',i%2?'@rose':cream,roomLine,4)+
      l('M-38 167Q0 237 38 167',i%2?cream:pink,6)))+
    both(rect(-30,371,441,601,29,'@wood',roomLine,5)+rect(-21,390,414,536,20,'@pink',roomLine,3)+
     n(3,j=>rect(-30,551+j*170,446,31,12,cream,roomLine,4)+n(3,i=>at(i*132+48,499+j*168,.91,
       rect(-57,0,114,54,12,j===1?'@butter':'@pink',roomLine,4)+
       p('M-55 24Q-22 46-12 14Q14 44 34 16L55 26V0H-55Z',milk,roomLine,3)+
       n(4,u=>c(-43+u*29,-4,17,milk,roomLine,2))+berry(0,-34,1.22),i%2?5:-7)))+
     bow(186,341,1.94,'@rose',7,false)+berry(190,341,1.45),700)+
    rug()+both(at(26,1087,1.45,berry(),-17)+at(174,1152,1.97,berry(),33),700)+sparkles();
}
function stage() {
  return rect(0,0,1400,1400,0,'@night')+n(69,i=>star((i*237)%1400,(i*517)%1030,4+i%15,milk))+
    star(700,518,449,'#fcb4e552','#ffef96',.48)+star(700,518,410,'none',milk,.18)+
    both(p('M101 26L251 26L982 1082L332 1082Z','#fffeca38')+
      at(210,863,1,rect(-114,-209,228,381,27,'@velvet','#473674',6)+[54,-115].map(y=>c(0,y,76,'#3c376b','#e595e2',6)+c(0,y,51,'@night',pink,4)+star(0,y,29,'@butter')).join(''),-6),700)+
    floor(true)+e(700,1218,703,254,'@velvet',milk,6)+e(700,1195,669,236,'@night',gold,9)+
    n(22,i=>pearl(700+644*Math.cos(i*.286),1195+222*Math.sin(i*.286),14))+
    curtains(true)+pendants(true)+e(700,1181,302,51,'#ffc9e672')+sparkles();
}
function bedroom() {
  return rect(0,0,1400,1400,0,'@night')+rect(0,0,1400,940,0,'@ticking')+floor(true)+windowLight(true)+
    rect(44,616,1134,380,100,'@ice',roomLine,6)+rect(87,640,1038,286,80,'@pink',roomLine,5)+
    at(284,774,1,rect(-179,-97,358,194,48,cream,roomLine,5)+star(0,0,62,'@butter',roomLine),-9)+
    rect(-67,814,1215,238,86,'@ice','#935498',5)+rect(-67,814,1215,238,86,'@dots')+
    n(12,i=>star(56+94*i,957,26,'@butter',roomLine))+
    rect(1089,810,345,261,30,'@wood',roomLine,4)+n(2,i=>rect(1108,830+i*118,269,93,14,'@pink',roomLine,4)+heart(1242,878+i*115,21,'@butter',roomLine))+
    at(1248,774,1,e(0,-139,299,320,'@light')+rect(-15,-189,30,213,12,'@butter',roomLine)+e(0,15,83,22,'@wood',roomLine)+
     p('M-73-257L73-257L128-106Q0-63-128-106Z','@butter',roomLine,5)+heart(0,-172,42,cream))+
    rug()+curtains(true)+pendants(true)+at(186,803,1.3,teddy(),-14)+sparkles();
}
const scenes={room,garden:gardenScene,shop,stage,bedroom};
function background(id) {
  // Keep the painting square in the center of the shared viewBox. A square
  // viewport with "slice" removes the two unused 200-unit margins.
  return '<defs>'+sceneDefs+'</defs>'+fabric('bear')+at(0,200,1000/1400,scenes[id]());
}
const figures = (art) => '<defs>'+baseDefs+'</defs><g stroke-linecap="round" stroke-linejoin="round">'+art+'</g>';
function piece(category,id,shade) {
  switch(category) {
    case 'body': return e(500,1301,181,28,'#a650672b')+body();
    case 'arms': return forearms(id);
    case 'back': case 'front': return hair(id,shade,category==='front');
    case 'face': return face(id);
    case 'coat': return fabric(coats[id])+coat(id,palettes[coats[id]][4]);
    case 'socks': return fabric(sockColors[id])+socks(id,palettes[sockColors[id]][4]);
    case 'shoes': return fabric(shoeColors[id])+shoes(id,palettes[shoeColors[id]][4]);
    default: {
      const [name,draw] = clothes[id];
      return fabric(name)+draw(palettes[name][4]);
    }
  }
}
export function layer(category,id,shade='tea') {
  if(category==='scene') return wrap(figures(background(id)),undefined,'xMidYMid slice',[1400,1400]);
  return wrap(figures(piece(category,id,shade)));
}
export function sticker(id,w,h) {
  // All stage sources, including local sticker artwork, have one export size.
  const {width=w,height=h}=crownFrames[id]||{};
  return wrap(figures(fabric('bear')+at(500,700,1000/width,charms[id](),0,1400/height)),undefined,'none');
}
export function preview(item,shade) {
  const {kind,id,box} = item;
  if(kind==='sticker') {
    const {width:w=item.size[0],height:h=item.size[1],cardCenter=0}=crownFrames[id]||{};
    return wrap(figures(fabric('bear')+charms[id]()),[-w/2,cardCenter-h/2,w,h].join(' '));
  }
  let art;
  if(kind==='hair') art=hair(id,shade,false)+clip('head',rect(310,52,380,324,0,milk),body()+face('smile',false))+hair(id,shade,true,false);
  else if(kind==='face') art=hair('bob','tea',false)+body()+face(id,false)+hair('bob','tea',true,false);
  else if(kind==='scene') return layer('scene',id);
  else art=piece(kind,id,shade);
  return wrap(figures(art),box.join(' '));
}
// Small hand-drawn interface illustrations. Each is an isolated SVG image.
function hanger() {
  return l('M-14-29Q-20-51 1-51C17-51 22-29 6-22L0-17V-8',ink,8)+
    p('M-4-10L-67 20Q-80 32-60 36H60Q80 32 67 20L4-10Z','none',ink,14)+
    l('M-4-10L-67 20Q-80 32-60 36H60Q80 32 67 20L4-10','#ffbf7b',7)+bow(0,-7,.54,'@rose',0,false);
}
function camera(){
  return rect(-36,-52,72,44,12,'@rose',ink,6)+rect(-67,-36,134,88,19,'@pink',ink,7)+
    rect(-64,-12,128,36,0,'@rose')+c(0,8,37,milk,ink,5)+c(0,8,26,'#79c8ed',ink,5)+
    c(-8,0,8,milk)+tw(10,12,9)+rect(39,-27,17,11,4,milk,ink,3)+heart(49,28,9,milk);
}
function bagIcon() {
  return at(0,5,.92,p('M-50-69L-34-56L-15-69L1-56L19-69L37-56L52-69L40-33Q67 1 59 57Q0 72-59 57Q-67 1-40-33Z','@pink',ink,6)+
    p('M-56 37L36-30L53-5L-31 60L-54 59ZM12 62L59 21L60 47L42 60Z','#fff7db9e')+
    rect(-52,-39,104,17,7,'@butter',ink,4)+star(0,16,39,'@butter',ink,2.7,-6)+
    l('M-9 8Q-3-7 8 3Q17 12 4 17L3 21',ink,6)+c(3,30,3.7,ink)+glitter([[-62,-32,17],[60,19,13]]),-9);
}
function albumIcon() {
  const polaroid=(f)=>rect(-47,-52,94,108,8,milk,ink,6)+rect(-35,-40,70,67,4,f,ink,3)+heart(0,-7,25,'@rose',ink,3);
  return at(-13,-7,.96,polaroid('@ice'),-14)+at(10,7,.96,polaroid('@sky'),9)+star(52,-43,21,'@butter',ink,4);
}
function littleDress() {
  return p('M-22-57Q0-17 22-57Q52-54 56-25L36-12L23-19Q23 7 60 49Q0 79-60 49Q-23 7-23-19L-36-12L-56-25Q-52-54-22-57Z','@pink',ink,6)+
    l('M-40 39Q0 54 40 39',milk,8)+l('M-27-1H27',ink,5)+bow(0,-3,.42,'@rose',0,false)+heart(0,-3,8,milk);
}
const icons = {
  logo:()=>bow(0,-6,1.1,'@rose',-10,true,ink)+heart(0,-5,19,'@butter',ink,3)+glitter([[-44,-26,13],[48,-21,11]])+star(61,30,12,'@butter',ink,3),
  hanger,camera,album:albumIcon,gift:bagIcon,star:()=>star(0,0,57,'@butter',ink,1.8,-12)+tw(-18,-5,18),
  heart:()=>heart(0,0,58,'@rose',ink,2),
  sound:()=>speaker(false),quiet:()=>speaker(true),
  reset:()=>p('M-37-31A48 48 0 1 1-43 27L-27 17A29 29 0 1 0-21-17L-4-5L-57 8L-55-48Z','@butter',ink,7),
  random:()=>at(3,0,.42,wand(),65),
  hair:()=>at(-95,-40,.19,hair('bob','tea',false)+body()+face('smile',false)+hair('bob','tea',true,false)+bow(611,148,.81,'@rose',26,false),0),
  face:()=>c(0,1,56,'#ffe4bf',ink,6)+both(e(-33,19,14,8,'#ff9ca4'),0)+
    e(-22,-5,8,13,choc)+c(-24,-10,3,milk)+l('M12-1Q24-21 34-2',ink,7)+p('M-12 14Q0 19 12 14Q0 41-12 14Z',pink,ink,4)+star(40,-42,22,'@butter',ink,3,10),
  dress:littleDress,
  top:()=>p('M-23-54Q0-30 23-54Q52-46 67-17L46 3L35-6L42 50Q0 60-42 50L-35-6L-46 3L-67-17Q-52-46-23-54Z','#a4e7ce',ink,6)+l('M-23-49Q-19-8 0-27Q19-8 23-49',milk,8)+flower(0,12,20,milk,gold,ink),
  bottom:()=>p('M-33-46H33L63 41Q0 61-63 41Z','@ice',ink,6)+
    l('M-33-30H33M-12-30L-26 45M12-30L26 45',ink,4)+bow(-23,-32,.43,'@rose',-10),
  shoes:()=>at(-4,6,1,p('M-17-20L-25-49L29-57L43-4Q56 17 37 33L-31 52Q-77 56-59 19Z',milk,ink,6)+p('M-59 19Q-62 0-18-21Q11 2 39-23L55 8Q80 43 3 50L-33 57Q-73 61-59 19Z','@rose',ink,6)+l('M-58 39Q-20 47 53 18M-27-33L27-43',milk,6)+bow(-22,-8,.43,'@butter',-9,false),-8),
  sticker:()=>bow(0,-5,1.04,'@rose',-8)+heart(0,-4,15,'@butter',ink,3),
  scene:()=>at(0,1,1,rect(-60,-50,120,100,15,'@sky',ink,6)+c(26,-21,14,'@butter',ink,3)+p('M-60 17Q-31-21 6 13Q34-4 60 18V37Q60 50 47 50H-47Q-60 50-60 36Z','#96d89b',ink,5)+flower(-23,25,16,milk)+star(-45,-44,21,'@butter',ink,2.7),6),
  close:()=>l('M-31-31L31 31M31-31L-31 31',ink,16),
  prev:()=>l('M20-37L-19 0L20 37',ink,19),next:()=>l('M-20-37L19 0L-20 37',ink,19),
  plus:()=>l('M-36 0H36M0-36V36',ink,14),minus:()=>l('M-36 0H36',ink,14),
  raise:()=>l('M-45-43H45M-32 6L0-22L32 6M0-22V52',ink,12),
  delete:()=>rect(-35,-27,70,83,11,'@pink',ink,8)+l('M-47-29H47M-14-43H14M-9-7V35M10-7V35',ink,10),
  save:()=>l('M0-49V21M-27-5L0 21L27-5M-45 26V50H45V26',ink,12),
  share:()=>l('M0 16V-53M-24-29L0-53L24-29M-23-5H-42V53H42V-5H23',ink,12)
};
function speaker(off) {
  return p('M-57-18H-35L0-49Q9-54 9-40V40Q9 54 0 49L-35 18H-57Z','@pink',ink,7)+
    l(off?'M25-16L60 16M60-16L25 16':'M29-17Q47 0 29 17M44-36Q83 0 44 36',ink,9);
}
export function icon(id) {
  const art=id==='hair'?at(0,0,1.75,icons[id]()):icons[id]();
  return wrap(figures('<defs>'+sceneDefs+'</defs>'+art),'-76 -76 152 152');
}
export function appIcon(){
  return wrap(figures(rect(0,0,512,512,0,'@pink')+c(256,255,223,cream,ink,8)+
    at(256,261,3.06,icons.logo())+star(392,116,37,'@butter',ink)+star(113,353,38,'@butter',ink)),'0 0 512 512');
}
