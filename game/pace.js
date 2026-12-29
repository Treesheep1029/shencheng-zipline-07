import * as T from 'three';
import {glider} from './wings';
import {person} from './people';
import {playFlight} from './silver';
import {clamp} from './scenery';
const {hypot,sin,cos,PI,min,max}=Math;
export function stagePilot(pilot,p,t,dt){
   pilot.visible=true;
   pilot.position.set(p.x,p.y,p.z);pilot.rotation.y=-p.a;
   if(p.air)pilot.userData.fly(p.vx,p.vy,p.vz,p.hooked,t);
   else pilot.userData.walk(dt*p.speed,p.speed,t)
}
function projector(root){
   const rider=person(0),wings=glider(rider);
   root.add(rider);wings.recolor(1);
   const ink=new T.MeshBasicMaterial({color:0x5ff7fe,transparent:true,opacity:.51,depthWrite:false,side:T.FrontSide});
   const line=new T.MeshBasicMaterial({color:0xbefbff,transparent:true,opacity:.76,depthWrite:false});
   const marker=new T.Mesh(new T.OctahedronGeometry(.198),line);
   const ring=new T.Mesh(new T.TorusGeometry(.352,.025,6,24),line);
   root.add(marker,ring);
   rider.traverse(n=>{if(n.isMesh){n.material=ink;n.renderOrder=1;n.castShadow=false}});
   let bars=[0,1].map(k=>{
     let material=new T.MeshBasicMaterial({color:k?0x1cf1fa:0xbdfffa,transparent:true,opacity:.493,depthWrite:false});
     let o=new T.Mesh(new T.CylinderGeometry(.043,.015,1,5),material);
     o.frustumCulled=false;root.add(o);return o
   });
   let light=new T.Vector3(),aim=new T.Vector3(),axis=new T.Vector3(0,1,0);
   function play(p,t,dt,cam,fade,scale=1){
     stagePilot(rider,p,t,dt);wings.pose(p,dt,t);
     ink.opacity=fade*.318;line.opacity=fade*.92;
     marker.position.set(p.x,p.y+2.5+.172*sin(t*4.16),p.z);
     marker.rotation.y=t*2.78;marker.scale.set(scale,scale*1.357,scale);
     ring.position.copy(marker.position);ring.quaternion.copy(cam.quaternion);ring.scale.setScalar(.94*scale);
     for(let i=0;i<2;i++){
        let mesh=bars[i],h=p.fork?.anchors[i]||(i===(p.swivel?.dir<0||p.handTarget?.side<0?0:1)?p.handTarget:null);
        if(!h){mesh.visible=false;continue}
        mesh.visible=true;(i?rider.userData.hand:rider.userData.offHand).getWorldPosition(light);
        aim.set(h.x,h.y,h.z);mesh.position.copy(aim).lerp(light,.5);aim.sub(light);
        mesh.scale.y=aim.length();mesh.quaternion.setFromUnitVectors(axis,aim.normalize());mesh.material.opacity=fade*.481
     }
   }
   function load(source){
      rider.userData.become(source.lead,source.suit??null);
      rider.traverse(n=>{if(n.isMesh){n.material=ink;n.renderOrder=1;n.castShadow=false}})
   }
   return {play,load}
}
function makeWake(parent){
   const K=46,points=new T.Float32BufferAttribute(new Float32Array(3*K*2),3);
   points.setUsage(T.DynamicDrawUsage);
   const geo=new T.BufferGeometry(),colors=[],indices=[];
   for(let i=0;i<K;i++){
     let f=i/(K-1);
     colors.push(.26,1,1,.633*(1-f),.12,.64,1,.77*(1-f));
     let j=i*2;if(i<K-1)indices.push(j,j+1,j+2,j+2,j+1,j+3)
   }
   geo.setIndex(indices);geo.setAttribute('position',points);geo.setAttribute('color',new T.Float32BufferAttribute(colors,4));
   const trail=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,forceSinglePass:true}));
   trail.userData.noMirror=true;trail.frustumCulled=false;parent.add(trail);
   let history=[];
   return function tick(pos,t,fade){
      if(!pos){history.length=0;trail.visible=false;return}
      const last=history[0];if(last&&t<last.t)history.length=0;
      if(!last||t-last.t>.015)history.unshift({x:pos.x,y:pos.y+1.1,z:pos.z,t});
      while(history.length>K||t-history[history.length-1].t>.697)history.pop();
      for(let i=0;i<history.length;i++){
          let p=history[i],w=.147+.134*i/K;
          points.setXYZ(i*2,p.x,p.y-w,p.z);points.setXYZ(i*2+1,p.x,p.y+w,p.z)
      }
      trail.material.opacity=.84*fade;
      geo.setDrawRange(0,max(0,(history.length-1)*6));points.needsUpdate=true;
      trail.visible=history.length>1
   }
}
export function rival(g){
   let leader=null,film=null,root=new T.Group();
   let wake=makeWake(root);root.visible=false;root.userData.noMirror=true;g.scene.add(root);
   function stop(){film=null;root.visible=false;wake(null)}
   function draw(dt){
      let s=g.d.step,source=s?.versus;
      if(!source||s.ready||g.d.run.pending||!g.book.save.settings.ghost){if(root.visible)stop();return}
      let t=s.t;
      if(!film||film.key!==source){
         stop();let play=playFlight(source);
         if(!play)return;
         if(!leader)leader=projector(root);
         leader.load(source);
         film={...play,key:source}
      }
      if(t<=.02||t>=film.span+.87){root.visible=false;return}
      let p=film.read(t);
      let len=hypot(p.x-g.p.x,p.y-g.p.y,p.z-g.p.z);
      let fade=clamp((len-.33)/3.08,0,1)*clamp((film.span+.87-t)*1.26,0,1);
      if(!Number.isFinite(len)||fade<.027||len>288){root.visible=false;wake(null);return}
      root.visible=true;leader.play(p,t,dt,g.cam,fade,min(8,1+max(0,len-13)*.062));wake(p,t,fade)
   }
   return {draw,stop,root}
}
