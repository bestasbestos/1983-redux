/* ---- Neon signs: every menu is one ---- */
// The tubes are drawn on a canvas behind a menu's text, on the game's pixel grid. Each is a sprite of dead glass and a sprite of light,
// so a frame only has to lay the light over the glass as strongly as the tube burns.
const NEON={px:1,pad:30,at:0,l:[]},GLASS='#3a3568',PANEL='#0b0524';
const hexMix=(a,b,t)=>'#'+mix(rgb(a),rgb(b),t).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
// An outline with the top right and bottom left corners cut, leaning by k units per unit of height.
const cutOut=(x,y,w,h,c,k=0)=>[[x,y],[x+w-c,y],[x+w,y+c],[x+w,y+h],[x+c,y+h],[x,y+h-c]].map(([a,b])=>[a-(b-y-h/2)*k,b]);
// A line of square pixels, z wide.
function bend1(g,p,z,k){g.fillStyle=k;const o=z>>1;for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[c,d]=p[i],n=Math.max(Math.abs(c-a),Math.abs(d-b),1)|0;for(let j=0;j<=n;j++)g.fillRect(Math.round(a+(c-a)*j/n)-o,Math.round(b+(d-b)*j/n)-o,z,z)}}
const trace=(g,p,shut)=>{g.beginPath();for(const[a,b]of p)g.lineTo(a,b);if(shut)g.closePath()};
// p: the tube's path. fill: the panel it lights up. z: how thick the glass is.
function glassOf(w,h,p,c,{fill,z=3,shut=1,back}){
 const off=can(w,h),on=can(w,h),a=off.getContext('2d'),b=on.getContext('2d'),q=shut?[...p,p[0]]:p,pale=hexMix(c,'#ffffff',.72);
 if(back){a.fillStyle=back;trace(a,p,1);a.fill()}
 bend1(a,q.map(([u,v])=>[u+1,v+2]),z,'#04010e');bend1(a,q,z,hexMix(c,'#241c52',.74));bend1(a,q.map(([u,v])=>[u,v-1]),1,hexMix(c,'#8a86b8',.6));
 if(fill){b.save();trace(b,p,1);b.clip();b.globalAlpha=fill;b.fillStyle=c;b.fillRect(0,0,w,h);b.restore()}
 b.lineJoin='round';b.strokeStyle=c;for(const[l,o]of[[24,.05],[17,.07],[11,.11],[7,.2]]){b.globalAlpha=o;b.lineWidth=l;trace(b,p,shut);b.stroke()}
 b.globalAlpha=1;bend1(b,q,z+1,c);bend1(b,q,z-1||1,pale);if(z>2)bend1(b,q,1,'#ffffff');return[off,on]}
