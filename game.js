// Game rules, run state, menus and input. Sound is in audio.js, the picture in video.js.
const $=i=>document.getElementById(i),TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const TOUCH=matchMedia('(pointer:coarse)').matches,SMALL=Math.min(screen.width,screen.height)<600;
if(TOUCH)document.documentElement.classList.add('touch');
// Phones get 8 brick columns instead of 10, so bricks and text stay readable.
const HALF=SMALL?4:5,COLS=HALF*2,W=60+COLS*66,HMIN=SMALL?700:760,WALL=16,PX=66,PY=32,BW=62,BH=28,X0=31;
let H=860;
const ROM=['','I','II','III','IV','V'],LAST=16;

/* ---- Data ---- */
// A run is counted in floors. The player sees them as stages of four sections, the last one a kaiju's: each stage is a world
// of its own and ends with a ship; its number is also the tier of what you find there.
// The game's own colours: menus, lettering, blades and the frame. Worlds only colour their scenery and bricks.
// Two fires. Yours is blue with a white core, the rival's light purple with a black core. Blue goes with white and
// purple with black, everywhere: the three are never striped together.
const BLUE='#2a86ff',LILA='#b48cff',VIO='#6a3ae0',INK='#0d0728',COAL='#07030f';
const TONE=[{glow:BLUE,deep:'#1a3ac8',body:BLUE,pale:'#9cc8ff',core:'#ffffff'},{glow:'#8a56ff',deep:VIO,body:LILA,pale:'#dccbff',core:COAL}],own=()=>TONE[duo&&duo.turned?1:0];
const CAVES=[
 {name:'Neon district'},{name:'Bamboo grid'},{name:'Moon rooftops'},{name:'Night market'},{name:'Shadow core'}];
