// The newer loadout weapons, and the combos. Wear two weapons and they fuse into a third, good for one use until a
// boss goes down (or, with two players, until the next round). What one weapon alone gets instead is in solo.js. One of the pair is the shot, the other is what the
// shot does on its way: Singularity Strike is a sun bomb that drags everything in as it climbs, then bursts.
let arts=[];
// Whichever comes first in this list is the shot.
const RANK=['drake','beam','sun','saw','wave','grape','volt','hole','twin','nano'];
const MIXES={
 drake:{beam:'DRAGON BREATH',sun:'SOLAR WYRM',saw:'RAZORBACK',wave:'LEVIATHAN',grape:'DRAGONFIRE',volt:'STORM DRAGON',hole:'VOID SERPENT',twin:'HYDRA',nano:'MECHA DRAGON'},
 beam:{sun:'SOLAR FLARE',saw:'LASER CHAINSAW',wave:'SKYLINE CUTTER',grape:'PRISM CANNON',volt:'THUNDERLANCE',hole:'EVENT HORIZON',twin:'TRIDENT',nano:'MELTDOWN'},
 sun:{saw:'RING OF FIRE',wave:'SUNSET SLASH',grape:'SUPERNOVA',volt:'SOLAR STORM',hole:'SINGULARITY STRIKE',twin:'TRIPLE SUNSET',nano:'DYSON SWARM'},
 saw:{wave:'BLADE DANCE',grape:'SCRAPSTORM',volt:'LIVE WIRE',hole:'VOID GRINDER',twin:'BUZZ KILL',nano:'REPLICATOR'},
 wave:{grape:'SHATTER WAVE',volt:'SHOCKWAVE',hole:'RIPTIDE',twin:'THOUSAND CUTS',nano:'LIVING TIDE'},
 grape:{volt:'THUNDERSHOT',hole:'GRAVITY BOMBS',twin:'CROSSFIRE',nano:'KILLER BEES'},
 volt:{hole:'DARK STORM',twin:'TWIN THUNDER',nano:'POWER GRID'},
 hole:{twin:'TRIPLE ECLIPSE',nano:'GREY GOO'},
 twin:{nano:'HIJACK'}};
const mixOf=l=>{if(!l||!l.length)return null;if(l.length<2)return{a:l[0],b:null,n:SOLO[l[0]].n};const[a,b]=[...l].sort((p,q)=>RANK.indexOf(p)-RANK.indexOf(q));return{a,b,n:MIXES[a][b]}};
// What a weapon can take off a rival (out of 100) and off a boss (a share of its armour), all hits together.
const CAP={volt:[13,.1],saw:[17,.14],drake:[23,.17],twin:[12,.08],mix:[44,.27]};

/* ---- Hits ---- */
const closest=(x,y,n,far=1e9,skip)=>bricks.filter(b=>goal(b)&&!(skip&&skip.has(b))).map(b=>[gap(b,x,y)+(ours(b)?600:0),b]).filter(p=>p[0]<far).sort((p,q)=>p[0]-q[0]).slice(0,n).map(p=>p[1]);
const target=()=>foe&&!foe.out?foe:null;
function bite(C,b,d,share=.01){
 if(b.hp<=0)return;
 if(b.kind==='boss'){if(C.ship<=0)return;const n=Math.max(1,Math.round(b.max*Math.min(share*(C.up||1),C.ship)));C.ship-=n/b.max;hurt(b,n,true)}else burn(b,dmg()*d*(C.hit||1))}
function jab(C,d){const F=target();if(!F||C.bud<=0)return;d=Math.min(d*(C.up||1),C.bud);C.bud-=d;hitFoe(d);sparks(F.x,F.y,C.c,2)}
// Nanobots left behind on a brick: they eat it for a few seconds and may crawl over to the next one.
function infect(b,t=3.6){if(b.hp>0&&!(b.rot>0)){b.rot=t;b.rq=.3;b.rs=duo?duo.turned:0}}
function rotStep(dt){const me=duo?duo.turned:0;for(const b of bricks)if(b.rot>0&&b.hp>0&&b.rs===me){b.rot-=dt;if((b.rq-=dt)<=0){b.rq=.3;const t=b.rot;if(b.kind==='boss')hurt(b,Math.max(1,b.max*.004|0),true);else burn(b,dmg()*.7+b.max*.06,0,true);if(t>.8&&Math.random()<.24){const o=closest(b.x+b.w/2,b.y+b.h/2,1,52,new Set(bricks.filter(o=>o===b||o.rot>0)))[0];if(o)infect(o,t*.8)}}}}
let boomAt=0;
function blast(C,x,y,r,d,own2=1){
 r*=C.big||1; rings.push({x,y,r:r*1.15,l:.36,m:.36});ring(x,y,r*2,C.c2||C.c);burst(x,y,C.c2||C.c,14);shake=Math.max(shake,.14);if(Math.abs(time-boomAt)>.07){boomAt=time;sfx.boom()}
 for(const b of bricks)if(b.hp>0&&gap(b,x,y)<r)bite(C,b,d,.02*own2);sweep((a,b)=>Math.hypot(a-x,b-y)<r);
 const F=target();if(F&&Math.hypot(Math.max(0,Math.abs(F.x-x)-F.w/2),F.y-y)<r)jab(C,2.5+d*2)}
function bolt(C,a,b,c,d,big){arts.push({k:'bolt',C,p:[a,b,c,d],t:0,big})}
function arc(C,x,y,n){for(const b of closest(x,y,n,215)){const[a,c]=mid(b);bolt(C,x,y,a,c);bite(C,b,1.3,.012)}const F=target();if(F&&Math.hypot(F.x-x,F.y-y)<250){bolt(C,x,y,F.x,F.y);jab(C,2.6)}if(Math.abs(time-boomAt)>.09){boomAt=time;sfx.zip()}}
function ray(C,x,y,a){
 arts.push({k:'ray',C,x,y,a,t:0});const s=Math.sin(a),c=Math.cos(a),off=(p,q)=>Math.abs((p-x)*s-(q-y)*c);for(const b of bricks)if(b.hp>0&&off(...mid(b))<26+Math.abs(s)*14)bite(C,b,2,.015);
 const F=target();if(F&&off(F.x,F.y)<18+F.w/2*Math.abs(s))jab(C,3.4);if(Math.abs(time-boomAt)>.08){boomAt=time;sfx.zip()}}

