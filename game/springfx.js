import * as T from 'three';
import {Batch} from './scenery';
import {style} from './look';
import {vehicleFloor} from './chassis';
import {arcPosition} from './springpath';
const {sin,cos,PI,max,min}=Math,tau=PI*2;
const cx=0x55f3ff,honey=0xffca4c,white=0xf6ffe6,sunset=0xf34e27;
function ring(inner,outer,n,count,col){
    const b=new Batch();
    let p=(a,r)=>[r*cos(a),0,r*sin(a)];
    for(let i=0;i<n;i++){
       if(i%(n/count)===0)continue;
       const a=tau*i/n,v=tau*(i+1)/n;
       b.face(p(a,inner),p(a,outer),p(v,outer),p(v,inner),Array.isArray(col)?col[i%col.length]:col)
    }
    return b
}
function handshake(){
   let b=new Batch(),r=ring(1.29,1.36,48,12,cx);
   for(let side of [-1,1]){
      for(let j=0;j<5;j++){
         let x=(1.342+sin(j*.617)*.053)*side,z=-1.271+j*.536;
         b.face([x,0,z],[x+.231*side,.03,z+.155],[x+.231*side,.03,z+.303],[x,0,z+.164],j%3?cx:white)
      }
      for(let i=0;i<2;i++){
         const z=-.35+i*.831,a=side;
         r.face([.037*a,.031,z-.276],[.64*a,.031,z],[.64*a,.031,z+.24],[.037*a,.031,z-.078],honey)
      }
   }
   return [b,r]
}
function flareShape(){
   let b=ring(.823,.863,80,8,honey);
   for(let i=0;i<20;i++){
      let a=i*tau/20,x=cos(a),z=sin(a);
      let pt=(r,h,v)=>[x*r-z*v,h,z*r+x*v];
      b.face(pt(.684,0,0),pt(.856,.247,.065),pt(.97,.724+(i%3)*.08,.067),pt(.933,.411,.009),i%3?white:cx)
   }
   return b
}
export function springFX(g){
 const root=new T.Group(),holder=new T.Group();root.visible=false;
 g.scene.add(root);root.add(holder);
 const basic=()=>style(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}),'lamp');
 const ringLight=basic(),head=basic(),puff=basic(),burst=new T.Group();
 const [p,q]=handshake(),wings=p.mesh(ringLight,false),plate=q.mesh(head,false);
 const sun=flareShape().mesh(puff,false);
 burst.add(sun);root.add(burst);holder.add(wings,plate);
 let last=-888,mode=1;
 const letters=new Batch();
 for(let side of [-1,1]){
    letters.face([0,0,-.21],[side*.21,0,.021],[side*.122,.013,.118],[0,0,-.051],side>0?sunset:honey)
 }
 const proto=letters.mesh(head,false);
 const dots=new T.InstancedMesh(proto.geometry,head,23);dots.frustumCulled=false;dots.count=0;
 const spot=new T.Object3D();
 root.add(dots);
 function clear(){last=-888;root.visible=false;dots.count=0}
 function flare(o,k){
    last=g.time;mode=k;burst.position.set(o.x,o.y+.157,o.z)
 }
 function draw(t,s,landing,takeoff){
    const fade=t-last,live=fade>=0&&fade<.598,soft=g.book.save.settings.soften;
    root.visible=!!s||live;
    if(!root.visible)return;
    burst.visible=live&&!soft;
    if(live){
       const u=fade/.598;
       burst.rotation.y=mode*.71*u;
       burst.scale.set(1.627*(u+.082),3.715*(1-u)*u+.87,1.627*(u+.082));
       puff.opacity=(1-u)**1.5*.853
    }
    holder.visible=!!s;dots.count=0;
    if(!s)return;
    const c=s.car,o=s.point;
    holder.position.set(c.x,vehicleFloor(c)+.089,c.z);
    holder.rotation.set(c.basePitch||0,-c.a,c.baseRoll||0,'YXZ');
    const k=min(1,max(0,(s.age-.108)*3.94));
    const b=soft?.5:.5+.5*sin(t*5.289);
    ringLight.opacity=(.495+b*.226)*k;
    head.opacity=(s.okay?.816:.353)*k;
    plate.position.y=o.y-holder.position.y+.13*b+.312;
    plate.rotation.y=t*.953;
    plate.scale.setScalar(clamp32(s.dist*.018+.624,.768,2.634));
    wings.scale.setScalar(.872+.053*b);
    if(s.auto&&o.path&&g.p.handTarget?.target===o){
       const h=g.p.handTarget,to=h.to;
       let n=0;
       for(let j=1;j<=21;j++){
           const u=j/22;
           if(u<=h.duration/h.span+.072)continue;
           arcPosition(spot.position,h.from,to,o.path,u);
           spot.rotation.set(.169,-c.a,-.031);
           spot.scale.setScalar(1+((j/4+t*3.141)%1)*1.12);spot.updateMatrix();dots.setMatrixAt(n++,spot.matrix)
       }
       dots.count=n;dots.instanceMatrix.needsUpdate=true
    }
 }
 return {root,clear,draw,flare}
}
const clamp32=(x,a,b)=>max(a,min(b,x));