// What each kind of thing on a menu looks like as a sign.
const FIT=[['.kit>button,.ups button','tile'],['.kit>div','dead'],['.cards button','card'],['.go','go'],['.mixn.set','combo'],['.chips li','chip']];
function neonWire(){
 NEON.dirty=0;NEON.l=[];const ov=$('ov');if(ov.hidden)return;const dpr=devicePixelRatio||1,u=NEON.px=Math.max(1,Math.round(1.34*dpr))/dpr,M=NEON.pad;
 for(const box of ov.querySelectorAll('.box,.half')){
  let c=box.querySelector(':scope>.neon');if(!c){c=document.createElement('canvas');c.className='neon';c.setAttribute('aria-hidden','true');box.prepend(c)}
  const framed=box.matches('.box')&&!ov.matches('.title,.prize'),bw=box.offsetWidth,bh=box.offsetHeight,up=framed?Math.max(M,Math.min(box.offsetTop,260)):M,side=ov.matches('.split')?0:clamp(ov.clientWidth-box.offsetLeft-bw,4,M),w=Math.floor((bw+M+side)/u),low=ov.matches('.split')?0:clamp(ov.clientHeight-box.offsetTop-bh,4,M),h=Math.ceil((bh+low+up)/u);
  c.width=w;c.height=h;Object.assign(c.style,{left:-M+'px',top:-up+'px',width:w*u+'px',height:h*u+'px'});
  const S={c,g:c.getContext('2d'),t:box.neonT??=0,box,tubes:[],w,h},X=v=>Math.round((v+M)/u),Y=v=>Math.round((v+up)/u),me=box.matches('.h1');
  if(framed){
   // the sign itself: a dark steel sheet on two cables, with a blue tube round one half and a purple one round the other
   const a=X(0),b=Y(0),e=X(bw)-a,f=Y(bh)-b,k=13,p=cutOut(a+3,b+3,e-6,f-6,k-1),base=can(w,h),g=base.getContext('2d');
   for(const q of[.17,.83]){const v=Math.round(a+e*q);bx(g,v-1,0,3,b+4,'#04010e');bx(g,v,0,1,b+4,'#5a5690');bx(g,v-4,b-3,9,5,'#04010e');bx(g,v-3,b-2,7,3,'#6a66a0')}
   g.fillStyle='#04010e';trace(g,cutOut(a-1,b-1,e+2,f+2,k),1);g.fill();g.fillStyle='#241c52';trace(g,cutOut(a,b,e,f,k),1);g.fill();g.fillStyle=PANEL;trace(g,cutOut(a+1,b+1,e-2,f-2,k),1);g.fill();
   g.save();trace(g,cutOut(a+1,b+1,e-2,f-2,k),1);g.clip();for(let j=b+2;j<b+f;j+=3)bx(g,a,j,e,1,'#120a34');g.restore();
   for(const[q,v]of[[a+10,b+10],[a+e-11,b+f-11]]){bx(g,q-1,v-1,4,4,'#04010e');bx(g,q-1,v-1,3,3,'#4a4684');bx(g,q-1,v-1,1,1,'#a8a4dc')}
   S.base=base;const[A,B,C,D,E,F]=p,q=(s,t,o)=>[s[0]+(t[0]-s[0])*o,s[1]+(t[1]-s[1])*o];
   S.tubes.push({k:'frame',c:BLUE,s:glassOf(w,h,[q(A,B,.62),A,F,E,q(E,D,.3)],BLUE,{shut:0,z:4}),x:0,y:0,at:0},{k:'frame',c:LILA,s:glassOf(w,h,[q(A,B,.66),B,C,D,q(E,D,.34)],LILA,{shut:0,z:4}),x:0,y:0,at:.14})}
  let n=0;for(const[sel,k]of FIT)for(const el of box.querySelectorAll(sel)){
   const st=getComputedStyle(el),l=el.offsetLeft,t=el.offsetTop,ew=el.offsetWidth,eh=el.offsetHeight;if(!ew||el.closest('.top')&&k!=='go')continue;
   const col=(st.getPropertyValue('--c')||'').trim(),two=(st.getPropertyValue('--c2')||'').trim(),main=me?LILA:BLUE,color=k==='dead'?GLASS:k==='card'?el.matches('.rare')?'#ff9a40':n&1?LILA:BLUE:k==='go'?main:col||main,m=14,lean=k==='go'||k==='chip'?.176:0;
   const x0=X(l)-m,y0=Y(t)-m,iw=X(l+ew)-X(l),ih=Y(t+eh)-Y(t),p=cutOut(m+1,m+1,iw-3,ih-3,Math.min(8,ih>>2),lean),W2=iw+m*2,H2=ih+m*2,key=['neon',k,color,two,iw,ih].join();
   const s=spr(key,()=>{const opt={tile:{fill:.2,z:3,back:'#150c3a'},dead:{z:2,back:'#0e0730'},card:{fill:.13,z:3,back:'#150c3a'},go:{fill:.16,z:3,back:'#0b0524e8'},combo:{fill:.16,z:2,back:'#150c3a'},chip:{fill:.14,z:2,back:'#150c3a'}}[k],a=glassOf(W2,H2,p,color,opt);if(!two)return a;
    const b=glassOf(W2,H2,p,two,opt);return a.map((c,i)=>{const g=c.getContext('2d');g.save();g.beginPath();g.moveTo(W2*.55,0);g.lineTo(W2,0);g.lineTo(W2,H2);g.lineTo(W2*.45,H2);g.clip();g.clearRect(0,0,W2,H2);g.drawImage(b[i],0,0);g.restore();return c})});
   
   // a tile that has just been picked strikes afresh
   const id=el.dataset.k||el.dataset.c,was=box.neonOn,on=el.matches('.on,.nu');S.tubes.push({k,el,c:color,s,x:x0,y:y0,at:id&&was&&on&&!was.has(id)?S.t:was?0:.2+n*.045});n++}
  box.neonOn=new Set([...box.querySelectorAll('.on,.nu')].map(e=>e.dataset.k||e.dataset.c));
  NEON.l.push(S)}
}
// How hard a tube burns, 0 to about 1. b: the beat. Every beat swells it a little; now and then one tube loses its grip for a moment.
const hovers=matchMedia('(hover:hover)').matches;
const usual=T=>{const el=T.el,hot=el&&(document.activeElement===el||el.matches('.set')||hovers&&el.matches(':hover'));return T.k==='dead'?.06:T.k==='card'?hot?1:.66:T.k==='go'?hot?1:.42:T.k==='tile'?el.matches('.on,.nu')?1:.2:.88};
function burnAt(T,t,b,i,n){
 const u0=usual(T);if(calm)return u0;const f=b-Math.floor(b),bar=Math.floor(b/4),k=b%4,r=(a,c)=>{const q=Math.sin(a*127.1+c*311.7)*43758.5453;return q-Math.floor(q)};
 let v=u0*(.8+.28*Math.exp(-f*4.2)*(Math.floor(b)&1?1:.7));
 // striking: a tube catches, drops out and catches again
 const s=t-T.at;if(s<0)return 0;if(s<.3)v*=s<.05?.9:s<.11?.06:s<.16?.7:s<.22?.15:1;
 // one bar in two, one tube stutters on the beat; now and then a dead one twitches
 if(T.k==='dead')return r(bar,i+9)<.12&&k>2&&k<2.5?k<2.12?.5:k<2.2?.05:k<2.34?.34:.1:v;
 if(!(bar&1)&&Math.floor(r(bar,3)*n)===i){const u=k-(r(bar,5)*3|0);if(u>=0&&u<.8)v*=u<.1?.12:u<.24?.95:u<.36?.2:u<.5?.7:u<.6?.3:1}
 return v}
