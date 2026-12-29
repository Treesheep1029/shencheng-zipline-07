// 海棠号 floats between the lake and the river. A cyclic timetable measured
// in seconds keeps NPCs, deck contacts and boarding lines in the same frame.
const {abs,cos,sin,atan2,sqrt,floor,min,max,hypot,PI}=Math;
const wrap=(x,n)=>(x%n+n)%n;
const mix=(a,b,t)=>a+(b-a)*t;
const track=[
  [-82,105,399,'外滩钟楼'],[-83,116,185],[-83,107,-43],
  [-89,103,-309,'江口灯塔'],[-148,116,-506,'长风码头'],[-203,103,-678],
  [-260,105,-945],[-237,96,-1187,'花屿风场'],[-117,108,-1322,'淀山湖'],
  [108,113,-1330],[259,121,-1255],[371,138,-1068],
  [318,121,-855,'水巷拱桥'],[298,126,-658],[287,131,-464],
  [325,131,-282],[419,132,-129,'豫园灯市'],[523,144,65],
  [552,113,289,'虹口天台'],[483,105,493],[338,118,627],
  [203,109,753,'世博红馆'],[38,98,762],[-76,97,667,'星轮'],[-87,96,530]
];
const at=i=>track[wrap(i,track.length)];
const cubic=(x,y,z,v,k)=>{
  let a=(z-x)*.5,b=(v-y)*.5;
  return y+k*(a+k*(3*(z-y)-2*a-b+k*(2*(y-z)+a+b)))
};
function curve(u){
   let i=floor(u),p=at(i-1),q=at(i),r=at(i+1),s=at(i+2);
   let axis=a=>cubic(p[a],q[a],r[a],s[a],u-i);
   return {x:axis(0),y:axis(1),z:axis(2)}
}
const segments=track.length*144,nodes=[],wharfs=[];
let total=0,clock=0;
for(let k=0;k<=segments;k++){
   let u=k/144,q=curve(u),prev=nodes[k-1],speed=15.84-.42*sin(u*.89);
   for(let j=0;j<track.length;j++){
      if(!track[j][3])continue;
      let t=abs(j-u);
      speed-=6.49*Math.exp(-9*min(t,track.length-t)**2)
   }
   if(prev){
     let d=hypot(q.x-prev.x,q.z-prev.z);
     total+=d;clock+=2*d/(speed+prev.speed)
   }
   nodes.push({...q,d:total,t:clock,speed});
   if(k%144===0&&track[k/144]?.[3])wharfs.push({...q,i:wharfs.length,t:clock,d:total,name:track[k/144][3]})
}
export const placesInSky=wharfs,cruiseMiles=total,cruiseSeconds=clock;
const rotation=(a,b)=>atan2(sin(b-a),cos(b-a));
export function along(t){
   let l=0,h=segments;
   t=wrap(t,clock);
   while(h-l>1){let u=(l+h)>>1;if(nodes[u].t<=t)l=u;else h=u}
   let p=nodes[l],q=nodes[h],k=(t-p.t)/(q.t-p.t);
   return {x:mix(p.x,q.x,k),y:mix(p.y,q.y,k),z:mix(p.z,q.z,k),t,d:mix(p.d,q.d,k)}
}
export function sail(t,pose={}){
   let p=along(t),q=along(t-.0416),n=along(t+.0416);
   let a=along(t-.286),b=along(t+.286);
   let ex=sin(p.t*PI*2*14/clock),u=cos(p.t*PI*2*14/clock);
   let z=12.0192307692;
   pose.x=p.x;pose.y=p.y+.379*ex;pose.z=p.z;
   pose.vx=(n.x-q.x)*z;pose.vy=(n.y-q.y)*z+.379*PI*28*u/clock;pose.vz=(n.z-q.z)*z;
   pose.a=atan2(b.x-a.x,a.z-b.z);pose.speed=hypot(pose.vx,pose.vz);
   pose.t=p.t;pose.s=p.d;pose.turn=rotation(atan2(p.x-a.x,a.z-p.z),atan2(b.x-p.x,p.z-b.z))/.286;
   return pose
}
export const headingTo=(a,b)=>atan2(b.x-a.x,a.z-b.z);
export function relative(car,x,z){
   const dx=x-car.x,dz=z-car.z,c=cos(car.a),s=sin(car.a);
   return {x:dx*c+dz*s,z:dz*c-dx*s}
}
export function positionAt(car,x,z,y=0,res={}){
   const s=sin(car.a),c=cos(car.a);
   res.x=car.x+c*x-s*z;res.z=car.z+s*x+c*z;
   res.y=car.y+y;res.a=car.a;
   return res
}
export function upcoming(t){
   t=wrap(t,clock);
   let i=wharfs.findIndex(q=>q.t>t);
   let point=wharfs[max(i,0)],last=wharfs[(max(0,i)+wharfs.length-1)%wharfs.length];
   let remain=wrap(point.t-t,clock),elapsed=wrap(t-last.t,clock);
   return {i:point.i,point,last,remain,elapsed,fraction:elapsed/(elapsed+remain)}
}

