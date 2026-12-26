// Sound: Atari-style blips (square, poly4 buzz, poly9 noise with stepped volume) over an original electronic
// metalcore score: racing trance riffs on down-tuned chugs and double kick, half-time breakdowns, a techno
// acid line, and koto and taiko for the breakdowns and fills.
// Every note is synthesised once into a 32 kHz sample and then replayed, the way a 16-bit console would.
const INST={ // o: [semitones, wave, level] voices; a d s r envelope; f filter in Hz, fe filter kick, k drive
 riff:{o:[[-.1,'w',1],[.1,'w',1],[12.04,'w',.5]],a:.002,d:.1,s:.35,r:.04,f:3600,fe:1.4,echo:.35},
 lead:{o:[[-.07,'w',1],[.07,'w',1],[0,'q',.5]],a:.006,d:.1,s:.8,r:.07,f:4600,vib:1,k:1.6,echo:.4},
 harm:{o:[[0,'q',1],[.08,'w',.6]],a:.008,d:.1,s:.7,r:.06,f:3000,vib:1,k:1.4,echo:.3},
 chug:{o:[[0,'w',1],[.09,'w',.8],[7,'w',.8]],a:.001,d:.05,s:.1,r:.02,f:1100,fe:1.6,k:5},
 open:{o:[[0,'w',1],[.09,'w',.9],[7,'w',.9],[12,'w',.6]],a:.001,d:.3,s:.7,r:.05,f:2500,fe:.6,k:6},
 bass:{o:[[0,'w',.8],[0,'t',1.2]],a:.002,d:.1,s:.5,r:.03,f:800,fe:2,k:1.5},
 str:{o:[[-.09,'w',1],[.09,'w',1]],a:.05,d:.3,s:.8,r:.2,f:1700},
 pluck:{o:[[0,'q',1]],a:.002,d:.14,s:0,r:.03,f:3600,fe:1},
 koto:{o:[[0,'q',.8],[.05,'w',.5],[12,'t',.5]],a:.001,d:.34,s:0,r:.08,f:4200,fe:1.8,k:1.2,echo:.35},
 acid:{o:[[0,'w',1]],a:.002,d:.09,s:.25,r:.02,f:520,fe:4.5,k:2.4},
 bell:{o:[[0,'t',1],[19,'t',.35]],a:.002,d:.28,s:0,r:.05,f:7000},
 glass:{o:[[0,'t',1],[24,'s',.4]],a:.002,d:.4,s:0,r:.1,f:8000}};
