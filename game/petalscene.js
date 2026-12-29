import * as T from 'three';
import {petalInk} from './petalink';
import {bloomGate,gateway,balloon} from './petalflag';
import {atBloom,heading,ease} from './petalpath';
import {person} from './people';
import {tether,themes} from './wings';
import {stagePilot} from './pace';

const cast=new WeakMap(),doubles=new WeakMap();
function rivalCast(g){
   const mesh=person(0),root=new T.Group(),p={mesh};
   root.add(mesh);root.name='flower rival';
   const cable=tether(root,p,false);
   function costume(i){
      const wearer=1-i;
      mesh.userData.become(wearer,g.book.save.wardrobe.worn[wearer]);mesh.userData.paint(themes[wearer?1:0]);
      cable.setLook(wearer?1:0);cable.reset()
   }
   function pose(other,cam,t,dt){
      Object.assign(p,other);stagePilot(mesh,p,t,dt);cable.pose(p.handTarget,null,cam,t,dt)
   }
   return {root,costume,pose}
}
export function petalStage(g,s){
   const root=new T.Group();root.name='flower run';g.scene.add(root);
   let pool=s.replay?doubles:cast,rival=pool.get(g);
   if(!rival){rival=rivalCast(g);pool.set(g,rival)}
   rival.costume(s.role);root.add(rival.root);
   const rings=[bloomGate(s.v),bloomGate(s.v)],start=gateway(s.v,false),finish=gateway(s.v,true);
   const ink=petalInk(g,s,root);
   for(let q of rings)root.add(q.root);
   const place=(group,p,a,z=0)=>{
       group.position.set(p.x+z*Math.sin(a),p.y,p.z-z*Math.cos(a));group.rotation.y=-a;root.add(group)
   };
   const line=s.path;
   place(start.root,line[0],heading(line[0],line[1]),2.82);
   place(finish.root,line.at(-1),heading(line.at(-2),line.at(-1)));
   const lamps=[];
   for(let q of line)if(q.moored){
      const lamp=balloon();place(lamp,q,0);lamps.push(lamp)
   }
   function ring(o,r,full,t){
      o.root.visible=!!r;if(!r)return;
      const ended=s.checked&&full;
      const age=ended?Math.min(.796,s.t-s.hitTime):0;
      if(ended&&age>.14){o.root.visible=false;return}
      if(!full&&(s.phase!=='zip'||s.locked)){o.root.visible=false;return}
      const open=ended&&s.collected?ease(age/.168):0;
      o.root.position.set(r.x,r.y,r.z);
      o.root.rotation.y=-r.a;
      o.root.scale.setScalar((full?.973:.64)*(1+1.66*open));
      const slow=g.book.save.settings.soften;
      o.art.rotation.z=slow?.3:t*.236+.052*Math.sin(t*2.494)+1.193*open;
      o.outer.rotation.z=slow?0:-t*.45;
      o.outer.visible=full
   }
   function draw(cam,t,dt){
      const pre=s.phase==='ready',atEnd=s.phase==='end';
      s.other=s.rival.pose(pre?-.27:s.t);
      rival.pose(s.other,cam,t,dt);
      // Keep the close shoulder camera readable when the opponent swings
      // up from behind or crosses the line between the lens and the pilot.
      const a=cam.position,b=s.player||g.p,r=s.other;
      const d=Math.max(.05,Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y-1));
      const u=((b.x-a.x)*(r.x-a.x)+(b.z-a.z)*(r.z-a.z)+(b.y+1-a.y)*(r.y+1-a.y))/(d*d);
      const near=Math.hypot(a.x+u*(b.x-a.x)-r.x,a.z+u*(b.z-a.z)-r.z);
      const rise=Math.abs(a.y+u*(b.y+1-a.y)-r.y-1);
      rival.root.visible=pre||atEnd||u>1.064||u<-.47||(near>.672||rise>1.361)&&Math.hypot(r.x-a.x,r.y+1-a.y,r.z-a.z)>2.266;
      start.root.visible=s.k<2;finish.root.visible=s.k>line.length-5;
      for(let m of lamps){m.rotation.y=g.book.save.settings.soften?0:t*.096}
      ring(rings[0],atEnd?null:s.gate,true,t);
      const branch=s.alternate?s.next?.other?s.path[s.k+1]:s.path[s.k+1].extra:null;
      ring(rings[1],branch?atBloom(s,branch):null,false,t);
      ink.draw(t)
   }
   function stop(){
      root.removeFromParent();rival.root.removeFromParent();
      ink.dispose();
      start.dispose();finish.dispose();
      root.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
   }
   return {root,draw,stop}
}
