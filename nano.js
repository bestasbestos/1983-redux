// Nanobots in a combo never just tag along: each weapon they fuse with turns into a machine that builds, copies,
// eats or takes over. The shots they share with arts.js call in here; the last four are wholly their own.
const BOT='#5cf4c8',STEEL='#c4cce0';

/* ---- Little drones ---- */
// They pick a brick each, or the rival. drill: they bore in and pop a moment later.
const bees=()=>arts.reduce((n,o)=>n+(o.k==='bee'),0);
function release(C,x,y,n,foe1,drill,a0){for(let i=0;i<n&&bees()<44;i++){const a=a0===undefined?Math.random()*TAU:a0+(i/(n-1||1)-.5)*1.5,v=300+Math.random()*260;arts.push({k:'bee',C,x:clamp(x,30,W-30),y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,f:foe1,drill,z:Math.random()*9})}}
STEP.bee=(o,dt)=>{
 const C=o.C;
 if(o.on){if(o.on.hp<=0){o.on=null;o.tg=null;return}o.x=o.on.x+o.dx;o.y=o.on.y+o.dy;if((o.fuse-=dt)>0)return;o.dead=true;ring(o.x,o.y,90,C.c);burst(o.x,o.y,C.c2,8);if(Math.abs(time-boomAt)>.06){boomAt=time;sfx.pop()}for(const b of bricks)if(b.hp>0&&gap(b,o.x,o.y)<34)bite(C,b,1.3,.012);return}
 const F=opponent();if(!o.f&&(!o.tg||o.tg.hp<=0)){const l=closest(o.x,o.y,7);o.tg=l[Math.random()*l.length|0]||null}
 const t=o.f||!o.tg?F:null,[x,y]=t?[t.x,t.y]:o.tg?mid(o.tg):[W/2,-60],a=Math.atan2(y-o.y,x-o.x)+Math.sin(o.t*17+o.z)*.5,k=Math.min(1,o.t*5),v=560;
 o.vx+=(Math.cos(a)*v-o.vx)*Math.min(1,dt*(3+k*7));o.vy+=(Math.sin(a)*v-o.vy)*Math.min(1,dt*(3+k*7));o.x=clamp(o.x+o.vx*dt,WALL+4,W-WALL-4);o.y+=o.vy*dt;
 if(t&&Math.abs(o.y-t.y)<24&&Math.abs(o.x-t.x)<(t.w||120)/2+8){o.dead=true;const s=foe?null:shipOf();if(s)bite(C,s,1,.012);jab(C,o.j||1.5);chips(o.x,o.y,C.c2||C.c,2)}
 else if(!t&&o.tg&&gap(o.tg,o.x,o.y)<4){if(o.drill){o.on=o.tg;o.dx=o.x-o.tg.x;o.dy=o.y-o.tg.y;o.fuse=.4+Math.random()*.25}else{o.dead=true;bite(C,o.tg,1.1,.008);chips(o.x,o.y,BOT,2)}}
 if(o.t>5||o.y<-70)o.dead=true};
DRAW.bee=(g,o)=>{
 const X=P(o.x)|0,y=P(o.y)|0,w=Math.floor(time*30+o.z*5)&1,on=o.on&&Math.floor(o.fuse*24)&1;if(!o.on)bx(g,X-P(o.vx*.03),y-P(o.vy*.03),2,2,'#2aa88c');
 bx(g,X-4,y-(w?5:3),3,w?3:2,'#e8fff8');bx(g,X+2,y-(w?5:3),3,w?3:2,'#e8fff8');bx(g,X-4,y-3,9,7,INK);bx(g,X-3,y-2,7,5,on?'#ffffff':o.C.k==='grape'?POW.grape.c:BOT);bx(g,X-1,y-2,1,5,INK);bx(g,X+2,y-2,1,5,INK)};