const MIN=[0,2,3,5,7,8,10],DOR=[0,2,3,5,7,9,10],PHR=[0,1,3,5,7,8,10],HAR=[0,2,3,5,7,8,11];
// lead: scale degree:length in 16ths, "-" is a rest. riff: 16ths, steps above the chord. chug: x muted, X open.
const SONGS=[
 {bpm:176,key:40,sc:MIN,prog:'0560056456005644',riff:'0740740740749797|0740740740747654',chug:'x.xxx.xxX..xx.x.',k:'x.xxx.xxx..xx.xx',hit:'pluck',
  lead:'7:3 8:3 9:2 11:4 9:2 8:2|9:3 7:3 5:2 7:6 -:2|8:3 9:3 10:2 13:4 10:2 8:2|9:3 8:3 7:10|7:3 8:3 9:2 11:4 13:2 14:2|14:3 12:3 11:2 9:6 11:2|10:3 11:3 13:2 12:2 11:2 10:2 8:2|8:3 6:3 8:2 11:8|14:6 12:2 11:4 9:4|13:6 11:2 10:4 8:4|11:3 12:3 11:2 9:4 7:4|9:12 8:2 9:2|14:6 15:2 16:4 14:4|15:6 14:2 13:4 15:4|18:3 17:3 15:2 13:4 11:4|11:2 13:2 15:2 13:2 11:2 10:2 8:4'},
 {bpm:168,key:45,sc:DOR,prog:'03036304',riff:'0.70.70.4.74.7.9|0.70.70.9.7.4.2.',chug:'X..xx.x.X..x.xx.',k:'x..xx.x.x..x.xx.',hit:'bell',
  lead:'4:2 7:4 8:2 9:6 7:2|10:3 9:3 7:2 5:8|4:2 7:4 8:2 11:6 9:2|10:3 9:3 10:2 12:8|13:4 12:2 10:4 8:2 10:4|12:4 10:2 9:4 7:2 5:4|7:3 8:3 9:2 11:8|11:3 8:3 6:2 8:8'},
 {bpm:180,key:47,sc:MIN,prog:'56025634',riff:'0479479479b97974|0479479479749420',chug:'xx.xx.xxX.x.xx.x',k:'xx.xx.xxx.x.xx.x',hit:'glass',
  lead:'12:3 11:3 9:2 12:4 14:4|13:3 12:3 10:2 8:8|11:3 9:3 7:2 9:4 11:4|13:6 11:2 9:8|12:2 14:2 16:4 14:2 12:2 11:4|13:2 15:2 17:4 15:2 13:2 12:4|14:3 12:3 10:2 14:8|13:4 15:4 11:8'},
 {bpm:186,key:38,sc:PHR,prog:'00110561',riff:'7707797707797b97|7707797707794321',chug:'xxxxX..xxxxxX.x.',k:'xxxxx..xxxxxx.x.',hit:'pluck',
  lead:'7:2 7:2 9:2 7:2 11:4 10:2 9:2|8:2 8:2 9:2 8:2 7:8|8:2 10:2 12:4 10:2 8:2 10:4|12:6 11:2 10:4 8:4|14:2 14:2 12:2 11:2 9:4 11:4|12:4 14:4 9:8|10:2 11:2 13:4 10:4 8:4|8:8 10:4 8:4'},
 {bpm:178,key:41,sc:MIN,prog:'56025640',riff:'0247024702470249|b974b974b9747420',chug:'x..x..x.X..x..xx',k:'x..x..x.x..x..xx',hit:'glass',
  lead:'12:4 11:2 9:2 12:4 14:4|13:6 12:2 10:8|11:4 9:4 14:8|13:4 11:4 9:4 8:4|12:4 14:4 16:8|15:6 14:2 13:8|11:4 13:4 15:4 13:4|14:16'},
 {bpm:194,key:37,sc:HAR,prog:'00540054',riff:'7877787778777b98|7877787776543210',chug:'xxxXxxxXxxxXx.x.',k:'xxxxxxxxxxxxx.xx',hit:'pluck',
  lead:'7:2 -:1 7:1 8:2 9:2 8:2 7:2 6:4|7:3 9:3 11:2 9:8|12:3 11:3 9:2 12:8|11:2 13:2 11:2 8:2 6:8|14:2 -:1 14:1 15:2 16:2 15:2 14:2 13:4|14:3 11:3 9:2 11:8|12:2 14:2 16:4 14:2 12:2 11:4|13:4 11:4 13:4 15:4'}];
