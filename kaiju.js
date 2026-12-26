// The five kaiju. Each is a brick-shaped alien ship grown to the size of a city block, with limbs to match, a story,
// its own ways of attacking and one signature ability. After floor 20 they come round again, stronger.
const KAIJU=[
 {n:'KURAGE',s:'BLACKOUT',c:LILA,d:'#34187c',m:['#7a5ad8','#140634'],v:58,roar:3,story:['It came down one night and drank the whole power grid.','The neon went out street by street. It is still thirsty.'],half:'It swallows the street lights.',end:'The neon flickers back on.',acts:['rain','drift','fan']},
 {n:'MUKADE',s:'UNDERMINE',c:'#ff9a34',d:'#6c2c08',m:['#6c6a58','#14120a'],v:96,roar:7,story:['A mining rig that nobody ever switched off.','It has eaten nine mountains. You are standing on the tenth.'],half:'It starts on the foundations.',end:'The drill stops. The bamboo goes quiet.',acts:['pincer','stampede','fan']},
 {n:'TSUKIGANI',s:'MOONFALL',c:'#fff0b0',d:'#6c5c30',m:['#a8aac4','#1c1c34'],v:74,roar:5,story:['It hatched inside the moon and cracked it open.','The pieces still follow it around.'],half:'The rest of the moon is coming down.',end:'The moon can heal now.',acts:['hurl','clap','hurl','drift']},
 {n:'YAMATA',s:'EIGHTFOLD',c:'#a8ff4c',d:'#2c5c10',m:['#4c7060','#08180f'],v:46,roar:4,story:['Eight necks, one stomach. The market fed it every night.','Tonight nobody paid.'],half:'All eight are awake.',end:'The market opens again.',acts:['volley','spit','cross']},
 {n:'KUROGANE',s:'BLACK SUNRISE',c:'#b48cff',d:'#3a1c90',m:['#403c58','#050309'],v:40,roar:1.6,story:['1983. The first brick falls from the sky.','Every wall since then has grown out of it.'],half:'It remembers you.',end:'The wall is down.',acts:['spiral','cross','brood','stampede']}];
const kingOf=f=>f>20?(f/4-1)%5:caveOf(f),kaiju=b=>KAIJU[b.k],kname=(k,f)=>KAIJU[k].n+(f>20?' II':'');
const KX=360,KY=160;
const newKaiju=f=>{const c=caveOf(f),k=kingOf(f),hp=Math.round([72,200,540,860,1350+(f-20)*140][c]);return{x:W/2-KX/2,y:60,w:KX,h:KY,hp,max:hp,kind:'boss',flash:0,cd:1.2,s:0,row:0,k,dir:Math.random()<.5?-1:1,open:0,sg:7,turn:0,act:null,sig:null,rage:0,st:0,hx:0}};
let haz=[],arrive=null,mauled=0,dark=0;
let braced=false; // UNSHAKEN has already taken a hit in this fight
let hush=0; // 0 to 1: the ball slows while a signature is under way, so there is time to dodge and still play it
const clearKaiju=()=>{hush=0;haz=[];arrive=null;mauled=0;dark=0};
const RAGE='#ff3020',glowOf=b=>b.rage?RAGE:kaiju(b).c;
const dart=(x,y,vx,vy,o)=>rocks.push({x,y,vx,vy,r:11,a:0,big:true,...o}),aim=(x,y,v)=>{const l=Math.hypot(pad.x-x,padY()-y)||1;return[(pad.x-x)/l*v,(padY()-y)/l*v]};
// Caught by a signature attack: that costs a heart, though never the last one.
function maul(x=pad.x){
 if(mauled>0||clearT||!G||G.demo)return;mauled=2.4;if(rel('brace')&&!braced){braced=true;tags.push({s:'BLOCKED',x:pad.x,y:padY()-70,t:0});ring(pad.x,padY(),150,BLUE);sfx.net();buzz(60);return}pad.hurt=Math.max(pad.hurt,3);buzz([60,40,160]);burst(x,padY(),RAGE,40,1.6);ring(x,padY(),180,RAGE);
 if(G.lives>1){G.lives--;combo=0;jolt(1);sfx.lose();muffle=.9;save();ui();say(`${G.lives} ${G.lives===1?'life':'lives'} left`,{hearts:G.lives,c:'#9cc8ff'});tags.push({s:'CRUSHED',x:pad.x,y:padY()-70,t:0,r:true,flat:1})}else{pad.hurt=5;jolt(.6);sfx.crack()}}

