import * as T from 'three';
import {Batch} from './scenery';
import {above17,lane17,route17,routeStops} from './dingline';
import {shell,lamps,lacquer,finish,rods,anchor} from './dingkit';
import {cyl} from './atelier';
const {cos,sin,abs,PI,min,max,hypot,round}=Math;
const {rim,coal,iron,bone,gilt,trim,chrome}=shell;
const N=144,step=route17.length/N;
const pair=.411,hi=6.841;
function cable(s,u,p={}){
   lane17(s,p);
   const low=.133*sin(PI*s/step)**2;
   p.x+=u*pair*cos(p.a);p.z+=u*pair*sin(p.a);p.y+=hi-low;
   return p
}
const hook1=new T.Vector3(),hook2=new T.Vector3(),lineEnd=new T.Vector3();
const toward=new T.Vector3(),up=new T.Vector3(0,0,1),rest=new T.Vector3(0,1,0),toe=new T.Vector3();
const snap=new T.Matrix4(),mark={},rear=new T.Vector3();
const barLength=6.662,at=.728;
function tip(s,sign,a){
   let guess=6.39;
   // The shoes trail behind the hinge on the *curved* feeder. Newton's
   // correction includes the actual derivative through grades and turns.
   for(let i=0;i<4;i++){
      const pointAt=(d,w)=>{let p=cable(s-d,sign,mark);return w.set(p.x,p.y,p.z).distanceTo(a)};
      const n=pointAt(guess,hook1);
      const slope=(pointAt(guess+.034,hook2)-n)/.034;
      guess+=(barLength-n)/max(.29,slope);
   }
   cable(s-guess,sign,mark);return lineEnd.set(mark.x,mark.y,mark.z)
}
export function overhead(root){
   const rigs=[];
   for(let k of [-1,1]){
      let pivot=anchor(root,.442*k,3.483,at);
      const b=new Batch(),g=new Batch();
      const hub=coal;
      b.rod(0,0,0,0,0,barLength,.043,.022,0x323344,9);
      for(let [d,l,r,c] of [[0,.51,.076,hub],[.513,.129,.071,chrome],[.646,.418,.058,trim],[1.071,.84,.054,rim],[2.001,.104,.06,chrome],[2.305,1.416,.039,bone],[5.56,.81,.036,trim],[6.34,.262,.052,coal]]){
         b.rod(0,0,d,0,0,d+l,r,r*.991,c,9)
      }
      for(let j=0;j<9;j++){
         let z=1.086+j*.086;
         b.rod(0,0,z,0,0,z+.037,.093,.093,hub,10)
      }
      b.rod(0,.093,.366,0,.01,2.894,.012,.012,gilt,6);
      b.rod(-.147,0,0,.147,0,0,.096,.096,trim,12);
      const shaft=b.mesh(lacquer);pivot.add(shaft);
      const cap=anchor(root,0,0,0);
      g.box(0,.014,0,.088,.061,.357,0x423c46);
      g.box(0,.055,0,.116,.024,.138,gilt);
      for(let i of [-1,1])g.box(i*.056,.035,0,.038,.062,.269,chrome);
      cap.add(g.mesh(lacquer));
      let l=new Batch();
      cyl(l,0,0,0,1,.009,iron,6);
      const rope=l.mesh(finish,false);root.add(rope);
      rope.position.set(.386*k,1.349,5.195);
      rigs.push({k,pivot,cap,rope})
   }
   return s=>{
      if(!root.parent)return;
      root.updateWorldMatrix(true,false);
      snap.copy(root.matrixWorld).invert();
      for(let {k,pivot,cap,rope} of rigs){
         const p=pivot.position;
         rear.copy(p).applyMatrix4(root.matrixWorld);
         tip(s,k,rear);
         const end=toe.copy(lineEnd).applyMatrix4(snap);
         toward.subVectors(end,p);pivot.quaternion.setFromUnitVectors(up,toward.normalize());
         cap.position.copy(end);cap.rotation.y=lane17(s).a-mark.a;
         toward.subVectors(end,rope.position);rope.scale.y=toward.length();rope.quaternion.setFromUnitVectors(rest,toward.normalize())
      }
   }
}
export function wireNetwork(g){
   const root=new T.Group();g.scene.add(root);
   const {near}=g.world,clusters=[],sites=[];
   function clear(p,r){
      if(routeStops.some(q=>hypot(q.sign.x-p.x,q.sign.z-p.z)<2.35||hypot(q.door.x-p.x,q.door.z-p.z)<2.23))return false;
      const node=min(abs(p.x-round(p.x/82)*82),abs(p.z-round(p.z/82)*82));
      if(node<7.62)return false;
      return !near(p.x,p.z).some(o=>!o.anchorOnly&&o.h>p.y+.319&&(o.bottom||0)<p.y+7.53&&abs(o.x-p.x)<o.w*.5+r&&abs(o.z-p.z)<o.d*.5+r)
   }
   function head(b,g,j,p){
      const s=j*step;
      let start=null;
      for(let dx of [0,1.75,-1.75,3.26,-3.26,5.14,-5.14]){
         for(let lateral of [4.372,5.217,3.959,6.117]){
            let q=above17(s+dx,lateral);
            if(!q.turn&&clear(q,.678)){start=q;break}
         }
         if(start)break
      }
      if(!start)return null;
      let {x,y,z}=start;
      sites.push([x,y,z]);
      const arm=(d,h)=>[x+(p.x-x)*d,y*(1-d)+p.y*d+h,z+(p.z-z)*d];
      const a=arm(0,.02),c=arm(0,7.553),d=arm(1.218,7.312);
      rods(b,a,c,.119,iron,8,.06);
      cyl(b,x,y,z,.51,.196,rim,10,.151);
      for(let v of [.446,1.624,4.972,6.378,7.197])cyl(b,x,y+v,z,.061,v<2?.151:.128,trim);
      rods(b,arm(0,7.269),d,.05,rim,7,.035);
      rods(b,arm(0,6.219),arm(.458,7.286),.033,iron);
      cyl(b,x,y+7.469,z,.19,.113,chrome,7,.03);
      g.box(x,y+5.506,z,.181,.167,.185,shell.lamp);
      return start
   }
   for(let start=0;start<N;start+=12){
      const b=new Batch(),l=new Batch();
      for(let j=start;j<start+12;j++){
         const p=lane17(j*step);
         if(j%2===0)head(b,l,j,p);
         const pt=(d,h)=>[p.x+cos(p.a)*d,p.y+h,p.z+sin(p.a)*d];
         rods(b,pt(-.792,7.09),pt(.792,7.09),.022,iron,4);
         for(let k of [-1,1]){
            rods(b,pt(k*pair,hi),pt(k*pair,7.314),.022,iron,6);
            rods(b,pt(k*pair,hi+.14),pt(k*pair,hi+.259),.052,bone,6);
            const from=(u,h=0)=>{
               let point=cable((j+u)*step,k);return [point.x,point.y+h,point.z]
            };
            for(let f=0;f<12;f++){
               let a=from(f/12),d=from((f+1)/12);
               rods(b,a,d,.019,coal,4)
            }
            for(let h of [7.31]){
               const q=cable((j+1)*step,k);
               rods(b,pt(k*pair,h),[q.x,q.y+h-hi,q.z],.013,0x51445a,3)
            }
         }
      }
      const pos=lane17((start+6)*step),obj=new T.Group();
      obj.add(b.mesh(finish,false));if(l.p.length)obj.add(l.mesh(lamps,false));root.add(obj);clusters.push({pos,obj})
   }
   const show=(x,z,range=248)=>{for(let {obj,pos} of clusters)obj.visible=abs(pos.x-x)<range+91&&abs(pos.z-z)<range+91};
   return {root,show,sites}
}
export function inspectWire(s){
   const p=lane17(s);
   const values=[];
   for(let sign of [-1,1]){
      const x=.442*sign,y=3.483,z=at;
      let a=cos(p.pitch)*z+sin(p.pitch)*y;
      rear.set(p.x+x*cos(p.a)-sin(p.a)*a,p.y+y*cos(p.pitch)-z*sin(p.pitch),p.z+x*sin(p.a)+cos(p.a)*a);
      const end=tip(s,sign,rear);
      values.push([end.distanceTo(rear)-barLength,end.y-p.y])
   }
   return values
}