for(const s of SONGS){s.riffs=s.riff.split('|');s.bars=s.lead.split('|').map(b=>{let p=0;return b.split(' ').map(n=>{const[d,l]=n.split(':'),o={p,d:d==='-'?null:+d,l:+l};p+=+l;return o})})}
let ac=null,bus={},BUF={},opt={music:true,sfx:true};
const M={song:0,want:0,step:0,next:0,anchor:0,lvl:0,goal:0,tone:14000,spec:new Float32Array(32)};
const hz=m=>440*2**((m-69)/12),spb=()=>60/SONGS[M.song].bpm,deg=(s,d)=>s.key+12*Math.floor(d/7)+s.sc[(d%7+7)%7];
function makeBuf(n,fn,rate=22050){const b=ac.createBuffer(1,n,rate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.round(clamp(fn(i,i/rate),-1,1)*40)/40;return b}
function lfsr(bits,tap,hold){let r=1;const out=[];for(let i=0;i<(1<<bits)-1;i++){const b=r&1^r>>tap&1;r=r>>1|b<<bits-1;for(let j=0;j<hold;j++)out.push(r&1?1:-1)}return out}
function wake(){
 try{
  if(!ac){
   ac=new(window.AudioContext||window.webkitAudioContext)();const G1=v=>{const g=ac.createGain();g.gain.value=v;return g};
   const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=8;comp.attack.value=.002;comp.release.value=.12;comp.connect(ac.destination);
   bus.out=G1(.46);bus.out.connect(comp);bus.lp=ac.createBiquadFilter();bus.lp.type='lowpass';bus.lp.frequency.value=14000;bus.music=G1(1);bus.lp.connect(bus.music);bus.music.connect(bus.out);
   bus.an=ac.createAnalyser();bus.an.fftSize=128;bus.an.smoothingTimeConstant=.7;bus.lp.connect(bus.an);bus.bins=new Uint8Array(64);
   bus.sfx=G1(1);bus.sfx.connect(bus.out);bus.syn=G1(1);bus.syn.connect(bus.lp);
   const dl=ac.createDelay(1),fb=G1(.32),lo=ac.createBiquadFilter();lo.type='lowpass';lo.frequency.value=3000;bus.dl=dl;dl.delayTime.value=.25;bus.echo=G1(.6);bus.echo.connect(dl);dl.connect(lo);lo.connect(fb);fb.connect(dl);lo.connect(bus.syn);
   const p4=lfsr(4,1,4),p9=lfsr(9,4,2);BUF={};BUF.sq=makeBuf(32,i=>i<16?1:-1);BUF.p4=makeBuf(p4.length,i=>p4[i]);BUF.p9=makeBuf(p9.length,i=>p9[i]);
   const N=()=>Math.random()*2-1;
   BUF.kick=makeBuf(4200,(i,t)=>Math.tanh((Math.sin(TAU*(50*t+5.5*(1-Math.exp(-t*45))))*Math.exp(-t*15)+(i<90?N()*.6*(1-i/90):0))*2));
   BUF.snare=makeBuf(6000,(i,t)=>Math.tanh((N()*Math.exp(-t*15)*.8+Math.sin(TAU*(195*t+1.2*(1-Math.exp(-t*60))))*Math.exp(-t*20))*1.8));
   BUF.hat=makeBuf(1500,(i,t)=>(N()-N())*.5*Math.exp(-t*80));BUF.ohat=makeBuf(5000,(i,t)=>(N()-N())*.5*Math.exp(-t*17));
   BUF.tom=makeBuf(5000,(i,t)=>Math.sin(TAU*(100*t+1.5*(1-Math.exp(-t*20))))*Math.exp(-t*13));BUF.crash=makeBuf(30000,(i,t)=>(N()-N())*.5*Math.exp(-t*3.2));BUF.china=makeBuf(14000,(i,t)=>Math.tanh((N()-N())*(1+Math.sin(TAU*430*t)))*.7*Math.exp(-t*7));
   BUF.rise=makeBuf(44100,(i,t)=>N()*Math.pow(t/2,2)*.6);
   M.next=M.anchor=ac.currentTime+.08;setInterval(tick,30);volumes()}
  if(ac.state!=='running')ac.resume().catch(()=>{})}catch{}}
function volumes(){if(ac){bus.music.gain.value=opt.music?.8:0;bus.sfx.gain.value=opt.sfx?1:0}}
function sleep(){if(ac)ac.suspend().catch(()=>{})}
const SR=32000,TONES=new Map;
// Render one note: summed voices, a resonant low-pass, drive, then the envelope. per makes the filter wobble.
function sample(name,m,len,per=0){
 const I=INST[name],L=Math.max(len,I.a+(I.s?0:I.d)),key=name+m+'/'+Math.round(L*200)+'/'+Math.round(per*200);let hit=TONES.get(key);if(hit)return hit;
 if(TONES.size>900)TONES.clear();
 const n=Math.ceil((L+I.r)*SR),d=new Float32Array(n),vs=I.o.map(([s,w,v],i)=>({q:hz(m+s)/SR,w,v,p:i*.37%1})),tot=vs.reduce((a,v)=>a+v.v,0);let lo=0,bd=0;
 const blep=(p,q)=>p<q?(p/=q,p+p-p*p-1):p>1-q?(p=(p-1)/q,p*p+p+p+1):0;
 for(let i=0;i<n;i++){const t=i/SR,vb=I.vib&&t>.16?1+.007*Math.sin(TAU*6.2*t)*Math.min(1,(t-.16)*5):1;let s=0;
  for(const o of vs){const q=o.q*vb;o.p+=q;if(o.p>=1)o.p-=1;const p=o.p;s+=o.v*(o.w==='w'?2*p-1-blep(p,q):o.w==='q'?(p<.5?1:-1)+blep(p,q)-blep((p+.5)%1,q):o.w==='t'?4*Math.abs(p-.5)-1:Math.sin(TAU*p))}
  s/=tot;const fc=per?150+2600*Math.pow(.5-.5*Math.cos(TAU*t/per),2):I.f*(1+(I.fe||0)*Math.exp(-t*22)),c=2*Math.sin(Math.PI*Math.min(.16,fc/SR));
  lo+=c*bd;const hi=s-lo-(per?.35:.9)*bd;bd+=c*hi;let y=lo;if(I.k)y=Math.tanh(y*I.k)/Math.tanh(I.k*.8);
  const e=t<I.a?t/I.a:t<I.a+I.d?1-(1-I.s)*(t-I.a)/I.d:I.s;d[i]=y*e*(t>L?Math.max(0,1-(t-L)/I.r):1)}
 hit=ac.createBuffer(1,n,SR);hit.getChannelData(0).set(d);TONES.set(key,hit);return hit}
function play(t,buf,v,out,rate=1){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);g.connect(out);s.start(t);return g}
function note(t,m,len,name,v,out=bus.syn,per){const g=play(t,sample(name,m,len,per),v,out),e=INST[name].echo;if(e&&out===bus.syn){const s=ac.createGain();s.gain.value=e;g.connect(s);s.connect(bus.echo)}}
const hitBuf=(t,b,v,rate=1)=>play(t,BUF[b],v,bus.lp,rate);
function tick(){
 if(!ac||ac.state!=='running')return;const now=ac.currentTime;
 if(M.next<now-.1){M.next=now+.05;M.anchor=M.next-M.step*spb()/4}
 while(M.next<now+.17){
  if(M.step%16===0){if(M.want!==M.song){M.song=M.want;M.step=0;M.anchor=M.next;bus.dl.delayTime.value=Math.min(.9,spb()*.75);hitBuf(M.next,'crash',.4)}
   const up=M.goal>M.lvl;M.lvl=M.goal;if(up&&M.lvl>1)hitBuf(M.next,'crash',.35)}
  play16(M.next,M.step);M.step++;M.next=M.anchor+M.step*spb()/4}
 bus.lp.frequency.setTargetAtTime(M.tone,now,.1)}