/* ---- Ways of attacking. Each returns true when it is over ---- */
const every=(A,dt,q)=>{if((A.q-=dt)>0)return false;A.q=q;A.i++;return true};
const ACT={
 // one tentacle after another lets go of a star
 rain(b,A,dt){if(every(A,dt,.13)){const i=A.i-1,n=8,s=A.s||(A.s=b.dir);dart(b.x+b.w*(s>0?i+.5:n-i-.5)/n,b.y+b.h,0,300+G.floor*4);if(i%2===0)sfx.shot()}return A.i>=8},
 // slow, swaying shots that fill the space
 drift(b,A,dt){if(every(A,dt,.34)){const x=b.x+b.w*(.15+.7*Math.random());dart(x,b.y+b.h,0,200+G.floor*3,{w:170,z:Math.random()*6});sfx.shot()}return A.i>=(b.rage?8:5)},
 fan(b,A,dt){if(every(A,dt,.6)){const x=b.x+b.w/2,y=b.y+b.h,a=Math.atan2(pad.x-x,padY()-y),n=b.rage?7:5,v=310+G.floor*6;for(let i=0;i<n;i++){const p=a+(i-(n-1)/2)*.2;dart(x,y,Math.sin(p)*v,Math.cos(p)*v)}sfx.shot();sfx.shot()}return A.i>=(b.rage?2:1)},
 // stars run down both sides and close in
 pincer(b,A,dt){if(every(A,dt,.2)){const s=A.i%2?-1:1,k=A.i>>1;dart(W/2+s*(W/2-46),b.y+b.h*.5+30,-s*(30+k*34),310+G.floor*4);sfx.shot()}return A.i>=(b.rage?10:8)},
 // it charges from wall to wall and sheds as it goes
 stampede(b,A,dt){b.run=3.4;if(every(A,dt,.24)){dart(b.x+(b.dir>0?20:b.w-20),b.y+b.h,b.dir*-60,280+G.floor*5);sfx.step(.4);shake=Math.max(shake,.12)}if(A.t>2.2){b.run=0;return true}return false},
 // it tears a brick out of the wall and throws it
 hurl(b,A,dt){
  if(!A.b){const l=bricks.filter(o=>o.kind==='brick'&&o.hp>0&&!o.hide);A.s=Math.random()<.5?-1:1;b.arm=A.s;if(l.length){const o=l[Math.random()*l.length|0];A.b=o;A.x=o.x+31;A.y=o.y+14;A.col=tint(o);o.hp=0;total=Math.max(1,total);chips(A.x,A.y,A.col,6);sfx.crack()}else A.b=1,A.x=b.x+b.w/2+A.s*200,A.y=b.y+b.h,A.col='#a8aac4'}
  b.lift=Math.min(1,A.t/.6);if(A.t>.75){b.lift=0;b.arm=0;const x=clamp(b.x+b.w/2+A.s*215,60,W-60),y=b.y+b.h*.9,[p,q]=aim(x,y,430+G.floor*6);dart(x,y,p,q,{r:24,slab:A.col});sfx.toss();sfx.boom();shake=Math.max(shake,.2);return true}return false},
 clap(b,A,dt){if(every(A,dt,.17)){const i=A.i-1,v=300+G.floor*4;for(const s of[-1,1])dart(b.x+b.w/2+s*(b.w/2+20),b.y+b.h*.8,-s*(60+i*42),v);sfx.shot()}return A.i>=(b.rage?6:4)},
 // head after head, each aimed at you
 volley(b,A,dt){if(every(A,dt,.15)){const i=(A.i-1)*3%8,[x,y]=headAt(b,i),[p,q]=aim(x,y,370+G.floor*4);b.kick=[i,time];dart(x,y,p,q);sfx.shot()}return A.i>=8},
 spit(b,A,dt){if(every(A,dt,.42)){for(const i of[1,4,6]){const[x,y]=headAt(b,(i+A.i)%8);dart(x,y,0,230+G.floor*3,{w:130,z:i})}sfx.shot()}return A.i>=(b.rage?4:3)},
 cross(b,A,dt){if(every(A,dt,.16)){const v=330+G.floor*3,k=A.i;dart(b.x+20,b.y+b.h,60+k*22,v);dart(b.x+b.w-20,b.y+b.h,-60-k*22,v);sfx.shot()}return A.i>=(b.rage?7:5)},
 spiral(b,A,dt){if(every(A,dt,.085)){const a=Math.sin(A.i*.34)*.95;dart(b.x+b.w/2,b.y+b.h,Math.sin(a)*340,Math.cos(a)*340);if(A.i%2)sfx.shot()}return A.i>=(b.rage?26:18)},
 // new gun-bricks grow where bricks have been broken
 brood(b,A,dt){if(A.t<.5)return false;const l=bricks.filter(o=>o.hp<=0&&o.kind!=='boss');for(let i=0;i<(b.rage?3:2)&&l.length&&bricks.filter(o=>o.hp>0&&o.kind==='turret').length<4;i++){const o=l.splice(Math.random()*l.length|0,1)[0];Object.assign(o,{hp:dmg()*3,max:dmg()*3,kind:'turret',side:1,cd:1.5+Math.random()*2,hide:null,rot:0});ring(o.x+31,o.y+14,90,glowOf(b));chips(o.x+31,o.y+14,glowOf(b),6)}sfx.hack();return true}};

/* ---- Signature abilities ---- */
const warn=(k,x,w,t,live,o)=>haz.push({k,x,w,t:-t,live,...o});
const SIGN=[
 // Blackout: the lights go, and tentacles come down out of the dark. The side with more room is always left open,
 // and each one is gone before the next is announced.
 (b,A,dt)=>{dark=Math.min(1,dark+dt*3);if(A.t>1&&every(A,dt,b.rage?1:1.1)&&A.i<=5){const m=pad.x-W/2,x=A.i%2?pad.x:clamp(pad.x+(Math.abs(m)<60?(Math.random()<.5?-1:1):Math.sign(m))*(130+Math.random()*90),60,W-60);warn('lash',x,78,b.rage?.74:.84,.25);sfx.charge(.5)}return A.t>6.6},
 // Undermine: it leaves, the ground shakes, and the drill comes down on top of you.
 (b,A,dt)=>{
  if(A.t<.75){b.y-=900*dt*A.t*1.6;shake=Math.max(shake,.12);return false}
  if(!b.away&&!A.up){b.away=1;b.y=-900}
  if(A.i<3){if((A.q-=dt)<=0){A.q=1.55;A.i++;warn('drill',clamp(pad.x,96,W-96),150,.95,.5,{boom:1});sfx.charge(.7)}return false}
  if((A.q-=dt)>0)return false;
  if(b.away){A.up=1;b.away=0;b.y=-240;b.x=clamp(pad.x-b.w/2,10,W-10-b.w);sfx.roar(b.k)}
  b.y=Math.min(60,b.y+1500*dt);if(b.y<60)return false;
  // what it dug up lands back in the wall
  jolt(.75);sfx.stomp();const l=bricks.filter(o=>o.hp<=0&&o.kind==='brick');for(let i=0;i<4&&l.length;i++){const o=l.splice(Math.random()*l.length|0,1)[0];o.hp=o.max=Math.max(1,o.max>>1);o.side=1;o.hide=null;o.rot=0;chips(o.x+31,o.y+14,tint(o),5)}return true},
 // Moonfall: great pieces of the moon. Break them with the ball, or strike them back at it.
 (b,A,dt)=>{b.lift=Math.min(1,A.t);b.arm=2;if(A.t>.9&&every(A,dt,b.rage?.62:.8)&&A.i<=(b.rage?8:6)){const x=A.i%2?clamp(pad.x+(Math.random()-.5)*80,60,W-60):70+Math.random()*(W-140);rocks.push({x,y:-40,vx:(Math.random()-.5)*60,vy:215+G.floor*3,r:32,a:Math.random()*6,big:true,moon:1,hp:1});sfx.charge(.4)}if(A.t>(b.rage?6.4:6)){b.lift=0;b.arm=0;return true}return false},
 // Eightfold: eight lanes of fire with one way through.
 (b,A,dt)=>{b.heads=Math.min(1,(b.heads||0)+dt*3);if(A.t>.7&&A.i<(b.rage?4:3)&&(A.q-=dt)<=0){A.q=1.75;A.i++;const L=(W-32)/8,at=clamp(Math.floor((pad.x-16)/L),0,7),g=clamp((A.g===undefined?at:A.g)+[-2,2,-3,3][Math.random()*4|0],0,6);A.g=g;for(let i=0;i<8;i++)if(i!==g&&i!==g+1)warn('beam',16+L*(i+.5),L-10,1.15,.42,{q:i===0||i===7});sfx.charge(1)}if(A.t>(b.rage?8:6.3)){b.heads=0;return true}return false},
 // Black sunrise: the hull opens and a sun with no light in it burns one side of the field, then the other.
 (b,A,dt)=>{b.x+=(W/2-b.w/2-b.x)*Math.min(1,dt*3);if(A.t>1&&A.i<(b.rage?3:2)&&(A.q-=dt)<=0){A.q=2.75;A.i++;const s=A.i===1?(pad.x<W/2?1:-1):A.g*-1;A.g=s;haz.push({k:'sweep',s,x:0,w:112,t:-1.35,live:1.15});sfx.charge(1.3)}return A.t>(b.rage?9.6:6.9)}];

