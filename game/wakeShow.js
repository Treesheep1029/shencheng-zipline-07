// The same scale is used for the glowing frames, buoy lanes and score
// checks. Three projected feathers on the river lead into the marked lane.
import * as T from 'three';
import {Batch} from './scenery';
import {halo,ellipse} from './atelier';
import {littleGull,riverBoard} from './gullWing';
import {pure,lacquer} from './dingkit';
import {MID,span} from './topo';
import {quayY,wingStart} from './currentLine';
import {U} from './look';
const {sin,cos,PI,abs,min,max}=Math;
const teal=0x0d797c,cyan=0x50ffe2,ink=0x15214a,gold=0xffce53,pink=0xff5644,white=0xfff7d7;
function frames(){
   let b=new Batch(),l=new Batch(),prize=new Batch();
   for(let lane of [-1,0,1]){
      let dx=lane*12.09;
      for(let s of [-1,1]){
         let x=dx+s*5;
         b.rod(x,-.776,0,x,.535,0,.391,.224,ink,9);
         for(let i=0;i<3;i++)b.rod(x,-.476+i*.261,0,x,-.327+i*.261,0,.397-i*.03,.37-i*.03,i===1?white:teal,9);
         b.rod(x,.47,0,x,1.367,0,.071,.056,gold,6);
         l.rod(x,.467,0,x,1.27,0,.12,.082,lane===0?white:cyan,6);
         ellipse(l,x,1.402,0,.185,.188,.184,white,10,5)
      }
      const q=(i,r,y=0)=>[dx+cos(i*PI/28)*(4.98+r),.325+sin(i*PI/28)*(3.307+r)+y,0];
      for(let i=0;i<28;i++){
         if(i%3!==2)l.rod(...q(i,0),...q(i+.752,0),.055,.04,i%2?teal:cyan,6)
      }
   }
   const a=(f,r)=>[cos(f*PI/36)*(4.718+r),.31+sin(f*PI/36)*(3.07+r),-.036];
   for(let j=0;j<36;j++){
      prize.rod(...a(j,0),...a(j+1,0),.124,.114,j%4===0?white:gold,6);
      if(j%2===0)prize.rod(...a(j,.215),...a(j+.477,.215),.061,.04,white,5)
   }
   for(let s of [-1,1]){
      prize.face([s*3.74,1.41,0],[s*4.27,2.08,0],[s*3.17,1.404,0],[s*4.27,.74,0],gold);
      prize.face([s*3.21,1.41,0],[s*3.6,1.89,0],[s*2.76,1.404,0],[s*3.6,.93,0],white)
   }
   // Just above the water so that the chevrons recede in perspective.
   for(let j=0;j<5;j++){
      let z=7+6.27*j,y=-.427;
      for(let s of [-1,1]){
         prize.face([0,y,z],[s*1.573,y,z+.922],[s*1.58,y,z+.566],[0,y,z-.517],j%2?white:gold);
         prize.rod(s*4.563,-.447,z-.53,s*4.563,-.447,z+2.23,.054,.039,j%2?gold:white,6)
      }
   }
   const outer=new T.Group(),mark=prize.mesh(pure,false);
   outer.add(b.mesh(lacquer,false),l.mesh(pure,false),mark);
   return {outer,mark}
}
function quay(){
   const b=new Batch(),l=new Batch();
   const rim=[[-1.457,-3.67],[1.457,-3.67],[3.077,-1.104],[3.077,1.23],[1.196,3.118],[-1.196,3.118],[-3.077,1.23],[-3.077,-1.104]];
   for(let i=0;i<8;i++){
      let [x,z]=rim[i],[u,v]=rim[(i+1)%8];
      const a=(f,y)=>[x*f,y,z*f],c=(f,y)=>[u*f,y,v*f];
      b.face([0,-.017,0],a(.857,-.017),c(.857,-.017),null,i%2?teal:0x075572);
      for(const [f,s,h,n,col] of [[.857,.872,-.017,-.017,gold],[.872,.981,-.017,-.018,white],[.981,1,-.018,-.132,ink],[1,1,-.132,-.311,teal],[1,.939,-.311,-.522,gold],[.939,.653,-.522,-.768,ink]]){
         b.face(a(f,h),c(f,h),c(s,n),a(s,n),col)
      }
      l.face(a(1.002,-.212),c(1.002,-.212),c(1.003,-.269),a(1.003,-.269),cyan);
      b.face([0,-.762,0],a(.655,-.766),c(.655,-.766),null,teal)
   }
   for(const [r,w,col] of [[1.856,.013,gold],[1.772,.038,white],[1.395,.017,gold],[.777,.043,white]]){
      halo(b,0,-.009,0,r,w,col,52)
   }
   for(const s of [-1,1]){
      for(const side of [-1,1]){
         let x=s*2.797,z=side*1.06;
         b.rod(x,-.31,z,x,.141,z,.422,.293,[gold,white,teal],10);
         b.rod(x,.128,z,x,.485,z,.18,.267,ink,12);
         ellipse(l,x,.466,z,.253,.216,.253,side>0?pink:cyan,10,7);
         halo(b,x,.398,z,.274,.042,gold,20);
         const y=x*.694;
         b.rod(y,-.621,z,y,-1.154,z,.616,.347,teal,12);
         b.rod(y,-1.013,z,y,-1.209,z,.484,.432,[gold,ink,gold],16);
         l.rod(y,-1.212,z,y,-1.615,z,.408,.166,cyan,14);
         halo(l,y,-1.243,z,.497,.061,cyan,36)
      }
      for(let j=0;j<4;j++){
         const z=-.461-j*.607;
         l.face([0,.009,z-.317],[s*.663,.009,z],[s*.47,.009,z],[0,.009,z-.201],j>1?gold:cyan)
      }
   }
   let group=new T.Group();group.add(b.mesh(lacquer,false),l.mesh(pure,false));
   return group
}
function trail(parent){
   const b=new Batch();
   b.face([0,1,0],[-.77,-.488,.02],[0,-1,0],[.77,-.488,.02],white);
   const n=112,layer=new T.InstancedMesh(b.mesh().geometry,pure,n);
   layer.instanceMatrix.setUsage(T.DynamicDrawUsage);layer.frustumCulled=false;layer.userData.noMirror=true;
   parent.add(layer);
   const node=new T.Object3D(),track=[],palette=[new T.Color(0xfaf8e4),new T.Color(0xb5fafa)];
   let last=null,prev=-50;
   function clear(){last=null;track.length=0;layer.count=0}
   function draw(p,cam,t){
      if(t-prev>.196||t<prev||last&&abs(last.z-p.z)>12)clear();
      const s=p.surf;prev=t;
      if(!last||abs(last.z-p.z)>.317){
         last={x:p.x,y:p.y,z:p.z,a:p.a,t,water:s.water,dy:s.salt};
         track.push(last);if(track.length>32)track.shift()
      }
      let count=0;
      for(let i=track.length-1;i>=0&&count+4<=n;i--){
         const m=track[i],age=t-m.t;
         if(age>.428||m.y>1.41||m.water<.32||s.speed<3)continue;
         for(let a of [-1,1])for(let j=0;j<2;j++){
            const v=i*3.56+a*411+j*45.153+31*m.t;
            const f=age/.428,r=min(1,age*14)*(1-f)*m.water*(.91+m.dy);
            const d=a*(.217+age*(3.711+1.51*sin(v)))*(.759+j*.471);
            node.position.set(m.x+cos(m.a)*d,-.501+(.511+.524*cos(v))*sin(PI*f)*(.71+j*.75+m.dy),m.z+sin(m.a)*d+s.way*f*.77);
            node.quaternion.copy(cam.quaternion);node.rotateZ(-a*(.16+.93*f+.25*cos(v)));
            node.scale.set((.032+.062*j)*r,(.137+.112*sin(v))*r,.09);
            node.updateMatrix();layer.setMatrixAt(count,node.matrix);
            layer.setColorAt(count,palette[j]);count++
         }
      }
      layer.count=count;
      if(count){layer.instanceMatrix.needsUpdate=true;layer.instanceColor.needsUpdate=true}
   }
   return {draw,clear}
}
function streamers(parent){
   const n=18,geo=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(2*(n+1)*4*3),3);
   const colors=[],idx=[];
   for(let s=0;s<2;s++)for(let i=0;i<=n;i++)for(let j=0;j<4;j++){
      colors.push(...new T.Color(j===0||j===3?gold:i%5===4?0x16bbad:teal).toArray());
      let k=s*(n+1)*4+i*4+j;
      if(i&&j)idx.push(k-5,k-1,k,k-5,k,k-4)
   }
   geo.setAttribute('position',xyz.setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);
   const cloth=new T.Mesh(geo,pure);
   cloth.frustumCulled=false;parent.add(cloth);
   return t=>{
      let i=0;
      for(let s of [-1,1])for(let j=0;j<=n;j++){
         let f=j/n,phase=f*8-t*5.07-s;
         let x=s*(.435+.322*f)+.16*f*sin(phase+.551),y=.563-.448*f+.271*f*sin(phase);
         const angle=.473*s+f*3.89+.377*cos(phase);
         for(let a of [-1,-.791,.791,1]){
            const h=a*(.056+.055*sin(f*PI));
            xyz.setXYZ(i++,x+sin(angle)*h,y+cos(angle)*h,1.074+f*2.017-(j===n&&a===-.791?.179:0))
         }
      }
      xyz.needsUpdate=true
   }
}
export function wakeShow(scene){
   const root=new T.Group(),board=riverBoard(),bird=littleGull(),posts=frames(),spray=trail(root),tails=streamers(bird.root);
   const dock=quay();
   root.visible=false;board.visible=false;root.add(bird.root,posts.outer,dock);scene.add(root);
   const hide=()=>{root.visible=board.visible=false;spray.clear()};
   function draw(p,cam,t,dt){
      const r=p.surf;
      if(!r)return hide();
      const h=r.line;
      const berth=r.zone?r.way:-r.way;
      const terminal=wingStart(berth);
      dock.visible=(!r.zone||r.origin!=='free')&&abs(p.z-terminal.z)<135;
      dock.position.set(MID,quayY-.124,terminal.z);dock.rotation.y=berth>0?PI:0;
      if(!board.parent){
         const j=p.mesh.userData.joints;
         j.bones[j.hip].parent.add(board)
      }
      root.visible=board.visible=true;
      board.position.y=.015;
      let d=abs(h.z-span(h.z));
      const c=min(d,abs(h.z-82)+4.11);
      let fold=max(.083,min(1,(c-10.22)*.146));
      bird.root.position.set(h.x,h.y,h.z);
      bird.root.rotation.set(.048+.092*fold*sin(t*3.41),-(r.way>0?PI:0)-p.bank*.74,-r.gullRoll*(.16+.657*fold),'YXZ');
      bird.fly(t,fold);tails(t);
      bird.root.scale.set(1.105,1,1);
      const zone=r.zone;
      posts.outer.visible=!!zone&&r.dist<246&&r.dist>-7.15;
      if(posts.outer.visible){
         const off=r.way>0?PI:0;
         posts.outer.position.set(MID,0,zone.z-r.way*1.36);
         posts.outer.rotation.y=off;
         posts.mark.position.x=zone.lane*12.09;
         posts.mark.scale.y=.979+.037*sin(t*6.43)
      }
      if(U.fDetail.value>.5)spray.draw(p,cam,t);else spray.clear()
   }
   return {draw,hide}
}

