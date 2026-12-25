// Two players on one screen, facing each other across the bricks.
// Every rule in the game is written for a player at the bottom. For the second player the whole table is turned
// half a circle, the same rules run, and it is turned back. flip() does that; as() runs something in one seat.
let duo=null;
const SEAT=[BLUE,LILA],HIT=.75;
const newSeat=(i,p)=>({i,pad:{x:W/2,v:0,w:112,hurt:0,bob:0},hp:100,lag:1,flash:0,wins:0,out:false,mods:p.m,cd:{},power:null,perk:{id:p.u,t:2,left:1e9,saves:+(p.u==='net'),re:0},
 charge:3,combo:0,whips:[],beam:null,sun:null,hole:null,wave:null,volley:[],pellets:[],arts:[],bots:[],nanoT:.5,mixed:false,lamp:{a:rgb(SEAT[i]),b:rgb(SEAT[i]),p:[255,255,255],f:0,on:1},view:{x:W/2,y:50,w:112,hp:100,flash:0,stun:0,safe:0,out:false}});
function turn(){
 duo.turned^=1;
 for(const b of bricks){b.x=W-b.x-b.w;b.y=H-b.y-b.h}
 for(const l of[balls,drops,rocks,parts,rings,booms,tags])for(const o of l){o.x=W-o.x;o.y=H-o.y;if(o.vx!==undefined)o.vx=-o.vx;if(o.vy!==undefined)o.vy=-o.vy}
 for(const b of balls){b.foe=!b.foe;for(let i=0;i<b.trail.length;i++)b.trail[i]=(i&1?H:W)-b.trail[i]}
 for(const t of tags)t.r=!t.r;
 for(const s of slashes){s.a=W-s.a;s.b=H-s.b;s.c=W-s.c;s.d=H-s.d;s.p=s.p?0:1}
 for(const c of cuts){c.x=W-c.x-BW;c.y=H-c.y-BH}}
function stow(){
 const S=duo.s[duo.turned],o=duo.s[1-duo.turned];Object.assign(S,{charge,combo,whips,beam,sun,hole,wave,volley,pellets,arts,bots,nanoT,lamp,power:G.power,mixed:G.mixed});
 if(foe.x!==foe.x0)o.pad.x=clamp(W-foe.x,WALL+o.pad.w/2,W-WALL-o.pad.w/2)}
function load(){
 const S=duo.s[duo.turned],o=duo.s[1-duo.turned];({pad,charge,combo,whips,beam,sun,hole,wave,volley,pellets,arts,bots,nanoT,lamp}=S);
 G.mods=S.mods;G.cd=S.cd;G.power=S.power;G.perk=S.perk;G.mixed=S.mixed;foe=S.view;foe.x=foe.x0=W-o.pad.x;foe.w=o.pad.w;foe.hp=o.hp;foe.out=o.out;foe.open=duo.open}
function flip(){stow();turn();load()}
function as(i,f){if(i===duo.turned)return f();flip();f();flip()}
const theirs=()=>duo.s[1-duo.turned],theirPower=()=>theirs().power||theirs().perk,theirPw=id=>{const u=theirPower();return u.id===id?POW[id].v[u.t-1]:0};