/* ---- What a shot does on its way. s: how big, 1 for the last and largest ---- */
const LOAD={
 beam(C,x,y,s,a){if(a!==undefined){for(let i=0;i<(s>=1?5:1);i++)ray(C,x,y,a+(s>=1?(i-2)*.32:0))}else if(s>=1)for(let i=0;i<4;i++)ray(C,x,y,i*Math.PI/4+.2);else ray(C,x,y,(Math.random()-.5)*.6)},
 sun(C,x,y,s){blast(C,x,y,58+92*s,1+2*s)},
 saw(C,x,y,s){for(let i=0;i<(s>=1?4:1);i++)if(arts.filter(o=>o.k==='saw'&&o.mini).length<9){const a=-Math.random()*Math.PI;arts.push({k:'saw',C,x:clamp(x,40,W-40),y,vx:Math.cos(a)*620,vy:Math.sin(a)*620,r:19,t:0,life:1.5+s*.5,mini:1,q:0,l:9})}},
 wave(C,x,y,s){for(const d of[-1,1])arts.push({k:'cres',C,x,y,d,t:0,h:36+30*s,hit:new Set})},
 grape(C,x,y,s){const n=s>=1?22:8,o=Math.random();for(let i=0;i<n;i++){const a=(i+o)/n*TAU,v=700+Math.random()*160;pellets.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,C,life:.7})}},
 volt(C,x,y,s){arc(C,x,y,s>=1?7:3)},
 hole(C,x,y,s){arts.push({k:'well',C,x,y,r:64+62*s,t:0,q:0,life:.55+.55*s,pop:s>=1})},
 nano(){},twin(){}};
const carry=(C,x,y,s,a)=>{if(C.b)LOAD[C.b](C,x,y,s,a)};

/* ---- The shots: how each one starts ---- */
const START={
 drake(C,i){arts.push({k:'drake',C,i,t:-i*.16,x:pad.x+(i?i*2-3:0)*46,y:padY()-20,a:-Math.PI/2+(i?i*2-3:0)*.6,p:[],hit:new Set,l:.4,n:0,eat:0});if(!i)sfx.drake()},
 beam(C,i){arts.push({k:'ram',C,i,t:0,x:pad.x,q:0,l:0,n:0});if(!i)sfx.beam()},
 sun(C,i){arts.push({k:'orb',C,i,t:0,x:pad.x,y:padY()-80,r:6,v:C.b==='hole'?120:C.nano?110:240,hit:new Set,l:.1});if(!i)sfx.sun();if(C.b==='hole')arts.push({k:'well',C,on:arts[arts.length-1],r:165,t:0,q:0,life:99})},
 saw(C,i,n){const a=-Math.PI/2+(n>1?(i-1)*.7:(Math.random()<.5?-1:1)*.42);arts.push({k:'saw',C,x:pad.x,y:padY()-60,vx:Math.cos(a)*720,vy:Math.sin(a)*720,r:(n>1?30:38)*(C.big||1),t:0,life:C.mix?4.4:4,q:0,l:.3,gen:0,c:.55});if(!i)sfx.saw();if(C.b==='hole')arts.push({k:'well',C,on:arts[arts.length-1],r:112,t:0,q:0,life:99})},
 wave(C,i,n){for(let j=0;j<(n>1?2:1);j++)if(n===1||i*2+j<5)arts.push({k:'arc',C,t:-(i*2+j)*.15,x:pad.x,y:padY(),tilt:n>1?((i*2+j)%3-1)*.22:0,thin:n>1,hit:new Set,l:0});if(!i)sfx.wave();if(C.b==='hole')arts.push({k:'well',C,on:arts[arts.length-1],r:150,t:0,q:0,life:99})},
 grape(C,i){if(!i)arts.push({k:'gun',C,t:0,n:0})},
 volt(C,i){arts.push({k:'hop',C,x:pad.x,y:padY()-8,t:-i*.09,q:0,n:C.mix?14:12,m:0,hit:new Set,i});if(!i)sfx.volt()},
 hole(C,i,n){const l=prey();let q=l[0],m=-1;for(const b of l){const n=l.filter(o=>Math.hypot(o.x-b.x,o.y-b.y)<115).length;if(n>m){m=n;q=b}}const[x,y]=q?mid(q):[W/2,H*.3];
  arts.push({k:'well',C,x:n>1?clamp(x+(i-1)*170,90,W-90):x,y:n>1&&i!==1?y+46:y,r:(n>1?98:135)*(C.big||1),t:0,q:0,life:2.8,pop:1,l:.2});if(!i)sfx.hole()},
 twin(C){arts.push({k:'twin',C,s:0,x:clamp(pad.x,80,W-80),y:padY()-66,t:0,w:duo?80:96,q:.5,life:duo?7.5:11});sfx.twin()}};
function send(a,b,u,max){
 const cut=duo?.68:1,cap=CAP[b||max?'mix':a],C={k:a,b,max,mix:!!(b||max),c:POW[a].c,c2:b||max?huesOf({a,b})[1]:null,bud:cap[0]*cut,ship:cap[1]},n=b==='twin'?3:1;C.nano=b==='nano';if(u)charm(C,u);if(rel('might')){C.up=1+rel('might')*.25;C.bud*=C.up;C.ship*=C.up;C.hit=(C.hit||1)*C.up}if(max)SOLO[a].go(C);else if(C.nano&&SWARM[a])SWARM[a](C);else for(let i=0;i<n;i++)START[a](C,i,n)}
for(const k of['drake','saw','volt','twin'])FIRE[k]=()=>{send(k,null);buzz([20,30,120])};
// The two worn weapons slam together: play stops for a moment, the name is cut in, and out it comes.
function fuse(){
 const m=mixOf(G.mods),s=shipOf(),u=G.power||G.perk;if(!m||mode!=='play'||clearT||cutin||arrive||halted()||duo&&duo.wait>0)return;
 if(G.mixed||s&&s.away){sfx.no();return}
 if(rel('encore')&&!G.enc)G.enc=true;else G.mixed=true;versus=null;cutin={t:0,mix:m,s:duo?duo.turned:0,u:u&&u.id};sfx.mix();buzz([30,30,30,30,260]);jolt2=.5;send(m.a,m.b,u&&u.id,!m.b);save();ui();if(duo)duoUi()}
// The button, its two colours the two weapons'. S: a seat in a two-player match.
const mixButton=S=>{const m=mixOf(S?S.mods:G.mods);if(!m)return'';const[c,d]=huesOf(m);return`<button class="${S?'sq ':'slot on '}ab mix" ${S?`data-d="${S.i}2"`:'data-a="2"'} tabindex="-1" aria-label="${m.n}${!S&&rel('encore')&&!G.mixed?`, ${G.enc?1:2} left`:''}" style="--c:${c};--c2:${d}">${icon(POW[m.a].p)}${m.b?icon(POW[m.b].p):''}${S?'':`<b>${m.n}</b>${rel('encore')?`<i class="${G.mixed?'':G.enc?'one':'two'}"></i>`:''}`}</button>`};
// Whatever small power-up is in effect gets fused in as well.
const CHARM={wide:'GIANT',net:'GUARDIAN',slow:'FROZEN',heavy:'HEAVY',seek:'HUNTING'};
function charm(C,u){
 if(u==='wide')C.big=1.35;
 if(u==='heavy'){C.bud*=1.3;C.ship*=1.3;C.hit=1.6}
 if(u==='seek'){C.bud*=1.15;arts.push({k:'pack',C,t:-.3})}
 if(u==='net'){const n=G.power||G.perk;n.saves=Math.min(9,(n.saves||0)+2);if(n.left<20)n.left=20;ring(pad.x,padY(),400,POW.net.c)}
 if(u==='slow'){const F=target(),s=shipOf();if(duo)theirs().ice=2.2;else if(F)F.stun=Math.max(F.stun,2.4);else if(s)s.hack=2.6;for(const o of rocks)if(!o.back&&(!duo||o.s===duo.turned)){o.vx*=.3;o.vy*=.3}ring(W/2,H*.2,500,POW.slow.c)}}