/* ---- Step ---- */
function announce(b){tags.push({s:kaiju(b).s,x:W/2,y:H*.46,t:-.05,big:1,r:true,flat:1});roar(b,.6)}
function roar(b,a=1){sfx.roar(b.k);jolt(.55*a);buzz([30,20,200]);for(let i=0;i<3;i++)ring(b.x+b.w/2,b.y+b.h/2,260+i*150,glowOf(b));ppu.wave=9;for(const o of bricks)if(o.hp>0)o.flash=.05+Math.random()*.1}
function kaijuStep(b,dt){
 const K=kaiju(b);b.lights=(b.lights||0)+dt;
 if(b.hp<b.max/2&&!b.rage&&!b.sig){b.rage=1;b.act=null;b.run=0;b.lift=0;b.arm=0;roar(b);seize();burst(b.x+b.w/2,b.y+b.h/2,RAGE,50,1.6);say(K.half,{c:K.c,p:CLAW,boss:1,hold:3});b.sg=Math.min(b.sg,1.6)}
 if(b.hack>0){b.hack-=dt;b.act=null;return}
 // it walks: a heave, a footfall, a heave
 if(!b.sig&&!b.away){const v=K.v*(b.run||1)*(b.rage?1.25:1);b.st+=dt*(b.run?2.2:1);const p=b.st%1.15/1.15;b.x+=b.dir*v*2*Math.pow(Math.sin(p*Math.PI),2)*dt;if(b.st>=1.15){b.st-=1.15;if(!b.run){sfx.step(.25+b.k*.06);shake=Math.max(shake,.07+b.k*.012)}for(let i=0;i<4;i++)chips(b.x+Math.random()*b.w,b.y+b.h,'#8890a8',1,60)}
  if(b.x<0)b.dir=1;if(b.x+b.w>W)b.dir=-1;b.x=clamp(b.x,-8,W-b.w+8)}
 b.open+=((b.sig?1:b.act?.25:0)-b.open)*Math.min(1,dt*6);if(!b.sig||b.k)dark=Math.max(0,dark-dt*2);
 if(b.sig){b.sig.t+=dt;if(SIGN[b.k](b,b.sig,dt)){b.sig=null;b.sg=(b.rage?11:15)*grit(1.3,1);b.cd=1.1}return}
 if((b.sg-=dt)<=0&&!b.act){b.sig={t:0,q:0,i:0};announce(b);return}
 if(b.act){b.act.t+=dt;if(ACT[b.act.n](b,b.act,dt)){b.act=null;b.cd=grit(1.7,1)*Math.max(.7,1.7-tierOf(G.floor)*.12)*(b.rage?.75:1)}}
 else if((b.cd-=dt)<=0)b.act={n:K.acts[b.turn++%K.acts.length],t:0,q:0,i:0}}
function hazStep(dt){
 mauled=Math.max(0,mauled-dt);const b=shipOf();hush=clamp(hush+(b&&(b.sig||haz.length)?3:-2)*dt,0,1);
 for(const o of haz){
  const was=o.t;o.t+=dt;if(!b||b.hack>0){o.dead=true;continue}
  if(was<0&&o.t>=0){shake=Math.max(shake,.3);if(o.k==='lash'){sfx.lash();jolt(.3);flash=0}else if(o.k==='drill'){sfx.stomp();jolt(.7);flash=0;for(const s of[-1,1])for(let i=0;i<(b.rage?3:2);i++)dart(o.x+s*70,H*.55+i*30,s*(120+i*90),-160-i*40);for(const q of bricks)if(q.hp>0&&q.kind!=='boss'&&Math.abs(q.x+31-o.x)<90)q.flash=.2}else if(o.k==='sweep'||o.q)sfx.breath();if(o.k==='sweep'){jolt(.5);flash=0}}
  if(o.t>=0&&o.t<o.live){
   // the sweep covers its own side of the field and stops short of the middle
   if(o.k==='sweep'){const p=o.t/o.live,R=(W-32)*.56;o.x=o.s>0?W-16-R*Math.min(1,p*1.25):16+R*Math.min(1,p*1.25);shake=Math.max(shake,.3);if(!calm)sparks(o.x+(Math.random()-.5)*o.w,padY(),glowOf(b),2)}
   if(Math.abs(pad.x-o.x)<o.w/2+pad.w*.32)maul()}
  if(o.t>=o.live)o.dead=true}
 haz=haz.filter(o=>!o.dead)}
// What is special about some of the things it throws.
function rockMore(o,dt){
 if(o.w&&!o.back){o.z+=dt*4;o.x=clamp(o.x+Math.cos(o.z)*o.w*dt,WALL+o.r,W-WALL-o.r)}
 if(!o.moon||o.back)return;o.vy-=60*dt;
 for(const b of balls)if(!b.stuck&&!b.dead&&Math.hypot(b.x-o.x,b.y-o.y)<o.r+9){const l=Math.hypot(b.x-o.x,b.y-o.y)||1;b.vx=(b.x-o.x)/l;b.vy=(b.y-o.y)/l;if(Math.abs(b.vy)<.25)b.vy=b.vy<0?-.25:.25;crumble(o);return}
 if(o.y+o.r>padY()&&Math.abs(o.x-pad.x)<pad.w/2+o.r*.8){crumble(o);maul(o.x)}else if(o.y>H-20){crumble(o);shake=Math.max(shake,.25);sfx.stomp()}}
function crumble(o){o.dead=true;chips(o.x,o.y,'#d8d4c0',18,240);chips(o.x,o.y,'#7c7890',10,200);sfx.boom();G.score+=50}
// With its core open, balls and strikes do twice the damage.
const armour=(b,d)=>b.kind==='boss'&&b.open>.6?(tags.length<3&&tags.push({s:'CORE',x:b.x+b.w/2,y:b.y+b.h+40,t:0}),d*2):d;
function fell(b){
 const K=kaiju(b);haz=[];dark=0;say(K.end,{c:K.c,p:CLAW,hold:2.8});sfx.roar(b.k);jolt(1);buzz([80,40,80,40,300]);for(let i=0;i<26;i++)boom(b.x+Math.random()*b.w,b.y+Math.random()*b.h*1.2,60+Math.random()*50,0,i*.045);for(let i=0;i<5;i++)ring(b.x+b.w/2,b.y+b.h/2,200+i*170,i%2?'#ffffff':K.c)}

