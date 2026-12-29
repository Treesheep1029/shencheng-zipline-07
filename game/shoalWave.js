import * as T from 'three';
import {carpHull,carpFinish} from './koi';
import {schools} from './shoalPath';
const {cos,sin,PI,min,max,hypot}=Math;
const cap=x=>max(0,min(1,x));
const smooth=x=>{let u=cap(x);return u*u*(3-2*u)};
// A pair of young ferry carp jump alongside the saddle. Whitecaps are
// seeded at water level, so the wake stays behind when the fish banks.
export function shoalWave(all){
   let mat=carpFinish(),pack=new T.Group(),board=new T.Object3D();
   let fish=[1,3].map(i=>new T.Mesh(carpHull(schools[i]),mat));
   const foil=new T.OctahedronGeometry(1,0);
   const spray=new T.InstancedMesh(foil,new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),216);
   spray.frustumCulled=false;spray.instanceMatrix.setUsage(T.DynamicDrawUsage);
   spray.userData.noMirror=true;
   for(let i=0;i<spray.count;i++)spray.setColorAt(i,new T.Color([0xffc454,0x78ffe1,0xfff5df,0xf4fffa][i%4]));
   pack.add(...fish,spray);all.add(pack);
   let list=Array.from({length:216},()=>({t:-20})),cursor=0,age=-1,prev=null,next=0;
   const sym=[-1,1];
   function update(p,o,t){
      let dt=t-age;
      age=t;
      if(!prev||dt<0||dt>.18||hypot(p.x-prev.x,p.z-prev.z)>23){
         for(let q of list)q.t=-20;
         next=t;prev={x:p.x,z:p.z}
      }
      const {surge,wave,spray:foam}=o;
      let ratio=1-surge/2.62;
      for(let n=0;n<2;n++){
         let k=sym[n],v=fish[n];
         v.visible=surge>0&&ratio>.053&&ratio<.977;
         if(!v.visible)continue;
         let size=smooth((ratio-.053)*5)*smooth((.977-ratio)*5);
         let ahead=(.613+5.117*ratio)+.89*k,side=k*(3.041+wave*2.526+.663*cos(t*3.77+k));
         let a=p.a,w=wave*wave;
         v.position.set(p.x+ahead*sin(a)+side*cos(a),p.y-5.139+5.223*w+1.268*sin(t*4.75+k),p.z-ahead*cos(a)+side*sin(a));
         v.rotation.set(o.tilt+.292*cos(PI*ratio)+.191*cos(t*3.192+k),-a-.187*k*cos(ratio*PI*2),-o.bank+.323*sin(t*3.36+k),'YXZ');
         v.scale.setScalar((.302+.147*wave)*size)
      }
      if(foam>.052||wave>.131){
         for(let step=max(t-.092,next);step<=t;step+=.0167){
            let d=(t-step)/max(.0001,dt),x=p.x+(prev.x-p.x)*d,z=p.z+(prev.z-p.z)*d;
            let a=p.a,u=cos(a),v=sin(a);
            for(let k of sym){
               let n=cursor,c=list[cursor++];cursor%=list.length;
               let f=.5+.5*sin((n+1)*41.861);
               let launch=wave>.131,b=launch?(4.231+.855*f)*k:k*(.91+.546*f);
               let y=launch?max(.231,p.y-1.96+.669*sin(n*19.27)):.086;
               Object.assign(c,{x:x+b*u,y,z:z+b*v,t:step,vx:k*u*(3+7*f),vz:k*v*(3+7*f),vy:launch?2.391+4*f:2.764+7.334*f,life:launch?.587:.45+.393*f,
                  a,size:(.067+f*.108)*(launch?wave:foam),launch})
            }
            next=step+.0167
         }
      }else next=t;
      prev.x=p.x;prev.z=p.z;
      let count=0;
      for(let q of list){
         let h=t-q.t;
         if(h<0||!(h<q.life))continue;
         let u=h/q.life,depth=q.size*(1-u*u);
         let high=q.y+h*(q.vy-(q.launch?4.385:12.37)*h);
         board.position.set(q.x+q.vx*h,max(.062,high),q.z+q.vz*h);
         board.rotation.set(q.launch?u*7:high>.08?.5-1.88*u:0,-q.a,u*3.784,'YXZ');
         board.scale.set(depth,depth*(high>.08?2.2:.31),depth*(q.launch?8.57:high>.08?3.65:8.07));
         board.updateMatrix();spray.setMatrixAt(count++,board.matrix)
      }
      spray.count=count;spray.visible=count>0;pack.visible=surge>0||count>0;
      if(count)spray.instanceMatrix.needsUpdate=true
   }
   function dispose(){
      for(let v of fish)v.geometry.dispose();
      mat.dispose();spray.dispose();foil.dispose();spray.material.dispose();pack.removeFromParent()
   }
   return {update,dispose,clear(){pack.visible=false;prev=null}}
}