const stageOf=f=>Math.ceil(f/4),partOf=f=>(f-1)%4+1,spot=f=>`${stageOf(f)}-${partOf(f)}`;
const caveOf=f=>Math.min(4,Math.floor((f-1)/4)),tierOf=f=>caveOf(f)+1;
// v = strength at tier I..V, from = first tier it appears in.
// Names of weapons, power-ups, relics, combos and overdrives are always in capitals.
// mod: a loadout weapon. Rare, won from a ship, kept for good, worn for a whole run. cd: seconds to recharge.
// The others are power-ups: small, caught from bricks, one at a time, gone after HOLD seconds.
const HOLD=30,POW={
 beam:{n:'HYPER CANNON',from:1,c:'#28a8ff',cd:45,mod:1,s:'Every 45 s',p:'M9 20V2M15 20V2M4 21H20M12 2V17'},
 sun:{n:'SUN BOMB',from:1,c:'#ff9040',cd:999,mod:1,s:'Once a round',p:'M4 13a8 8 0 0 1 16 0M2 13H22M5 17H19M8 21H16'},
 grape:{n:'GRAPESHOT',from:1,c:'#ffe45c',cd:30,mod:1,s:'Every 30 s',p:'M12 15V3M9 15L3 6M15 15L21 6M8 21H16V18H8Z'},
 nano:{n:'NANOBOTS',from:1,c:'#5cf4c8',mod:1,s:'Always on',p:'M12 2L15.500 4V8L12 10L8.500 8V4ZM6 13L9.500 15V19L6 21L2.500 19V15ZM18 13L21.500 15V19L18 21L14.500 19V15Z'},
 hole:{n:'BLACK HOLE',from:2,c:'#b98cff',cd:40,mod:1,s:'Every 40 s',p:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 11V13'},
 wave:{n:'BLADE WAVE',from:2,c:'#7ca8ff',cd:35,mod:1,s:'Every 35 s',p:'M2 16C6 5 18 5 22 16C17 10 7 10 2 16Z'},
 volt:{n:'CHAIN LIGHTNING',from:1,c:'#d4ff3a',cd:35,mod:1,s:'Every 35 s',p:'M14 2L5 13H11L9 22L19 10H13Z'},
 saw:{n:'BUZZSAW',from:1,c:'#eef0f8',cd:40,mod:1,s:'Every 40 s',p:'M12 5.500a6.500 6.500 0 1 0 .01 0M12 1V5M12 19V23M1 12H5M19 12H23M4 4L7 7M17 17L20 20M20 4L17 7M7 17L4 20M12 11V13'},
 drake:{n:'NEON DRAGON',from:2,c:'#2ee87a',cd:55,mod:1,s:'Every 55 s',p:'M2 20C3 11 12 19 13 12M13 12C11 5 16 3 22 6L18 8L22 11C19 14 15 13 13 12M15 5L11 1M17 7V8'},
 twin:{n:'SHADOW CLONE',from:2,c:'#8e9cd0',cd:50,mod:1,s:'Every 50 s',p:'M2 18H16V21H2ZM8 8H22V11H8ZM5 14L8 12M16 16L19 14'},
 wide:{n:'LONG PADDLE',from:1,c:'#2bff4e',v:[30,50,70,95,120],p:'M3 12H21M7 8L3 12L7 16M17 8L21 12L17 16'},
 net:{n:'SAFETY NET',from:1,c:'#1fe9ff',v:[1,2,3,4,6],p:'M3 7C8 16 16 16 21 7M7 12L10 19M17 12L14 19M12 14V20'},
 slow:{n:'SLOW TIME',from:1,c:'#c4ff2e',v:[15,22,28,34,40],p:'M6 3H18M6 21H18M7 3C7 10 17 14 17 21M17 3C17 10 7 14 7 21'},
 heavy:{n:'HEAVY BALL',from:1,c:'#4d8bff',v:[1,2,4,6,9],p:'M9 8a3 3 0 1 1 6 0M7 8H17L20 20H4Z'},
 seek:{n:'MAGNET',from:2,c:'#ff5040',v:[.8,1.1,1.6,2.2,3],p:'M20 4H11a8 8 0 0 0 0 16H20V15H11a3 3 0 0 1 0-6H20ZM16 4V9M16 15V20'}};
const MODS=Object.keys(POW).filter(k=>POW[k].mod),UPS=Object.keys(POW).filter(k=>!POW[k].mod);
// Upgrades: one is picked after every section and lasts the whole run. f: the part of the fight it belongs to; no two cards
// on offer share one. big: the strong kind, which a kaiju leaves behind and which is rare anywhere else. need: when it is any use.
const REL={
 spark:{f:'fire',n:'DRY TINDER',d:'Fireballs light with a softer swing.',max:2,p:'M4 21L14 11M14 11C11 8 15 6 14 2C19 5 21 8 18 11C17 12 15 12 14 11Z'},
 spread:{f:'fire',n:'WILDFIRE',d:'Fireballs turn a 25% wider ring of bricks.',max:3,p:'M12 3C17 8 18 11 16 14A4.500 4.500 0 0 1 8 14C7 11 10 10 10 7C11 8 12 6 12 3ZM3 14C4 20 8 22 12 22S20 20 21 14'},
 white:{f:'fire',n:'WHITE HEAT',d:'Every step of a BLAZE hits 50% harder.',max:2,p:'M12 2C18 8 20 12 19 16A7 7 0 0 1 5 16C4 12 8 10 9 6C11 8 12 5 12 2ZM12 12C14 14 15 16 14 18A2.500 2.500 0 0 1 10 18C9 16 12 15 12 12Z'},
 slow:{f:'fire',n:'SLOW BURN',d:'Each BLAZE survives one soft touch.',max:1,p:'M8 21V12H16V21M12 12V9M12 9C8 7 12 5 12 2C16 5 16 7 12 9ZM4 21H20'},
 flash:{f:'fire',big:1,n:'FLASHPOINT',d:'Your first fireball already counts as two.',max:1,p:'M12 2L14 8L20 5L17 11L22 14L16 15L17 21L12 17L7 21L8 15L2 14L7 11L4 5L10 8Z'},
 ripo:{f:'blade',big:1,n:'FLAME COUNTER',d:'Every COUNTER sends the ball back on fire.',max:1,p:'M3 8H14A6 6 0 0 1 14 20H8M7 4L3 8L7 12'},
 crit:{f:'blade',n:'KILLER EDGE',d:'CRITICAL hits do 50% more damage.',max:2,p:'M3 21L17 3H21V7L7 21ZM12 10L15 13'},
 sweet:{f:'blade',n:'SWEET SPOT',d:'The CRITICAL spot on your paddle is 50% wider.',max:3,p:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 11V13'},
 blades:{f:'blade',n:'EXTRA BLADES',d:'Every strike throws 2 more shuriken.',max:2,p:'M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10Z'},
 push:{f:'wall',n:'WAR MACHINE',d:'Your bricks push the wall 30% harder.',max:3,p:'M3 14H21V20H3ZM9 14V20M15 14V20M12 11V2M8 6L12 2L16 6'},
 hold:{f:'wall',n:'ANCHOR',d:'The wall comes down on you 25% slower.',max:2,p:'M12 8V21M9 5a3 3 0 1 0 6 0a3 3 0 1 0-6 0M7 12H17M4 14C4 19 8 21 12 21S20 19 20 14'},
 guns:{f:'wall',n:'FIRING LINE',d:'Your bricks shoot 40% more often.',max:3,p:'M2 15H10V21H2ZM14 15H22V21H14ZM6 12V4M3 7L6 4L9 7M18 12V4M15 7L18 4L21 7'},
 home:{f:'wall',n:'HOME TURF',d:'Start every section holding 3 more bricks.',max:3,p:'M3 16H21V21H3ZM9 16V21M15 16V21M12 16V3L20 6L12 9'},
 ram:{f:'wall',n:'WRECKING BALL',d:'Every CRUSH does 40% more damage.',max:2,p:'M21 2L15 9M5 15a6 6 0 1 0 12 0a6 6 0 1 0-12 0M9 13C9 12 10 11 11 11'},
 domino:{f:'wall',big:1,n:'DOMINO',d:'Every brick you break turns the ones beside it.',max:1,p:'M2 7H8V20H2ZM11 8L17 6L21 18L15 20ZM5 11V12'},
 clock:{f:'arms',n:'OVERCLOCK',d:'Your weapons recharge 15% faster.',max:3,need:()=>G.mods.some(timed),p:'M4 13a8 8 0 1 0 16 0a8 8 0 1 0-16 0M12 8V13L16 15M9 2H15'},
 scrap:{f:'arms',n:'SCAVENGER',d:'Each brick you break takes half a second off your recharge.',max:2,need:()=>G.mods.some(timed),p:'M13 2L6 13H11L10 22L18 10H13ZM2 6H5M2 18H5M19 5H22M19 18H22'},
 might:{f:'arms',n:'WARHEADS',d:'Your weapons hit 25% harder.',max:3,need:()=>G.mods.length,p:'M12 2C16 6 16 10 16 15H8C8 10 8 6 12 2ZM8 13L4 19H8M16 13L20 19H16M10 18V22M14 18V22'},
 encore:{f:'arms',big:1,n:'ENCORE',d:()=>`Use ${mixOf(G.mods).n} twice every stage.`,max:1,need:()=>G.mods.length,p:'M4 9A8 8 0 0 1 19 7M19 2V7H14M20 15A8 8 0 0 1 5 17M5 22V17H10'},
 hunt:{f:'kaiju',n:'KAIJU HUNTER',d:'You do 20% more damage to kaiju.',max:3,p:'M5 3C6 10 5 15 2 21M12 2C13 10 12 16 9 22M19 3C20 10 19 15 16 21'},
 brace:{f:'kaiju',big:1,n:'UNSHAKEN',d:'The first special attack a kaiju lands costs no heart.',max:1,p:'M12 2L20 5V12C20 17 16 20 12 22C8 20 4 17 4 12V5ZM8 12L11 15L16 9'},
 rush:{f:'over',n:'ADRENALINE',d:'OVERDRIVE charges 30% faster.',max:3,p:'M2 13H7L10 5L14 20L17 13H22'},
 red:{f:'over',n:'REDLINE',d:'OVERDRIVE lasts 35% longer.',max:2,p:'M3 18A9 9 0 1 1 21 18M12 18L17 9M6 13L8 14M12 8V10'},
 first:{f:'rival',n:'FIRST BLOOD',d:'Rivals start every section with 12% less health.',max:3,p:'M3 5H21V10H3ZM14 5V10M12 13V22M8 18L12 22L16 18'},
 stun:{f:'rival',n:'CONCUSSION',d:'Rivals stay stunned longer when you score on them.',max:2,p:'M12 2L14 7H19L15 10L17 15L12 12L7 15L9 10L5 7H10ZM3 17C8 22 16 22 21 17'},
 core:{f:'ball',n:'STEEL CORE',d:'Your balls hit for 1 extra damage.',max:4,p:POW.heavy.p},
 pair:{f:'ball',big:1,n:'DOUBLE SERVE',d:'Start every section with two balls.',max:1,p:'M2 9a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0-9 0M13 9a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0-9 0M4 20H20'},
 heart:{f:'life',n:'SPARE HEART',d:'Gain one heart now.',max:9,p:'M12 20C4 14 3 10 4 7C6 3 10 4 12 7C14 4 18 3 20 7C21 10 20 14 12 20Z'},
 wind:{f:'life',n:'SECOND WIND',d:'The first ball you drop in each section bounces back.',max:1,p:'M3 9H14a3 3 0 1 0-3-3M3 14H18a3 3 0 1 1-3 3M3 19H9'},
 thief:{f:'life',big:1,n:'HEART THIEF',d:'The first CRUSH of each section wins back a lost heart.',max:1,p:'M12 22C5 17 4 14 5 11C7 8 10 9 12 11C14 9 17 8 19 11C20 14 19 17 12 22ZM12 7V2M9 4L12 1L15 4'},
 last:{f:'life',big:1,n:'LAST STAND',d:'On your last heart, your balls hit twice as hard.',max:1,p:'M12 20C4 14 3 10 4 7C6 3 10 4 12 7C14 4 18 3 20 7C21 10 20 14 12 20ZM12 7L9 11L14 13L12 17'},
 oak:{f:'pad',n:'LONG REACH',d:'Your paddle is 12% longer.',max:4,p:POW.wide.p},
 hat:{f:'pad',n:'SHADOW CLOAK',d:'Enemy shots no longer damage your paddle.',max:1,p:'M12 3L6 9L3 21H21L18 9ZM12 11V21'},
 kit:{f:'tool',n:'NINJA TOOLS',d:'Start every section with a power-up.',max:1,p:'M3 9H21V20H3ZM8 9V5H16V9M3 14H21'},
 extra:{f:'tool',n:'OVERTIME',d:'Power-ups last 10 seconds longer.',max:2,p:'M5 14a7 7 0 1 0 14 0a7 7 0 1 0-14 0M10 2H14M12 2V7M9 14H15M12 11V17'},
 vein:{f:'tool',n:'BLACK MARKET',d:'One more hidden power-up in sections without a kaiju.',max:2,p:'M12 3L20 9L12 21L4 9ZM4 9H20M9 9L12 21L15 9'}};
// Upgrades that are gone turn into the ones that took their place, in runs saved before.
const WAS={nose:'spark',luck:'extra',fuse:'domino'},timed=k=>POW[k].cd>0&&POW[k].cd<900;
const relsOf=l=>{const o={};for(const[k,n]of Object.entries(l||{})){const q=REL[k]?k:WAS[k];if(q&&n>0)o[q]=Math.min(REL[q].max,(o[q]||0)+(n|0))}return o};
const relName=(k,n)=>REL[k].n+(n<2?'':k==='heart'?' ×'+n:' '+ROM[n]);

/* ---- Saves and sound ---- */
// Storage keys keep the game's first name so existing runs and best scores still load.
const mem={get(k){try{return JSON.parse(localStorage.getItem('brickdelve.'+k))}catch{return null}},set(k,v){try{v===null?localStorage.removeItem('brickdelve.'+k):localStorage.setItem('brickdelve.'+k,JSON.stringify(v))}catch{}}};
let best=mem.get('best')||{floor:0,score:0},saved=mem.get('opt')||{};if(typeof saved.calm==='boolean')calm=saved.calm;
const buzz=n=>{if(opt.sfx&&!G.demo)try{navigator.vibrate&&navigator.vibrate(n)}catch{}};

/* ---- Loadout modules, kept between runs ---- */
// Modules secured in earlier versions turn into the weapon that took their place.
const OLD={split:'grape',gun:'grape',bomb:'sun',chain:'nano',drill:'beam',meteor:'hole'};
const mods=l=>[...new Set((Array.isArray(l)?l:[]).map(k=>OLD[k]||k))].filter(k=>POW[k]&&POW[k].mod);
let locker=mods(mem.get('locker')),worn=mods(mem.get('worn')).slice(0,2),cloud=null;
function secure(k){if(!locker.includes(k)){locker.push(k);mem.set('locker',locker)}G.found=G.found.filter(o=>o!==k);keep(k)}
// Also stored with the player's account, one document per module, so other devices have them too.
function keep(k,again=true){if(cloud)cloud.doc(k).set({secured:true}).catch(()=>{if(again)setTimeout(()=>keep(k,false),1500+Math.random()*1500)})}
async function sync(){
 try{const c=window.claude;if(!c||!c.use)return;const[db,user]=await Promise.all([c.use('db'),c.use('user')]),id=db&&user&&await user.id();if(!id)return;
  cloud=db.collection('data/users/'+id+'/lists/modules');let sent=false;
  cloud.onSnapshot(s=>{const have=mods(s.docs.map(d=>d.id)),add=have.filter(k=>!locker.includes(k));
   if(add.length){locker.push(...add);mem.set('locker',locker);if(mode==='kit')kitDraw()}
   if(!s.metadata.fromCache&&!sent){sent=true;locker.filter(k=>!have.includes(k)).forEach(k=>keep(k))}},()=>{cloud=null})}catch{cloud=null}}

/* ---- State ---- */
const rngOf=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let cuts=[],slashes=[],whips=[],tags=[],doom=[],charge=3,stopT=0,cutin=null,autoT=0;
let G,mode='title',bricks=[],balls=[],drops=[],rocks=[],parts=[],rings=[],booms=[],pad,time=0,shake=0,clearT=0,combo=0,windUsed=false,stole=false,roundT=0,keys={},ease=1,heat=0,fever=false,muffle=0,total=1;
const fresh=()=>({floor:1,lives:5,score:0,rel:{},mods:[],found:[],got:-1,power:null,cd:{},kills:0,mixed:false,enc:false,seed:Math.random()*2**31|0,demo:false});
const rel=k=>G.rel[k]||0,cave=()=>CAVES[caveOf(G.floor)];
// The power-up in effect. In a two-player match G.perk is the one picked at the start, back whenever a caught one ends.
const pw=id=>{const u=G.power||G.perk;return u&&u.id===id?POW[id].v[u.t-1]:0};
const block=()=>G.floor-1>>2,padY=()=>H-50;
const dmg=()=>1+G.kills+rel('core')+pw('heavy'),punch=()=>rel('last')&&G.lives===1?2:1;
const padW=()=>112*grit(1.45,1)*(1+rel('oak')*.12)*(1+pw('wide')/100)*(pad.hurt>0?grit(.8,.6):1);
// Runs lost in a row without getting far: each one makes the next a little easier, and every floor cleared takes one off.
let mercy=clamp(+mem.get('mercy')||0,0,5);const forgive=d=>{if(G.demo||duo)return;mercy=clamp(mercy+d,0,5);mem.set('mercy',mercy)};
// How hard each floor plays, 0 to 1, up to the last kaiju; all of it after that. A kaiju is hard enough by itself, so its floor is
// eased. grit(a,b) goes from a to b with it.
const TOUGH=[0,.2,.38,.2,.46,.55,.62,.3,.66,.72,.76,.4,.8,.84,.88,.5,.92,.95,.98,.65],tough=()=>duo?1:Math.max(-.4,(TOUGH[G.floor-1]??1)-mercy*.12),grit=(a,b)=>a+(b-a)*tough();
const speed=()=>Math.min(800,530+G.floor*15)*grit(.62,1)*(H/860)*(1+Math.min(.3,roundT/110))*(1-pw('slow')/100);

function makePower(r){
 const t=tierOf(G.floor),ids=UPS.filter(k=>POW[k].from<=t);
 return{id:ids[r()*ids.length|0],t:Math.min(5,t+(r()<.1?1:0))}}
// next: a floor the player has just moved on to, not one reloaded from a save.
function build(next){
 const f=G.floor,r=rngOf(G.seed+f*7919),c=caveOf(f),boss=f%4===0;
 bricks=[];drops=[];rocks=[];booms=[];rings=[];waves=[];roundT=0;clearT=0;combo=0;windUsed=stole=braced=false;rally=0;versus=null;lag=1;foe=boss?null:newFoe();clearKaiju();
 const rows=boss?3:Math.min(7,4+Math.floor(f/4)),top=boss?300:Math.round(H*.2),k=r()*7|0,ph=r()*6;
 const noise=Array.from({length:rows*5},()=>r()<.68);
 const mask=[(x,y)=>true,(x,y)=>(x+y)%2===0||y%3===0,(x,y)=>x>=y/rows*(HALF-.5)-.3,(x,y)=>x!==2||y%3===0,(x,y)=>noise[y*5+x],
  (x,y)=>Math.abs(HALF-1-x)+Math.abs(rows/2-y)<rows*.72||y===0,(x,y)=>Math.sin(x*1.3+y*.9+ph)>-.45][k];
 const maxHp=[2,7,15,25,36+(f-16)*2][c];
 for(let y=0;y<rows;y++)for(let x=0;x<HALF;x++){
  const roll=r(),h=r();if(!mask(x,y))continue;
  let hp=1+Math.floor(Math.pow(h,1.7)*maxHp),kind='brick';
  if(f===1)hp=y===0?2:1;
  if(roll<.03+c*.004)kind='tnt',hp=1;
  else if(c>0&&roll<.09&&y%2&&x%2)kind='iron',hp=1;
  else if(f>1&&roll>.955-c*.012)kind='turret';
  for(const X of[x,COLS-1-x])bricks.push({x:X0+X*PX,y:top+y*PY,w:BW,h:BH,hp,max:hp,kind,flash:0,cd:3+r()*6,s:r(),row:y,low:y>=rows/2,col:X})}
 // The first kaiju's wall hides one power-up, the second's two, and so on.
 const plain=bricks.filter(b=>b.kind==='brick'||b.kind==='turret'),n=boss?f/4:2+(f>8)+rel('vein'),used=new Set;
 for(let i=0;i<n&&plain.length;i++){const b=plain.splice(r()*plain.length|0,1)[0];let o;for(let j=0;j<8;j++){o=makePower(r);if(!used.has(o.id))break}used.add(o.id);b.hide=o}
 // Modules are special: nothing but a kaiju's wall ever holds one, and only four times in ten.
 const open=MODS.filter(k=>!locker.includes(k)&&!G.found.includes(k)),near=open.filter(k=>POW[k].from<=tierOf(f)),pool=near.length?near:open;
 if(boss&&!G.demo&&pool.length&&plain.length&&G.got!==block()&&rngOf(G.seed+f*31337)()<.4)plain[r()*plain.length|0].hide={id:pool[r()*pool.length|0],mod:1};
 if(boss)bricks.push(newKaiju(f));
 layWall();total=bricks.reduce((a,b)=>a+(b.kind==='iron'?0:b.hp),0);heat=0;fever=false;cuts=[];slashes=[];whips=[];tags=[];doom=[];cutin=null;charge=3;ppu.mos=12;if(!G.demo)wipe();if(mode!=='prize')M.want=G.demo?TITLE:songOf(f);
 pad={x:pad?pad.x:W/2,v:0,w:112,hurt:0,bob:0};pad.w=padW();
 if(rel('kit')&&(next||!G.power)&&!G.demo){const had=G.power&&G.power.id;let o;do o=makePower(Math.random);while(o.id===had);G.power=lit(o)}
 const cold=arm();serve();if(rel('pair')&&!G.demo)balls.push({...balls[0],trail:[]});save();theme();ui();if(cold)for(const b of $('mods').querySelectorAll('.ab'))b.classList.add('rdy')}
// There are only two things to do: move the paddle, and tap. So the ball launches by itself.
function serve(){balls=[{x:pad.x,y:0,vx:0,vy:-1,stuck:true,wait:G.floor%4===0?.9:G.floor===1?2.2:1.6,idle:0,trail:[]}]}
function save(){if(!G.demo&&!duo)mem.set('run',{floor:G.floor,lives:G.lives,score:G.score,rel:G.rel,mods:G.mods,found:G.found,got:G.got,power:G.power,cd:G.cd,kills:G.kills,mixed:G.mixed,enc:G.enc,seed:G.seed})}
function record(){if(G.demo||duo)return;best={floor:Math.max(best.floor,G.floor),score:Math.max(best.score,G.score)};mem.set('best',best)}

/* ---- Power-ups ---- */
const lit=o=>({...o,left:HOLD+rel('extra')*10,of:HOLD+rel('extra')*10,saves:o.id==='net'?POW.net.v[o.t-1]:0});
function gain(o){
 if(G.demo)return;const p=POW[o.id];
 if(o.mod){G.found.push(o.id);G.got=block();stopT=.12;shout(p.n,.6);sfx.mod();say(`${p.n} module caught`,{h:p.n,s:'Module caught',c:p.c,p:p.p});buzz([30,30,60])}
 else{G.power=lit(o);sfx.on();say(`${p.n} ${ROM[o.t]}`,{h:p.n,tier:o.t,c:p.c,p:p.p});buzz(15);if(duo)tags.push({s:p.n,x:pad.x,y:padY()-70,t:0})}
 ring(pad.x,padY(),110,p.c);burst(pad.x,padY(),p.c,40);save();ui()}
function spent(){G.power=null;sfx.toss();ui()}

/* ---- Damage ---- */
function ring(x,y,r,c){if(rings.length<40)rings.push({x,y,r,c,k:1,l:.4,m:.4})}
function sparks(x,y,c,n){for(let i=0;i<n&&parts.length<260;i++){const a=Math.random()*TAU,v=60+Math.random()*160;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,l:.3+Math.random()*.5,c,star:1})}}
function chips(x,y,c,n,s=160){if(calm)n=n>>1;for(let i=0;i<n&&parts.length<260;i++){const a=Math.random()*TAU,v=s*(.3+Math.random());parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,l:.4+Math.random()*.4,c,r:2+Math.random()*4})}}
// s: in a two-player match, whose blast it is.
function boom(x,y,r,d,delay=0){booms.push({x,y,r,d,t:delay,s:duo?duo.turned:0})}
const live=b=>b.hp>0,goal=b=>b.hp>0&&b.kind!=='iron';
// soft: steady damage from a weapon, without a knock for every tick.
function hurt(b,d,soft){
 if(b.hp<=0)return;if(b.kind==='boss'&&rel('hunt'))d=Math.floor(d*(1+rel('hunt')*.2)+Math.random());b.flash=soft?.05:.12;const cx=b.x+b.w/2,cy=b.y+b.h/2;
 if(b.kind==='iron'){sfx.iron();return}
 const col=tint(b);b.hp-=d;
 if(b.hp>0){if(!soft){chips(cx,cy,col,3,90);sfx.hit(b)}take(b,seat());return}
 b.hp=0;combo++;G.score+=(b.kind==='boss'?2000*tierOf(G.floor):10*b.max)*Math.min(5,1+(combo/8|0))*(fever?2:1);
 chips(cx,cy,col,b.kind==='boss'?90:5);sparks(cx,cy,'#ffffff',3);charge=Math.min(3,charge+.1);if(b.kind!=='boss'&&cuts.length<40)cuts.push({x:b.x,y:b.y,col,kind:b.kind,k:Math.random()<.5?-1:1,t:0});burst(cx,cy,col,fever?22:11);ppu.wave=Math.min(3,ppu.wave+.5);
 if(!fever&&!G.demo&&!duo&&b.kind!=='boss'&&(heat+=.036*(1+rel('rush')*.3))>=1)overdrive();
 const w={8:'SWIFT',16:'SILENT',28:'LETHAL',45:'PHANTOM'}[combo];if(w&&!G.demo){tags=tags.filter(t=>!t.w);tags.push({s:w,x:W/2,y:H*(duo?.74:.56),t:0,big:1,w:1})}
 if(b.kind!=='boss'){sfx.brk(b);hitFoe(38*b.max/total)}
 if(b.kind==='tnt')boom(cx,cy,84,dmg()+1,.06);
 if(b.kind!=='boss')spoil(b);
 if(b.hide){drops.push({x:cx,y:cy,o:b.hide,vy:-80,s:duo?duo.turned:0});if(b.hide.mod&&!G.demo){tags.push({s:'MODULE',x:cx,y:cy,t:0});sfx.relic()}}
 if(b.kind==='boss'){shake=1;stopT=.22;ease=0;G.kills++;G.mixed=G.enc=false;fell(b);for(let i=0;i<7;i++)slash(b.x-60,b.y+Math.random()*b.h,b.x+b.w+60,b.y+Math.random()*b.h,9,.5,i*.05);sfx.ship();for(let i=0;i<12;i++)boom(b.x+Math.random()*b.w,b.y+Math.random()*b.h,60,0,i*.09);burst(cx,cy,LILA,140,2.4);ppu.wave=12;bricks.forEach(o=>{if(o.hp>0){o.hp=0;chips(o.x+31,o.y+14,tint(o),4);if(o.hide)drops.push({x:o.x+31,y:o.y,o:o.hide,vy:-60})}})}
 $('score').textContent=G.score.toLocaleString()}