// Each song runs 16 bars of riff and lead, a 4-bar half-time breakdown, then a 4-bar build.
const part=bar=>M.lvl<3?0:bar%24<16?0:bar%24<20?1:2;
const chordAt=(s,bar)=>part(bar)===1?[0,0,0,1][bar%4]*5:+s.prog[bar%s.prog.length];
const HIRA=n=>[0,1,2,4,5][n%5]+7*(n/5|0),KOTO=['9...8.7.5...7.8.','9...a.c.9..9.a.c','e...c.a.9...7.8.','a.9.8.7.5......5'],TAIKO='x..x..x...x.x...';
const DROP=['X..x..X.x..XX...','X..x..X.xxxxX...'],DK=['x..x..x.x..xx...','x..x..x.xxxxx...'];
function play16(t,st){
 const s=SONGS[M.song],bar=st>>4,p=st&15,q=spb()/4,L=M.lvl,c=chordAt(s,bar),n=s.bars.length,S=part(bar),low=s.key>42?-12:0,again=(bar/n|0)%2;
 const kp=S===1?DK[bar%2]:S===2?(bar%4<2?'x...x...x...x...':bar%4===2?'x.x.x.x.x.x.x.x.':'xxxxxxxxxxxx....'):s.k,kick=L>=2?kp[p]==='x':L===1&&p%4===0;
 if(kick){hitBuf(t,'kick',.75);const g=bus.syn.gain;g.setValueAtTime(.4,t);g.linearRampToValueAtTime(1,t+Math.min(.11,q*1.6))}
 if(p===0)for(const d of[0,2,4])note(t,deg(s,c+d)+12,q*15.5,'str',S===2?.075:.05);
 const rf=s.riffs[bar%2][p];if(rf!=='.'&&S!==1)note(t,deg(s,c+parseInt(rf,36))+(s.key<43?24:12),q*.85,'riff',L<2?.1:L===2?.17:S===2?.19:.14);
 if(L>=2){
  if(S===1?p===8:S===2?(bar%4<2?p%4===0:bar%4===2?p%2===0:p<12):p===4||p===12)hitBuf(t,'snare',S===2?.3+.02*(bar%4*16+p)/4:.62);
  if(S===0&&bar%8===7&&p>=12)hitBuf(t,'tom',.55,1.5-(p-12)*.2);
  if(S===1){if(p%4===0)hitBuf(t,'china',p?.14:.3);if(TAIKO[p]==='x')hitBuf(t,'tom',p?.4:.6,.62)}else if(p%2===0)hitBuf(t,p%4===2?'ohat':'hat',p%4===2?.17:.22);
  if(S===2&&bar%4===2&&p===0)play(t,BUF.rise,.32,bus.lp,1/(q*32/2));
  const cp=S===1?DROP[bar%2]:S===2?'X...X...X...X...':s.chug,h=cp[p];
  if(h==='x'){note(t,deg(s,c)+low,q*.7,'chug',.3,bus.lp);note(t,deg(s,c)+low-(s.key+low>35?0:0),q*.8,'bass',.2,bus.lp)}
  if(h==='X'){let e=1;while(p+e<16&&cp[p+e]==='.')e++;note(t,deg(s,c)+low,q*e*.95,'open',.26,bus.lp);note(t,deg(s,c)+low,q*e*.95,'bass',.24,bus.lp)}}
 else if(p%2===0)note(t,deg(s,c)+low,q*1.6,'bass',.17,bus.lp);
 if(L<3||S===2)if('x.xx.xxxx.xx.xx.'[p]==='x')note(t,deg(s,c)+low+(p%8===3||p===14?12:0),q*.8,'acid',L<3?.15:.1,bus.lp);
 if(L>=2&&S===0&&bar%4===3&&p>=8)note(t,deg(s,HIRA(14-(p-8)))+12,q*1.8,'koto',.13);
 if(L>=3&&S!==1)for(const o of s.bars[bar%n])if(o.p===p&&o.d!==null&&!(S===2&&bar%4===3)){note(t,deg(s,o.d)+12,q*o.l*.94,'lead',.2);if(L>=4||again)note(t,deg(s,o.d-2)+12,q*o.l*.94,'harm',.1)}
 // the drop: growling bass answers the guitars, and in Overdrive it never lets up
 if(L>=3&&S===1&&p%8===0)note(t,deg(s,c)+low+(p&&bar%2?12:0),q*7.6,'open',.3,bus.lp,q*[4,2.667,2,1.333][(bar%2)*2+(p?1:0)]);
 else if(L>=4&&fever&&p%8===0)note(t,deg(s,c)+low,q*7.6,'open',.2,bus.lp,q*(p?2.667:4));
 if(S===1){const k=KOTO[bar%4][p];if(k!=='.')note(t,deg(s,HIRA(parseInt(k,36)))+12,q*3,'koto',.26)}}