let jolt2=0;

/* ---- Step by step ---- */
const STEP={
 drake(o,dt){
  const C=o.C;if(o.t<0)return;const end=o.t>(C.max?3.6:C.nano?3.1:C.mix?2.7:2.2),T=end||!bricks.some(goal)?opponent():null;let tx=o.x,ty=-500;
  if(!o.gone&&T){tx=T.x;ty=T.y}else if(!o.gone){let b=closest(o.x,o.y,1,1e9,o.hit)[0];if(!b){o.hit.clear();b=closest(o.x,o.y,1)[0]}if(b)[tx,ty]=mid(b)}
  const w=Math.atan2(ty-o.y,tx-o.x)-o.a,turn=(8+(end?(o.t-2)*12:0))*dt;o.a+=clamp(Math.atan2(Math.sin(w),Math.cos(w)),-turn,turn);const a=o.a+Math.sin(o.t*13+o.i*2)*.5,v=(end?840:640)*dt;
  o.x=clamp(o.x+Math.cos(a)*v,WALL+16,W-WALL-16);o.y=Math.min(padY()-10,o.y+Math.sin(a)*v);o.p.push(o.x,o.y);if(o.p.length>(o.gone?0:C.nano?Math.min(280,44+o.eat*18):C.b==='twin'?100:C.max?210:140))o.p.splice(0,o.gone?4:2);
  for(const b of bricks)if(b.hp>0&&!o.hit.has(b)&&gap(b,o.x,o.y)<(C.max?50:C.nano?24+Math.min(22,o.eat*2):28)){o.hit.add(b);bite(C,b,C.nano?2+o.eat*.3:2.6,.05);if(C.nano){o.eat++;sfx.clank(o.eat)}shake=Math.max(shake,.12)}sweep((x,y)=>Math.hypot(x-o.x,y-o.y)<48);
  if(!o.gone&&C.b&&(o.l-=dt)<=0){o.l=C.b==='hole'?.42:.27;carry(C,o.x,o.y,.5,C.b==='beam'?o.a:undefined)}
  if(!o.gone&&T&&Math.hypot(T.x-o.x,T.y-o.y)<44){o.gone=true;jab(C,C.b==='twin'?8:C.nano?26+Math.min(14,o.eat*1.4):C.max?34:21);const s=shipOf();if(s)bite(C,s,1,.14);ring(o.x,o.y,150,C.c);shake=Math.max(shake,.5);sfx.smash();carry(C,o.x,o.y+30,1,C.b==='beam'?Math.PI/2:undefined)}
  if(o.gone&&o.p.length<6||o.t>7)o.dead=true},
 ram(o,dt){
  const C=o.C,off=o.i?(o.i===1?-1:1)*124:0,T=tierOf(G.floor),R=((C.b==='twin'?25:38)+T*3)*(C.big||1);o.x+=(clamp(pad.x+off,WALL+20,W-WALL-20)-o.x)*Math.min(1,dt*14);if(o.t<.35)return;shake=Math.max(shake,.24);o.R=R;
  if((o.q-=dt)<=0){o.q=.08;for(const b of bricks)if(b.hp>0&&Math.abs(o.x-clamp(o.x,b.x,b.x+b.w))<R)bite(C,b,1.3,.018);const F=target();if(F&&Math.abs(F.x-o.x)<F.w/2+R-10)jab(C,C.nano?1.1:1.7);ppu.wave=Math.min(6,ppu.wave+1);if(C.nano)melt(C,o,R)}sweep((x,y)=>Math.abs(x-o.x)<R+8);
  if(C.b&&!C.nano&&(o.l-=dt)<=0){o.l=C.b==='hole'?.26:.16;carry(C,o.x,padY()-60-(++o.n*.382%1)*(padY()-120),.5)}
  if(o.t>(C.max?2.8:2.1)){if(C.nano)release(C,o.x,90,10,1);carry(C,o.x,80,1);o.dead=true}},
 orb(o,dt){
  const C=o.C,T=tierOf(G.floor),R=(50+T*4)*(o.i?.68:1)*(C.big||1),side=o.i?(o.i===1?-1:1):0;
  if(C.nano)dyson(C,o,dt);if(o.t<1){o.r=6+(R-6)*Math.pow(o.t,.7);o.x+=(clamp(pad.x+side*110,60,W-60)-o.x)*Math.min(1,dt*12);o.y=padY()-40-o.r;return}
  if(o.sink>0){o.r=Math.max(10,o.r-dt*70);if((o.sink-=dt)>0)return;blast(C,o.x,o.y,235,4,12);jab(C,30);o.dead=true}
  else{const q=opponent()||{x:W/2,y:20},l=Math.hypot(q.x-o.x,q.y-o.y)||1,k=Math.min(l,o.v*dt);o.v+=(C.b==='hole'?560:C.nano?620:C.max?640:1500)*dt;o.x+=(q.x-o.x)/l*k+side*Math.cos(Math.min(3.1,(o.t-1)*4))*260*dt;o.y+=(q.y-o.y)/l*k;
   for(const b of bricks)if(b.hp>0&&b.kind!=='boss'&&!o.hit.has(b)&&gap(b,o.x,o.y)<o.r){o.hit.add(b);bite(C,b,4)}sweep((x,y)=>Math.hypot(x-o.x,y-o.y)<o.r+10);
   if(C.b&&C.b!=='hole'&&!C.nano&&(o.l-=dt)<=0){o.l=.14;carry(C,o.x,o.y,.5)}
   if(l>38)return;if(C.b==='hole'){o.sink=.45;sfx.hole();return}blast(C,o.x,o.y,side?110:155,3,side?5:12);jab(C,side?8:C.max?36:20);carry(C,o.x,o.y+20,1);if(C.nano)release(C,o.x,o.y+30,14,0);o.dead=true}
  flare=1;stopT=.14;shake=1;ppu.wave=14;for(let i=0;i<3;i++)ring(o.x,o.y,160+i*110,['#ff6a2c','#ffd24a',C.c2||'#ffffff'][i]);burst(o.x,o.y,'#ffb03c',110,2.6);sfx.nova();buzz(300)},
 saw(o,dt){
  const C=o.C,F=target();let v=o.grind>0?.5:1;o.grind=(o.grind||0)-dt;o.a=(o.a||0)+dt*26;
  const b=closest(o.x,o.y,1)[0],T=F&&(!b||o.mini!==1&&C.mix&&Math.sin(o.t*2.4)>0)?F:null;if(b||T){const[x,y]=T?[T.x,T.y]:mid(b),w=Math.atan2(y-o.y,x-o.x)-Math.atan2(o.vy,o.vx),a=Math.atan2(o.vy,o.vx)+clamp(Math.atan2(Math.sin(w),Math.cos(w)),-(T?4:1.5)*dt,(T?4:1.5)*dt),s=Math.hypot(o.vx,o.vy);o.vx=Math.cos(a)*s;o.vy=Math.sin(a)*s}
  o.x+=o.vx*v*dt;o.y+=o.vy*v*dt;const r=o.r,hit=(s)=>{sparks(o.x,o.y,C.c2||'#ffffff',3);if(!o.mini){shake=Math.max(shake,.1);sfx.iron()}};
  if(o.x<WALL+r){o.x=WALL+r;o.vx=Math.abs(o.vx);hit()}if(o.x>W-WALL-r){o.x=W-WALL-r;o.vx=-Math.abs(o.vx);hit()}if(o.y<14+r){o.y=14+r;o.vy=Math.abs(o.vy);hit()}if(o.y>padY()-40-r){o.y=padY()-40-r;o.vy=-Math.abs(o.vy);hit()}
  if((o.q-=dt)<=0){o.q=.09;for(const b of bricks)if(b.hp>0&&gap(b,o.x,o.y)<r){o.grind=.08;bite(C,b,o.mini?.7:1,.012);if(!calm)sparks(o.x,o.y,C.c,1)}if(F&&Math.abs(F.x-o.x)<F.w/2+r&&Math.abs(F.y-o.y)<r+10){o.grind=.08;jab(C,o.mini?1:C.nano?1.7:3)}}
  sweep((x,y)=>Math.hypot(x-o.x,y-o.y)<r+10);if(!o.mini&&C.b&&C.b!=='hole'&&(o.l-=dt)<=0){o.l=.36;carry(C,o.x,o.y,.5)}
  if(C.nano&&!o.mini&&(o.c-=dt)<=0)copy(C,o);
  if(o.t>o.life){if(!o.mini)carry(C,o.x,o.y,1);ring(o.x,o.y,r*4,C.c);o.dead=true}},
 arc(o,dt){
  if(o.t<0){o.x=pad.x;return}const C=o.C;o.y-=(o.thin?1050:o.back?-640:780)*dt;const r=o.R=Math.max(C.nano&&o.R||0,60+(padY()-o.y)*.8*(C.big||1)),at=x=>o.y+(x-o.x)*o.tilt;
  for(const b of bricks)if(b.hp>0&&!o.hit.has(b)&&Math.abs(o.x-clamp(o.x,b.x,b.x+b.w))<r&&(o.back?b.y<at(b.x+31):b.y+b.h>at(b.x+31))){o.hit.add(b);bite(C,b,o.thin?1.6:C.nano?1.7:3,o.thin||C.nano?.05:.14);if(C.nano)infect(b,2.4)}sweep((x,y)=>Math.abs(y-at(x))<40&&Math.abs(x-o.x)<r);
  const F=target();if(F&&!o.f&&at(F.x)<F.y+10&&Math.abs(F.x-o.x)<r+F.w/2){o.f=1;jab(C,o.thin?6:C.nano?14:16)}
  if(C.nano&&turnTide(C,o))return;if(C.b&&!C.nano&&C.b!=='hole'&&C.b!=='twin'&&(o.l-=dt)<=0){o.l=.085;carry(C,clamp(o.x+(Math.random()*2-1)*r*.8,50,W-50),o.y+10,.4)}
  if(o.y<20&&!o.end){o.end=1;carry(C,clamp(o.x,60,W-60),70,1)}if(o.y<-60)o.dead=true},
 gun(o,dt){
  const C=o.C;if(o.t<o.n*.24)return;o.n++;pad.bob=.15;shake=Math.max(shake,.3);sfx.grape();buzz(40);ring(pad.x,padY()-8,90,C.c);
  const put=(x,y,a)=>arts.push({k:'shell',C,x,y,vx:Math.sin(a)*820,vy:-Math.cos(a)*820,t:0});for(const a of[-.24,0,.24])put(pad.x+a*60,padY()-14,a+(Math.random()-.5)*.06);if(C.b==='twin')for(const s of[-1,1])for(const y of[.62,.46])put(W/2+s*(W/2-34),H*y,-s*(1.05+Math.random()*.2));if(o.n>2)o.dead=true},
 shell(o,dt){
  const C=o.C;o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.x<WALL+10||o.x>W-WALL-10)o.vx*=-1;const F=target(),b=bricks.find(b=>live(b)&&gap(b,o.x,o.y)<12),f=F&&o.y<F.y+16&&Math.abs(o.x-F.x)<F.w/2+12;sweep((x,y)=>Math.hypot(x-o.x,y-o.y)<26);
  if(o.vy>0&&o.y>padY()-90){o.dead=true;return}if(b||f||o.y<WALL+8){o.dead=true;blast(C,o.x,o.y,C.b==='twin'?72:62,1.7,1.5);if(f)jab(C,5);carry(C,o.x,o.y,.6)}},
 hop(o,dt){
  if(o.t<0)return;if((o.q-=dt)>0)return;o.q=.055;const C=o.C,b=o.n-->0&&(closest(o.x,o.y,1,300,o.hit)[0]||closest(o.x,o.y,1,1e9,o.hit)[0]);
  if(b){const[x,y]=mid(b);o.hit.add(b);bolt(C,o.x,o.y,x,y,1);bite(C,b,2.8,.05);o.x=x;o.y=y;ring(x,y,60,C.c);if(++o.m%2===0)carry(C,x,y,.5);sweep((p,q)=>Math.hypot(p-x,q-y)<70);if(o.m%3===1)sfx.zip();return}
  const T=opponent();if(T){bolt(C,o.x,o.y,T.x,T.y,1);jab(C,C.mix?C.b==='twin'?9:18:13);const s=shipOf();if(s)bite(C,s,1,.08);ring(T.x,T.y,120,C.c);carry(C,T.x,T.y+34,1);shake=Math.max(shake,.35);sfx.volt()}o.dead=true},
 well(o,dt){
  const C=o.C;if(o.on){o.x=o.on.x;o.y=o.on.y;if(o.on.dead||!arts.includes(o.on)){o.dead=true;return}if(o.on.t<(o.on.k==='orb'?1:0))return}
  if((o.q-=dt)<=0){o.q=.11;for(const b of bricks)if(b.hp>0&&gap(b,o.x,o.y)<o.r){bite(C,b,o.on?.85:.5,.007)}const F=target();if(F&&Math.hypot(F.x-o.x,F.y-o.y)<o.r+30)jab(C,.8)}
  sweep((x,y)=>Math.hypot(x-o.x,y-o.y)<o.r+20);const F=target();if(F&&Math.abs(F.y-o.y)<o.r+190)F.x+=clamp(o.x-F.x,-170*dt,170*dt);
  if(o.t>o.life){o.dead=true;if(o.pop)blast(C,o.x,o.y,o.r*1.15,2.2,4);if(o.pop&&C.k==='hole')jab(C,14)}},
 cres(o,dt){
  o.x+=o.d*980*dt;for(const b of bricks)if(b.hp>0&&!o.hit.has(b)&&Math.abs(b.y+b.h/2-o.y)<o.h+12&&(o.x-b.x)*(o.x-b.x-b.w)<900){o.hit.add(b);bite(o.C,b,1.8,.03)}
  const F=target();if(F&&!o.f&&Math.abs(F.y-o.y)<o.h+8&&Math.abs(F.x-o.x)<F.w/2+14){o.f=1;jab(o.C,4)}if(o.x<-30||o.x>W+30)o.dead=true},
 twin(o,dt){
  const C=o.C;let t=null,m=9;for(const b of balls)if(!b.stuck&&!(b.hold>0)&&b.vy>0&&b.y<o.y+10){const q=(o.y-b.y)/b.vy;if(t===null||q<m){m=q;t=b}}
  const lane=C.max,hx=clamp(pad.x+(o.s||(pad.x>W/2?-1:1))*130,o.w/2+WALL,W-WALL-o.w/2),x=t&&t.y>H*.3&&(!lane||Math.abs(t.x-hx)<120)?t.x:hx;o.x=clamp(o.x+clamp(x-o.x,-640*dt,640*dt),WALL+o.w/2,W-WALL-o.w/2);
  for(const b of balls)if(!b.stuck&&!b.dead&&b.vy>0&&b.y>o.y-14&&b.y<o.y+14&&Math.abs(b.x-o.x)<o.w/2+8){const e=clamp((b.x-o.x)/(o.w/2),-1,1);b.foe=false;b.crit=true;b.vx=Math.sin(e);b.vy=-Math.cos(e);b.idle=0;if(b.rally!==undefined)b.rally++;o.bob=.15;ring(b.x,o.y,70,C.c);sfx.edge()}
  o.bob=Math.max(0,(o.bob||0)-dt);for(const r of rocks)if(!r.back&&(!duo||r.s===duo.turned)&&Math.abs(r.x-o.x)<o.w/2+r.r&&Math.abs(r.y-o.y)<16){r.dead=true;chips(r.x,r.y,C.c,5)}
  // it throws blades of its own
  if((o.q-=dt)<=0){o.q=.85;const l=closest(o.x,o.y-200,4),b=l[Math.random()*l.length|0],T=opponent();if(b){const[x,y]=mid(b);slash(o.x,o.y,x,y,4,.16);slash(x-50,y+22,x+50,y-22,5,.2);bite(C,b,1.8,.018);sfx.toss()}else if(T){slash(o.x,o.y,T.x,T.y,5,.18);sfx.crit()}if(T&&(foe&&foe.open||!b))jab(C,1.2)}
  if(o.t>o.life){o.dead=true;burst(o.x,o.y,C.c,30);ring(o.x,o.y,120,C.c);sfx.twin()}},
 bolt(o){if(o.t>(o.big?.26:.15))o.dead=true},ray(o){if(o.t>.2)o.dead=true}};
