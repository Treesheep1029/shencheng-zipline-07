// Session negative. Record rendered motion, including the player's exact
// release and the posed skeleton. No canvas readback or replay data in saves.
import * as T from 'three';
const {min,max,hypot}=Math;
const fps=30;
const q2=new T.Quaternion(),v2=new T.Vector3();
function poseNow(mesh){
   const body=mesh.children[0],{bones,hip}=mesh.userData.joints;
   const keys=new Float32Array(17+bones.length*4);
   mesh.position.toArray(keys);mesh.quaternion.toArray(keys,3);
   body.position.toArray(keys,7);body.quaternion.toArray(keys,10);
   bones[hip].position.toArray(keys,14);
   for(let i=0;i<bones.length;i++)bones[i].quaternion.toArray(keys,17+i*4);
   return keys
}
export function readPose(mesh,a,b,t){
   const body=mesh.children[0],{bones,hip}=mesh.userData.joints;
   const position=(o,i)=>o.position.fromArray(a,i).lerp(v2.fromArray(b,i),t);
   const orientation=(o,i)=>o.quaternion.fromArray(a,i).slerp(q2.fromArray(b,i),t);
   position(mesh,0);orientation(mesh,3);position(body,7);orientation(body,10);position(bones[hip],14);
   for(let i=0;i<bones.length;i++)orientation(bones[i],17+i*4);
   mesh.visible=true
}
function spool(g,s){
   const save=g.book.save;
   return {frames:[],marks:[0],span:0,epoch:g.time,v:s.v,lead:g.ped.userData.role,theme:save.theme,
      hour:g.weather.hour,rain:g.weather.rain,after:0,suit:g.ped.userData.look,mm:0}
}
function actions(r){
   if(!r)return null;
   const {code,t,n,at,window,x,ok,winch,reach,suspended,wanted,blow}=r;
   return {code,t,n,at,window,x,ok,winch,reach,suspended,wanted,blow}
}
function line(h){
   if(!h)return null;
   const {x,y,z,side,duration,len,zip,signal}=h;
   return {x,y,z,side,duration,len,zip,signal}
}
export function exposeAction(g,o){
   if(!o.take?.active||o.cineTape)return;
   const s=o.take,c=g.car,p=g.p,{cam}=g;
   const film=s.negative||(s.negative=spool(g,s));
   const pack=film.frames,n=pack.length,last=n?pack[n-1]:null;
   const t=g.time-film.epoch;
   const enter=!last||last.phase!==s.phase||last.retries!==s.retries||last.k!==s.k;
   const close=!enter&&last?.r?.n!==s.r?.n;
   if(last&&(t<=last.ts||!enter&&!close&&t<film.after-.00001))return;
   // Keep the sampler in phase at 60, 90 and 120 Hz. Slow motion and
   // changing device frame rates only affect the gaps between samples.
   if(t>=film.after-.00001)film.after=max(film.after+1/fps,t+.3/fps);
   const u=s.seat.u,passed=s.props.reduce((n,m)=>2*n+Number(m.done),0);
   const props=last&&last.plan===s.props&&last.passed===passed?last.props:s.props?.map(m=>({...m}));
   const data=new Float32Array(15);
   c.mesh.position.toArray(data);c.mesh.quaternion.toArray(data,3);
   cam.position.toArray(data,7);cam.quaternion.toArray(data,10);data[14]=cam.fov;
   const h=g.onFoot?g.fly.hook:null;
   const tr=g.turns.s;
   const turn=tr?{path:tr.path,dir:tr.dir,age:tr.age,gold:tr.gold,sweet:tr.sweet,u:tr.u,flow:tr.flow}:null;
   const pose=g.onFoot?poseNow(p.mesh):null;
   if(pose)film.mm+=pose.byteLength;
   let distance=last?.distance||0;
   const cut=last&&last.retries!==s.retries;
   if(last&&!cut)distance+=hypot(data[0]-last.data[0],data[2]-last.data[2])*Math.sign(c.speed);
   const frame={ts:t,phase:s.phase,k:s.k,retries:s.retries,clock:s.t,timer:s.timer,guide:s.guide,cut:!!cut,
       u,m:s.m,pair:s.pair,which:s.which,armAt:s.armAt,got:s.got,want:s.want,r:actions(s.r),turn,
       pose,air:!!p.air,line:line(h),distance,data,steer:c.steer,speed:c.speed,a:c.a,brake:c.brake,
       props,plan:s.props,passed};
   pack.push(frame);film.span=t;film.mm+=data.byteLength;
   if(enter&&last&&t-film.marks.at(-1)>.235&&(['kick','roof','cross','home','drive','done'].includes(s.phase)||cut))film.marks.push(t)
}
export function processNegative(o){
   const film=o.take.negative;
   if(!film)return;
   o.take.negative=null;
   if(film.frames.length<3||film.span<.5)return;
   film.marks.push(film.span);
   o.cineTape=film
}
export function framePair(tape,time){
   const a=tape.frames;
   let lo=0,hi=a.length-1;
   while(lo+1<hi){
      const i=(lo+hi)>>1;
      if(a[i].ts<=time)lo=i;else hi=i
   }
   const p=a[lo],q=a[hi],f=min(1,max(0,(time-p.ts)/(q.ts-p.ts)));
   if(f>=1)return [q,q,0];
   return q.cut?[p,p,0]:[p,q,f]
}
