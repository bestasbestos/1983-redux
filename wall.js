// The wall takes sides, and it moves.
// A brick that is hit but not broken belongs to whoever hit it. It shoots at the other side, stops their shots and adds
// its weight to the push: the whole wall slides away from the side that holds more of it, and crushes whoever it reaches.
// b.side is 0 for the player (blue), 1 for the rival, the kaiju or the second player (purple), or undefined for no one.
const seat=()=>duo?duo.turned:0,canHold=b=>b.hp>0&&(b.kind==='brick'||b.kind==='turret'),heldBy=(b,s)=>b.side===s&&b.hp>0,ours=b=>heldBy(b,seat());
// What there is to hit: everything the player does not hold yet, or all of it once they hold the lot.
const prey=()=>{const l=bricks.filter(b=>goal(b)&&!ours(b));return l.length?l:bricks.filter(goal)};
// The first hit on a brick takes it. Only the next one can break it.
const tame=(b,d)=>canHold(b)&&!ours(b)?Math.min(d,b.hp-1):d;
// A weapon breaks the weak bricks and wins over the strong ones: what has been its owner's for a moment is left alone.
const spared=b=>ours(b)&&time-(b.took||0)>.25;
let turf=null,bolts=[],tookAt=0;
const topLine=()=>{const s=shipOf();return duo?86:s?s.y+s.h+6:foe?foe.y+34:-1e9},lowLine=()=>padY()-36;
// Seconds from the middle to one end, with one side holding most of the wall. It comes down more slowly than it goes up, most of all for a kaiju.
const PUSH=up=>duo?3.2:shipOf()?up?5:30*grit(2,1):up?6:9*grit(2.6,1);

function layWall(){
 const l=bricks.filter(b=>b.kind!=='boss'),boss=!!shipOf(),r=rngOf((G.seed|0)+G.floor*271);bolts=[];
 if(!duo)for(const b of l)if(canHold(b)&&r()<(boss?grit(.35,.65):Math.min(.28,(G.floor-1)*.025)))b.side=1;
 if(!duo&&rel('home'))l.filter(b=>canHold(b)&&b.side!==1).map(b=>[b.y*10+r()*400,b]).sort((a,b)=>b[0]-a[0]).slice(0,rel('home')*3).forEach(([,b])=>b.side=0);
 const top=Math.min(...l.map(b=>b.y)),bot=Math.max(...l.map(b=>b.y+b.h));
 turf={y:0,v:0,kick:0,back:0,bal:0,near:0,far:0,q:0,g:3,n:Math.max(6,l.filter(canHold).length),up:Math.max(40,top-topLine()),dn:Math.max(80,lowLine()-bot),t:[2.2,2.8],crushed:[0,0]}}

/* ---- Taking bricks ---- */
function take(b,s){
 if(!canHold(b)||b.side===s)return false;
 b.side=s;b.took=time;b.aim=0;b.flash=Math.max(b.flash,.14);chips(b.x+b.w/2,b.y+b.h/2,TONE[s].pale,4,120);
 if(b.kind==='turret'){b.cd=Math.min(b.cd,1.2);ring(b.x+b.w/2,b.y+b.h/2,90,TONE[s].body)}
 if(Math.abs(time-tookAt)>.05){tookAt=time;sfx.take(s===seat())}
 return true}
// The rival's ball goes straight through the wall and takes what it touches, up to a point.
function paint(b,R){if((b.pn|0)>=Math.min(G.floor,G.floor<9?3:4))return;for(const o of bricks)if(canHold(o)&&o.side!==1&&gap(o,b.x,b.y)<R+4){take(o,1);b.pn=(b.pn|0)+1}}
function seize(){for(const b of bricks)take(b,1)}
// A shot stopped by a brick wears it down, and in the end turns it.
function wear(b,by){
 b.hp-=Math.max(1,Math.ceil(b.max*.34));b.flash=.1;chips(b.x+b.w/2,b.y+b.h/2,TONE[by].pale,3,110);sfx.block();
 if(b.hp<=0){b.hp=Math.max(1,b.max>>1);b.side=undefined;take(b,by)}}
// A shot on its way to the player whose turn it is: their own bricks stand in its path.
function stopShot(o){
 for(const b of bricks)if(ours(b)&&canHold(b)&&gap(b,o.x,o.y)<o.r*.8){
  if(o.moon||o.slab)gone(b);else wear(b,1-seat());if(!o.moon){o.dead=true;chips(o.x,o.y,SHOT,4)}return}}
