// Picture: a small software version of a 16-bit graphics chip. The backdrop is drawn line by line from indexed
// tiles, so palettes can cycle, layers can scroll and sway, and the floor is a rotating "Mode 7" plane.
const P=v=>Math.round(v/2); // game units to art pixels
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const q5=v=>{v=clamp(Math.round(v/8.226),0,31);return v<<3|v>>2},pack=c=>(255<<24|q5(c[2])<<16|q5(c[1])<<8|q5(c[0]))>>>0,css=c=>`rgb(${c.map(q5).join()})`;
const tones=h=>{const c=rgb(h);return[mix(c,[255,255,255],.72),mix(c,[255,255,240],.34),c,mix(c,[40,0,70],.36),mix(c,[14,0,40],.68)]};
const can=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// Draw flat red, green and blue shapes; get back shaded palette indices (5 tones for each of 3 materials).
function shade(w,h,draw,o={}){
 const g=can(w,h).getContext('2d',{willReadFrequently:true});draw(g,(x0,fn)=>{for(const k of o.wrap?[-w,0,w]:[0]){g.save();g.translate(x0+k,0);fn(g);g.restore()}});
 const d=g.getImageData(0,0,w,h).data,m=new Int8Array(w*h),out=new Uint8Array(w*h);
 for(let i=0;i<w*h;i++){const a=i*4;m[i]=d[a+3]<128?-1:d[a]>=d[a+1]&&d[a]>=d[a+2]?0:d[a+1]>=d[a+2]?1:2}
 for(let X=0;X<w;X++){let dep=0,prev=-1;for(let j=0;j<h;j++){const y=o.flip?h-1-j:j,i=y*w+X,k=m[i];dep=k===prev?dep+1:0;prev=k;if(k<0)continue;
  let s=dep<1?0:dep<3?1:1.4+dep/(o.fall||26);if((X?m[i-1]:k)!==k)s-=1;if((X<w-1?m[i+1]:k)!==k)s+=1.2;if(o.tex)s+=o.tex(X,y,k);
  out[i]=k*5+1+clamp(Math.floor(s+BAY[(y&3)*4+(X&3)]),0,4)}}
 return out}
function toSprite(idx,w,h,cols,line='#0a0818'){const c=can(w+2,h+2),g=c.getContext('2d'),at=(a,b)=>a<0||b<0||a>=w||b>=h?0:idx[b*w+a];
 for(let y=-1;y<=h;y++)for(let X=-1;X<=w;X++){const v=at(X,y);if(v)g.fillStyle=css(cols[v-1]);else if(line&&(at(X-1,y)||at(X+1,y)||at(X,y-1)||at(X,y+1)))g.fillStyle=line;else continue;g.fillRect(X+1,y+1,1,1)}return c}