function artsStep(dt){if(jolt2>0){jolt(jolt2);flash=0;jolt2=0}rotStep(dt);for(const o of arts.slice()){o.t+=dt;STEP[o.k](o,dt)}arts=arts.filter(o=>!o.dead)}

/* ---- Looks ---- */
const stroke=(g,l,k,w)=>{g.strokeStyle=k;g.lineWidth=w;for(const s of l){g.beginPath();for(const[X,y]of s)g.lineTo(X,y);g.stroke()}};
// A whirlpool of light around a black disc.
function vortex(g,X,y,r,e,c,d){
 g.globalAlpha=.5;disc(g,X,y,r*.95*e,INK);g.globalAlpha=1;const n=calm?60:r*2.2|0;for(let i=0;i<n;i++){const u=1-(time*(1+i%3)*.55+i*.618)%1,a=i*2.4+time*5-u*3,q=r*(.32+u*.75)*e;bx(g,X+Math.cos(a)*q|0,y+Math.sin(a)*q*.86|0,i%4?2:3,i%4?1:2,[c,d,c,own().pale][i%4])}
 disc(g,X,y,r*.36*e+1,d);disc(g,X,y,r*.33*e,COAL)}
// A saw blade: hooked teeth, a steel face, a ring in the second weapon's colour.
function sawBlade(g,X,y,r,a,c,d){
 for(const[k,z]of[[INK,2],[c,0]]){g.fillStyle=k;g.beginPath();for(let i=0;i<12;i++){const p=a+i*TAU/12;g.lineTo(X+Math.cos(p)*(r*1.22+z),y+Math.sin(p)*(r*1.22+z));g.lineTo(X+Math.cos(p+.12)*(r*.94+z),y+Math.sin(p+.12)*(r*.94+z))}g.fill()}
 disc(g,X,y,r*.8,'#6a7494');disc(g,X,y,r*.72,'#c4cce0');for(let i=0;i<5;i++){const p=a*1.0+i*TAU/5;disc(g,X+Math.cos(p)*r*.46,y+Math.sin(p)*r*.46,r*.13,INK)}disc(g,X,y,r*.27,d);disc(g,X,y,r*.12,INK);
 g.globalAlpha=.5;g.strokeStyle='#ffffff';g.lineWidth=1.2;for(const q of[0,2.2,4.2]){g.beginPath();g.arc(X,y,r*.98,a*1.7+q,a*1.7+q+.9);g.stroke()}g.globalAlpha=1}
