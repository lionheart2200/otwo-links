// OTwo text-effects engine — shared by the editor preview and the final render (same code = same look).
// TFX.render(layer, items, t): layer is a 1080x1920 box; items = [{id,text,start,dur,fx,x,y,size,color,plate}]
(function(g){
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const E={out:t=>1-Math.pow(1-t,3),in:t=>t*t*t,io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,
  back:t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);}};
const EFFECTS={fade:'ظهور هادي',pop:'بنطّة',stretch:'مط الكلمة',impact:'ضربة كبيرة',slam:'دخول سريع',mistake:'غلط: هزّة وشطب',
  highlight:'هايلايتر',karaoke:'ترجمة كلمة بكلمة',underline:'خط بالقلم',reveal:'كتابة بقناع',glow:'لمعان',crack:'انكسر',shatter:'يتفكك',heavy:'ثقيل',float:'خفيف يطير',melt:'يذوب',evaporate:'يتبخر'};
const NOJOIN='اأإآدذرزوؤةءى ';
function stretchText(s,n){if(!n)return s;const L=[...s];let best=-1,mid=(L.length-1)/2,bd=1e9;
  for(let i=0;i<L.length-1;i++){if(NOJOIN.includes(L[i])||!/[\u0621-\u064A]/.test(L[i])||!/[\u0621-\u064A]/.test(L[i+1]))continue;const d=Math.abs(i-mid);if(d<bd){bd=d;best=i;}}
  if(best<0)return s;L.splice(best+1,0,'ـ'.repeat(n));return L.join('');}
const NS='http://www.w3.org/2000/svg';
function pieceCount(fx){return fx==='crack'?2:fx==='shatter'?8:1;}
const CRACK=['polygon(0 0,50% 0,46% 22%,54% 44%,45% 66%,53% 84%,48% 100%,0 100%)','polygon(50% 0,100% 0,100% 100%,48% 100%,53% 84%,45% 66%,54% 44%,46% 22%)'];
function rnd(i){const x=Math.sin(i*127.1+31.7)*43758.5453;return x-Math.floor(x);}
function build(layer,it){
  const w=document.createElement('div');w.className='tfx';w.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
  const plate=document.createElement('div');plate.style.cssText='position:absolute;left:0;top:0;border-radius:22px;transform-origin:100% 50%;opacity:0';w.appendChild(plate);
  const n=pieceCount(it.fx),P=[];
  for(let i=0;i<n;i++){const o=document.createElement('div');o.style.cssText='position:absolute;left:0;top:0;width:0;height:0';
    const s=document.createElement('div');s.style.cssText='position:absolute;left:0;top:0;transform:translate(-50%,-50%);white-space:nowrap;direction:rtl;font-family:"Alan Sans",sans-serif;font-weight:900;line-height:1.35;padding:.12em .3em 0;border-radius:.3em';
    if(it.fx==='karaoke'&&it.words){s.style.whiteSpace='normal';s.style.textAlign='center';s.style.maxWidth=(it.maxw||860)+'px';s.style.width='max-content';it.words.forEach(([wd],k)=>{const sp=document.createElement('span');sp.textContent=wd;sp.style.cssText='display:inline-block;margin:0 .14em;transition:none';s.appendChild(sp);});}
    else s.textContent=it.text;if(it.fx==='crack')s.style.clipPath=CRACK[i];
    if(it.fx==='shatter'){const r=Math.floor(i/4),c=i%4;s.style.clipPath=`inset(${r*50}% ${100-(c+1)*25}% ${100-(r+1)*50}% ${c*25}%)`;}
    o.appendChild(s);w.appendChild(o);P.push({o,s});}
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('width','2');svg.setAttribute('height','2');svg.style.cssText='position:absolute;left:0;top:0;overflow:visible';
  const line=document.createElementNS(NS,'path');line.setAttribute('fill','none');line.setAttribute('stroke-linecap','round');svg.appendChild(line);w.appendChild(svg);
  layer.appendChild(w);return{w,plate,P,line,sig:''};}
