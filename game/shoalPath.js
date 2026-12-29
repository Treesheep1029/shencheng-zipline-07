// 灯鲤渡 · metre/second coordinates, shared by physics, scenery and the HUD.
const {sin,cos,atan2,hypot,min,max,abs,PI}=Math;
const clamp=(v,a,b)=>min(b,max(a,v));
const mid=(a,b,k)=>a+(b-a)*k;
export const schools=[
   ['外滩天台',16.6,30.04,456.9],
   ['白露',-17,62,398,0xf6ead1,0xffbf45,0x007e81],
   ['豆沙',-84,95,358,0xeb4b36,0xffbd43,0x7b1a37],
   ['天青',-156,128,386,0x04adaa,0xffeaa4,0x133d85],
   ['玉兰',-187,161,462,0xf384a0,0xffe8b7,0xba2952],
   ['琥珀',-151,195,526,0xffa234,0xffecb0,0xbb3127],
   ['流萤',-84,228,558,0x6758c1,0xffc661,0x283475],
   ['追日',-15,260,531,0xf24b28,0xffe27b,0xac2844],
   ['云海里口',-45.63,306.811,458.6]
].map(([name,x,y,z,main,gold,shade],i)=>({i,name,x,y,z,main,gold,shade}));
export function bearing(p,q){return atan2(q.x-p.x,p.z-q.z)}
export function swim(i,t,out={}){
   let a=schools[i],{x,y,z}=a;
   if(!i||i===8)return Object.assign(out,{i,x,y,z,vx:0,vy:0,vz:0,a:bearing(a,schools[i?7:1]),turn:0});
   let axis=bearing(schools[i-1],schools[i+1]),dx=sin(axis),dz=-cos(axis);
   let w=.368+.0297*(i%4),v=1.131*w,u=t*w+i*2.217,l=t*v+i*.813;
   let a1=5.383*sin(u),b1=7.319*cos(l),h=3.117*sin(1.64*u+.237);
   let da=5.383*w*cos(u),db=-7.319*v*sin(l);
   out.x=x+dx*a1-dz*b1;out.z=z+dz*a1+dx*b1;out.y=y+h;
   out.vx=dx*da-dz*db;out.vz=dz*da+dx*db;out.vy=3.117*1.64*w*cos(1.64*u+.237);
   out.a=axis+.533*sin(l+.713);out.turn=.533*v*cos(l+.713);
   out.i=i;
   return out
}
export const tideDistance=(p,q)=>hypot(p.x-q.x,p.y-q.y,p.z-q.z);
export const pearlAt=(p,link,along,height,side=0)=>({
    x:p.x+link.ux*along-link.uz*side,
    z:p.z+link.uz*along+link.ux*side,
    y:p.y+height
});
// Compute winch speed and angular velocity from a harness velocity. These
// make the end of the powered swing tangent to a free projectile at release.
function polar(x,y,vx,vy){
   const length=hypot(x,y);
   return {length,theta:atan2(x,y),rate:(x*vx-y*vy)/length,omega:(vx*y+vy*x)/(length*length)}
}
export const weight=31.44;
const flightFloor=(rise,end)=>{const v=end===8?21:7.1;return (v+Math.sqrt(max(0,v*v+2*weight*rise)))/weight};
export const arcBounds=[.845,1.156,1.468];
export function tetherCourse(from,goal,now){
    const start={x:from.x,y:from.y,z:from.z};
    let span=1.413,air=1.18,land,dist;
    // Extrapolate several times so the far end is a point on the future
    // saddle, even if a fish turns at the instant the pilot lets go.
    for(let i=0;i<4;i++){
       land=swim(goal,now+span+air);
       dist=hypot(land.x-start.x,land.z-start.z);
       span=clamp(.755+dist*.00883+(goal%3)*.067,1.211,1.827);
       air=max(goal===7&&start.y>294?1.726:0,clamp(.493+dist*.0094,.859,1.571),flightFloor((land.y-start.y)*(goal===8?.338:.508),goal))
    }
    const ux=(land.x-start.x)/dist,uz=(land.z-start.z)/dist,dy=land.y+.036-start.y;
    const pivotX=dist*(dy>0?.318:.476),pivotY=max(23.287,.398*dist)+max(0,dy)*.847;
    const tailX=dist*(dy>0?.513:.594),tailY=dy*(goal===7&&dy<0?.033:goal===8?.662:.493)+(dy>0?1.813:3.271);
    const swing0=polar(-pivotX,pivotY,dist*.37/span,goal===7&&dy<0?24.37:11.33);
    const swing1=polar(tailX-pivotX,pivotY-tailY,(dist-tailX)/air,(dy-tailY)/air+air*weight*.5);
    const q={start,land,dist,dy,ux,uz,span,air,goal,pivotX,pivotY,swing0,swing1,tailX,tailY,now};
    q.anchor=pearlAt(start,q,pivotX,pivotY+1.43);
    q.gates=[-1,1].map(s=>pearlAt(start,q,tailX,tailY+1.191,s*6.353));
    return q
}
function hermite(a,b,m,n,t){
   return a+t*(m+t*(3*(b-a)-2*m-n+t*(2*(a-b)+m+n)))
}
export function reel(q,seconds,lean=0){
   let {span,swing0:a,swing1:b,pivotX,pivotY,start}=q,phase=seconds/span,u=min(phase,1);
   let r=hermite(a.length,b.length,a.rate*span,b.rate*span,u);
   let theta=hermite(a.theta,b.theta,a.omega*span,b.omega*span,u);
   if(phase>1){
       let t=(phase-1)*span;
       r+=b.rate*t*.91/(1+t*.646);theta+=b.omega*t/(1+.281*t)
   }
   let side=lean*6.353*sin(min(1,phase)*PI*.5);
   // The transverse component is included in the rendered cable's length.
   const point=pearlAt(start,q,pivotX+r*sin(theta),pivotY-r*cos(theta),side);
   return {...point,length:hypot(r,side),theta,phase,side}
}
export function coast(q,seconds,lean,auto=false){
   const from=reel(q,seconds,lean),err=from.phase-1;
   const hot=!auto&&from.phase>=arcBounds[0]&&from.phase<=arcBounds[1];
   const duration=max(flightFloor(q.land.y-from.y+.33,q.goal),clamp(q.air-err*.672+(hot?0:.119),.724,2.522));
   const end=swim(q.goal,q.now+seconds+duration);
   end.y+=.036;
   const drop=end.y-from.y;
   const vx=(end.x-from.x)/duration,vz=(end.z-from.z)/duration;
   // The release spring supplies the missing impulse on an early/late cast.
   // After release gravity is the only force applied before landing.
   const vy=drop/duration+duration*.5*weight;
   return {from,end,duration,vx,vy,vz,hot,grade:hot?abs(err)<.063?2:1:0,err,auto}
}
export function freeArc(o,t){
   const v=min(t,o.duration),q=o.from;
   return {x:q.x+v*o.vx,z:q.z+v*o.vz,y:q.y+v*(o.vy-.5*weight*v),vy:o.vy-weight*v}
}
export function zipCourse(from,goal,t){
   const next=swim(goal,t);
   const span=clamp(tideDistance(from,next)*.01172+.293,.5,1.937);
   const end=swim(goal,t+span);
   return {from:{x:from.x,y:from.y,z:from.z},goal,end,span,peak:goal===8||goal===7&&from.y>294?24.889:clamp(7.3+.062*tideDistance(from,end),7.9,16)}
}
export function zipArc(o,seconds){
    let t=min(1,seconds/o.span),u=t*(.661+.339*t*(3-2*t)),a=o.from,b=o.end;
    return {x:mid(a.x,b.x,u),z:mid(a.z,b.z,u),y:mid(a.y,b.y+.036,u)+sin(PI*u)*o.peak}
}