const DRAW={
 drake(g,o){
  if(o.t<0)return;const C=o.C,p=o.p,n=p.length/2,d=C.c2||'#e8ffd8',big=(C.b==='twin'?.78:C.nano?.72+Math.min(.75,o.eat*.07):1)*(C.big||1),at=i=>[P(p[i*2]),P(p[i*2+1])],R=u=>(1.5+Math.sin(Math.min(1,u*1.15)*Math.PI*.62)*6.4)*big;
  if(C.nano)for(let i=0;i<n;i+=5){const[X,y]=at(i),[q,r]=at(Math.max(0,i-1)),z=R(i/n)*1.1;g.save();g.translate(X,y);g.rotate(Math.atan2(y-r,X-q));bx(g,-5,-z-3,8,z*2+6,INK);bx(g,-4,-z-2,6,z*2+4,'#5c6888');bx(g,-4,-z,6,z*2,'#c4cce0');bx(g,-2,-z-2,2,z*2+4,C.c);bx(g,-3,-1.5,4,3,(i/5+Math.floor(time*12))%4<2?d:'#0c5c48');g.restore()}
  else for(let i=2;i<n;i+=4){const u=i/n,[X,y]=at(i),[q,r]=at(i-2),a=Math.atan2(y-r,X-q),s=R(u)*2;for(const k of[-1,1])pl(g,k>0?d:C.c,X-Math.cos(a)*3,y-Math.sin(a)*3,X-Math.cos(a)*7+Math.cos(a+k*1.57)*s,y-Math.sin(a)*7+Math.sin(a+k*1.57)*s,X+Math.cos(a)*2,y+Math.sin(a)*2)}
  if(!C.nano){for(let i=0;i<n;i+=2){const[X,y]=at(i);disc(g,X,y,R(i/n)+1.4,INK)}for(let i=0;i<n;i+=2){const[X,y]=at(i);disc(g,X,y,R(i/n),(i>>2)%3===0?d:C.c)}for(let i=0;i<n;i+=6){const[X,y]=at(i);disc(g,X,y,R(i/n)*.36,own().core)}}
  if(o.gone&&o.y<0)return;g.save();g.translate(P(o.x),P(o.y));const a=o.a+Math.sin(o.t*13+o.i*2)*.4;g.rotate(a);if(Math.cos(a)<0)g.scale(1,-1);g.scale(big*1.25,big*1.25);const j=3+Math.sin(o.t*22)*2.2;
  for(const[z,k]of[[1.4,INK],[0,C.nano?'#c4cce0':C.c]]){pl(g,k,-9-z,-6-z,2,-8-z,16+z,-4-z,17+z,0,-6,2+z);pl(g,k,-8-z,0,12+z,j+1,9,j+5+z,-6,6+z);pl(g,k,-4,-6,-16-z,-13-z,-9,-4+z);pl(g,k,1,-7,-9-z,-17-z,-4,-5+z)}
  pl(g,'#ffffff',6,-1,8,3,10,-1);pl(g,'#ffffff',12,-1,13.5,2.4,15,-1);pl(g,'#ff3b20',2,j-1,12,j,3,j+2);bx(g,3,-6,5,3,'#fff6a0');bx(g,5,-6,2,3,COAL);g.strokeStyle=d;g.lineWidth=1.1;for(const k of[-1,1]){g.beginPath();g.moveTo(14,-2);g.quadraticCurveTo(6,k*12,-14,k*11+Math.sin(o.t*14+k)*5);g.stroke()}g.restore()},
 ram(g,o,w,h){
  const C=o.C,F=own(),X=P(o.x),y=P(padY())-2,d=C.c2;
  if(o.t<.35){for(let i=0;i<16;i++){const a=i*2.4,q=(1-(o.t*4+i/16)%1)*60;blade(g,X+Math.cos(a)*q,y-10+Math.sin(a)*q,X+Math.cos(a)*q*.6,y-10+Math.sin(a)*q*.6,1.6,i%2?C.c:d)}disc(g,X,y-10,o.t*40,d);disc(g,X,y-10,o.t*30,F.core);return}
  const f=Math.min(1,(o.t-.35)*14)*(o.t>(C.max?2.6:1.9)?Math.max(0,1-(o.t-(C.max?2.6:1.9))/.2):1),q=P(o.R||60)*f,hol=C.b==='hole',core=hol?COAL:F.core;for(const[k,c,a]of[[1.8,d,.32],[1.4,d,1],[1.14,F.deep,1],[1,C.c,1],[.76,F.pale,1],[hol?.66:.5,core,1]]){g.globalAlpha=a;g.fillStyle=c;for(let j=8;j<y;j+=4){const z=Math.max(1,Math.round(q*k+Math.sin(j*.21+time*70)*1.8));g.fillRect(X-z,j,z*2,4)}}g.globalAlpha=1;
  for(let i=0;i<8;i++){const j=y-(time*900+i*53)%(y-8);bx(g,X-q*1.3|0,j|0,q*2.6|0,2,i%2?F.pale:d)}disc(g,X,y,q*1.7,d);disc(g,X,y,q*1.3,core);disc(g,X,9,q*1.6,d);disc(g,X,9,q*1.1,core)},
 orb(g,o){
  const C=o.C,X=P(o.x),y=P(o.y),r=P(o.r);if(o.t<1)for(let i=0;i<22;i++){const a=i*2.4+time,d=r+(1-(o.t*2.2+i/22)%1)*80;bx(g,X+Math.cos(a)*d|0,y+Math.sin(a)*d|0,2,2,i%2?'#ffd24a':C.c2)}
  if(C.b==='hole'){if(o.t>1)vortex(g,X,y,P(165)*(o.sink?1.15:1),Math.min(1,(o.t-1)*4),C.c2,'#ff7a3c');neonSun(g,X,y,r,time);disc(g,X,y,r*.74,COAL);g.globalAlpha=.8;ringPx(g,X,y,r*.76,C.c2);g.globalAlpha=1;for(let i=0;i<12;i++){const a=i/12*TAU+time*.7,l=r*(1.15+.3*Math.sin(time*9+i*2));blade(g,X+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9,X+Math.cos(a)*l*1.3,y+Math.sin(a)*l*1.3,2.4,i%2?'#ffb03c':'#ff4c80')}return}
  if(o.t>1)for(let i=1;i<5;i++){g.globalAlpha=.3-i*.05;disc(g,X,y+i*13,r*(1-i*.13),i%2?C.c2:'#ff8a3c')}g.globalAlpha=1;for(let i=0;i<9;i++){const a=i/9*TAU-time*3;blade(g,X+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9,X+Math.cos(a+.3)*r*1.5,y+Math.sin(a+.3)*r*1.5,2.6,C.c2)}neonSun(g,X,y,r,time);if(C.nano)shell2(g,o,X,y,r)},
 saw(g,o){const C=o.C,X=P(o.x),y=P(o.y),r=P(o.r)*Math.min(1,o.t*8);if(!o.mini)for(const i of[2,1]){g.globalAlpha=.22;disc(g,X-P(o.vx*.022*i),y-P(o.vy*.022*i),r,C.c2||'#8e9cd0')}g.globalAlpha=1;sawBlade(g,X,y,r,o.a||0,o.mini?C.c2||C.c:C.c,C.c2||BLUE)},
 arc(g,o){
  if(o.t<0)return;const C=o.C,F=own(),r=P(o.R||60),X=P(o.x),y=P(o.y),z=o.thin?.45:C.max?1.9:1,d=C.c2,q=o.back?-1:1;g.save();g.translate(X,y);g.rotate(Math.atan(o.tilt));for(const[k,c,a]of[[1.9,d,.4],[1.3,F.deep,1],[1.05,d,1],[.8,C.c,1],[.42,F.core,1]]){g.globalAlpha=a;g.fillStyle=c;g.beginPath();for(let i=0;i<=24;i++){const u=i/12-1;g.lineTo(u*r,q*u*u*34*z)}for(let i=24;i>=0;i--){const u=i/12-1;g.lineTo(u*r,q*(u*u*34*z+(1-u*u)*26*k*z))}g.fill()}g.globalAlpha=1;if(C.nano)for(let i=0;i<70;i++){const u=Math.sin(i*7.3+time*2),v=q*(u*u*34+(i%9)*5);bx(g,u*r|0,v+Math.sin(time*20+i)*3|0,2,2,i%3?C.c2:'#ffffff')}g.restore()},
 gun(){},shell(g,o){const C=o.C,X=P(o.x),y=P(o.y),a=o.vx*.016,b=o.vy*.016;blade(g,X-a*2,y-b*2,X+a*.7,y+b*.7,6.4,INK);blade(g,X-a*1.9,y-b*1.9,X+a*.6,y+b*.6,5,C.c2||C.c);blade(g,X-a,y-b,X+a*.5,y+b*.5,3.4,C.c);blade(g,X-a*.4,y-b*.4,X+a*.35,y+b*.35,1.6,own().core)},
 hop(){},bolt(g,o){const[a,b,c,d]=o.p.map(P),C=o.C,k=o.big?1:.6,l=zigzag(a,b,c,d,o.big?15:11,o.big&&!calm?1:0),f=1-o.t/(o.big?.26:.15);stroke(g,l,INK,5.4*k*f+1);stroke(g,l,C.c2||'#8a9c20',3.8*k*f+.6);stroke(g,l,C.c,2.4*k*f+.4);stroke(g,l.slice(0,1),'#ffffff',1.1*k)},
 ray(g,o){const C=o.C,f=1-o.t/.2,X=P(o.x),y=P(o.y);g.save();g.translate(X,y);g.rotate(o.a);const L=640;for(const[z,k]of[[9,C.c2],[6,C.c],[2.4,own().core]])bx(g,C.k==='drake'?0:-L,-z*f,C.k==='drake'?L:L*2,z*2*f,k);g.restore();disc(g,X,y,11*f,C.c2)},
 well(g,o){const C=o.C;if(o.on)return o.on.k!=='orb'?vortex(g,P(o.x),P(o.y),P(o.r)*.8,Math.min(1,o.t*4),C.c2,C.c):0;const e=Math.min(1,o.t*5)*Math.min(1,Math.max(0,(o.life-o.t)*5));vortex(g,P(o.x),P(o.y),P(o.r),e,C.k==='hole'?C.c:C.c2,C.k==='hole'?C.c2||C.c:C.c)},
 cres(g,o){const X=P(o.x),y=P(o.y),h=P(o.h);for(const[k,c]of[[13,own().deep],[9,o.C.c2],[4,own().core]]){g.fillStyle=c;g.beginPath();for(let i=0;i<=12;i++){const u=i/6-1;g.lineTo(X-o.d*u*u*13,y+u*h)}for(let i=12;i>=0;i--){const u=i/6-1;g.lineTo(X-o.d*(u*u*13+(1-u*u)*k),y+u*h)}g.fill()}},
 twin(g,o){
  const C=o.C,w=P(o.w),X=P(o.x)-(w>>1),y=P(o.y)+(o.bob>0?2:0),e=Math.min(1,o.t*5),out=o.life-o.t<1.5&&Math.floor(time*12)&1;if(out)return;g.globalAlpha=.85*e;for(let i=0;i<14;i++){const q=(time*.9+i*.37)%1;bx(g,X+(i*31%w)|0,y+4-q*16|0,3-q*2|0||1,3-q*2|0||1,i%3?C.c:C.c2||'#4a5490')}
  bx(g,X-1,y-1,w+2,9,INK);bx(g,X,y,w,7,C.c);bx(g,X+2,y+2,w-4,3,C.c2||COAL);g.globalAlpha=1}};