/* ---- A round ---- */
const newBall=s=>({x:W/2,y:s?60:H-60,vx:0,vy:0,stuck:true,foe:s===1,wait:1.1,rally:0,idle:0,trail:[]});
function duoRound(){
 G.floor=1+duo.tour++%5*4;G.kills=1;Object.assign(duo,{turned:0,open:false,due:[],out:-1,n:0,wait:1.3,sign:null});
 bricks=[];balls=[];drops=[];rocks=[];booms=[];rings=[];cuts=[];slashes=[];tags=[];doom=[];parts=[];roundT=clearT=heat=shake=0;fever=false;cutin=banner=null;
 // The wall reads the same from both ends: every brick has a twin on the other side.
 const rows=H<760?4:6,top=H/2-(rows*PY-4)/2,k=Math.random()*4|0,gap2=[()=>false,(x,y)=>y===rows/2-1&&x%3===1,(x,y)=>y===0&&(x===0||x===COLS-1),(x,y)=>y===1&&x>HALF-2&&x<HALF+1][k];
 for(let y=0;y<rows/2;y++)for(let x=0;x<COLS;x++){if(gap2(x,y))continue;
  const r=Math.random(),kind=r<.08?'tnt':r<.12?'iron':'brick',hp=kind==='brick'?1+Math.floor(Math.random()**1.5*4):1,s=Math.random();
  for(const[X,Y]of[[x,y],[COLS-1-x,rows-1-y]])bricks.push({x:X0+X*PX,y:top+Y*PY,w:BW,h:BH,hp,max:hp,kind,flash:0,cd:4,s,row:Math.min(Y,rows-1-Y),low:Y>=rows/2,col:X})}
 const l=bricks.length/2,free=Array.from({length:l},(_,i)=>i).filter(i=>bricks[i*2].kind==='brick'),take=()=>free.splice(Math.random()*free.length|0,1)[0]*2;
 for(let i=0;i<3&&free.length>1;i++){const j=take(),o={...makePower(Math.random),t:3};bricks[j].hide=o;bricks[j+1].hide=o}
 if(free.length){const j=take();for(const b of[bricks[j],bricks[j+1]]){b.kind='turret';b.hp=b.max=5}}
 layWall();total=bricks.reduce((a,b)=>a+(b.kind==='iron'?0:b.hp),0);
 for(const S of duo.s){Object.assign(S,{hp:100,lag:1,flash:0,out:false,power:null,charge:3,combo:0,whips:[],mixed:false,hack:0,ice:0});Object.assign(S.pad,{x:W/2,w:112,hurt:0,bob:0,kv:0});S.perk.saves=+(S.perk.id==='net');S.cd=Object.fromEntries(S.mods.map(m=>[m,POW[m].cd<900?6:0]))}
 load();for(const i of[0,1])as(i,arm);balls=[newBall(0),newBall(1)];
 const n='ROUND '+(duo.s[0].wins+duo.s[1].wins+1);versus={t:-.25,a:n,b:n};ppu.mos=12;wipe();M.want=caveOf(G.floor);theme();duoUi()}
function harm(i,d){const S=duo.s[i];if(clearT||S.out)return;S.hp-=d*HIT;if(d>=4)S.flash=.14;if(S.hp<=0&&duo.out<0)duo.out=i}
// A ball got past seat i.
function lost(b,i,d){
 const mine=i===duo.turned,y=mine?H-30:30;b.dead=true;duo.due.push(i);shove(1-i,.36);harm(i,d);buzz(60);stopT=.05;shake=Math.max(shake,.3);jolt(.62);sfx.score();
 for(let j=0;j<3;j++)slash(b.x-110,y-20+j*20,b.x+110,y+16-j*18,8,.28,j*.04,mine?1:0);burst(b.x,y,mine?SEAT[1-duo.turned]:SEAT[duo.turned],36,1.4);
 if(!mine)tags.push({s:b.crit?'CRITICAL':'HIT',x:b.x,y:110,t:0})}
