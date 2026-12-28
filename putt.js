// Putting caddy: reads a putt from its length, the two slopes and the green speed.
// The physics: a Stimpmeter lets a ball go at 6 ft/s, so a green of speed S slows it by 36/(2S) ft/s every second.
// A slope pulls a rolling ball with 5/7 of g times the grade. The putt is rolled backward from the hole, so it always goes in.
(()=>{
const G=32.17*5/7,CUP=4.25;
// d feet, up and side in percent (up: the hole is higher. side: positive means the left is higher), stimp, past: feet it would roll by
function roll({d,up=0,side=0,stimp=10,past=1.5}){
 const f=18/stimp,wild=Math.hypot(up,side)*G/100>f*.8||up<0&&-up*G/100>f*.72,ax=G*side/100,ay=-G*up/100,net=f-ay,vh=Math.sqrt(2*past*Math.max(net,.30)),h=.004;
 // hole at 0,0 and ball at 0,-d. x is right. The left being higher pulls the ball right
 const back=(q,keep)=>{let x=0,y=0,vx=vh*Math.sin(q),vy=vh*Math.cos(q),t=0;const P=keep?[[0,0,0]]:null;
  for(let i=0;i<9000;i++){const v=Math.hypot(vx,vy);let X=ax-f*vx/v,Y=ay-f*vy/v;const mx=vx-X*h/2,my=vy-Y*h/2,m=Math.hypot(mx,my);X=ax-f*mx/m;Y=ay-f*my/m;
   x-=mx*h;y-=my*h;vx-=X*h;vy-=Y*h;t+=h;if(keep&&i%5===0)P.push([x,y,t]);if(Math.hypot(x,y)>=d)break}
  return{x,y,vx,vy,t,P}};
 let a=-1.45,b=1.45;const miss=q=>Math.atan2(back(q).x,-back(q).y);
 // turning the last roll to the right moves the start to the left, so this falls steadily
 for(let i=0;i<34;i++){const m=(a+b)/2;if(miss(m)>0)a=m;else b=m}
 const r=back((a+b)/2,true),v0=Math.hypot(r.vx,r.vy),aim=d*Math.tan(Math.atan2(r.vx,r.vy))*12;
 const P=r.P.map(p=>[p[0],p[1],r.t-p[2]]).reverse();P.unshift([r.x,r.y,0]);
 return{wild:wild||Math.abs(aim)/12>d*.4,aim,v0,vh,t:r.t,P,flat:v0*v0/(2*f),normal:v0*v0/3.6,slip:net<.45,ok:Math.abs(r.x)<.2}}
const Putt={roll,CUP};if(typeof module!=='undefined'){module.exports=Putt;return}
window.Putt=Putt;
const $=i=>document.getElementById(i),st={d:10,up:0,side:0,stimp:10,past:1.5,phone:''};let ball=0;
const SPEED=[[8,'Slow'],[10,'Normal'],[11.5,'Fast'],[13,'Very fast']],near=v=>Math.max(1,Math.min(4,Math.round(Math.abs(v))));
try{const v=+localStorage.getItem('golfPutt');if(SPEED.some(s=>s[0]===v))st.stimp=v}catch{}
const half=v=>{const n=Math.round(v*2)/2,w=Math.floor(n);return(w||'')+(n%1?'½':'')||'0'},feet=v=>`${half(v)} ${Math.round(v*2)/2>1?'feet':'foot'}`;
// aim is inches from the middle of the hole, minus for left. Golfers count cups from the edge
function aimOf(a){const s=a<0?'left':'right',m=Math.abs(a),out=(m-CUP/2)/CUP;
 if(m<.9)return{big:'Straight',small:'At the middle of the hole.',tab:'Middle',cups:0};
 if(m<1.75)return{big:`Inside ${s}`,small:`Just inside the ${s} edge.`,tab:'Inside',cups:0};
 if(out<.25)return{big:`${s[0].toUpperCase()+s.slice(1)} edge`,small:`Start it at the ${s} edge.`,tab:'Edge',cups:0};
 const n=Math.round(out*2)/2,inch=m<24?`${Math.round(m)} inches`:feet(m/12);
 if(n>=7)return{big:`${feet(m/12)} ${s}`,small:`From the middle of the hole. About ${Math.round(n)} cups.`,tab:feet(m/12).replace(/ .*/,' ft'),cups:n};
 return{big:`${half(n)} cup${n>1?'s':''} ${s}`,small:`Outside the ${s} edge. That's ${inch} from the middle.`,tab:half(n),cups:n}}
Putt.aimOf=aimOf;
function pic(R,A){const X0=180,Y0=62,Y1=292,ext=Math.max(Math.abs(R.aim),...R.P.map(p=>Math.abs(p[0]*12)))+7,k=Math.min(5,138/ext),X=v=>X0+v*12*k,Y=v=>Y0-v*(Y1-Y0)/st.d,c=CUP*k/2,ax=X0+R.aim*k,s=Math.sign(R.aim);
 const fall=[st.side,st.up],m=Math.hypot(...fall),deg=Math.atan2(fall[1],fall[0])*57.3,ar=m?[[62,130],[62,226],[180,178],[298,130],[298,226]].map(([x,y])=>`<path transform="translate(${x} ${y}) rotate(${deg.toFixed(0)}) scale(${(.7+Math.min(m,5)*.12).toFixed(2)})" d="M-15 0H13M4-8L13 0L4 8" fill="none" stroke="#0b2a14" stroke-opacity=".38" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`).join(''):'';
 const d='M'+R.P.map(p=>X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('L')+`L${X0} ${Y0}`,n=Math.min(9,Math.round(A.cups+.25)),cups=Array.from({length:n},(_,i)=>`<circle cx="${(X0+s*(i+1)*2*c).toFixed(1)}" cy="${Y0}" r="${(c*.94).toFixed(1)}" fill="#fff3" stroke="#fff" stroke-width="1.300" stroke-dasharray="3 2.500"/>`).join('');
 // light from the high side, shade on the low side
 const g=m?`<linearGradient id="ptg" x1="${.5-st.side/m/2}" y1="${.5-st.up/m/2}" x2="${.5+st.side/m/2}" y2="${.5+st.up/m/2}"><stop stop-color="#fff" stop-opacity="${Math.min(.34,m*.085)}"/><stop offset="1" stop-color="#04200d" stop-opacity="${Math.min(.40,m*.10)}"/></linearGradient><rect width="360" height="330" fill="url(#ptg)"/>`:'';
 const t=(x,y,w,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" fill="#fff" stroke="#0b2a14" stroke-width="3.500" paint-order="stroke" font-size="15" font-weight="600">${w}</text>`,hs=st.side?t(st.side>0?12:348,178,'High side',st.side>0?'start':'end'):'',tx=Math.max(48,Math.min(312,ax));
 return`<svg viewBox="0 0 360 330" role="img" aria-label="The putt from above. Aim: ${A.big}."><rect width="360" height="330" fill="#4f9d52"/>${g}${ar}${hs}
 ${R.wild?'':`<path d="M${X0} ${Y1}L${ax.toFixed(1)} ${Y0}" stroke="#ffd23f" stroke-width="2.500" stroke-dasharray="7 6"/>`}${R.wild?'':cups}<circle cx="${X0}" cy="${Y0}" r="${c.toFixed(1)}" fill="#0c1a10" stroke="#fff" stroke-width="1.500"/>
 ${R.wild?'':`<path d="${d}" fill="none" stroke="#fff" stroke-width="3.500" stroke-linejoin="round"/><path d="M${ax.toFixed(1)} ${Y0-c-3}l-7-11h14z" fill="#ffd23f" stroke="#0b2a14"/>${t(tx,Y0-c-19,'Aim here')}`}<circle id="ptB" cx="${X0}" cy="${Y1}" r="8" fill="#fff" stroke="#2a3439"/>${t(X0,321,`${st.d} ${st.d===1?'foot':'feet'}`)}</svg>`}
function say(R){const o=[],dn=st.up<=-.5,up=st.up>=.5;
 if(R.wild){o.push([0,"Too steep for this green speed. The ball may not stop near the hole, so barely touch it and play for two putts."]);return o}
 if(up)o.push([1,'Uphill, so hit it with confidence. It breaks less and stops quicker.']);
 if(dn)o.push([0,'Downhill, so be gentle. It breaks more and keeps rolling if you miss.']);
 if(R.slip&&dn)o.push([0,"It's hard to stop here. Just get it started."]);
 if(Math.abs(R.aim)>2)o.push([1,`If you miss, miss on the ${R.aim<0?'left':'right'}. A ball on the high side still has a chance to fall in.`]);
 if(st.d>=25)o.push([1,'From here, just get it within 3 feet. Speed matters more than the line.']);
 if(st.past===3)o.push([0,'Firm takes out break, but the hole plays smaller. Save it for short uphill putts.']);
 return o}
function sheet(){const D=[3,5,10,15,20,30];$('ptH').textContent=`Cups to aim on a ${SPEED.find(s=>s[0]===st.stimp)[1].toLowerCase()} green`;
 $('ptT').innerHTML=`<tr><th>Feet</th>${[1,2,3,4].map(p=>`<th>${p}%</th>`).join('')}</tr>`+D.map(d=>`<tr><td>${d}</td>${[1,2,3,4].map(p=>`<td>${aimOf(roll({d,side:p,stimp:st.stimp}).aim).tab}</td>`).join('')}</tr>`).join('')}
let sheetFor=0;
function read(){cancelAnimationFrame(ball);const R=Putt.now=roll(st),A=aimOf(R.aim),plays=Math.max(1,Math.round(R.flat-st.past)),norm=Math.max(1,Math.round(R.normal-st.past));
 $('ptU').value=Math.abs(st.up)<.5?0:Math.sign(st.up);$('ptS').value=Math.abs(st.side)<.5?0:Math.sign(st.side);$('ptUl').hidden=Math.abs(st.up)<.5;$('ptSl').hidden=Math.abs(st.side)<.5;$('ptUp').value=near(st.up);$('ptSp').value=near(st.side);$('ptG').value=st.stimp;$('ptK').value=st.past;$('ptPh').textContent=st.phone;$('ptPh').hidden=!st.phone;
 $('ptOut').innerHTML=(R.wild?`<p>Aim</p><p class="far">High side</p><p>Too steep to give you a real number.</p>`:`<p>Aim</p><p class="far">${A.big}</p><p>${A.small}</p><p>Hit it like</p><p class="far">${plays} <small>${plays===1?'foot':'feet'}</small></p><p>${plays===st.d?'Same as a flat putt from here.':`That's a flat putt of ${plays} on this green.`}${st.stimp!==10&&norm!==plays?` It's your ${norm}-foot stroke on a normal green.`:''}</p>`);
 $('ptSay').innerHTML=say(R).map(([k,t])=>`<p class="cadw${k?' ok':''}">${t}</p>`).join('');$('ptPic').innerHTML=pic(R,A);$('ptRoll').hidden=R.wild;if(sheetFor!==st.stimp){sheetFor=st.stimp;sheet()}}
function play(){cancelAnimationFrame(ball);const R=Putt.now,b=$('ptB'),X0=180,Y0=62,Y1=292,ext=Math.max(Math.abs(R.aim),...R.P.map(p=>Math.abs(p[0]*12)))+7,k=Math.min(5,138/ext),t0=performance.now();
 const go=n=>{const t=(n-t0)/1000,i=R.P.findIndex(p=>p[2]>=t);if(i<0){const u=Math.min(1,(t-R.t)/.18);b.setAttribute('cx',X0);b.setAttribute('cy',Y0);b.setAttribute('r',8*(1-u));if(u<1)ball=requestAnimationFrame(go);else ball=setTimeout(()=>{if(b.isConnected){b.setAttribute('r',8);b.setAttribute('cy',Y1)}},900);return}
  const a=R.P[Math.max(0,i-1)],c=R.P[i],u=c[2]>a[2]?(t-a[2])/(c[2]-a[2]):1;b.setAttribute('r',8);b.setAttribute('cx',X0+(a[0]+(c[0]-a[0])*u)*12*k);b.setAttribute('cy',Y0-(a[1]+(c[1]-a[1])*u)*(Y1-Y0)/st.d);ball=requestAnimationFrame(go)};ball=requestAnimationFrame(go)}
// ---- the phone as a level. Two readings half a turn apart cancel out the camera bump
let first=null,busy=false;
const tilt=()=>new Promise((ok,no)=>{const L=[],h=e=>{if(e.beta!=null&&e.gamma!=null)L.push([e.beta,e.gamma])};addEventListener('deviceorientation',h);setTimeout(()=>{removeEventListener('deviceorientation',h);if(L.length<5)return no('none');const mid=i=>{const s=L.map(v=>v[i]).sort((a,b)=>a-b);return s[s.length>>1]},spread=i=>{const s=L.map(v=>v[i]);return Math.max(...s)-Math.min(...s)};if(Math.max(spread(0),spread(1))>1.5)return no('move');ok([mid(0),mid(1)])},1800)});
// b tips up toward the hole, g tips down to the right
const fromPhone=(a,b)=>[Math.tan((a[0]-b[0])/2/57.29578)*100,Math.tan((a[1]-b[1])/2/57.29578)*100];Putt.fromPhone=fromPhone;
async function level(){if(busy)return;busy=true;const m=$('ptM'),b=$('ptL');try{if(window.DeviceOrientationEvent?.requestPermission&&!first&&await DeviceOrientationEvent.requestPermission()!=='granted')throw'deny';b.disabled=true;m.textContent='Hold still…';await new Promise(r=>setTimeout(r,700));const t=await tilt();
  if(!first){first=t;m.textContent='Got it. Now spin the phone halfway around on the same spot, so the top points at your ball. Let go and tap again.';b.textContent='Second reading'}
  else{const[u,s]=fromPhone(first,t);first=null;b.textContent='Start over';if(Math.max(Math.abs(u),Math.abs(s))>9)m.textContent="That's too tilted for a green. Lay the phone flat and try again.";
   else{const f=v=>Math.round(Math.max(-6,Math.min(6,v))*10)/10;st.up=f(u);st.side=f(s);const w=(v,a,b)=>Math.abs(v)<.5?'':`${Math.abs(v)}% ${v>0?a:b}`,T=[w(st.up,'uphill','downhill'),w(st.side,'higher on the left','higher on the right')].filter(Boolean).join(', ');st.phone=T?`Your phone says ${T}.`:'Your phone says flat.';m.textContent=st.phone+' Your read is updated.';read()}}
 }catch(e){m.textContent=e==='move'?'It moved. Let go of the phone and tap again.':e==='deny'?'Motion access is off for this page, so use your feet instead.':"This phone isn't sharing its tilt, so use your feet instead."}finally{b.disabled=false;busy=false}}
Putt.wire=()=>{const on=(i,f)=>$(i).onchange=e=>{f(e.target.value);read()};
 $('ptD').oninput=e=>{const v=Math.round(+e.target.value);if(v>=1&&v<=100){st.d=v;read()}};$('ptD').onchange=e=>{e.target.value=st.d};
 on('ptU',v=>{st.up=+v*(+v?near(st.up||2):0);st.phone=''});on('ptUp',v=>{st.up=Math.sign(st.up)*v;st.phone=''});on('ptS',v=>{st.side=+v*(+v?near(st.side||2):0);st.phone=''});on('ptSp',v=>{st.side=Math.sign(st.side)*v;st.phone=''});
 on('ptG',v=>{st.stimp=+v;try{localStorage.setItem('golfPutt',v)}catch{}});on('ptK',v=>st.past=+v);$('ptRoll').onclick=play;$('ptL').onclick=level};
Putt.read=read;Putt.st=st})();
