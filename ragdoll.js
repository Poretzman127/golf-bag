// The golfer on the main page as a ragdoll: drag his hands, club or body, and hit the ball.
// Works in the drawing's own units (y down, about 205 to the meter). The golfer is always right-handed here; lefties are mirrored when drawn.
(()=>{
const $=i=>document.getElementById(i),G=window.GolfBag,F=window.BallFlight,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),hyp=Math.hypot;
const FULL=3600; // clubhead speed, in drawing units a second, that counts as a full swing
const DT=1/240,GRAV=1900;
let cheerT=0,svg,rig,N={},s=null,grab=null,raf=0,last=0,acc=0,ball=true,still=0;
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
if(ls('golfRag'))$('ragTip').hidden=true;
const pt=(x,y)=>({x,y,px:x,py:y});
const mid=(a,b,n)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=hyp(dx,dy)||1;return[(a[0]+b[0])/2-dy/l*n,(a[1]+b[1])/2+dx/l*n]};
function fresh(){const{H,B,s1,s2,hd}=rig,w1=rig.wristAt(H,B,0),w2=rig.wristAt(H,B,1),e1=mid(s1,w1,rig.bend[0]),e2=mid(s2,w2,rig.bend[1]);
 return{H:pt(...H),B:pt(...B),e1:pt(...e1),e2:pt(...e2),E1:e1,E2:e2,l1:hyp(e1[0]-s1[0],e1[1]-s1[1]),l2:hyp(e2[0]-s2[0],e2[1]-s2[1]),C:[hd,141],hip:[rig.CX,256],R:hyp(H[0]-hd,H[1]-141)*1.02,L:hyp(H[0]-B[0],H[1]-B[1]),a:0,w:0,h:0,hw:0,side:0,bx:B[0]+4/rig.k,by:B[1]}}
// one ball at a time: the next one tees up once the flight window is closed and he's back at address
function tee(){ball=true;s.side=0;N.ball.style.display=''}
function mount(v,r){if(pose){cancelAnimationFrame(pose.r);pose=null}if(svg!==v)grab=null;if(shot&&rig&&rig.c.id!==r.c.id)close();const same=rig&&s&&rig.c.id===r.c.id&&Math.abs(rig.k-r.k)<.001;svg=v;rig=r;N={};for(const e of v.querySelectorAll('[data-r]'))N[e.dataset.r]=e;if(!same||!raf){s=fresh();ball=!shot;grab=null}else draw();if(!ball)N.ball.style.display='none'}
const rot=(p,o,a)=>{const c=Math.cos(a),n=Math.sin(a),x=p[0]-o[0],y=p[1]-o[1];return[o[0]+x*c-y*n,o[1]+x*n+y*c]};
// shoulders slide together as the chest turns after the hands
function frame(){const c=rot(s.C,s.hip,s.a),t=clamp((s.H.x-c[0])/s.R,-1,1),q=Math.cos(t*1.15),sh=t*rig.ax*.35,u=p=>rot([s.C[0]+(p[0]-s.C[0])*q+sh,p[1]],s.hip,s.a);return{c,s1:u(rig.s1),s2:u(rig.s2)}}
function draw(){const f=frame(),A=p=>[p.x,p.y],d=v=>(v*57.2958).toFixed(2);
 N.arms.innerHTML=rig.arms(A(s.H),A(s.B),f.s1,A(s.e1),f.s2,A(s.e2));
 const lean=`rotate(${d(s.a)} ${s.hip})`,nod=`rotate(${d(s.h)} ${rig.hd} 112)`;N.torso.setAttribute('transform',lean);N.head.setAttribute('transform',nod);N.back.setAttribute('transform',lean+nod)}
const vel=p=>[(p.x-p.px)/DT,(p.y-p.py)/DT];
function step(){const mv=(p,g,d)=>{const vx=(p.x-p.px)*d,vy=(p.y-p.py)*d;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+g*DT*DT};
 mv(s.H,GRAV*.5,.996);mv(s.B,GRAV,.998);mv(s.e1,GRAV*.4,.985);mv(s.e2,GRAV*.4,.985);
 if(grab){const x=grab.x+grab.ox,y=grab.y+grab.oy;if(grab.part==='H'||grab.part==='B'){const p=s[grab.part],k=grab.part==='H'?.16:.12;p.x+=(x-p.x)*k;p.y+=(y-p.y)*k}
  else{const a=Math.atan2(x-s.hip[0],s.hip[1]-y)-grab.a0;s.w+=((clamp(a,-.75,.75)-s.a)*900-s.w*26)*DT;if(grab.part==='head')s.hw+=((clamp(a*1.2,-.6,.6)-s.h)*500)*DT}}
 let f=frame();
 // spine and neck are springs. The arms' swing pulls the chest along
 const pull=clamp((s.H.x-f.c[0])/s.R,-1,1);s.w+=((pull*.16-s.a)*70-s.w*7)*DT;s.a=clamp(s.a+s.w*DT,-.75,.75);s.hw+=((-s.a*.5-s.h)*120-s.hw*8-s.w*14)*DT;s.h=clamp(s.h+s.hw*DT,-.6,.6);
 f=frame();
 for(let i=0;i<5;i++){let dx=s.H.x-f.c[0],dy=s.H.y-f.c[1],l=hyp(dx,dy)||1;const m=clamp(l,s.R*.34,s.R);if(m!==l){s.H.x+=dx/l*(m-l);s.H.y+=dy/l*(m-l)}
  dx=s.B.x-s.H.x;dy=s.B.y-s.H.y;l=hyp(dx,dy)||1;const e=(l-s.L)/l,w=.22;s.H.x+=dx*e*w;s.H.y+=dy*e*w;s.B.x-=dx*e*(1-w);s.B.y-=dy*e*(1-w);
  if(s.B.y>s.by+2){s.B.y=s.by+2;s.B.px+=(s.B.x-s.B.px)*.01}}
 // wrists only hinge so far
 const a1=Math.atan2(s.H.y-f.c[1],s.H.x-f.c[0]),a2=Math.atan2(s.B.y-s.H.y,s.B.x-s.H.x);let q=a2-a1;q=Math.atan2(Math.sin(q),Math.cos(q));const over=Math.abs(q)>1.95?q-Math.sign(q)*1.95:0,z=over*.12+q*.0009;s.B.x+=Math.sin(a2)*z*s.L;s.B.y-=Math.cos(a2)*z*s.L;
 const elbow=(e,a,w,l)=>{const d=hyp(w[0]-a[0],w[1]-a[1]);if(d>=l*1.995){e.x=(a[0]+w[0])/2;e.y=(a[1]+w[1])/2;return}for(let i=0;i<4;i++)for(const p of[a,w]){const x=e.x-p[0],y=e.y-p[1],m=hyp(x,y)||1;e.x+=x/m*(l-m)*.7;e.y+=y/m*(l-m)*.7}};
 const H=[s.H.x,s.H.y],B=[s.B.x,s.B.y];elbow(s.e1,f.s1,rig.wristAt(H,B,0),s.l1);elbow(s.e2,f.s2,rig.wristAt(H,B,1),s.l2);
 meet()}