function toss(b){const a=(Math.random()-.5)*.9;b.stuck=false;b.vx=Math.sin(a);b.vy=-Math.cos(a);sfx.launch()}
// Always runs in the seat of the ball's owner, so the owner is below and the other player above.
function duoBall(b,dt){
 const k=H/860,R=b.r=8+(pw('heavy')?3:0),me=duo.turned;
 if(b.stuck){b.x=pad.x;b.y=padY()-R;b.trail.length=0;if((b.wait-=dt)<=0)toss(b);return}
 b.idle+=dt;if(pw('seek')&&b.vy<0)bend(b,prey(),pw('seek')*dt);
 const m=Math.hypot(b.vx,b.vy)||1;b.vx/=m;b.vy/=m;
 const s=Math.min(480*k*(1+Math.min(.5,roundT/80))*(1+Math.min(.45,b.rally*.05)),980*k)*(1-(b.vy>0?pw('slow'):theirPw('slow'))/100),n=Math.ceil(s*dt/5),d=s*dt/n;
 for(let i=0;i<n;i++){
  b.x+=b.vx*d;b.y+=b.vy*d;let bump=false;
  if(b.x<WALL+R){b.x=WALL+R;b.vx=Math.abs(b.vx);bump=true}
  if(b.x>W-WALL-R){b.x=W-WALL-R;b.vx=-Math.abs(b.vx);bump=true}
  if(bump)sfx.wall();if(knock(b,R))bump=true;
  const py=padY(),q=(b.x-foe.x)/(foe.w/2);
  if(b.vy>0&&b.y+R>=py&&b.y<py+12&&Math.abs(b.x-pad.x)<pad.w/2+R*.7){
   const e=(b.x-pad.x)/(pad.w/2),a=clamp(e,-1,1)*1.08;b.vx=Math.sin(a);b.vy=-Math.cos(a);b.y=py-R;pad.bob=.15;combo=0;b.idle=0;sfx.plank();sparks(b.x,py,'#ffffff',3);if(Math.abs(e)<.24){b.crit=true;ring(b.x,py,60,'#ffffff');sfx.edge()}}
  // the other player's paddle: the ball is theirs from here on
  else if(b.vy<0&&b.y-R<=50&&b.y>38&&Math.abs(q)<1+R*1.4/foe.w){
   const a=clamp(q,-1,1)*1.08,o=theirs();b.vx=Math.sin(a);b.vy=Math.cos(a);b.y=50+R;b.foe=true;b.idle=0;b.rally++;b.crit=Math.abs(q)<.24;o.pad.bob=.15;o.combo=0;ring(b.x,50,80,SEAT[1-me]);if(b.crit)shove(1-me,.08);
   if(b.crit){sfx.smash();shake=Math.max(shake,.12);tags.push({s:'COUNTER',x:b.x,y:96,t:0,r:true})}else sfx.plank();break}
  if(b.vy>0&&b.y>H-12-R){const u=G.power||G.perk;if(u.id==='net'&&u.saves>0){b.vy=-Math.abs(b.vy);sfx.net();if(--u.saves<=0&&u===G.power)spent()}else if(b.y>H+14){lost(b,me,9);break}}
  if(b.vy<0&&b.y<12+R){const u=theirPower();if(u.id==='net'&&u.saves>0){b.vy=Math.abs(b.vy);b.foe=true;sfx.net();if(--u.saves<=0&&u===theirs().power)theirs().power=null;break}else if(b.y<-14){lost(b,1-me,b.crit?18:12);break}}
  if(bump){if(Math.abs(b.vy)<.24)b.vy=(b.vy<0?-1:1)*.24;if(b.idle>5){b.idle=2;const a=Math.atan2(b.vy,b.vx)+(Math.random()-.5)*.7;b.vx=Math.cos(a);b.vy=Math.sin(a)}}}
 if(!calm){b.trail.push(b.x,b.y);if(b.trail.length>20)b.trail.splice(0,2)}}
function steer(dt){
 const S=duo.s[duo.turned],k=(S.hack>0?-1:1)*(duo.turned?(keys.a?1:0)-(keys.d?1:0):(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)),ox=pad.x;S.hack=Math.max(0,(S.hack||0)-dt);S.ice=Math.max(0,(S.ice||0)-dt);pad.kv=k?clamp((pad.kv||0)+k*4200*dt,-820,820):0;if(pad.kv*k<0)pad.kv=0;pad.x+=pad.kv*dt*(S.ice>0?.3:1);
 pad.hurt=Math.max(0,pad.hurt-dt);pad.bob=Math.max(0,pad.bob-dt);pad.w+=(padW()-pad.w)*Math.min(1,dt*12);pad.x=clamp(pad.x,WALL+pad.w/2,W-WALL-pad.w/2);pad.v=pad.x-ox;
 for(const b of balls)if(b.stuck&&!b.foe){b.x=pad.x;b.y=padY()-8}}
