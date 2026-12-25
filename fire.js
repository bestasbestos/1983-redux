// Fire: one small simulated strip of flame, laid along any line that should burn. It is coloured twice: blue with a
// white core, and light purple with a black core.
const FN=512,FM=44,flame={c:[can(FN,FM),can(FN,FM)],f:new Float32Array(FN*FM),t:0,acc:0};
flame.g=flame.c.map(c=>c.getContext('2d'));flame.img=flame.g.map(g=>g.createImageData(FN,FM));flame.buf=flame.img.map(i=>new Uint32Array(i.data.buffer));
// 64 steps of heat to a colour: each entry is where a colour starts, the colour and how solid it is.
const ramp=l=>Uint32Array.from({length:64},(_,i)=>{let c=0;for(const[at,h,a=255]of l)if(i>=at*64){const[r,g,b]=rgb(h);c=(a<<24|b<<16|g<<8|r)>>>0}return c});
const HOT=ramp([[.11,'#141a7c',150],[.22,'#1c34c8',215],[.33,'#2058f0'],[.44,'#2a86ff'],[.55,'#48a0ff'],[.67,'#84c0ff'],[.78,'#cfe4ff'],[.88,'#ffffff']]);
const DARK=ramp([[.09,'#24105c',150],[.17,'#4a24a8',215],[.25,'#7444e0'],[.33,'#9c70ff'],[.41,'#b48cff'],[.5,'#dccbff'],[.57,'#8a5ce0'],[.62,'#34186c'],[.67,'#07030f']]);
// Heat rises a row at a time, wavers sideways and cools; slow waves in the cooling make the tongues.
function flameStep(){
 const f=flame.f,T=flame.t+=1/40;
 for(let u=0;u<FN;u++){const cool=.034*(1+.75*Math.sin(u*TAU*9/FN+T*3.1)*Math.sin(u*TAU*4/FN-T*1.9)+.35*Math.sin(u*TAU*23/FN-T*5));
  for(let v=FM-1;v>0;v--)f[v*FN+u]=Math.max(0,f[(v-1)*FN+(u+(Math.random()*3|0)-1&FN-1)]-Math.random()*cool*1.7);
  f[u]=.86+.2*Math.random()}
 const[b,p]=flame.buf;for(let v=0;v<FM;v++)for(let u=0,i=(FM-1-v)*FN,j=v*FN;u<FN;u++){const q=Math.min(63,f[j+u]*64|0);b[i+u]=HOT[q];p[i+u]=DARK[q]}
 flame.g.forEach((g,k)=>g.putImageData(flame.img[k],0,0))}
for(let i=0;i<70;i++)flameStep();
function flameTick(dt){if(calm)return;flame.acc=Math.min(.1,flame.acc+dt);while(flame.acc>1/40){flame.acc-=1/40;flameStep()}}
// Fire along the line a,b to c,d. (X,Y) is the way the flames point, one unit per row of the strip.
// k: 0 for the blue fire, 1 for the purple.
function burnLine(g,a,b,c,d,X,Y,k=0){
 const n=Math.max(1,Math.round(Math.max(Math.abs(c-a),Math.abs(d-b))));g.save();g.imageSmoothingEnabled=false;g.transform((c-a)/n,(d-b)/n,-X,-Y,a,b);
 for(let u=0;u<n;u+=FN){const w=Math.min(FN,n-u);g.drawImage(flame.c[k],0,0,w,FM,u,-FM,w,FM)}g.restore()}

