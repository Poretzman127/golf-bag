// Put a real face on the golfer: line a photo up with a contour map, then wrap it onto the head.
// Everything happens on this device. The finished face is kept here too and never goes to the shared database.
(()=>{
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),TW=256,TH=328;
// The map, in the head's own units: x -19.5 to 19.5, y 59 to 109. These spots match the 3D head.
const PTS=[['Forehead',0,61.5],['Temple',-16.4,73],['Temple',16.4,73],['Eye',-7.6,84],['Eye',7.6,84],['Cheek',-18,87],['Cheek',18,87],['Nose tip',0,93],['Mouth corner',-5.4,99.3],['Mouth corner',5.4,99.3],['Jaw',-12.8,102],['Jaw',12.8,102],['Chin',0,108],['Hairline',-10.6,64.8],['Hairline',10.6,64.8],['Eyebrow',-7.6,77],['Eyebrow',7.6,77],['Bottom lip',0,102],['Lower jaw',-7.4,106.2],['Lower jaw',7.4,106.2]];
// how far each spot sticks out, for drawing the contours
const bump=(x,y)=>{const g=(cx,cy,sx,sy)=>Math.exp(-(((Math.abs(x)-cx)/sx)**2)-((y-cy)/sy)**2),r=Math.min(1,Math.hypot(x/19.5,(y-84)/25)),u=clamp((y-79)/13,0,1);return 5*(1-r*r)+4.6*u*(y<94?1:Math.max(0,1-(y-94)/2))*Math.exp(-((x/(1.5+u*1.2))**2))+.8*g(6.6,77,5,2)-1.3*g(7.6,84,3.4,2.4)+1*g(0,99.3,5,2.4)+1.2*g(0,106.5,5,3)+.6*g(11,90,4,4)};
// thin plate spline: the smoothest bend that sends every dot to its place, like flexing a sheet of metal
const U=r2=>r2?r2*Math.log(r2):0;
function spline(src,dst){const n=src.length,N=n+3,A=Array.from({length:N},()=>new Float64Array(N+2));for(let i=0;i<n;i++){for(let j=0;j<n;j++)A[i][j]=U((src[i][0]-src[j][0])**2+(src[i][1]-src[j][1])**2);A[i][i]+=.4;A[i][n]=A[n][i]=1;A[i][n+1]=A[n+1][i]=src[i][0];A[i][n+2]=A[n+2][i]=src[i][1];A[i][N]=dst[i][0];A[i][N+1]=dst[i][1]}
 for(let c=0;c<N;c++){let p=c;for(let r=c+1;r<N;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];const d=A[c][c]||1e-9;for(let r=0;r<N;r++)if(r!==c){const f=A[r][c]/d;if(f)for(let k=c;k<N+2;k++)A[r][k]-=f*A[c][k]}}
 const W=A.map((r,i)=>[r[N]/(r[i]||1e-9),r[N+1]/(r[i]||1e-9)]);return(x,y)=>{let a=W[n][0]+W[n+1][0]*x+W[n+2][0]*y,b=W[n][1]+W[n+1][1]*x+W[n+2][1]*y;for(let i=0;i<n;i++){const u=U((x-src[i][0])**2+(y-src[i][1])**2);a+=W[i][0]*u;b+=W[i][1]*u}return[a,b]}}
let st=null,cb=null;
// undo: remember where everything was before each drag, pinch or button
const spot=()=>JSON.stringify([st.x,st.y,st.s,st.r,st.p]);
function keep(was){if(was!==spot()){st.past.push(was);if(st.past.length>60)st.past.shift()}$('fwU').disabled=!st.past.length}
function undo(){if(!st?.past.length||pts.size)return;[st.x,st.y,st.s,st.r,st.p]=JSON.parse(st.past.pop());$('fwU').disabled=!st.past.length;draw()}
const cv=$('fwC'),CW=320,CH=400;
const home=()=>PTS.map(([,x,y])=>[CW/2+x*6.6,CH/2+(y-85)*6.6]);
function open(file,done){cb=done;pts.clear();const im=new Image();im.onload=()=>{const k=Math.min(1,1400/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(im.src);
  st={c,x:CW/2,y:CH/2,s:Math.max(CW/c.width,CH/c.height),r:0,p:home(),past:[]};$('fwU').disabled=true;$('fwM').textContent='';$('fwEdit').hidden=false;$('fwDone').hidden=true;if(!$('fw').open)$('fw').showModal();draw()};
 im.onerror=()=>alertIn("I couldn't open that picture. Try a JPG or PNG.");im.src=URL.createObjectURL(file)}
function alertIn(t){$('fwEdit').hidden=true;$('fwDone').hidden=true;$('fwM').textContent=t;if(!$('fw').open)$('fw').showModal()}
const inFace=(x,y)=>Math.hypot(x/19,(y-84)/24.6)<=1;
function draw(){const dp=Math.min(3,devicePixelRatio||1);if(cv.width!==CW*dp){cv.width=CW*dp;cv.height=CH*dp}const g=cv.getContext('2d');g.setTransform(dp,0,0,dp,0,0);g.fillStyle='#10271a';g.fillRect(0,0,CW,CH);
 const f=spline(PTS.map(p=>[p[1],p[2]]),st.p),go=(P,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();let on=false;for(const q of P){if(!q){on=false;continue}const[x,y]=f(...q);on?g.lineTo(x,y):g.moveTo(x,y);on=true}g.stroke()};
 g.save();g.globalAlpha=1-$('fwA').value/100;g.translate(st.x,st.y);g.rotate(st.r);g.scale(st.s,st.s);g.drawImage(st.c,-st.c.width/2,-st.c.height/2);g.restore();
 // the contour grid: lines ride up over the brow, nose, lips and chin
 const lift=(x,y)=>inFace(x,y)?[x*(1+bump(x,y)*.004),y-bump(x,y)*.34+1.2]:null;g.lineJoin='round';
 for(let y=61;y<=108;y+=2.6){const P=[];for(let x=-19;x<=19;x+=.7)P.push(lift(x,y));go(P,'#7dffb088',.9)}
 for(let x=-18;x<=18;x+=3){const P=[];for(let y=59.5;y<=108.6;y+=.8)P.push(lift(x,y));go(P,'#7dffb088',.9)}
 const ring=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n*2*Math.PI)),O='#0b2114',W='#ffffff';
 for(const[c,w]of[[O,3.6],[W,1.7]]){go(ring(60,a=>[19*Math.cos(a),84+24.6*Math.sin(a)]),c,w);for(const s of[-1,1]){go(ring(24,a=>[s*7.6+3.7*Math.cos(a),84+1.7*Math.sin(a)]),c,w);go([[s*2.6,78.2],[s*7,76],[s*12,78.4]],c,w)}go([[-1.3,84],[-1.6,90],[-3.1,93.6],[-1.4,95],[0,95.400],[1.4,95],[3.1,93.6],[1.6,90],[1.3,84]],c,w);go([[-5.4,99.3],[-1.7,98.1],[0,98.500],[1.7,98.1],[5.4,99.3],[2.4,101.7],[0,102.1],[-2.4,101.7],[-5.4,99.3],[0,99.600],[5.4,99.3]],c,w)}
 st.p.forEach(([x,y],i)=>{g.beginPath();g.arc(x,y,st.hold===i?10:6.5,0,7);g.fillStyle='#ffd23f';g.fill();g.strokeStyle=O;g.lineWidth=2;g.stroke()});
 if(st.hold!=null){const t=PTS[st.hold][0];g.font='600 15px sans-serif';g.textAlign='center';const w=g.measureText(t).width+16;g.fillStyle='#0b2114e6';g.fillRect(CW/2-w/2,8,w,25);g.fillStyle='#fff';g.fillText(t,CW/2,26);loupe(g,st.p[st.hold])}}