function artsDraw(g,w,h){
 const me=duo?duo.turned:0;for(const b of bricks)if(b.rot>0&&b.hp>0&&b.rs===me){const X=P(b.x),y=P(b.y),q=P(b.w),r=P(b.h);for(let i=0;i<(b.kind==='boss'?26:7);i++)bx(g,X+Math.random()*(q-2)|0,y+Math.random()*(r-2)|0,2,2,i%3?POW.nano.c:'#0c5c48')}
 for(const o of arts)if(o.k==='well')DRAW.well(g,o);for(const o of arts)if(o.k!=='well')DRAW[o.k](g,o,w,h)}
// The cut-in: both icons fly in on their own colours, crash, and the combo's name is slashed across.
function mixIn(g,w,h){
 const t=cutin.t,m=cutin.mix,[ca,cb]=huesOf(m),a={c:ca,p:POW[m.a].p},b={c:cb,p:POW[m.b||m.a].p},k=1-Math.pow(1-clamp(t/.2,0,1),3),out=clamp((t-.8)/.15,0,1);g.save();if(cutin.s&&TOUCH){g.translate(w,h);g.scale(-1,-1)}
 g.globalAlpha=.82*(1-out);bx(g,0,0,w,h,COAL);g.globalAlpha=1;const cy=h*(duo?.68:.46),Z=(duo?40:54)*(1-out);
 g.save();g.translate(w/2,cy);g.rotate(-.14);pl(g,INK,-w,-Z-6,w,-Z-6,w,Z+6,-w,Z+6);
 for(const[s,c]of[[-1,a.c],[1,b.c]]){const e=s*(w*(1-k));g.save();g.translate(e,0);pl(g,c,s*w,-Z,s*w,Z,-s*9,Z,s*9,-Z);g.globalAlpha=.35;for(let i=0;i<11;i++)bx(g,s<0?-w+(i*97+t*1500)%w:w-(i*97+t*1500)%w,-Z+i*Z/5.5,60,2,'#ffffff');g.globalAlpha=1;g.restore()}
 if(k>.98)pl(g,'#ffffff',7,-Z,11,-Z,-7,Z,-11,Z);g.restore();
 const q=clamp((t-.12)/.12,0,1),one=!m.b,s=one?48+26*q:48;for(const[d,o,p]of[[-1,a,m.a],[1,b,m.b]]){const X=w/2+d*(w*.5*(1-k)+(one?34*(1-q):34-q*6));g.save();g.translate(X|0,cy-d*4|0);g.scale(1-out,1-out);for(const[z,c]of[[3,INK],[0,'#ffffff']]){const i=icon16(o.p,c);for(const[e,f]of z?[[-z,0],[z,0],[0,-z],[0,z]]:[[0,0]])g.drawImage(i,-s/2+e,-s/2+f,s,s)}g.restore()}
 if(t>.17&&t<.4){const u=(t-.17)/.23;star(g,w/2,cy,30+u*70,u*2,'#ffffff');g.globalAlpha=1-u;ringPx(g,w/2,cy,u*w*.6,'#ffffff');g.globalAlpha=1}
 if(cutin.u&&t>.14){const S=CHARM[cutin.u],T=word(S,20,cutin.s),z=Math.min(1,(w-20)/T.width);g.save();g.translate(w/2,cy-(duo?56:76));g.rotate(-.07);g.scale(z,z);g.globalAlpha=1-out;slashWord(g,S,20,0,0,calm?9:(t-.14)*2.4,cutin.s);g.restore()}
 if(t>.2){const S=m.n,T=word(S,34,cutin.s,1.5),z=Math.min(1.15,(w-14)/T.width);g.translate(w/2,cy+(duo?66:88));g.rotate(-.07);g.scale(z,z);g.globalAlpha=1-out;slashWord(g,S,34,0,0,calm?9:(t-.2)*1.9,cutin.s,1.5)}g.restore()}

