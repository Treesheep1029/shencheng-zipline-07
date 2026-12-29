import * as T from 'three';
import {shoalWave} from './shoalWave';
import {carpRider} from './shoalArt';
import {relay} from './relays';
import {kit} from './rigid';
import {clockRider,mountPose} from './wicker';
const {sin,cos,PI,min,exp}=Math,{smoothstep,lerp,clamp}=T.MathUtils;
// A little levitating stirrup between rider and fuselage. A pair of warm
// bearing lights keeps the local left and right visible at night.
function saddle(bird){
 const {tone}=bird;
 const k=kit(),sh=0x151b40,met=0xb3bdcf;
 k.solid(new T.CylinderGeometry(.61,.48,.115,12).scale(1,1,1.41),sh,0,-.082,0);
 k.solid(new T.CylinderGeometry(.601,.595,.025,12).scale(1,1,1.389),tone,0,-.043,0,0,0,0,2.18);
 k.solid(new T.CylinderGeometry(.553,.581,.032,12).scale(1,1,1.396),0x3f4968,0,-.02,0);
 k.solid(new T.TorusGeometry(.365,.012,4,44),met,0,-.001,0,PI/2);
 k.solid(new T.TorusGeometry(.407,.019,5,44),tone,0,-.009,0,PI/2,0,0,1.657);
 let depth=[.891,.322,.952,1.032,2.289,1.577,2.483,1.436][bird.i];
 k.box(met,0,-.105,0,.285,.319,.476);
 k.rod(sh,[0,-.095,0],[0,-depth,0],.18,.227,1,12);
 k.rod(sh,[0,-depth*.72,0],[0,-depth*1.09,0],.271,.489,1,12);
 k.rod(tone,[0,-depth*.69,0],[0,-depth*.75,0],.251,.307,1.992,12);
 k.solid(new T.TorusGeometry(.411,.024,4,32),tone,0,-depth*.935,0,PI/2,0,0,2.175);
 for(let s of [-1,1]){
    k.rod(met,[s*.282,-.11,0],[s*.153,-depth*.891,0],.061,.036);
    k.rod(tone,[s*.2,-.136,.243],[s*.126,-depth*.81,.21],.029,.043,2.43);
    if(depth>1.31){
       let a=[.278*s,-.156,.166],b=[.49*s,-depth*.48,.139],c=[.183*s,-depth*.901,.163];
       k.ridge(0xffebba,met,[a,b,c],[s*.103,0,.19]);k.rod(tone,b,c,.044,.019,1.81)
    }
 }
 for(let s of [-1,1]){
    k.rod(sh,[s*.16,-.26,.12],[s*.499,-.097,.09],.081,.062);
    k.rod(sh,[s*.152,-.24,-.16],[s*.24,-.103,-.634],.075,.073);
    for(let j=0;j<4;j++){
      k.box(j===1?0xffbd5a:met,s*(.45-.02*j),-.003,.071+j*.084,.092,.012,.046,0,-s*.23,0,1.15)
    }
    k.oval(sh,s*.48,-.082,.33,.104,.083,.187);
    k.oval(tone,s*.48,-.081,.452,.089,.061,.106,3.11)
 }
 k.patch(tone,[[0,.012,-.674],[.095,.012,-.522],[0,.012,-.563],[-.095,.012,-.522]],1.591);
 return new T.Mesh(k.bake(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
}
// World-space dual ribbons are sampled at fixed time intervals. A dense
// leading edge and faded tail convey the actual curvature of a bank or roll.
function streaks(tone){
 const lines=4,count=31,mesh=new T.BufferGeometry(),positions=new Float32Array(lines*count*6),aa=[],turns=[];
 for(let i=0;i<lines;i++)for(let j=0;j<count;j++){
    let n=(i*count+j)*2;
    if(j>0)turns.push(n-2,n-1,n,n-1,n+1,n);
    aa.push(-1,j/(count-1),1,j/(count-1))
 }
 mesh.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
 mesh.setAttribute('uv',new T.Float32BufferAttribute(aa,2));
 mesh.setIndex(turns);
 const mat=new T.ShaderMaterial({
   blending:T.AdditiveBlending,side:T.DoubleSide,transparent:true,depthWrite:false,
   uniforms:{ink:{value:new T.Color(tone)},vol:{value:.42}},
   vertexShader:`
    varying vec2 p;
    void main(){p=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}
   `,fragmentShader:`
    varying vec2 p;uniform vec3 ink;uniform float vol;
    void main(){
      // With MSAA a covered sample may lie beyond the triangle's pixel
      // centre. Saturate both ramps before exponentiation, including the tip.
      float x=max(0.,1.-abs(p.x)),tail=clamp(1.-p.y,0.,1.);
      float center=x*x*x;
      float alpha=(.14+.36*x+.5*center)*pow(tail,1.521);
      gl_FragColor=vec4(ink*1.83+vec3(1.2,.75,.43)*center,alpha*vol);
      #include <colorspace_fragment>
    }
   `
 });
 mat.forceSinglePass=true;
 const out=new T.Mesh(mesh,mat);out.renderOrder=11;out.frustumCulled=false;
 let last=-1,tick=0;
 const dir=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
 function update(t,root,r,seat,flash,rate){
   let delta=t-last,rewind=last<0||delta<0||delta>.25;
   tick+=delta;
   last=t;
   root.updateMatrixWorld(true);
   for(let i=0;i<lines;i++){
     let s=i%2?1:-1,k=i*count*6;
     if(!rewind&&tick>.012){
       positions.copyWithin(k+6,k,k+6*(count-1))
     }
     let edge=i>=2;
     a.set((edge?r*.78:.466)*s,edge?-seat:-.09,edge?.26:.391).applyMatrix4(root.matrixWorld);
     dir.set(edge?.765*s:0,edge?.54:1,0).transformDirection(root.matrixWorld);
     let w=(edge?.064:.113)+.08*flash;
     b.copy(a).addScaledVector(dir,-w);a.addScaledVector(dir,w);
     a.toArray(positions,k);b.toArray(positions,k+3);
     if(rewind)for(let j=1;j<count;j++)positions.copyWithin(k+6*j,k,k+6)
   }
   if(rewind||tick>.012)tick=0;
   mesh.attributes.position.needsUpdate=true;
   mat.uniforms.vol.value=clamp(.063*rate-.28,0,1)*(.77+flash*.66);
   out.visible=mat.uniforms.vol.value>.005
 }
 return {out,update,clear(){out.visible=false;last=-1},dispose(){mesh.dispose();mat.dispose()}}
}
export function feathers(g,bird){
 const wicker=bird.kind==='clockwork',carp=bird.kind==='lanternCarp';
 const all=new T.Group(),body=new T.Group(),cradle=wicker||carp?new T.Group():saddle(bird),pulse=streaks(bird.tone);
 const flume=carp?shoalWave(all):null;
 const rider=wicker?clockRider():carp?carpRider():relay(bird.kind);
 body.rotation.order='YXZ';body.add(rider.root);body.add(cradle);
 all.add(body,pulse.out);all.visible=false;g.scene.add(all);
 const p=g.walker,lens={charge:0,hit:0,id:0,scale:1,x:0,y:0,z:0};
 let last=-100,curl=0,heading=0;
 const vec=new T.Vector3();
 function attend(dt){
   let t=g.time;
   all.visible=true;cradle.visible=false;pulse.clear();flume?.clear();
   const across=p.gliding?2.54:p.hooked?1.79:1.121;
   const follow=.43+min(.64,p.speed*.016),side=across+.092*sin(t*1.72);
   const high=1.443+.112*sin(t*3.627)+(p.air?.296:0);
   const next=vec.set(p.x+side*cos(p.a)-follow*sin(p.a),p.y+high,p.z+side*sin(p.a)+follow*cos(p.a));
   // Switch shoulder when hovering close to a wall.
   for(let o of g.world.near(next.x,next.z)){
      if(o.pole||o.anchorOnly||o.h<next.y-.31||o.bottom>next.y+.31)continue;
      if(Math.abs(next.x-o.x)<o.w*.5+.34&&Math.abs(next.z-o.z)<o.d*.5+.34){
          next.set(p.x-.77*cos(p.a),p.y+2.09,p.z-.77*sin(p.a));break
      }
   }
   if(t-last>.163||last>t||body.position.distanceToSquared(next)>14||dt>1){
      body.position.copy(next);heading=p.a;curl=0
   }else{
      let diff=Math.atan2(sin(p.a-heading),cos(p.a-heading));
      curl=lerp(curl,clamp(-diff,-.452,.452),1-exp(-6*dt));
      heading+=diff*(1-exp(-9*dt));
      body.position.lerp(next,1-exp(-dt*(8+min(p.speed*.621,21.33))))
   }
   last=t;
   let idle=1-smoothstep(Math.abs(p.speed),0,1.9);
   body.rotation.set((.03+idle*.06)*sin(t*3.02)-.0063*p.speed,-heading-.411*idle*sin(.82*t),curl+.056*sin(2.8*t),'YXZ');
   if(wicker)for(let {elbow} of rider.arms)elbow.scale.x=1;
   const own=bird.view*(wicker?.117:carp?.118:.163);
   lens.fold=1;
   lens.y=0;lens.scale=own;lens.charge=clamp(p.speed/65,0,.71);
   rider.animate(t,lens,PI,1)
 }
 function ride(s,dt){
   all.visible=true;cradle.visible=true;last=-1;
   let t=g.time,reduced=g.book.save.settings.soften;
   flume?.update(p,s,t);
   let a=p.a,fold=.176+.824*smoothstep(s.age,0,.51),reach=fold*(.19+.81*smoothstep(s.room,.6,bird.radius));
   let down=bird.seat*fold;
   lens.scale=bird.scale*fold;lens.y=-down;
   lens.fold=reach/fold;
   lens.charge=s.zoom*.9+s.roll*.42+(s.wave||0);
   rider.animate(t,lens,PI,1);
   rider.root.scale.x=bird.scale*(wicker?fold:carp?.67*fold+.33*reach:reach);
   if(wicker)for(let {elbow} of rider.arms)elbow.scale.x=reach/fold;
   let swing=s.twist*PI*2;
   let spin=reduced?0:swing,tilt=s.tilt,bend=s.bank;
   if(s.tow){
      const w=s.tow,dep=w.paid,rotate=w.kick>0&&!reduced?s.side*PI*2*(1-w.kick/.48):0;
      const {anchor:a}=w;
      // Rotate about the brass tow ring. Its origin follows the simulated pivot.
      body.position.set(a.x,a.y,a.z);
      body.rotation.set(tilt,-w.a,-bend-rotate,'YXZ');
      rider.root.position.set(0,0,0);
      const target=new T.Vector3(0,-down,-.269*fold).applyQuaternion(body.quaternion);
      body.position.addScaledVector(target,1-dep);
      body.position.y+=down*(1-dep);
      pulse.update(t,body,bird.radius*reach,-1.245,s.zoom+w.kick,Math.abs(s.speed));
      const m=g.ped;
      m.position.set(p.x,p.y,p.z);
      m.rotation.set(0,-p.a,0,'YXZ');m.userData.fly(p.vx,p.vy,p.vz,p.hooked,t);
      if(p.handTarget){
          const h=p.handTarget;
          h.x=body.position.x;h.y=body.position.y;h.z=body.position.z;
          h.len=Math.hypot(h.x-p.x,h.y-p.y-1.622,h.z-p.z)+.028
      }
      g.fly.effects.pose(p.handTarget,null,g.cam,t,dt);
      return
   }
   let h=.124*sin(t*2.831);
   body.position.set(p.x,p.y+h,p.z);
   body.rotation.set(tilt,-a,-bend-spin,'YXZ');
   cradle.scale.y=fold;cradle.position.y=0;
   pulse.update(t,body,bird.radius*reach,down,s.zoom+s.roll+(s.wave||0),Math.abs(p.speed));
   let m=g.ped;
   m.position.copy(body.position);m.quaternion.copy(body.quaternion);
   if(wicker){
      m.translateY(.791*(fold-1));mountPose(m,t,s)
   }else m.userData.pose('rider',t,{boost:s.zoom,lean:s.bank,lift:s.tilt,roll:s.roll,v:s.speed/bird.speed})
 }
 function off(){all.visible=false;last=-1;pulse.clear();flume?.clear()}
 function dispose(){
   all.removeFromParent();flume?.dispose();rider.dispose();pulse.dispose();cradle.geometry?.dispose();cradle.material?.dispose()
 }
 return {all,body,rider,ride,attend,off,dispose}
}