function seatStep(dt){
 const me=duo.turned,S=duo.s[me],P0=G.perk;steer(dt);S.flash=Math.max(0,S.flash-dt);
 whipStep(dt);charge=Math.min(3,charge+dt*.16);
 for(const d of drops)if(d.s===me){d.vy=Math.min(230,d.vy+340*dt);d.y+=d.vy*dt;if(d.y>padY()-18&&d.y<padY()+34&&Math.abs(d.x-pad.x)<pad.w/2+22){d.dead=true;gain(d.o)}else if(d.y>H+30)d.dead=true}
 drops=drops.filter(d=>!d.dead);
 if(G.power&&(G.power.left-=dt)<=0)spent();
 if(P0.id==='net'&&!P0.saves&&(P0.re+=dt)>14){P0.re=0;P0.saves=1;sfx.ready()}
 weapons(dt,true);
 for(const b of balls)if(!b.foe&&!b.dead&&b.n!==duo.n){b.n=duo.n;duoBall(b,dt)}
 for(const o of rocks)if(o.s===me&&!o.dead){stopShot(o);if(o.dead)continue;o.x+=o.vx*dt;o.vy+=60*dt;o.y+=o.vy*dt;o.a+=dt*8;if(o.x<WALL+o.r||o.x>W-WALL-o.r)o.vx*=-1;
  if(o.y+o.r>padY()&&o.y<padY()+40&&Math.abs(o.x-pad.x)<pad.w/2+o.r){o.dead=true;pad.hurt=Math.max(pad.hurt,o.sol?1.3:2.5);harm(me,o.sol?2:5);chips(o.x,padY(),SEAT[1-me],9);buzz(50);shake=Math.max(shake,.2);sfx.crack()}else if(o.y>H+20)o.dead=true}
 rocks=rocks.filter(o=>!o.dead);blasts(dt);
 if(S.hp<30&&Math.random()<.1)sparks(pad.x+(Math.random()-.5)*pad.w,padY(),SEAT[me],1)}
// A blade thrown at the other paddle. A strike sends it back.
const hurl=(x,y,v)=>({vx:clamp((foe.x-x)/Math.max(.2,(y-50)/v),-420,420),vy:-v,r:11,a:0,big:true,s:1-duo.turned});
function duoStep(dt){
 fx(dt);
 if(clearT){blasts(dt);for(const b of balls)b.y+=(b.foe?620:-620)*dt;clearT-=dt;if(clearT>0)return;clearT=0;duo.sign=null;const w=duo.s.findIndex(S=>S.wins>1);w<0?duoRound():duoOver(w);return}
 if(duo.wait>0){duo.wait-=dt;for(const i of[0,1])as(i,()=>steer(dt));return}
 roundT+=dt;duo.n++;for(const i of[0,1])as(i,()=>seatStep(dt));
 balls=balls.filter(b=>!b.dead);for(const i of duo.due)balls.push(newBall(i));duo.due=[];
 wallStep(dt);
 for(const b of bricks)if(b.hp>0&&b.kind==='turret'&&(b.cd-=dt)<=0){if(b.side!==undefined){b.cd=2.6+Math.random()*1.6;shoot(b);continue}b.cd=3.5+Math.random()*4;const x=b.x+b.w/2,y=b.y+b.h/2;for(const s of[0,1]){const vx=(Math.random()-.5)*160;rocks.push({x,y:y+(s?-18:18),vx,vy:s?-190:190,r:10,a:0,big:false,s})}sfx.shot()}
 if(!duo.open&&!bricks.some(goal)){duo.open=foe.open=true;ppu.wave=8;for(const r of[false,true])tags.push({s:'SHOWDOWN',x:W/2,y:H*(r?.27:.73),t:-.2,big:1,r})}
 if(duo.out>=0)duoKo(duo.out)}
