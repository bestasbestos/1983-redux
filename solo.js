// One weapon worn alone. It recharges in half the time (the sun, which has nothing to recharge, comes up twice), and
// where a combo would sit it has a move of its own: the same weapon, let off the leash. Like a combo, that is good
// for one use until a boss goes down.
const alone=(k,l=G.mods)=>l.length===1&&l[0]===k;
const coolOf=(k,l=G.mods)=>POW[k].cd*(alone(k,l)&&POW[k].cd<900?.5:1)*(timed(k)?1-rel('clock')*.15:1);
const oftenOf=(k,l)=>!alone(k,l)&&!(rel('clock')&&timed(k))?POW[k].s:k==='sun'?'Twice a round':k==='nano'?'Eats the wall':`Every ${+coolOf(k,l).toFixed(1)} s`;
// What a button counts: seconds left, or, for the sun, how many are left.
const leftOf=(k,c,l=G.mods)=>c>0?POW[k].cd>900?'Used':Math.ceil(c):k==='sun'&&alone(k,l)?c<0?'×1':'×2':'';
// The line over the loadout: what the picks make together, or what one of them turns into alone.
function mixLine(e,l){const m=mixOf(l),h=m&&huesOf(m);e.textContent=m?(m.b?'Combo: ':'Overdrive: ')+m.n:'\u00a0';e.className=m?'mixn set':'mixn';e.style.cssText=m?`--c:${h[0]};--c2:${h[1]}`:''}
// The two colours of a combo; a weapon alone burns in its own and a paler one.
const huesOf=m=>[POW[m.a].c,m.b?POW[m.b].c:SOLO[m.a].c||hexMix(POW[m.a].c,'#ffffff',.6)];
const SOLO={
 beam:{n:'GIGABEAM',go(C){C.big=(C.big||1)*2.2;arts.push({k:'ram',C,i:0,t:0,x:pad.x,q:0,l:0,n:0});sfx.beam()}},
 sun:{n:'RED GIANT',c:'#ff4c80',go(C){C.big=(C.big||1)*2.1;arts.push({k:'orb',C,i:0,t:0,x:pad.x,y:padY()-80,r:6,v:90,hit:new Set,l:.1});sfx.sun()}},
 grape:{n:'FULL AUTO',go(C){arts.push({k:'auto',C,t:0,n:0})}},
 nano:{n:'LOCUST SWARM',go(C){for(let i=0;i<3;i++)arts.push({k:'pest',C,t:-i*.12,x:pad.x+(i-1)*50,y:padY()-24,vx:(i-1)*260,vy:-420,r:30,n:0,q:0,z:i*2.1});sfx.bees();sfx.goo()}},
 hole:{n:'DIMENSIONAL RIFT',go(C){const l=prey().filter(b=>b.kind!=='boss'),n=l.length||1,x=l.length?l.reduce((a,b)=>a+mid(b)[0],0)/n:W/2,y=l.length?l.reduce((a,b)=>a+mid(b)[1],0)/n:H*.3;arts.push({k:'well',C,x:clamp(x,150,W-150),y,r:70,t:0,q:0,life:3.4,pop:1,l:.2});sfx.hole()}},
 wave:{n:'MOONRISE',go(C){C.big=(C.big||1)*1.5;for(let i=0;i<3;i++)arts.push({k:'arc',C,t:-i*.34,x:pad.x,y:padY(),tilt:[0,.16,-.16][i],hit:new Set,l:0});sfx.wave()}},
 volt:{n:'RAIJIN',go(C){arts.push({k:'drums',C,t:0,n:0,q:.3,x:pad.x,lit:[]});sfx.volt()}},
 saw:{n:'TITAN SAW',c:'#8e9cd0',go(C){const a=-Math.PI/2+(pad.x>W/2?-1:1)*.36;C.big=(C.big||1)*2.1;arts.push({k:'saw',C,x:clamp(pad.x,110,W-110),y:padY()-140,vx:Math.cos(a)*640,vy:Math.sin(a)*640,r:38*C.big,t:0,life:5.2,q:0,l:9,gen:0,c:9});sfx.saw()}},
 drake:{n:'DRAGON KING',go(C){C.big=(C.big||1)*1.9;arts.push({k:'drake',C,i:0,t:0,x:pad.x,y:padY()-30,a:-Math.PI/2,p:[],hit:new Set,l:.4,n:0,eat:0});sfx.drake()}},
 twin:{n:'SHADOW CLAN',go(C){for(const s of[-2,-1,1,2])arts.push({k:'twin',C,s,x:clamp(pad.x,80,W-80),y:padY()-(Math.abs(s)>1?112:66),t:0,w:duo?72:88,q:.3+Math.abs(s)*.2+(s>0?.1:0),life:duo?7.5:10});sfx.twin()}}};