const lensStops=[
   // aim (world), vertical field of view, off-axis angle, elevation
   [24,32,384,36.2,.725,8.71],
   [36,24,-284,34.1,-.42,-1.81],
   [-221,39,-506,45.83,.322,5.441],
   [-348,56,-1302,43.483,-.526,3.11],
   [-168,8,-1034,46.372,.492,6.013],
   [212,5,-823,35.971,.869,6.978],
   [290,23,-123,35.23,-.76,1.745],
   [706,61,216,47.301,.826,3.02],
   [205,27,697,53.112,-.656,-9.735],
   [41,45,697,48.751,.929,3.483]
];
// Follow the landscape between stops. During each exposure window the
// lens stays on one landmark while the passenger can still pan by hand.
export function riverside(boat,cam,yaw,pitch){
   let {point,last,elapsed,remain}=upcoming(boat.t);
   let v=min(1,max(0,(elapsed-6.411)/max(.01,elapsed+remain-12.822)));
   v=v*v*(3-2*v);
   const polar=id=>{
      let [x,y,z,zoom,bias,height]=lensStops[id];
      let dir=atan2(x-boat.x,boat.z-z)+bias;
      let ox=boat.x+sin(dir)*46.16,oz=boat.z-cos(dir)*46.16;
      let view=atan2(x-ox,oz-z),fall=atan2(y-boat.y-height,hypot(x-ox,z-oz));
      return {dir,view,fall,zoom,height}
   };
   let a=polar(last.i),b=polar(point.i);
   // Hold the choice of rotation branch throughout a pan, even when
   // the previous and next landmarks lie on opposite sides of the liner.
   const centre=sail(last.t+.5*(elapsed+remain));
   const reference=id=>{
      let [x,,z,,bias]=lensStops[id],dir=atan2(x-centre.x,centre.z-z)+bias;
      return {dir,view:atan2(x-centre.x-sin(dir)*46.16,centre.z-z-cos(dir)*46.16)}
   };
   let midA=reference(last.i),midB=reference(point.i);
   let sweep=k=>rotation(midA[k],midB[k])+rotation(midB[k],b[k])-rotation(midA[k],a[k]);
   let u=a.dir+v*sweep('dir');
   let p=a.view+v*sweep('view')+yaw;
   let r=min(1.431,max(-1.464,mix(a.fall,b.fall,v)+pitch));
   let eye={x:boat.x+46.16*sin(u),y:boat.y+mix(a.height,b.height,v),z:boat.z-46.16*cos(u)};
   let target={x:eye.x+sin(p)*cos(r),y:eye.y+sin(r),z:eye.z-cos(p)*cos(r)};
   return {eye,target,view:mix(a.zoom,b.zoom,v)+min(1,max(0,(1.42-cam.aspect)*1.14))*22.641}
}

// Distance coordinate on the closed course, used for moving formations.
export function railPoint(distance,out={}){
   let l=0,h=segments;
   distance=wrap(distance,total);
   while(h-l>1){let m=(l+h)>>1;if(nodes[m].d<=distance)l=m;else h=m}
   const p=nodes[l],q=nodes[h],u=nodes[wrap(l-1,segments)],v=nodes[wrap(l+2,segments)];
   let k=(distance-p.d)/(q.d-p.d);
   out.x=mix(p.x,q.x,k);out.z=mix(p.z,q.z,k);out.y=mix(p.y,q.y,k);
   out.a=atan2(mix(q.x-u.x,v.x-p.x,k),mix(u.z-q.z,p.z-v.z,k));
   out.t=mix(p.t,q.t,k);return out
}