// What breaking a brick is worth besides: its neighbours turn, and the weapons recharge a little.
function spoil(b){
 if(rel('domino'))for(const o of bricks)if(o!==b&&Math.abs(o.y-b.y)<2&&Math.abs(Math.abs(o.x-b.x)-PX)<4)take(o,seat());
 if(rel('scrap'))for(const k of G.mods)if(timed(k)&&G.cd[k]>0)G.cd[k]=Math.max(.01,G.cd[k]-rel('scrap')*.5)}
function gap(b,x,y){return Math.hypot(x-clamp(x,b.x,b.x+b.w),y-clamp(y,b.y,b.y+b.h))}
function ballHit(b,br){
 const crit=b.crit&&br.kind!=='iron',d=Math.ceil(dmg()*punch()*(1+(crit?2+rel('crit')*1.5:0)+(b.hot?1+more(b)*(1+rel('white')*.5):0))),x=b.x,y=b.y;b.idle=0;if(b.hot)singe(b);if(br.kind==='boss'){if(time-(b.bt||-9)<.12)return;b.bt=time}if(crit){b.crit=false;const a=Math.random()*3;slash(x-Math.cos(a)*80,y-Math.sin(a)*80,x+Math.cos(a)*80,y+Math.sin(a)*80,8,.26);tags.push({s:'CRITICAL',x,y:y+34,t:0});stopT=.05;shake=Math.max(shake,.16);sfx.crit()}hurt(br,armour(br,crit||b.hot?d:tame(br,d)))}

