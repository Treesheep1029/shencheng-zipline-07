import * as T from 'three';
import {pressTime,flyingTime} from './pointlaunch';
const {sin,cos,PI,atan2,hypot,min,max}=Math;
const {smoothstep:curve,lerp}=T.MathUtils;
const acos=x=>Math.acos(min(1,max(-1,x)));
const e=new T.Euler(),hipRot=new T.Quaternion(),ankle=new T.Quaternion(),hinge=new T.Quaternion();
const A=.429,B=.395;
function plant(bones,legs,i,front,y,z,drive,tuck,weight){
  // Hold each sole at the contact coordinate while the pelvis travels.
  // Abduction is in the coronal plane, before bending the knee.
  const [a,b,c]=legs[i],side=i?1:-1;
  const pitch=-(front?.117*drive:.533*drive+.103*tuck);
  const h=y-(.098-.184*sin(pitch)+.089*(cos(pitch)-1));
  const dx=side*(front?.079:.05),dz=(front?-.203:.184)-z+(front?.016:.047)*drive;
  const vertical=hypot(h,dx),d=hypot(vertical,dz);
  const bend=-acos((d*d-A*A-B*B)/(2*A*B));
  const thigh=atan2(-dz,vertical)+acos((A*A+d*d-B*B)/(2*A*d));
  hipRot.setFromEuler(e.set(thigh,0,atan2(dx,h),'ZXY'));
  hinge.setFromEuler(e.set(bend,0,0));
  ankle.multiplyQuaternions(hipRot,hinge).invert().multiply(
      hinge.setFromEuler(e.set(pitch,-.068*side,0,'YXZ')));
  bones[a].quaternion.slerp(hipRot,weight);
  bones[b].quaternion.slerp(hinge.setFromEuler(e.set(bend,0,0)),weight);
  bones[c].quaternion.slerp(ankle,weight)
}
export function launchPose(o,{bones,hip,spine,head,legs,arms},f){
  const air=o.state===2,arrive=o.state===0,n=o.side||1;
  let weight=arrive?1-curve(o.remaining,.003,min(o.span*.71,.247)):
      air?1-curve(o.t,.39,flyingTime):o.loaded?1:1-curve(-o.remaining,.066,.164);
  if(weight<.001)return f;
  function pose(i,x,y=0,z=0){
     const q=bones[i].rotation;q.set(lerp(q.x,x,weight),lerp(q.y,y,weight),lerp(q.z,z,weight))
  }
  function shift(y,z){
     const h=bones[hip].position;h.x*=1-weight;h.z=lerp(h.z,z,weight);h.y=lerp(h.y,y,weight)
  }
  function rotate(x,y,z){
     f.pitch=lerp(f.pitch,x,weight);f.turn=lerp(f.turn,y,weight);f.roll=lerp(f.roll,z,weight)
  }
  if(!air){
    const u=o.loaded?o.t/pressTime:0;
    const dive=curve(u,0,.405),drive=curve(u,.431,1);
    const tuck=dive*(1-drive)+(o.loaded?0:.43*curve(-o.remaining,0,.102));
    const y=.733-.207*tuck+.115*drive,z=.023+.063*tuck-.195*drive;
    shift(y,z);rotate(0,0,0);
    pose(hip,0);pose(spine,-.371-.601*tuck-.224*drive,n*(.113-.305*drive),n*.048);
    pose(head,.334+.472*tuck+.192*drive,-n*(.126-.224*drive),-n*.05);
    for(let i=0;i<2;i++){
       const side=i?1:-1,front=side===n,[arm,elbow]=arms[i];
       plant(bones,legs,i,front,y,z,drive,tuck,weight);
       // The cable-side hand sweeps back while the other arm punches up.
       pose(arm,front?-.63-.191*tuck-.372*drive:-.847+.484*tuck+2.481*drive,
           .09*side,side*(front?.383+.316*tuck:.494+.315*tuck-.287*drive));
       pose(elbow,front?.446+.129*tuck:.754+.383*tuck+.23*drive)
    }
  }else{
    const u=curve(o.t,0,.194),h=curve(o.t,.116,.517);
    const sweep=sin(PI*min(1,o.t/.624));
    const rush=o.brisk?1:0;
    shift(.848+.094*u,-.172*(1-u));
    rotate(-(.746+.178*rush)*u-.115*h,n*.099*sweep,n*(-.256*sweep+(o.turn||0)*.067));
    pose(hip,0,n*(.049*u+.144*sweep),-.052*n*u);
    pose(spine,-.596+.417*u-.165*h,-n*(.198+.148*sweep-.431*h),n*(.077+.049*sweep));
    pose(head,.506+.232*u+.07*rush,-n*(-.172+.277*h),n*(.124*sweep-.077));
    for(let i=0;i<2;i++){
      const side=i?1:-1,front=side===n,[a,k,b]=legs[i],[arm,elbow]=arms[i];
      pose(a,front?.512+.756*sweep-.418*u-.139*rush:-.125-.242*u+.061*sweep,.054*side,side*(.137+.133*sweep));
      pose(k,front?-.855-.571*sweep+.402*h:-.638+.42*u-.244*h);
      pose(b,front?.288-.226*u:-.264-.097*u,0,-side*.052);
      pose(arm,front?-1.107+.412*u+.312*h:1.634+1.049*u-2.313*h,
          side*(front?.058:-.077),side*(front?.383+.717*sweep:.231+1.104*h));
      pose(elbow,front?.446-.273*u:.984-.734*u+.052*h)
    }
  }
  return f
}