// A brick lost to something other than a hit: nobody scores, but what it hid still falls.
function gone(b){const c=tint(b);b.hp=0;chips(b.x+b.w/2,b.y+b.h/2,c,8,200);if(cuts.length<40)cuts.push({x:b.x,y:b.y,col:c,kind:b.kind,k:Math.random()<.5?-1:1,t:0});if(b.hide)drops.push({x:b.x+b.w/2,y:b.y,o:b.hide,vy:-80,s:seat()})}

/* ---- The bricks open fire ---- */
function shoot(b){
 const s=b.side,x=b.x+b.w/2;sfx.pew(s===0);
 if(duo){const p=duo.s[1-s].pad.x,to=s?p:W-p;rocks.push({x,y:b.y+b.h/2+(s?18:-18),vx:clamp((to-x)*.3,-120,120),vy:s?200:-200,r:8,a:0,big:false,sol:1,s:1-s})}
 else if(s)rocks.push({x,y:b.y+b.h+4,vx:clamp((pad.x-x)*.3,-110,110),vy:150+G.floor*4,r:8,a:0,big:false,sol:1});
 else{const t=opponent();bolts.push({x,y:b.y-6,vx:t?clamp((t.x-x)/Math.max(.25,(b.y-t.y)/440)*.85,-300,300):0,vy:-440})}}
// A gun-brick shoots at both sides until someone takes it.
function gun(b){b.cd=b.side===undefined?4.5+Math.random()*5:(2.4+Math.random()*1.6)/(b.side?1:1+rel('guns')*.4);if(b.side===undefined)rockFrom(b,false);else shoot(b)}
function volleys(dt){
 for(const s of[0,1]){
  if((turf.t[s]-=dt)<=0){const l=bricks.filter(b=>heldBy(b,s)&&b.kind==='brick');turf.t[s]=((duo?3.6:2.9)+Math.random()*.8)*(s?grit(1.8,1):1/(1+rel('guns')*.4));
   for(let n=l.length?Math.min(s&&shipOf()?2:4,1+(l.length/5|0)):0;n>0&&l.length;n--)l.splice(Math.random()*l.length|0,1)[0].aim=.42+n*.07}}
 for(const b of bricks)if(b.aim>0&&(b.aim-=dt)<=0&&b.hp>0&&b.side!==undefined)shoot(b);
 for(const o of bolts){
  o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.x<WALL+6||o.x>W-WALL-6)o.vx*=-1;if(o.y<WALL){o.dead=true;continue}
  const b=bricks.find(b=>b.hp>0&&(b.side===1||b.kind==='boss')&&gap(b,o.x,o.y)<6);
  if(b){o.dead=true;if(b.kind==='boss'){hurt(b,Math.max(1,Math.round(dmg()*.7)),true);chips(o.x,o.y,SHOT2,2)}else wear(b,0)}
  else if(foe&&!foe.out&&Math.abs(o.y-foe.y)<12&&Math.abs(o.x-foe.x)<foe.w/2+6){o.dead=true;hitFoe(1.5);sparks(o.x,foe.y,SHOT2,3)}}
 bolts=bolts.filter(o=>!o.dead)}

/* ---- The push ---- */
// A won exchange shoves the wall at the loser. A shove alone never crushes anyone.
function shove(by,f){if(turf&&!(turf.back>0)&&!clearT)turf.kick+=by?f*turf.dn:-f*turf.up}
// Broken bricks grow back as steel while any of the wall is standing, so tearing it all down takes a real push.
function regrow(dt,l){
 const T=turf;if((T.g-=dt)>0)return;T.g=duo?1.1:shipOf()?3.4:1.7;if(l.filter(canHold).length>T.n*.62)return;
 const o=bricks.filter(b=>b.hp<=0&&(b.kind==='brick'||b.kind==='tnt')&&!balls.some(q=>gap(b,q.x,q.y)<30)),b=o[Math.random()*o.length|0];if(!b)return;
 b.kind='brick';b.hp=b.max=Math.max(1,Math.round(b.max*.7));b.side=undefined;b.hide=null;b.rot=0;b.aim=0;b.flash=.2;b.grow=.3;total+=b.hp}
