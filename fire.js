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

/* ---- The title's plate: steel, riveted, with the year burnt into it and still on fire ---- */
const PLATE={x:27,y:15,top:34,z:34,w:5.4},plateSize=s=>[Math.ceil(swipesOf(s,PLATE.z).w)+PLATE.x*2,PLATE.z+PLATE.y*2+PLATE.top+8];
const STEELS=['#141829','#20263c','#2f3752','#424d6c','#5a678a','#7686ac','#98a8ce','#c6d2ee'];
const plateSpr=(w,h)=>spr(['plate',w,h].join(),()=>{
 const c=can(w,h),g=c.getContext('2d'),r=rngOf(1983),X=3,y=PLATE.top,pw=w-6,ph=h-PLATE.top-8,edge=(d,k,ax=0,ay=0)=>{const n=7,a=X-d+ax,b=y-d+ay,e=X+pw+d+ax,f=y+ph+d+ay;pl(g,k,a+n,b,e-n,b,e,b+n,e,f-n,e-n,f,a+n,f,a,f-n,a,b+n)};
 g.globalAlpha=.55;edge(1,'#04020c',2,5);g.globalAlpha=1;edge(2,INK);edge(0,STEELS[1]);
 g.save();g.beginPath();for(const[a,b]of[[X+7,y],[X+pw-7,y],[X+pw,y+7],[X+pw,y+ph-7],[X+pw-7,y+ph],[X+7,y+ph],[X,y+ph-7],[X,y+7]])g.lineTo(a,b);g.clip();
 // brushed steel: every row its own shade, a soft light from the upper left, dithered
 for(let j=0;j<ph;j++){const row=(r()-.5)*.9;for(let i=0;i<pw;i++){const v=4.5-j/ph*2.3-i/pw*.9+row+Math.exp(-Math.pow((i-j*.9-pw*.2)/13,2))*1.3+(r()-.5)*.35;bx(g,X+i,y+j,1,1,STEELS[clamp(Math.floor(v+BAY[(j&3)*4+(i&3)]-.5),0,6)])}}
 for(let i=0;i<46;i++){const l=6+r()*34|0;g.globalAlpha=.25+r()*.4;bx(g,X+r()*pw|0,y+r()*ph|0,l,1,r()<.5?STEELS[7]:STEELS[0])}
 for(let i=0;i<5;i++){const a=X+r()*pw,b=y+r()*ph,e=(r()-.5)*36,f=8+r()*14;g.globalAlpha=.7;blade(g,a,b,a+e,b+f,1,STEELS[0]);blade(g,a+1,b,a+e+1,b+f,.6,STEELS[7])}
 g.globalAlpha=1;bx(g,X,y,pw,1,STEELS[7]);bx(g,X,y+1,pw,1,STEELS[6]);bx(g,X,y,1,ph,STEELS[6]);bx(g,X,y+ph-2,pw,2,STEELS[0]);bx(g,X+pw-2,y,2,ph,STEELS[1]);
 // the pressed panel inside the row of rivets
 const n=11,a=X+n,b=y+n,e=pw-n*2,f=ph-n*2;bx(g,a,b,e,1,STEELS[0]);bx(g,a,b,1,f,STEELS[0]);bx(g,a,b+f,e,1,STEELS[7]);bx(g,a+e,b,1,f+1,STEELS[6]);g.globalAlpha=.3;bx(g,a+1,b+1,e-1,f-1,STEELS[0]);g.globalAlpha=1;
 // rivets, each with a little of what has run down from it
 const rivet=(p,q)=>{g.globalAlpha=.4;bx(g,p-1,q+3,2,3+r()*7|0,'#1a1220');g.globalAlpha=1;disc(g,p+1,q+1,4,STEELS[0]);disc(g,p,q,3.4,STEELS[3]);disc(g,p,q,2.5,STEELS[5]);disc(g,p-1,q-1,1.4,'#eef4ff')};
 const m=9;for(let i=0;i<=m;i++)for(const q of[y+6,y+ph-6])rivet(Math.round(X+7+(pw-14)*i/m),q);for(const p of[X+6,X+pw-6])for(const u of[.36,.64])rivet(p,Math.round(y+ph*u));
 g.restore();return c});
