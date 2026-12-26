// The duel: the rival paddle on the far side of the wall, and the loadout weapons. Rules first, then how they look.

/* ---- The rival ---- */
// A pink paddle guards the top. A blue ball is the player's; once the rival smashes it, it turns pink, runs
// faster and passes straight through the bricks. A ball that gets past the rival scores a hit.
const RIVALS=['RONIN','VIPER','KAGE','ONI','SHOGUN'];
let foe=null,rally=0,versus=null,lag=1;
const newFoe=()=>({x:W/2,y:36,w:88+caveOf(G.floor)*7,hp:100-rel('first')*12,cd:1.8,tell:0,stun:0,safe:0,flash:0,out:false});
const shipOf=()=>bricks.find(b=>b.kind==='boss'&&b.hp>0);
const opponent=()=>{if(foe)return foe.out?null:foe;const b=shipOf();return b?{x:b.x+b.w/2,y:b.y+b.h/2,w:b.w*.6}:null};
const pace=b=>(b.foe?grit(1,1.1)+Math.min(.28,G.floor*.014):1)*(1+Math.min(.35,rally*.035))*(1+(b.hot||0)*.38+rush(b)*.1);
function smash(b){
 if(b.hot){const m=more(b);b.hot=b.fire=0;foe.flash=.3;shake=Math.max(shake,.25+m*.05);burst(b.x,foe.y,TONE[0].pale,22+m*8,1.3+m*.1);hitFoe(5+m*2);if(foe.out)return}
 const y0=foe?foe.y:40,x=clamp(pad.x+(Math.random()<.5?-1:1)*(30+Math.random()*(50+G.floor*10)),50,W-50),a=Math.atan2(x-b.x,padY()-y0);
 Object.assign(b,{foe:true,pn:0,crit:false,in:null,idle:0,y:y0+16,vx:Math.sin(a),vy:Math.cos(a)});if(foe)foe.flash=.12;
 ring(b.x,b.y,80,LILA);slash(b.x-70,y0+28,b.x+70,y0+14,7,.18,0,1);shake=Math.max(shake,.12);sfx.smash()}
function hitFoe(d){if(duo){harm(1-duo.turned,d);return}if(!foe||foe.out||clearT)return;foe.hp-=d*grit(1.4,1)/(1.15+caveOf(G.floor)*.12+G.mods.length*.2)*(foe.open?1.25:1);if(d>=5)foe.flash=.16;if(foe.hp<=0)ko()}
// The ball got behind the rival.
function score(b){
 const c=b.crit,f=b.hot?6+more(b)*(1+rel('white')*.5)*3:0;b.crit=false;foe.stun=.8+rel('stun')*.5;foe.safe=1.1;stopT=.07;shake=Math.max(shake,.3);tags.push({s:c?'CRITICAL':'HIT',x:b.x,y:foe.y+56,t:0});G.score+=150*tierOf(G.floor);
 for(let i=0;i<3;i++)slash(foe.x-90,foe.y-20+i*22,foe.x+90,foe.y+16-i*18,8,.28,i*.04);burst(foe.x,foe.y,LILA,40,1.5);sfx.score();shove(0,.22);hitFoe(((c?17*(1+rel('crit')*.5):10)+f)*punch())}
function shatter(){bricks.forEach(o=>{if(o.hp>0){o.hp=0;chips(o.x+31,o.y+14,tint(o),4);if(cuts.length<40&&o.kind!=='boss')cuts.push({x:o.x,y:o.y,col:tint(o),kind:o.kind,k:Math.random()<.5?-1:1,t:-Math.random()*.15});if(o.hide)drops.push({x:o.x+31,y:o.y,o:o.hide,vy:-60})}})}
function ko(){
 foe.hp=0;foe.out=true;stopT=.24;shake=1;ease=0;G.score+=500*tierOf(G.floor);sfx.ship();ppu.wave=12;
 for(let i=0;i<6;i++)slash(foe.x-130,foe.y+(Math.random()-.5)*70,foe.x+130,foe.y+(Math.random()-.5)*70,9,.5,i*.05);
 for(let i=0;i<7;i++)boom(foe.x+(Math.random()-.5)*foe.w,foe.y+Math.random()*20,50,0,i*.07);burst(foe.x,foe.y,LILA,140,2.4);shatter()}