/* ---- Full auto: a stream of shot, swept from side to side ---- */
STEP.auto=(o,dt)=>{
 const C=o.C;o.a=Math.sin(o.t*4.4)*.6;while(o.n<36&&o.t>.2+o.n*.07){o.n++;pad.bob=.1;shake=Math.max(shake,.16);if(o.n%3===1){sfx.grape();buzz(30)}
  for(let i=0;i<5;i++){const a=o.a+(i-2)*.075+(Math.random()-.5)*.05,v=900+Math.random()*160;pellets.push({x:pad.x+Math.sin(o.a)*30+(i-2)*4,y:padY()-34,vx:Math.sin(a)*v,vy:-Math.cos(a)*v,C,life:2.2})}}
 if(o.n>35)o.dead=true};
DRAW.auto=(g,o)=>{
 const X=P(pad.x),y=P(padY())-6,up=Math.min(1,o.t*6),on=o.n&&Math.floor(time*28)&1;g.save();g.translate(X,y);g.rotate(o.a||0);
 for(let i=0;i<4;i++){const u=Math.sin(time*30+i*TAU/4)*7;bx(g,u-3|0,-24*up,6,24*up,INK);bx(g,u-2|0,-23*up,4,22*up,i&1?'#8890a8':'#c4cce0')}bx(g,-10,-9,20,9,INK);bx(g,-9,-8,18,7,o.C.c);bx(g,-9,-8,18,2,'#ffffff');
 if(on)star(g,0,-27,15,time*20,o.C.c);g.restore()};

/* ---- Locust swarm: clouds that strip the wall, and split as they feed ---- */
const PESTS=6;
// Unlike everything else, a swarm does not win bricks over. It eats them.
const food=()=>bricks.filter(b=>goal(b)&&b.kind!=='boss'&&!ours(b));
function eat(b,n){if(b.hp>n){b.hp-=n;b.flash=Math.max(b.flash,.05)}else burn(b,b.hp,0,true)}
STEP.pest=(o,dt)=>{
 const C=o.C;if(o.t<0){o.x=pad.x;return}const end=o.t>3,F=opponent();
 if(!end&&(!o.on||o.on.hp<=0||ours(o.on))){const busy=arts.filter(p=>p.k==='pest'&&p!==o).map(p=>p.on),l=food().sort((a,b)=>gap(a,o.x,o.y)-gap(b,o.x,o.y));o.on=l.find(b=>!busy.includes(b))||l[0]||null}
 const t=end||!o.on?F:null,[x,y]=t?[t.x,t.y]:o.on?mid(o.on):[W/2,-90],l=Math.hypot(x-o.x,y-o.y)||1,v=Math.min(l*9,t?900:560),k=Math.min(1,dt*(o.t<.3?3:9));
 o.vx+=((x-o.x)/l*v+Math.sin(o.t*7+o.z)*70-o.vx)*k;o.vy+=((y-o.y)/l*v+Math.cos(o.t*6+o.z)*50-o.vy)*k;o.x=clamp(o.x+o.vx*dt,WALL+8,W-WALL-8);o.y+=o.vy*dt;
 if((o.q-=dt)<=0){o.q=.16;for(const b of bricks)if(b.hp>0&&!ours(b)&&gap(b,o.x,o.y)<o.r*.8){if(b.kind==='boss'){bite(C,b,1,.006);continue}eat(b,Math.ceil(dmg()*.4*(C.hit||1)));if(!calm)chips(clamp(o.x,b.x,b.x+b.w),clamp(o.y,b.y,b.y+b.h),C.c,1);
   if(b.hp<=0&&++o.n>1&&arts.filter(p=>p.k==='pest').length<PESTS){o.n=0;const a=Math.random()*TAU;arts.push({...o,on:null,x:o.x,y:o.y,vx:Math.cos(a)*380,vy:Math.sin(a)*380,z:Math.random()*9,q:.1});sfx.bees()}}}
 sweep((a,b)=>Math.hypot(a-o.x,b-o.y)<o.r+6);
 if(t&&l<34){o.dead=true;jab(C,duo?4:5);const s=foe?null:shipOf();if(s)bite(C,s,1,.03);burst(o.x,o.y,C.c,14);sfx.pop();shake=Math.max(shake,.2)}else if(o.y<-70||o.t>8)o.dead=true};