/* ---- Worlds ---- */
const el=(g,a,b,rx,ry,c,s=0,e=TAU)=>{g.fillStyle=c;g.beginPath();g.ellipse(a,b,rx,ry,0,s,e);g.fill()},bx=(g,a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a,b,w,h)},pl=(g,c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
const RR='#f00',GG='#0f0',BB='#00f',LW=512,FH=170,MH=96,TH=110;
const hatch=(X,y,k)=>k?0:(X+y)%5===0?.9:0;
// Shapes for the backdrops: towers, pagodas, lanterns, bamboo, gates, a figure on a roof, screen stacks.
const tower=(g,X,top,w,H,r,on=.4)=>{bx(g,X,top,w,H-top,RR);for(let y=top+6;y<H-6;y+=9)for(let a=X+4;a<X+w-5;a+=7)if(r()<on)bx(g,a,y,3,5,GG)};
const pagoda=(g,X,top,w,H)=>{let y=top,q=w*.42;bx(g,X-1,y-12,2,12,RR);while(y<H){pl(g,RR,X-q-7,y+5,X-q-9,y+1,X-q*.6,y-3,X+q*.6,y-3,X+q+9,y+1,X+q+7,y+5);bx(g,X-q,y+5,q*2,14,RR);for(let a=-q+3;a<q-3;a+=6)bx(g,X+a,y+9,3,5,GG);y+=19;q+=2.5}};
const lantern=(g,X,y,l,c)=>{bx(g,X,y,1,l,RR);bx(g,X-3,y+l,7,2,RR);el(g,X+.5,y+l+8,6,6.5,c);bx(g,X-5,y+l+7,11,1,RR);bx(g,X-3,y+l+14,7,2,RR);bx(g,X,y+l+16,1,5,c)};
function bamboo(g,X,y,len,w,r){const lean=(r()-.5)*14;for(let d=0;d<len;){const s=11+r()*7|0,a=X+lean*d/len;bx(g,a-w/2,y-d-s,w,s-1,RR);bx(g,a-w/2-1,y-d-1,w+2,1,r()<.35?GG:BB);if(d>len*.3&&r()<.75)for(const k of r()<.5?[1]:[-1,1]){const l=9+r()*13;pl(g,r()<.3?GG:RR,a,y-d-s,a+k*l*.5,y-d-s-5,a+k*l,y-d-s+3,a+k*l*.5,y-d-s-1)}d+=s}}
const torii=(g,X,y,w,H)=>{const q=w/2;pl(g,RR,X-q-9,y-3,X-q*.4,y+1,X+q*.4,y+1,X+q+9,y-3,X+q+6,y+6,X-q-6,y+6);bx(g,X-q-3,y+15,w+6,4,RR);bx(g,X-2,y+6,4,9,GG);for(const s of[-1,1])pl(g,RR,X+s*(q-5)-3,y+5,X+s*(q-5)+3,y+5,X+s*(q-1)+3,H,X+s*(q-1)-3,H);bx(g,X-q-5,y+6,w+10,1,GG)};
const ninja=(g,X,y,s)=>{el(g,X,y-13,3,3,RR);pl(g,RR,X-4,y-10,X+4,y-10,X+3,y-4,X+7,y,X+4,y,X,y-4,X-5,y,X-8,y,X-3,y-5);pl(g,GG,X-s*2,y-11,X-s*11,y-14,X-s*18,y-10,X-s*10,y-11);bx(g,X-1,y-14,4,1,GG);g.strokeStyle=BB;g.lineWidth=1.2;g.beginPath();g.moveTo(X-7,y-4);g.lineTo(X+7,y-17);g.stroke()};
const roof=(g,X,y,w,H)=>{pl(g,RR,X-w/2-8,y+3,X-w/2+4,y-1,X-w*.26,y-15,X+w*.26,y-15,X+w/2-4,y-1,X+w/2+8,y+3,X+w/2+8,y+7,X-w/2-8,y+7);for(let a=-w/2;a<w/2;a+=6)bx(g,X+a,y+5,2,1,BB);bx(g,X-w/2+6,y+7,w-12,H-y,RR);for(let a=-w/2+12;a<w/2-14;a+=13)bx(g,X+a,y+13,7,9,GG)};
// A neon sign: made-up glyphs, a few strokes each.
const sign=(g,X,y,n,r,c)=>{bx(g,X-1,y-1,15,n*13+3,RR);for(let i=0;i<n;i++){const b=y+i*13+1;for(let k=0;k<3;k++)if(r()<.8)bx(g,X+2,b+1+k*4,9,2,c);for(const a of[2,6,9])if(r()<.55)bx(g,X+a,b+1+(r()*4|0),2,7,c)}};
const stall=(g,w,H,r)=>{bx(g,0,H-34,3,34,RR);bx(g,w-3,H-34,3,34,RR);bx(g,0,H-14,w,14,RR);for(let a=-4;a<w+4;a+=8)pl(g,(a/8&1)?GG:RR,a+3,H-46,a+11,H-46,a+8,H-32,a,H-32);for(let a=6;a<w-6;a+=9)el(g,a,H-16,3.4,2.6,r()<.5?BB:RR);lantern(g,w-9,H-33,2,GG)};
const each=(rep,r,from,gap,var_,fn)=>{for(let i=from;i<LW;i+=gap+r()*var_){const s=r()*1e9|0;rep(i,g=>fn(g,rngOf(s)))}};
// Pink is only ever part of a sunset, next to orange. sun: top, bottom and, for an eclipse, the colour of its core.
const WORLDS=[
 {sky:['#0a0630','#4a1a70','#ff8440'],far:['#0c0634','#5a3cd8'],mid:['#080424','#2e1c8c'],top:['#080424','#2a1a80'],glow:'#ffdca0',alt:'#ff9a4a',fl:['#0c0834','#3a28b0'],fg:'#ff9a5a',sun:['#ffc85a','#ff3c8c'],curt:.8,
  farD(g,rep,r){each(rep,r,0,30,22,(g,r)=>{const w=24+r()*22|0,t=16+r()*90|0;if(r()<.28){pagoda(g,w/2,t+30,w+4,FH);return}tower(g,0,t,w,FH,r);if(r()<.5){bx(g,w/2|0,t-18,2,18,RR);bx(g,(w/2|0)-3,t-10,8,1,RR)}else bx(g,4,t-6,w-8,6,RR)})},
  midD(g,rep,r){each(rep,r,10,54,40,(g,r)=>{if(r()<.55){bx(g,0,0,3,MH,RR);sign(g,4,10+r()*20|0,3+r()*2|0,r,r()<.5?GG:BB)}else{bx(g,6,44,3,52,RR);bx(g,30,44,3,52,RR);bx(g,0,18,40,28,RR);pl(g,GG,4,40,14,22,36,22,26,40)}})},
  topD(g,rep,r){for(const[y,s]of[[6,20],[16,30],[30,24]]){g.strokeStyle=RR;g.lineWidth=2;g.beginPath();for(let X=0;X<=LW;X+=4)g.lineTo(X,y+Math.pow(Math.sin(X/LW*Math.PI*4),2)*s);g.stroke()}bx(g,0,0,LW,5,RR);each(rep,r,14,46,40,(g,r)=>lantern(g,0,4,14+r()*46|0,r()<.5?GG:BB))},
  floor(X,y){const a=X%32,b=y%32;return a<2||b<2?14:a<4||b<4?5:((X>>5)+(y>>5))&1?2:0}},
 {sky:['#080a34','#14588c','#2ed0c0'],far:['#08062c','#148888'],mid:['#060422','#125070'],top:['#060422','#103f60'],glow:'#dcfff8',alt:'#b48cff',fl:['#080834','#14547c'],fg:'#5ce8d8',curt:.6,
  farD(g,rep,r){each(rep,r,0,17,20,(g,r)=>bamboo(g,0,FH,95+r()*75,4+r()*4|0,r));bx(g,0,FH-10,LW,10,RR)},
  midD(g,rep,r){each(rep,r,0,34,46,(g,r)=>{if(r()<.3){bx(g,-3,MH-20,6,20,RR);bx(g,-7,MH-34,14,12,RR);bx(g,-4,MH-31,8,6,GG);pl(g,RR,-13,MH-33,0,MH-44,13,MH-33)}else bamboo(g,0,MH,50+r()*44,6+r()*3|0,r)});bx(g,0,MH-6,LW,6,RR)},
  topD(g,rep,r){bx(g,0,0,LW,5,RR);each(rep,r,0,9,9,(g,r)=>{const l=16+r()*34,k=r()<.5?-1:1;pl(g,r()<.16?GG:RR,-3,0,3,0,k*(6+r()*8),l,k*3,l*.5)})},
  floor(X,y){const a=X-64,b=y-64,d=Math.hypot(a,b);return d<15?14:Math.floor(d/7)%2?5:0}},
 {sky:['#060a34','#1c40b8','#6c9cff'],far:['#080a38','#3c64e0'],mid:['#050626','#1c389c'],top:['#050626','#1a3088'],glow:'#eef2ff',alt:'#8a56ff',fl:['#080a38','#2448b8'],fg:'#6c94ff',curt:.7,
  farD(g,rep,r){rep(150,g=>{el(g,0,58,52,52,GG);el(g,-14,44,12,10,BB);el(g,18,70,9,8,BB);el(g,6,34,5,4,BB)});each(rep,r,0,40,30,(g,r)=>{const w=30+r()*24|0,t=74+r()*56|0;if(r()<.45)pagoda(g,w/2,t,w,FH);else tower(g,0,t,w,FH,r,.25)})},
  midD(g,rep,r){each(rep,r,20,96,30,(g,r)=>{const w=70+r()*34,y=50+r()*16|0;roof(g,0,y,w,MH);if(r()<.6)ninja(g,(r()-.5)*w*.3|0,y-14,r()<.5?-1:1)});bx(g,0,MH-5,LW,5,RR)},
  topD(g,rep,r){bx(g,0,0,LW,5,RR);each(rep,r,0,16,24,(g,r)=>{const l=20+r()*70,s=5+r()*7;pl(g,r()<.25?BB:RR,-s,0,s,0,s*.2,l,-s*.5,l*.45)})},
  floor(X,y){for(let j=2;j>-2;j--){const n=(y>>4)+j,o=(n&1)*16,d=Math.hypot(X-Math.round((X-o)/32)*32-o,y-n*16);if(d<16)return d>13.5?13:d>10?1:d>7?6:2}return 1}},
 {sky:['#10062c','#4a1f8c','#ffb84a'],far:['#0c0424','#7a44d0'],mid:['#080318','#3c2080'],top:['#080318','#341c70'],glow:'#ffe2a0',alt:'#4a98ff',fl:['#10062c','#4a2898'],fg:'#ffc45a',sun:['#ffe08a','#ff4c80'],curt:.8,
  farD(g,rep,r){each(rep,r,0,36,22,(g,r)=>{const w=30+r()*22|0,t=24+r()*80|0;tower(g,0,t,w,FH,r,.25);if(r()<.75)sign(g,r()<.5?-9:w-6,t+8,3+r()*4|0,r,r()<.6?GG:BB)})},
  midD(g,rep,r){each(rep,r,0,62,26,(g,r)=>{stall(g,38+r()*16|0,MH,r);if(r()<.5)sign(g,-16,MH-62,4,r,BB)})},
  topD(g,rep,r){bx(g,0,0,LW,4,RR);g.strokeStyle=RR;g.lineWidth=1.5;g.beginPath();for(let X=0;X<=LW;X+=4)g.lineTo(X,8+Math.pow(Math.sin(X/64*Math.PI),2)*14);g.stroke();for(let X=16;X<LW;X+=16)if(X%64)lantern(g,X,7+Math.pow(Math.sin(X/64*Math.PI),2)*14|0,3,X%32?GG:BB)},
  floor(X,y){const d=Math.max(Math.abs(X%64-32),Math.abs(y%64-32));return(d>>2)%2?d<8?14:5:0}},
 {sky:['#04020c','#24124c','#8a5cf0'],far:['#05020f','#6c48c8'],mid:['#030108','#2a1660'],top:['#030108','#221250'],glow:'#dccbff',alt:'#4a98ff',fl:['#06030f','#34206c'],fg:'#b48cff',curt:.8,sun:['#dccbff','#6a3ae0','#07030f'],tunnel:true,
  farD(g,rep,r){each(rep,r,60,128,1,(g,r)=>{torii(g,0,52,84,FH);torii(g,0,92,44,FH)})},
  midD(g,rep,r){each(rep,r,0,44,34,(g,r)=>{if(r()<.5)torii(g,0,28+r()*26,34+r()*10,MH);else{bx(g,-1,40,3,56,RR);bx(g,-8,40,17,2,RR);lantern(g,-7,42,3,GG);lantern(g,7,42,6,BB)}})},topD(){},
  floor(X,y){const a=X%32,b=y%32;return a+b<30&&a+b>24||a+b>56?14:(X>>5^y>>5)&1?5:0}}];
const ppu={w:0,h:0,world:-1,parts:[],mos:0,wave:0,ring:9,px:1,ox:0,oy:0,cam:0,ang:0,tilt:0};
function world(k){
 if(ppu.world===k)return;ppu.world=k;const D=WORLDS[k],r=rngOf(k*77+9);
 ppu.far=shade(LW,FH,(g,rep)=>D.farD(g,rep,r),{wrap:1,tex:hatch,fall:9});ppu.mid=shade(LW,MH,(g,rep)=>D.midD(g,rep,r),{wrap:1,tex:hatch,fall:7});ppu.top=shade(LW,TH,(g,rep)=>D.topD(g,rep,r),{wrap:1,tex:hatch,flip:1,fall:7});
 ppu.tile=Uint8Array.from({length:16384},(_,i)=>clamp(Math.floor(D.floor(i&127,i>>7)),0,15));
 const lad=(d,l)=>[0,1,2,3,4].map(i=>mix(rgb(l),rgb(d),i/4)),glow=tones(D.glow),alt=tones(D.alt);
 ppu.base=[];[D.far,D.mid,D.top].forEach((c,L)=>[...lad(...c),...glow.map(v=>mix(v,rgb(c[0]),.08*L)),...alt.map(v=>mix(v,rgb(c[0]),.25))].forEach((v,i)=>ppu.base[L*16+1+i]=[v,i>4&&i<10]));
 ppu.fl=[...Array.from({length:8},(_,i)=>mix(rgb(D.fl[0]),rgb(D.fl[1]),i/7)),...Array.from({length:8},(_,i)=>mix(rgb(D.fl[1]),rgb(D.fg),Math.abs(4-i)/4))];
 ppu.sky=D.sky.map(rgb);ppu.D=D;ppu.parts=[]}
// Overdrive floods the backdrop with your blue; the alarm turns it red.
const PAL=new Uint32Array(256);
function burst(X,y,hex,n,s=1){if(duo&&duo.turned){X=W-X;y=H-y}if(calm)n>>=2;const c=pack(tones(hex)[1]),a=X/2+ppu.ox,b=y/2+ppu.oy;for(let i=0;i<n&&ppu.parts.length<420;i++){const t=Math.random()*TAU,v=(30+Math.random()*120)*s;ppu.parts.push({x:a,y:b,vx:Math.cos(t)*v,vy:Math.sin(t)*v,l:1+Math.random()*1.4,c})}}
function backdrop(dt){
 const{w,h,D,buf,far,mid,top:tp,tile,sky}=ppu;if(!w||!D)return;
 const b=beat()/2,fr=b-Math.floor(b),pulse=Math.exp(-fr*4.5)*(M.lvl||!ac?1:.4),k=ppu.world,T=time,calmK=calm?.3:1,F=fever?1:0;
 ppu.heat=(ppu.heat||0)+((F||heat*.6)-(ppu.heat||0))*dt*3;const H1=ppu.heat*calmK,rot=F?calm?.5:.55+.25*Math.sin(T*5):0,al=duo?0:panic[0].k*(.4+.4*panic[0].p),tw=c=>{if(rot){const l=c[0]*.35+c[1]*.4+c[2]*.35;c=mix(c,[l*.3,l*.75,Math.min(255,l*1.9+16)],rot)}if(al>.01){const l=c[0]*.35+c[1]*.5+c[2]*.3;c=mix(c,[Math.min(255,l*1.5+26*panic[0].p),l*.16,l*.14],al)}return c};
 ppu.wave=Math.max(0,ppu.wave-dt*8);ppu.cam+=dt*(26+M.lvl*9+H1*60)*calmK;ppu.tilt+=((pad.x/W-.5)*.7-ppu.tilt)*dt*3;ppu.ang+=dt*(k===4?.16:.03)*calmK;
 for(const i in ppu.base){const[c,g]=ppu.base[i];PAL[i]=pack(tw(g?c.map(v=>v*(.72+.5*pulse*calmK+.12)):c.map(v=>v*(.94+.14*pulse*calmK))))}
 const hy=Math.floor(h*.6),fog=tw(mix(sky[2],[255,255,255],.1*pulse)),cyc=calm?0:Math.floor(b*2);
 for(let i=0;i<16;i++){const c=tw(i<8?ppu.fl[i]:ppu.fl[8+(i-8+cyc&7)]);for(let L=0;L<4;L++)PAL[64+L*16+i]=pack(mix(c,fog,L*.3));PAL[128+i]=pack(mix(c,[255,255,255],.2*calmK))}
 // sky gradient changes on every scanline, dithered
 const cu=ppu.curt,S0=pack(tw(sky[0])),S1=pack(tw(sky[1])),S2=pack(tw(mix(sky[2],[255,255,255],.12*pulse))),rq=ppu.rq,ra=ppu.ra;
 for(let X=0;X<w;X++){const o=ppu.rain[X];if(o){rq[X]=o[0]+T*o[1]*calmK*(1+H1)|0;ra[X]=o[2]}}
 const cA=D.curt*(1+H1),C1=pack(tw(rgb(D.glow)));
 if(cA)for(let X=0;X<w;X++){const s=M.spec[Math.min(31,Math.abs(X/w-.5)*2*26|0)];const z=Math.abs((X+(T*30*calmK|0))%26-13)/13;cu[X]=hy*.72-s*130*cA*(.35+z)-H1*30}
 const px=pad.x*.06,o1=Math.floor(T*4*calmK+px),o2=Math.floor(T*11*calmK+px*2.2),o3=Math.floor(T*18*calmK+px*4),hop=Math.round(pulse*2.4*calmK*(M.lvl>0?1:0)),wv=ppu.wave+H1*1.6;
 const an=ppu.ang+ppu.tilt,sa=Math.sin(an),ca=Math.cos(an),half=w>>1,cx=Math.sin(ppu.ang)*0+ppu.cam*0,cz=ppu.cam,ringD=calm?-99:Math.pow(1-fr,2)*620,tun=D.tunnel?Math.floor(hy*.34):0;
 const sr=D.sun?Math.min(w*.34,h*.17)+pulse*3*calmK:0,sy=hy*.62|0,sx=half-(pad.x/W-.5)*14,SU=D.sun?D.sun.map(rgb):[],SK=SU[2]?pack(tw(SU[2])):0;let i=0;
 const plane=(y,p)=>{const d=40*170/p,s=d/170,lev=d>60&&Math.abs(d-ringD)<3+d*.06?4:-1;let u=d*sa-half*s*ca,v=cz+d*ca+half*s*sa;const du=s*ca,dv=-s*sa,fg=Math.min(3,d/190),by=(y&3)*4;for(let X=0;X<w;X++){const L=lev>0?4:Math.min(3,fg+BAY[by+(X&3)]-.5|0);buf[i++]=PAL[64+L*16+tile[(v&127)<<7|u&127]];u+=du;v+=dv}};
 for(let y=0;y<h;y++){
  if(y>=hy){plane(y,y-hy+1);continue}if(y<tun){plane(y,tun-y);continue}
  let s0=0,s1=0,s2=0,s3=0,SC=0;const dy=y-sy;if(sr&&Math.abs(dy)<sr&&!(dy>-sr*.1&&(dy+sr*.1+T*3*calmK)%(sr*.21)<(dy/sr+.1)*sr*.12)){const q=Math.sqrt(sr*sr-dy*dy);s0=sx-q;s1=sx+q;SC=pack(tw(mix(SU[0],SU[1],clamp((dy+sr)/(sr*1.9),0,1))));if(SU[2]&&Math.abs(dy)<sr*.86){const e=Math.sqrt(sr*sr*.74-dy*dy);s2=sx-e;s3=sx+e}}
  const sw=Math.round(Math.sin(y*.09+T*5)*wv),fy=y-hy+FH,my=Math.min(MH-1,y-hy+MH+hop),f0=fy*LW,m0=my*LW,t0=y*LW,wob=0;
  for(let X=0;X<w;X++){let v;
   if(y<TH&&(v=tp[t0+(X+o3+sw&511)])){buf[i++]=PAL[32+v];continue}
   if(my>=0&&(v=mid[m0+(X+o2+sw&511)])){buf[i++]=PAL[16+v];continue}
   if(fy>=0&&(v=far[f0+(X+o1+sw&511)])){buf[i++]=PAL[v];continue}
   if(X>=s0&&X<s1){buf[i++]=X>=s2&&X<s3?SK:SC;continue}
   const rz=y-rq[X]&127,tt=(y+wob)/hy*1.9+(rz>92?(rz-92)*ra[X]:0)+(y>cu[X]?.5:0),ti=tt|0,on=tt-ti>BAY[(y&3)*4+(X&3)]?1:0,lv=ti+on;
   buf[i++]=y>cu[X]&&y<cu[X]+3?C1:lv<=0?S0:lv===1?S1:S2}}
 // drifting motes in the style of each world
 const amb=calm?14:70;while(ppu.parts.filter(p=>p.a).length<amb)ppu.parts.push({a:1,x:Math.random()*w,y:Math.random()*h,vx:0,vy:0,l:9,z:.4+Math.random(),c:pack(tones(Math.random()<.6?D.glow:D.alt)[1])});
 for(const p of ppu.parts){
  if(p.a){const kick=1+pulse*3*calmK;if(k===4){p.x+=(p.x-half)*p.z*dt*.5*kick;p.y+=(p.y-hy*.7)*p.z*dt*.5*kick;if(p.x<0||p.x>w||p.y<0||p.y>h){p.x=half+(Math.random()-.5)*60;p.y=hy*.7+(Math.random()-.5)*60}}
   else{p.y+=(k===2?22:-16)*p.z*dt*kick;p.x+=Math.sin(T+p.z*20)*12*dt;if(p.y<0)p.y=h-1;if(p.y>=h)p.y=0;if(p.x<0)p.x=w-1;if(p.x>=w)p.x=0}}
  else{p.l-=dt;p.vx*=1-dt*.9;p.vy=p.vy*(1-dt*.9)+(k===2?26:-22)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
  const a=p.x|0,b=p.y|0;if(a>0&&b>0&&a<w-1&&b<h-1){const j=b*w+a;buf[j]=p.c;if(p.a?p.z>1.1:p.l>.5){buf[j+1]=buf[j+w]=buf[j+w+1]=p.c}}}
 ppu.parts=ppu.parts.filter(p=>p.l>0);
 ppu.g.putImageData(ppu.img,0,0);if(ppu.mos>1)mosaic(ppu.g,ppu.c,ppu.mos)}
const mosC=can(1,1);
function mosaic(g,c,m){m=Math.round(m);const a=Math.ceil(c.width/m),b=Math.ceil(c.height/m);mosC.width=a;mosC.height=b;const q=mosC.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(c,0,0,a*m,b*m,0,0,a,b);g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;g.drawImage(mosC,0,0,a,b,0,0,a*m,b*m);g.restore()}

/* ---- Sprites ---- */
const cache=new Map,spr=(k,f)=>{let c=cache.get(k);if(!c)cache.set(k,c=f());return c};
const FNT={0:'757',1:'262',2:'n',T:'',N:''},GLY={0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,3,1,7],4:[5,5,7,1,1],5:[7,4,7,1,7],6:[7,4,7,5,7],7:[7,1,1,2,2],8:[7,5,7,5,7],9:[7,5,7,1,7],T:[7,2,2,2,2],N:[5,7,7,7,5]};
function tiny(g,s,X,y,c,out){s=String(s);for(const[dx,dy,k]of out?[[-1,0,out],[1,0,out],[0,-1,out],[0,1,out],[0,0,c]]:[[0,0,c]]){g.fillStyle=k;[...s].forEach((ch,n)=>GLY[ch].forEach((r,j)=>{for(let i=0;i<3;i++)if(r>>2-i&1)g.fillRect(X+n*4+i+dx,y+j+dy,1,1)}))}}
function icon16(p,col,big){const c=can(16,16),g=c.getContext('2d',{willReadFrequently:true});g.scale(16/24,16/24);g.lineWidth=3.1;g.lineCap=g.lineJoin='round';g.stroke(typeof p==='string'?new Path2D(p):p);if(big)g.fill(new Path2D(p));const d=g.getImageData(0,0,16,16);const q=rgb(col);for(let i=0;i<1024;i+=4){const on=d.data[i+3]>105;d.data[i]=q[0];d.data[i+1]=q[1];d.data[i+2]=q[2];d.data[i+3]=on?255:0}g.putImageData(d,0,0);return c}
const icon=(p,col='#140c28',big)=>`<img class="i" alt="" src="${spr('i'+p+col+big,()=>icon16(p,col,big).toDataURL())}">`;
// The rival's bricks are lit round the edge and black inside.
const HOLLOW=new Set(['#9a66ff','#b48cff','#7a46f0']);
const tint=b=>b.kind==='tnt'?'#e0281c':b.kind==='iron'?'#8890a8':b.kind==='turret'?'#7888a0':b.kind==='boss'?LILA:hueOf(b);
function brickSpr(k,col,kind,lit){return spr(['b',k,col,kind,lit].join(),()=>{
 const w=31,h=14,c=can(w,h),g=c.getContext('2d'),dark=kind==='brick'&&HOLLOW.has(col);let t=tones(col);if(lit)t=t.map(v=>mix(v,[255,255,255],.42));t=t.map(css);const px=(X,y,i)=>{g.fillStyle=t[clamp(i,0,4)];g.fillRect(X,y,1,1)};
 g.fillStyle='#0a0818';g.fillRect(1,0,w-2,h);g.fillRect(0,1,w,h-2);
 for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++){
  // flat ink: a white slash of light, a halftone shadow, hard edges
  let s=2;const z=X+y*1.6;if(kind==='brick'){if(z>8&&z<13||z>15&&z<17)s=0;else if(z>30){const q=(z-30)/16;s=(X+(y>>1&1)*2)%4<q*3&&y%2?3:2}if(k===1&&(X*2+y*y)%13===0||k===3&&y%3===0||k===4&&(X+y)%6===0)s=Math.max(s,3);if(k===2&&(X===15||X===16&&y<7))s=3}else s=1.6+(y-3)/6+(BAY[(y&3)*4+(X&3)]-.5)*.9;
  s=Math.round(s);if(y===1||X===1)s=kind==='brick'?1:0;else if(y===2&&X<w-3&&kind!=='brick')s=1;else if(y===h-2||X===w-2)s=4;else if(y===h-3)s=3;px(X,y,s)
  if(dark&&X>2&&X<w-3&&y>2&&y<h-3){g.fillStyle=lit?'#4a2c90':z>9&&z<13||z>15&&z<17?'#5a38a8':z>30&&(X+y)%2?'#1c0f3c':'#0b0518';g.fillRect(X,y,1,1)}}
 if(kind==='tnt'){g.fillStyle='#ffffff';g.fillRect(4,4,23,7);tiny(g,'TNT',10,5,'#a80c08')}
 if(kind==='iron'){for(const a of[4,w-6])for(const b of[3,h-5]){g.fillStyle='#303448';g.fillRect(a,b,2,2);g.fillStyle='#d8e0f0';g.fillRect(a,b,1,1)}g.fillStyle='#485068';for(let a=9;a<22;a+=3)g.fillRect(a,5,1,4)}
 if(kind==='turret'){g.fillStyle='#202438';g.fillRect(9,3,13,8);g.fillStyle='#485470';g.fillRect(10,3,11,1);g.fillRect(12,10,7,3);g.fillStyle='#0a0818';g.fillRect(14,9,3,4);for(const a of[3,23])for(let i=0;i<5;i++)for(let j=0;j<7;j++){g.fillStyle=(i+j)%4<2?'#f8c020':'#181c28';g.fillRect(a+i,4+j,1,1)}}
 return c})}