/* ---- Machines built on the shared shots ---- */
// Meltdown: whatever the beam cuts runs off as drones that go for the rival.
function melt(C,o,R){o.m=(o.m||0)+1;for(const b of bricks)if(b.hp>=0&&b.y>0&&Math.abs(o.x-clamp(o.x,b.x,b.x+b.w))<R&&(b.hp>0||b.gone!==o)&&Math.random()<.22){if(b.hp<=0)b.gone=o;release(C,b.x+b.w/2,b.y+b.h/2,1,1)}if(o.m%3===0)release(C,o.x+(Math.random()<.5?-R:R),padY()-Math.random()*(padY()-90),1,1)}
// Dyson swarm: panels are bolted on around the sun while it charges, and every one of them shoots.
function dyson(C,o,dt){
 o.pan=Math.min(16,(o.pan||0)+dt*13);if((o.l-=dt)>0||o.pan<3||o.sink)return;o.l=.075;const i=(o.n2=(o.n2||0)+5)%Math.floor(o.pan),a=i/Math.floor(o.pan)*TAU+time*1.6,x=o.x+Math.cos(a)*o.r*1.5,y=o.y+Math.sin(a)*o.r*1.5,F=target(),l=closest(x,y,5,330);
 if(F&&(o.n2%15===0||!l.length)){bolt(C,x,y,F.x,F.y);jab(C,1.2)}else if(l.length){const b=l[Math.random()*l.length|0],[p,q]=mid(b);bolt(C,x,y,p,q);bite(C,b,1.7,.012)}if(o.n2%10===0)sfx.zip()}
function shell2(g,o,X,y,r){
 const n=Math.floor(o.pan||0);for(const q of[1.3,1.62]){g.globalAlpha=.6;ringPx(g,X,y,r*q,BOT);g.globalAlpha=1}
 for(let i=0;i<n;i++){const a=i/n*TAU+time*1.6;g.save();g.translate(X+Math.cos(a)*r*1.46,y+Math.sin(a)*r*1.46);g.rotate(a);bx(g,-5,-8,10,16,INK);bx(g,-4,-7,8,14,STEEL);bx(g,-3,-6,6,5,'#1f6f9c');bx(g,-3,1,6,5,'#1f6f9c');bx(g,-3,-1,6,1,(i+Math.floor(time*14))%5?BOT:'#ffffff');g.restore()}}
// Replicator: every saw builds a smaller copy of itself, and so do the copies.
function copy(C,o){
 o.c=.62;const n=arts.filter(b=>b.k==='saw').length;if(n>=12)return;o.gen++;const a=Math.atan2(o.vy,o.vx)+1.2+Math.random(),v=Math.hypot(o.vx,o.vy)*1.04;arts.push({...o,x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:Math.max(17,o.r*.84),c:.62+Math.random()*.1,q:Math.random()*.09});
 ring(o.x,o.y,110,BOT);for(let i=0;i<4;i++)sparks(o.x,o.y,BOT,2);sfx.clank(n)}
// Living tide: it turns round at the wall, washes back over the bricks, and comes again.
function turnTide(C,o){
 if(!o.back&&o.y<26&&(o.pass=(o.pass||0)+1)<3){o.back=1;o.hit.clear();sfx.tide();shake=Math.max(shake,.2);return true}
 if(o.back&&o.y>Math.min(H*.62,padY()-150)){o.back=0;o.f=0;o.hit.clear();sfx.tide();return true}
 return false}

/* ---- Machines of their own ---- */
const SWARM={
 grape(C){arts.push({k:'hive',C,t:0,n:0})},
 volt(C){
  // four pylons on the walls, then a chain of bricks, spread out
  const p=[[34,H*.16],[W-34,H*.2],[34,H*.42],[W-34,H*.46]].map(([x,y])=>({x,y})),l=bricks.filter(goal).sort(()=>Math.random()-.5),n=[];
  for(const b of l){const[x,y]=mid(b);if(n.length<9&&n.every(q=>Math.hypot(q.x-x,q.y-y)>88))n.push({x,y,b})}n.sort((a,b)=>a.x-b.x);arts.push({k:'grid',C,t:0,n:[p[0],p[2],...n,p[3],p[1]],up:0,s:0,q:0});sfx.volt()},
 hole(C){arts.push({k:'goo',C,t:0,x:pad.x,y:padY()-46,r:26,v:0,q:0,l:0,n:0});sfx.goo()},
 twin(C){C.bud=duo?26:28;arts.push({k:'hack',C,t:0,q:.5,n:0,x:pad.x,y:padY(),life:duo?3.4:5});sfx.twin()}};