DRAW.pest=(g,o)=>{
 if(o.t<0)return;const X=P(o.x),y=P(o.y),r=P(o.r)*Math.min(1,.4+o.t*2),n=calm?16:34;g.globalAlpha=.34;disc(g,X,y,r*.8,INK);g.globalAlpha=1;
 for(let i=0;i<n;i++){const a=i*2.4+time*(i&1?6:-5)+o.z,q=r*(.25+.95*Math.abs(Math.sin(i*1.7+time*(1.6+i%5*.4)))),p=X+Math.cos(a)*q|0,s=y+Math.sin(a)*q*.75|0,f=Math.floor(time*30+i)&1;bx(g,p-1,s-1,5,4,INK);bx(g,p,s,3,2,i%4?o.C.c:'#ffffff');bx(g,p+(i&1?-1:2),s-(f?3:2),2,f?2:1,'#d8fff2')}};

/* ---- Raijin: seven war drums over the paddle, each beat a bolt ---- */
const drumAt=(o,i)=>{const a=-Math.PI+(i+.5)/7*Math.PI;return[clamp(o.x,120,W-120)+Math.cos(a)*112,padY()-58+Math.sin(a)*84]};
STEP.drums=(o,dt)=>{
 const C=o.C;o.x+=(pad.x-o.x)*Math.min(1,dt*7);for(let i=0;i<7;i++)o.lit[i]=Math.max(0,(o.lit[i]||0)-dt*5);if(o.t<.35||(o.q-=dt)>0)return;
 if(o.n>=20){o.dead=true;return}o.q=.115;const i=(o.n++*3)%7,[x,y]=drumAt(o,i),l=prey().filter(goal),F=target();o.lit[i]=1;sfx.volt();shake=Math.max(shake,.2);buzz(20);
 if(F&&(o.n%4===0||!l.length)){bolt(C,x,y,F.x,F.y,1);jab(C,8);ring(F.x,F.y,90,C.c);return}
 const b=l[Math.random()*l.length|0];if(!b)return;const[p,q]=mid(b);bolt(C,x,y,p,q,1);bite(C,b,2.6,.026);ring(p,q,56,C.c);sweep((a,c)=>Math.hypot(a-p,c-q)<80);
 for(const e of closest(p,q,3,96,new Set([b]))){const[a,c]=mid(e);bolt(C,p,q,a,c);bite(C,e,1.2,.012)}};
