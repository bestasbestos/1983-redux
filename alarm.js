// Losing a heart shakes the whole screen, menus and all. On the last one the cockpit panics: siren, hazard stripes,
// a wall of warning cells and a red light that keeps turning until there is a heart to spare.
// k: how far the alarm is up. p: the turning light, 0 to 1, a little over once a second. t: time since it went off.
let quake=0,flash=0;
const panic=[0,1].map(()=>({on:false,k:0,p:0,c:0,t:0,rung:false}));
function jolt(a){quake=Math.max(quake,a);flash=a;shake=Math.max(shake,.5*a)}
// While the warning fills the screen the match holds its breath, then picks its speed back up.
const halted=()=>mode==='play'&&!versus&&!arrive&&!clearT&&panic.some(S=>S.on&&S.t<(duo?.95:1.35));
function alarmTick(dt){
 const app=$('app');
 if(quake>0){quake=calm?0:Math.max(0,quake-dt*1.6);const a=Math.pow(quake,1.4)*24,r=()=>(Math.random()-.5)*2*a,X=r(),y=r();
  app.style.transform=quake?`translate(${X.toFixed(1)}px,${y.toFixed(1)}px) rotate(${((Math.random()-.5)*a*.12).toFixed(2)}deg)`:'';bg.style.transform=quake?`translate(${(-X*.5).toFixed(1)}px,${(-y*.5).toFixed(1)}px) scale(1.06)`:''}
 flash=Math.max(0,flash-dt*4);
 const seen=!G.demo&&(mode==='play'||mode==='pause');
 panic.forEach((S,i)=>{
  const low=seen&&(duo?duo.s[i].hp<=25&&!duo.s[i].out&&!clearT:!i&&G.lives===1);
  if(low!==S.on){S.on=low;S.t=0;S.rung=false;if(low)S.c=0;(duo?$('d'+i):app).classList.toggle('alarm',low);if(!low)for(const e of[app,$('d'+i)])e.classList.remove('alarm')}
  S.k+=((low?1:0)-S.k)*Math.min(1,dt*7);if(!low&&S.k<.01){S.k=0;return}
  S.c+=dt;S.p=calm?.6:Math.pow(.5-.5*Math.cos(S.c*TAU*1.15),1.5);
  if(low&&mode==='play'&&!versus&&!arrive&&S.t<9){if(!S.rung){S.rung=true;sfx.siren();buzz([140,80,140,80,140])}S.t+=dt}
  (duo?$('d'+i):app).style.setProperty('--al',S.p.toFixed(2))})}

const RED='#ff2012',DRED='#5c0a08';
// Diagonal red and black stripes, w by h, slid along by o.
function hazard(g,X,y,w,h,o,side){
 const c=spr('hz'+side,()=>{const c=can(side?8:32,side?32:8),q=c.getContext('2d');for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)bx(q,i,j,1,1,(i+j&15)<8?RED:'#12020a');return c});
 g.save();g.beginPath();g.rect(X,y,w,h);g.clip();o=((o|0)%16+16)%16;if(side)for(let j=y-16+o;j<y+h;j+=32)g.drawImage(c,X,j);else for(let i=X-16+o;i<X+w;i+=32)for(let j=y;j<y+h;j+=8)g.drawImage(c,i,j);g.restore()}
// One six-sided warning cell; every third one carries the word for "warning".
const cell=(r,n)=>spr('hex'+r+n,()=>{const c=can(r*2+2,r*2+2),q=c.getContext('2d'),m=r+1,at=(k,i)=>[m+Math.cos(i*Math.PI/3)*k,m+Math.sin(i*Math.PI/3)*k],p=(k,col)=>pl(q,col,...[0,1,2,3,4,5].flatMap(i=>at(k,i)));
 p(r,RED);p(r-1.6,'#1c0308');p(r-4,n?'#7c0e0a':'#3c0608');if(n===1){q.fillStyle='#ffb0a0';q.textAlign='center';q.textBaseline='middle';q.font='14px DotGothic16';q.fillText('警告',m,m+1)}return c});