const LIGHTS=(()=>{const r=rngOf(99);return Array.from({length:34},()=>[5+r()*88|0,5+r()*49|0,1+r()*4|0,r()*8|0])})();
// A throwing star: four points, turning.
function star(g,X,y,r,a,c,edge='#fff'){for(const[k,z]of[[INK,1.6],[edge,0],[c,-r*.3]]){g.fillStyle=k;g.beginPath();for(let i=0;i<8;i++){const q=a+i*Math.PI/4+(i%2?.18:0),l=(i%2?r*.36:r)+z;g.lineTo(X+Math.cos(q)*l,y+Math.sin(q)*l)}g.fill()}disc(g,X,y,Math.max(1,r*.18)|0,INK)}
function blade(g,a,b,c,d,w,k){const L=Math.hypot(c-a,d-b)||1,u=-(d-b)/L*w,s=(c-a)/L*w,m=(a+c)/2,n=(b+d)/2;g.fillStyle=k;g.beginPath();g.moveTo(a,b);g.lineTo(m+u,n+s);g.lineTo(c,d);g.lineTo(m-u,n-s);g.fill()}
function disc(g,X,y,r,c){g.fillStyle=c;X|=0;y|=0;r|=0;for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j+r*.8));g.fillRect(X-w,y+j,w*2+1,1)}}
function ringPx(g,X,y,r,c){g.fillStyle=c;const n=Math.max(8,r*4|0);for(let i=0;i<n;i++)g.fillRect(X+Math.cos(i/n*TAU)*r|0,y+Math.sin(i/n*TAU)*r|0,1,1)}
function linePx(g,a,b,c,d,col,w=1){g.fillStyle=col;const n=Math.max(Math.abs(c-a),Math.abs(d-b),1);for(let i=0;i<=n;i++)g.fillRect(Math.round(a+(c-a)*i/n),Math.round(b+(d-b)*i/n),w,w)}
// The paddle: a plain Pong bar. White with a faint glow on its own, otherwise lit left to right in the neon
// colours of the worn modules. A power-up lights it from the middle and shrinks back as its time runs out.
let lamp={a:[255,255,255],b:[255,255,255],p:[255,255,255],f:0,on:0};
function paddle(g,dt){
 const me=duo&&duo.s[duo.turned];if(me&&me.out)return;
 const act=G.mods,u=G.power,A=me?me.flash>0?[255,255,255]:rgb(SEAT[me.i]):act[0]?rgb(POW[act[0]].c):[255,255,255],B=me?A:act[1]?rgb(POW[act[1]].c):A,q=me&&me.flash>0?1:Math.min(1,dt*9);
 if(u)lamp.p=rgb(POW[u.id].c);lamp.f+=((u&&!(u.left<4&&Math.floor(u.left*5)&1)?(act.length?.78:1.15)*(.25+.75*u.left/HOLD):0)-lamp.f)*Math.min(1,dt*16);
 lamp.a=mix(lamp.a,A,q);lamp.b=mix(lamp.b,B,q);lamp.on+=((act.length||u?1:0)-lamp.on)*q;
 const w=P(pad.w),h=7,L=P(pad.x)-(w>>1),y=P(padY())+(pad.bob>0?Math.round(Math.sin(pad.bob/.15*Math.PI)*2):0),pul=calm?.4:Math.exp(-(beat()%1)*4),dim=pad.hurt&&Math.floor(time*16)&1?.45:1;
 const col=t=>mix(mix(lamp.a,lamp.b,clamp(t*1.5-.25,0,1)),lamp.p,clamp((lamp.f-Math.abs(t-.5)*2)/.14,0,1)),k=(.05+.075*lamp.on+(fever?.04:0))*(1+pul*.6)*dim,gl=g.createLinearGradient(L,0,L+w,0);
 for(let i=0;i<=12;i++)gl.addColorStop(i/12,css(col(i/12)));
 g.globalCompositeOperation='lighter';g.fillStyle=gl;g.globalAlpha=k;for(const r of[9,7,5,3,2,1]){g.fillRect(L-r,y-r+1,w+r*2,h+r*2-2);g.fillRect(L-r+1,y-r,w+r*2-2,h+r*2)}
 g.globalCompositeOperation='source-over';g.globalAlpha=dim;
 for(let i=0;i<w;i+=3){const c=col((i+1)/w);bx(g,L+i,y,Math.min(3,w-i),h,css(c));if(i&&i<w-3)bx(g,L+i,y+2,Math.min(3,w-3-i),h-4,css(me&&me.i?rgb(COAL):mix(c,[255,255,255],.55)))}
 g.globalAlpha=1}