// has the clubhead gone through the ball?
function meet(){const x=s.B.x-s.bx,o=s.B.px-s.bx,[vx,vy]=vel(s.B),v=hyp(vx,vy);
 // the club has to go well clear of the ball before it counts as a swing
 if(s.side<0&&x>=-5&&vx>0||s.side>0&&x<=5&&vx<0){const u=clamp((s.side*5-o)/((x-o)||1),0,1),dy=s.B.py+(s.B.y-s.B.py)*u-s.by;
  if(ball&&v>(s.side<0?160:700)){if(dy>-15)hit(vx,vy,v,dy);else if(v>900&&dy>-90)say('Whiff!','Swung over the top of it')}s.side=0}
 else if(Math.abs(x)>30)s.side=Math.sign(x)}
// one swing, any grip: g is -1 weak, 0 neutral, 1 strong. Each grip turns the face, and strong grips fly lower and a touch faster
const GC=['#ff8fc4','#ffd23f','#d9412b'],GN=['Weak','Neutral','Strong'];
function sim(h,g){const c=rig.c,sp=F.spec(c),{p,lean,up,top,back}=h,face=clamp((back?0:lean*12)-g*2.5,-11,11);let r;
 if(c.kind==='putter'){const d=24*p**1.3,b=face*.35/57.3,T=1+d*.12;r={launch:0,mph:p*18,height:0,carry:d,P:Array.from({length:50},(_,i)=>{const u=1-(1-i/49)**2;return[d*F.YD*u*Math.cos(b),0,d*F.YD*u*Math.sin(b),T*i/49]})}}
 else{const own=G.mine(c.id,g+1)||G.bench(c.id),yd=sp.yd||own,la0=sp.la-2*g,la=top?Math.max(2,la0*.22):clamp(la0+up*.6,3,70),v0=F.speedFor(c.id,sp,yd)*p*(top?.72:1)*(1+.012*g),f=F.fly(v0,la,face*.8,sp.rpm*(1-.07*g)*Math.max(.25,p),Math.atan(Math.tan(face/57.3)/Math.tan(sp.sl/57.3))*57.3,1),ro=F.rollOf(sp,f),l=hyp(f.vx,f.vz)||1,P=f.P.slice(),t=f.t,T=.6+Math.sqrt(ro)*.35;
  for(let i=1;i<=24;i++){const u=1-(1-i/24)**2;P.push([f.x+f.vx/l*ro*u,0,f.z+f.vz/l*ro*u,t+T*i/24])}
  r={launch:la,mph:v0/.44704,height:f.h/F.YD,carry:hyp(f.x,f.z)/F.YD,P,air:t}}
 if(back)r.P=r.P.map(([x,y,z,t])=>[-x,y,-z,t]);
 const e=r.P.at(-1);return Object.assign(r,{g,total:hyp(e[0],e[2])/F.YD,off:back?0:e[2]/F.YD})}
function hit(vx,vy,v,dy){Rag.v=v;ball=false;N.ball.style.display='none';G.cheer?.(vx>0,vx<0);clearTimeout(cheerT);cheerT=setTimeout(()=>G.cheer(false),4200);
 const h={p:Math.min(1.2,v/FULL),lean:(s.H.x-s.B.x-(rig.H[0]-rig.B[0]))/s.L,up:clamp(Math.atan2(-vy,Math.abs(vx))*57.3,-14,18),top:dy<-7,back:vx<0},g=G.grip(),r=sim(h,g);
 fly(Object.assign(r,{back:h.back,top:h.top,club:rig.c.name,id:rig.c.id,others:G.set.grips?[-1,0,1].filter(k=>k!==g).map(k=>sim(h,k)):[]}))}
// ---- loop ----
function loop(n){raf=requestAnimationFrame(loop);const dt=Math.min(.04,(n-last)/1000||0);last=n;acc+=dt;
 const quiet=!grab&&hyp(...vel(s.H))<150&&hyp(...vel(s.B))<330;still=grab?0:still+dt*(quiet?1:.25);
 if(still>1){acc=0;const k=1-Math.exp(-dt*7),go=(p,t)=>{p.x+=(t[0]-p.x)*k;p.y+=(t[1]-p.y)*k;p.px=p.x;p.py=p.y};go(s.H,rig.H);
  // bring the club round at its full length
  const t=Math.atan2(rig.B[1]-rig.H[1],rig.B[0]-rig.H[0]);let a=Math.atan2(s.B.y-s.H.y,s.B.x-s.H.x),q=Math.atan2(Math.sin(t-a),Math.cos(t-a));a+=q*k;s.B.x=s.B.px=s.H.x+Math.cos(a)*s.L;s.B.y=s.B.py=s.H.y+Math.sin(a)*s.L;
  s.a*=1-k;s.h*=1-k;s.w=s.hw=0;go(s.e1,s.E1);go(s.e2,s.E2);if(hyp(s.H.x-rig.H[0],s.H.y-rig.H[1])<.5&&Math.abs(q)<.006){cancelAnimationFrame(raf);raf=0;s=fresh();if(!shot&&!ball)tee()}}
 else while(acc>=DT){acc-=DT;if(grab&&grab.q.length)feed();step()}
 draw()}