const pyre={w:0,h:0,on:-1,acc:0};
function plate(q,c,o,t,dt){
 const w=c.width,h=c.height,L=swipesOf(o.s,PLATE.z).filter(s=>s[6]>.6),hit=clamp(t/.13,0,1),F=TONE[0],B=pyre;if(t<=0)return;
 q.save();q.imageSmoothingEnabled=false;if(hit<1){q.globalAlpha=Math.min(1,hit*2);q.translate(0,-(PLATE.top-4)*(1-hit*hit)|0)}q.drawImage(plateSpr(w,h),0,0);q.restore();
 const on=L.map((_,i)=>clamp((t-.24-i*.05)/.1,0,1)),sum=on.reduce((a,b)=>a+b,0),ink=(g,d,k)=>L.forEach((s,i)=>{if(on[i])swipe(g,s,on[i],PLATE.w+d/s[6],k)});if(!sum)return;
 if(B.w!==w||B.h!==h){Object.assign(B,{w,h,on:-1,f:new Float32Array(w*h),src:new Uint8Array(w*h),m:can(w,h),c:can(w,h)});B.g=B.c.getContext('2d');B.k=B.m.getContext('2d',{willReadFrequently:true});B.i=B.g.createImageData(w,h);B.b=new Uint32Array(B.i.data.buffer)}
 const place=g=>g.translate(PLATE.x,PLATE.top+PLATE.y);
 if(B.on!==sum){if(sum<B.on)B.f.fill(0);B.on=sum;B.k.clearRect(0,0,w,h);B.k.save();place(B.k);ink(B.k,-1,'#fff');B.k.restore();const d=B.k.getImageData(0,0,w,h).data;for(let i=0;i<w*h;i++)B.src[i]=d[i*4+3]>120}
 // the fire: every hot spot of the lettering feeds it; it climbs a row at a time, wavers and cools
 B.acc=calm?2:Math.min(.1,B.acc+dt);while(B.acc>1/40){B.acc-=1/40;const f=B.f,T=B.t=(B.t||0)+1/40;for(let u=0;u<w;u++){const cool=.082*(1+.7*Math.sin(u*.17+T*3.3)*Math.sin(u*.07-T*2.1)+.3*Math.sin(u*.43-T*6));for(let v=0;v<h-1;v++){const i=v*w+u;let e=f[i+w+(Math.random()*3|0)-1]-Math.random()*cool;if(B.src[i])e=Math.max(e,.66+Math.random()*.36);f[i]=e>0?e:0}}
  if(B.acc<=1/40){for(let i=0;i<w*h;i++)B.b[i]=HOT[Math.min(63,f[i]*64|0)];B.g.putImageData(B.i,0,0)}}
 const fl=calm?.8:.72+.18*Math.sin(flame.t*13)+.1*Math.sin(flame.t*29);
 q.save();place(q);q.save();q.translate(-PLATE.x,-PLATE.top-PLATE.y);q.beginPath();q.rect(4,PLATE.top+1,w-8,h-PLATE.top-10);q.clip();place(q);
 // what the heat did to the steel: soot licking upwards, then the colours steel turns, then char
 for(let i=5;i>0;i--){q.save();q.translate(0,-i*3.2);q.globalAlpha=.17;ink(q,6-i*.5,'#06030c');q.restore()}
 for(const[d,k,a]of[[13,F.body,.13*fl],[10,F.body,.2*fl],[7.5,'#5a34d8',.5],[5.6,'#a878ff',.45],[4.6,'#ffb45a',.55],[3.7,'#2a1420',1]]){q.globalAlpha=a;ink(q,d,k)}q.restore();
 q.globalAlpha=1;q.save();q.translate(-PLATE.x,-PLATE.top-PLATE.y);q.drawImage(B.c,0,0);q.restore();
 // the cut itself: a black lip, then light from inside
 q.save();q.translate(0,1);ink(q,2.2,'#c6d2ee');q.restore();ink(q,2.4,'#05030c');ink(q,.3,F.deep);ink(q,-.7,'#3c9cff');ink(q,-1.9,'#ffffff');q.restore();
 q.globalAlpha=.2;q.drawImage(B.c,0,-3);q.globalAlpha=1;
 // where the blade is burning right now
 q.save();place(q);L.forEach((s,i)=>{const e=on[i];if(e>0&&e<1){const m=1-e,a=m*m*s[0]+2*m*e*s[4]+e*e*s[2],b=m*m*s[1]+2*m*e*s[5]+e*e*s[3];star(q,a,b,15,flame.t*9,BLUE,'#ffffff');for(let j=0;j<7;j++)blade(q,a,b,a+(Math.random()-.5)*46,b+(Math.random()-.8)*34,1.4,j%2?'#ffffff':'#ffc070')}});q.restore();
 if(!calm)for(let i=0;i<16;i++){const p=(flame.t*(.42+i%5*.09)+i*.618)%1,X=PLATE.x+((i*.381+.1)%1)*(w-PLATE.x*2)+Math.sin(p*8+i)*5,z=p<.4?2:1;q.globalAlpha=1-p;q.fillStyle=p<.25?'#ffffff':p<.6?F.pale:F.body;q.fillRect(X|0,PLATE.top+PLATE.y+16-p*(PLATE.top+PLATE.y+10)|0,z,z)}
 // a glint runs over the steel now and then
 const u=((flame.t+1.2)%4.2)/.55;if(!calm&&u<1&&t>1){q.globalCompositeOperation='source-atop';q.globalAlpha=.55;const X=u*(w+70)-35;pl(q,'#ffffff',X,PLATE.top,X+9,PLATE.top,X-13,h,X-22,h);pl(q,'#9cc8ff',X+14,PLATE.top,X+17,PLATE.top,X-5,h,X-8,h)}
 q.globalAlpha=1;q.globalCompositeOperation='source-over'}