/* ---- Step ---- */
// Turn a ball towards the nearest of a list of bricks, by at most `most` radians.
function bend(b,list,most){
 if(!list.length)return;let t=list[0],m=1e9;for(const o of list){const g=gap(o,b.x,b.y);if(g<m)m=g,t=o}
 const want=Math.atan2(t.y+t.h/2-b.y,t.x+t.w/2-b.x),now=Math.atan2(b.vy,b.vx),df=Math.atan2(Math.sin(want-now),Math.cos(want-now)),a=now+clamp(df,-most,most);b.vx=Math.cos(a);b.vy=Math.sin(a)}
// Bounce off the brick the ball overlaps most, if any.
function knock(b,R){
 let hit=null,area=0;for(const o of bricks){if(o.hp<=0||gap(o,b.x,b.y)>=R)continue;
  const a=(Math.min(b.x+R,o.x+o.w)-Math.max(b.x-R,o.x))*(Math.min(b.y+R,o.y+o.h)-Math.max(b.y-R,o.y));if(a>area)area=a,hit=o}
 if(!hit)return false;
 const ox=Math.min(b.x+R-hit.x,hit.x+hit.w-b.x+R),oy=Math.min(b.y+R-hit.y,hit.y+hit.h-b.y+R);
 if(ox<oy){const g=b.x<hit.x+hit.w/2?-1:1;b.vx=g*Math.abs(b.vx);b.x+=g*ox}else{const g=b.y<hit.y+hit.h/2?-1:1;b.vy=g*Math.abs(b.vy);b.y+=g*oy}
 ballHit(b,hit);return true}
function moveBall(b,dt){
 burnOn(b,dt);const s=Math.min(speed()*pace(b),(b.hot?1260+more(b)*70:1120)*(H/860)*(1-pw('slow')/100))*(1-hush*.45),R=b.r=8+(pw('heavy')?3:0)+Math.max(0,Math.round(grit(3,0)));
 if(b.hold>0){b.hold-=dt;b.x=foe?foe.x:W/2;b.y=58;b.trail.length=0;if(b.hold<=0)smash(b);return}
 if(b.stuck){b.x=pad.x;b.y=padY()-R;if((b.wait-=dt)<=0)launch();return}
 b.idle+=dt;
 const left=b.foe?[]:prey(),pull=Math.max(pw('seek'),left.length<=3?1.2:0);
 if(pull&&(b.vy<0||b.y<H*.6))bend(b,left,pull*dt);
 let m=Math.hypot(b.vx,b.vy)||1;b.vx/=m;b.vy/=m;
 const n=Math.ceil(s*dt/5),d=s*dt/n;
 for(let i=0;i<n;i++){
  b.x+=b.vx*d;b.y+=b.vy*d;let bump=false;
  if(b.x<WALL+R){b.x=WALL+R;b.vx=Math.abs(b.vx);bump=true}
  if(b.x>W-WALL-R){b.x=W-WALL-R;b.vx=-Math.abs(b.vx);bump=true}
  if(foe&&!foe.out&&foe.stun<=0&&!b.foe&&b.vy<0&&b.y-R<foe.y+8&&b.y>foe.y-8&&Math.abs(b.x-foe.x)<foe.w/2+R*.6)smash(b);
  if(b.y<WALL+R){b.y=WALL+R;b.vy=Math.abs(b.vy);bump=true;if(foe&&!foe.out&&!b.foe&&foe.safe<=0)score(b)}
  if(bump)sfx.wall();
  if(b.foe)paint(b,R);else if(knock(b,R))bump=true;
  const py=padY();
  if(b.vy>0&&b.y+R>=py&&b.y<py+12&&Math.abs(b.x-pad.x)<pad.w/2+R*.7){
   const a=clamp((b.x-pad.x)/(pad.w/2),-1,1)*1.08;b.vx=Math.sin(a);b.vy=-Math.cos(a);b.y=py-R;pad.bob=.15;combo=0;if(Math.abs(b.x-pad.x)<pad.w*.12*(1+rel('sweet')*.5)){b.crit=true;ring(b.x,py,60,'#ffffff');sfx.edge()}sfx.plank();sparks(b.x,py,'#ffffff',3);const back=b.foe;b.foe=false;kindle(b,pad,py,back&&rel('ripo'));
   if(back){b.crit=true;rally++;G.score+=25;tags.push({s:'COUNTER',x:b.x,y:py-44,t:0});ring(b.x,py,80,LILA);shove(0,.07)}}
  if(b.y>H-12-R&&b.vy>0){
   const net=G.power&&G.power.id==='net'?G.power:null;
   if(net){b.foe=false;b.vy=-Math.abs(b.vy);sfx.net();if(--net.saves<=0)spent();else ui()}
   else if(rel('wind')&&!windUsed){windUsed=true;b.foe=false;b.vy=-Math.abs(b.vy);say(REL.wind.n+' saved your ball',{h:REL.wind.n,s:'Ball saved',c:'#9cc8ff',p:REL.wind.p});sfx.net()}
   else if(b.y>H+20){b.dead=true;break}}
  if(bump){if(Math.abs(b.vy)<.22)b.vy=(b.vy<0?-1:1)*.22;if(b.idle>6){b.idle=3;const a=Math.atan2(b.vy,b.vx)+(Math.random()-.5)*.7;b.vx=Math.cos(a);b.vy=Math.sin(a)}}}
 tailOf(b)}