STEP.hive=(o,dt)=>{if(o.t<o.n*.3)return;o.n++;pad.bob=.15;shake=Math.max(shake,.24);sfx.grape();sfx.bees();buzz(40);ring(pad.x,padY()-8,90,o.C.c);release(o.C,pad.x,padY()-14,12,0,1,-Math.PI/2);for(const b of arts)if(b.k==='bee'&&b.C===o.C&&b.t===0&&Math.random()<.4){b.f=1;b.j=2.7}if(o.n>2)o.dead=true};
DRAW.hive=()=>{};
STEP.grid=(o,dt)=>{
 const C=o.C,n=o.n;for(const p of n)if(p.b&&p.b.hp>0)[p.x,p.y]=mid(p.b);
 if(o.up<n.length){if((o.q-=dt)<=0){o.q=.05;const p=n[o.up++];ring(p.x,p.y,70,o.up%2?C.c:C.c2);sfx.clank(o.up)}return}
 if((o.q-=dt)>0)return;o.q=.33;o.s++;shake=Math.max(shake,.22);sfx.volt();ppu.wave=Math.min(9,ppu.wave+3);
 for(let i=1;i<n.length;i++)bolt(C,n[i-1].x,n[i-1].y,n[i].x,n[i].y,1);const near2=new Set;for(const p of n)for(const b of closest(p.x,p.y,3,46))near2.add(b);for(const b of near2)bite(C,b,1.25,.055);sweep((x,y)=>n.some(p=>Math.hypot(p.x-x,p.y-y)<62));
 const F=target();if(F){for(const p of[n[0],n[n.length-1]])bolt(C,p.x,p.y,F.x,F.y,1);jab(C,8.5);ring(F.x,F.y,110,C.c)}if(o.s>4)o.dead=true};
DRAW.grid=(g,o)=>{
 const C=o.C,l=o.n.slice(0,o.up).map(p=>[P(p.x),P(p.y)]);for(const[k,w]of[[INK,4],['#1c7c68',2.4],[BOT,1]]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();for(const[x,y]of l)g.lineTo(x,y);g.stroke()}
 l.forEach(([x,y],i)=>{const f=(i+Math.floor(time*10))%3===0;pl(g,INK,x,y-9,x+9,y,x,y+9,x-9,y);pl(g,f?'#ffffff':C.c,x,y-7,x+7,y,x,y+7,x-7,y);pl(g,'#0c5c48',x,y-4,x+4,y,x,y+4,x-4,y);bx(g,x-1,y-1,2,2,BOT)})};
STEP.goo=(o,dt)=>{
 const C=o.C,b=closest(o.x,o.y,1)[0],T=opponent(),end=o.t>3.5||!b;
 if(o.held>0){o.x=T?T.x:o.x;o.y=T?T.y+6:o.y;if(foe)foe.stun=Math.max(foe.stun||0,.1);if((o.q-=dt)<=0){o.q=.1;jab(C,1.6)}if((o.held-=dt)<=0){o.dead=true;blast(C,o.x,o.y,o.r*1.7,2.4,5);jab(C,16);ppu.wave=10;shake=1;sfx.nova()}return}
 const[x,y]=end?(T?[T.x,T.y]:[o.x,-80]):mid(b),l=Math.hypot(x-o.x,y-o.y)||1;o.v=end?o.v+1500*dt:300;o.x+=(x-o.x)/l*Math.min(l,o.v*dt);o.y+=(y-o.y)/l*Math.min(l,o.v*dt);
 if((o.q-=dt)<=0){o.q=.1;for(const b of bricks)if(b.hp>0&&gap(b,o.x,o.y)<o.r){bite(C,b,1.15,.01);if(b.hp<=0){o.r=Math.min(124,o.r+7);if(++o.n%2)sfx.goo()}}}sweep((x,y)=>Math.hypot(x-o.x,y-o.y)<o.r+12);
 if(end&&T&&l<30){o.held=.7;o.q=0;o.r=Math.max(o.r,86);sfx.goo()}else if(o.y<-70)o.dead=true};
DRAW.goo=(g,o)=>{
 const X=P(o.x),y=P(o.y),r=P(o.r)*(o.held>0?1+.12*Math.sin(time*50):1),l=[];for(let i=0;i<13;i++){const a=i*2.4+time*(i%2?1.3:-1.1),q=r*(.36+.42*Math.abs(Math.sin(time*2.4+i*1.9)));l.push([X+Math.cos(a)*q,y+Math.sin(a)*q*.9,r*(.34+.1*Math.sin(time*5+i))])}
 for(const[k,z]of[[INK,2.4],['#4a5474',1],['#9aa6c4',-1.2]])for(const[a,b,s]of l)disc(g,a,b,Math.max(1,s+z),k);for(const[a,b,s]of l)disc(g,a-s*.25,b-s*.3,s*.34,'#eef4ff');
 disc(g,X,y,r*.4,POW.hole.c);disc(g,X,y,r*.34,COAL);for(let i=0;i<r*1.1;i++){const a=i*2.4-time*2,q=r*Math.sqrt((i*.618)%1);bx(g,X+Math.cos(a)*q|0,y+Math.sin(a)*q*.9|0,2,2,i%4?BOT:'#ffffff')}};