function foeStep(dt,going){
 const R=foe;if(!R||R.out)return;R.flash=Math.max(0,R.flash-dt);R.safe=Math.max(0,R.safe-dt);if(R.stun>0){R.stun-=dt;R.tell=0;return}
 // It chases the ball that will arrive first, reading its path better on deeper floors, or lines up on the player.
 let t=null,m=9;for(const b of balls)if(!b.stuck&&!b.foe&&b.vy<0){const q=(b.y-R.y)/(-b.vy*speed()*pace(b));if(q<m){m=q;t=b}}
 const f=G.floor,v=Math.min(430,170+f*16)*(R.open?.85:1),lo=WALL+R.w/2,hi=W-lo;let x=pad.x;
 if(t&&t.y<H*.66){x=t.x+t.vx*speed()*m*Math.min(.85,f*.06);if(x<WALL)x=2*WALL-x;if(x>W-WALL)x=2*(W-WALL)-x}
 R.x=clamp(R.x+clamp(x+Math.sin(time*2.3+f)*R.w*.28-R.x,-v*dt,v*dt),lo,hi);
 if(!going)return;
 if(R.tell>0){if((R.tell-=dt)<=0){const c=caveOf(f),n=1+(c>=1)+(c>=3),vy=(250+f*9)*grit(.75,1),k=(pad.x-R.x)/((padY()-R.y)/vy)*.85;for(let i=0;i<n;i++)rocks.push({x:R.x,y:R.y+16,vx:k+(i-(n-1)/2)*130,vy,r:11,a:0,big:true});sfx.shot();R.cd=grit(1.8,1)*Math.max(1,2.8-f*.09)*(.7+Math.random()*.6)*(R.hp<35?.65:1)}}
 else if((R.cd-=dt)<=0)R.tell=.4}

/* ---- Loadout weapons ---- */
let beam=null,sun=null,hole=null,wave=null,volley=[],pellets=[],bots=[],nanoT=0,flare=0;
function calmDown(){beam=sun=hole=wave=null;volley=[];pellets=[];arts=[]}
// A new floor finds every weapon recharged.
function arm(){calmDown();const cold=Object.values(G.cd).some(v=>v>0);for(const k in G.cd)if(!duo||POW[k].cd>900)G.cd[k]=0;nanoT=.5;flare=0;bots=G.mods.includes('nano')?Array.from({length:(calm?12:30)*(alone('nano')?2:1)},()=>({x:pad.x+Math.random()*40-20,y:padY(),vx:0,vy:-60,a:Math.random()*TAU})):[];return cold}
// Weapons melt iron, and take a share of a ship's armour so they matter as much late as early.
const burn=(b,d,share=0,soft)=>{if(b.hp<=0||spared(b))return;if(b.kind==='iron'){b.hp=0;chips(b.x+31,b.y+14,'#8890a8',7)}else hurt(b,Math.ceil(b.kind==='boss'?Math.max(d*.35,b.max*share*.5):d),soft)};
const mid=b=>[b.x+b.w/2,b.y+b.h/2];
// Pink balls and shots caught in a blast: the ball comes back to the player's side, the shot is gone.
function sweep(inside){for(const b of balls)if(b.foe&&!(b.hold>0)&&inside(b.x,b.y)){b.foe=false;b.vy=-Math.abs(b.vy);b.crit=true}for(const o of rocks)if(!o.back&&(!duo||o.s===duo.turned)&&inside(o.x,o.y)){o.dead=true;chips(o.x,o.y,LILA,5)}}
const FIRE={
 beam(){beam={t:0,x:pad.x,tick:0};sfx.beam();buzz([20,40,220])},
 sun(){sun={t:0,x:pad.x,y:padY()-80,r:6,v:260,hit:new Set};sfx.sun();buzz([20,60,20,60,40])},
 grape(){volley=[0,.26,.52]},
 hole(){const l=prey();let q=l[0],m=-1;for(const b of l){const n=l.filter(o=>Math.hypot(o.x-b.x,o.y-b.y)<115).length;if(n>m){m=n;q=b}}const[x,y]=q?mid(q):[W/2,H*.3];hole={t:0,x,y,tick:0};sfx.hole()},
 wave(){wave={x:pad.x,y:padY(),hit:new Set};sfx.wave();shake=Math.max(shake,.25)}};
function fire(i){
 if(i===2){fuse();return}const k=G.mods[i],s=shipOf();if(!k||!FIRE[k]||mode!=='play'||clearT||cutin||arrive||halted()||duo&&duo.wait>0)return;
 if(G.cd[k]>0||s&&s.away){sfx.no();return}
 G.cd[k]=k==='sun'&&alone(k)&&!(G.cd[k]<0)?-1:coolOf(k);versus=null;FIRE[k]();ui()}