/* ---- Blades ---- */
function slash(a,b,c,d,w=6,m=.22,delay=0,p=0){if(slashes.length<50)slashes.push({a,b,c,d,w,m,p,t:-delay})}
// Shuriken fly from the paddle: they knock back a falling ball, send enemy shots home and carve the nearest bricks.
function strike(free){
 if(mode!=='play'||clearT||cutin||arrive||halted()||duo&&duo.wait>0)return;
 if(!free){if(charge<1){sfx.toss();return}charge--;sfx.strike();shake=Math.max(shake,.1)}
 const y=padY(),t=[];
 if(!free){for(const b of balls)if(!b.stuck&&b.vy>0&&b.y>y-110&&Math.abs(b.x-pad.x)<200)t.push(b);
  for(const o of rocks)if(!o.back&&(!duo||o.s===duo.turned)&&Math.hypot(o.x-pad.x,o.y-y)<360)t.push(o);
  if(duo)rocks.push({x:pad.x,y:y-26,...hurl(pad.x,y,470)})}
 const l=bricks.filter(b=>goal(b)&&!ours(b)),near=o=>free?Math.random():Math.abs(o.x+o.w/2-pad.x)*1.5+y-o.y;l.map(o=>[near(o),o]).sort((p,q)=>p[0]-q[0]).slice(0,free?2:3+rel('blades')*2).forEach(p=>t.push(p[1]));
 if(foe&&!foe.out)if(foe.open)t.push(foe,foe);else if(!l.length)t.push(foe);
 t.forEach((o,i)=>whips.push({o,s:(i%2?1:-1)*(.2+.28*Math.random()),bend:(i%2?1:-1)*(60+Math.random()*110),x:o.h?o.x+o.w/2:o.x,y:o.h?o.y+o.h/2:o.y,t:-i*.025}))}
function whipHit(w){
 const o=w.o,a=Math.random()*3,c=Math.cos(a)*62,s=Math.sin(a)*40;slash(w.x-c,w.y-s,w.x+c,w.y+s,6,.2);
 if(o===foe){hitFoe(2);sfx.crit()}
 else if(o.w){if(o.hp>0)hurt(o,armour(o,tame(o,Math.ceil(dmg()*(o.kind==='boss'?2.5:1.5)))));stopT=Math.max(stopT,.025)}
 else if(o.trail){if(!o.dead){o.foe=false;o.vy=-Math.abs(o.vy)-.4;o.crit=true;o.y=Math.min(o.y,padY()-20);tags.push({s:'SAVED',x:o.x,y:o.y-30,t:0});sfx.net()}}
 else if(!o.dead){if(duo)Object.assign(o,hurl(o.x,o.y,620));else o.back=true;G.score+=50;chips(o.x,o.y,'#ffffff',6);sfx.crit()}}
function overdrive(){
 fever=true;heat=1;charge=3;autoT=.5;cutin={t:0};versus=null;sfx.fever();buzz([30,30,90]);
 bricks.filter(b=>goal(b)&&b.kind!=='tnt'&&!ours(b)&&(b.kind==='boss'||(b.row+b.col)%2===0)).sort((a,b)=>a.x-b.x).forEach((b,i)=>{for(let n=0;n<(b.kind==='boss'?8:1);n++)doom.push({b,t:.05+i*.014+n*.07})});hitFoe(6)}
function rockFrom(b,aim,vx=0){rocks.push({x:b.x+b.w/2,y:b.y+b.h,vx:(aim?clamp((pad.x-b.x-b.w/2)*.35,-150,150):0)+vx,vy:aim?170:140,r:aim?13:9,a:0,big:aim})}
// What is only there to be seen, in both kinds of match.
function fx(dt){
 time+=dt;muffle=Math.max(0,muffle-dt);shake=Math.max(0,shake-dt);
 for(const p of parts){p.l-=dt;p.vy+=600*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parts=parts.filter(p=>p.l>0);
 for(const c of cuts)c.t+=dt;cuts=cuts.filter(c=>c.t<.42);for(const s of slashes)s.t+=dt;slashes=slashes.filter(s=>s.t<s.m);for(const t of tags)t.t+=dt;tags=tags.filter(t=>t.t<.8).slice(-6);
 for(const z of rings)z.l-=dt;rings=rings.filter(z=>z.l>0);
 for(const b of bricks)b.flash=Math.max(0,b.flash-dt);}
function whipStep(dt){for(const w of whips){const p=w.t;w.t+=dt;if(!w.o.h){w.x=w.o.x;w.y=w.o.y}if(p<.08&&w.t>=.08)whipHit(w)}whips=whips.filter(w=>w.t<.26)}
function blasts(dt){for(const o of booms.slice()){if(duo&&!clearT&&o.s!==duo.turned||(o.t-=dt)>0)continue;booms.splice(booms.indexOf(o),1);rings.push({x:o.x,y:o.y,r:o.r,l:.36,m:.36});ppu.wave=Math.min(6,ppu.wave+2);burst(o.x,o.y,'#ffb040',16);shake=Math.max(shake,.12);sfx.boom();for(const b of bricks)if(live(b)&&gap(b,o.x,o.y)<o.r*.48)hurt(b,o.d)}}
function step(dt){
 if(duo){duoStep(dt);return}
 if(arrive){fx(dt);arriveStep(dt);return}
 fx(dt);pad.hurt=Math.max(0,pad.hurt-dt);pad.bob=Math.max(0,pad.bob-dt);
 pad.w+=(padW()-pad.w)*Math.min(1,dt*12);
 const ox=pad.x;
 if(prize)parade(dt);
 if(G.demo){const t=balls.reduce((a,b)=>b.y>a.y?b:a,balls[0]);if(t){if(t.stuck)launch();pad.x+=clamp(t.x+Math.sin(time*3)*30-pad.x,-600*dt,600*dt)}}
 const k=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);pad.kv=k?clamp((pad.kv||0)+k*3600*dt,-780,780):0;if(k&&pad.kv*k<0)pad.kv=0;pad.x+=pad.kv*dt;
 pad.x=clamp(pad.x,WALL+pad.w/2,W-WALL-pad.w/2);pad.v=pad.x-ox;gust(dt);
 whipStep(dt);
 for(const o of doom)if((o.t-=dt)<=0&&o.b.hp>0){const b=o.b,x=b.x+b.w/2,y=b.y+b.h/2;slash(x-70,y+34,x+70,y-34,5,.2);hurt(b,dmg())}doom=doom.filter(o=>o.t>0);charge=Math.min(3,charge+dt*.1);
 if(fever&&!clearT&&(autoT-=dt)<=0){autoT=.7;strike(true)}
 for(const d of drops){
  // Modules fall slowly, and fly to the paddle if the floor is already clear.
  const m=d.o.mod,go=clearT&&m;d.vy=Math.min(go?900:m?130:215,d.vy+(go?1500:320)*dt);d.y+=d.vy*dt;if(go)d.x+=(pad.x-d.x)*dt*9;
  if(d.y>padY()-18&&(go||d.y<padY()+34&&Math.abs(d.x-pad.x)<pad.w/2+22)){d.dead=true;gain(d.o)}else if(d.y>H+30)d.dead=true}
 drops=drops.filter(d=>!d.dead);
 if(clearT){clearT-=dt;for(const b of balls)b.y-=500*dt;if(clearT<=0){clearT=0;drops.forEach(d=>d.o.mod&&gain(d.o));drops=[];if(G.demo)build();else cleared()}return}
 const going=balls.some(b=>!b.stuck);if(going)roundT+=dt;
 if(going&&G.power){const o=G.power,s=Math.ceil(o.left);o.left-=dt;if(o.left<=0)spent();else if(o.left<3&&Math.ceil(o.left)<s)sfx.tick()}
 if(fever){if((heat-=dt*.09/(1+rel('red')*.35))<=0){heat=0;fever=false}}else if(going)heat=Math.max(0,heat-dt*.02);
 duel(dt,going);
 for(const b of balls)moveBall(b,dt);
 balls=balls.filter(b=>!b.dead);
 if(going){
  for(const b of bricks){if(b.hp<=0)continue;if(b.kind==='boss')kaijuStep(b,dt);else if(b.kind==='turret'&&(b.cd-=dt)<=0)gun(b)}hazStep(dt);wallStep(dt);if(mode!=='play'&&!G.demo)return}
 for(const o of rocks){if(o.back){const t=opponent()||{x:W/2,y:0},l=Math.hypot(t.x-o.x,t.y-o.y)||1;o.x+=(t.x-o.x)/l*900*dt;o.y+=(t.y-o.y)/l*900*dt;o.a+=dt*20;if(l<26){o.dead=true;const s=shipOf();ring(o.x,o.y,70,BLUE);sfx.score();if(s)burn(s,dmg()*4,o.moon?.08:.03);hitFoe(o.sol?3:6)}continue}
  rockMore(o,dt);if(o.dead)continue;stopShot(o);if(o.dead)continue;o.x+=o.vx*dt;o.vy+=60*dt;o.y+=o.vy*dt;o.a+=dt*4;if(o.x<WALL+o.r||o.x>W-WALL-o.r)o.vx*=-1;
  if(o.y+o.r>padY()&&o.y<padY()+40&&Math.abs(o.x-pad.x)<pad.w/2+o.r){o.dead=true;chips(o.x,padY(),LILA,8);if(!rel('hat')){pad.hurt=Math.max(pad.hurt,(o.sol?1.6:3)*grit(.5,1));buzz(50);shake=Math.max(shake,o.sol?.15:.3);sfx.crack()}}
  if(o.y>H+20)o.dead=true}rocks=rocks.filter(o=>!o.dead);
 waveStep(dt);blasts(dt);
 if(foe&&!foe.out&&!foe.open&&!bricks.some(goal)){foe.open=true;foe.cd=Math.min(foe.cd,.6);ppu.wave=8;if(!G.demo)tags.push({s:'SHOWDOWN',x:W/2,y:H*.5,t:-.25,big:1})}
 if(foe?foe.out:!bricks.some(goal)){calmDown();clearT=.95;G.score+=100*G.floor;rocks=[];sfx.clear();versus=null;if(!G.demo)shout('KO',.45);ppu.wave=10;burst(W/2,H*.4,'#ffffff',110,2);ui();return}
 if(!balls.length){
  if(G.demo){serve();return}
  G.lives--;combo=0;rally=0;heat=0;pad.fire=0;fever=false;muffle=1.3;slash(20,H-40,W-20,H-90,12,.4,0,1);ppu.mos=9;buzz([60,40,60]);sfx.lose();jolt(1);shove(tough()<1?0:1,grit(.3,.15));save();ui();
  if(G.lives<=0)over();else{if(foe&&tough()>=.6)balls=[{x:foe.x,y:58,vx:0,vy:1,hold:G.lives>1?1.2:1.75,foe:true,idle:0,trail:[]}];else{serve();balls[0].wait=1.4;rocks=[]}if(foe&&G.lives===1)foe.cd=Math.max(foe.cd,2);if(G.lives>1)say(`${G.lives} ${G.lives===1?'life':'lives'} left`,{hearts:G.lives,c:'#9cc8ff'})}}}