// Position in beats, for anything on screen that moves with the music.
function beat(){if(!ac||ac.state!=='running')return performance.now()/1000*2.8;return(ac.currentTime-(ac.outputLatency||0)-M.anchor)/spb()+64}
function listen(){const on=ac&&ac.state==='running'&&opt.music;if(on)bus.an.getByteFrequencyData(bus.bins);const T=performance.now()/1000;for(let i=0;i<32;i++){const v=on?bus.bins[i+1]/255:.3+.25*Math.sin(T*2+i*.8)*Math.sin(T*.7+i*.3);M.spec[i]+=(v-M.spec[i])*.4}}

/* ---- Effects ---- */
// On the title the game plays itself in silence; only the title's own noises (loud) are let through.
let loud=false;const canS=()=>ac&&ac.state==='running'&&opt.sfx&&(!G.demo||mode==='kit'||loud||prize&&prize.t<1);
// One sound = a list of [divider, volume 0-15] frames. Pitches come from dividing one clock, as on the 2600.
function tia(w,seq,gain=.2,fr=1/30){if(!canS())return;const t=ac.currentTime,s=ac.createBufferSource(),g=ac.createGain();s.buffer=BUF[w];s.loop=true;seq.forEach(([d,v],i)=>{const f=31440/d/(w==='p9'?2:16);s.playbackRate.setValueAtTime(clamp(f*(w==='sq'?32:w==='p4'?60:32)/22050,.02,40),t+i*fr);g.gain.setValueAtTime(v/15*gain,t+i*fr)});s.connect(g);g.connect(bus.sfx);s.start(t);s.stop(t+seq.length*fr)}
const slots=new Map;
function snap(i,name,v=.14,len=.12,grid=8){ // next 32nd note, i climbs the chord
 if(!canS())return;const q=spb()/grid,now=ac.currentTime,k=Math.ceil((now+.004-M.anchor)/q),t=M.anchor+k*q,id=Math.round(t*1000);
 const c=slots.get(id)||0;if(c>2)return;slots.set(id,c+1);if(slots.size>60)for(const z of slots.keys()){slots.delete(z);if(slots.size<20)break}
 const s=SONGS[M.song],bar=Math.max(0,Math.floor(k/grid/4)),d=chordAt(s,bar)+[0,2,4][i%3]+7*(i/3|0);
 note(Math.max(t,now),deg(s,d)+24,len,name||s.hit,v,bus.sfx);note(Math.max(t,now),deg(s,d)+24,len,name||s.hit,v*.5,bus.echo)}