// Lettering: every letter is a few swipes of a laser katana. Each swipe is x0,y0,x1,y1, then a control point if it
// curves, in a box one unit high. The first number of a letter is its width.
const CUTS={A:[.8,[0,1.02,.46,-.02],[.4,-.04,.8,1.04],[.1,.68,.76,.6]],B:[.68,[.1,-.02,.06,1.02],[0,.04,.08,.5,1.16,.18],[.06,.48,-.02,.98,1.34,.72]],
C:[.7,[.72,.06,.74,.92,-.6,.52]],D:[.7,[.1,-.02,.06,1.02],[-.02,.04,-.02,.98,1.42,.46]],E:[.64,[.1,-.02,.06,1.02],[.02,.05,.68,0],[.06,.52,.56,.46],[-.02,.98,.68,.92]],
F:[.62,[.1,-.02,.04,1.06],[.02,.05,.7,0],[.06,.52,.56,.46]],G:[.74,[.72,.08,.66,.92,-.62,.54],[.36,.58,.8,.52],[.7,.5,.66,1.04]],H:[.7,[.1,-.02,.04,1.04],[.68,-.04,.62,1.04],[-.02,.55,.74,.46]],
I:[.18,[.13,-.02,.07,1.04]],J:[.56,[.54,-.02,.5,.74],[.54,.62,-.02,.74,.36,1.3]],K:[.7,[.1,-.02,.05,1.04],[.72,-.04,.04,.6],[.18,.42,.74,1.05]],L:[.6,[.1,-.02,.06,1.02],[-.02,.98,.64,.92]],
M:[.88,[.04,1.04,.12,-.02],[.1,-.03,.46,.74],[.4,.74,.8,-.04],[.78,-.02,.82,1.05]],N:[.72,[.05,1.04,.09,-.02],[.06,-.03,.66,1.04],[.64,1.02,.7,-.05]],O:[.84,[.46,-.02,.3,1.02,-.5,.52],[.28,1.02,.44,-.03,1.28,.5]],
P:[.66,[.1,-.02,.04,1.06],[-.02,.04,.04,.6,1.4,.2]],Q:[.86,[.46,-.02,.3,1.02,-.5,.52],[.28,1.02,.44,-.03,1.28,.5],[.38,.66,.78,1.1]],R:[.7,[.1,-.02,.04,1.06],[-.02,.04,.04,.56,1.4,.2],[.2,.5,.74,1.05]],
S:[.68,[.72,.02,.02,.32],[.02,.24,.68,.76],[.7,.68,-.04,.99]],T:[.72,[-.02,.06,.78,-.01],[.4,0,.33,1.07]],U:[.7,[.08,-.02,.38,1.02,-.04,.98],[.32,1.02,.7,-.05,.72,.98]],V:[.72,[0,-.02,.36,1.03],[.3,1.03,.76,-.05]],
W:[1,[0,-.02,.24,1.03],[.2,1.03,.52,.24],[.48,.24,.7,1.03],[.66,1.03,1.02,-.05]],X:[.72,[0,-.02,.74,1.05],[.74,-.03,-.03,1.05]],Y:[.7,[0,-.02,.38,.54],[.76,-.05,.26,1.07]],Z:[.7,[.02,.06,.72,0],[.7,0,0,.98],[-.02,.98,.76,.92]],
0:[.74,[.4,-.02,.26,1.02,-.44,.52],[.24,1.02,.38,-.03,1.12,.5]],1:[.34,[0,.26,.32,-.02],[.28,-.02,.21,1.05]],2:[.62,[.02,.2,.52,.5,.92,-.42],[.56,.4,-.02,.98],[-.02,.98,.7,.92]],3:[.7,[.04,.05,.64,0],[.62,0,.2,.46],[.18,.42,0,.99,1.3,.62]],
4:[.68,[.48,-.03,0,.68],[-.02,.68,.74,.61],[.54,.32,.47,1.06]],5:[.64,[.12,.04,.68,0],[.14,0,.07,.5],[.03,.46,-.02,.99,1.36,.64]],6:[.72,[.56,-.03,.24,1.02,-.44,.66],[.24,1.02,.06,.58,1.26,.6]],7:[.62,[-.02,.05,.68,0],[.66,0,.16,1.06]],
8:[.76,[.5,.02,.24,.5,-.3,.18],[.4,0,.3,.5,1.1,.24],[.34,.46,.24,1.02,-.5,.78],[.26,.46,.22,1.02,1.2,.72]],9:[.66,[.38,-.02,.58,.42,-.64,.42],[.36,-.02,.06,1.04,1.1,.34]],':':[.22,[0,.34,.24,.26],[-.04,.86,.2,.78]],'-':[.42,[-.02,.56,.46,.48]]};
const swipesOf=(s,z)=>spr(['sw',s,z].join(),()=>{let X=0,h0=7;const L=[];for(const c of s)h0=h0*31+c.charCodeAt(0)|0;const r=rngOf(h0),P2=(x,y)=>[X+x*z+(1-y)*z*.2,y*z];
 for(const ch of s){if(ch===' '){X+=z*.42;continue}const[w,...C]=CUTS[ch]||CUTS['-'];for(const q of C){const a=P2(q[0],q[1]),b=P2(q[2],q[3]);L.push([...a,...b,...(q.length>4?P2(q[4],q[5]):[(a[0]+b[0])/2+(r()-.5)*z*.07,(a[1]+b[1])/2+(r()-.5)*z*.07]),.85+r()*.35])}X+=(w+.2)*z}
 L.w=X;if(z>=26&&s.length>2)L.push([-z*.3,z*1.36,X+z*.35,z*1.16,X*.55,z*1.2,.55]);return L});