function slide1(l,d){turf.y+=d;for(const b of l)b.y+=d}
// Always runs with the first player below.
function wallStep(dt){
 const T=turf;if(!T||clearT||arrive)return;
 const l=bricks.filter(b=>b.hp>0&&b.kind!=='boss'),s=shipOf(),still=s&&(s.sig||haz.length||s.away);
 if(!l.some(goal)){T.v=T.near=T.far=T.bal=0;bolts=bolts.filter(o=>o.y>0);volleys(dt);return}
 if(!still){volleys(dt);regrow(dt,l)}
 if(T.back>0){T.back-=dt;T.near=T.far=0;slide1(bricks.filter(b=>b.kind!=='boss'),-T.y*Math.min(1,dt*8));return}
 let a=0,z=0,top=1e9,bot=-1e9;for(const b of l){top=Math.min(top,b.y);bot=Math.max(bot,b.y+b.h);if(canHold(b)){const w=b.kind==='turret'?2:1;if(b.side===0)a+=w;else if(b.side===1)z+=w}}
 const hi=topLine(),lo=lowLine(),hot=1+Math.min(1.4,roundT/40);T.bal=clamp((a-z)/(T.n*.45),-1,1);
 const p=Math.sign(T.bal)*Math.pow(Math.abs(T.bal),.7);const q=PUSH(p>0);let v=p>0?-p*T.up/q:-p*T.dn/q;v*=hot;if(!duo&&!s)v+=T.dn/q*(.015+Math.min(20,G.floor)*.0015);if(v<0)v*=1+rel('push')*.3;else v*=1-rel('hold')*.25;if(still)v=0;
 T.v+=(v-T.v)*Math.min(1,dt*2.2);let k=still?0:T.kick*Math.min(1,dt*5);T.kick-=k;
 if(k<0&&top+k<hi+26||k>0&&bot+k>lo-40)k=T.kick=0;
 slide1(bricks.filter(b=>b.kind!=='boss'),T.v*dt+k);top+=T.v*dt+k;bot+=T.v*dt+k;
 T.near=clamp(1-(lo-bot)/150,0,1);T.far=clamp(1-(top-hi)/(duo?150:60),0,1);
 if(T.near>.25&&T.v>0||duo&&T.far>.25&&T.v<0){if((T.q-=dt)<=0){T.q=.62-.34*Math.max(T.near,duo?T.far:0);sfx.grind(Math.max(T.near,duo?T.far:0));shake=Math.max(shake,.05+.08*T.near)}}
 if(top<=hi)crush(0,l,top);else if(bot>=lo)crush(1,l,bot)}
// by: whose push it was. The bricks at the front shatter, the rest let go of their sides, and the wall springs back.
function crush(by,l,edge){
 const T=turf,m=Math.min(1,l.length/T.n),y=by?lowLine():topLine(),s=shipOf();T.back=.95;T.kick=T.v=0;T.crushed[by]++;
 for(const b of l){if(by?b.y+b.h>edge-20:b.y<edge+20){gone(b);continue}b.side=undefined;b.aim=0;b.flash=.2}
 bolts=[];stopT=.16;ppu.wave=12;sfx.crush();buzz([90,30,160]);shake=Math.max(shake,.7);
 for(let i=0;i<5;i++)slash(20,y+(Math.random()-.5)*50,W-20,y+(Math.random()-.5)*50,8,.4,i*.04,by);for(let i=0;i<6;i++)rings.push({x:W*(i+.5)/6,y,r:70,l:.36,m:.36});
 if(duo){const d=22+16*m;tags.push({s:'CRUSHED',x:W/2,y:by?H*.66:H*.34,t:0,big:1,r:!by});harm(1-by,d);jolt(.8);return}
 if(!by){const k=1+rel('ram')*.4;if(rel('thief')&&!stole&&G.lives<5){stole=true;G.lives++;sfx.relic();save();ui();say(`${G.lives} lives left`,{hearts:G.lives,c:'#9cc8ff'})}tags.push({s:s?'RAMMED':'CRUSH',x:W/2,y:H*.4,t:0,big:1});G.score+=400*tierOf(G.floor);if(s){hurt(s,Math.ceil(s.max*(.07+.07*m)*k),true);if(s.hp>0){s.hack=1.4;s.act=null;sfx.roar(s.k)}}else{foe.stun=1.3;foe.safe=1.3;hitFoe((20+18*m)*k)}return}
 if(G.demo)return;
 tags.push({s:'CRUSHED',x:W/2,y:H*.6,t:0,big:1,r:true,flat:1});pad.hurt=Math.max(pad.hurt,2.5);G.lives--;combo=0;muffle=.9;jolt(1);sfx.lose();save();ui();
 if(G.lives<=0)over();else say(`${G.lives} ${G.lives===1?'life':'lives'} left`,{hearts:G.lives,c:'#9cc8ff'})}

