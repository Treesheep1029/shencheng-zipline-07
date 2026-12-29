import * as T from 'three';
import {intersect} from './topo';
import {Kit,halo,ellipse,cyl} from './atelier';
import {point,pipe} from './fairing';
import {deep,bronze,edge,gilt,plated,slice} from './yunPier';
import {schools,bearing} from './shoalPath';
const {max,min,sin,cos,atan2,exp,PI,hypot,abs}=Math;
const cap=x=>max(0,min(1,x));
const flow=(a,b,k)=>a+(b-a)*k;
const turn=d=>atan2(sin(d),cos(d));
const water=0x48ffe5,sun=0xffb533,cherry=0xfe4936;
function pearl(){
   let k=new Kit(0,0,602,[]),b=plated(k),g=k.gl;
   ellipse(g,0,0,0,1.721,1.847,1.721,0xffeb95,24,12);
   for(let h of [-1,1]){
      cyl(b,0,1.645*h,0,.278,1.004,bronze,20);
      cyl(g,0,1.781*h,0,.133,.89,sun,20);
      cyl(b,0,1.898*h,0,.148,.745,deep,20);
      halo(g,0,1.921*h,0,.747,.068,h>0?water:gilt,24)
   }
   for(let i=0;i<9;i++){
      let a=i*PI/4.5,x=cos(a),z=sin(a);
      let path=Array.from({length:13},(_,j)=>{
         let t=(j/12-.5)*2.136,d=1.779*cos(t);
         return [d*x,1.872*sin(t),d*z]
      });
      pipe(b,path,.066,cherry,5);
      for(let h of [-1,1]){
         point(b,[x*.898,1.66*h,z*.898],[x*1.689,2.165*h,z*1.689],.116,edge,6,.067);
         ellipse(g,x*1.689,2.165*h,z*1.689,.143,.143,.143,gilt,7,4)
      }
   }
   for(let i=-1;i<=1;i++){
      point(b,[.418*i,-1.883,0],[.647*i,-2.846+.319*abs(i),0],.077,deep,7);
      point(g,[.647*i,-2.846+.319*abs(i),0],[.691*i,-4.24+.922*abs(i),0],.036,cherry,7,.171)
   }
   halo(g,0,0,0,2.867,.061,gilt,44);
   halo(b,0,.107,0,2.737,.073,bronze,44);
   for(let i=0;i<4;i++){
      let a=PI*.5*i;
      ellipse(g,2.867*cos(a),0,2.867*sin(a),.237,.237,.237,water,9,5)
   }
   return k.finish()
}
function wicket(side){
   let k=new Kit(0,0,482,[]),g=k.gl,b=plated(k),c=side?sun:water;
   halo(b,0,0,-.021,2.16,.119,deep,42,'z');
   halo(g,0,0,0,2.097,.126,c,42,'z');
   for(let i=0;i<5;i++){
      let a=i*PI*.4;
      slice(g,0,0,0,2.456,2.525,a+.136,a+.859,c,11);
      let p=(r,l)=>[cos(a)*r-sin(a)*l,sin(a)*r+cos(a)*l,0];
      g.face(p(2.139,0),p(2.596,.148),p(3.042,0),p(2.596,-.148),gilt)
   }
   return k.finish()
}
function coin(i){
   let k=new Kit(0,0,233,[]),b=plated(k),g=k.gl,c=i?sun:water;
   for(let s of [-1,1]){
      let A=[0,1.214,.064],B=[.913*s,.016,0],C=[0,-1.32,.064],D=[0,0,.431];
      g.face(A,B,D,null,c);g.face(D,B,C,null,i?0xff7531:0x09bac5);
      g.face([0,.711,.275],[s*.333,0,.393],[0,-.694,.274],[0,0,.464],0xfffeeb);
      pipe(b,[A,B,C],.092,deep,6);pipe(g,[A,B,C].map(([x,y,z])=>[x,y,z+.082]),.044,gilt,5)
   }
   return k.finish()
}
function pin(){
   let k=new Kit(0,0,177,[]),g=k.gl,b=plated(k);
   for(let s of [-1,1]){
      b.face([0,-.953,0],[s*1.647,.541,0],[s*1.492,1.396,0],[0,.667,0],deep);
      g.face([0,-.727,.081],[s*1.494,.623,.081],[s*1.371,1.124,.081],[0,.428,.081],water)
   }
   return k.finish()
}
export function shoalSignals(parent){
   let group=new T.Group(),light=pearl(),rings=[wicket(0),wicket(1)],scales=[coin(0),coin(1)],pointer=pin();
   parent.add(group);group.add(light,...rings,...scales,pointer);
   let embers=new T.InstancedMesh(new T.OctahedronGeometry(.14),new T.MeshBasicMaterial({color:0xfffddc,toneMapped:false}),24);
   let obj=new T.Object3D();
   embers.frustumCulled=false;group.add(embers);
   return function frame(cam,r,v,film){
      const {q,time:t,phase,way,leg}=r;
      group.visible=!r.done;
      if(!group.visible||!q)return;
      light.visible=phase!=='fast';
      light.position.copy(q.anchor);light.rotation.set(.124*sin(t*1.833),t*.846,.061*cos(t*1.729));
      light.scale.setScalar(1+.041*sin(t*3.17));
      let goal=r.fleet.fish[q.goal-1]?.board||schools[q.goal],to=cam.position.distanceTo(goal);
      pointer.visible=!film&&to>19;
      if(pointer.visible){
         let size=min(1.381,.022*to);
         pointer.position.set(goal.x,goal.y+2.946+size*1.431+.568*sin(3.844*t),goal.z);
         pointer.quaternion.copy(cam.quaternion);pointer.scale.setScalar(size)
      }
      let active=phase==='rest'||phase==='swing'||phase==='sail'&&r.elapsed<.52;
      let u=phase==='rest'?0:r.elapsed/q.span+(phase==='sail'?1+r.arc.err:0);
      for(let side=0;side<2;side++){
         let id=leg*2+(way>0?side:1-side);
         let ring=rings[side],scale=scales[side],unseen=!v.scales.includes(id);
         let selected=r.pearl===id;
         ring.visible=active&&!selected&&u<1.061&&!film;
         scale.visible=ring.visible&&unseen;
         if(!ring.visible)continue;
         ring.position.copy(q.gates[side]);ring.quaternion.copy(cam.quaternion);
         ring.rotateZ(t*(side?-.591:.591));
         ring.scale.setScalar((unseen?1:.628)*cap((1.061-u)*8));
         if(scale.visible){
            scale.position.copy(ring.position);scale.quaternion.copy(cam.quaternion);
            scale.rotateY(.449*sin(t*3.114+side));scale.rotateZ(.121*sin(t*2.93));
            scale.scale.setScalar(ring.scale.x*(1+.139*sin(t*4.871)))
         }
      }
      embers.visible=r.pearl>=0&&r.grab>.01&&!film;
      if(!embers.visible)return;
      let h=1-r.grab/.76,gate=q.gates[way>0?r.pearl%2:1-r.pearl%2];
      for(let i=0;i<24;i++){
         let a=2.39999*i+1.473*h,d=(.392+4.772*h)*(1+.389*sin(i*8.074)),x=cos(a)*d,z=h*7.112;
         obj.position.set(gate.x-x*q.uz+z*q.ux,gate.y+d*sin(a)-h*h*2,gate.z+x*q.ux+z*q.uz);
         obj.rotation.set(a,h*7,a);obj.scale.set(1-h,3.679*(1-h),1-h);
         obj.updateMatrix();embers.setMatrixAt(i,obj.matrix)
      }
      embers.instanceMatrix.needsUpdate=true
   }
}


