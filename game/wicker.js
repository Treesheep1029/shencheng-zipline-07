import * as T from 'three';
import {Batch} from './scenery';
import {ellipse} from './atelier';
import {pure,rods,pad,corners,loop} from './dingkit';
import {mechanicalSwallow} from './minutebird';

const {sin,cos,max,min,sqrt,acos,atan2,hypot}=Math;
const ink=0x111831,blue=0x293a7e,lace=0xffeac5,cream=0xffd180,honey=0xc57639,
      red=0xb93637,lacquer=0x711d31,oak=0x924728,silk=0xffb849,light=0xfff0b6,carob=0x62332d;
const metal=[cream,light,silk,honey,carob,silk],vine=[cream,honey,oak,carob,honey];
const edge=(b,p,w,c,n=5)=>loop(b,p,w,c,n);
function stripe(b,a,e,d,h,c){
   const p=(u,s)=>[a[0]+u*(e[0]-a[0])+d[0]*s,a[1]+u*(e[1]-a[1])+d[1]*s,a[2]+u*(e[2]-a[2])+d[2]*s];
   b.face(p(0,-h),p(0,h),p(1,h),p(1,-h),c)
}
// Woven strips alternate in front of and behind the uprights. The top
// line and barrel curve follow the same quadratic as the raised cane rail.
function basket(b){
   const span=.284,rise=.432;
   const map=(x,y,u=0)=>[x,y+.023-.694*x*x,.194+(.385-.273*x*x)*y-.983*x*x+u];
   for(let i=0;i<=15;i++){
      const x=(i/15-.5)*span*2;
      rods(b,map(x,0),map(x,rise),.0098,vine,5)
   }
   for(let j=0;j<13;j++){
      const y=(j+.5)*rise/13;
      const p=(i,v=0)=>map((i/15-.5)*span*2,y+v,((i+j)%2?1:-1)*.011);
      for(let k=0;k<15;k++)b.face(p(k,-.012),p(k+1,-.012),p(k+1,.012),p(k,.012),(k+j)%2?honey:j%3?silk:cream)
   }
   for(let [d,w,tint] of [[0,.029,vine],[rise,.027,vine],[rise-.035,.012,metal]]){
      const q=Array.from({length:19},(_,i)=>map(span*(i-9)/9,d));
      edge(b,q,w,tint,6)
   }
   for(let d of [-1,1]){
      rods(b,map(d*span,-.067),map(d*span,rise),.024,vine,6);
      ellipse(b,...map(d*span,rise),.032,.034,.034,silk,8,5);
      // Circular carved handles, cord binding, enamel ends.
      const x=d*.302;
      const line=[map(d*span,.346),[x,.281,.069],[x,.244,-.027],[x,.237,-.187],[x,.265,-.294]];
      edge(b,line,.027,vine,6);
      rods(b,[x,.235,-.181],[x,-.067,-.132],.022,metal,6);
      rods(b,[x,.237,-.167],[x,.26,-.282],.032,blue,6);
      for(let i=0;i<3;i++)rods(b,[x,.247+i*.004,-.207-.019*i],[x,.249+i*.004,-.215-.019*i],.0325,i===1?red:light,6);
      ellipse(b,x,.265,-.301,.032,.044,.044,red,8,5)
   }
   // The half ticket folded over the backrest.
   const tag=(x,y,v)=>map(x,y,.017+v);
   pad(b,tag,0,.247,.33,.176,.022,.012,lace,.003);
   edge(b,corners(0,.247,.311,.155,.019).map(([x,y])=>tag(x,y,.0127)),.004,red);
   for(let d of [-1,1]){
      for(let j=0;j<7;j++)rods(b,tag(.102*d,.172+.023*j,.014),tag(.102*d,.183+.023*j,.014),.0027,red,4);
      for(let j=-1;j<=1;j++)stripe(b,tag(.117*d,.247+.028*j,.014),tag(.139*d,.247+.028*j,.014),[0,1,.4],.007,j?red:blue)
   }
   const trace=q=>edge(b,q.map(([x,y])=>tag(x,y,.014)),.011,red,6);
   trace([[-.066,.278],[-.036,.292],[-.036,.2]]);
   trace([[-.061,.2],[-.017,.2]]);trace([[.003,.294],[.063,.294],[.024,.194]]);
   // Separate upholstery, piping and two crossed shoulder belts at the back.
   const seat=(x,z,h)=>[x,h-.066,z-.036];
   pad(b,seat,0,0,.671,.516,.147,.072,lacquer,.015);
   pad(b,(x,z,h)=>seat(x,z,h+.067),0,0,.597,.476,.12,.043,red,.019);
   const seam=corners(0,0,.581,.461,.111,6).map(([x,z])=>seat(x,z,.112));
   edge(b,seam.concat([seam[0]]),.007,silk);
   for(let d of [-1,1]){
      edge(b,[[.22*d,-.069,.047],[.14*d,-.16,.086],[.141*d,-.332,-.057],[.27*d,-.453,-.134]],.034,vine);
      rods(b,[.229*d,-.057,-.163],[.187*d,-.396,-.279],.035,metal,6);
      const x=.209*d;
      const pedal=(a,z,h)=>[x+a,-.497+h,z-.452];
      pad(b,pedal,0,0,.197,.254,.056,.042,ink);
      edge(b,[[.173*d,-.301,-.149],[x,-.479,-.36],[x,-.492,-.548]],.023,metal,6);
      for(let j=0;j<4;j++)rods(b,pedal(-.071,.061-j*.044,.043),pedal(.071,.061-j*.044,.043),.0064,j?cream:honey,4)
   }
}
import {perchSize,seatLevel,seatZ} from './swallowdata';
function cradle(root){
   const b=new Batch();basket(b);
   // The ring is the origin of the bird. Model the chair in rider metres.
   const seat=b.mesh(pure,false);root.add(seat);
   seat.position.set(0,2.063,seatZ/perchSize);
   seat.scale.setScalar(1/perchSize);
   return seat
}
export function clockRider(parent=new T.Group()){
    const bird=mechanicalSwallow(parent),{root}=bird;
    const chair=cradle(root);
    let before=-10,phase=0;
    function animate(t,lens){
       const riding=lens.y<-.06,scale=lens.scale,flash=lens.charge||0;
       root.position.set(0,lens.y-(riding?0:scale*1.12),-seatZ*scale/perchSize);
       root.rotation.set(riding?0:.049+.053*sin(2.607*t),0,riding?0:sin(2.283*t)*.072);
       root.scale.setScalar(scale);
       const dt=min(.076,max(0,t-before));before=t;
       phase+=dt*(riding?.69+min(.4,flash*.46):1.066);
       bird.pose(phase,lens.detail?.085:riding?.628+.184*flash:lens.display?.486:.844,lens.detail===2?.31:lens.detail===1?-.247:0);
    }
    function dispose(){root.removeFromParent();root.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}
    return {...bird,chair,animate,dispose}
}