const run=(a,b,n,v=12)=>Array.from({length:n},(_,i)=>[Math.round(a+(b-a)*i/(n-1)),Math.ceil(v*(1-i/n))]);
const sfx={
 strike(){tia('p9',run(1,9,7,14),.22,1/60);tia('p4',run(1,5,5,11),.12,1/60);snap(4,'harm',.2,.08)},
 crit(){tia('p9',[[2,15],[1,13],[4,9],[2,6],[6,3]],.2,1/60);tia('sq',run(2,5,6,12),.09,1/60);snap(8,'glass',.18,.2)},
 edge(){tia('sq',[[3,8],[2,8],[2,3]],.07)},
 plank(){tia('sq',[[18,12],[18,8],[18,3]],.16);snap(0,'bass',.2,.1)},
 wall(){tia('sq',[[9,9],[9,4]],.1)},
 hit(b){tia('p4',[[b.kind==='boss'?7:4,11],[b.kind==='boss'?9:5,6]],.13);snap(1+(combo&1),null,.08)},
 brk(b){const r=clamp(b.row||0,0,8);tia('sq',[[4+r,13],[4+r,10],[4+r,5]],.13);snap(Math.min(11,2+(8-r>>2)+(combo/2|0)),null,.17)},
 iron(){tia('sq',[[3,9],[5,4]],.07)},
 boom(){tia('p9',run(3,28,14,15),.32)},
 blaze(){tia('p9',[...run(14,2,7,15),...run(2,12,16,13)],.36,1/60);tia('p4',run(16,4,9,11),.17,1/60);snap(5,'harm',.28,.22)},
 smash(){tia('p4',run(3,14,7,14),.2,1/60);tia('sq',run(11,3,6,12),.12,1/60);snap(0,'bass',.24,.1)},
 shot(){tia('sq',run(4,13,7,10),.09,1/60)},
 score(){tia('p9',run(3,20,10,15),.28);for(let i=0;i<3;i++)setTimeout(()=>snap(5+i*2,'harm',.24,.12),i*45)},
 beam(){tia('p9',[...run(20,3,9,9),...Array.from({length:34},(_,i)=>[2+i%3,i>26?14-(i-26)*1.6|0:14])],.32);tia('sq',[...run(31,6,9,9),...Array.from({length:32},(_,i)=>[5+(i%4),i>24?11-(i-24)|0:11])],.13)},
 sun(){tia('sq',run(31,5,30,11).map(([d],i)=>[d+(i&1),3+i*.3|0]),.15);for(let i=0;i<8;i++)setTimeout(()=>snap(i,'glass',.2,.2),i*110)},
 nova(){tia('p9',run(1,31,46,15),.44,1/24);tia('p4',run(4,31,46,14),.24,1/24)},
 grape(){tia('p9',[[4,15],[8,15],[13,12],[19,8],[26,4]],.4);tia('p4',run(6,24,6,14),.2)},
 hole(){tia('sq',run(5,31,60,10),.14);tia('p9',run(16,31,60,10),.24)},
 wave(){tia('p9',run(1,13,14,14),.28);tia('sq',run(3,16,12,11),.1);snap(6,'harm',.24,.3)},
 ready(){snap(4,'bell',.22,.2);setTimeout(()=>snap(9,'bell',.22,.2),90)},
 net(){tia('sq',run(20,5,8,12),.16);snap(3)},
 on(){tia('sq',[[16,12],[8,12],[12,12],[6,12],[8,12],[4,12],[4,8],[4,4]],.14);snap(6,'harm',.3,.3)},
 mod(){tia('p9',run(20,3,12,12),.18);for(let i=0;i<7;i++)setTimeout(()=>snap([0,2,4,5,7,9,11][i],'lead',.24,i>5?.5:.14),i*62)},
 tick(){tia('sq',[[10,10],[10,4]],.1)},
 no(){tia('p4',[[12,12],[12,0],[12,12],[12,6]],.16)},
 toss(){tia('sq',run(6,26,8,11),.12)},
 crack(){tia('p4',run(4,16,9,14),.2)},
 launch(){tia('sq',run(24,6,7,12),.14)},
 lose(){tia('p9',run(2,31,30,15),.4,1/26);tia('sq',run(5,31,22,14),.2,1/24);tia('p4',run(6,31,22,9),.12,1/24)},
 clear(){for(let i=0;i<9;i++)setTimeout(()=>snap(i,'bell',.2,.2),i*75);tia('sq',run(14,3,10,10),.1)},
 // three rising whoops over a low growl
 siren(){const w=(a,b,v)=>Array.from({length:66},(_,i)=>{const q=i%22;return[Math.round(a+(b-a)*q/18),q<19?v:0]});tia('sq',w(23,11,13),.17,1/52);tia('p4',w(12,6,9),.12,1/52);tia('p9',w(30,24,10),.16,1/52)},
 slam(){tia('p9',[[3,15],[2,15],[2,13],...run(4,31,34,14)],.42,1/30);tia('sq',run(2,9,7,14),.2,1/60);for(let i=0;i<4;i++)setTimeout(()=>{loud=true;snap(i*2,'harm',.3,.3);loud=false},i*70)},
 zap(){tia('p9',Array.from({length:14},(_,i)=>[1+(i*7%5),14-i]),.2,1/60);tia('p4',Array.from({length:9},(_,i)=>[2+(i*5%7),11-i]),.09,1/60)},
 fever(){tia('p9',run(30,2,16,11),.16);for(let i=0;i<6;i++)setTimeout(()=>snap(4+i,'harm',.25,.15),i*50)},
 ship(){tia('p9',run(2,31,44,15),.4,1/22);tia('p4',run(3,31,44,13),.2,1/22)},
 // the newer weapons
 volt(){tia('p9',Array.from({length:22},(_,i)=>[1+(i*7%6),i%5===4?2:15-i*.5|0]),.3,1/60);tia('sq',Array.from({length:18},(_,i)=>[3+(i*11%9),13-i*.6|0]),.12,1/60)},
 drake(){tia('p9',Array.from({length:44},(_,i)=>[Math.round(9+Math.sin(i*.7)*4+i*.35),i<6?i*2+3:15-(i-6)*.35|0]),.34);tia('p4',Array.from({length:40},(_,i)=>[Math.round(13+Math.sin(i*.9)*3),13-i*.3|0]),.2);snap(0,'harm',.26,.5)},
 saw(){tia('p4',Array.from({length:50},(_,i)=>[2+(i&1),i<10?i+3:13-(i-10)*.3|0]),.13,1/60);tia('sq',Array.from({length:50},(_,i)=>[4+(i%3),i<10?i+2:11-(i-10)*.25|0]),.09,1/60)},
 twin(){tia('sq',run(26,5,10,10),.1,1/60);tia('p9',run(6,2,10,9),.14,1/60);snap(5,'glass',.24,.3);setTimeout(()=>snap(7,'glass',.18,.3),90)},
 zip(){tia('p9',[[1,11],[2,9],[1,7],[3,5],[2,3]],.13,1/60)},
 mix(){tia('p9',[...run(24,2,12,12),[1,15],[1,15],[2,15],...run(4,31,26,15)],.42,1/34);tia('sq',[...run(31,7,12,11),[4,14],[4,14],[3,14],...run(5,22,18,13)],.18,1/34);for(let i=0;i<4;i++)setTimeout(()=>snap([0,4,7,9][i],'harm',.3,.4),330+i*60)},
 clank(i=0){tia('sq',[[3+i%4,12],[6+i%3,7],[3+i%4,3]],.1,1/60);tia('p4',[[2,9],[3,4]],.1,1/60)},
 pop(){tia('p9',run(2,14,6,12),.16,1/60)},
 bees(){tia('p4',Array.from({length:32},(_,i)=>[4+(i*5%3),10-i*.28|0]),.12,1/60)},
 goo(){tia('sq',Array.from({length:12},(_,i)=>[Math.round(22+Math.sin(i*1.9)*8),12-i]),.17,1/40);tia('p4',run(20,30,9,8),.1)},
 tide(){tia('p9',[...run(20,4,14,12),...run(4,20,14,12)],.26,1/40)},
 hack(){tia('sq',Array.from({length:22},(_,i)=>[2+(i*i*7%23),12-i*.45|0]),.13,1/45)},
 // the wall: a brick changes hands, its guns, a shot stopped, the push, and the end of the line
 take(mine){tia('sq',mine?[[14,11],[9,12],[6,9]]:[[9,11],[15,12],[22,8]],.12,1/45);if(mine)snap(3,'glass',.12,.1)},
 pew(mine){tia('sq',mine?run(9,3,5,8):run(6,15,5,8),.07,1/60)},
 block(){tia('p4',[[2,10],[4,6],[3,3]],.1,1/60)},
 grind(k=0){tia('p9',Array.from({length:16},(_,i)=>[22+(i*7%9)-k*8|0,13-Math.abs(i-7)|0]),.16+.2*k,1/34);tia('p4',Array.from({length:12},(_,i)=>[28-(i%3)*4,8-(i>>1)]),.08+.08*k,1/34)},
 crush(){tia('p9',[[1,15],[2,15],[5,15],...run(8,31,34,15)],.5,1/30);tia('sq',run(9,31,16,14),.26,1/40);tia('p4',run(3,24,26,13),.2,1/34);for(let i=0;i<3;i++)snap(i*2,'harm',.3,.35)},
 // the kaiju
 step(v=.3){tia('p9',[[31,15],[31,10],[31,6],[31,3]],v)},
 stomp(){tia('p9',[[8,15],[20,15],[28,15],...run(31,31,16,14)],.5);tia('sq',run(24,31,10,14),.3)},
 roar(k=0){const b=KAIJU[k].roar,n=62;tia('p9',Array.from({length:n},(_,i)=>[Math.max(1,b+i*.16+Math.sin(i*1.1)*(1+b*.18)),i<5?i*3:15*(1-Math.pow(i/n,3))|0]),.5);tia('p4',Array.from({length:n},(_,i)=>[b*2.2+i*.3+Math.sin(i*.8)*2,i<5?i*3:13*(1-i/n)|0]),.3);tia('sq',Array.from({length:n-14},(_,i)=>[9+b+i*.35+Math.sin(i*2.3)*1.6,11*(1-i/(n-14))|0]),.14)},
 charge(s=1){tia('sq',run(30,6,s*30|0,9).map(([d],i)=>[d+(i&1)*2,4+i*.25|0]),.11);tia('p9',run(30,12,s*30|0,9).map(([d],i)=>[d,2+i*.22|0]),.15)},
 lash(){tia('p9',[[1,15],[2,15],[1,13],...run(3,24,12,13)],.34,1/45);tia('p4',run(3,12,9,13),.18,1/45)},
 breath(){tia('p9',Array.from({length:32},(_,i)=>[3+(i%4),i>22?14-(i-22)*1.4|0:15]),.44);tia('sq',Array.from({length:32},(_,i)=>[14+(i%3)*2,i>22?11-(i-22)|0:12]),.17)},
 relic(){for(let i=0;i<5;i++)setTimeout(()=>snap(2+i,'glass',.2,.2),i*80)}};