/* ---- Hull ---- */
const KW=180,KH=80;
const hull=(k,hurtN,flash,red)=>spr(['hull',k,hurtN,flash,red].join(),()=>{
 const c=can(KW,KH),g=c.getContext('2d'),r=rngOf(k*57+9),K=KAIJU[k],gl=red?RAGE:K.c,t=Array.from({length:8},(_,i)=>css(mix(mix(rgb(K.m[0]),[255,255,255],flash?.4:0),rgb(K.m[1]),i/7)));
 bx(g,0,0,KW,KH,'#04060a');for(let y=1;y<KH-1;y++)for(let X=1;X<KW-1;X++)bx(g,X,y,1,1,t[clamp(Math.floor(2.4+y/24+BAY[(y&3)*4+(X&3)]-.5),0,7)]);
 for(let i=0;i<(k===4?90:210);i++){const w=3+r()*18|0,h=2+r()*9|0,X=3+r()*(KW-w-6)|0,y=3+r()*(KH-h-6)|0,s=2+r()*4|0;bx(g,X,y,w,h,t[7]);bx(g,X,y,w-1,h-1,t[Math.max(0,s-2)]);bx(g,X+1,y+1,w-2,h-2,t[s]);if(r()<.2)for(let q=1;q<w-1;q+=2)bx(g,X+q,y+1,1,h-2,t[7])}
 if(k===0)for(let i=0;i<26;i++){const X=8+r()*164|0,y=6+r()*66|0,q=2+r()*4|0;disc(g,X,y,q+2,t[7]);disc(g,X,y,q+1,K.d);disc(g,X,y,q,i%3?gl:'#f0e8ff');disc(g,X,y,q-2,COAL)}
 if(k===1){for(let X=0;X<KW;X+=30){for(let j=0;j<KH;j++){const z=Math.abs(j-KH/2)*.32|0;bx(g,X+z,j,2,1,t[7]);bx(g,X+z+2,j,2,1,t[0])}disc(g,X+22,8,3,t[7]);disc(g,X+22,8,2,gl);disc(g,X+22,KH-9,3,t[7]);disc(g,X+22,KH-9,2,gl)}for(let X=0;X<KW;X++)for(let j=0;j<6;j++)for(const y of[2,KH-8])bx(g,X,y+j,1,1,(X+j)%12<6?'#ffb020':'#14100a')}
 if(k===2){for(let i=0;i<16;i++){const X=12+r()*156|0,y=10+r()*60|0,q=4+r()*9|0;disc(g,X,y,q+1,t[6]);disc(g,X+1,y+1,q,t[1]);disc(g,X-1,y-1,q-1,t[4]);disc(g,X-1,y-1,q-3,t[5])}for(let i=0;i<3;i++){let X=r()*KW,y=0;while(y<KH){bx(g,X|0,y|0,2,2,t[7]);bx(g,X|0,y|0,1,2,gl);X+=(r()-.5)*7;y+=2}}}
 if(k===3)for(let y=KH-4;y>-6;y-=8)for(let X=-6+(y>>3&1)*7;X<KW;X+=14){disc(g,X+7,y,7,t[7]);disc(g,X+7,y-1,6,t[2+((X+y*3>>3)&1)]);disc(g,X+7,y-3,4,t[1]);if((X*7+y*13)%11===0)disc(g,X+7,y-2,2,gl)}
 if(k===4){for(let i=0;i<15;i++){const X=r()*KW,y=r()*KH,w=16+r()*34,h=10+r()*20;pl(g,t[7],X,y,X+w,y-4,X+w-5,y+h,X-6,y+h-3);pl(g,t[5+(i&1)],X+1,y+1,X+w-2,y-2,X+w-6,y+h-2,X-4,y+h-4);pl(g,t[0],X+1,y+1,X+w-2,y-2,X+w-3,y-1,X+1,y+2)}for(let i=0;i<9;i++){let X=r()*KW,y=r()*KH;for(let j=0;j<26;j++){bx(g,X-1|0,y-1|0,3,3,K.d);bx(g,X|0,y|0,1,1,gl);X+=(r()-.5)*6;y+=(r()-.4)*4}}}
 for(let i=0;i<hurtN;i++){const X=12+r()*156|0,y=8+r()*62|0;for(let j=0;j<46;j++){const a=r()*TAU,q=r()*13;bx(g,X+Math.cos(a)*q|0,y+Math.sin(a)*q*.7|0,3,2,j<28?'#06040a':j<40?'#701808':'#f86020')}}
 for(let i=0;i<4;i++){bx(g,i,i,KW-i*2,1,t[i<2?0:1]);bx(g,i,i,1,KH-i*2,t[i<2?0:2]);bx(g,i,KH-1-i,KW-i*2,1,t[7]);bx(g,KW-1-i,i,1,KH-i*2,t[6])}
 for(const a of[3,KW-7])for(const b of[3,KH-7]){bx(g,a,b,4,4,t[7]);bx(g,a,b,3,3,t[0])}
 return c});