function duoKo(i){
 const w=1-i,S=duo.s[i];duo.s[w].wins++;S.hp=0;stopT=.24;shake=1;ease=0;sfx.ship();buzz([40,40,200]);ppu.wave=12;
 as(w,()=>{for(let j=0;j<6;j++)slash(foe.x-130,50+(Math.random()-.5)*70,foe.x+130,50+(Math.random()-.5)*70,9,.5,j*.05);for(let j=0;j<7;j++)boom(foe.x+(Math.random()-.5)*foe.w,44+Math.random()*20,50,0,j*.07);burst(foe.x,50,SEAT[i],140,2.4)});
 S.out=true;shatter();drops=[];rocks=[];for(const j of[0,1])as(j,()=>{calmDown();whips=[];bots=[]});clearT=2;versus=null;duo.sign={t:-.3,w}}

/* ---- Trays: one for each player, theirs turned to face them ---- */
function duoUi(){
 for(const S of duo.s)$('d'+S.i).innerHTML=`<button class="sq" data-p aria-label="Pause">${icon('M8 5V19M16 5V19','#ffffff')}</button>`+S.mods.map((k,j)=>`<button class="slot on ab" data-d="${S.i}${j}" tabindex="-1" style="--c:${POW[k].c}">${icon(POW[k].p)}<b>${POW[k].n}</b>${POW[k].cd?`<kbd>${['NM','QE'][S.i][j]}</kbd>`:''}<i></i></button>`).join('')+mixButton(S);
 shown=''}
function duoClock(){
 const used=S=>S.i===duo.turned?G.mixed:S.mixed,q=duo.s.map(S=>[S.mods.map(k=>Math.ceil((S.cd[k]||0)*10)),used(S)]).join();if(q===shown)return;shown=q;
 for(const S of duo.s){const b=document.querySelector(`[data-d="${S.i}2"]`);if(b){b.classList.toggle('cool',used(S));b.style.setProperty('--t',used(S)?0:1)}}
 for(const S of duo.s)S.mods.forEach((k,j)=>{const b=document.querySelector(`[data-d="${S.i}${j}"]`),c=S.cd[k]||0,n=POW[k].cd;if(!b)return;if(b.classList.contains('cool')&&c<=0){b.classList.remove('rdy');void b.offsetWidth;b.classList.add('rdy')}
  b.classList.toggle('cool',c>0);b.style.setProperty('--t',n?Math.max(0,1-c/n).toFixed(3):1);b.lastChild.textContent=c>0?n>900?'Used':Math.ceil(c):''})}

/* ---- Input: each half of the screen, and each tray, belongs to one player ---- */
const duoTap=i=>as(i,()=>strike());
function duoDown(e){
 const t=e.target.closest('[data-d]'),tray=e.target.closest('.dt'),r=cv.getBoundingClientRect(),mouse=e.pointerType==='mouse',s=tray?+tray.id[1]:mouse?0:+(e.clientY<r.top+r.height/2);
 e.preventDefault();const arm=t?+t.dataset.d[1]:-1;if(arm>=0&&(mouse||duo.lead[s]!==null)){as(s,()=>fire(arm));return}
 if(mouse){if($('stage').contains(e.target))duoTap(0);return}
 ptr.set(e.pointerId,{s,arm,x:e.clientX,x0:e.clientX,y0:e.clientY,at:performance.now()});try{$('app').setPointerCapture(e.pointerId)}catch{}
 if(duo.lead[s]===null)duo.lead[s]=e.pointerId}
function duoMove(e){
 if(e.pointerType==='mouse'){if(!e.target.closest||!e.target.closest('.dt'))slide(at(e));return}
 const p=ptr.get(e.pointerId);if(!p)return;if(Math.hypot(e.clientX-p.x0,e.clientY-p.y0)>12)p.moved=true;
 if(duo.lead[p.s]===e.pointerId){const S=duo.s[p.s],o=S.pad;o.x=clamp(o.x+(p.s?-1:1)*(S.hack>0?-1:1)*(S.ice>0?.3:1)*(e.clientX-p.x)/cv.clientWidth*W*1.3,WALL+o.w/2,W-WALL-o.w/2);p.x=e.clientX}}