function T(o,p){const x=p.x||0,y=p.y||0,r=p.r||0,sx=p.sx??p.s??1,sy=p.sy??p.s??sx,k=p.k||0,oy=p.oy||0;
  o.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(0,${oy}px) rotate(${r.toFixed(2)}deg) skewX(${k.toFixed(2)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)}) translate(0,${-oy}px)`;
  o.style.opacity=clamp(p.o??1).toFixed(3);o.style.filter=p.blur?`blur(${p.blur.toFixed(1)}px)`:'none';}
const nodes=new WeakMap();
function render(layer,items,t){
  let map=nodes.get(layer);if(!map){map=new Map();nodes.set(layer,map);}
  const seen=new Set();
  for(const it of items){seen.add(it.id);let nd=map.get(it.id);const sig=[it.text,it.fx,it.words?JSON.stringify(it.words):''].join('|');
    if(nd&&nd.sig!==sig){nd.w.remove();nd=null;}if(!nd){nd=build(layer,it);nd.sig=sig;map.set(it.id,nd);}
    draw(nd,it,t-it.start);}
  for(const [id,nd] of map)if(!seen.has(id)){nd.w.remove();map.delete(id);}
}
function draw(nd,it,lt){const d=Math.max(.3,it.dur),vis=lt>=0&&lt<d;nd.w.style.display=vis?'block':'none';if(!vis)return;
  const fs=it.size||140,col=it.color||'#16324f';nd.w.style.left=(it.x??540)+'px';nd.w.style.top=(it.y??960)+'px';
  nd.P.forEach(p=>{p.s.style.fontSize=fs+'px';p.s.style.color=col;p.s.style.background=it.plate?'rgba(255,255,255,.93)':'none';p.s.style.boxShadow=it.plate?'0 10px 30px rgba(22,50,79,.18)':'none';p.s.style.textShadow='none';});
  const s0=nd.P[0].s,W=s0.offsetWidth,H=s0.offsetHeight;
  const ein=E.back(clamp(lt/.4)),fin=clamp(lt/.15),xo=E.in(clamp((lt-(d-.3))/.3)),base={s:ein*(1-.15*xo),o:fin*(1-xo)};
  nd.plate.style.opacity=0;nd.line.setAttribute('d','');nd.w.style.transform='none';
  const one=p=>T(nd.P[0].o,p);const fx=it.fx||'pop';
  switch(fx){
  case 'karaoke':{one({s:1,o:fin*(1-xo),y:14*(1-E.out(clamp(lt/.25)))});const acc=it.accent||'#ffd43b',dim=it.dim||'rgba(255,255,255,.55)';
    [...s0.children].forEach((sp,k)=>{const w=it.words[k];if(!w)return;const on=lt>=w[1]&&lt<w[2],past=lt>=w[2];sp.style.color=on?acc:past?col:dim;sp.style.transform=on?'scale(1.08)':'none';});
    if(it.plate!==false){s0.style.background=it.box||'rgba(10,14,20,.72)';s0.style.boxShadow='none';}break;}
  case 'fade':one({o:clamp(lt/.35)*(1-xo),y:20*(1-E.out(clamp(lt/.45)))});break;
  case 'pop':one({s:(lt<.08?0:ein)*(1-.15*xo),o:fin*(1-xo)});break;
  case 'stretch':{const m=d*.5,n=Math.round(lt<.35?0:lt<m?5*E.out(clamp((lt-.35)/(m-.35))):5*(1-E.in(clamp((lt-m)/.25))));const txt=stretchText(it.text,n);if(s0.textContent!==txt)s0.textContent=txt;one(base);break;}
  case 'impact':{const sc=lt<.2?3.2-2.2*E.in(lt/.2):1+.06*Math.exp(-8*(lt-.2))*Math.cos(20*(lt-.2));let dx=0,dy=0;if(lt>.2&&lt<.7){const a=22*(1-(lt-.2)/.5);dx=a*Math.sin(lt*95);dy=a*Math.cos(lt*83);}
    one({s:sc*(1-.15*xo),x:dx,y:dy,o:clamp(lt/.06)*(1-xo)});break;}
  case 'slam':{const u=clamp(lt/.2),st=lt>.2?-6*Math.exp(-8*(lt-.2))*Math.cos(16*(lt-.2)):0;one({x:700*(1-E.in(u))+st*6,k:lt<.2?18:st*2,o:(1-xo)});break;}
  case 'mistake':{const sh=lt>.35&&lt<.75?18*Math.sin(lt*70)*(1-(lt-.35)/.4):0;nd.P[0].s.style.color=lt>.35?'#e03131':col;one({...base,x:sh});
    const q=clamp((lt-.75)/.2);if(q>0){nd.line.setAttribute('d',`M ${(-W/2+10)} ${H*.08} L ${(-W/2+10+(W-20)*q).toFixed(0)} ${(H*.08-24*q).toFixed(0)}`);nd.line.setAttribute('stroke','#e03131');nd.line.setAttribute('stroke-width',fs*.08);nd.line.style.opacity=1-xo;}break;}
  case 'highlight':{one(base);const q=E.out(clamp((lt-.35)/.4));nd.plate.style.cssText+=`;background:#ffd25a;width:${W}px;height:${H*.5}px;left:${-W/2}px;top:${-H*.08}px`;nd.plate.style.transform=`scaleX(${q.toFixed(3)})`;nd.plate.style.opacity=1-xo;break;}
  case 'underline':{one(base);const q=E.io(clamp((lt-.35)/.5)),y0=H*.42;let p=`M ${W/2-20} ${y0}`;for(let i=1;i<=12;i++){const xx=W/2-20-(W-40)*i/12*q;p+=` L ${xx.toFixed(0)} ${(y0+8*Math.sin(i*1.3)).toFixed(0)}`;}
    if(q>0){nd.line.setAttribute('d',p);nd.line.setAttribute('stroke','#1f9a46');nd.line.setAttribute('stroke-width',fs*.07);nd.line.style.opacity=1-xo;}break;}
  case 'reveal':{const X=100*(1-E.io(clamp(lt/Math.min(1.1,d*.5))));s0.style.clipPath=`inset(0 0 0 ${X.toFixed(1)}%)`;one({o:1-xo});break;}
  case 'glow':{one(base);const on=clamp((lt-.2)/.3),gl=(12+40*(.5+.5*Math.sin(lt*7)))*on;s0.style.textShadow=`0 0 ${gl.toFixed(0)}px rgba(255,176,32,.95),0 0 ${(gl*.4).toFixed(0)}px rgba(255,212,59,.9)`;break;}
  case 'crack':{const c=Math.min(d*.45,1.0),gp=lt>c?Math.min(6,(lt-c)*60):0,f=E.in(clamp((lt-c-.25)/.6));
    T(nd.P[0].o,{...base,x:-gp-60*f,y:50*f,r:-12*f,oy:H*.4});T(nd.P[1].o,{...base,x:gp+60*f,y:35*f,r:10*f,oy:H*.4});break;}
  case 'shatter':{const c=Math.min(d*.45,1.2),u=lt-c;nd.P.forEach((p,i)=>{if(u<0){T(p.o,{s:ein,o:fin,x:lt>c-.4?4*Math.sin(lt*85):0});return;}
      const cx=((i%4)+.5)/4-.5,vx=cx*1000+(rnd(i)-.5)*200,vy=(i<4?-750:-350)+(rnd(i+9)-.5)*240,vr=(rnd(i+3)-.5)*500;T(p.o,{x:vx*u,y:vy*u+1100*u*u,r:vr*u,o:1-clamp((u-.6)/.4)});});break;}
  case 'heavy':{const land=E.in(clamp(lt/.35)),u=lt-.35,sq=u>0?Math.exp(-6*u)*Math.cos(14*u):0;one({y:-600*(1-land),sx:1+.15*sq,sy:1-.15*sq,oy:H*.35,o:(1-xo)});break;}
  case 'float':{const v=E.out(clamp((lt-.5)/Math.max(.6,d-.6)));one({...base,y:-300*v,x:25*Math.sin(lt*4)*v,r:5*Math.sin(lt*3)*v,o:fin*(1-clamp((v-.7)/.3))});break;}
  case 'melt':{const u=E.io(clamp((lt-.4)/Math.max(.6,d-.7)));one({sx:ein*(1+.3*u),sy:ein*(1-.85*u),oy:H*.38,blur:2.5*u,o:fin*(1-xo)});break;}
  case 'evaporate':{const u=clamp((lt-.4)/Math.max(.6,d-.5));one({s:ein*(1+.12*E.io(u)),y:-300*E.io(u),k:12*Math.sin(lt*9)*u,blur:16*E.in(u),o:fin*(1-E.in(u))});break;}
  default:one(base);}
  if(fx!=='reveal')s0.style.clipPath=fx==='crack'?CRACK[0]:fx==='shatter'?s0.style.clipPath:'none';
}
g.TFX={render,EFFECTS};
})(window);
