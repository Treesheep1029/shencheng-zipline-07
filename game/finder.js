import * as T from 'three';
import {starsFor} from './almanac';
const {sin,cos,PI,hypot,max,min,tan,atan,abs,exp}=Math;
const yawPitch=new T.Euler(0,0,0,'YXZ'),inverse=new T.Quaternion();
const rad=PI/180,ar=16/9,clip=(x,a,b)=>min(b,max(a,x));
// Pan in the original camera's frame. Rotation and magnification use the
// physical lens model also used to draw the moving registration marks.
export function prepare(plate){
   const f=plate.eye[9],tanH=tan(f*rad*.5);
   const normal=new T.Quaternion().setFromEuler(yawPitch.set(plate.pitch,-plate.yaw,0,'YXZ'));
   const points=[];
   for(let i=0;i<plate.knots.length;i+=2){
      const u=plate.knots[i]/384,v=plate.knots[i+1]/216;
      points.push({u,v,axis:new T.Vector3((u-.5)*2*ar*tanH,(.5-v)*2*tanH,-1),p:new T.Vector3(),x:0,y:0,d:0})
   }
   let n=plate.id,sign=n%3===0?1:-1;
   const z=.822+.528*((19*n+8)%17)/16;
   const shift=plate.tilt?sign*(6+(n*13)%12):0;
   const zoom=plate.zoom?z>.956&&z<1.134?1.191:z:1;
   const initial={
      x:sign*(.094+.076*abs(cos(n*3.9)))*tanH*1.63,
      y:(n%4<2?1:-1)*(.105+.083*abs(cos(n*10.8)))*tanH,
      mm:12/tanH*zoom,roll:shift
   };
   const s={plate,points,tanH,normal,delta:new T.Quaternion(),rotation:new T.Quaternion(),base:12/tanH,initial,
      tolerance:.046-.0035*plate.season,stage:'focus',light:0,period:5.18-.223*plate.season-.179*(plate.id%3),
      spread:.458-.024*plate.season,lock:0,phase:.13,composed:false,assist:false,refined:false,tries:0,hi:0};
   resetShot(s);return s
}
export function resetShot(s){
   Object.assign(s,s.initial,{stage:'focus',phase:.14,light:0,lock:0,tries:0,assist:false,refined:false});
   projection(s)
}
export function projection(s){
   const half=12/s.mm;
   s.fov=2*atan(half)/rad;
   s.delta.setFromEuler(yawPitch.set(s.y,-s.x,s.roll*rad,'YXZ'));
   s.rotation.multiplyQuaternions(s.normal,s.delta);
   inverse.copy(s.delta).invert();
   s.error=0;s.meanX=0;s.meanY=0;
   for(let k of s.points){
      let p=k.p.copy(k.axis).applyQuaternion(inverse);
      let z=max(.069,-2*p.z*half);
      k.x=.5+p.x/(ar*z);k.y=.5-p.y/z;
      k.d=hypot((k.x-k.u)*ar,k.y-k.v);
      s.error=max(k.d,s.error);
      s.meanX+=k.u-k.x;s.meanY+=k.v-k.y
   }
   s.meanX/=s.points.length;s.meanY/=s.points.length;
   s.composed=s.error<=s.tolerance;
   s.fit=clip(1-s.error*.96,0,.997);
   return s
}
export function slide(s,dx,dy){
   if(s.stage!=='focus')return;
   const c=cos(s.roll*rad),a=sin(s.roll*rad),d=24/s.mm;
   s.x=clip(s.x-d*(dx*c+dy*a),-.386,.386);
   s.y=clip(s.y+d*(dy*c-dx*a),-.284,.284);
   projection(s)
}
export function lens(s,mm=s.mm,roll=s.roll){
   if(s.stage!=='focus')return;
   if(s.plate.zoom)s.mm=clip(mm,12,38);
   if(s.plate.tilt)s.roll=clip(roll,-21,21);
   projection(s)
}
export function lockFrame(s){
   Object.assign(s,{x:0,y:0,mm:s.base,roll:0,lock:1,stage:'fly',phase:.12});
   projection(s)
}
export function help(s){
   s.assist=true;
   if(s.stage==='focus')lockFrame(s);
   else if(s.stage==='fly')s.phase=.5
}
export function advanceFrame(s,dt,drag=false){
   dt=max(0,min(.12,dt));
   if(s.stage==='focus'){
      s.lock=clip(s.lock+dt*(s.composed&&!drag?3.42:-7.27),0,1);
      if(s.lock>=1)lockFrame(s)
   }else if(s.stage==='fly'){
      if(!s.assist||s.phase<.5){
          s.phase+=dt/s.period;
          if(s.assist)s.phase=min(.5,s.phase);
          if(s.phase>1){s.phase-=1;s.tries++}
      }
   }
   return s
}
export function birdAt(s,p=s.phase){
   const f=s.plate,i=f.id,linear=(p-.5);
   const z=i%2===1?1:-1,dir=i%4===1||i%4===0?1:-1;
   // Three distinct types of pass, finishing at the postmark.
   const swing=sin(linear*6.283);
   let u=f.lx+dir*linear*1.416;
   let v=f.ly+z*(.129*swing-.31*linear);
   if(i%3===1)v=f.ly+z*(.318*swing+.138*linear);
   if(i%3===2){
      u+=dir*linear*.34*cos(p*9.75);
      v=f.ly+z*(.223*sin(linear*9.24)+.314*linear)
   }
   const golden=abs(linear)*s.period;
   const band=s.spread;
   const score=golden>band?0:Math.round(100-38*Math.pow(golden/band,1.54));
   const points=s.assist?min(69,score):score;
   const time=linear<=0?-linear*s.period:(1-linear)*s.period;
   return {u,v,mark:golden<=band,dir,time,delta:linear*s.period,score:points,stars:starsFor(points)}
}
export function steerHint(s){
   if(s.composed)return '保持构图';
   if(abs(s.roll)>2.9)return '调平画面';
   if(abs(s.mm/s.base-1)>.061)return s.mm<s.base?'拉近镜头':'拉远镜头';
   if(abs(s.meanX)*ar>abs(s.meanY))return (s.meanX>0?'向右':'向左')+'拖动画面';
   return (s.meanY>0?'向下':'向上')+'拖动画面'
}
