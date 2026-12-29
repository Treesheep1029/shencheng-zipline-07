import * as T from 'three';
import {person} from './people';
import {themes} from './flightwear';
import {borrowCity} from './tracking';
import {volumes} from './stereobook';
import {steps,bridge,lit,applyMove} from './switchyard';
import {kit,deck,bridgeSocket,stereoSpeaker,disk,padMovers,spectrumEffect,cursor,point,suspension,winchDrone,span,loom,times,unit} from './stereokit';
import {terrace} from './topo';

const {min,max,abs,sin,cos,tan,PI,hypot,atan2,exp}=Math;
const blend=(a,b,t)=>a+(b-a)*t,cap=v=>min(1,max(0,v));
const smooth=v=>{v=cap(v);return v*v*(3-2*v)};
const turn=(a,b,w)=>a+atan2(sin(b-a),cos(b-a))*w;
// Location, minimum roof height and orientation of six radio transmitters.
const posts=[[13,42,458,.88],[-29,42,548,.76],[250,64,245,.33],[-319,46,-128,-.87],[149,41,-846,1.25],[-306,97,217,-2.218]];
const privateStages=new WeakMap();
function newStage(g){
   let root=new T.Group(),people=[person(0),person(0,1)],marks=[cursor(0),cursor(1)];
   const aim=cursor(0,true),holder=new T.Group(),drone=winchDrone();
   let wire=new T.Group(),line=new T.CylinderGeometry(1,1,1,6);
   const add=(color,opacity,r)=>{
      let mat=new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1});
      let obj=new T.Mesh(line,mat);obj.scale.set(r,1,r);wire.add(obj);return mat
   };
   add(0xffffff,1,.025);let glow=add(0x57e8ff,.49,.078);
   g.scene.add(root);root.add(...people,...marks,aim,holder,drone);g.scene.add(wire);
   for(let a of people){a.scale.setScalar(1.096);a.userData.paint(themes[0])}
   root.visible=wire.visible=false;
   const o={root,holder,wire,glow,people,marks,aim,drone};
   privateStages.set(g,o);return o
}
function scenery(board,depth){
   const field=kit(),group=new T.Group(),movables=[],notes=[],bridges=[];
   const {grid,w}=board;
   for(let j=0;j<grid.length;j++){
      let k=grid[j];if(k==='-')continue;
      let [x,z]=point(board,j),u=j%w,v=j/w|0;
      if(bridge(k)){
        let part=kit();
        deck(part,k,0,0);
        let mesh=part.group();mesh.position.set(x,0,z);group.add(mesh);
        bridges.push({mesh,k,j});bridgeSocket(field,x,z,k)
      }else{
         deck(field,k,x,z,!!((u+v)%2));padMovers(field,x,z,k);
         if((u+v*2)%3===1||'abOJK'.includes(k))suspension(field,x,z,k,u,v,depth);
         if('abxpqw'.includes(k)){
            let mesh=spectrumEffect(k);mesh.position.set(x,0,z);group.add(mesh);
            movables.push({mesh,k,j})
         }
         if(board.sound[j]){
            let mesh=disk();mesh.position.set(x,1.01,z);group.add(mesh);notes.push({mesh,x,z,j})
         }
      }
      for(let d=0;d<4;d++){
         let other=board.adj[j][d];
         if(other>=0&&grid[other]!=='-'){
            if(d===1||d===2)loom(field,x,z,d)
         }else if(board.jump[j][d]>=0){
            let n=board.jump[j][d];
            if(j<n||board.jump[n][(d+2)%4]===-1)span(field,x,z,...point(board,n))
         }
      }
   }
   group.add(field.group());
   let boxes=board.box.map(()=>{let m=stereoSpeaker();group.add(m);return m});
   const limits=[];
   for(let ix=0;ix<grid.length;ix++)if(grid[ix]!=='-'){
      let [x,z]=point(board,ix);
      for(let y of [-.473,2.642])for(let dx of [-1,1])for(let dz of [-1,1]){
          let r=y<0?1.08:.526;limits.push([x+dx*r,y-.61,z+dz*r])
      }
   }
   function dispose(){
      group.removeFromParent();group.traverse(q=>q.geometry?.dispose())
   }
   return {group,limits,boxes,movables,notes,bridges,dispose}
}
// Fit the deck to the available rectangle in the perspective image. Near
// corners occupy more of the screen, so use both depth and screen offset.
function fitting(bounds,angle,pitch,fov,aspect,rect){
   const t=tan(fov*PI/360),w=t*aspect;
   let s=sin(angle),c=cos(angle),l=sin(pitch),r=cos(pitch);
   const [left,top,right,bottom]=rect,lo=2*left-1,hi=2*right-1,y0=1-2*bottom,y1=1-2*top;
   let x=(lo+hi)*.5,y=(y0+y1)*.5,d=.1;
   for(let [u,v,k] of bounds){
      let along=s*u+c*k,z=r*along+l*v,sx=(c*u-s*k)/w,sy=(r*v-l*along)/t;
      d=max(d,(sx+hi*z)/(hi-x),(-sx-lo*z)/(x-lo),(sy+y1*z)/(y1-y),(-sy-y0*z)/(y-y0))
   }
   return [d,-x*w,-y*t]
}
export function studioStage(g,b){
   let back=borrowCity(g),{cam,visual}=g;
   const {root,holder,wire,glow,people,marks,aim,drone}=privateStages.get(g)||newStage(g);
   people.forEach((obj,i)=>obj.userData.outfit(g.book.save.wardrobe.worn[i]));
   const [X,H,Z,yaw]=posts[b.group];
   const col=cos(yaw),sn=sin(yaw);
   let surface=0,obstacles=g.world.near(X,Z);
   for(let j=0;j<b.cells;j++)if(b.grid[j]!=='-'){
      let [x,z]=point(b,j);
      surface=max(surface,terrace(obstacles,X+x*col+z*sn,Z+z*col-x*sn,Infinity,1.7))
   }
   let altitude=max(H,surface+6.2);
   const fills=scenery(b,min(43,altitude+1));
   holder.add(fills.group);root.visible=true;root.position.set(X,altitude,Z);root.rotation.y=yaw;
   g.weather.live=false;g.weather.quick(volumes[b.group][2],volumes[b.group][3]);
   visual.streaks=false;visual.cabin=0;visual.compensate=.012;visual.aperture=.521;
   const soft=g.book.save.settings.soften;
   const eye=new T.Vector3(),xt=new T.Vector3(),yt=new T.Vector3(),ball=new T.Vector3(),end=new T.Vector3(),delta=new T.Vector3();
   const vertical=new T.Vector3(0,1,0),ray=new T.Raycaster(),mouse=new T.Vector2(),hitPlane=new T.Plane(vertical,-altitude);
   let pan=0,age=0,lx=0,lz=0,lensAmount=0,t=41.782,fitKey=null,lens=[],lastRoles=null;
   const angles=[2.88,3.24],goal=[...angles];
   function frame(rect,orientation,dt,finish,cell,zoom){
      const angle=PI*.5*orientation+.103;
      if(age===0||soft)pan=angle;
      else pan=turn(pan,angle,1-exp(-dt*12.87));
      if(abs(atan2(sin(angle-pan),cos(angle-pan)))<.00085)pan=angle;
      let a=pan+yaw,pitch=(cam.aspect<.94?.927:.743)+finish*.036,fov=cam.aspect<.94?37.3:32.77;
      let key=[...rect,pan,pitch,fov,cam.aspect].join('/');
      if(key!==fitKey){fitKey=key;lens=fitting(fills.limits,pan,pitch,fov,cam.aspect,rect)}
      let [d,u,v]=lens;
      d*=1+(soft?0:.112*(1-smooth(age*1.61)));
      let [fx,fz]=point(b,cell);
      const alpha=age&&!soft?1-exp(-9.21*dt):1;
      lx=blend(lx,fx,alpha);lz=blend(lz,fz,alpha);lensAmount=blend(lensAmount,zoom,alpha);
      d/=1+.858*lensAmount;
      const sx=sin(a),cz=cos(a);
      xt.set(cz,0,-sx);yt.set(-sx*sin(pitch),cos(pitch),-cz*sin(pitch));
      eye.set(sx*cos(pitch),sin(pitch),cz*cos(pitch));
      cam.position.copy(root.position);cam.position.y+=.61;
      cam.position.x+=lensAmount*(lx*col+lz*sn)*.86;cam.position.z+=lensAmount*(lz*col-lx*sn)*.86;
      cam.position.addScaledVector(eye,d).addScaledVector(xt,u*d).addScaledVector(yt,v*d);
      cam.rotation.set(-pitch,a,0,'YXZ');cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
      visual.focus=d
   }

   function place(index,mesh){
      let [x,z]=point(b,index);
      mesh.position.set(x,.062,z);mesh.scale.setScalar(1)
   }
   function positionTap(e,h){
      mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);
      ray.setFromCamera(mouse,cam);
      hitPlane.constant=-(altitude+h);
      if(!ray.ray.intersectPlane(hitPlane,ball))return -1;
      root.worldToLocal(ball);
      const x=Math.round(ball.x/unit+(b.w-1)/2),z=Math.round(ball.z/unit+(b.h-1)/2);
      return x<0||z<0||x>=b.w||z>=b.h?-1:z*b.w+x
   }
   function tap(e,active,state){
      let chest=positionTap(e,1.066),floor=positionTap(e,0);
      if(chest===state.pos[1-active])return {pick:1-active};
      const h=state.pos[active];
      for(let d=0;d<4;d++){
         const next=b.adj[h][d];
         if(floor<0||next<0)continue;
         let m={};
         applyMove(b,state,d+active*4,m);
         if([next,b.jump[h][d],m.to,m.via].includes(floor))return {d}
      }
      return {cell:floor}
   }
   function project(j,h=0){
      let [x,z]=point(b,j);
      ball.set(x,h,z);root.localToWorld(ball);ball.project(cam);
      return {x:(ball.x+1)*.5,y:(1-ball.y)*.5}
   }
   function hook(actor,dest,id){
      actor.userData.hand.getWorldPosition(end);
      wire.visible=true;wire.position.copy(end).lerp(dest,.5);
      delta.copy(dest).sub(end);wire.scale.y=delta.length();
      wire.quaternion.setFromUnitVectors(vertical,delta.normalize());
      glow.color.setHex(times[id][1])
   }
   function draw(state,active,move,dt,rect,orientation,hint,finish=0,zoom=0){
      frame(rect,orientation,dt,finish,state.pos[active],zoom);age+=dt;t+=soft?0:dt;
      root.updateMatrixWorld();
      let m=move?.frame,q=m?cap(move.age/move.length):0;
      if(move?.backward)q=1-q;
      let a=move?.before||state,c=move?.after||state;
      if(m&&m!==lastRoles){lastRoles=m;goal[m.actor]=-atan2(steps[m.d][0],-steps[m.d][1])}
      wire.visible=drone.visible=false;
      for(let [i,mesh] of fills.boxes.entries()){
         place(state.pos[i+2],mesh);mesh.position.y=.012;
         if(m&&m.cargo===i+2){
            let [x,z]=point(b,a.pos[i+2]),[u,v]=point(b,m.drop),f=smooth(q);
            mesh.position.set(blend(x,u,f),.027+.04*sin(q*PI),blend(z,v,f))
         }
      }
      


      for(let {k,mesh} of fills.bridges){
         let n=blend(+!!lit(k,a.power),+!!lit(k,c.power),smooth(q*1.87-.68));
         mesh.visible=n>.025;mesh.position.y=-1.8*(1-n);mesh.scale.set(.64+n*.36,n,.64+n*.36)
      }
      for(let {k,mesh,j} of fills.movables){
         let on=k==='x'||k==='w'||(k==='a'||k==='b'?state.pos[+(k==='b')]===j:!!lit(k.toUpperCase(),state.power));
         mesh.visible=on;mesh.rotation.y=k==='x'?.98*t:k==='w'?-1.49*t:t*.605;
         mesh.position.y=k==='x'||k==='w'?0:.213+.105*sin(t*3.8+j)
      }
      for(let {mesh,j,x,z} of fills.notes){
          let got=!!(c.notes&b.sound[j]),was=!!(a.notes&b.sound[j]),u=got&&!was?smooth(2.91*(q-.61)):got?1:0;
          mesh.visible=u<.995;
          mesh.rotation.y=pan+.44*sin(t*2.41+j)+u*PI*2;mesh.rotation.x=-.42;
          mesh.position.set(x,.953+.133*sin(t*3+j)+u*.739,z);mesh.scale.setScalar(1-u)
      }
      for(let i=0;i<2;i++){
         const actor=people[i],anim=actor.userData;
         let [x,z]=point(b,state.pos[i]),y=.073,moving=m&&m.actor===i,air=0,run=0,yaw=goal[i];
         let vx=0,vz=0,vy=0,hasHook=false;
         if(moving){
            let [x0,z0]=point(b,m.from),[x1,z1]=point(b,m.via);
            let w=smooth(q),along=w,h=1/move.length;
            if(m.portal)along=smooth(q*1.963);
            if(m.slide)along=1-(1-q)**2;
            vx=(x1-x0)*h;vz=(z1-z0)*h;
            x=blend(x0,x1,along);z=blend(z0,z1,along);
            run=hypot(vx,vz)*6*q*(1-q);
            if(m.gap){
               air=sin(PI*q);y+=air*(1.84+.25*abs(x0-x1+z0-z1));
               vy=cos(PI*q)*4;hasHook=true;
               const h=4.57+.22*abs(x0-x1+z0-z1);
               drone.position.set(blend(x0,x1,.5+.087*(q-.5)),h+.113*air,blend(z0,z1,.5+.087*(q-.5)));
               drone.rotation.y=pan;drone.rotation.z=(q-.5)*.274;
               drone.scale.setScalar(.84*smooth(6*min(q,1-q)));
               drone.userData.spin(t);drone.visible=true;
               ball.copy(drone.position);root.localToWorld(ball)
            }else if(m.portal){
               if(q>.611)[x,z]=point(b,m.to);
               air=sin(PI*cap((q-.282)*1.392));y+=.849*air;
               if(!soft)yaw+=PI*2*air;
               run*=1-air
            }else if(m.slide)run=0;
         }
         let scale=1.096;
         if(moving&&m.portal)scale*=min(1,abs(q-.61)*4.7+.064);
         actor.scale.setScalar(scale);
         if(!moving&&finish>0)yaw=PI+pan+(i?-.12:.12);
         angles[i]=turn(angles[i],yaw,soft?1:1-exp(-dt*19.6));
         actor.position.set(x,y,z);actor.rotation.y=angles[i];
         if(air>.002){
             anim.fly(vx,vy,vz,hasHook,t);
             anim.airPose({air:true,hooked:hasHook,handTarget:hasHook?ball:null,bank:.104*air,vy,speed:hypot(vx,vz)},0,t);
             if(hasHook)hook(actor,ball,i)
         }else if(finish>0)anim.pose(i?'call':'salute',t);
         else if(moving&&m.slide)anim.pose('wing',t);
         else{
            anim.walk(min(8.6,run)*dt,min(8.6,run),t+i*.49);
            if(moving&&m.cargo>=2)anim.pose('push',t,{phase:q,speed:run})
         }
         let mark=marks[i];mark.position.copy(actor.position);
         mark.rotation.y=pan;mark.visible=i===active&&!finish;mark.position.y+=.05*sin(4*t)
      }
      aim.visible=!!hint&&!finish;
      if(hint){
         place(hint.via,aim);aim.scale.setScalar(.98+.105*sin(t*4.57))
      }
      g.playback(t,root.position)
   }
   function hide(){
      fills.dispose();wire.visible=root.visible=false;back()
   }
   return {draw,hide,tap,project,root,people}
}