/* ---- A module brick, and a module won ---- */
// The one brick in a kaiju's wall that holds a module: a dark safe with light running round it, in the weapon's colour.
function vault(g,b,a,y,pul){
 const c=POW[b.hide.id].c,o=calm?0:time*26|0,p=(i,k)=>{g.fillStyle=k;i<31?g.fillRect(a+i,y,1,1):i<44?g.fillRect(a+30,y+i-30,1,1):i<74?g.fillRect(a+73-i,y+13,1,1):g.fillRect(a,y+86-i,1,1)};
 g.globalCompositeOperation='lighter';g.fillStyle=c;g.globalAlpha=.13+.1*pul;for(const r of[5,3,2,1]){g.fillRect(a-r,y-r,31+r*2,r);g.fillRect(a-r,y+14,31+r*2,r);g.fillRect(a-r,y,r,14);g.fillRect(a+31,y,r,14)}g.globalCompositeOperation='source-over';g.globalAlpha=1;
 for(let i=0;i<86;i++){const u=(i+o)%43;p(i,u<5?'#ffffff':c)}bx(g,a+1,y+1,29,1,c);bx(g,a+1,y+12,29,1,c)}
// Won: the field behind the screen goes over to the new weapon, which fires away while its emblem lands in front.
let prize=null;
function trophy(l,done){
 const k=l[0],real=G,p=POW[k];buzz([40,30,40,30,160]);mode='prize';prize={k,t:0,next:1.7,real,left:l.slice(1),done};banner=null;hush1();
 G={...fresh(),demo:true,floor:Math.max(1,real.floor-1),kills:real.kills,mods:[k]};build();
 if(k==='nano')bricks.filter(b=>b.kind==='brick').sort(()=>Math.random()-.5).slice(0,5).forEach(b=>{b.kind='turret';b.hp=b.max=6});
 show(`<canvas id="gem" width="176" height="150" aria-hidden="true"></canvas>${big(p.n.replace(' ','|'))}<p class="big">${p.s}</p><nav class="menu"><button class="go" id="take">Take it</button></nav>`,'prize');
 wipe();sfx.mod();sfx.slam();$('take').onclick=()=>{if(prize&&prize.t>.7)took()}}