// a magnifier, since a finger covers the spot it's moving
function loupe(g,[x,y]){const R=44,ox=x<CW/2?CW-R-8:R+8,oy=R+8;g.save();g.beginPath();g.arc(ox,oy,R,0,7);g.fillStyle='#10271a';g.fill();g.clip();g.translate(ox,oy);g.scale(2.4,2.4);g.translate(-x,-y);g.translate(st.x,st.y);g.rotate(st.r);g.scale(st.s,st.s);g.drawImage(st.c,-st.c.width/2,-st.c.height/2);g.restore();g.strokeStyle='#ffd23f';g.lineWidth=3;g.beginPath();g.arc(ox,oy,R,0,7);g.moveTo(ox-9,oy);g.lineTo(ox+9,oy);g.moveTo(ox,oy-9);g.lineTo(ox,oy+9);g.stroke()}
const pts=new Map(),at=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*CW/b.width,(e.clientY-b.top)*CH/b.height]};
// Phones sometimes never report a finger lifting, and it would then count as half of a pinch forever.
// The first finger of a new touch, and the browser's own finger count, clear any leftovers.
const lift=()=>{pts.clear();if(st){st.hold=null;if(st.was){keep(st.was);st.was=null}}};
for(const k of['touchstart','touchend','touchcancel'])cv.addEventListener(k,e=>{if(!e.touches.length)lift();else while(pts.size>e.touches.length)pts.delete(pts.keys().next().value)},{passive:true});
$('fw').addEventListener('close',lift);document.addEventListener('visibilitychange',()=>{if(document.hidden)lift()});
cv.onpointerdown=e=>{if(!st)return;if(e.isPrimary)lift();cv.setPointerCapture(e.pointerId);const q=at(e);if(!pts.size)st.was=spot();pts.set(e.pointerId,q);if(pts.size===1){let b=26;st.hold=null;st.p.forEach((p,i)=>{const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<b){b=d;st.hold=i;st.off=[p[0]-q[0],p[1]-q[1]]}})}else st.hold=null;draw()};
cv.onpointermove=e=>{const a=pts.get(e.pointerId);if(!a||!st)return;const q=at(e);if(pts.size>1){const o=[...pts].find(([k])=>k!==e.pointerId)[1],v0=[a[0]-o[0],a[1]-o[1]],v1=[q[0]-o[0],q[1]-o[1]],k=(Math.hypot(...v1)||1)/(Math.hypot(...v0)||1),t=Math.atan2(v1[1],v1[0])-Math.atan2(v0[1],v0[0]),dx=st.x-o[0],dy=st.y-o[1],n=clamp(st.s*k,.02,20)/st.s;st.s*=n;st.r+=t;st.x=o[0]+(dx*Math.cos(t)-dy*Math.sin(t))*n;st.y=o[1]+(dx*Math.sin(t)+dy*Math.cos(t))*n}
 else if(st.hold!=null)st.p[st.hold]=[clamp(q[0]+st.off[0],2,CW-2),clamp(q[1]+st.off[1],2,CH-2)];else{st.x+=q[0]-a[0];st.y+=q[1]-a[1]}pts.set(e.pointerId,q);draw()};
cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);if(st){st.hold=null;if(!pts.size&&st.was){keep(st.was);st.was=null}draw()}};
cv.addEventListener('wheel',e=>{if(!st)return;e.preventDefault();if(!st.wt)st.was=spot();clearTimeout(st.wt);st.wt=setTimeout(()=>{st.wt=0;if(st.was&&!pts.size){keep(st.was);st.was=null}},250);const[x,y]=at(e),k=Math.exp(-e.deltaY*.0015);st.s*=k;st.x=x+(st.x-x)*k;st.y=y+(st.y-y)*k;draw()},{passive:false});
$('fwA').oninput=()=>st&&draw();
$('fwZ').onclick=e=>{const k=e.target.dataset.z;if(!k||!st)return;const was=spot();if(k==='l'||k==='r'){const t=k==='l'?-.035:.035,x=st.x-CW/2,y=st.y-CH/2;st.r+=t;st.x=CW/2+x*Math.cos(t)-y*Math.sin(t);st.y=CH/2+x*Math.sin(t)+y*Math.cos(t)}else{const m=k==='+'?1.06:1/1.06;st.s*=m;st.x=CW/2+(st.x-CW/2)*m;st.y=CH/2+(st.y-CH/2)*m}keep(was);draw()};
$('fwU').onclick=undo;$('fw').addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='z'){e.preventDefault();undo()}});
$('fwR').onclick=()=>{const was=spot();st.p=home();keep(was);draw()};$('fwX').onclick=()=>$('fw').close();
// the wrap: every pixel of the head's skin looks up where it sits in the photo
function wrap(){const c=Math.cos(-st.r),s=Math.sin(-st.r),src=st.p.map(([x,y])=>{const a=x-st.x,b=y-st.y;return[(a*c-b*s)/st.s+st.c.width/2,(a*s+b*c)/st.s+st.c.height/2]}),f=spline(PTS.map(p=>[p[1],p[2]]),src),w=st.c.width,h=st.c.height,I=st.c.getContext('2d').getImageData(0,0,w,h).data;
 const px=(x,y)=>{x=clamp(x,0,w-1.001);y=clamp(y,0,h-1.001);const X=x|0,Y=y|0,u=x-X,v=y-Y,o=(Y*w+X)*4,X1=X<w-1?4:0,Y1=Y<h-1?w*4:0;return[0,1,2].map(i=>(I[o+i]*(1-u)+I[o+X1+i]*u)*(1-v)+(I[o+Y1+i]*(1-u)+I[o+X1+Y1+i]*u)*v)};
 // shrink big photos by averaging, so they don't sparkle
 const step=Math.hypot(src[4][0]-src[3][0],src[4][1]-src[3][1])/15.2*39/TW,n=clamp(Math.round(step),1,4),smooth=(x,y)=>{if(n<2)return px(x,y);const t=[0,0,0];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const q=px(x+(i-(n-1)/2)*step/n,y+(j-(n-1)/2)*step/n);for(let k=0;k<3;k++)t[k]+=q[k]/(n*n)}return t};
 // skin tone from both cheeks and between the brows, for the ears, neck and arms
 const tone=[];for(const[x,y]of[[-10,91],[10,91],[-11,94],[11,94],[-9,92.5],[9,92.5],[0,72],[-4,71.5],[4,71.5]])tone.push(smooth(...f(x,y)));const lum=t=>t[0]*.3+t[1]*.59+t[2]*.11;tone.sort((a,b)=>lum(a)-lum(b));const mid=tone.slice(3,7),skin=[0,1,2].map(i=>mid.reduce((t,q)=>t+q[i],0)/mid.length);
 const o=document.createElement('canvas');o.width=TW;o.height=TH;const g=o.getContext('2d'),im=g.createImageData(TW,TH);for(let j=0;j<TH;j++)for(let i=0;i<TW;i++){const x=-19.5+(i+.5)*39/TW,y=59+(j+.5)*50/TH,r=Math.hypot(x/19.5,(y-84)/25),k=(j*TW+i)*4,m=r>1.04?1:0,q=m?skin:smooth(...f(x,y));for(let t=0;t<3;t++)im.data[k+t]=q[t]*(1-m)+skin[t]*m;im.data[k+3]=255}
 g.putImageData(im,0,0);return{url:o.toDataURL('image/jpeg',.9),skin:'#'+skin.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('')}}
$('fwGo').onclick=()=>{$('fwM').textContent='Wrapping…';setTimeout(()=>{const r=wrap();$('fwM').textContent='';$('fwEdit').hidden=true;$('fwDone').hidden=false;cb(r)},30)};
$('fwBack').onclick=()=>{$('fwEdit').hidden=false;$('fwDone').hidden=true;draw()};
window.FaceWrap={open};
})();