/* ---- Limbs ---- */
// A chain of plates along a list of points, thick to thin.
function chain(g,l,r0,r1,c,hi,nodes,gl){const n=l.length;for(let i=0;i<n;i++)disc(g,l[i][0],l[i][1],r0+(r1-r0)*i/n+1.6,'#04060a');for(let i=0;i<n;i++){const r=r0+(r1-r0)*i/n;disc(g,l[i][0],l[i][1],r,i%3?c:hi);if(nodes&&i%nodes===nodes-1)disc(g,l[i][0],l[i][1],Math.max(1,r*.55),gl)}}
const curve=(a,b,c,d,e,f,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n,m=1-t;return[m*m*a+2*m*t*c+t*t*e,m*m*b+2*m*t*d+t*t*f]});
function claw(g,X,y,s,z,o,c,hi,gl){for(const u of[-1,1]){const a=s*(.5+o*.5)*u;g.save();g.translate(X,y);g.scale(s,1);g.rotate(u*(.12+o*.42));g.fillStyle='#04060a';g.beginPath();g.moveTo(-5*z,0);g.quadraticCurveTo(8*z,u*17*z,31*z,u*3*z);g.quadraticCurveTo(12*z,u*4*z,2*z,-u*2);g.fill();g.fillStyle=c;g.beginPath();g.moveTo(-3*z,u*1.5);g.quadraticCurveTo(9*z,u*14.5*z,27*z,u*3.6*z);g.quadraticCurveTo(12*z,u*6*z,2*z,u);g.fill();g.fillStyle=hi;g.beginPath();g.moveTo(3*z,u*9*z);g.quadraticCurveTo(12*z,u*14*z,25*z,u*4.6*z);g.quadraticCurveTo(13*z,u*10*z,3*z,u*7*z);g.fill();g.restore()}disc(g,X,y,6*z,'#04060a');disc(g,X,y,5*z,c);disc(g,X,y,2.6*z,gl)}
const headAt=(b,i)=>{const e=b.heads||0,L=(W-32)/8,x0=b.x+b.w*(i+.5)/8,x=x0+(16+L*(i+.5)-x0)*(.55+.45*e),out=Math.abs(i-3.5)/3.5;return[x+Math.sin(time*1.3+i*1.7)*9*(1-e),b.y+b.h+18+out*out*46+Math.sin(time*1.9+i)*7*(1-e)-(b.kick&&b.kick[0]===i&&time-b.kick[1]<.12?10:0)]};
function behind(g,b,X,y,w,h){
 const K=kaiju(b),k=b.k,gl=glowOf(b),t=time,c=css(mix(rgb(K.m[0]),rgb(K.m[1]),.35)),hi=K.m[0],o=b.open,lift=b.lift||0;
 if(k===0){
  // long outer arms hang to the ground, short ones under the hull
  for(let i=0;i<12;i++){const u=i/11,out=Math.abs(u-.5)*2,n=out>.7?h*.46-y*.2:out>.4?34:16,l=[];for(let j=0;j<n;j+=5)l.push([X+6+u*(KW-12)+(u-.5)*j*.34+Math.sin(t*1.7+i*1.3+j*.045)*(3+j*.085),y+KH-4+j]);chain(g,l,out>.7?5.5:4,1,c,hi,4,gl)}
  g.globalAlpha=.34;g.fillStyle=gl;for(let j=0;j<24;j++){const z=Math.sqrt(1-Math.pow(j/24,2))*(KW/2+12);bx(g,X+KW/2-z|0,y+6-j,z*2|0,1,j>19?'#ffffff':gl)}g.globalAlpha=1;for(let i=0;i<=40;i++){const a=Math.PI*i/40;bx(g,X+KW/2+Math.cos(a)*(KW/2+12)|0,y+6-Math.sin(a)*24|0,4,3,i%5?gl:'#ffffff')}for(let i=0;i<7;i++){const a=(i+.5)/7;disc(g,X+a*KW,y-6-Math.sin(a*Math.PI)*8+Math.sin(t*2+i)*1.5,2+(i&1),'#f0e8ff')}}
 if(k===1){
  // the rest of its body runs off the screen on both sides, legs rowing
  for(const s of[-1,1]){const x0=s<0?X+8:X+KW-8,l=s<0?curve(x0,y+40,x0-74,y-6,x0-40,y+h*.52,22):curve(x0,y+30,x0+70,y+90,x0+44,y-90,18);l.forEach(([a,q],i)=>{if(i%2)return;const p=l[Math.max(0,i-1)],d=Math.atan2(q-p[1],a-p[0])+Math.PI/2;for(const u of[-1,1]){const z=Math.sin(t*7*(b.run?2:1)+i*.9+u)*.5,e=d+(u>0?0:Math.PI)+z;linePx(g,a,q,a+Math.cos(e)*15,q+Math.sin(e)*15,'#04060a',4);blade(g,a+Math.cos(e)*11,q+Math.sin(e)*11,a+Math.cos(e+u*.5)*25,q+Math.sin(e+u*.5)*25,2.4,gl)}});chain(g,l,13,7,c,hi,2,gl)}
  for(let i=0;i<11;i++){const a=X+10+i*16,z=Math.sin(t*8*(b.run?2:1)+i*1.1);linePx(g,a,y+KH-3,a+z*6,y+KH+9,'#04060a',4);blade(g,a+z*6,y+KH+6,a+z*11,y+KH+20+Math.abs(z)*3,3,gl)}}
 if(k===2){
  for(const s of[-1,1]){const x0=s<0?X+6:X+KW-6;for(let i=0;i<3;i++){const z=Math.sin(t*3+i*2+s)*3,a=x0+s*(26+i*7),q=y+26+i*17-20+z;linePx(g,x0,y+34+i*15,a,q,'#04060a',7);linePx(g,x0+1,y+35+i*15,a+1,q+1,c,4);blade(g,a+2,q,a+s*13,q+46,5,'#04060a');blade(g,a+2,q+1,a+s*12,q+43,3.4,hi)}
   const up=b.arm===2||b.arm===s?lift:0,ex=x0+s*40,ey=y+16-up*16,cx=x0+s*(27+up*2),cy=y+KH+6-up*92+Math.sin(t*1.8+s)*4;chain(g,curve(x0,y+14,ex+s*14,ey-14,cx,cy,12),11,8,c,hi,4,gl);g.save();g.translate(cx,cy);g.rotate(s*(1.15-up*1.9));claw(g,0,0,s,1.6,.25+.75*up+.15*Math.sin(t*3+s),c,hi,gl);g.restore()}
  for(let i=0;i<7;i++){const a=t*.5+i*.9,q=Math.sin(a);disc(g,X+KW/2+Math.cos(a)*(KW/2+22),y+4+q*13,3+(i%3)*2,'#04060a');disc(g,X+KW/2+Math.cos(a)*(KW/2+22),y+3+q*13,2+(i%3)*2,i%2?'#d8d4c0':'#a8a4b8')}}
 if(k===3)for(const s of[-1,1])chain(g,Array.from({length:22},(_,i)=>[(s<0?X+10:X+KW-10)+s*(i*2.6+Math.sin(t*1.4+i*.28)*8),y+30-i*1.2+i*i*.42]),10,2,c,hi,4,gl);
 if(k===4){
  const tail=Array.from({length:34},(_,i)=>[X+KW-20+Math.sin(t*.9+i*.12)*i*1.3+i*2.6*(X>w*.28?-.4:1),y+50+i*7.2]);chain(g,tail,15,3,c,hi,5,gl);const e=tail[33],f=tail[30];blade(g,f[0],f[1],e[0]+(e[0]-f[0])*3,e[1]+26,8,'#04060a');blade(g,f[0],f[1]+2,e[0]+(e[0]-f[0])*2.6,e[1]+22,5,gl);
  // back plates, lighting up one after another as it charges
  const A=b.sig?Math.min(1,b.sig.t/1.3):0;for(let i=0;i<11;i++){const u=i/10,z=(26-Math.abs(u-.5)*34)*(1+.08*Math.sin(t*2+i)),a=X+12+u*(KW-24),on=A>Math.abs(u-.5)*1.8&&A>0;pl(g,'#04060a',a-10,y+4,a-3+(u-.5)*10,y-z-3,a+10,y+4);pl(g,on?gl:'#241c40',a-8,y+4,a-3+(u-.5)*10,y-z,a+8,y+4);pl(g,on?'#ffffff':gl,a-3,y+4,a-3+(u-.5)*10,y-z+3,a+1,y+4)}
  for(const s of[-1,1]){const x0=s<0?X+4:X+KW-4,z=Math.sin(t*1.5+s)*4,cx=x0+s*(22+o*8),cy=y+KH+20+z;chain(g,curve(x0,y+22,x0+s*44,y+34,cx,cy,12),16,11,c,hi,5,gl);for(let i=-1;i<2;i++){blade(g,cx+i*7,cy+4,cx+i*13+s*4,cy+34,5,'#04060a');blade(g,cx+i*7,cy+5,cx+i*12+s*4,cy+31,3.2,gl)}}}}