function weapons(dt,going){
 for(const k of G.mods)if(G.cd[k]>0&&going&&POW[k].cd<900){G.cd[k]-=dt;if(G.cd[k]<=0){G.cd[k]=0;sfx.ready();ui();const b=!duo&&document.querySelector(`[data-a="${G.mods.indexOf(k)}"]`);if(b)b.classList.add('rdy')}}
 const T=tierOf(G.floor),Y=1+rel('might')*.25,D=dmg()*Y,F=foe&&!foe.out?foe:null;
 if(beam){const B=beam;B.t+=dt;B.x+=(pad.x-B.x)*Math.min(1,dt*14);
  if(B.t>.3){shake=Math.max(shake,.2);const r=34+T*4;if((B.tick-=dt)<=0){B.tick=.07;for(const b of bricks)if(b.hp>0&&Math.abs(B.x-clamp(B.x,b.x,b.x+b.w))<r)burn(b,D*1.1,.02*Y,true);if(F&&Math.abs(F.x-B.x)<F.w/2+r-12){hitFoe(1.5*Y);sparks(F.x,F.y,'#ffffff',2)}ppu.wave=Math.min(6,ppu.wave+1)}sweep((x,y)=>Math.abs(x-B.x)<r+8)}
  if(B.t>1.5)beam=null}
 if(sun){const S=sun;S.t+=dt;const R=50+T*4;
  if(S.t<1){S.r=6+(R-6)*Math.pow(S.t,.7);S.x+=(pad.x-S.x)*Math.min(1,dt*12);S.y=padY()-40-S.r}
  else{const o=opponent()||{x:W/2,y:20},l=Math.hypot(o.x-S.x,o.y-S.y)||1;S.v+=1700*dt;S.x+=(o.x-S.x)/l*Math.min(l,S.v*dt);S.y+=(o.y-S.y)/l*Math.min(l,S.v*dt);
   for(const b of bricks)if(b.hp>0&&b.kind!=='boss'&&!S.hit.has(b)&&gap(b,S.x,S.y)<S.r){S.hit.add(b);burn(b,D*4)}sweep((x,y)=>Math.hypot(x-S.x,y-S.y)<S.r+10);
   if(l<34){sun=null;flare=1;stopT=.16;shake=1;ppu.wave=14;for(let i=0;i<3;i++)ring(S.x,S.y,160+i*110,['#ff6a2c','#ffd24a','#ffffff'][i]);burst(S.x,S.y,'#ffb03c',130,2.6);sfx.nova();buzz(300);for(const b of bricks)if(b.hp>0&&gap(b,S.x,S.y)<150)burn(b,D*3,.35*Y);hitFoe(30*Y)}}}
 for(let i=0;i<volley.length;i++)volley[i]-=dt;
 while(volley.length&&volley[0]<=0){volley.shift();pad.bob=.15;shake=Math.max(shake,.22);sfx.grape();buzz(40);ring(pad.x,padY()-8,70,POW.grape.c);for(let i=0;i<11;i++){const a=(i-5)*.085+(Math.random()-.5)*.05,v=820+Math.random()*140;pellets.push({x:pad.x+(i-5)*4,y:padY()-12,vx:Math.sin(a)*v,vy:-Math.cos(a)*v})}}
 for(const o of pellets){if(o.life&&(o.life-=dt)<=0){o.dead=true;continue}o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.x<WALL+7||o.x>W-WALL-7)o.vx*=-1;const h=bricks.find(b=>live(b)&&gap(b,o.x,o.y)<8);if(h){o.dead=true;o.C?bite(o.C,h,.9,.006):burn(h,D*1.3,.007*Y);chips(o.x,o.y,POW.grape.c,2)}else if(F&&o.y<F.y+14&&Math.abs(o.x-F.x)<F.w/2+8){o.dead=true;o.C?jab(o.C,1.1):hitFoe(1.1*Y);chips(o.x,o.y,LILA,3)}else{const r=rocks.find(r=>!r.back&&(!duo||r.s===duo.turned)&&Math.hypot(r.x-o.x,r.y-o.y)<20);if(r)r.dead=true}if(o.y<WALL)o.dead=true}
 pellets=pellets.filter(o=>!o.dead);
 if(hole){const B=hole;B.t+=dt;if((B.tick-=dt)<=0){B.tick=.12;for(const b of bricks)if(b.hp>0&&gap(b,B.x,B.y)<105)burn(b,D*.4,.006*Y,true)}sweep((x,y)=>Math.hypot(x-B.x,y-B.y)<130);if(F)F.x+=clamp(B.x-F.x,-150*dt,150*dt);if(B.t>2.6){ring(B.x,B.y,200,POW.hole.c);sfx.boom();hole=null}}
 if(wave){const B=wave;B.y-=900*dt;const r=60+(padY()-B.y)*.75;for(const b of bricks)if(b.hp>0&&!B.hit.has(b)&&b.y+b.h>B.y&&Math.abs(B.x-clamp(B.x,b.x,b.x+b.w))<r){B.hit.add(b);burn(b,D*2.5,.12*Y)}sweep((x,y)=>Math.abs(y-B.y)<40&&Math.abs(x-B.x)<r);if(F&&!B.f&&B.y<F.y+10&&Math.abs(F.x-B.x)<r+F.w/2){B.f=1;hitFoe(14*Y)}if(B.y<-40)wave=null}
 if(bots.length&&going&&(nanoT-=dt)<=0){nanoT=alone('nano')?.25:.5;if(alone('nano'))nibble();for(const b of bricks)if(b.hp>0&&(b.kind==='turret'&&!ours(b)||b.kind==='boss')){if(b.kind==='boss')burn(b,1,.004*Y,true);else{b.hp-=b.max*.1;b.flash=.05;if(b.hp<=0)rebuild(b)}}hitFoe(duo?.13:.3*Y)}
 artsStep(dt)}
