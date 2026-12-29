import * as T from 'three';
const {atan2,hypot,min,max,abs}=Math;
// Leave the sky and street lamps in shot without letting signal heads
// cover the crossing. Each corner has its own composition on each lens.
const streets=[
   [-7.38,7.31,17.83,53,.62],[5.61,4.06,14.1,62,1.37],[-6.33,3.92,12.61,57,1.47],
   [-5.711,4.281,15.62,62,1.45],[6.35,3.32,13.2,59,1.28],[5.28,5.92,-14.97,56,1.23],
   [10.413,6.74,-4.413,62,.32],[-5.47,3.218,12.36,61,1.99],[-8.1,6.14,-9.97,51,.86]
];
const close=[
   [-6.7,1.34,14.16,54,1.1],[2.3,1.76,10.47,58,1.49],[-2.18,2.08,12.63,58,1.72],
   [3.7,1.42,14.08,57,1.11],[7.5,2.26,15.23,65,2.46],[6.14,1.87,-14.13,56,1.73],
   [10.58,2.01,-3.72,65,.52],[-5.67,1.43,13.92,58,2.78],[-7.93,2.25,-11.97,68,2.85]
];
const overhead=[
   [9,23,14,60,.44],[-5.61,31.96,6.32,61,0],[4.66,17.921,-12.11,57,.26],
   [7.12,28.28,-4.319,61,.6],[-12,17.54,11.48,62,.28],[-4.62,14.29,-13.12,62,.71],
   [-.114,32.94,.421,54,0],[9.617,23.1,14.48,58,.78],[3.418,17.315,-15.09,56,.63]
];

const inverse=new T.Matrix4(),tilt=new T.Euler(),pt=new T.Vector3();
const fields=[],prime=new T.Vector3();
export const coverCount=(o,crowd)=>max(0,Math.ceil(o.count*crowd-1e-7));

// Project the actual crossing group into the commissioned camera. A narrow
// viewport can still include them if we widen the lens by a few degrees.
// This is shared by the live shutter hint and the starting photo preset.
function setup(o,id,aspect,pos,g){
   const {x,z,index}=o;
   const horizontal=aspect>1;
   let [a,h,b,f,d]=[streets,close,overhead][id][index];
   if(!horizontal){
       const u=max(.5,aspect);
       if(id===2){h*=.94/u;f+=7;if(index===5){h*=1.34;f+=7}}
       else if(!id){h=min(11.4,h+2.64);f+=20.5;if(index===3){a=-4.36;h=10.7;b=16.63;f=87}}
       else {f+=17;if(index===2){f=86;b=15.67}}
   }
   pos.set(x+a,h,z+b);
   const yaw=atan2(-a,b),pitch=atan2(d-h,hypot(a,b));
   let need=0;
   if(g&&id===o.shot){
      inverse.makeRotationFromEuler(tilt.set(pitch,-yaw,0,'YXZ')).transpose();
      let live=0;fields.length=0;
      for(let w of g.cityLife.plaza.out){
         if(!w.visible||w.plaza!==o.p)continue;
         live++;
         if(!w.crossing)continue;
         pt.set(w.x-pos.x,w.y+.953-pos.y,w.z-pos.z).applyMatrix4(inverse);
         if(pt.z>=-.12)continue;
         fields.push(max(abs(pt.x)/(.931*aspect),abs(pt.y)/.866)/-pt.z)
      }
      const n=min(live,coverCount(o,g.book.save.settings.crowd));
      if(n>fields.length)need=180;
      else if(n){
         fields.sort((a,b)=>a-b);
         need=Math.atan(fields[n-1])*360/Math.PI;
         f=min(94,max(f,need))
      }
   }
   return {f,yaw,pitch,enough:need<=94}
}
export function readyView(o,g){
   return setup(o,o.shot,g.cam.aspect,prime,g).enough
}
export function arrange(o,cam,pos,g){
   o.frame=(o.frame+1)%3;
   return setup(o,o.frame,cam.aspect,pos,g)
}
