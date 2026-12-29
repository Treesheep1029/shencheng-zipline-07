import * as T from 'three';
const {sin,cos,max,min,sqrt,PI}=Math;
const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0);
const smooth=T.MathUtils.smoothstep;

// Targets live in the chassis coordinate system. Work in unscaled rig space
// and solve the upper and lower segments separately, retaining both lengths.
// The pole selects the bend side and prevents a flip at full extension.
function limb(root,mid,end){
   const U=mid.position.clone(),V=end.position.clone();
   const a=U.length(),b=V.length();U.normalize();V.normalize();
   const axis=new T.Vector3(),pole=new T.Vector3(),unit=new T.Vector3(),out=new T.Vector3(),q=new T.Quaternion();
   const total=new T.Quaternion(),next=new T.Quaternion();
   return (from,parent,to,px,py,pz,pose)=>{
      axis.copy(to).sub(from);
      const length=max(.0001,axis.length());
      const d=min(a+b-.00001,max(Math.abs(a-b)+.00001,length));
      axis.multiplyScalar(1/length);
      const reach=(a*a-b*b+d*d)/(2*d);
      pole.set(px,py,pz);
      pole.addScaledVector(axis,-pole.dot(axis)).normalize();
      out.copy(axis).multiplyScalar(reach).addScaledVector(pole,sqrt(max(0,a*a-reach*reach)));
      total.setFromUnitVectors(U,unit.copy(out).normalize());
      root.quaternion.copy(q.copy(parent).invert()).multiply(total);
      out.negate().addScaledVector(axis,d).normalize();
      next.setFromUnitVectors(V,out);
      mid.quaternion.copy(q.copy(total).invert()).multiply(next);
      end.quaternion.copy(q.copy(next).invert()).multiply(pose)
   }
}
export function saddle(bones,hip,spine,head,arms,legs,gloves,mesh,rider){
   const H=bones[hip],S=bones[spine],N=bones[head];
   const elbows=arms.map(([a,b])=>limb(bones[a],bones[b],bones[b].children[0]));
   const knees=legs.map(([a,b,c])=>limb(bones[a],bones[b],bones[c]));
   const hipPoint=new T.Vector3(),shoulder=new T.Vector3(),to=new T.Vector3(),offset=new T.Vector3();
   const chest=new T.Quaternion(),orient=new T.Quaternion(),turn=new T.Quaternion();
   return (t,steer,socket)=>{
      const {pace,brake,grips,pegs,bar}=socket;
      const roll=smooth(pace,.2,2.61);
      const rest=1.-roll,fast=smooth(pace,6.4,36.9);
      const breath=.0038*sin(t*2.87)+.0017*fast*cos(11*t);
      const lean=steer*(.027+.029*fast);
      const scale=mesh.scale;
      const lift=socket.wheelie||0;
      const pitch=.627+.104*roll+.169*fast-.07*brake+.154*lift;
      mesh.rotation.set(0,0,0);mesh.position.set(0,0,0);
      H.position.set(-.073*rest+lean*.38,.096+(.821-.026*rest)/scale.y+breath,.022+.058*fast-.024*brake);
      H.rotation.set(-.025*fast,.04*steer,.066*rest-.024*steer);
      S.rotation.set(-pitch+.009*sin(2.77*t),-.113*steer,-.109*steer-.038*rest,'YXZ');
      N.rotation.set(pitch*.831-.44*lift-.032+sin(t*1.7)*.012,-.133*steer,.098*steer-.034*rest,'YXZ');
      chest.copy(H.quaternion).multiply(S.quaternion);
      gloves.grasp();
      for(let i=0;i<2;i++){
          const side=i?1:-1;
          const boot=i?0:rest;
          // Step off the left peg as the bike comes to a standstill.
          to.copy(pegs[i]);
          to.x-=boot*.103;to.y+=(.0028-to.y)*boot;to.z-=boot*.097;
          orient.setFromAxisAngle(Y,-side*(.072+.154*boot));
          const toeAngle=.277+(1-scale.y)*4.73;
          orient.multiply(turn.setFromAxisAngle(X,-.097+boot*(.097-toeAngle)));
          to.sub(rider.position).divide(scale).sub(offset.set(0,-.089+boot*.006,-.045-boot*.128).applyQuaternion(orient));
          hipPoint.copy(bones[legs[i][0]].position).applyQuaternion(H.quaternion).add(H.position);
          knees[i](hipPoint,H.quaternion,to,side*(.517+.35*boot),.053,-1,orient);

          // The long axis of the closed fist follows the rotating grip.
          orient.copy(bar).multiply(turn.setFromAxisAngle(X,1.267-.064*fast));
          orient.multiply(turn.setFromAxisAngle(Y,side*PI*.5));
          to.copy(grips[i]).sub(rider.position).divide(scale).sub(offset.set(-side*.029,-.062,0).applyQuaternion(orient));
          shoulder.copy(bones[arms[i][0]].position).applyQuaternion(S.quaternion)
             .add(S.position).applyQuaternion(H.quaternion).add(H.position);
          elbows[i](shoulder,chest,to,side*(.34+.15*fast),-1,.679,orient)
      }
   }
}