/* ---- A ball hit hard ---- */
// How fast the paddle is being swung: how far it got in the last eight steps. A thumb moves it between steps, and in clumps when
// frames are slow, so anything that looks at one step at a time misses swings.
const HARD=W*1.25,hard=()=>HARD*(1-rel('spark')*.15),gust=dt=>{const l=pad.tr||(pad.tr=[]);l.push(pad.x);if(l.length>9)l.shift();pad.sw=(pad.x-l[0])/(8*dt)};
// Whose fire it is, whichever seat is being played.
const fireOf=b=>TONE[duo&&duo.turned?b.foe?0:1:b.foe?1:0];
// Fireballs in a row: each is a step hotter than the last, up to HEAT. The count is the paddle's, so it lives on while the
// other side has the ball. A soft touch or a lost ball ends it. more: steps above the first.
const HEAT=5,more=b=>Math.max(0,(b.fire||1)-1);
// The speed those steps add is for the way out only: it comes back no faster than any other burning ball.
const rush=b=>more(b)*clamp(((b.hot||0)-.4)/.6,0,1);
// Off a paddle: a hard enough swing sets the ball alight, anything softer puts it out. Keeping a fire going takes a little less.
// lit: it catches fire however softly it was hit.
function kindle(b,p,y,lit){
 const was=b.hot,n=p.fire||0,F=fireOf(b),u=b.foe?1:-1;b.hot=lit||Math.abs(p.sw||0)>hard()*(n?.8:1)?1:0;if(!n)p.spare=rel('slow');
 if(!b.hot){if(was)chips(b.x,b.y,F.body,6,90);if(n&&p.spare){p.spare--;b.fire=0;return}if(n>1)chips(b.x,y,'#5a5490',5+n*2,70);p.fire=b.fire=0;return}
 b.fire=p.fire=Math.min(HEAT,n+1+(n?0:rel('flash')));const m=more(b);sfx.blaze(m);buzz(m?[35,20,20+m*15]:35);shake=Math.max(shake,.16+m*.03);ring(b.x,y,95+m*22,F.body);burst(b.x,y,F.pale,16+m*7,1.1+m*.12);
 if(m&&!G.demo)tags.push({s:m===HEAT-1?'INFERNO':'BLAZE X'+(m+1),x:b.x,y:y+u*86,t:0,r:!!b.foe});
 const d=Math.sign(p.sw)||1;slash(b.x-d*90,y-u*4,b.x+d*70,y+u*26,8,.22,0,b.foe?1:0)}