function launch(){if(arrive){skipArrive();return}const l=balls.filter(b=>b.stuck);for(const b of l){b.stuck=false;const a=l.length>1?(b===l[0]?-1:1)*(.2+Math.random()*.25):(Math.random()-.5)*.9;b.vx=Math.sin(a);b.vy=-Math.cos(a);sfx.launch();versus=null}}

/* ---- Screens ---- */
// A heading in katana swipes. show() starts them, frame() draws them until the last one has landed.
// p: 1 for the rival's purple, 2 for one word of each.
// burn: 1 for a word underlined by burning cuts, and for the first word of the title 2, a plate with the word burnt into it.
const big=(s,p=0,burn=0)=>`<h2>${s.split('|').map((q,i)=>{const c=word(q,34),b=burn&&!i?2:burn,[w,h]=b>1?plateSize(q):[c.width,c.height+b*18];return`<canvas class="rs${b>1?' plate':''}" role="img" aria-label="${q}" data-s="${q}" data-p="${p>1?i&1:+p}" data-b="${b}" width="${w}" height="${h}" style="width:${Math.round(c.width*1.4)}px"></canvas>`}).join('')}</h2>`;
// The title's letters are underlined by cuts that go on burning.
let heads=[];const headline=dt=>{for(const o of heads){o.t+=dt;const c=o.c,q=c.getContext('2d'),t=calm?9:o.t,y=34*.95;q.clearRect(0,0,c.width,c.height);if(o.b>1){plate(q,c,o,t,dt);continue}if(o.b)burning(q,o.s,34,c.width/2,y,t,false,o.p);if(!o.b&&o.t>1.2&&!calm){neonWord(q,c,o);continue}slashWord(q,o.s,34,c.width/2,y,t,o.p,o.b?2.5:1);if(o.b){burning(q,o.s,34,c.width/2,y,t,true,o.p);if(!calm)glitch(q,c,o)}}heads=heads.filter(o=>o.c.isConnected&&!calm)};
const ignite=()=>{heads=[...$('ov').querySelectorAll('.rs')].map((c,i)=>({c,s:c.dataset.s,p:+c.dataset.p,b:+c.dataset.b,t:-.12-i*.22}));NEON.dirty=1};
function show(html,cls=''){$('ov').className=cls;$('ov').innerHTML=(cls==='title'?blazeCv:'')+`<div class="box" role="dialog" aria-modal="true">${html}</div>`;$('ov').hidden=false;ignite();const b=$('ov').querySelector('.menu button')||$('ov').querySelector('button');if(b)b.focus({preventScroll:true})}
function wipe(){if(calm)return;const w=$('wipe');w.className='';void w.offsetWidth;w.className='run'}
function hide(){NEON.l=[];ptr.clear();lead=null;if(duo)duo.lead=[null,null];$('ov').hidden=true;$('ov').innerHTML='';keys={}}
function title(){if(duo)duoEnd();G=fresh();G.demo=true;build();mode='title';titleMenu();entrance()}
function titleMenu(){
 const s=mem.get('run');
 show(`${big('1983:|REDUX',2,1)}<nav class="menu">${s?`<button class="go" id="cont">Continue <small>Stage ${spot(+s.floor)}</small></button>`:''}<button class="go" id="new">New run</button><button class="go" id="two">2 players</button></nav>${best.floor?`<p class="big">Best ${best.score.toLocaleString()}</p>`:''}${window.claude?'<claude-share class="shr"></claude-share>':''}`,'title');
 $('new').onclick=setOut;$('two').onclick=duoPick;if(s)$('cont').onclick=()=>begin(s)}
// The loadout screen: secure what the last kaiju's wall gave up, then wear up to two modules.
// spoils: modules just won and not yet picked up on that screen.
let spoils=[],kitDraw=()=>{};
function setOut(){wake();spoils=[];if(locker.length){G.mods=worn;loadout('Start run',()=>begin(null),title)}else begin(null)}
function loadout(word,done,back){
 mode='kit';worn=mods(G.mods).filter(k=>locker.includes(k)).slice(0,2);
 show(`<div class="top">${big('LOADOUT')}<p class="big" id="worn" aria-live="polite"></p></div><p class="mixn" id="mixn"></p><div class="kit" id="kit"></div><nav class="menu"><button class="go" id="off">${word}</button>${back?'<button class="go" id="back">Back</button>':''}</nav>`);
 kitDraw=()=>{const at=document.activeElement&&document.activeElement.dataset.k;
  $('worn').textContent=worn.length+'/2';{mixLine($('mixn'),worn)}
  $('kit').innerHTML=MODS.map(k=>{const p=POW[k],on=worn.includes(k),nu=spoils.includes(k);
   return nu||locker.includes(k)?`<button data-k="${k}" class="${nu?'nu':on?'on':''}" style="--c:${p.c}"${nu?'':` aria-pressed="${on}"`}>${icon(p.p,on||nu?'#ffffff':p.c)}<span><b>${p.n}</b>${nu?'<em>Secure</em>':on?oftenOf(k,worn):p.s}</span></button>`:'<div aria-label="Not found yet">?</div>'}).join('');
  NEON.dirty=1;
  if(at){const b=$('kit').querySelector(`[data-k="${at}"]`);if(b)b.focus({preventScroll:true})}};
 kitDraw();
 $('kit').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k,nu=spoils.includes(k);
  if(nu)spoils=spoils.filter(o=>o!==k);
  if(worn.includes(k)){worn=worn.filter(o=>o!==k);sfx.toss()}
  else if(worn.length<2){worn.push(k);nu?sfx.mod():sfx.on()}
  else if(nu)sfx.mod();
  else{sfx.no();const c=$('kit').classList;c.remove('full');void $('kit').offsetWidth;c.add('full');return}
  buzz(15);kitDraw();if(nu)$('kit').querySelector(`[data-k="${k}"]`).classList.add('hit')};
 $('off').onclick=()=>{spoils=[];mem.set('worn',worn);G.mods=worn;done()};if(back)$('back').onclick=back;ui()}