function took(){const o=prize;if(!o)return;prize=null;G=o.real;calmDown();rocks=[];drops=[];sfx.on();o.left.length?trophy(o.left,o.done):o.done()}
function parade(dt){
 const o=prize;if(foe)foe.hp=Math.max(foe.hp,60);if((o.next-=dt)>0||clearT||!FIRE[o.k]||beam||sun||hole||wave||volley.length||pellets.length||arts.length)return;
 o.next=1.1;loud=true;FIRE[o.k]();loud=false}
const gemSpr=id=>spr('gem'+id,()=>{
 const n=can(88,88),h=n.getContext('2d'),c=POW[id].c,q=(k,d)=>pl(h,k,44,d,88-d,43,44,87-d,d,43),i=can(38,38),z=i.getContext('2d');q('#000',0);q('#fff',4);q('#000',10);q(c,13);
 pl(h,css(mix(rgb(c),[255,255,255],.6)),44,13,74,43,44,35,14,43);pl(h,css(mix(rgb(c),[0,0,0],.35)),44,73,74,43,44,53,14,43);disc(h,44,43,20,c);
 z.scale(38/24,38/24);z.lineWidth=2.6;z.lineJoin='round';z.strokeStyle='#0a0418';z.stroke(new Path2D(POW[id].p));const m=z.getImageData(0,0,38,38);for(let j=3;j<m.data.length;j+=4)m.data[j]=m.data[j]>110?255:0;z.putImageData(m,0,0);h.drawImage(i,25,24);return n});
function emblem(dt){
 const o=prize,c=$('gem');o.t+=dt;if(!c)return;const g=c.getContext('2d'),w=c.width,h=c.height,X=w/2,y=h/2,T=calm?0:flame.t,t=calm?9:o.t,k=POW[o.k].c,L=.3,q=clamp((t-.06)/(L-.06),0,1),a=t-L;g.clearRect(0,0,w,h);
 if(a>0&&!o.hit){o.hit=true;if(!calm)jolt(.7)}
 if(a>0){const R=Math.min(1,a/.22)*82;
  for(let i=0;i<12;i++){const z=i/12*TAU+T*.35,s=i&1?.09:.15;for(const[r,f]of[[1,.16],[.8,.2],[.6,.26]]){g.globalAlpha=f;pl(g,i&1?'#ffffff':k,X+Math.cos(z)*20,y+Math.sin(z)*20,X+Math.cos(z-s)*R*r,y+Math.sin(z-s)*R*r,X+Math.cos(z+s)*R*r,y+Math.sin(z+s)*R*r)}}
  g.globalAlpha=.22+.1*Math.sin(T*5);disc(g,X,y,54,k);g.globalAlpha=1;star(g,X,y,Math.min(1,a/.16)*68,T*.8,k)}
 const s=gemSpr(o.k),z=1+(1-q)*(1-q)*3.2,b=a>0&&!calm?Math.round(Math.sin(T*2.4)*2):0;g.imageSmoothingEnabled=false;g.globalAlpha=q;g.drawImage(s,X-44*z,y-43*z+b,88*z,88*z);g.globalAlpha=1;
 if(calm)return;
 if(a>0&&a<.3){const u=a/.3;g.globalAlpha=1-u;for(const r of[0,3])for(let i=0;i<40;i++){const v=i/40*TAU;g.fillStyle=r?k:'#ffffff';g.fillRect(X+Math.cos(v)*(30+u*62-r*2)|0,y+Math.sin(v)*(30+u*50-r*2)|0,3,3)}
  g.globalAlpha=1;const e=Math.min(1,a/.07),v=7*(1-u);blade(g,8,h-18,8+(w-16)*e,h-18-(h-36)*e,v,'#ffffff');if(a>.06)blade(g,w-8,h-22,w-8-(w-16)*Math.min(1,(a-.06)/.07),22,v,k)}
 // a light runs over the cut faces now and then, and sparks keep rising
 const u=(T%2.6)/.4;if(a>.6&&u<1){g.save();g.beginPath();g.moveTo(X,y-39+b);g.lineTo(X+40,y+b);g.lineTo(X,y+40+b);g.lineTo(X-40,y+b);g.clip();g.globalAlpha=.6;const v=X-60+u*120;pl(g,'#ffffff',v,y-44,v+9,y-44,v-15,y+46,v-24,y+46);g.restore();g.globalAlpha=1}
 if(a>0)for(let i=0;i<22;i++){const p=(T*(.3+i%5*.08)+i*.618)%1,z=p<.5?2:1;g.globalAlpha=(1-p)*.9;g.fillStyle=i%3?k:'#ffffff';g.fillRect(X+Math.sin(i*2.4)*78+Math.sin(p*7+i)*5|0,h-6-p*(h-14)|0,z,z)}g.globalAlpha=1}