// Hijack: your clone climbs into their paddle. It stops blocking, shoots its own wall, then blows a fuse.
STEP.hack=(o,dt)=>{
 const C=o.C,F=target(),s=F?null:shipOf(),T=opponent();if(!T){o.dead=true;return}
 if(o.t<.35){o.x+=(T.x-o.x)*Math.min(1,dt*12);o.y+=(T.y-o.y)*Math.min(1,dt*12);return}
 if(!o.in){o.in=1;tags.push({s:'HIJACK',x:T.x,y:T.y+70,t:0,big:1});ring(T.x,T.y,150,BOT);sfx.hack();shake=Math.max(shake,.3);if(duo)theirs().hack=o.life-.35}
 o.x=T.x;o.y=T.y;const l=bricks.filter(b=>goal(b)&&b.kind!=='boss'),b=l[Math.floor(o.n*7.7)%Math.max(1,l.length)];
 if(F){F.tell=0;if(!duo){F.stun=Math.max(F.stun,.12);const x=b?mid(b)[0]:W/2+Math.sin(time*5)*W*.4;F.x+=clamp(x-F.x,-520*dt,520*dt)}}else if(s)s.hack=.2;
 if((o.q-=dt)<=0){o.q=.24;o.n++;const y=T.y+(s?s.h/2:20),x=T.x+(s?(o.n%3-1)*70:0);if(b){const[p,q]=mid(b),m=Math.hypot(p-x,q-y)||1;arts.push({k:'shell',C,x,y,vx:(p-x)/m*760,vy:Math.max(220,(q-y)/m*760),t:0});sfx.shot()}jab(C,.6);if(s)bite(C,s,1,.012)}
 if(o.t>o.life){o.dead=true;blast(C,T.x,T.y+8,110,2,6);jab(C,18);burst(T.x,T.y,BOT,60,2);sfx.nova()}};
DRAW.hack=(g,o)=>{
 const C=o.C,X=P(o.x),y=P(o.y),F=foe&&!foe.out?foe:null,w=o.in?P(F?F.w:200):56,h=o.in&&!F?60:8,L=X-(w>>1);
 if(!o.in){g.globalAlpha=.8;bx(g,L-1,y-1,w+2,10,INK);bx(g,L,y,w,8,BOT);bx(g,L+2,y+2,w-4,4,C.c);g.globalAlpha=1;return}
 for(let i=0;i<34;i++){const a=(i*53%w),q=(time*70+i*37)%56,on=(i*7+Math.floor(time*14))%3;bx(g,L+a|0,y+h/2+q|0,on?1:3,3,q<18?'#d8fff2':q<38?BOT:'#1c7c68')}
 if(F){bx(g,L-2,y-5,w+4,11,BOT);bx(g,L,y-3,w,7,COAL);bx(g,L+3,y-1,w-6,3,Math.floor(time*16)&1?BOT:C.c)}else for(let i=0;i<9;i++)bx(g,L+Math.random()*w*.8|0,y-30+Math.random()*60|0,18+Math.random()*30|0,2,i%2?BOT:C.c);
 for(const s of[-1,1])pl(g,BOT,X+s*(w/2+3),y-6,X+s*(w/2+11),y,X+s*(w/2+3),y+6)};
// On their own, nanobots rebuild every gun-brick they finish off into a gun of yours.
function rebuild(b){b.hp=b.max;take(b,seat());ring(b.x+b.w/2,b.y+b.h/2,110,BOT);burst(b.x+b.w/2,b.y+b.h/2,BOT,16);sfx.hack()}
// Fused with the magnet, a combo is escorted by homing drones.
STEP.pack=o=>{if(o.t<0)return;release(o.C,pad.x,padY()-20,10,0,0,-Math.PI/2);o.dead=true};DRAW.pack=()=>{};
