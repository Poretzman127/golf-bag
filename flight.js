// Ball flight shared by the Swing lab, the ragdoll golfer and the wedge pictures. Meters, seconds, degrees.
(()=>{
const rad=Math.PI/180,YD=.9144;
// ---------- Ball flight: drag and lift tuned to published TrackMan averages ----------
const KIND={driver:{la:13,rpm:2600,sl:13.5,k:.85,lie:47,hz:.05,L:1.06,lean:-3,tee:.05,top:-268},wood:{la:12.5,rpm:3600,sl:17,k:.8,lie:52,hz:.03,L:1.0,lean:2,top:-264},hybrid:{la:14.5,rpm:4400,sl:20,k:.78,lie:57,L:.93,lean:4,top:-260},long:{la:14,rpm:5300,sl:20,k:.76,lie:59,L:.90,lean:5,top:-258},mid:{la:17.5,rpm:7000,sl:24,k:.75,lie:61,L:.86,lean:6,top:-255},short:{la:21.5,rpm:8300,sl:31,k:.74,lie:63,L:.83,lean:6,top:-250},wedge:{la:26,rpm:9200,sl:42,k:.72,lie:64,L:.80,lean:6,top:-242},putter:{la:0,rpm:0,sl:3,k:.9,lie:71,L:.78,lean:1,top:0}};
const SHOT={chip:{la:24,rpm:3200,sl:36,yd:18,roll:1.2,lean:10},pitch:{la:34,rpm:5500,sl:44,yd:42,roll:.25,lean:6},flop:{la:54,rpm:4500,sl:62,yd:20,roll:.12,lean:0},bunker:{la:44,rpm:4200,sl:55,yd:15,roll:.25,lean:0},punch:{la:8.5,rpm:4600,sl:20,yd:125,roll:.16,lean:11}};
const spec=c=>{const k=c.kind==='shot'?(c.id==='punch'?'mid':'wedge'):c.kind,o={...KIND[k],kind:k};const lo=k==='wedge'&&parseInt(c.loft);if(lo){o.la=23+(lo-44)*.7;o.sl=lo-8} // each wedge angle launches higher than the last
 return c.kind==='shot'?{...o,...SHOT[c.id]}:o};
function fly(v0,la,az,rpm,axis,keep){const m=.0459,A=Math.PI*.02135**2,ca=Math.cos(la*rad);let vx=v0*ca*Math.cos(az*rad),vy=v0*Math.sin(la*rad),vz=v0*ca*Math.sin(az*rad),x=0,y=0,z=0,w=rpm*2*Math.PI/60,t=0,h=0,P=keep?[[0,0,0,0]]:0;const dt=v0<25?.008:.02,sa=Math.sin(axis*rad),co=Math.cos(axis*rad);
 while(t<14){const s=Math.hypot(vx,vy,vz),S=w*.02135/s,cd=.21+.305*S,cl=.441*S**.387,q=.5*1.2*A*s*s/m,ux=vx/s,uy=vy/s,uz=vz/s,hz=Math.hypot(ux,uz)||1,fx=ux/hz,fz=uz/hz;
  const lx=-uy*fx*co-fz*sa,ly=hz*co,lz=-uy*fz*co+fx*sa;vx+=q*(-cd*ux+cl*lx)*dt;vy+=(q*(-cd*uy+cl*ly)-9.81)*dt;vz+=q*(-cd*uz+cl*lz)*dt;
  const nx=x+vx*dt,ny=y+vy*dt,nz=z+vz*dt;t+=dt;if(ny<0){const f=y/(y-ny);x+=(nx-x)*f;z+=(nz-z)*f;y=0;if(P)P.push([x,y,z,t]);break}x=nx;y=ny;z=nz;h=Math.max(h,y);w*=Math.exp(-dt/15.3);if(P&&(P.length<4||t-P[P.length-1][3]>.05))P.push([x,y,z,t])}
 return{x,z,h,t,P,land:Math.atan2(-vy,Math.hypot(vx,vz))/rad,vx,vz}}
const rollOf=(sp,f)=>{const c=Math.hypot(f.x,f.z);return sp.roll!=null?c*sp.roll:c*.0055*Math.max(0,52-f.land)};
const speedMemo={};
function speedFor(id,sp,yd){const k=id+yd;if(speedMemo[k])return speedMemo[k];let a=3,b=95;for(let i=0;i<22;i++){const v=(a+b)/2,f=fly(v,sp.la,0,sp.rpm,0);(Math.hypot(f.x,f.z)+rollOf(sp,f))/YD<yd?a=v:b=v}return speedMemo[k]=(a+b)/2}
window.BallFlight={spec,fly,rollOf,speedFor,YD,rad};
})();