// It burns at full heat on its way out and lower on its way back, so it can still be caught.
function burnOn(b,dt){
 if(!b.hot)return;if(b.stuck){b.hot=b.fire=0;return}b.hot+=((b.vy>0===!b.foe?.4:1)-b.hot)*Math.min(1,dt*6);
 if(!calm&&parts.length<220&&Math.random()<dt*(46+more(b)*20)){const F=fireOf(b),v=Math.random(),t=b.trail,i=(Math.random()*t.length*.22|0)*2;if(t.length>8)parts.push({x:t[i],y:t[i+1],vx:-b.vx*70+(Math.random()-.5)*110,vy:-b.vy*70+(Math.random()-.5)*110,l:.25+Math.random()*.4,c:v<.3?F.pale:v<.8?F.body:F.deep,r:2+Math.random()*3})}}
// Where it strikes the wall, the fire runs outwards and turns every brick it reaches.
let waves=[];const SPREAD=.2,reach=b=>(44+17*more(b))*(1+rel('spread')*.25);
function singe(b){
 const F=fireOf(b),m=more(b);burst(b.x,b.y,F.body,12+m*5,1+m*.15);if(time-(b.sat||-9)<.22)return;
 b.sat=time;waves.push({x:b.x,y:b.y,r:reach(b),m,t:0,s:b.foe?1-seat():seat()});sfx.scorch(m);shake=Math.max(shake,.12+m*.04)}
function waveStep(dt){for(const o of waves){if(o.t<SPREAD){const R=o.r*waveAt(o);for(const b of bricks)if(gap(b,o.x,o.y)<R)take(b,o.s)}o.t+=dt}waves=waves.filter(o=>o.t<.44)}
const waveAt=o=>1-Math.pow(1-Math.min(1,(o.t+.012)/SPREAD),2);
function wavesDraw(g){
 for(const o of waves){const F=TONE[o.s],q=o.t/.44,X=P(o.x),y=P(o.y),R=(o.r/2+3)*waveAt(o),a=1-q*q;
  if(calm){g.globalAlpha=a;ringPx(g,X,y,R,F.body);g.globalAlpha=1;continue}
  g.globalCompositeOperation='lighter';g.globalAlpha=.2*(1-q);disc(g,X,y,R,F.body);g.globalCompositeOperation='source-over';
  // tongues of fire all along the front, leaning the way it runs
  const n=11+o.m*4,z=(5+o.m*1.7)*(1-q*.75);for(const[c,k,l]of[[F.deep,1.5,1.5],[F.body,1,1.1],[F.pale,.5,.65]]){g.globalAlpha=a*.95;for(let i=0;i<n;i++){const A=i/n*TAU+o.x+Math.sin(time*17+i*2.3)*.09,d=.8+.5*Math.sin(i*4.1+time*34),C=Math.cos(A),s=Math.sin(A),e=z*k*.62,L=R+z*l*d;pl(g,c,X+C*(R-e)-s*e,y+s*(R-e)+C*e,X+C*L,y+s*L,X+C*(R-e)+s*e,y+s*(R-e)-C*e)}}
  g.globalAlpha=1}}
// While a run of fireballs lasts, the paddle keeps burning too.
function embers(g){
 const n=pad.fire||0;if(n<1||G.demo)return;const F=own(),w=P(pad.w)>>1,X=P(pad.x),y=P(padY())-3,k=3+n*2,T=calm?0:time;
 for(const[c,h,z]of[[F.deep,1.25,1.3],[F.body,.9,1],[F.pale,.45,.55]])for(let i=0;i<k;i++){const u=(i+.5)/k*2-1,l=(3+n*1.9)*h*(.65+.45*Math.sin(T*21+i*2.7))*(.55+.45*Math.abs(u)),e=(1.6+n*.35)*z,p=X+u*w;pl(g,c,p-e,y,p+Math.sin(T*15+i*3)*1.6,y-l,p+e,y)}}
