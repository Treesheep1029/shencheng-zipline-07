// Stay planted on the board through the tuck and roll. Hip, knee and
// ankle are a two-link chain terminating at the two binding pads.
import * as T from 'three';
const {sin,cos,PI,atan2,hypot,min,max,acos}=Math;
const safe=a=>acos(max(-1,min(1,a)));
const A=.429,B=.395;
const turn=new T.Quaternion(),knee=new T.Quaternion(),foot=new T.Quaternion(),rot=new T.Euler();
export function wakePose(r,{bones,hip,spine,head,legs,arms},t){
   let air=r.toss?.u||0,open=r.toss?.perfect;
   const n=r.x/17,v=min(1,r.speed/31),lean=max(-1,min(1,r.dx*.049));
   let h=.755-.086*v-.056*Math.abs(lean)+.017*sin(t*6.42);
   const crouch=sin(PI*air),fold=max(crouch,.721*r.kick*r.water);
   h-=fold*.152;
   let z=.026+.028*v+.037*cos(t*6.11);
   bones[hip].position.set(0,h,z);bones[hip].rotation.set(0,0,0);
   bones[spine].rotation.set(-.117-.136*v-.392*fold+.083*lean,.452+.156*v-.092*lean,.086+.156*lean+.014*sin(6.11*t));
   bones[head].rotation.set(.099+.169*v+.248*fold,-.449-.18*v-.061*n,-.092-.087*lean);
   for(let i=0;i<2;i++){
      const s=i?1:-1;
      const [a,b,c]=legs[i],[arm,elbow]=arms[i];
      const dy=h-.114,dz=s*.269-z,dx=s*.043;
      let vertical=hypot(dy,dx),d=hypot(vertical,dz);
      let bend=-safe((d*d-A*A-B*B)/(2*A*B));
      let theta=atan2(-dz,vertical)+safe((A*A+d*d-B*B)/(2*A*d));
      turn.setFromEuler(rot.set(theta,0,atan2(dx,dy),'ZXY'));
      bones[a].quaternion.copy(turn);bones[b].rotation.set(bend,0,0);
      knee.setFromEuler(rot.set(bend,0,0));
      foot.multiplyQuaternions(turn,knee).invert().multiply(knee.setFromEuler(rot.set(-.012,i?-.326:.285,0)));
      bones[c].quaternion.copy(foot);
      bones[arm].rotation.set(i?1.06+.286*v:-.528+.389*fold,.142*s,s*(i?.87:1.05+.174*v+.319*lean-.41*fold));
      bones[elbow].rotation.set(i?.62:.317+.221*fold,.082*s,-.073*s)
   }
   const turnBy=r.toss?.side||1;
   const phase=air*air*(3-2*air);
   return {pitch:.017+.034*min(1,v)+.016*v*sin(t*8)+.204*crouch-(open?phase*2*PI:0),
       turn:turnBy*(open?.416*crouch:phase*2*PI)+lean*.276,
       roll:.174*lean+.053*sin(t*3.3)+turnBy*crouch*(open?.555:.183)}
}