/* ---- The cuts under the title, still burning ---- */
// Each cut: a swipe like the lettering's, how thick it is and when it lands.
const gashes=(L,z)=>[[[-z*.3,z*1.4,L.w+z*.35,z*1.17,L.w*.55,z*1.24,1],3.4,0],[[L.w*.16,z*1.66,L.w*.98,z*1.36,L.w*.6,z*1.5,1],2.3,.12]];
function burning(g,s,z,X,y,t,front,p=0){
 const L=swipesOf(s,z),t0=.1+Math.min(.42,L.length*.035);g.save();g.translate(X-L.w/2,y-z/2);g.imageSmoothingEnabled=false;
 const F=TONE[p];gashes(L,z).forEach(([q,w,late],k)=>{const e=clamp((t-t0-late)/.1,0,1);if(!e)return;
  const at=u=>{const m=1-u;return[m*m*q[0]+2*m*u*q[4]+u*u*q[2],m*m*q[1]+2*m*u*q[5]+u*u*q[3]]};
  if(!front){for(let i=0,n=60;i<n;i++){const u=i/n;if(u>e)break;const[a,b]=at(u),c=at((i+1)/n)[0],h=Math.sin(Math.PI*Math.min(1,u*.94+.06))**.6*(k?15:21)|0;g.drawImage(flame.c[p],(i*7+k*190)%(FN-8),0,7,FM,a,b-h,Math.ceil(c-a)+.5,h+1)}return}
  const f=calm?0:Math.sin(flame.t*31+k*2)*.35+Math.random()*.4;
  swipe(g,q,e,w+3,INK);swipe(g,q,e,w+1.4+f,F.deep);swipe(g,q,e,w+.2+f*.6,F.body);swipe(g,q,e,w*.55,F.core);
  if(e===1&&!calm)for(let i=0;i<9;i++){const o=(flame.t*(.5+i%3*.18)+i*.37+k*.2)%1,[a,b]=at((i*.618+k*.3)%1),r=o<.45?2:1;g.globalAlpha=1-o;g.fillStyle=o<.3&&!p?'#ffffff':o<.6?F.pale:F.body;g.fillRect(a+Math.sin(o*7+i)*4|0,b-4-o*30|0,r,r);g.globalAlpha=1}});
 g.restore()}

/* ---- Behind the menus ---- */
// The title and the two-player screens are two fields with a wall of fire between them.
const blazeCv='<canvas id="blaze" aria-hidden="true"></canvas>',sideBySide=()=>!TOUCH&&innerWidth>560;
function blaze(){
 const c=$('blaze');if(!c)return;const ov=$('ov'),px=innerWidth>560?3:2,w=Math.ceil(ov.clientWidth/px),h=Math.ceil(ov.clientHeight/px);if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const g=c.getContext('2d');g.clearRect(0,0,w,h);const up=calm?.75:1;
 if(ov.classList.contains('split')){
  // your half is lit blue, the rival's is black; each side's fire leans into its own half
  const A='#120828',B='#142c9c';if(sideBySide()){const m=w>>1;bx(g,0,0,m,h,A);bx(g,m,0,w-m,h,B);burnLine(g,m-2,h,m-2,0,-.7,-.5,1);burnLine(g,m+2,h,m+2,0,.7,-.5);bx(g,m-3,0,3,h,COAL);bx(g,m,0,3,h,'#ffffff')}
  else{const m=h>>1,k=ov.clientHeight<620?.32:.62;bx(g,0,0,w,m,A);bx(g,0,m,w,h-m,B);burnLine(g,0,m-2,w,m-2,0,-k,1);burnLine(g,w,m+2,0,m+2,0,k);bx(g,0,m-3,w,3,COAL);bx(g,0,m,w,3,'#ffffff')}
  return}
 const P0='#170c3c';
 if(innerWidth>560){const r=Math.max(...[...ov.querySelectorAll('h2 canvas')].map(o=>o.getBoundingClientRect().right))/px,m=Math.max(w*.515,r+10),a=m-h*.11,b=m+h*.11;pl(g,P0,0,0,b,0,a,h,0,h);din(g,w,h,[0,0,b,0,a,h,0,h],[a,h,b,0]);clash(g,a,h,b,0,-1,0,1.15*up,-.65*up)}
 else{const y=Math.min(ov.querySelector('.box').getBoundingClientRect().top/px-3,h*.43),z=y-w*.21;pl(g,P0,0,y,w,z,w,h,0,h);din(g,w,h,[0,y,w,z,w,h,0,h],[0,y,w,z]);clash(g,0,y,w,z,0,1,0,-1.15*up)}}