function duel(dt,going){foeStep(dt,going);weapons(dt,going)}

/* ---- Looks ---- */
function rival(g,pul){
 const R=foe;if(!R||R.out||R.stun>0&&Math.floor(time*22)&1)return;
 const w=P(R.w),X=P(R.x)+(R.stun>0?Math.round(Math.sin(time*70)*2):0),y=P(R.y)-3,L=X-(w>>1),hot=R.flash>0||R.tell>0&&Math.floor(time*26)&1;
 g.globalCompositeOperation='lighter';g.fillStyle=LILA;g.globalAlpha=(.09+.04*pul)*(R.hp<35?1.5:1);for(const r of[9,7,5,3,2,1])g.fillRect(L-r,y-r,w+r*2,7+r*2);g.globalCompositeOperation='source-over';g.globalAlpha=1;
 bx(g,L-1,y-1,w+2,9,INK);bx(g,L,y,w,7,hot?'#ffffff':LILA);bx(g,L+2,y+2,w-4,3,hot?LILA:COAL);
 if(R.tell>0)star(g,X,y+17,5+(1-R.tell/.4)*8,time*34,SHOT,SHOT2);
 if(R.hp<35&&Math.random()<.2)sparks(R.x+(Math.random()-.5)*R.w,R.y,LILA,1)}
// A synthwave sun: gold through orange to pink, like a sunset, cut by bars that widen towards the bottom.
function neonSun(g,X,y,r,t){
 X|=0;y|=0;r|=0;g.globalCompositeOperation='lighter';g.globalAlpha=.16;for(const k of[1.55,1.32,1.14])disc(g,X,y,r*k,k>1.4?'#ff4c80':'#ff8a3c');g.globalCompositeOperation='source-over';g.globalAlpha=1;
 const s=Math.max(3,r/4.2);for(let j=-r;j<=r;j++){if(j>-r*.15&&((j+r*.15+t*7)%s)<(j/r+.15)*s*.5)continue;const q=Math.sqrt(r*r-j*j)|0;g.fillStyle=css(mix([255,232,90],[255,56,140],clamp((j+r)/(r*2)*1.15,0,1)));g.fillRect(X-q,y+j,q*2+1,1);if(j<-r*.55)bx(g,X-(q*.6|0),y+j,q*1.2|0,1,'#fffbd8')}}