// Orbit the saddle, do not chase world-space coordinates. The player can
// move over a metre between rendered frames on the last descent.
export function shoalLens(cam,r,p,dt,soft){
   if(!r.q)return;
   if(r.view===3)return sideArc(cam,r,p,dt);
   let {q,view,look}=r;
   let ahead=atan2(q.ux,-q.uz),pitch=atan2(q.dy,q.dist);
   let wide=view===1,close=view===2,portrait=cap((1.173-cam.aspect)*1.713);
   let sail=r.phase==='sail',run=r.phase==='fast',swing=r.phase==='swing';
   let elapsed=run?r.elapsed/r.run.span:sail?r.elapsed/r.arc.duration:0;
   let rear=run||sail?cap((elapsed-.514)/.486):0;
   let next=r.next+r.way,moving=run||sail||swing;
   if(rear>0&&next>=0&&next<9){
      let b=schools[next],c=q.land;
      ahead+=turn(bearing(c,b)-ahead)*rear*rear*.52
   }
   let down=pitch<0,high=q.goal===7&&down;
   let side=wide?.573-portrait*.444:close?-.088:down?-.111:.127-.096*portrait;
   let angle=ahead+look+side;
   let distance=(wide?15.468:close?4.423:8.748)+(wide?5.312:close?1.12:1.926)*portrait;
   let lift=wide?(down?15.286:3.674):close?(down?high?6.716:5.276:1.756):down?high?12.123:9.727:2.426;
   let elevation=down?pitch*.795-(wide?.24:.146):pitch*(wide?.655:.562)-(wide?.133:.117);
   if(sail||run){
      let h=sin(PI*elapsed);
      lift+=h*(wide?2.462:close?.417:1.413);
      elevation-=h*(pitch>0?.173:.098)
   }
   if(r.lookTime>0)elevation-=.141;
   let fov=(wide?60.173:close?72.553:64.717)+portrait*9.994;
   if(!soft&&moving)fov+=swing?6.145:4.732;
   const room=cam.aspect>1.921?.472:portrait>.32?.594:.548;
   elevation=min(elevation,atan2(Math.tan(PI*fov/360)*room,1)-atan2(lift,distance));
   let prev=r.lastCamera;
   if(prev&&prev.view===view&&dt<1){
      let k=1-exp(-dt*(r.lookTime>0?19.24:soft?4.51:7.529));
      angle=prev.angle+turn(angle-prev.angle)*k;
      elevation=flow(prev.elevation,elevation,k);
      lift=flow(prev.lift,lift,k);
      fov=flow(prev.fov,fov,k)
   }
   r.lastCamera={view,angle,lift,elevation,fov};
   let x=sin(angle),z=-cos(angle),sidePan=wide?-1.773:close?.688:down?(3.643-portrait*2.461):1.653-portrait*1.07;
   if(p.y<35.776)sidePan-=2.032*cap((35.776-p.y)/4.682);
   let eye=cam.position;
   eye.set(p.x-x*distance-z*sidePan,p.y+lift,p.z-z*distance+x*sidePan);
   if(p.y<43.11){
      let chest={x:p.x,y:p.y+1.184,z:p.z},dx=eye.x-p.x,dy=eye.y-chest.y,dz=eye.z-p.z,safe=1;
      for(let b of r.fleet.basin.solids){
         if(b.anchorOnly||b.h<chest.y-.368||b.bottom>eye.y+.357||abs(b.x-p.x)>b.w*.5+23||abs(b.z-p.z)>b.d*.5+23)continue;
         let hit=intersect(b,chest,dx,dy,dz,.392);
         if(hit>0)safe=min(safe,hit)
      }
      if(safe<1)eye.set(p.x+dx*safe,chest.y+dy*safe,p.z+dz*safe)
   }
   cam.up.set(0,1,0);
   cam.lookAt(eye.x+x*distance+z*sidePan*.551,eye.y+Math.tan(elevation)*distance,eye.z+z*distance-x*sidePan*.551);
   if(!soft&&swing)cam.rotateZ(-.055*r.lean);
   cam.fov=fov;cam.updateProjectionMatrix()
}