// One swipe, drawn as far as e (0 to 1): thin where the blade enters, widest past the middle, needle sharp at the tip.
function swipe(g,q,e,w,k){const A=[],B=[],n=10;for(let i=0;i<=n;i++){const u=i/n,t=u*e,m=1-t,X=m*m*q[0]+2*m*t*q[4]+t*t*q[2],y=m*m*q[1]+2*m*t*q[5]+t*t*q[3],a=2*m*(q[4]-q[0])+2*t*(q[2]-q[4]),b=2*m*(q[5]-q[1])+2*t*(q[3]-q[5]),l=Math.hypot(a,b)||1,z=w*q[6]*(u<.45?.5+u*1.1:1-Math.pow((u-.45)/.55,2.6));A.push([X-b/l*z,y+a/l*z]);B.push([X+b/l*z*.8,y-a/l*z*.8])}
 g.fillStyle=k;g.beginPath();for(const[a,b]of A)g.lineTo(a,b);for(const[a,b]of B.reverse())g.lineTo(a,b);g.fill()}
// Draw a word centred on X,y. t is the time since its first swipe; each cut lands a moment after the last.
// p: the rival's purple; black inside where the cuts are thick enough to show it. bold: how much thicker than usual the cuts are.
function slashWord(g,s,z,X,y,t=9,p=0,bold=1){
 const L=swipesOf(s,z),gap=Math.min(.035,.42/L.length),w=Math.max(1.5,z*.075)*bold,on=L.map((q,i)=>clamp((t-i*gap)/.08,0,1));if(t>L.length*gap+.1&&t<9){const c=word(s,z,p,bold);g.drawImage(c,Math.round(X-c.width/2),Math.round(y-c.height/2));return}
 g.save();g.translate(X-L.w/2,y-z/2);
 for(const[o,k,a]of p?[[z*.16+1.5,'#8a56ff',.34],[z*.05+1.5,INK,1],[z*.025+.7,bold>1?'#dccbff':VIO,1],[0,bold>1?LILA:'#c9acff',1],[-w*.42,bold>1?COAL:'#dccbff',1]]:[[z*.16+1.5,BLUE,.32],[z*.05+1.5,INK,1],[z*.025+.7,'#1a4ae0',1],[0,'#3c9cff',1],[-w*.52,'#ffffff',1]]){g.globalAlpha=a;L.forEach((q,i)=>{if(on[i])swipe(g,q,on[i],w+o/q[6]*(o>0?1:q[6]),k)})}
 g.globalAlpha=1;L.forEach((q,i)=>{const e=on[i];if(e>0&&e<1){const m=1-e,a=m*m*q[0]+2*m*e*q[4]+e*e*q[2],b=m*m*q[1]+2*m*e*q[5]+e*e*q[3];blade(g,a-z*.3,b,a+z*.3,b,1.4,'#fff');blade(g,a,b-z*.3,a,b+z*.3,1.4,'#fff')}});g.restore()}