function front(g,b,X,y){
 const K=kaiju(b),gl=glowOf(b),o=b.open,pul=beat(),q=b.hp/b.max,s=hull(b.k,Math.floor((1-q)*10),b.flash>.06?1:0,b.rage),a=o*10|0,m=43,CX=X+KW/2;
 // the hull is two shells; between them, the core
 if(a>0){bx(g,X+6,y+m-a,KW-12,a*2+2,COAL);const r=a+8;for(let i=0;i<KW-14;i+=2){const z=(Math.sin(i*.35+time*9)+1)*a*.5;bx(g,X+7+i,y+m-z|0,2,z*2+1|0,i%4?K.d:gl)}disc(g,CX,y+m,r*2.1,K.d);disc(g,CX,y+m,r*1.6,gl);disc(g,CX,y+m,r*1.2,'#ffffff');disc(g,CX,y+m,r*.95,COAL)}
 g.drawImage(s,0,0,KW,m,X,y-a,KW,m);g.drawImage(s,0,m,KW,KH-m,X,y+m+a,KW,KH-m);
 if(a>1)for(let i=0;i<12;i++){const u=X+8+i*14;pl(g,'#04060a',u,y+m-a,u+14,y+m-a,u+7,y+m-a+5+a*.5);pl(g,K.m[0],u+2,y+m-a,u+12,y+m-a,u+7,y+m-a+3+a*.4);pl(g,'#04060a',u+7,y+m+a,u+21,y+m+a,u+14,y+m+a-5-a*.5);pl(g,K.m[0],u+9,y+m+a,u+19,y+m+a,u+14,y+m+a-3-a*.4)}
 for(const[p,z,w,n]of LIGHTS){const on=(Math.floor(pul*2)+n)%8<5,Y=z*1.3|0;bx(g,X+(p*1.8|0),y+Y+(Y>m?a:-a),w+1,2,on?gl:K.d)}
 if(a<2){const R=11+Math.round(Math.exp(-(pul%1)*4)*2);disc(g,CX,y+m-3,R+3,'#04060a');disc(g,CX,y+m-3,R+1,K.d);disc(g,CX,y+m-3,R-1,gl);disc(g,CX,y+m-3,R-4,COAL);for(let i=0;i<6;i++){const p=time*.8+i*TAU/6;blade(g,CX+Math.cos(p)*(R+3),y+m-3+Math.sin(p)*(R+3),CX+Math.cos(p+.5)*(R-5),y+m-3+Math.sin(p+.5)*(R-5),2,'#04060a')}}
}
function necks(g,b,X,y){
 const K=kaiju(b),gl=glowOf(b);
 if(b.k===3){for(let i=0;i<8;i++){const[hx,hy]=headAt(b,i).map(P),x0=X+KW*(i+.5)/8;chain(g,curve(x0,y+KH-14,x0+(i-3.5)*5,y+KH+12,hx,hy-6,8),6.5,5,css(mix(rgb(K.m[0]),rgb(K.m[1]),.3)),K.m[0],3,gl);const e=b.heads||0;bx(g,hx-8,hy-9,17,16,'#04060a');bx(g,hx-7,hy-8,15,14,K.m[0]);bx(g,hx-7,hy-8,15,2,'#a8c8b8');bx(g,hx-5,hy+2,11,7,'#04060a');bx(g,hx-4,hy+3,9,5,e>.5?'#ffffff':gl);for(const s of[-1,1])blade(g,hx+s*6,hy-7,hx+s*13,hy-17,2.6,gl)}}
}
function jaws(g,b,X,y){
 const K=kaiju(b),gl=glowOf(b),o=b.open,a=o*10|0,CX=X+KW/2;
 if(b.k===1)for(const s of[-1,1]){g.save();g.translate(CX+s*34,y+KH-6+a);g.rotate(s*(1.35-o*.5)+(s<0?Math.PI:0));claw(g,0,0,1,1.25,.08,css(mix(rgb(K.m[0]),rgb(K.m[1]),.3)),'#ffcf6a',gl);g.restore()}
 if(b.rage&&!calm&&Math.random()<.5)chips(b.x+Math.random()*b.w,b.y+Math.random()*b.h,['#f86020','#ffb040','#3a3444'][Math.random()*3|0],1,90)}
// Searchlights and gunships, for the size of it.
function crowd(g,b,X,y,w,h){
 if(!calm){for(let i=0;i<3;i++){const a=[.06,.5,.94][i]*w,p=X+KW*(.5+.42*Math.sin(time*.6+i*2.1)),q=y+KH*.5;g.globalAlpha=.055;pl(g,'#dfe8ff',a-3,h,a+3,h,p+22,q,p-22,q)}g.globalAlpha=1}
 for(let i=0;i<6;i++){const s=i%2?1:-1,u=(time*(.05+i*.011)+i*.21)%1,p=s>0?u*(w+30)-15:w+15-u*(w+30),q=y+KH*.2+i*17+Math.sin(time*2+i)*5;bx(g,p-3|0,q|0,7,2,'#0a0c18');bx(g,p-1|0,q-1|0,3,4,'#28304c');bx(g,p-s*5|0,q|0,2,1,Math.floor(time*20+i)&1?'#ffb040':'#ff6a20');if(Math.floor(time*3+i)%3===0)bx(g,p+s*3|0,q|0,1,1,'#ffffff')}}
function kaijuDraw(g,w,h){const b=shipOf();if(!b||b.away)return;const X=P(b.x),y=P(b.y)+Math.round(Math.sin(time*1.6)*2);crowd(g,b,X,y,w,h);if(arrive&&arrive.t<ARR.land)return;behind(g,b,X,y,w,h);front(g,b,X,y);jaws(g,b,X,y)}
function kaijuOver(g){const b=shipOf();if(b&&!b.away&&!(arrive&&arrive.t<ARR.land))necks(g,b,P(b.x),P(b.y)+Math.round(Math.sin(time*1.6)*2))}