function neonTick(dt){
 if(NEON.dirty)neonWire();if(!NEON.l.length)return;const b=beat();
 for(const S of NEON.l){
  if(!S.c.isConnected){NEON.l=[];return}S.t=S.box.neonT+=dt;const g=S.g;g.clearRect(0,0,S.w,S.h);if(S.base)g.drawImage(S.base,0,0);
  S.tubes.forEach((T,i)=>{const v=burnAt(T,S.t,b,i,S.tubes.length);g.globalAlpha=1;g.drawImage(T.s[0],T.x,T.y);if(v>.02){g.globalAlpha=Math.min(1,v);g.drawImage(T.s[1],T.x,T.y)}
   // the lettering inside is on the same circuit
   if(T.el&&T.k!=='dead'){const o=v<usual(T)*.4?.4:1;if(o!==T.o){T.o=o;T.el.style.opacity=o===1?'':o}}});
  g.globalAlpha=1}}
// Headings hang on the same circuit: they swell with the beat, and one letter at a time is about to go.
function neonWord(q,c,o){
 const z=34,W0=word(o.s,z,o.p,1),x0=Math.round(c.width/2-W0.width/2),y0=Math.round(z*.95-W0.height/2),b=beat(),f=b-Math.floor(b),bar=Math.floor(b/4),r=(a,k)=>{const v=Math.sin(a*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
 q.drawImage(W0,x0,y0);q.globalCompositeOperation='lighter';q.globalAlpha=.34*Math.exp(-f*4.2)*(Math.floor(b)&1?1:.6);q.drawImage(W0,x0,y0);q.globalAlpha=1;q.globalCompositeOperation='source-over';
 if(!(bar&1))return;const u=b%4-(r(bar,2)*3|0);if(u<0||u>.85)return;const v=u<.12?.12:u<.26?.9:u<.4?.15:u<.55?.6:u<.68?.25:1;if(v===1)return;
 const L=swipesOf(o.s,z),l=[];let X=c.width/2-L.w/2;for(const ch of o.s){const w=ch===' '?z*.42:((CUTS[ch]||CUTS['-'])[0]+.2)*z;if(ch!==' ')l.push([X,w]);X+=w}const[a,w]=l[r(bar,7)*l.length|0],e=c.height;
 q.save();q.beginPath();for(const[i,j]of[[a+z*.16,0],[a+w+z*.16,0],[a+w-z*.12,e],[a-z*.12,e]])q.lineTo(i,j);q.clip();q.clearRect(0,0,c.width,e);q.globalAlpha=.2+.8*v;q.drawImage(W0,x0,y0);q.restore()}

/* ---- Notices: a cut across the top of the screen ---- */
// A blade opens a slit, blue fire along its lip; what happened slams in, rides the beat, and is cut in two.
let cutNote=null;
const HEART=REL.heart.p,TOWN='M2 21H22M3 21V11H8V21M8 21V4H14V21M14 21V13H20V21M11 8V9M17 16V17',CLAW='M5 3C6 10 5 15 2 21M12 2C13 10 12 16 9 22M19 3C20 10 19 15 16 21';
function notice(t,o={}){cutNote=t?{c:BLUE,h:t,p:CLAW,hold:2.3,...o,t:0}:null;$('said').textContent=t;$('say').hidden=!t}
function hush1(){cutNote=null;$('say').hidden=true}
const glyphs=(s,k,px=25,f='"Jersey 25",Impact')=>spr(['gl',s,k,px,f,fontOk].join(),()=>{
 const m=can(1,1).getContext('2d');m.font=px+'px '+f;const w=Math.ceil(m.measureText(s).width)+2,c=can(Math.max(3,w)+4,px+8),g=c.getContext('2d',{willReadFrequently:true});g.font=px+'px '+f;g.textBaseline='middle';g.fillText(s,2,(px>>1)+4);
 const d=g.getImageData(0,0,c.width,c.height),q=rgb(k);for(let i=0;i<d.data.length;i+=4){const on=d.data[i+3]>110;d.data[i]=q[0];d.data[i+1]=q[1];d.data[i+2]=q[2];d.data[i+3]=on?255:0}g.putImageData(d,0,0);c.w=w-2;return c});
const badgeOf=(p,c,big)=>spr(['nb',p,c,big].join(),()=>{const n=can(44,44),h=n.getContext('2d'),q=(k,d)=>pl(h,k,22,d,44-d,22,22,44-d,d,22);q('#000',0);q('#fff',2);q('#000',5);q(c,7);pl(h,hexMix(c,'#ffffff',.6),22,7,37,22,22,17,7,22);h.drawImage(icon16(p,'#0a0418',big),14,14);return n});
// As big as it fits on one line, else two lines of the smaller size.
function wrapTo(s,w){
 const wide=(t,px)=>[...t].reduce((a,ch)=>a+glyphs(ch,'#ffffff',px).w,0);for(const px of[36,30,25])if(wide(s,px)<=w)return{l:[s],px};
 const l=s.split(' ');for(const px of[25,21]){let best=[s],m=1e9;for(let i=1;i<l.length;i++){const a=l.slice(0,i).join(' '),b=l.slice(i).join(' '),z=Math.max(wide(a,px),wide(b,px));if(z<m){m=z;best=[a,b]}}if(m<=w||px<25)return{l:best,px}}}
function noticeTick(dt){
 const N=cutNote;if(!N)return;const box=$('say'),c=$('slit'),u=NEON.px=Math.max(1,Math.round(1.34*(devicePixelRatio||1)))/(devicePixelRatio||1),w=Math.floor(box.clientWidth/u),h=Math.floor(box.clientHeight/u);N.t+=dt;if(!w)return;
 if(c.width!==w||c.height!==h){c.width=w;c.height=h;c.style.width=w*u+'px';c.style.height=h*u+'px';N.b=null}
 const out=N.t-N.hold,g=c.getContext('2d');if(out>.34){hush1();return}
 const B=N.b||(N.b=can(w,h)),q=B.getContext('2d'),t=calm?9:N.t,T=calm?0:time,k=t<.05?0:t>.24?1:1+Math.pow(1-(t-.05)/.19,2)*-1+.16*Math.sin((t-.05)/.19*Math.PI),mid=h/2+4,tilt=5,hh=(h/2-11)*k,foe2=N.boss?1:0;
 q.clearRect(0,0,w,h);q.imageSmoothingEnabled=false;const y=(X,s)=>mid+tilt*(.5-X/w)*1.6+s*hh,R=w-12;
 if(k>0){
  burnLine(q,0,y(0,-1),R,y(R,-1),0,-.34*k,foe2);
  q.save();q.beginPath();q.moveTo(0,y(0,-1));q.lineTo(R,y(R,-1));q.lineTo(R-11,y(R,1));q.lineTo(0,y(0,1));q.closePath();q.fillStyle='#07031a';q.fill();q.clip();
  // colour bursting out from behind the emblem, and streaks rushing past
  for(let i=0;i<9;i++){const a=-1.1+i*.28+.05*Math.sin(T*2+i);q.globalAlpha=i&1?.16:.3;pl(q,N.c,24,mid,24+Math.cos(a)*w*1.2,mid+Math.sin(a)*w*1.2,24+Math.cos(a+.12)*w*1.2,mid+Math.sin(a+.12)*w*1.2)}
  for(let i=0;i<15;i++){const s=1+i%4*.6,l=18+i*17%40,X=w+60-(T*260*s+i*71)%(w+140);q.globalAlpha=.24+.12*(i%3);bx(q,X|0,h*((i*37%100)/100)|0,l,1+(i%5===0),i%3?N.c:'#ffffff')}
  q.globalAlpha=1;q.restore();
  const f=calm?0:Math.exp(-(beat()%1)*4),p=[[0,y(0,1)],[R-11,y(R,1)]],line=(z,k,a)=>{q.globalAlpha=a;pl(q,k,0,y(0,1)-z,R-11,y(R,1)-z,R-11,y(R,1)+z,0,y(0,1)+z)};line(5+2*f,N.c,.22);line(3,N.c,.4);line(1.6,N.c,1);line(.7,'#ffffff',1);q.globalAlpha=1;
  // the emblem
  const e=clamp((t-.08)/.13,0,1),z=1+(1-e)*(1-e)*2.4;if(e>0){q.save();q.translate(25,mid+2);q.globalAlpha=e;
   if(N.hearts!==undefined){const H=icon16(HEART,'#ff3b30',true),d=clamp((t-.34)/.6,0,1),s=2*z;q.scale(s,s);if(!d)q.drawImage(H,-8,-8);else for(const i of[-1,1]){q.save();q.translate(i*d*5,d*d*9);q.rotate(i*d*.7);q.globalAlpha=1-d*.55;q.beginPath();for(const[a,b]of[[0,-9],[1.5,-4],[-1.5,0],[1.5,4],[0,9],[i*10,9],[i*10,-9]])q.lineTo(a,b);q.clip();q.drawImage(H,-8,-8);q.restore()}
    }else{const s=z*(1+.09*f);star(q,0,0,Math.max(1,27*Math.min(1,(t-.12)/.12))*(.94+.1*f),T*2.2,N.c);q.scale(s,s);q.drawImage(badgeOf(N.p,N.c,N.big),-22,-22)}q.restore()}
  // the words, struck in a letter at a time; on every beat a wave runs through them
  const{l:L,px}=N.l||(N.l=wrapTo(N.h,w-74)),sub=L.length<2&&(N.s||N.tier||N.hearts),x0=54,lh=L.length>1?20:px*.8,top=mid+1-((L.length-1)*lh+(sub?20:0))/2;let n=0;const m=L.join('').length;
  L.forEach((s,j)=>{let X=x0+(j?-4:0);for(const ch of s){const i=n++,a=clamp((t-.14-i*.016)/.09,0,1),W0=glyphs(ch,'#ffffff',px);if(a>0&&ch!==' '){const v=calm?0:3*Math.exp(-Math.pow(beat()%1*(m+5)-i-2,2)/3),s=1+(1-a)*1.6,Y=y(X,0)-mid+top+j*lh-v,W1=W0.width*s,H1=W0.height*s;q.globalAlpha=a;
    const at=(d,o,p)=>q.drawImage(glyphs(ch,d,px),Math.round(X-2+W0.width/2-W1/2+o),Math.round(Y-W0.height/2+W0.height/2-H1/2+p),W1,H1);for(const[o,p]of[[-1,0],[1,0],[0,-1],[0,1],[3,3],[1,2],[2,1]])at('#04010e',o,p);at(N.c,2,2);at('#04010e',1,1);at(v>1.4?hexMix(N.c,'#ffffff',.45):'#ffffff',0,0)}X+=W0.w}N.w=Math.max(N.w||0,X)});
  q.globalAlpha=1;if(sub){const a=clamp((t-.3)/.25,0,1),X=x0-(L.length>1?6:2),Y=y(X,0)-mid+top+px*.36+7;
   if(N.hearts){for(let i=0;i<Math.min(9,N.hearts);i++)if(a*9>i)q.drawImage(icon16(HEART,'#ff3b30',true),X+i*15,Math.round(Y-8-(calm?0:2*Math.exp(-Math.pow(beat()%1*12-i-1,2)))))}
   else if(N.tier){for(let i=0;i<5;i++)if(a*5>i){const on=i<N.tier,X1=X+4+i*13,o=on&&!calm?1.5*Math.exp(-Math.pow(beat()%1*8-i-1,2)):0;pl(q,'#04010e',X1-5,Y+6,X1+3,Y-7,X1+11,Y-7,X1+3,Y+6);pl(q,on?N.c:'#3a3568',X1-3,Y+4-o,X1+3,Y-5-o,X1+8,Y-5-o,X1+2,Y+4-o);if(on)pl(q,'#ffffff',X1+1,Y-2-o,X1+3,Y-5-o,X1+8,Y-5-o,X1+6,Y-2-o)}}
   else{const s=N.s.slice(0,Math.ceil(a*N.s.length));for(const[k,o]of[['#04010e',1],[hexMix(N.c,'#ffffff',.55),0]])q.drawImage(glyphs(s||' ',k,16,'DotGothic16'),Math.round(X-2+o),Math.round(Y-12+o))}}}
 // the blade that opens it
 g.clearRect(0,0,w,h);const Y=X=>mid+tilt*(.5-X/w)*1.6;
 if(out<=0||calm){g.globalAlpha=calm&&out>0?1-out/.34:1;g.drawImage(B,0,0);g.globalAlpha=1;if(t<.2){const e=clamp(t/.1,0,1),a=clamp((t-.1)/.1,0,1);blade(g,(a*w)-10,Y(a*w),e*w,Y(e*w),4*(1-a),'#ffffff');star(g,e*w-6,Y(e*w),12*(1-a),0,'#ffffff');for(let i=0;i<14;i++){const p=t/.2;g.globalAlpha=1-p;g.fillStyle=i&1?N.c:'#ffffff';g.fillRect(e*w*((i*.618)%1)|0,Y(0)+Math.sin(i*2.7)*p*26|0,2,2)}g.globalAlpha=1}return}
 // and the one that finishes it
 const a=out/.34,cx=w*.52,sl=h*1.3;for(const s of[-1,1]){g.save();g.beginPath();g.translate(s*a*a*w*.42,-s*a*a*10);for(const[X,v]of s<0?[[-99,-9],[cx+sl/2,-9],[cx-sl/2,h+9],[-99,h+9]]:[[cx+sl/2,-9],[w+99,-9],[w+99,h+9],[cx-sl/2,h+9]])g.lineTo(X,v);g.clip();g.globalAlpha=1-a*a;g.drawImage(B,0,0);g.restore()}
 if(a<.55){const e=clamp(a/.16,0,1);g.globalAlpha=1-a/.55;blade(g,cx+sl/2,-4,cx+sl/2-sl*e,-4+(h+8)*e,4*(1-a),'#ffffff');g.globalAlpha=1}}
addEventListener('resize',()=>{NEON.dirty=1});if(document.fonts)document.fonts.ready.then(()=>{NEON.dirty=1});