const clean=s=>({cd:Object.fromEntries(MODS.map(k=>[k,+(s.cd||{})[k]||0])),mods:mods(s.mods).slice(0,2),found:mods(s.found),rel:relsOf(s.rel),power:s.power&&UPS.includes(s.power.id)&&s.power.left>0?s.power:null});
function begin(s){wake();G={...fresh(),...(s?{...s,...clean(s)}:{mods:locker.length?worn:[]}),demo:false};mode='play';hide();build();intro()}
function intro(){const f=G.floor,b=f%4===0,n=partOf(f)===1?'STAGE '+stageOf(f):'SECTION '+partOf(f);if(b)arriveStart(shipOf());else if(calm)shout(n,.5);else versus={t:-.3,a:RIVALS[caveOf(f)],b:n};
 if(f>1&&(f-1)%4===0)say(`${cave().name}. Tier ${ROM[tierOf(f)]} power-ups.`,{h:cave().name,s:`Tier ${ROM[tierOf(f)]} power-ups`,c:'#ffa04c',p:TOWN,hold:2.8})}
function cleared(){
 // every floor cleared gives a heart back, up to the five a run starts with; a kaiju gives one on top
 // A kaiju down: what its wall gave up is safe from here on, and gets shown off.
 record();const boss=G.floor%4===0;spoils=boss?G.found.slice():[];if(spoils.length){spoils.forEach(secure);save()}
 if(G.lives<5)G.lives++;if(boss)G.lives++;forgive(-1);
 if(spoils.length)trophy(spoils.slice(),()=>reward(boss));else reward(boss)}
function reward(boss){
 if(G.floor===LAST&&!G.won){G.won=true;mode='win';sfx.relic();
  show(`${big('ALL|CLEAR')}<p class="big">${G.score.toLocaleString()} points</p><nav class="menu"><button class="go" id="deep">Go deeper</button><button class="go" id="done">Finish</button></nav>`);
  $('deep').onclick=()=>pick(true);$('done').onclick=()=>{mem.set('run',null);title()};return}
 pick(boss)}
// Three to choose from, each for a different part of the fight. What the player has already built on comes up more often,
// and so does what helps against a kaiju when one is next.
function offer(boss){
 const r=rngOf(G.seed+G.floor*104729),mine=new Set(Object.keys(G.rel).filter(k=>k!=='heart').map(k=>REL[k].f)),c=[];
 const odds=k=>{const o=REL[k];return(o.big?boss?20:.4:1)*(mine.has(o.f)?1.6:1)*(o.f==='kaiju'?G.floor%4===3?3:.6:1)*(k==='heart'?G.lives<3?6:3:1)};
 while(c.length<3){const l=Object.keys(REL).filter(k=>rel(k)<REL[k].max&&(!REL[k].need||REL[k].need())&&!c.some(q=>REL[q].f===REL[k].f));if(!l.length)break;
  let u=r()*l.reduce((a,k)=>a+odds(k),0);c.push(l.find(k=>(u-=odds(k))<=0)||l[l.length-1])}
 return c.length?c:['heart']}
function pick(boss){
 mode='pick';const c=offer(boss);
 const next=G.floor+1;
 show(`${big(boss?kname(kingOf(G.floor),G.floor)+'|DOWN':`SECTION ${partOf(G.floor)}|CLEAR`)}${boss?`<p class="lore">${KAIJU[kingOf(G.floor)].end}</p>`:''}<div class="cards">${c.map(k=>{const o=REL[k];return`<button data-k="${k}"${o.big?' class="rare"':''}><i>${icon(o.p,'#ffffff',k==='heart')}</i><b>${k==='heart'?o.n:relName(k,rel(k)+1)}</b><span>${o.d.call?o.d():o.d}</span></button>`}).join('')}</div>`);
 $('ov').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;G.rel[k]=rel(k)+1;if(k==='heart')G.lives++;sfx.relic();const go=()=>{G.floor++;mode='play';hide();build(true);intro()};boss&&locker.length?loadout('Next stage',go):go()});ui()}
function over(){
 const old=best.score;record();mode='over';mem.set('run',null);forgive(G.floor<4?2:1);
 show(`${big('GAME|OVER')}<p class="big">Stage ${spot(G.floor)}. ${G.score.toLocaleString()} points${G.score>old?'. New best':''}</p>${G.found.length?`<p class="big lost">Lost ${G.found.map(k=>POW[k].n).join(', ')}</p>`:''}<nav class="menu"><button class="go" id="again">Again</button><button class="go" id="home">Title</button></nav>`);$('home').onclick=title;$('again').onclick=setOut;
 // a lost run takes what it was carrying with it
 G.found=[];ui()}
const held=()=>{const m=mixOf(G.mods),c=(k,t)=>`<li style="--c:${POW[k].c}">${POW[k].n}${t}</li>`,l=[...G.mods.map(k=>c(k,'')),...(m?[`<li style="--c:${huesOf(m)[0]};--c2:${huesOf(m)[1]}">${m.n}${G.mixed?', used':''}</li>`]:[]),...G.found.map(k=>c(k,', not secured')),...(G.power?[c(G.power.id,' '+ROM[G.power.t])]:[]),...Object.keys(G.rel).map(k=>`<li>${relName(k,G.rel[k])}</li>`)];return l.length?`<ul class="chips">${l.join('')}</ul>`:''};
function pause(){
 if(mode==='pause'){mode='play';ease=0;wake();hide();return}if(mode!=='play')return;mode='pause';keys={};
 show(`${big('PAUSED')}<nav class="menu"><button class="go" id="res">Resume</button>${['music','sfx','calm'].map(k=>`<button class="go" id="o-${k}">${optText(k)}</button>`).join('')}<button class="go" id="quit">${duo?'Quit match':'Quit run'}</button></nav>${duo?'':held()}`);
 $('res').onclick=pause;for(const k of['music','sfx','calm'])$('o-'+k).onclick=e=>{if(k==='calm')calm=!calm;else opt[k]=!opt[k];keepOpt();e.currentTarget.textContent=optText(k)};$('quit').onclick=()=>{if(!duo){record();mem.set('run',null)}title()}}
function say(t,o){if(!G.demo&&!duo)notice(t,o)}
function ui(){
 if(duo||mode==='prize')return;
 $('floor').textContent='Stage '+spot(G.floor);$('place').textContent=cave().name;$('score').textContent=G.score.toLocaleString();
 $('best').textContent=best.floor?`Best ${best.score.toLocaleString()}, stage ${spot(best.floor)}`:'';
 $('lives').innerHTML=icon(REL.heart.p,'#ff3b30',true).repeat(G.lives>3?1:Math.max(0,G.lives))+(G.lives>3?`<b>${G.lives}</b>`:'');$('lives').setAttribute('aria-label',G.lives+' lives');
 $('relics').innerHTML=Object.keys(G.rel).length?'<h3>Upgrades</h3>'+Object.keys(G.rel).map(k=>relName(k,G.rel[k])).join(', '):'';
 const u=G.power;
 $('pow').innerHTML=u?`<div class="slot on t" style="--c:${POW[u.id].c}">${icon(POW[u.id].p)}<b>${POW[u.id].n} ${u.id==='net'?'×'+u.saves:ROM[u.t]}</b><i id="left"></i></div>`:'<div class="slot"></div>';$('pow').insertAdjacentHTML('beforeend',mixButton());
 $('mods').innerHTML=[0,1].map(i=>{const k=G.mods[i];return k?`<button class="slot on ab" data-a="${i}" tabindex="-1" style="--c:${POW[k].c}">${icon(POW[k].p)}<b>${POW[k].n}</b><i></i></button>`:'<div class="slot"></div>'}).join('')+G.found.map(k=>`<div class="slot held" style="--c:${POW[k].c}" role="img" aria-label="${POW[k].n}, not secured">${icon(POW[k].p,POW[k].c)}${icon('M8 9V7a4 4 0 0 1 8 0V9M5 13H19M5 16H19M5 19H19','#ffffff')}</div>`).join('');
 shown='';clock()}