/* ---- Danger zones ---- */
function hazDraw(g,w,h){
 const b=shipOf();for(const o of haz){
  const X=P(o.x),z=P(o.w),c=b?glowOf(b):LILA,f=Math.floor(time*14)&1,L=X-(z>>1),e=P(padY())+10;
  if(o.k==='sweep'){
   const cx=P(b.x)+KW/2,cy=P(b.y)+43,R=P((W-32)*.56),a=o.s>0?w-8-R:8;
   if(o.t<0){const q=1+o.t/1.35;g.globalAlpha=.13+.1*q;pl(g,c,cx-6,cy,cx+6,cy,a+R,h,a,h);g.globalAlpha=1;hazard(g,a,h-22,R,9,time*40,0);for(let i=0;i<26;i++){const p=i*2.4,d=(1-(o.t+2+i/26)*1.4%1)*90;bx(g,cx+Math.cos(p)*d|0,cy+Math.sin(p)*d|0,2,2,i%3?c:'#ffffff')}disc(g,cx,cy,8+q*18,c);disc(g,cx,cy,6+q*14,'#ffffff');disc(g,cx,cy,4+q*13,COAL)}
   else{for(const[k,q,a]of[[c,1.5,.35],['#4a1cc0',1.15,1],[c,.95,1],['#ffffff',.62,1],[COAL,.48,1]]){g.globalAlpha=a;const d=Math.sin(time*60)*2;pl(g,k,cx-14*q,cy,cx+14*q,cy,X+z/2*q+d,h,X-z/2*q-d,h)}g.globalAlpha=1;disc(g,cx,cy,28,c);disc(g,cx,cy,22,COAL);for(let i=0;i<10;i++)blade(g,X+(Math.random()-.5)*z,h,X+(Math.random()-.5)*z*2.2,h-30-Math.random()*40,4,i%2?c:'#ffffff')}
   continue}
  if(o.t<0){const q=1+o.t/(o.k==='drill'?.95:o.k==='beam'?1.15:.85);g.globalAlpha=.1+.16*q;bx(g,L,8,z,h-8,c);g.globalAlpha=1;hazard(g,L,h-22,z,8,time*40,0);for(const s of[L,L+z-2])for(let j=8;j<h;j+=8)if((j>>3)+Math.floor(time*16)&1)bx(g,s,j,2,5,c);
   if(o.k==='drill'&&!calm)for(let i=0;i<8;i++)bx(g,L+Math.random()*z|0,8+Math.random()*h*q|0,2+Math.random()*3|0,2,'#b8a890');if(f)for(let j=0;j<3;j++)pl(g,'#ffffff',X-9,h-62+j*11,X,h-54+j*11,X+9,h-62+j*11,X,h-57+j*11)}
  else if(o.k==='lash'){const p=o.t/o.live,l=[];for(let j=0;j<h;j+=5)l.push([X+Math.sin(j*.06+time*16)*7*(1-j/h*.4),j]);chain(g,l,14*(1-p*.4),7,'#3a2c78','#6a62a8',4,c);stroke(g,zigzag(X,0,X,h,18,1),'#ffffff',1.6);g.globalAlpha=.5*(1-p);disc(g,X,e,46,c);g.globalAlpha=1}
  else if(o.k==='drill'){const p=o.t/o.live,yy=p<.3?h*(p/.3):p<.6?h:h*(1-(p-.6)/.4),l=[];for(let j=yy-26;j>-20;j-=9)l.push([X+Math.sin(j*.05)*4,j]);for(const[a,q]of l){for(const s of[-1,1])blade(g,a+s*20,q,a+s*44,q-10+Math.sin(time*30+q)*7,4,c)}chain(g,l,28,24,'#4a4838','#7c7a64',2,c);pl(g,'#04060a',X-30,yy-34,X+30,yy-34,X,yy+3);pl(g,'#c8c4b0',X-26,yy-32,X+26,yy-32,X,yy-1);for(let i=0;i<4;i++){const q=(i/4+time*4)%1;pl(g,'#5c5848',X-26*(1-q),yy-32+q*31,X+26*(1-q),yy-34+q*31,X+26*(1-q)*.8,yy-28+q*28,X-26*(1-q)*.9,yy-27+q*28)}}
  else{const p=o.t/o.live,q=z/2*Math.min(1,o.t*18)*(p>.7?(1-p)/.3:1);for(const[k,u]of[[c,1.05],['#ffffff',.72],[COAL,.5]])for(let j=P(b?b.y+b.h:0)+16;j<h;j+=4){const v=Math.max(1,q*u+(Math.sin(j*.9+time*90)>.3?1:0));bx(g,X-v|0,j,v*2|0,4,k)}}}
 g.globalAlpha=1}
const slab=(g,o)=>{const s=brickSpr(caveOf(G.floor),o.slab,'brick',0);g.save();g.translate(P(o.x),P(o.y));g.rotate(o.a*1.6);g.scale(1.5,1.5);g.globalAlpha=.5;blade(g,0,0,-o.vx*.03,-o.vy*.03,7,SHOT);g.globalAlpha=1;pl(g,SHOT,-18,-9,18,-9,18,9,-18,9);g.drawImage(s,-15,-7);g.restore()};
const moonSpr=n=>spr('moon'+n,()=>{const c=can(38,38),g=c.getContext('2d'),r=rngOf(n*9+2),p=[],q=[];for(let i=0;i<11;i++){const a=i/11*TAU,z=13+r()*5;p.push(19+Math.cos(a)*(z+1.5),19+Math.sin(a)*(z+1.5));q.push(19+Math.cos(a)*z,19+Math.sin(a)*z)}pl(g,'#14101c',...p);pl(g,'#d8d4c0',...q);g.globalCompositeOperation='source-atop';for(let i=0;i<8;i++){const X=6+r()*26,y=6+r()*26,z=2+r()*4;disc(g,X,y,z+1,'#8c889c');disc(g,X+1,y+1,z,'#b8b4b0')}pl(g,'#6c687c80',38,0,38,38,0,38,24,24);return c});
function moon(g,o){const X=P(o.x),y=P(o.y);g.globalAlpha=.5;for(let i=1;i<5;i++)disc(g,X-P(o.vx*.03*i),y-P(o.vy*.05*i),15-i*2.4,i%2?SHOT:SHOT2);g.globalAlpha=1;g.save();g.translate(X,y);g.rotate(o.a*.5);g.drawImage(moonSpr(Math.abs(o.vx*7|0)%4),-19,-19);g.restore()}
// Blackout: only what glows can still be seen.
const night=can(1,1);
function nightDraw(g,w,h){
 if(dark<=.01)return;if(night.width!==w||night.height!==h){night.width=w;night.height=h}const n=night.getContext('2d'),b=shipOf();n.globalCompositeOperation='source-over';n.clearRect(0,0,w,h);n.globalAlpha=dark*(calm?.6:.94);bx(n,0,0,w,h,'#03020a');n.globalAlpha=1;n.globalCompositeOperation='destination-out';
 const hole=(X,y,r)=>{for(const[k,a]of[[1,.3],[.8,.45],[.6,1]]){n.globalAlpha=a;disc(n,X,y,r*k,'#000')}};hole(P(pad.x),P(padY()),58);for(const o of balls)hole(P(o.x),P(o.y),34);if(b)hole(P(b.x)+KW/2,P(b.y)+42,40);for(const o of rocks)hole(P(o.x),P(o.y),13);for(const o of haz){n.globalAlpha=o.t>=0?1:.55;bx(n,P(o.x-o.w/2)-8,0,P(o.w)+16,h,'#000')}for(const o of drops)hole(P(o.x),P(o.y),24);if(arts.length||beam||sun)hole(w/2,h*.4,h*.5);n.globalAlpha=1;g.drawImage(night,0,0)}