function arena(g,w,h,dt,pul){
 if(!duo)rival(g,pul);const T=tierOf(G.floor),F=own();
 if(hole){const o=hole,X=P(o.x),y=P(o.y),e=Math.min(1,o.t*4)*(o.t>2.3?Math.max(0,1-(o.t-2.3)/.3):1);g.globalAlpha=.55;disc(g,X,y,54*e,INK);g.globalAlpha=1;for(let i=0;i<150;i++){const r=(i/150*62+(150-o.t*60*(1+i%3)/3)%12)*e,a=i*.47+time*7-r*.06;bx(g,X+Math.cos(a)*r|0,y+Math.sin(a)*r*.8|0,i%4?2:3,i%4?1:2,[LILA,VIO,'#8a56ff','#dccbff'][i%4])}disc(g,X,y,19*e+pul*2,'#dccbff');disc(g,X,y,17*e+pul*2,LILA);disc(g,X,y,15*e+pul*2,COAL)}
 if(wave){const o=wave,r=P(60+(padY()-o.y)*.75),X=P(o.x),y=P(o.y);for(const[k,c,a]of[[1.7,F.glow,.4],[1.15,F.deep,1],[.85,F.body,1],[.42,F.core,1]]){g.globalAlpha=a;g.fillStyle=c;g.beginPath();for(let i=0;i<=24;i++){const u=i/12-1;g.lineTo(X+u*r,y+u*u*34)}for(let i=24;i>=0;i--){const u=i/12-1;g.lineTo(X+u*r,y+u*u*34+(1-u*u)*24*k)}g.fill()}g.globalAlpha=1}
 if(beam){const o=beam,X=P(o.x),y=P(padY())-2,R=P(34+T*4);g.fillStyle=INK;g.globalAlpha=.45;g.fillRect(0,0,w,h);g.globalAlpha=1;
  if(o.t<.3){for(let i=0;i<16;i++){const a=i*2.4,d=(1-(o.t*4+i/16)%1)*60;blade(g,X+Math.cos(a)*d,y-10+Math.sin(a)*d,X+Math.cos(a)*d*.6,y-10+Math.sin(a)*d*.6,1.6,i%2?F.body:F.pale)}disc(g,X,y-10,o.t*44,F.body);disc(g,X,y-10,o.t*34,F.core)}
  else{const f=Math.min(1,(o.t-.3)*14)*(o.t>1.3?Math.max(0,1-(o.t-1.3)/.2):1),q=R*f;for(const[k,c,a]of[[1.75,F.glow,.3],[1.35,F.deep,1],[1.12,F.body,1],[.78,F.pale,1],[.55,F.core,1]]){g.globalAlpha=a;g.fillStyle=c;for(let j=8;j<y;j+=4){const z=Math.max(1,Math.round(q*k+Math.sin(j*.21+time*70)*1.6));g.fillRect(X-z,j,z*2,4)}}g.globalAlpha=1;
   for(let i=0;i<7;i++){const j=y-(time*900+i*53)%(y-8);bx(g,X-q*1.25|0,j|0,q*2.5|0,2,i%2?F.pale:F.body)}disc(g,X,y,q*1.7,F.body);disc(g,X,y,q*1.35,F.core);disc(g,X,9,q*1.6,F.body);disc(g,X,9,q*1.1,F.core)}}
 for(const o of pellets){const X=P(o.x),y=P(o.y),a=o.vx*.011,b=o.vy*.011;blade(g,X-a*1.6,y-b*1.6,X+a*.5,y+b*.5,3.6,INK);blade(g,X-a*1.4,y-b*1.4,X+a*.4,y+b*.4,2.6,POW.grape.c);blade(g,X-a*.6,y-b*.6,X+a*.3,y+b*.3,1.3,'#ffffff')}
 if(sun){const o=sun,X=P(o.x),y=P(o.y);if(o.t<1)for(let i=0;i<22;i++){const a=i*2.4+time,d=P(o.r)+(1-(o.t*2.2+i/22)%1)*80;bx(g,X+Math.cos(a)*d|0,y+Math.sin(a)*d|0,2,2,i%2?'#ffd24a':'#ff6a2c')}else for(let i=1;i<5;i++){g.globalAlpha=.3-i*.05;disc(g,X,y+i*13,P(o.r)*(1-i*.13),i%2?'#ff4c80':'#ff8a3c')}g.globalAlpha=1;neonSun(g,X,y,P(o.r),time)}
 artsDraw(g,w,h);
 // nanobots swarm whatever they are eating
 if(bots.length){const l=[];for(const b of bricks)if(b.hp>0&&(b.kind==='turret'&&!ours(b)||b.kind==='boss'))l.push(b);if(foe&&!foe.out)l.push(foe);const m=meal();if(m)l.push(m,m);
  bots.forEach((o,i)=>{const t=l[i%Math.max(1,l.length)],[a,b]=!t?[pad.x,padY()-20]:t.kind?mid(t):[t.x,t.y],s=t&&t.kind==='boss'?90:t?34:46;o.a+=dt*(3+i%4);const p=a+Math.cos(o.a+i)*s,q=b+Math.sin(o.a*1.3+i*2)*s*.45;o.vx+=((p-o.x)*26-o.vx*7)*dt;o.vy+=((q-o.y)*26-o.vy*7)*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;const X=P(o.x),y=P(o.y);bx(g,X-P(o.vx*.03),y-P(o.vy*.03),1,1,'#2aa88c');bx(g,X-1,y-1,4,4,INK);bx(g,X,y,2,2,i%5?POW.nano.c:'#ffffff')})}
 if(flare>0&&!(duo&&duo.turned)){g.globalAlpha=Math.min(1,flare)*(calm?.25:.85);bx(g,0,0,w,h,flare>.6?'#ffffff':'#ffb46a');g.globalAlpha=1;flare-=dt*3.4}}