// One stripe, two fires: blue burns in from the first end, purple from the other, and they push each other to and fro.
// (nx,ny) points to the menu's side of the stripe, (X,Y) is the way the flames point.
function clash(g,a,b,c,d,nx,ny,X,Y){
 const T=flame.t,m=.52+(calm?0:.07*Math.sin(T*1.1)+.03*Math.sin(T*3.3)),l=Math.hypot(c-a,d-b),tx=(c-a)/l,ty=(d-b)/l,at=u=>[a+(c-a)*u,b+(d-b)*u],[x,y]=at(m);
 const strip=(u,v,o,p,k)=>{const[e,f]=at(u),[i,j]=at(v);pl(g,k,e+nx*o,f+ny*o,i+nx*o,j+ny*o,i+nx*p,j+ny*p,e+nx*p,f+ny*p)};
 [[0,m],[1,m]].forEach(([u,v],k)=>{const F=TONE[k];for(const[p,q,o]of[[9,F.deep,.4],[6,F.body,.6],[3,F.body,1]]){g.globalAlpha=o;strip(u,v,-2,p,q)}g.globalAlpha=1});
 burnLine(g,x,y,c,d,X-tx*.55,Y-ty*.55,1);burnLine(g,a,b,x,y,X+tx*.55,Y+ty*.55);
 strip(0,m,-1.5,1.5,'#ffffff');strip(m,1,-2,2,COAL);
 // where they meet
 const r=15+(calm?0:4*Math.sin(T*23)+3*Math.sin(T*37));blade(g,x-nx*r*2.3,y-ny*r*2.3,x+nx*r*1.4,y+ny*r*1.4,3,'#ffffff');star(g,x,y,r,T*2.2,BLUE,LILA);disc(g,x,y,4,'#ffffff');
 if(!calm)for(let i=0;i<22;i++){const p=(T*(.7+i%5*.13)+i*.31)%1,s=i%2?1:-1,q=p*(26+i%7*9),e=x+X*q*.9+tx*s*q*.7,f=y+Y*q*.9+ty*s*q*.7+p*p*14,z=p<.5?2:1;g.globalAlpha=1-p;g.fillStyle=s<0?p<.4?'#ffffff':TONE[0].pale:p<.4?TONE[1].pale:LILA;g.fillRect(e|0,f|0,z,z)}g.globalAlpha=1}

/* ---- The title's racket: static, streaks, a wall of sound bars, lightning ---- */
const boltT={n:-1,t:.5,l:[]};
const snow=()=>spr('snow',()=>{const c=can(160,160),g=c.getContext('2d');for(let i=0;i<2600;i++){const v=Math.random();bx(g,Math.random()*160|0,Math.random()*160|0,v<.12?3:v<.4?2:1,1,['#2a3cc0','#4a2ca0','#2a86ff','#b48cff','#07030f'][Math.random()**1.7*5|0])}return c});
// A jagged line from a,b to c,d, with side branches.
function zigzag(a,b,c,d,j,n=2){const p=[[a,b]],s=Math.max(3,Math.hypot(c-a,d-b)/9|0),out=[];for(let i=1;i<s;i++){const u=i/s;p.push([a+(c-a)*u+(Math.random()-.5)*j,b+(d-b)*u+(Math.random()-.5)*j])}p.push([c,d]);out.push(p);
 if(n)for(let i=0;i<2;i++){const[e,f]=p[1+Math.random()*(p.length-2)|0],q=Math.random()*TAU,l=18+Math.random()*34;out.push(...zigzag(e,f,e+Math.cos(q)*l,f+Math.sin(q)*l,j*.6,n-1))}return out}