function duoUp(e,ok){
 const p=ptr.get(e.pointerId);if(!p)return;const led=duo.lead[p.s]===e.pointerId;ptr.delete(e.pointerId);if(led)duo.lead[p.s]=null;if(!ok)return;
 if(p.arm>=0){if(!p.moved)as(p.s,()=>fire(p.arm));return}
 if(!p.moved&&performance.now()-p.at<260)duoTap(p.s)}
function duoKey(k,e){
 if(k===' ')e.preventDefault();if(e.repeat)return;
 if(k==='ArrowUp'||k===' ')duoTap(0);else if(k==='w')duoTap(1);else{const j={n:[0,0],m:[0,1],b:[0,2],q:[1,0],e:[1,1],r:[1,2]}[k];if(j)as(j[0],()=>fire(j[1]))}}

/* ---- Screens: two halves, each facing its player ---- */
let picks=null;
function halves(f){
 const ov=$('ov');ov.className='split'+(sideBySide()?' lr':'');ov.innerHTML=blazeCv+[1,0].map(i=>`<section class="half h${i}" data-h="${i}" aria-label="Player ${i+1}">${f(i)}</section>`).join('');ov.hidden=false;ignite()}
function duoPick(){
 wake();if(duo)duoEnd();mode='kit';const old=mem.get('duo'),ready=[false,false];
 picks=[{m:['beam','grape'],u:'wide'},{m:['sun','nano'],u:'seek'}].map((d,i)=>{const o=(Array.isArray(old)&&old[i])||d,m=mods(o.m).slice(0,2);return{m:m.length?m:d.m,u:UPS.includes(o.u)?o.u:d.u}});
 halves(i=>`<div class="top">${big('LOADOUT',i)}<button class="sq" data-x aria-label="Back">${icon('M5 5L19 19M19 5L5 19','#ffffff')}</button><button class="go" data-r aria-pressed="false">Ready</button></div><p class="mixn" data-m></p><div class="ups ten" data-k></div><div class="ups" data-u></div>${TOUCH?'':`<p class="keys">${(i?['A','D','W','Q','E','R']:['←','→','↑','N','M','B']).map(k=>`<kbd>${k}</kbd>`).join('')}</p>`}`);
 const draw2=i=>{const h=document.querySelector(`.h${i}`),p=picks[i],card=(k,on)=>`<button data-c="${k}" class="${on?'on':''}" aria-pressed="${on}" style="--c:${POW[k].c}">${icon(POW[k].p,on?INK:POW[k].c)}<b>${POW[k].n}</b></button>`;
  h.querySelector('[data-k]').innerHTML=MODS.map(k=>card(k,p.m.includes(k))).join('');h.querySelector('[data-u]').innerHTML=UPS.map(k=>card(k,p.u===k)).join('');
  {const m=mixOf(p.m),e=h.querySelector('[data-m]');e.textContent=m?'Combo: '+m.n:'Two weapons make a combo';e.className=m?'mixn set':'mixn';e.style.cssText=m?`--c:${POW[m.a].c};--c2:${POW[m.b].c}`:''}const r=h.querySelector('[data-r]');r.classList.toggle('set',ready[i]);r.setAttribute('aria-pressed',ready[i])};
 draw2(0);draw2(1);
 $('ov').onclick=e=>{const h=e.target.closest('.half');if(!h||mode!=='kit')return;const i=+h.dataset.h,p=picks[i],c=e.target.closest('[data-c]');
  if(e.target.closest('[data-x]')){$('ov').onclick=null;title();return}
  if(c){const k=c.dataset.c;ready[i]=false;if(!POW[k].mod)p.u=k;else if(p.m.includes(k)){if(p.m.length>1)p.m=p.m.filter(o=>o!==k)}else p.m=[...p.m,k].slice(-2);sfx.on()}
  else if(e.target.closest('[data-r]')){ready[i]=!ready[i];ready[i]?sfx.mod():sfx.toss()}else return;
  buzz(15);draw2(i);if(ready[0]&&ready[1]){$('ov').onclick=null;mem.set('duo',picks);duoStart()}}}