const wake=()=>{still=0;if(!raf){last=performance.now();acc=0;raf=requestAnimationFrame(loop)}};
// finger positions come in lumps, so glide between them
function feed(){const g=grab,t=g.q[0];g.x+=(t[0]-g.x)/t[2];g.y+=(t[1]-g.y)/t[2];if(--t[2]<=0)g.q.shift();if(g.up&&!g.q.length)grab=null}
// ---- touch ----
const at=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());let x=p.x,y=p.y;if(G.lefty())x=400-x;return[rig.CX+(x-rig.CX)/rig.k,rig.GY+(y-rig.GY)/rig.k]};
function pick(e){if(!s)return;const[x,y]=at(e),d=p=>hyp(p[0]-x,p[1]-y),hc=rot(rot([rig.hd,84],[rig.hd,112],s.h),s.hip,s.a),o=[['H',d([s.H.x,s.H.y])/42],['B',d([s.B.x,s.B.y])/38],['H',d([s.e1.x,s.e1.y])/28],['H',d([s.e2.x,s.e2.y])/28],['B',d([(s.H.x+s.B.x)/2,(s.H.y+s.B.y)/2])/30],['head',d(hc)/34],['chest',d(rot([s.C[0],178],s.hip,s.a))/44]].filter(q=>q[1]<1).sort((a,b)=>a[1]-b[1])[0];return o&&{part:o[0],x,y,ox:o[0]==='H'||o[0]==='B'?s[o[0]].x-x:0,oy:o[0]==='H'||o[0]==='B'?s[o[0]].y-y:0,a0:Math.atan2(x-s.hip[0],s.hip[1]-y)-s.a,q:[]}}
const fig=$('fig');
// only a touch that starts on him stops the page from scrolling
fig.addEventListener('touchstart',e=>{if(e.touches.length===1&&pick(e.touches[0]))e.preventDefault()},{passive:false});
fig.addEventListener('pointerdown',e=>{if(grab&&!grab.up||e.button)return;const g=pick(e);if(!g)return;if(!ball&&!shot)tee();stopPose();grab=g;g.id=e.pointerId;g.t=e.timeStamp;try{fig.setPointerCapture(e.pointerId)}catch{}$('ragTip').hidden=true;ls('golfRag',1);wake()});
fig.addEventListener('pointermove',e=>{if(!grab||grab.up||e.pointerId!==grab.id)return;const p=at(e),n=clamp(Math.round((e.timeStamp-grab.t)/1000/DT),1,12);grab.t=e.timeStamp;grab.q.push([...p,n]);if(grab.q.length>4)grab.q.shift();wake()});
for(const n of['pointerup','pointercancel'])fig.addEventListener(n,e=>{if(grab&&e.pointerId===grab.id){grab.up=1;if(!grab.q.length||n==='pointercancel')grab=null;wake()}});
// ---- the ball flight window: ride behind the ball, then swing round to the side ----
let shot=null,fr=0,sayT=0;const cv=$('shotC'),W=$('shotW');
function say(big,small){if(shot)return;W.hidden=false;W.classList.remove('big');cv.style.display='none';$('shotS').hidden=true;$('shotN').innerHTML=`${big}<small>${small}</small>`;clearTimeout(sayT);sayT=setTimeout(()=>{if(!shot)W.hidden=true},1600)}
function close(){cancelAnimationFrame(fr);fr=0;shot=null;W.hidden=true;if(!ball&&!raf&&s)tee()}
$('shotX').onclick=close;cv.onclick=()=>{W.classList.toggle('big');if(shot&&!fr)paint()};
function fly(r){clearTimeout(sayT);cancelAnimationFrame(fr);const end=r.P.at(-1)[3];r.t=0;r.end=end;r.rate=end>5?1.7:end>2.5?1.25:1;r.pan=0;r.n=0;shot=r;W.hidden=false;cv.style.display='';$('shotS').hidden=true;
 const b=ls('golfFling')||{};r.best=b[r.id]||0;r.record=!r.back&&r.total>r.best+.5;if(r.record){b[r.id]=Math.round(r.total*10)/10;ls('golfFling',b)}
 let l=performance.now();const go=n=>{const dt=Math.min(.05,(n-l)/1000);l=n;if(r.t<end)r.t=Math.min(end,r.t+dt*r.rate);else{r.n+=dt;r.pan=clamp((r.n-.45)/1.5,0,1);if(matchMedia('(prefers-reduced-motion:reduce)').matches&&r.n>.45)r.pan=1}paint();fr=r.pan<1?requestAnimationFrame(go):0;if(!fr)done(r)};fr=requestAnimationFrame(go);$('shotN').innerHTML=''}
const yd=v=>v<10?v.toFixed(1):String(Math.round(v));
// hit it backwards and the yards go negative, with a face to match
const SILLY=['Wrong way, champ.','The flag is the other way.','Your caddy just quit.','Someone in the parking lot yelled.','The ball is safer when you aim.','Bold strategy. Bad, but bold.'];
const FROWN='<svg class="frown" viewBox="0 0 60 60" role="img" aria-label="Sad face"><circle cx="30" cy="30" r="27" fill="#ffd23f" stroke="#10271a" stroke-width="2.5"/><path d="M12 24L24 17M48 24L36 17" stroke="#10271a" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="21" cy="28" rx="3.200" ry="4.200" fill="#10271a"/><ellipse cx="39" cy="28" rx="3.200" ry="4.200" fill="#10271a"/><path d="M18 46Q30 33 42 46" fill="none" stroke="#10271a" stroke-width="4" stroke-linecap="round"/><path class="tear" d="M43 33Q48 41 43 43Q38 41 43 33Z" fill="#5fb2ea"/></svg>';
function done(r){scored(r);const L=G.lefty(),o=Math.abs(r.off);$('shotN').innerHTML=`${r.back?FROWN+'−':''}${yd(r.total)} yards<small>${r.back?SILLY[Math.floor(Math.random()*SILLY.length)]:r.record&&r.best?'New best with this club':r.record?'Your first':'Best: '+yd(r.best)}${r.top?' · Topped it':''}${duel?'':'<br>Tap ✕ for a new ball'}</small>`;
 $('shotS').innerHTML=[['Carry',yd(r.carry)+' yd'],['Height',yd(r.height)+' yd'],['Launch',Math.round(r.launch)+'°'],['Ball speed',Math.round(r.mph)+' mph'],['Off line',o<1?'Straight':`${yd(o)} yd ${(r.off>0)!==L?'right':'left'}`]].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).map((x,i)=>i>2?x.replace(/<d([td])/g,'<d$1 class="xt"'):x).join('')+(r.others.length?[...r.others,r].sort((a,b)=>a.g-b.g).map(o=>`<dt class="gr${o===r?' me':''}"><i style="background:${GC[o.g+1]}"></i>${GN[o.g+1]}</dt><dd class="gr${o===r?' me':''}">${r.back?'−':''}${o.total<10?yd(o.total):Math.round(o.total)} yd${o.off&&Math.abs(o.off)>=1?`, ${Math.round(Math.abs(o.off))} ${(o.off>0)!==L?'R':'L'}`:''}</dd>`).join(''):'');$('shotS').hidden=false}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hyp(...a)||1;return a.map(v=>v/l)},mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