/* ---- The entrance ---- */
// Three footfalls, a shape too big for the screen, a roar, its name and its story. A tap moves things along.
const ARR={steps:[.3,.85,1.4],roar:1.95,out:5.3,land:5.65,end:5.9};
const stage2=can(1,1);
function arriveStart(b){arrive={t:0,b,n:0};sfx.siren()}
function skipArrive(){if(arrive&&arrive.t>.5&&arrive.t<ARR.out){arrive.t=ARR.out;arrive.n=9;return true}return!!arrive}
function arriveStep(dt){
 const A=arrive,t0=A.t;A.t+=dt;ARR.steps.forEach((s,i)=>{if(t0<s&&A.t>=s){sfx.stomp();jolt(.4+i*.2);flash=0;buzz(60+i*30);ppu.wave=5}});
 if(t0<ARR.roar&&A.t>=ARR.roar){sfx.roar(A.b.k);jolt(1);flash=.6;buzz([40,30,400]);ppu.wave=16}
 if(t0<ARR.land&&A.t>=ARR.land){jolt(.8);flash=0;sfx.stomp();for(let i=0;i<30;i++)chips(A.b.x+Math.random()*A.b.w,A.b.y+A.b.h,'#8890a8',1,260)}
 if(A.t>=ARR.end)arrive=null}
const wrap=(g,s,m)=>{const l=[];let q='';for(const o of s.split(' ')){if(q&&g.measureText(q+' '+o).width>m){l.push(q);q=o}else q=q?q+' '+o:o}l.push(q);return l};
function arriveDraw(g,w,h){
 const A=arrive,b=A.b,K=kaiju(b),t=A.t,n=ARR.steps.filter(s=>t>=s).length,ls0=n?ARR.steps[n-1]:0,q=clamp((t-ARR.out)/(ARR.land-ARR.out),0,1),lit=clamp((t-ARR.roar)/.12,0,1);if(t>=ARR.land)return;
 g.globalAlpha=(t<.2?t/.2:1)*(1-q)*.86;bx(g,0,8,w,h,'#05030c');g.globalAlpha=1;
 if(!lit){const u=n?1-.55*clamp((t-ls0)/.5,0,1)*.6:.2;for(let j=0;j<h*.56;j+=4){g.globalAlpha=Math.pow(j/(h*.56),2)*.75*u;bx(g,0,j+8,w,4,K.c)}g.globalAlpha=1;bx(g,0,h*.56+8|0,w,h,'#05030c')}
 // searchlights swing up as it steps closer
 if(!calm)for(let i=0;i<4;i++){const a=w*(i+.5)/4,p=a+Math.sin(time*1.3+i*1.9)*70;g.globalAlpha=.1*(1-q);pl(g,'#dfe8ff',a-4,h,a+4,h,p+34,0,p-34,0)}g.globalAlpha=1;
 const ls=ls0,k=n?1-Math.pow(1-clamp((t-ls)/.28,0,1),3):0,rise=(Math.max(0,n-1)+k)/3,zs=[.42,.74,1.02],near=zs[Math.max(0,n-1)],from=n>1?zs[n-2]:.3,z0=(from+(near-from)*k)*(1+(lit?.1*(1-Math.pow(1-clamp((t-ARR.roar)/.25,0,1),3))+clamp((t-ARR.roar)/9,0,.4):0)),z=z0+(1-z0)*q*q*(3-2*q);
 if(stage2.width!==w+80){stage2.width=w+80;stage2.height=330}const c=stage2.getContext('2d'),ox=(w+80-KW)/2|0,oy=46;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,w+80,330);
 const o0=b.open;b.open=t>ARR.roar&&t<ARR.roar+1.3?1:0;const mx=b.x,my=b.y;b.x=(ox)*2;b.y=oy*2;behind(c,b,ox,oy,w+80,330);front(c,b,ox,oy);jaws(c,b,ox,oy);necks(c,b,ox,oy);b.x=mx;b.y=my;b.open=o0;
 if(lit<1){c.globalCompositeOperation='source-atop';c.globalAlpha=1-lit*.9;bx(c,0,0,w+80,330,'#06030f');c.globalAlpha=1;c.globalCompositeOperation='source-over';if(n){disc(c,ox+KW/2,oy+40,5+n*2,K.c);disc(c,ox+KW/2,oy+40,2+n,COAL)}}
 const cx=w/2+(P(b.x)+KW/2-w/2)*q,y0=h*(.4-.13*rise),cy=y0*(1-q)+(P(b.y)+KH/2)*q+(t<ARR.out?Math.sin(time*1.6)*3:0);
 if(n&&!lit){g.globalAlpha=.35;for(const[a,d]of[[-2,0],[2,0],[0,2]]){g.drawImage(stage2,cx-(ox+KW/2)*z+a,cy-(oy+KH/2)*z+d,(w+80)*z,330*z)}g.globalAlpha=1}
 if(n)g.drawImage(stage2,cx-(ox+KW/2)*z,cy-(oy+KH/2)*z,(w+80)*z,330*z);
 if(lit&&t<ARR.roar+.9&&!calm){const u=(t-ARR.roar)/.9;for(let i=0;i<3;i++){const r=(u*1.3-i*.16)*w;if(r>0){g.globalAlpha=(1-u)*.9;ringPx(g,cx,cy,r,i%2?'#ffffff':K.c);ringPx(g,cx,cy,r+2,K.c)}}g.globalAlpha=1-u;for(let i=0;i<26;i++){const a=i/26*TAU+i;blade(g,cx+Math.cos(a)*w*.36,cy+Math.sin(a)*w*.36,cx+Math.cos(a)*w*(.6+u*.5),cy+Math.sin(a)*w*(.6+u*.5),2.4,i%3?K.c:'#ffffff')}g.globalAlpha=1}
 g.globalAlpha=1-q;hazard(g,0,8,w,9,time*30,0);hazard(g,0,h-12,w,9,-time*30,0);
 if(lit){
  const e=clamp((t-ARR.roar)/.16,0,1),by=h*.6;g.save();g.translate(w/2,by);g.rotate(-.07);pl(g,INK,-w,-25*e,w,-29*e,w,29*e,-w,25*e);burnLine(g,-w,-24*e,w,-28*e,0,-.8*e*(1-q),1);burnLine(g,w,27*e,-w,24*e,0,.5*e*(1-q),1);const S=kname(b.k,G.floor),T=word(S,46,1,1.5),f=Math.min(1,(w-20)/T.width);g.scale(f,f);slashWord(g,S,46,0,0,calm?9:t-ARR.roar-.08,1,1.5);g.restore();
  g.font='16px DotGothic16,sans-serif';g.textAlign='center';g.textBaseline='middle';let y=by+60,left=Math.max(0,(t-ARR.roar-.55)*46|0);for(const s of K.story){for(const l of wrap(g,s,w-30)){if(left<=0)break;const v=l.slice(0,left);left-=l.length;g.fillStyle='#04030a';for(const[a,d]of[[-1,0],[1,0],[0,-1],[0,1],[0,2]])g.fillText(v,w/2+a,y+d);g.fillStyle='#ffffff';g.fillText(v,w/2,y);y+=18}y+=5}}
 g.globalAlpha=1}