/* ---- Looks ---- */
// Steel until someone takes it, in each world's own shade.
const STEEL_=[['#4b5270','#565e80','#424862'],['#3f5a58','#4a6866','#364e4c'],['#4c566e','#58637e','#424b60'],['#5c5046','#6a5c50','#50453c'],['#40404e','#4c4c5c','#363642']];
const HUES=[['#2f7cff','#1a5ae8','#4490ff'],['#9a66ff','#b48cff','#7a46f0']];
const hueOf=b=>{const n=b.row||0;return b.side===undefined?STEEL_[caveOf(G.floor)][n%3]:HUES[b.side][n%3]};
// Small arrows show which way a held brick is fighting, and its edge lights up before it fires.
function badge(g,b,a,y){
 const s=b.side;if(s===undefined)return;const F=TONE[s],c=s?F.pale:'#ffffff';
 if(b.kind==='turret'){for(const[p,q,u,v]of[[0,0,31,1],[0,13,31,1],[0,0,1,14],[30,0,1,14]])bx(g,a+p,y+q,u,v,F.body)}
 for(const X of[a+2,a+24])for(let i=0;i<3;i++)bx(g,X+2-i,y+(s?8-i:5+i),1+i*2,1,c)
 if(b.aim>0){const n=Math.round((1-Math.min(1,b.aim/.42))*13);bx(g,a+15-n,s?y+14:y-2,n*2+1,2,SHOT2);bx(g,a+15-(n>>1),s?y+14:y-2,n+1,1,'#ffffff')}}
// The carriage the wall rides on, with arrows running the way it is being pushed, and a striped line where it crushes.
function wallDraw(g,w){
 const T=turf;if(!T||arrive)return;const l=bricks.filter(b=>b.hp>0&&b.kind!=='boss');if(!l.some(goal))return;
 const top=P(Math.min(...l.map(b=>b.y)))-3,bot=P(Math.max(...l.map(b=>b.y+b.h)))+3,v=T.back>0?0:T.v,c=v<-1?TONE[0]:v>1?TONE[1]:null,n=bot-top,sp=clamp(Math.abs(v)*.7,6,40);
 for(const X of[9,w-14]){bx(g,X,top,5,n,INK);bx(g,X+1,top+1,3,n-2,c?c.deep:'#30364c');
  if(c)for(let i=0;i<n;i+=8){const q=(i+(v<0?-1:1)*time*sp%8+80)%n;for(let j=0;j<2;j++){const Y=top+1+q+(v<0?j:-j)|0;if(Y>top&&Y<bot-1){bx(g,X+2-j,Y,1,1,'#ffffff');bx(g,X+2+j,Y,1,1,'#ffffff')}}}
  bx(g,X,top-1,5,2,c?c.pale:'#8890a8');bx(g,X,bot-1,5,2,c?c.pale:'#8890a8')}
 const line=(y,a,F,up)=>{if(a<=0)return;const z=Math.min(1,a*1.6),q=calm?.8:.72+.28*Math.sin(time*7);g.globalAlpha=.3*z*q;for(let i=0;i<10;i+=2)bx(g,8,up?y+5+i:y-2-i,w-16,2-(i>5),F.body);g.globalAlpha=z*q;bx(g,8,y-1,w-16,7,INK);for(let X=8;X<w-8;X++){const k=((X+(up?-1:1)*time*22)%14+14)%14;for(let j=0;j<5;j++)if((k+j)%14<7)bx(g,X,y+j,1,1,F.pale)}g.globalAlpha=1};
 line(P(lowLine())+2,T.near,TONE[1],false);if(duo||!shipOf())line(P(topLine())-6,T.far,TONE[0],true)}
function boltsDraw(g){for(const o of bolts)bullet(g,P(o.x),P(o.y),o.vx,o.vy,4)}