// The opponent's health runs along the top beam. A white tail shows the last hit.
function health(g,w,dt){
 const b=foe?null:bricks.find(o=>o.kind==='boss'),q=foe?Math.max(0,foe.hp/100):b?Math.max(0,b.hp/b.max):0,n=w-28;lag+=(q-lag)*Math.min(1,dt*(q>lag?20:3));
 bx(g,14,1,n,6,'#22114c');bx(g,14,1,n*lag|0,6,'#ffffff');bx(g,14,1,n*q|0,6,q<.35&&Math.floor(time*10)&1?'#f0e8ff':LILA);bx(g,14,1,n*q|0,2,'#dccbff');for(let i=1;i<10;i++)bx(g,14+n*i/10|0,1,1,6,INK)}
// The face-off before a floor: two halves slam together, theirs above, yours below.
function faceOff(g,w,h,dt){
 const V=versus;V.t+=dt;if(V.t<0)return;const t=V.t,o=1-Math.pow(1-Math.min(1,t/.16),3),z=t>.85?(t-.85)/.14:0;if(z>=1){versus=null;if(!duo)shout('FIGHT',.26);return}
 const k=(1-o+z)*h*.62,m=h*.47;pl(g,'#170a34',0,-4-k,w,-4-k,w,m-26-k,0,m+22-k);pl(g,'#1838b4',0,m+26+k,w,m-22+k,w,h+k,0,h+k);
 for(let i=0;i<16;i++){const u=(i*37%16)/16,X=(i*91+t*900*(i%2?-1:1))%(w*1.6);const p=(X+w*1.6)%(w*1.6)-w*.3,s=30+i%5*16;pl(g,i%2?VIO:LILA,p,u*(m-34)-k,p+s,u*(m-34)-k-s*.16,p+s,u*(m-34)-k-s*.16+2,p,u*(m-34)-k+2);const y=m+40+u*(h-m-40)+k;pl(g,i%2?'#3c6cf0':'#5a9cff',p,y,p+s,y-s*.16,p+s,y-s*.16+2,p,y+2)}
 burnLine(g,0,m+23-k,w,m-25-k,0,-.85,1);burnLine(g,w,m-23+k,0,m+25+k,0,.6);pl(g,COAL,0,m+19-k,w,m-29-k,w,m-24-k,0,m+24-k);pl(g,'#ffffff',0,m+24+k,w,m-24+k,w,m-21+k,0,m+27+k);
 bx(g,w*.5-1|0,m*.68-k-1|0,w*.42+2|0,14,INK);bx(g,w*.5|0,m*.68-k|0,w*.42|0,12,LILA);bx(g,w*.5+3|0,m*.68-k+3|0,w*.42-6|0,6,COAL);
 bx(g,w*.08-1|0,m+(h-m)*.4+k-1|0,w*.42+2|0,14,INK);bx(g,w*.08|0,m+(h-m)*.4+k|0,w*.42|0,12,duo?BLUE:'#ffffff');bx(g,w*.08+3|0,m+(h-m)*.4+k+3|0,w*.42-6|0,6,duo?'#ffffff':'#8cb8ff');
 if(duo&&TOUCH){g.save();g.translate(w*.5,m*.4-k);g.rotate(Math.PI);slashWord(g,V.a,40,0,0,t-.1,1);g.restore()}else slashWord(g,V.a,40,w*.48,m*.4-k,t-.1,1);
 slashWord(g,V.b,duo?40:32,w*.5,m+(h-m)*.68+k,t-(duo?.1:.16));if(!z&&!duo)slashWord(g,'VS',62,w/2,m,t-.26)}