function badge(g,x,y,R,k){g.globalAlpha=1;g.fillStyle=GC[k+1];g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.stroke();g.fillStyle=k>0?'#fff':'#10271a';g.font=`700 ${Math.round(R*1.35)}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(GN[k+1][0],x,y+.5);g.textBaseline='alphabetic'}
function paint(){const r=shot;if(!r)return;const w=cv.clientWidth,h=cv.clientHeight,dp=Math.min(2,devicePixelRatio||1);if(!w)return;if(cv.width!==Math.round(w*dp)||cv.height!==Math.round(h*dp)){cv.width=Math.round(w*dp);cv.height=Math.round(h*dp)}
 const g=cv.getContext('2d');g.setTransform(dp,0,0,dp,0,0);const P=r.P;let i=1;while(i<P.length-1&&P[i][3]<r.t)i++;const u=clamp((r.t-P[i-1][3])/((P[i][3]-P[i-1][3])||1),0,1),b=mix(P[i-1],P[i],u),e=P.at(-1),span=Math.max(4,hyp(e[0],e[2]),...r.others.map(o=>o.total*F.YD)),dl=hyp(e[0],e[2])||1,dir=[e[0]/dl||1,0,e[2]/dl||0],m=clamp(span/60,.12,1);
 // follow camera, then side camera, eased around the track
 const A=[b[0]-dir[0]*13*m,b[1]+3.6*m,b[2]-dir[2]*13*m],Al=[b[0]+dir[0]*9*m,b[1]*.9,b[2]+dir[2]*9*m],f0=w*.85,D=Math.max(span*.62,(r.height*.9144+span*.1)*1.1*w/h)*f0/w*2*.98+1,sd=G.lefty()?-1:1,cx=e[0]/2,cz=e[2]/2,Sd=[cx,Math.max(span*.09,r.height*.45),cz+D*sd],Sl=[cx,r.height*.9144*.46,cz],q=r.pan*r.pan*(3-2*r.pan);
 let cam=A,lk=Al;if(q>0){lk=mix(Al,Sl,q);const o1=sub(A,Al),o2=sub(Sd,Sl),a1=Math.atan2(o1[2],o1[0]),a2=Math.atan2(o2[2],o2[0]);let da=Math.atan2(Math.sin(a2-a1),Math.cos(a2-a1));const an=a1+da*q,R0=hyp(o1[0],o1[2]),R1=hyp(o2[0],o2[2]),R=R0*(R1/R0)**q;cam=[lk[0]+Math.cos(an)*R,lk[1]+o1[1]+(o2[1]-o1[1])*q,lk[2]+Math.sin(an)*R]}
 const fw=unit(sub(lk,cam)),rt=unit(crs(fw,[0,1,0])),up=crs(rt,fw),cs=p=>{const d=sub(p,cam);return[dot(d,rt),dot(d,up),dot(d,fw)]},pr=c=>[w/2+c[0]/c[2]*f0,h*.52-c[1]/c[2]*f0],near=.25*m;
 const poly=(pts,c)=>{const q=pts.map(cs),o=[];q.forEach((a,i)=>{const b=q[(i+1)%q.length];if(a[2]>near)o.push(a);if((a[2]>near)!==(b[2]>near))o.push(mix(a,b,(near-a[2])/(b[2]-a[2])))});if(o.length<3)return;g.fillStyle=c;g.beginPath();o.forEach((p,i)=>{const[x,y]=pr(p);i?g.lineTo(x,y):g.moveTo(x,y)});g.fill()};
 const line=(a,b,c,W)=>{let p=cs(a),q=cs(b);if(p[2]<near&&q[2]<near)return;if(p[2]<near)p=mix(p,q,(near-p[2])/(q[2]-p[2]));if(q[2]<near)q=mix(q,p,(near-q[2])/(p[2]-q[2]));g.strokeStyle=c;g.lineWidth=W;g.beginPath();g.moveTo(...pr(p));g.lineTo(...pr(q));g.stroke()};
 // sky meets the ground at eye level
 const hz=h*.52+fw[1]/hyp(fw[0],fw[2])*f0,sk=g.createLinearGradient(0,Math.min(0,hz-h),0,hz);sk.addColorStop(0,'#6fb0d6');sk.addColorStop(1,'#d9eef3');g.fillStyle=sk;g.fillRect(0,0,w,h);{const az=Math.atan2(fw[2],fw[0]);for(let k=0;k<11;k++){const a=k*.571+.2,d=Math.atan2(Math.sin(a-az),Math.cos(a-az));if(Math.abs(d)>1)continue;const X=w/2+Math.tan(d)*f0,Y=hz-(.10+(k*37%10)*.028)*f0,S=(.55+(k*53%10)*.07)*w*.1;g.fillStyle='#ffffffd9';g.beginPath();for(const[x,y,r]of[[-1.1,.1,.42],[-.5,-.15,.62],[.15,-.3,.72],[.75,-.05,.55],[1.25,.12,.36]])g.ellipse(X+x*S,Y+y*S,r*S,r*S*.62,0,0,7),g.closePath();g.fill()}}
 const tg=g.createLinearGradient(0,hz,0,h);tg.addColorStop(0,'#6b9a5c');tg.addColorStop(.25,'#4f8a45');tg.addColorStop(1,'#3b7337');g.fillStyle=tg;g.fillRect(0,hz,w,h);
 const sg=r.back?-1:1,wd=16*Math.max(.25,m),st=span<15?1:span<60?5:25,far=Math.ceil((Math.max(span,duel&&!duel.ready?duel.pin*F.YD:0)*1.5+st*3)/F.YD/st)*st;for(let y=-st*2,n=0;y<far;y+=st,n++){const a=y*F.YD*sg,z=(y+st)*F.YD*sg;poly([[a,0,-wd],[z,0,-wd],[z,0,wd],[a,0,wd]],n%2?'#5f9f50cc':'#6fae5dcc')}
 // tufts of grass, fixed to the ground so they slide past
 g.lineWidth=1;for(let k=0;k<150;k++){const cell=60*m,gx=Math.floor((b[0]-20*m)/cell),x=((k*.6180339)%1)*cell+(gx+k%3)*cell,z=(((k*.7548777)%1)-.5)*wd*3.2,c=cs([x,0,z]);if(c[2]<near*3||c[2]>95*m)continue;const[X,Y]=pr(c),t=Math.min(7,.5*m/c[2]*f0);g.strokeStyle=k%2?'#2f662f88':'#a4c87a88';g.beginPath();g.moveTo(X-t*.4,Y);g.lineTo(X-t*.6,Y-t);g.moveTo(X,Y);g.lineTo(X+t*.1,Y-t*1.2);g.moveTo(X+t*.4,Y);g.lineTo(X+t*.7,Y-t*.9);g.stroke()}
 // trees along both sides, clear of the side camera
 for(let k=0;k<26;k++){const x=((k*47)%100/100*1.6-.1)*far*F.YD*sg,z=(k%2?1:-1)*(wd*1.5+(k*31)%17*m),T=(5+(k*13)%5)*Math.max(.2,m);if(z*sd>0&&r.pan>0)continue;const c=cs([x,0,z]);if(c[2]<near*4)continue;const[X,Y]=pr(c),s=T/c[2]*f0;g.fillStyle='#6b4a2f';g.fillRect(X-s*.04,Y-s*.3,s*.08,s*.3);g.fillStyle=k%3?'#2f6b3a':'#3a7a42';g.beginPath();g.ellipse(X,Y-s*.62,s*.3,s*.42,0,0,7);g.fill()}
 if(duel&&!duel.ready){const x=duel.pin*F.YD,t=Math.max(2.4,span*.05);line([x,0,0],[x,t,0],'#fff',2);poly([[x,t,0],[x,t*.62,0],[x+(r.pan>.5?t*.55:.01),t*.8,r.pan>.5?0:t*.55]],'#e2412e')}
 g.textAlign='center';g.font='600 11px sans-serif';const lab=st*(far/st>9?2:1);for(let y=lab;y<far;y+=lab){const x=y*F.YD*sg;line([x,0,-wd],[x,0,wd],'#ffffff66',1);const c=cs([x,0,r.pan>.5?wd*sd:-wd*.55*sd]);if(c[2]>near*8&&(r.pan>.5||c[2]<span*.5)){const[X,Y]=pr(c);g.fillStyle='#fff';g.fillText(y,X,Y+(r.pan>.5?12:-3))}}
 // the same swing with the other two grips, see-through
 const tags=[];for(const o of r.others){const O=o.P;let k=1;while(k<O.length-1&&O[k][3]<r.t)k++;const w0=clamp((r.t-O[k-1][3])/((O[k][3]-O[k-1][3])||1),0,1),tip=r.pan>0?O.at(-1):mix(O[k-1],O[k],w0),n=r.pan>0?O.length-1:k;g.globalAlpha=.5;g.lineCap='butt';g.lineJoin='round';g.strokeStyle=GC[o.g+1];g.lineWidth=2.4;g.beginPath();let on=false;for(let j=0;j<=n;j++){const c=cs(j===n?tip:O[j]);if(c[2]<near){on=false;continue}const[X,Y]=pr(c);on?g.lineTo(X,Y):g.moveTo(X,Y);on=true}g.stroke();const c=cs(tip);if(c[2]>near){const[X,Y]=pr(c);tags.push([X,Y,o.g]);g.fillStyle=GC[o.g+1];g.beginPath();g.arc(X,Y,Math.max(2.6,f0*.18*m/c[2]),0,7);g.fill()}g.globalAlpha=1}
 const K=r.pan>0?P.length-1:i;g.lineJoin='round';for(let j=1;j<=K;j++){const z=j===i&&!r.pan?b:P[j];line(P[j-1],z,GC[r.g+1],2.8)}
 const c0=cs([b[0],0,b[2]]),c1=cs(b);if(c0[2]>near){const[X,Y]=pr(c0);g.fillStyle='#0005';g.beginPath();g.ellipse(X,Y,Math.max(2,f0*.2*m/c0[2]),Math.max(1,f0*.07*m/c0[2]),0,0,7);g.fill()}
 if(c1[2]>near){const[X,Y]=pr(c1);if(r.others.length)tags.push([X,Y,r.g]);g.fillStyle='#fff';g.strokeStyle='#2a3439';g.lineWidth=1;g.beginPath();g.arc(X,Y,Math.max(3,f0*.2*m/c1[2]),0,7);g.fill();g.stroke()}
 if(r.pan>.85&&r.height>1){const t=P.reduce((a,p)=>p[1]>a[1]?p:a),[X,Y]=pr(cs(t));line([t[0],0,t[2]],t,'#ffffffaa',1);g.fillStyle='#10271a';g.fillText(yd(r.height)+' yd high',clamp(X,42,w-42),Math.max(12,Y-7))}
 // W, N and S ride along above each ball. They stay in the window and never cover each other
 if(r.others.length&&r.pan<.2){const R=h>180?10:8,gap=R*2+2,T=tags.map(([x,y,k])=>({x:clamp(x,R+3,w-R-3),y:clamp(y-R-7,R+3,h-R-3),g:k})).sort((a,b)=>a.x-b.x||a.g-b.g);for(let i=1;i<T.length;i++)T[i].x=Math.max(T[i].x,T[i-1].x+gap);for(let i=T.length-1,lim=w-R-3;i>=0;i--){T[i].x=Math.min(T[i].x,lim);lim=T[i].x-gap}for(const t of T){if(t.x>w-44&&t.y<40)t.y=40+R;badge(g,t.x,t.y,R,t.g)}}
 // from above, so you can see which way each grip sends it
 if(r.others.length&&r.pan>=1&&!r.back){const H=h>180?64:36,y0=h-H,L=[...r.others,r],mz=Math.max(6,...L.flatMap(o=>o.P.map(q=>Math.abs(q[2])))),kx=(w-22)/span,kz=Math.min(kx*2.5,(H/2-5)/mz),fl=G.lefty()?-1:1;g.fillStyle='#2f6b3af2';g.fillRect(0,y0,w,H);g.strokeStyle='#ffffff8c';g.lineWidth=1;g.setLineDash([4,4]);g.beginPath();g.moveTo(9,y0+H/2);g.lineTo(w-6,y0+H/2);g.stroke();g.setLineDash([]);const ends=[];for(const o of L){g.globalAlpha=o===r?1:.6;g.strokeStyle=g.fillStyle=GC[o.g+1];g.lineWidth=o===r?2.8:2.2;g.beginPath();o.P.forEach((q,j)=>g[j?'lineTo':'moveTo'](9+q[0]*kx,y0+H/2+q[2]*kz*fl));g.stroke();const e=o.P.at(-1);ends.push([9+e[0]*kx,y0+H/2+e[2]*kz*fl,o.g])}g.globalAlpha=1;{const R=h>180?8:5.5,s=R*2+.5;ends.sort((a,b)=>a[1]-b[1]);for(let i=1;i<ends.length;i++)ends[i][1]=Math.max(ends[i][1],ends[i-1][1]+s);for(let i=ends.length-1,lim=h-R-1;i>=0;i--){ends[i][1]=Math.min(ends[i][1],lim);lim=ends[i][1]-s}for(const[x,y,k]of ends)badge(g,Math.min(x,w-R-2),y,R,k)}g.fillStyle='#fff';g.textAlign='left';g.font='600 10px sans-serif';g.fillText('From above',6,y0+11)}
 if(r.t<r.end||r.pan===0)$('shotN').textContent=(r.back?'−':'')+yd(hyp(b[0],b[2])/F.YD)+' yards'}
// ---- poses: he sets the club down, does his thing, then picks it back up ----
// w wrists, e elbows (lead side; the other is mirrored), h hand shape, a hand tilt, b how far he stays bent over, m little movements while he holds it
const POSE=[{w:[45,158],e:[60,206],h:'thumb',a:0,m:t=>[0,Math.sin(t*5)*2.5]},{w:[41,107],e:[55,180],h:'flip',a:7,m:(t,s)=>[0,Math.sin(t*4.2+(s>0?0:3.14))*3.2]},{w:[72,92],e:[86,142],h:'fist',a:-20,m:t=>[Math.sin(t*6)*-2.5,Math.sin(t*6)*2.5]},{w:[84,196],e:[64,172],h:'open',a:78,b:.9,m:()=>[0,0]},{w:[58,60],e:[63,108],h:'fist',a:6,m:(t,s)=>[0,Math.sin(t*9+(s>0?0:3.14))*7]}];
const ez=u=>{u=clamp(u,0,1);return u*u*(3-2*u)},lp=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
// dance moves and stunts. hand(t,d,T) gives where a wrist goes: [out from the center, height, hand tilt, elbow in(-1) or out(1)].
// body(t,T): x slide, up hop, lean tilt in degrees, bend 0 to 1, head tilt, spin sideways, wide legs, flip in degrees, all optional
const S1=Math.sin,PI=Math.PI,beat=(t,n)=>.5-.5*Math.cos(t*n*PI),step2=(t,n)=>{const u=t*n,i=Math.floor(u);return[i,ez((u-i)*3)]};
POSE.push(
 {n:'Wave',h:['open','fist'],T:3,hand:(t,d)=>d>0?[74+S1(t*9)*9,84,14+S1(t*9)*20,1]:[52,236,176,1],body:t=>({lean:S1(t*4.5)*1.5,head:4})},
 {n:'Fist pump',h:'fist',T:2.8,hand:(t,d)=>{const b=beat(t,2.2);return d>0?[56-b*6,118+b*46,4,1]:[50,232,176,1]},body:t=>{const b=beat(t,2.2);return{bend:.10+.30*b,lean:3*b,head:5*b}}},
 {n:'Raise the roof',h:'open',T:3.2,hand:(t,d)=>[62,82-beat(t,2.6)*44,d*-4,1],body:t=>({up:beat(t,2.6)*9,bend:.18*(1-beat(t,2.6))})},
 {n:'Dab',h:'open',T:2.2,hand:(t,d)=>{const u=ez(t*5);return d>0?[60+58*u,150-62*u,18+34*u,1]:[50-72*u,150-28*u,-6-52*u,u>.3?2:1]},body:t=>{const u=ez(t*5);return{lean:-5*u,head:26*u,bend:.14*u}}},
 {n:'Floss',h:'fist',T:3.8,hand:(t,d)=>{const k=S1(t*2.1*PI);return[d*k*56+36,258-Math.abs(k)*18,180-d*k*22,1]},body:t=>({x:-S1(t*2.1*PI)*13,lean:S1(t*2.1*PI)*3.5,bend:.10,head:-S1(t*2.1*PI)*4})},
 {n:'Disco',h:['point','fist'],T:3.6,hand:(t,d)=>{const b=beat(t,1.9);return d>0?[88*(1-b)-46*b,64*(1-b)+222*b,(1-b)*32-b*150,1]:[50,226,170,1]},body:t=>{const b=beat(t,1.9);return{x:(1-b)*8-b*6,lean:(1-b)*4-b*3,bend:.12*b,head:(1-b)*8-b*8}}},
 {n:'Robot',h:'open',T:4,hand:(t,d)=>{const[i,u]=step2(t,2.2),K=d>0?[[78,120,0],[78,206,176],[86,150,88],[78,120,0]]:[[78,206,176],[78,120,0],[78,206,176],[86,150,88]],a=K[(i+3)%4],b=K[i%4];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,a[1]+(b[1]-a[1])*u>165?2:1]},body:t=>{const[i,u]=step2(t,2.2),K=[-5,5,-3,6],a=K[(i+3)%4],b=K[i%4],v=a+(b-a)*u;return{lean:v*.6,head:-v*2.4,x:v}}},
 {n:'Sprinkler',h:['open','open'],T:3.8,hand:(t,d)=>{const u=t*.55%1,j=u<.8?Math.floor(u*12)/12/.8:1-(u-.8)/.2;return d>0?[50+68*j,176-52*j,40+34*j,1]:[17,103,-64,2]},body:t=>{const u=t*.55%1,j=u<.8?Math.floor(u*12)/12/.8:1-(u-.8)/.2;return{lean:-3+7*j,head:-7+14*j,bend:.08}}},
 {n:'Air guitar',h:'fist',T:3.8,hand:(t,d)=>d>0?[84+S1(t*5)*7,166+S1(t*5)*3,22,1]:[6+S1(t*24)*3,212+S1(t*24)*17,-70,1],body:t=>({lean:-7+S1(t*7)*2,head:S1(t*14)*11,bend:.16+beat(t,2.2)*.06}),art:(t,c,Y)=>{const y=Y(208);return`<g transform="translate(${c+4} ${y}) rotate(-17)"><path d="M-46-17Q-32-31-14-19Q-4-13 8-18Q17-20 17-9V9Q17 20 8 18Q-4 13-14 20Q-34 32-46 17Q-54 0-46-17Z" fill="#c92f1d" stroke="#5d120a" stroke-width="1.500"/><path d="M-34-11Q-20-16-10-8V8Q-20 17-34 11Z" fill="#fbfaf5"/><rect x="-14" y="-4" width="112" height="8" rx="1.500" fill="#4a2d18"/><path d="M98-6L117-9V8L98 6Z" fill="#20262b"/><path d="M-30-2H112M-30 0H112M-30 2H112" stroke="#e8edf0" stroke-width=".6"/><path d="M24-4V4M38-4V4M52-4V4M66-4V4M80-4V4" stroke="#c9d1d6" stroke-width="1"/></g>`}},
 {n:'Make it rain',h:['open','fist'],T:3.8,hand:(t,d)=>{const b=beat(t,5);return d>0?[34+b*34,146-b*10,60+b*30,1.1]:[24,152,30,1.1]},body:t=>({lean:-2,head:-4+S1(t*5)*3,x:S1(t*5)*3}),art:(t,c,Y)=>Array.from({length:12},(_,i)=>{const u=t*.62-i*.075;if(u<=0)return'';const v=u%1;return`<g opacity="${Math.min(1,(1-v)*5).toFixed(2)}" transform="translate(${(c+62+Math.sin(i*2.4)*22+v*(46+i%4*16)+Math.sin(t*5+i)*7).toFixed(1)} ${(Y(136)-Math.sin(Math.min(1,v*2.2)*PI/2)*44+v*v*300).toFixed(1)}) rotate(${(Math.sin(t*4+i*1.7)*48).toFixed(0)})"><rect x="-13" y="-6.500" width="26" height="13" rx="1.500" fill="#7fb98a" stroke="#2f6b3a" stroke-width="1"/><circle r="3.800" fill="#dcefdc" stroke="#2f6b3a" stroke-width=".8"/><path d="M0-2.400V2.400M1.500-1.400Q-1.500-2.200-1.300-.6Q1.800.2 1.300 1.400Q0 2.200-1.500 1.300" fill="none" stroke="#2f6b3a" stroke-width=".7"/></g>`}).join('')},
 {n:'Backflip',h:'fist',T:2.7,hand:(t,d)=>{const u=ez((t-.35)/.3)*(1-ez((t-1.25)/.3)),v=ez((t-1.55)/.3);return v?[58+16*v,150-96*v,8,1]:[58-10*u,200-30*u,176*(1-u)+40*u,1]},body:t=>{const u=clamp((t-.45)/.85,0,1);return{bend:.42*ez(t/.35)*(1-ez((t-.42)/.14))+.34*(t>1.28?1-ez((t-1.28)/.35):0),up:Math.sin(u*PI)*74,flip:-360*(u*u*(3-2*u)*.5+u*.5),raw:1}}},
 {n:'Spin move',h:['point','fist'],T:2.8,hand:(t,d)=>{const u=ez((t-1.35)/.25);return d>0?[26+58*u,168-104*u,-30+62*u,1]:[26+26*u,172+58*u,-30+206*u,1]},body:t=>{const u=clamp(t/1.35,0,1);return{spin:Math.cos((1-(1-u)**2)*6*PI),up:S1(u*PI)*10,lean:t>1.35?4*ez((t-1.35)/.25):0,raw:1}}},
 {n:'Timber',h:'open',T:4,hand:(t,d)=>{const u=ez(t*3);return[52+36*u,232-86*u,176-96*u,1]},body:t=>{const f=clamp((t-.5)/.75,0,1),up=ez((t-2.9)/.9),b=t>1.25&&t<1.6?S1((t-1.25)/.35*PI)*5:0;const k=f**2.6*(1-up);return{lean:(t<.5?S1(t*12)*2.500:0)-(88*f**2.6-b)*(1-up),x:k*168,up:k*30,raw:1}}},
 {n:'Jumping jacks',h:'open',T:3.6,hand:(t,d)=>{const b=beat(t,2.4);return[56+S1(b*PI)*58-b*18,228-b*176,(1-b)*172+b*-8,1]},body:t=>{const b=beat(t,2.4);return{wide:1+.42*b,up:S1((t*2.4%1)*PI)*13}}},
 {n:'Shrug',h:'open',T:2.4,hand:(t,d)=>[92,176-beat(Math.min(t,2),1)*13,62,1],body:t=>({head:9*beat(Math.min(t,2),1),up:3*beat(Math.min(t,2),1)})});
// bend an arm of fixed lengths so the wrist lands where it should
const reach=(S,w,d,o)=>{const U=60,V=64,dx=w[0]-S[0],dy=w[1]-S[1],l=clamp(hyp(dx,dy),18,U+V-1),a=(l*l+U*U-V*V)/(2*l),h=Math.sqrt(Math.max(0,U*U-a*a)),ux=dx/(hyp(dx,dy)||1),uy=dy/(hyp(dx,dy)||1);const c=[[S[0]+ux*a-uy*h,S[1]+uy*a+ux*h],[S[0]+ux*a+uy*h,S[1]+uy*a-ux*h]];const k=p=>o>1.5?d*p[0]-p[1]*1.4:d*p[0]+p[1]*1.1;return k(c[0])>k(c[1])?c[0]:c[1]};
const DOWN=.95,RISE=.75;let HOLD=2.5,pose=null;
function poseNow(){const P=pose.P,t=pose.t,A=DOWN+RISE,x=t<A?t:t<A+HOLD?A:A-(t-A-HOLD)*1.15;if(x<=0&&t>A){stopPose();return}
 const up=ez((x-DOWN)/RISE),held=clamp(t-A,0,HOLD),fade=P.body&&t>A?Math.min(1,held*4)*clamp((A+HOLD-t)*5,0,1):0,M=P.body&&t>A?P.body(held,HOLD):{},mv=k=>(M[k]||0)*(M.raw?1:fade),bend=x<DOWN?ez(x/DOWN):Math.max(1-up*(1-(P.b||0)),mv('bend')),leg=1-.14*(x<DOWN?bend:Math.max(1-up,mv('bend')*1.6)),tor=1-.30*bend,hip=390-(390-256)*leg,Y=y=>hip-(256-y)*tor,hd=rig.hd,s1=[rig.s1[0],Y(rig.s1[1])],s2=[rig.s2[0],Y(rig.s2[1])];
 // both hands stay on the club until it's down by the ground
 const gy=s.by,lay=[rig.CX+8,Math.min(306,gy-60)],q=ez(x/DOWN),H=lp(rig.H,lay,q),dx0=rig.B[0]-rig.H[0],dx=dx0+(-Math.sqrt(Math.max(0,s.L**2-(gy-H[1])**2))-dx0)*q,B=[H[0]+dx,Math.min(gy,H[1]+Math.sqrt(Math.max(0,s.L**2-dx*dx)))];
 const el=(a,b,n)=>mid(a,b,n),cx=rig.CX,W=P.body&&t>A?`translate(${mv('x').toFixed(1)} ${(-mv('up')).toFixed(1)}) rotate(${mv('lean').toFixed(2)} ${cx} 388) rotate(${mv('flip').toFixed(1)} ${cx} 225) translate(${cx} 0) scale(${(M.spin===undefined?1:Math.abs(M.spin)<.06?.06*(Math.sign(M.spin)||1):M.spin).toFixed(3)} 1) translate(${-cx} 0) `:'';
 if(x<DOWN)N.arms.innerHTML=rig.arms(H,B,s1,el(s1,rig.wristAt(H,B,0),-1.5-7*q),s2,el(s2,rig.wristAt(H,B,1),11));
 else{const f=clamp((x-DOWN)/.4,0,1)**1.7,a0=Math.atan2(H[1]-B[1],H[0]-B[0]),a=a0*(1-f)+Math.atan2(-2,s.L)*f,G=[B[0]+Math.cos(a)*s.L,B[1]+Math.sin(a)*s.L],hold=Math.max(0,t-A),on=t<A+HOLD&&t>A?Math.min(1,hold*3)*Math.min(1,(A+HOLD-t)*4):0,side=d=>{if(P.hand){const S=d>0?s1:s2,w0=rig.wristAt(H,B,d>0?0:1),z=P.hand(held,d,HOLD),g=[hd+d*z[0],Y(z[1])],w=lp(w0,g,up),far=hyp(w[0]-S[0],w[1]-S[1]),m=Math.min(1,123/far),W=lp(S,w,m),e=lp(el(S,w0,d>0?-8.5:11),reach(S,W,d,z[3]),up);return[e,W,[up<.55?'fist':Array.isArray(P.h)?P.h[d>0?0:1]:P.h,d*(z[2]*up+(1-up)*-160)]]}const m=P.m(hold,d),w0=rig.wristAt(H,B,d>0?0:1),w=lp(w0,[hd+d*(P.w[0]+m[0]*on),Y(P.w[1])+m[1]*on],up),S=d>0?s1:s2,e=lp(el(S,w0,d>0?-8.5:11),[hd+d*P.e[0],Y(P.e[1])+m[1]*on*.4],up);return[e,w,[up<.55?'fist':P.h,d*(P.a*up+(1-up)*-160)]]},[e1,w1,h1]=side(1),[e2,w2,h2]=side(-1);
  const art=P.art&&t>A?`<g opacity="${clamp(Math.min(held*5,(A+HOLD-t)*6),0,1).toFixed(2)}">${P.art(held,hd,Y)}</g>`:'';N.arms.innerHTML=rig.clubArt(G,B)+`<g${W?` transform="${W}"`:''}>${P.n==='Air guitar'?art:''}${rig.free(s1,e1,w1,h1,s2,e2,w2,h2)}${P.n==='Air guitar'?'':art}</g>`}
 const tt=`translate(0 ${hip.toFixed(2)}) scale(1 ${tor.toFixed(4)}) translate(0 -256)`,hh=`translate(0 ${(112+bend*7).toFixed(2)}) scale(1 ${(1/tor).toFixed(4)}) rotate(${(P.body?mv('head'):up*Math.sin(t*2.1)*2.5).toFixed(2)} ${hd} 0) translate(0 -112)`;N.torso.setAttribute('transform',W+tt);N.head.setAttribute('transform',hh);N.back.setAttribute('transform',W+tt+hh);const wd=1+((M.wide||1)-1)*fade;N.legs.setAttribute('transform',`${W}translate(${cx} 390) scale(${wd.toFixed(3)} ${leg.toFixed(4)}) translate(${-cx} -390)`)}
function stopPose(){if(!pose)return;cancelAnimationFrame(pose.r);pose=null;N.legs?.removeAttribute('transform');s=fresh();draw()}
function strike(i){const P=POSE[Number.isInteger(i)?i:+rig?.me?.pose||0]||POSE[0];HOLD=P.T||2.5;if(!s||grab)return;if(shot&&!duel)close();stopPose();cancelAnimationFrame(raf);raf=0;s=fresh();if(!shot&&!ball)tee();pose={t:0,P};let l=performance.now();const go=n=>{if(!pose)return;pose.t+=Math.min(.05,Math.max(0,n-l)/1000);l=n;pose.r=requestAnimationFrame(go);poseNow()};pose.r=requestAnimationFrame(go)}
$('poseB').onclick=()=>strike();
// ---- match: pass the phone, closest to the pin, three holes ----
let duel=null;const D=$('duel');
const nm=i=>i?G.nameOf(duel.f.n):'You',newPin=()=>{const b=G.bench('7i');return Math.round(b*(.45+Math.random()*.65))};
function show(h){D.innerHTML=h;D.hidden=false}
function ask(n){const f=G.friends().find(x=>x.n===n);if(!f||duel)return;duel={f,ready:1};show(`<b>Play ${G.nameOf(n)}?</b><p>Pass the phone. Three holes, closest to the pin wins each one.</p><div><button type="button" data-d="go">Play</button><button type="button" class="q" data-d="end">Not now</button></div>`)}
function begin(){close();Object.assign(duel,{ready:0,hole:1,first:0,turn:0,win:[0,0],d:[],pin:newPin()});turn()}
function turn(){const d=duel;close();G.turn(d.turn?{...d.f.S,n:d.f.n}:null);d.wait=1;show(`<b>${d.turn?nm(1)+"'s turn":'Your turn'}</b><p>Hole ${d.hole} of 3. Pin at ${d.pin} yards. ${d.d[1-d.turn]!=null?`Get inside ${yd(d.d[1-d.turn])} yards.`:'Pick any club.'}<br>You ${d.win[0]}, ${nm(1)} ${d.win[1]}</p><div><button type="button" class="q" data-d="end">Quit</button></div>`)}
function scored(r){const d=duel;if(!d||d.ready||!d.wait)return;d.wait=0;const e=r.P.at(-1),off=hyp(e[0]/F.YD-d.pin,e[2]/F.YD);d.d[d.turn]=off;let big=`${yd(off)} yards from the pin`,btn='Pass the phone';
 if(d.d[0]!=null&&d.d[1]!=null){const w=d.d[0]<=d.d[1]?0:1;d.win[w]++;big=`${w?nm(1)+' wins':'You win'} hole ${d.hole}`;d.hole++;d.over=d.hole>3||d.win[w]>1;if(d.over)big=`${w?nm(1)+' wins':'You win'} the match, ${d.win[w]} to ${d.win[1-w]}`;btn=d.over?'Rematch':'Next hole';d.next=()=>{if(d.over)return begin();d.first=1-d.first;d.turn=d.first;d.d=[];d.pin=newPin();turn()};if(d.over)G.cheer(true)}
 else d.next=()=>{d.turn=1-d.turn;turn()};
 show(`<b>${big}</b>${d.d[0]!=null&&d.d[1]!=null?`<p>You ${yd(d.d[0])} yards away, ${nm(1)} ${yd(d.d[1])}</p>`:''}<div><button type="button" data-d="next">${btn}</button><button type="button" class="q" data-d="end">${d.over?'Done':'Quit match'}</button></div>`)}
D.onclick=e=>{const k=e.target.dataset?.d;if(k==='go')begin();if(k==='next')duel.next();if(k==='end'){duel=null;D.hidden=true;close();G.cheer(false);if(G.guest())G.turn(null)}};
fig.addEventListener('click',e=>{const f=e.target.closest?.('[data-fan]');if(f&&!duel)ask(f.dataset.fan)});
fig.addEventListener('keydown',e=>{const f=e.target.closest?.('[data-fan]');if(f&&!duel&&(e.key==='Enter'||e.key===' ')){e.preventDefault();ask(f.dataset.fan)}});
window.Rag={mount,play:strike,svg:()=>svg,stop:stopPose,_s:()=>({s,rig,shot,ball,raf})};
// the page drew him before this file loaded
const v=fig.querySelector('svg');if(v&&G.rig?.())mount(v,G.rig());
})();