// The alarm for one player, drawn from the row y0 down to the edge they sit at.
function alarmSide(g,w,h,S,y0,half){
 const k=S.k,p=S.p,T=calm?0:time,t=S.t;if(k<=0)return;
 g.fillStyle=RED;for(let i=0;i<9;i++){const n=(9-i)*4;g.globalAlpha=k*(.03+.075*p);g.fillRect(0,y0,n,h-y0);g.fillRect(w-n,y0,n,h-y0);g.fillRect(n,h-n,w-n*2,n);if(!half)g.fillRect(n,y0,w-n*2,n)}
 g.globalAlpha=k*(.55+.45*p);hazard(g,0,y0,7,h-y0,T*26,1);hazard(g,w-7,y0,7,h-y0,-T*26,1);
 // corner brackets, closing in on the light's beat
 const e=12+(1-p)*5|0;for(const[a,b,s,u]of[[e,h-e,1,-1],[w-e,h-e,-1,-1],...(half?[]:[[e,y0+e+4,1,1],[w-e,y0+e+4,-1,1]])]){bx(g,s>0?a:a-15,u>0?b:b-2,15,2,RED);bx(g,s>0?a:a-2,u>0?b:b-15,2,15,RED)}
 g.globalAlpha=1;
 const end=half?.95:1.35,z=clamp((t-end)/.18,0,1),o=clamp(t/.09,0,1)*(1-z);if(!S.on||t<=0||z>=1)return;
 const cy=half?y0+24:h*.5;
 if(!half){
  g.globalAlpha=.5*o;bx(g,0,8,w,h-8,'#140206');g.globalAlpha=1;
  const r=23,sx=r*1.56,sy=r*1.8;for(let i=-1;i<w/sx+1;i++)for(let j=-1;j<h/sy+1;j++){const X=i*sx+4,y=j*sy+(i&1?sy/2:0),d=Math.hypot(X-w/2,y-cy)/h,a=t-d*.42,b=t-end+.1-d*.3;if(a<0||b>0)continue;const n=((i*5+j*3)%3+3)%3;if(a>.07&&n===2&&(i*7+j*11)%4)continue;g.globalAlpha=(a<.06?1:.62+.3*p)*o;g.drawImage(cell(r,a<.06?2:n===1?1:0),X-r|0,y-r|0)}
  g.globalAlpha=1}
 const m=(half?15:27)*o,q=half?5:8;bx(g,0,cy-m-q|0,w,(m+q)*2|0,'#0a0106');hazard(g,0,cy-m-q|0,w,q,T*46,0);hazard(g,0,cy+m|0,w,q,-T*46,0);bx(g,0,cy-m|0,w,1,RED);bx(g,0,cy+m-1|0,w,1,RED);
 g.save();g.beginPath();g.rect(0,cy-m+1,w,m*2-2);g.clip();g.textAlign='center';g.textBaseline='middle';
 const s=half?34:58,X=w/2+(1-clamp(t/.16,0,1))*w*.7;g.font=`${s}px "Jersey 25",Impact,sans-serif`;const f=Math.min(1.5,(w-(half?120:36))/g.measureText('WARNING').width),y=half?cy+1:cy-6;
 for(const[a,c]of[[3,DRED],[0,t<.2?'#ffffff':p>.4?RED:'#c01408']]){g.save();g.translate(X+a|0,y+a*.7|0);g.scale(f,1);g.fillStyle=c;g.fillText('WARNING',0,0);g.restore()}
 if(half)for(const u of[-1,1]){g.font='15px DotGothic16';g.fillStyle=RED;g.fillText('警告',w/2+u*(w/2-28),cy+1)}
 else{bx(g,0,cy+14|0,w,12,RED);g.font='15px "Jersey 25",Impact,sans-serif';g.fillStyle='#12020a';for(let i=-3;i<4;i++)g.fillText('LAST HEART',w/2+i*84-(T*30%84),cy+20.5|0)}
 g.restore()}
function alarmDraw(g,w,h){
 if(flash>0){g.globalAlpha=flash*(calm?.25:.5);bx(g,0,0,w,h,RED);g.globalAlpha=1}
 if(!duo){alarmSide(g,w,h,panic[0],8,false);return}
 for(const i of[0,1]){g.save();if(i){g.translate(w,h);g.scale(-1,-1)}alarmSide(g,w,h-(duo?8:0),panic[i],h>>1,true);g.restore()}}