DRAW.drums=(g,o)=>{
 const C=o.C,e=Math.min(1,o.t*4),out=o.n>=20?0:1;for(let i=0;i<7;i++){const[a,b]=drumAt(o,i),X=P(a),y=P(b),f=o.lit[i]||0,r=10*e*(1+f*.3);if(f>0){g.globalAlpha=.4*f;disc(g,X,y,r*1.9,C.c);g.globalAlpha=1}disc(g,X,y,r+1.5,INK);disc(g,X,y,r,f>.3?'#ffffff':C.c);disc(g,X,y,r*.72,'#1a1030');
  // three commas chasing each other, the thunder drum's mark
  for(let k=0;k<3;k++){const q=k*TAU/3+time*(f>0?9:2);disc(g,X+Math.cos(q)*r*.34,y+Math.sin(q)*r*.34,r*.2,f>.3?'#ffffff':C.c2)}}};

/* ---- Extra dressing for the ones that share a shot with arts.js ---- */
{const ram=DRAW.ram,orb=DRAW.orb,well=DRAW.well;
 // Gigabeam: two strands wind round the column
 DRAW.ram=(g,o,w,h)=>{if(!o.C.max||o.t<.35){ram(g,o,w,h);return}const X=P(o.x),y0=P(padY())-2,q=P(o.R||60)*Math.min(1,(o.t-.35)*10)*1.42,run=front=>{for(let j=10;j<y0;j+=5)for(const s of[0,Math.PI]){const a=j*.055+time*15+s,z=Math.cos(a);if(z>0!==front)continue;const r=4.5+2.5*z;bx(g,X+Math.sin(a)*q-r|0,j,r*2|0,6,front?z>.6?'#ffffff':o.C.c2:own().deep)}};run(false);ram(g,o,w,h);run(true)};
 // Red giant: long tongues of flame off a swollen sun
 DRAW.orb=(g,o)=>{if(o.C.max){const X=P(o.x),y=P(o.y),r=P(o.r);for(let i=0;i<22;i++){const a=i/22*TAU+time*.5,l=r*(1.12+.3*Math.abs(Math.sin(time*5+i*1.9)));blade(g,X+Math.cos(a)*r*.82,y+Math.sin(a)*r*.82,X+Math.cos(a+.22)*l,y+Math.sin(a+.22)*l,r*.1,i%2?'#ff6a2c':'#ffb03c')}}orb(g,o)};
 // Singularity: the wall's light is drawn out in threads
 DRAW.well=(g,o)=>{well(g,o);if(!o.C.max||o.on)return;const X=P(o.x),y=P(o.y);for(const b of bricks)if(b.hp>0&&gap(b,o.x,o.y)<o.r){const[a,c]=mid(b).map(P),k=(time*1.8+b.s*7)%1;for(let i=0;i<4;i++){const u=(k+i*.25)%1,v=u*u,t=Math.atan2(c-y,a-X)+v*1.6,l=Math.hypot(a-X,c-y)*(1-v);bx(g,X+Math.cos(t)*l|0,y+Math.sin(t)*l|0,u<.6?3:2,2,i&1?o.C.c:'#ffffff')}}};
 const step=STEP.well;STEP.well=(o,dt)=>{if(o.C.max&&!o.on)o.r=(70+150*Math.min(1,o.t/2.4))*(o.C.big||1);step(o,dt)}}

/* ---- Nanobots alone eat the wall as well, a brick at a time ---- */
const meal=()=>bricks.find(b=>b.meal===seat()+1&&goal(b)&&!ours(b));
function nibble(){
 let b=meal();if(!b){const o=bots[0],l=food().filter(b=>b.kind==='brick').sort((a,c)=>gap(a,o.x,o.y)-gap(c,o.x,o.y));b=l[0];if(!b)return;b.meal=seat()+1;b.crumbs=0}
 b.crumbs+=b.max*.1;const n=Math.floor(b.crumbs+1e-6);if(!calm)chips(b.x+Math.random()*b.w,b.y+Math.random()*b.h,BOT,1);if(n){b.crumbs-=n;eat(b,n)}}