const word=(s,z,p=0,bold=1)=>spr(['w',s,z,p,bold].join(),()=>{const L=swipesOf(s,z),c=can(Math.ceil(L.w+z*.9),Math.ceil(z*1.9));slashWord(c.getContext('2d'),s,z,c.width/2,c.height/2,9,p,bold);return c});
let fontOk=0;if(document.fonts)Promise.allSettled(['"Jersey 25"','DotGothic16'].map(f=>document.fonts.load('30px '+f)).concat(document.fonts.load('16px DotGothic16','警告'))).then(()=>{fontOk=1});
let banner=null;const shout=(s,hold=.5)=>{if(!G.demo)banner={s,t:0,hold}};
// Overdrive cut-in: play freezes, a katana leaves its scabbard in a slit of light, then the whole wall is cut.
function cutIn(g,w,h){
 const t=cutin.t,o=Math.min(1,t/.09),out=t>.6?(t-.6)/.15:0,cy=h*.42,cs=[BLUE,'#1a3ac8','#ffffff'];g.fillStyle=INK+'d8';g.fillRect(0,0,w,h);
 for(let i=0;i<34;i++){const q=i*71%97/97,l=w*(.2+q*.5),X=(i*53%89/89*w*1.8+t*w*(4+q*5))%(w*1.8)-w*.5;bx(g,X|0,i*h/34|0,l|0,1+(i%3===0),cs[i%3])}
 g.save();g.translate(w/2+out*w*1.3-(1-o)*w,cy);g.rotate(-.16);const Z=34*(1-out);pl(g,INK,-w,-Z-6,w,-Z-10,w,Z+8,-w,Z+4);pl(g,'#fff',-w,-Z-3,w,-Z-7,w,Z+5,-w,Z+1);pl(g,BLUE,-w,-Z-1,w,-Z-5,w,Z+3,-w,Z-1);pl(g,INK,-w,-Z+2,w,-Z-2,w,Z,-w,Z-4);
 for(let i=0;i<7;i++)bx(g,-w+(i*61+t*900)%(w*1.6),-24+i*8,50,1,i%2?BLUE:'#1c2c80');
 const e=1-Math.pow(1-clamp((t-.07)/.2,0,1),3),x0=-w*.5+50,L=w*.92*e,bow=u=>-13*u*u;
 // scabbard, sliding away
 pl(g,'#fff',x0+L-2,bow(e)-8,x0+L+w,bow(e)-14,x0+L+w,bow(e)+4,x0+L-2,bow(e)+8);pl(g,'#1a3ac8',x0+L,bow(e)-6,x0+L+w,bow(e)-12,x0+L+w,bow(e)+2,x0+L,bow(e)+6);
 // blade: dark spine, lit edge, a wavering temper line
 for(const[a,b,k]of[[-8,8,INK],[-6,6,'#fff'],[-6,1,'#2f8cff'],[-6,-3,'#123a9c']]){g.fillStyle=k;g.beginPath();for(let i=0;i<=20;i++){const u=i/20;g.lineTo(x0+L*u,bow(u*e)+a+(u>.94&&e>.95?(u-.94)*90:0))}for(let i=20;i>=0;i--){const u=i/20;g.lineTo(x0+L*u,bow(u*e)+b+(b===1?Math.sin(i*2.4)*1.2:0))}g.fill()}
 bx(g,x0-58,-7,54,14,'#fff');bx(g,x0-57,-6,52,12,INK);for(let i=0;i<5;i++)pl(g,BLUE,x0-52+i*10,0,x0-47+i*10,-5,x0-42+i*10,0,x0-47+i*10,5);el(g,x0-2,0,5,15,'#fff');el(g,x0-2,0,3,13,BLUE);
 const u=clamp((t-.24)/.26,0,1);if(u>0&&u<1){const X=x0+L*u,y=bow(u)+3;blade(g,X-34,y,X+34,y,3,'#fff');blade(g,X,y-26,X,y+26,3,'#fff')}g.restore();
 if(t>.12){const T=word('OVERDRIVE',30),z=Math.min(1,(w-16)/T.width);g.save();g.translate(w/2,h*.62);g.rotate(-.07);g.scale(z,z);slashWord(g,'OVERDRIVE',30,0,0,(t-.12)*1.5);g.restore()}}