const inverse=new T.Quaternion(),parent=new T.Quaternion();
const v=new T.Vector3(),n=new T.Vector3(),q=new T.Vector3(),axis=new T.Vector3();
const arc=x=>acos(min(1,max(-1,x)));
// Solve the knees in the plane from each hip joint through its stirrup,
// and the wrists in the moving upper torso's coordinate system.
export function mountPose(m,t,s){
   const {bones,hip,spine,legs,head,arms}=m.userData.joints;
   const pace=Math.min(1,s.speed/52),wind=min(1,.577*pace+.511*s.zoom+.8*s.roll);
   m.userData.pose('rider',t,{boost:s.zoom,lean:s.bank,lift:s.tilt,roll:s.roll,v:pace});
   const scale=m.children[0].scale,base=bones[hip],torso=bones[spine];
   base.rotation.set(0,0,0);
   base.position.set(0,(seatLevel+.041)/scale.y+.081,-.021);
   const bow=-.088-.387*wind+.018*sin(2.485*t);
   torso.rotation.set(bow,.098*s.bank,-.151*s.bank,'YXZ');
   const watch=(1-pace)*.39*sin(t*.869);
   bones[head].rotation.set(.087-bow*.956-.37*s.tilt+.021*cos(t*3.56),watch-.682*s.bank,.263*s.bank,'YXZ');
   inverse.copy(torso.quaternion).invert();
   for(let k=0;k<2;k++){
      const d=k?1:-1,[thigh,knee,ankle]=legs[k];
      const A=.429,B=.395,Y=base.position.y-(seatLevel-.456)/scale.y-.096;
      const X=.209*d/scale.x-bones[thigh].position.x,Z=.381/scale.z+base.position.z;
      const h=hypot(X,Y),D=hypot(h,Z),turn=atan2(X,Y);
      const bend=-arc((D*D-A*A-B*B)/(2*A*B)),pitch=atan2(Z,h)+arc((A*A+D*D-B*B)/(2*A*D));
      bones[thigh].rotation.set(pitch,0,turn,'ZYX');
      bones[knee].rotation.set(bend,0,0);
      bones[ankle].rotation.set(-pitch-bend,-.049*d,-turn,'XYZ');
      const [a,b]=arms[k],upper=bones[a],lower=bones[b];
      v.set(.302*d,seatLevel+.268,-.23).divide(scale).sub(base.position).sub(torso.position).applyQuaternion(inverse).sub(upper.position);
      const p=lower.position.length(),r=hypot(.335,.016);
      const l=min(p+r-.0001,max(.078,v.length()));
      q.copy(v).normalize();
      const w=(p*p+l*l-r*r)/(2*l);
      n.set(.63*d,-.681,.826);n.addScaledVector(q,-n.dot(q)).normalize();
      n.multiplyScalar(sqrt(max(0,p*p-w*w))).addScaledVector(q,w);
      upper.quaternion.setFromUnitVectors(axis.copy(lower.position).normalize(),n.normalize());
      parent.copy(upper.quaternion).invert();
      v.addScaledVector(n,-p).applyQuaternion(parent).normalize();
      lower.quaternion.setFromUnitVectors(axis.set(.016*d,-.335,0).normalize(),v)
   }
}