// Countdowns, refreshed ten times a second: what is left of the power-up, and how far each weapon has recharged.
let shown='';function clock(){
 if(duo){duoClock();return}
 const u=G.power,q=[u?Math.ceil(u.left*10):0,...G.mods.map(k=>Math.ceil((G.cd[k]||0)*10)),G.mixed].join();if(q===shown)return;shown=q;
 if(u&&$('left')){$('pow').firstChild.style.setProperty('--t',(u.left/(u.of||HOLD)).toFixed(3));$('left').textContent=Math.ceil(u.left)}
 document.querySelectorAll('[data-a]').forEach(b=>{if(b.dataset.a==='2'){b.classList.toggle('cool',!!G.mixed);b.style.setProperty('--t',G.mixed?0:1);return}const k=G.mods[b.dataset.a],p=POW[k],c=G.cd[k]||0;b.classList.toggle('cool',c>0);b.style.setProperty('--t',p.cd?clamp(1-c/coolOf(k),0,1).toFixed(3):1);b.lastChild.textContent=leftOf(k,c)})}
const optText=k=>k==='calm'?`Effects: ${calm?'calm':'full'}`:`${k==='sfx'?'Sounds':'Music'}: ${opt[k]?'on':'off'}`;
function keepOpt(){mem.set('opt',{...opt,calm});volumes();muteUi()}
function toggleSound(){const on=!(opt.music||opt.sfx);opt.music=opt.sfx=on;wake();keepOpt()}
function muteUi(){$('mute').innerHTML=icon('M4 9H8L13 5V19L8 15H4Z'+(opt.music||opt.sfx?'M17 9C18.500 11 18.500 13 17 15M20 6C23 10 23 14 20 18':'M17 9L22 15M22 9L17 15'),'#ffffff')}

/* ---- Drawing ---- */
const cv=$('cv'),x=cv.getContext('2d'),bg=$('bg');
function theme(){world(caveOf(G.floor))}
// One art pixel is two game units. Where it costs little width, snap it to whole device pixels.
function size(){
 const s=$('stage'),aw=s.clientWidth,ah=s.clientHeight;if(!aw||!ah)return;
 const d=devicePixelRatio||1,aW=W/2;let w=Math.min(aw,ah*W/HMIN),k=w*d/aW;if(Math.floor(k)/k>.82)k=Math.floor(k);w=k*aW/d;
 const old=H;H=2*Math.round(clamp(ah/w*W,HMIN,1060)/2);const h=w*H/W;cv.style.width=w+'px';cv.style.height=h+'px';cv.width=aW;cv.height=H/2;for(const b of balls)b.y*=H/old;if(duo)for(const b of bricks)b.y+=(H-old)/2;
 const px=ppu.px=w/aW,r=cv.getBoundingClientRect(),bw=Math.ceil(innerWidth/px),bh=Math.ceil(innerHeight/px);ppu.ox=r.left/px;ppu.oy=r.top/px;
 if(bw!==ppu.w||bh!==ppu.h){ppu.w=bw;ppu.h=bh;bg.width=bw;bg.height=bh;bg.style.width=bw*px+'px';bg.style.height=bh*px+'px';ppu.c=bg;ppu.g=bg.getContext('2d');ppu.img=ppu.g.createImageData(bw,bh);ppu.buf=new Uint32Array(ppu.img.data.buffer);ppu.rain=Array.from({length:bw},(_,i)=>i%3?null:[Math.random()*128,50+Math.random()*90,Math.random()<.6?.012+Math.random()*.02:0]);ppu.rq=new Int32Array(bw);ppu.ra=new Float32Array(bw);ppu.curt=new Float32Array(bw);ppu.parts=[]}}

/* ---- Input ---- */
const at=e=>{const r=cv.getBoundingClientRect();return(e.clientX-r.left)/r.width*W};
// One pointer steers. It can start anywhere, even on the tray, so a thumb can rest below the paddle.
// A weapon button fires at once from a second finger or a mouse, and on release if the steering thumb taps it.
const ptr=new Map;let lead=null;
// A thumb slips a little and lingers a little: that is still a tap. far: how far it ever got from where it came down.
const tapped=p=>{const t=performance.now()-p.at;return t<240&&p.far<26||t<420&&p.far<14};
const slide=v=>{pad.x=clamp(v,WALL+pad.w/2,W-WALL-pad.w/2)};
$('app').addEventListener('pointerdown',e=>{
 if(mode!=='play'||e.target.closest('#btns,[data-p]')||e.button>0)return;if(duo){duoDown(e);return}
 const b=e.target.closest('[data-a]'),p={x:e.clientX,x0:e.clientX,y0:e.clientY,at:performance.now(),mouse:e.pointerType==='mouse',arm:b?+b.dataset.a:-1,far:0};
 e.preventDefault();if(b&&(p.mouse||lead!==null)){fire(p.arm);return}ptr.set(e.pointerId,p);
 if(p.mouse){if($('stage').contains(e.target))act();return}
 try{$('app').setPointerCapture(e.pointerId)}catch{}
 if(lead===null)lead=e.pointerId});
addEventListener('pointermove',e=>{
 if(mode!=='play')return;if(duo){duoMove(e);return}const p=ptr.get(e.pointerId);
 if(p)p.far=Math.max(p.far,Math.hypot(e.clientX-p.x0,e.clientY-p.y0));
 if(e.pointerType==='mouse'){if(!e.target.closest||!e.target.closest('#tray,#hud'))slide(at(e))}
 else if(p&&lead===e.pointerId){slide(pad.x+(e.clientX-p.x)/cv.clientWidth*W*1.3);p.x=e.clientX}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{
 if(duo){duoUp(e,n==='pointerup'&&mode==='play');return}
 const p=ptr.get(e.pointerId),was=lead===e.pointerId;ptr.delete(e.pointerId);if(was)lead=null;
 if(!p||n!=='pointerup'||mode!=='play')return;
 if(p.arm>=0&&p.far<26){fire(p.arm);return}
 if(!p.mouse&&tapped(p))act()});
// A tap strikes. While a kaiju makes its entrance, it cuts that short.
const act=()=>arrive?skipArrive():strike();
const norm=k=>k.length===1?k.toLowerCase():k;
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=norm(e.key);
 if((k==='p'||k==='Escape')&&!e.repeat){pause();return}if(mode!=='play')return;keys[k]=true;if(k.startsWith('Arrow'))e.preventDefault();if(duo){duoKey(k,e);return}
 if(!e.repeat&&'qer123'.includes(k))fire('qer123'.indexOf(k)%3);if(k===' '||k==='ArrowUp'){e.preventDefault();if(!e.repeat)act()}});
addEventListener('keyup',e=>{keys[norm(e.key)]=false});
$('pause').onclick=e=>{e.currentTarget.blur();pause()};$('app').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){b.blur();pause()}});$('mute').onclick=e=>{e.currentTarget.blur();toggleSound()};
document.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>{keys={};if(mode==='play')pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play')pause();sleep()}else if(ac)wake()});

/* ---- Go ---- */
let last=0,acc=0;
// The score follows the run: drums and bass, then guitars, then the lead, then harmonies near the end or in Overdrive.
function mood(){
 const left=bricks.reduce((a,b)=>a+(b.kind==='iron'?0:Math.max(0,b.hp)),0),p=Math.max(1-left/total,duo?1-Math.min(...duo.s.map(S=>S.hp))/100:foe?1-foe.hp/100:0);
 if(mode==='play'){M.goal=!roundT?2:fever||beam||sun||arts.length||p>.55?4:3;M.tone=muffle?350+14000*Math.pow(1-muffle/2.4,3):14000}
 else if(mode==='pause')M.tone=420;else if(mode==='pick'||mode==='win'||mode==='kit')M.tone=1500;else if(mode==='over'){M.tone=duo?2500:500;M.goal=duo?2:0}else{M.tone=14000;M.goal=4}}
let odd=0,bgT=0;
function frame(t){const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
 if(mode==='play'||(mode==='title'||mode==='prize')&&!calm){ease=Math.min(1,ease+dt*1.2);if(cutin&&(cutin.t+=dt)>(cutin.mix?.95:.75))cutin=null;stopT-=dt;if(halted()){ease=0;for(const p of duo?duo.s.map(S=>S.pad):[pad])p.tr=null;time+=dt}else if(cutin||stopT>0)time+=dt;else acc+=dt*(.1+.9*ease);while(acc>=1/120){acc-=1/120;step(1/120);if(mode!=='play'&&mode!=='title'&&mode!=='prize'){acc=0;break}}}
 else time+=dt;
 mood();bgT+=dt;if(++odd%2){listen();backdrop(bgT);bgT=0}if(mode==='play')clock();flameTick(dt);alarmTick(dt);if(heads.length)headline(dt);neonTick(dt);noticeTick(dt);if(prize)emblem(dt);blaze();draw(dt);requestAnimationFrame(frame)}
function start(){Object.assign(opt,{music:saved.music!==false,sfx:saved.sfx!==false});muteUi();title();sync();size();const ro=new ResizeObserver(size);ro.observe($('stage'));addEventListener('resize',size);requestAnimationFrame(frame)}