/* ---- Field ---- */
// Only balls are round: white, with a rim and comet tail in their owner's colour. A bullet is always a spinning
// orange throwing star with a streak behind it, whoever threw it. No ball is ever orange.
const SHOT='#ff7a12',SHOT2='#ffd23c';
function bullet(g,X,y,vx,vy,r){const l=Math.hypot(vx,vy)||1,a=vx/l,b=vy/l,n=r*3.2;g.globalAlpha=.45;blade(g,X-a*n,y-b*n,X+a*r,y+b*r,r*.7,SHOT);g.globalAlpha=1;blade(g,X-a*n*.7,y-b*n*.7,X,y,r*.3,SHOT2);star(g,X,y,r,time*22,SHOT,SHOT2)}
// The rival's ball is hollow: black inside.
function ball(g,b,c,pul){
 const R=Math.round((b.r||8)/2)+1,X=P(b.x),y=P(b.y),t=b.trail,n=t.length;if(b.hot)comet(g,b,R);g.globalCompositeOperation='lighter';
 if(!b.hot)for(let i=0;i<n;i+=2){g.globalAlpha=i/n*.6;disc(g,P(t[i]),P(t[i+1]),R*(.2+i/n*.8),c)}
 g.globalAlpha=(b.foe?.4:.28)+pul*.18;disc(g,X,y,R+(b.crit?6:4),b.crit&&!b.foe?'#ffffff':c);g.globalCompositeOperation='source-over';g.globalAlpha=1;if(b.foe){disc(g,X,y,R+3,INK);disc(g,X,y,R+2,'#e6d8ff');disc(g,X,y,R+1,LILA);disc(g,X,y,R-1,COAL);bx(g,X-1,y-1,2,2,VIO);return}disc(g,X,y,R+1,INK);disc(g,X,y,R,c);disc(g,X,y,R-2,'#ffffff');bx(g,X-R+2,y-R+2,2,1,'#ffffff')}
// A falling module: a cut gem riding a great throwing star, with a beam down to the paddle's row.
function core(g,X,y,id,pul){const c=POW[id].c,e=P(padY());g.fillStyle=c;for(let j=y+12;j<e;j+=2){g.globalAlpha=.32*(1-(j-y)/(e-y+40));const w=3+(j-y)*.03|0;g.fillRect(X-w,j,w*2+1,1)}
 g.globalAlpha=.3+.3*pul;disc(g,X,y,24,c);g.globalAlpha=1;
 star(g,X,y,30,time*(calm?.6:3),c);
 const s=spr('core'+id,()=>{const n=can(44,44),h=n.getContext('2d');pl(h,'#000',22,0,44,21,23,44,0,23);pl(h,'#fff',22,2,42,21,23,42,2,23);pl(h,'#000',22,6,38,21,23,38,6,23);pl(h,c,22,8,36,21,23,36,8,23);pl(h,css(mix(rgb(c),[255,255,255],.6)),22,8,36,21,22,17,8,23);h.drawImage(icon16(POW[id].p,'#000000'),14,14);return n});g.drawImage(s,X-22,y-22)}
// What belongs to one player: net, thrown blades, weapons, paddle, strike charges.
function side(g,w,h,dt,pul){
 const N=G.power||G.perk,net=N&&N.id==='net'&&N.saves?N:null;if(net||rel('wind')&&!windUsed){g.fillStyle=net?own().pale:'#ffffff90';for(let i=8;i<w-8;i++){const y=h-7+Math.round(Math.sin(i*.4+time*6)*1.4);g.fillRect(i,y,1,net?1+Math.min(3,net.saves):1)}}
 bx(g,0,h-3,w,3,'#0a0818');bx(g,0,h-3,w,1,'#8890b0');
 const lc=css(G.power?lamp.p:lamp.a);for(const o of whips)if(o.t>=0){const e=clamp(o.t/.08,.05,1),z=clamp((o.t-.08)/.18,0,1),a=P(pad.x)+P(pad.w)*o.s*.9,b=P(padY()),c=P(o.x),d=P(o.y),l=Math.hypot(c-a,d-b)||1,q=[a,b,c,d,(a+c)/2-(d-b)/l*o.bend*.5,(b+d)/2+(c-a)/l*o.bend*.5,1],m=1-e;
  g.globalAlpha=1-z;swipe(g,q,e,8,own().deep);swipe(g,q,e,5.5,lc);swipe(g,q,e,2.6,own().core);g.globalAlpha=1;if(z<.5)star(g,m*m*a+2*m*e*q[4]+e*e*c,m*m*b+2*m*e*q[5]+e*e*d,14,time*40,lc)}
 arena(g,w,h,dt,pul);swoosh(g);paddle(g,dt);embers(g);
 if(duo&&G.power)bx(g,P(pad.x)-(P(pad.w)*G.power.left/HOLD>>1),P(padY())+8,P(pad.w)*G.power.left/HOLD|0,2,POW[G.power.id].c);
 if(!G.demo&&!(duo&&duo.s[duo.turned].out))for(let i=0;i<3;i++){const X=P(pad.x)+(i-1)*13,y=P(padY())+(duo?13:15),f=clamp(charge-i,0,1),n=f>=1?5:3;pl(g,INK,X-7,y+4,X+2,y-5,X+7,y-4,X-2,y+5);pl(g,f>=1?own().pale:'#ffffff50',X-n,y+3,X+1,y-3,X+n,y-3,X-1,y+3)}}