// The menu's side of the stripe. area: its outline. seam: the stripe.
function din(g,w,h,area,[a,b,c,d]){
 const T=calm?0:flame.t,tick=T*18|0,r=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
 g.save();g.beginPath();for(let i=0;i<area.length;i+=2)g.lineTo(area[i],area[i+1]);g.clip();
 // sound bars standing on the floor of the screen, blue from one side, purple from the other
 const n=Math.ceil(w/7),beatP=calm?.3:Math.exp(-(beat()%1)*4);for(let i=0;i<n;i++){const u=i/n,v=calm?r(i,0)*.6:M.spec[Math.min(31,Math.abs(u-.5)*2*24|0)],t=(v*.8+.12+beatP*.12+(calm?0:r(i,tick>>1)*.1))*h*.42|0,cs=u<.5?['#14247c','#1c3cb0','#2a6cf0']:['#2a1660','#44249c','#8054e0'];for(let y=0;y<t;y+=5)bx(g,i*7,h-y-4,6,4,cs[y>t-9?2:y>t*.55?1:0])}
 // static
 const S=snow();g.globalAlpha=.55;for(let X=-(r(1,tick)*160|0);X<w;X+=160)for(let y=-(r(2,tick)*160|0);y<h;y+=160)g.drawImage(S,X,y);g.globalAlpha=1;
 // streaks racing along the stripe, blue one way and purple the other
 const l=Math.hypot(c-a,d-b),tx=(c-a)/l,ty=(d-b)/l,nx=Math.abs(ty)>Math.abs(tx)?-1:0,ny=nx?0:1,far=nx?w:h;
 for(let i=0;i<46;i++){const s=i%2?-1:1,o=r(i,3)**1.8*far*.8,q=(r(i,5)+T*(.5+r(i,7)*1.3))%1.4-.2,m=s>0?q:1-q,z=l*(.08+r(i,9)*.2)*s,X=a+(c-a)*m+nx*o,y=b+(d-b)*m+ny*o,k=i%5===0?2.4:1.2;g.globalAlpha=.85-o/far*.6;blade(g,X-tx*z,y-ty*z,X,y,k,s>0?(i%4?'#1c4ce0':'#6cb0ff'):i%4===1?'#6a3ae0':LILA)}
 g.globalAlpha=1;
 // a band of bad tracking rolls down the picture
 if(!calm){const y=(T*.23%1.25-.12)*h|0;for(let j=0;j<22;j++){const e=Math.sin(j/22*Math.PI);g.globalAlpha=.5*e;bx(g,r(j,tick)*w*.7|0,y+j,(20+r(j,tick+9)*w*.5)*e|0,1,j%3?'#5a7cff':j%2?LILA:'#c8dcff')}g.globalAlpha=1;
  // lightning: a burst of bolts out of the clash, redrawn a few times and gone
  boltT.t-=1/60;if(boltT.t<=0){boltT.t=.75+Math.random()*1.3;boltT.n=9;loudly('zap')}
  if(boltT.n>=0){if(boltT.n--%3===0){const X=a+(c-a)*.52,y=b+(d-b)*.52;boltT.l=[0,1,2].map(i=>({k:i&1,p:zigzag(X,y,X+(Math.random()-.5)*w*1.1*(ny||.5)+nx*w*.7,y+(Math.random()-.5)*h*(nx?1:.2)+ny*h*(.18+Math.random()*.4),13)}))}
   for(const{k,p}of boltT.l)for(const[o,q]of[[2.6,TONE[k].deep],[1.2,TONE[k].body],[.2,k?'#f0e8ff':'#ffffff']]){g.strokeStyle=q;g.lineWidth=.8+o;for(const s of p){g.beginPath();for(const[X,y]of s)g.lineTo(X,y);g.stroke()}}}}
 g.restore()}
// The title's lettering: a sheen runs through it, and now and then the picture tears.
const tear=can(1,1);
function glitch(q,c,o){
 const T=flame.t+o.p*.9,u=T%2.6/.5;if(u<1){q.save();q.globalCompositeOperation='source-atop';const X=u*(c.width+60)-30;pl(q,o.p?'#dccbff':'#ffffff',X,0,X+13,0,X-9,c.height,X-22,c.height);pl(q,o.p?LILA:'#9cc8ff',X+18,0,X+22,0,X,c.height,X-4,c.height);q.restore()}
 const e=(T+.4)%3.1;if(o.t<1||e>.24&&!(e>.4&&e<.47))return;
 tear.width=c.width;tear.height=c.height;const g=tear.getContext('2d');g.drawImage(c,0,0);q.clearRect(0,0,c.width,c.height);
 for(let y=0;y<c.height;){const n=3+Math.random()*11|0,d=Math.random()<.55?(Math.random()-.5)*22|0:0;if(d){q.globalAlpha=.55;q.drawImage(tear,0,y,c.width,n,d*1.8,y,c.width,n);q.globalAlpha=1}q.drawImage(tear,0,y,c.width,n,d,y,c.width,n);y+=n}}
// Browsers keep a page silent until it is touched, so the first touch anywhere on the title sets it off.
const loudly=n=>{if(mode!=='title')return;loud=true;sfx[n]();loud=false};
function entrance(){boltT.t=.45;if(!calm)quake=Math.max(quake,.75);loudly('slam')}
addEventListener('pointerdown',e=>{if(mode==='title'&&!(ac&&ac.state==='running')&&!e.target.closest('button')){wake();setTimeout(()=>{if(mode==='title')entrance()},60)}});