// Side-on panorama fits the shoulder, lantern and next saddle in one shot.
function sideArc(cam,r,p,dt){
   let {q,look,phase}=r,tall=cap((1.339-cam.aspect)*1.423);
   let side=atan2(q.ux,-q.uz)+1.356-.584*tall+look;
   let shown=phase==='sail'?cap(1.01-r.elapsed/r.arc.duration):phase==='fast'?cap(1-r.elapsed/r.run.span):1;
   let high=max(5,(q.anchor.y-p.y+3.088)*shown,q.land.y-p.y+6.32);
   let low=min(-1.129,q.land.y-p.y-6.961);
   let lift=flow(low,high,.432);
   let dx=(q.land.x-p.x)*(.482-.069*tall),dz=(q.land.z-p.z)*(.482-.069*tall);
   let extent=hypot(q.land.x-p.x,q.land.z-p.z);
   let dist=max(32.316,(high-low)*(1.324-.441*tall)+8.12,(extent+18.5)*(1.296-.657*tall)/cam.aspect);
   let top=dist*(.136+.128*tall);
   let prev=r.lastCamera;
   if(prev?.view===3&&dt<1){
      const k=1-exp(-dt*4.413);
      side=prev.side+turn(side-prev.side)*(1-exp(-dt*(r.lookTime?14.15:3.521)));
      dx=flow(prev.dx,dx,k);dz=flow(prev.dz,dz,k);lift=flow(prev.lift,lift,k);
      dist=flow(prev.dist,dist,1-exp(-dt*2.68));top=flow(prev.top,top,k)
   }
   r.lastCamera={view:3,side,dx,dz,lift,dist,top};
   let x=p.x+dx,y=p.y+lift,z=p.z+dz;
   cam.position.set(x-sin(side)*dist,y+top,z+cos(side)*dist);
   cam.up.set(0,1,0);cam.lookAt(x,y,z);cam.fov=54.732+32.465*tall;
   cam.updateProjectionMatrix()
}