function draw(dt){
 const g=x,w=W/2,h=P(H),k=caveOf(G.floor),bt=beat()/2,pul=Math.exp(-(bt%1)*5);
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);g.fillStyle=['#08052474','#06082888','#060a2c80','#0c062486','#04020c78'][k];g.fillRect(0,0,w,h);
 if(shake&&!calm)g.translate(Math.round((Math.random()-.5)*shake*14),Math.round((Math.random()-.5)*shake*14));
 if(fever&&!calm)for(let i=0;i<18;i++){const a=i/18*TAU+Math.floor(time*12)*.7,r=h*(.36+(i*5%4)*.05);g.globalAlpha=.5;g.fillStyle=[BLUE,'#1a3ac8','#fff'][i%3];g.beginPath();g.moveTo(w/2+Math.cos(a)*r*.7,h/2+Math.sin(a)*r);g.lineTo(w/2+Math.cos(a-.025)*h,h/2+Math.sin(a-.025)*h);g.lineTo(w/2+Math.cos(a+.025)*h,h/2+Math.sin(a+.025)*h);g.fill();g.globalAlpha=1}
 const sweep=(bt%8)/8*1.9-.35,hs=[];
 if(!duo)kaijuDraw(g,w,h);wallDraw(g,w);
 for(const b of bricks){if(b.hp<=0||b.kind==='boss')continue;
  if(b.grow>0){b.grow-=dt;const q=1-Math.max(0,b.grow)/.3;bx(g,P(b.x)+15-(15*q|0),P(b.y)+7-(7*q|0),1+(30*q|0),1+(13*q|0),'#c4cce0');continue}
  const a=P(b.x),y=P(b.y),ph=(a+y*1.4)/w,lit=b.flash>0||Math.abs(ph-sweep)<.05||fever&&!calm&&((b.col+b.row+Math.floor(bt))&3)===0&&pul>.4;
  g.fillStyle='#00000070';g.fillRect(a+2,y+3,31,14);g.drawImage(brickSpr(k,b.hide&&b.hide.mod?'#2a1c58':tint(b),b.kind==='tnt'||b.kind==='iron'||b.kind==='turret'?b.kind:'brick',lit?1:0),a,y);
  if(b.kind==='turret'){const c=b.cd<.9;bx(g,a+13,y+5,5,3,c&&Math.floor(time*14)&1?'#ffffff':c?'#ff4030':'#5c1418')}
  badge(g,b,a,y);if(b.kind==='brick'&&b.max>1){const s=String(b.hp);tiny(g,s,a+16-s.length*2,y+5,'#ffffff','#0a0818')}
  if(b.hp<b.max){g.fillStyle='#0a0818';const m=a+4+(b.s*4|0);for(const[p,q]of[[0,1],[1,2],[1,3],[2,4],[1,5],[0,6],[1,7],[2,8],[3,9],[21,12],[20,11],[19,10],[20,9],[21,8],[20,7]])g.fillRect(m+p,y+q,1,1)}
  if(b.hide&&b.hide.mod)vault(g,b,a,y,pul);else if(b.hide){if(rel('nose')){g.fillStyle='#ffe060';const o=Math.floor(time*8);for(let i=0;i<29;i++)if((i+o)%4<2){g.fillRect(a+1+i,y,1,1);g.fillRect(a+29-i,y+13,1,1)}}
   const q=(time*.17+b.s)%1;if(q<.1){const s=[1,2,4,3,2,1][q*60|0]||1,X=a+25,Y=y+4;g.fillStyle='#fffbd0';g.fillRect(X-s,Y,s*2+1,1);g.fillRect(X,Y-s,1,s*2+1);g.fillStyle='#fff';g.fillRect(X-1,Y-1,3,3)}}}
 if(!duo)kaijuOver(g);
 for(const c of cuts)if(c.t>=0){const s=brickSpr(k,c.col,c.kind,c.t<.05?1:0),X=P(c.x),y=P(c.y),q=c.t/.42,o=c.k*(4+q*16),a=7+c.k*5,b=7-c.k*5;if(q>.7)continue;g.globalAlpha=.8*(1-q/.7);
  for(const u of[-1,1]){g.save();g.translate(Math.round(X+o*u*-1),Math.round(y+(u>0?q*q*46:-q*8)));g.rotate(u*c.k*q*.5);g.beginPath();g.moveTo(-1,a);g.lineTo(32,b);g.lineTo(32,u*30);g.lineTo(-1,u*30);g.clip();g.drawImage(s,0,0);g.restore()}g.globalAlpha=1;
  if(c.t<.09)blade(g,X-14,y+7+c.k*11,X+45,y+7-c.k*11,3,'#fff')}
 if(duo){side(g,w,h,dt,pul);as(1,()=>{g.save();g.translate(w,h);g.scale(-1,-1);side(g,w,h,dt,pul);g.restore()})}else side(g,w,h,dt,pul);
 if(haz.length)hazDraw(g,w,h);
 for(const o of rocks){if(o.moon){moon(g,o);continue}if(o.slab&&!o.back){slab(g,o);continue}const t=o.back&&opponent();bullet(g,P(o.x),P(o.y),t?t.x-o.x:o.vx,t?t.y-o.y:o.back?-1:o.vy,o.big?8:6)}
 wavesDraw(g);boltsDraw(g);
 // blue and white is yours, purple and black the rival's
 for(const b of balls)ball(g,b,b.foe?LILA:!duo&&pw('heavy')?POW.heavy.c:BLUE,pul);
 for(const z of rings){const t=1-z.l/z.m,X=P(z.x),y=P(z.y),R=z.r/2;if(z.k){g.globalAlpha=1-t;ringPx(g,X,y,R*t,z.c);ringPx(g,X,y,R*t*.7,'#fff');g.globalAlpha=1}else{const n=Math.floor(t*5),cs=['#fff','#ffe060','#ff9030','#e03820','#601830'];for(let i=0;i<7;i++){const a=i*2.4+z.x,q=R*.55*(.3+t*.7)*(i?1:0);disc(g,X+Math.cos(a)*q,y+Math.sin(a)*q,R*(.5-t*.42)*(i?.8:1.3),cs[Math.min(4,n+(i&1))])}}}
 for(const s of slashes)if(s.t>=0){const q=s.t/s.m,e=Math.min(1,q*4),a=P(s.a),b=P(s.b),c=a+(P(s.c)-a)*e,d=b+(P(s.d)-b)*e,z=s.w*(1-q),f=TONE[s.p?1:0];g.globalAlpha=.35;blade(g,a-3,b+3,c+4,d+4,z+4,f.glow);g.globalAlpha=1;blade(g,a-1,b+1,c+2,d+2,z+2,f.deep);blade(g,a,b,c,d,z+.6,f.body);blade(g,a,b,c,d,z*.5,f.core)}
 for(const p of parts){const X=P(p.x),y=P(p.y);if(p.star){const s=p.l>.35?2:1;g.fillStyle=p.c;g.fillRect(X-s,y,s*2+1,1);g.fillRect(X,y-s,1,s*2+1);g.fillStyle='#fff';g.fillRect(X,y,1,1)}else{const s=p.r|0;g.fillStyle='#0a0818';g.fillRect(X,y,s+1,s+1);g.fillStyle=p.c;g.fillRect(X,y,s,s)}}
 nightDraw(g,w,h);
 const cols=[0,1].map(k=>spr('col'+k,()=>{const c=can(8,48),q=c.getContext('2d');bx(q,0,0,8,48,INK);for(let i=0;i<48;i++){const a=i%24;bx(q,0,i,a<16?Math.max(0,5-a/3|0):0,1,k?LILA:'#fff');if(a>=16&&a<22)bx(q,1,i,(a-15)*.8|0,1,k?VIO:BLUE)}bx(q,7,0,1,48,INK);return c}));
 for(let y=0;y<h;y+=48){const col=cols[y+24<h/2?1:0];g.drawImage(col,0,y);g.save();g.translate(w,y+48);g.scale(-1,-1);g.drawImage(col,0,0);g.restore()}bx(g,0,0,w,8,INK);if(duo)bars(g,w,h,dt);
 // the opponent's health in the top beam, the overdrive meter along the player's edge
 if(!duo)health(g,w,dt);
 const mw=w-16;if(!duo){bx(g,8,h-5,mw,5,INK);bx(g,8,h-4,mw,3,'#ffffff30');for(let i=0;i<mw*heat;i+=2)bx(g,8+i,h-4,2,3,fever&&(i+Math.floor(time*60))%12<6?'#fff':css(mix(rgb('#1a5cf0'),[190,220,255],i/mw)))}
 if(combo>=5&&mode==='play'&&!duo){const n=word(String(combo),combo>27?38:30),q=1+pul*.14;g.save();g.translate(w-16-n.width*.45,h*.56);g.rotate(-.12);g.scale(q,q);g.drawImage(n,-n.width>>1,-n.height>>1);g.restore()}
 for(const t of tags){const z=t.big?30:17,s=word(t.s,z),X=clamp(P(t.x),s.width/2+8,w-s.width/2-8);if(t.t>.62&&Math.floor(time*30)&1)continue;g.save();g.translate(X,P(t.y)-t.t*(t.r&&!t.flat?-14:14));if(t.r&&!t.flat&&TOUCH)g.rotate(Math.PI);g.rotate(t.big?-.1:-.05);slashWord(g,t.s,z,0,0,calm?9:t.t*1.6,t.r?1:0);g.restore()}
 // Drops come after the combo words, so nothing hides what there is to catch.
 for(const d of drops){const X=P(d.x),y=P(d.y)+Math.round(Math.sin(time*6)*1),o=d.o;if(o.mod){core(g,X,y,o.id,pul);continue}const s=spr('d'+o.id+o.t,()=>{const c=can(28,24),q=c.getContext('2d'),t=tones(POW[o.id].c).map(css);bx(q,1,0,26,24,'#0a0818');bx(q,0,1,28,22,'#0a0818');bx(q,1,1,26,22,t[2]);bx(q,1,1,26,2,t[0]);bx(q,1,1,2,22,t[1]);bx(q,1,20,26,3,t[3]);bx(q,25,2,2,21,t[3]);q.drawImage(icon16(POW[o.id].p,'#140c28'),6,3);for(let i=0;i<o.t;i++)bx(q,14-o.t*2+i*4,20,3,2,'#fff');return c});g.globalAlpha=.3+.2*pul;disc(g,X,y,17,POW[o.id].c);g.globalAlpha=1;g.drawImage(s,X-14,y-12)}
 if(cutin)(cutin.mix?mixIn:cutIn)(g,w,h);if(versus)faceOff(g,w,h,dt);if(duo&&duo.sign)signs(g,w,h,dt);
 if(banner){const B=banner,S=word(B.s,34);B.t+=dt;const a=Math.min(1,B.t/.12),z=B.t>B.hold+.12?(B.t-B.hold-.12)/.16:0;if(z>=1)banner=null;else{const fit=Math.min(1,(w-14)/S.width),q=1;g.save();g.translate(w/2,h*.5);g.rotate(-.11);const y=25*a*(1-z);pl(g,INK,-w,-y-7,w,-y-11,w,y+11,-w,y+7);burnLine(g,-w,-y-3,w,-y-7,0,-.7*a*(1-z),1);burnLine(g,w,y+7,-w,y+3,0,.4*a*(1-z));pl(g,'#fff',-w,-y-3,w,-y-7,w,y+6,-w,y+3);pl(g,LILA,-w,-y-3,w,-y-7,w,0,-w,0);pl(g,INK,-w,-y-1,w,-y-5,w,y+4,-w,y+1);g.translate(z*w*1.4,0);g.scale(q*fit,q*fit);slashWord(g,B.s,34,0,0,calm?9:B.t-.06);g.restore()}}
 if(arrive)arriveDraw(g,w,h);if(!G.demo)alarmDraw(g,w,h);if(ppu.mos>1)mosaic(g,cv,ppu.mos);ppu.mos=Math.max(0,ppu.mos-dt*34)}