function duoStart(){
 G=fresh();duo={s:picks.map((p,i)=>newSeat(i,p)),turned:0,lead:[null,null],tour:duo?duo.tour:0};mode='play';hide();$('app').classList.add('duo');G.mods=duo.s[0].mods;size();duoRound()}
function duoEnd(){duo=null;foe=versus=null;$('app').classList.remove('duo');$('ov').onclick=null;size()}
function duoOver(w){
 mode='over';sfx.relic();const born=performance.now();
 halves(i=>`<div class="end">${big(i===w?'VICTORY':'DEFEAT',i)}<p class="big">${duo.s[i].wins} - ${duo.s[1-i].wins}</p><nav class="menu"><button class="go" data-g="again">Rematch</button><button class="go" data-g="kit">Loadout</button><button class="go" data-g="title">Title</button></nav></div>`);
 // Both are still hammering the screen when a match ends, so the buttons wait a moment.
 $('ov').onclick=e=>{const b=e.target.closest('[data-g]');if(!b||performance.now()-born<800)return;$('ov').onclick=null;({again:duoStart,kit:duoPick,title})[b.dataset.g]()}}

/* ---- Looks ---- */
// Health along each player's own edge, rounds won beside the paddle.
function bars(g,w,h,dt){
 bx(g,0,h-8,w,8,INK);const n=w-28;
 for(const S of duo.s){const q=Math.max(0,S.hp/100),y=S.i?1:h-7,X=v=>S.i?w-14-(n*v|0):14,c=SEAT[S.i],lo=q<.35&&Math.floor(time*10)&1;S.lag+=(q-S.lag)*Math.min(1,dt*(q>S.lag?20:3));
  bx(g,14,y,n,6,S.i?'#22114c':'#10205c');bx(g,X(S.lag),y,n*S.lag|0,6,'#ffffff');bx(g,X(q),y,n*q|0,6,lo?'#ffffff':c);bx(g,X(q),S.i?y+4:y,n*q|0,2,TONE[S.i].pale);for(let i=1;i<10;i++)bx(g,14+n*i/10|0,y,1,6,INK);
  for(let i=0;i<2;i++){const a=S.i?w-17-i*13:17+i*13,b=S.i?16:h-16,on=i<S.wins;pl(g,INK,a,b-6,a+6,b,a,b+6,a-6,b);pl(g,on?c:'#ffffff30',a,b-4,a+4,b,a,b+4,a-4,b);if(on)bx(g,a-1,b-1,2,2,TONE[S.i].core)}}}
// What each player reads after a KO, on their own side.
function signs(g,w,h,dt){
 const V=duo.sign;V.t+=dt;if(V.t<0)return;const a=Math.min(1,V.t/.12);
 for(const i of[0,1]){g.save();g.translate(w/2,h*(i?.25:.75));if(i&&TOUCH)g.rotate(Math.PI);g.rotate(-.09);const y=29*a;pl(g,INK,-w,-y-5,w,-y-9,w,y+9,-w,y+5);burnLine(g,-w,-y-3,w,-y-7,0,-.6*a,i);burnLine(g,w,y+7,-w,y+3,0,.4*a,i);pl(g,i?LILA:'#ffffff',-w,-y-4,w,-y-8,w,-y-6,-w,-y-2);pl(g,i?LILA:'#ffffff',-w,y+2,w,y+6,w,y+8,-w,y+4);
  slashWord(g,i===V.w?'WIN':'KO',42,0,i===V.w?-7:0,calm?9:V.t-.05,i);g.restore()}}