function tailOf(b){const n=b.hot?56+more(b)*8:calm?0:20;if(n)b.trail.push(b.x,b.y);if(b.trail.length>n)b.trail.splice(0,b.trail.length-n)}
// The flames behind it: a body of fire along the way it came, with tongues licking off both sides, white where it leaves the ball.
function comet(g,b,R){
 const t=b.trail,n=t.length>>1,F=fireOf(b),T=calm?0:time,m=more(b),k=(.6+.4*b.hot)*(1+m*.15);if(n<3)return;
 const at=i=>[P(t[i*2]),P(t[i*2+1])],l=Math.hypot(b.vx,b.vy)||1,dx=b.vx/l,dy=b.vy/l,px=-dy,py=dx,hot=b.foe?COAL:'#ffffff';
 g.globalCompositeOperation='lighter';for(let i=0;i<n;i+=3){const[X,y]=at(i),u=i/n;g.globalAlpha=.1*u;disc(g,X,y,R*(1+(3+m*.7)*u),F.body)}g.globalCompositeOperation='source-over';g.globalAlpha=1;
 const body=(c,z,u0,w)=>{for(let i=Math.ceil(u0*(n-1));i<n;i++){const u=i/(n-1),q=(u-u0)/(1-u0),[X,y]=at(i),s=Math.sin(i*.8-T*31)*.6+Math.sin(i*.37+T*19)*.5,o=s*R*w*(1.2-u)*1.5,r=R*z*k*Math.pow(q,.7)*(calm?1:.86+.24*Math.sin(i*1.7+T*43));if(r>=.8)disc(g,X+px*o,y+py*o,r,c)}},
 // each tongue starts somewhere along the fire, leans outwards and is blown back
 lick=(c,m,z,v)=>{for(let i=0;i<m;i++){const p=calm?i/m:(T*(2.6+i%3*.7)+i*.618)%1,q=clamp((1-p*.75)*(n-1)|0,0,n-1),[X,y]=at(q),d=i&1?1:-1,e=R*z*k*(1.15-p*.6),a=X+px*d*R*.7*v,f=y+py*d*R*.7*v;pl(g,c,a+dx*e*.8,f+dy*e*.8,a+px*d*e*.75-dx*e*.2,f+py*d*e*.75-dy*e*.2,a+px*d*e*(.8+.5*Math.sin(i*3+T*23))-dx*e*2.5,f+py*d*e*(.8+.5*Math.sin(i*3+T*23))-dy*e*2.5,a-px*d*e*.3-dx*e*.5,f-py*d*e*.3-dy*e*.5)}};
 if(m>1)lick(F.deep,3+m*2,1.5+m*.16,1.7);lick(F.deep,8+m,1.5,1);body(F.deep,2,0,1);if(m>1)lick(F.body,2+m*2,1.1+m*.1,1.4);lick(F.body,7+m,1.15,.8);body(F.body,1.6,.12,.85);lick(F.pale,5+m,.72,.5);body(F.pale,1.15,.4-m*.04,.55);body(hot,.8,.6-m*.07,.3);
 // at full heat a crown of fire stands round the ball itself
 if(m>2&&!calm)for(const[c,z]of[[F.body,1],[F.pale,.6]])for(let i=0;i<9;i++){const A=i/9*TAU+T*7,L=R*(1.9+.55*Math.sin(T*37+i*2.2))*z+R*.7,C=Math.cos(A),s=Math.sin(A),[X,y]=at(n-1),e=R*.42*z;pl(g,c,X+C*R-s*e,y+s*R+C*e,X+C*L-dx*R*.6,y+s*L-dy*R*.6,X+C*R+s*e,y+s*R-C*e)}}
// A paddle swung hard enough drags fire behind it.
function swoosh(g){
 const v=pad.sw||0,k=clamp((Math.abs(v)/hard()-.8)/.5,0,1);if(!k||calm||G.demo||duo&&duo.s[duo.turned].out)return;const F=own(),d=Math.sign(v),w=P(pad.w)>>1,X=P(pad.x)-d*w,y=P(padY());
 for(const[c,l,h]of[[F.deep,44,3.4],[F.body,30,2.4],[F.pale,17,1.4]])for(let i=0;i<4;i++){const z=l*k*(.6+.4*Math.sin(time*(31+i*7)+i*2));g.globalAlpha=.9;blade(g,X+d*6,y+1+i*2,X-d*z,y-2+i*3+Math.sin(time*40+i)*2,h*k,c)}g.globalAlpha=1}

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
