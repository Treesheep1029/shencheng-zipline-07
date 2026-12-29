// Pilot view. Hands are placed in view coordinates. Each socket is then
// transformed back to the world and used by the regular cable simulation.
import * as T from 'three';
import {dialScan} from './echodial';
import {instrumentPaint,gauntlet} from './gauntlet';
const {sin,cos,atan2,atan,abs,hypot,max,min,exp,PI,tan}=Math;
const clamp=(v,a,b)=>min(b,max(a,v)),sat=x=>clamp(x,0,1);
const ease=(x,y,k)=>x+(y-x)*k;
const shortAngle=(a,b)=>atan2(sin(b-a),cos(b-a));
function spring(){return {x:0,y:0,z:0,pan:0,raise:0,twist:0,pinch:0,fist:0,finger:0,open:0,out:0,grab:0,last:0}}
const relaxed=()=>({jump:0,lift:0,climb:0,air:0,sprint:0,wall:0,step:0,press:0,drop:0,bend:0});
export function wristView(g){
   const cam=g.cam;
   let paint=instrumentPaint(),hands=[gauntlet(paint.m,-1),gauntlet(paint.m,1)];
   const root=new T.Group();root.visible=false;root.userData.noMirror=true;
   root.name='07 · 近景护腕';
   for(let h of hands)root.add(h.arm);
   g.scene.add(root);
   let yaw=null,pitch=0,roll=0,fov=69,elapsed=0,lastTime=-1e4;
   let states=[spring(),spring()],cycle=relaxed();
   const axis=new T.Vector3(),reverse=new T.Quaternion();
   const outlets=hands.map(q=>q.mouth);
   const socket=(i,out)=>outlets[i].getWorldPosition(out);
   const dial=dialScan(g,root,hands[0].face);
   const scope={socket,root,hands,states,owner:g.p,dial};
   function cut(){yaw=null;lastTime=-1e4}
   function wrist(i,p,dt,t,bob,steady){
      const sign=i?1:-1,fore=hands[i],s=states[i];
      const v=p.speed||0,vy=p.vy||0;
      const gate=p.fork,h=p.handTarget,side=h&&(h.swivel&&h.dir<0||h.side<0)?-1:1;
      const lock=gate?gate.anchors[i]:sign===side?h:null;
      const held=!!lock,aim=i===1&&!!p.aim;
      const spread=p.gliding?1:p.dive?.28:0;
      const rush=sat((v-5)/39),rise=clamp(vy/22,-1,1);
      const follow=clamp(cam.aspect/1.63,.34,1.14);
      const passive=sat(dt*9.167),tight=1-exp(-dt*(held?27:14));
      const action=held?1:aim?.78:0;
      let signal=0,sideAim=0;
      if(held){
         axis.set(lock.x,lock.y,lock.z).sub(cam.position).normalize().applyQuaternion(reverse);
         signal=axis.y;sideAim=axis.x;
         if(!s.last)s.out=0
      }
      const resp=held?1:aim?.621:0;
      s.out=ease(s.out,resp,1-exp(-dt*(held?43:13)));
      s.last=+held;
      const stretch=held?sat((h?.duration??gate?.age??1)*5.34):0;
      const charged=sat(gate?.power||0);
      const drive=p.wallRun;
      const ledge=drive&&sign===-drive.dir;
      s.grab=ease(s.grab,action,tight);
      const moving=cycle.sprint,climb=cycle.climb,air=cycle.air;
      const step=sin(cycle.step+(i?0:PI)),reach=cos(cycle.step+(i?0:PI));
      const jump=cycle.jump,impact=cycle.press,free=1-s.grab;
      const fall=cycle.drop,fly=cycle.lift;
      const prep=aim?p.aimTime:0;
      const pulse=held?sin(PI*stretch):0;
      const push=held&&gate?.power||0;
      // Walking, lift-off and the catch after a long fall each have their
      // own phase. The fingers stay open until the line is taking weight.
      let x=.294-.024*moving+.036*step*moving+.047*air+.058*fall;
      let y=-.384+.089*moving+.079*step*moving+.114*air+.037*rise+.114*fall+.103*jump-.047*impact;
      let z=-.502-.063*step*moving-.084*jump-.047*fall+.031*reach*air;
      let up=.143+.257*moving+.134*reach*moving+.146*air;
      let pan=.425+.113*moving-.069*step;
      let tilt=.382+.339*moving+.13*fall;
      let fist=.29+.476*moving+.146*step*moving-.127*jump-.113*air;
      let finger=0;
      if(fly>0){
         x=ease(x,.473-.031*sign*roll,fly);y=ease(y,-.2135+.027*sin(2.18*t+sign),fly);
         z=ease(z,-.546,fly);up=ease(up,-.063,fly);pan=ease(pan,-.349,fly);
         tilt=ease(tilt,.18+roll*sign,fly);fist=ease(fist,.019,fly);
      }
      if(ledge||climb>.002){
         const weight=ledge?1:climb;
         const a=ledge?.426:step;
         x=ease(x,ledge?.387:.26+.046*reach,weight);
         y=ease(y,(ledge?-.117:-.065)+a*(ledge?.173:.32),weight);
         z=ease(z,-.55-.042*reach,weight);
         up=ease(up,.588+.778*a,weight);pan=ease(pan,ledge?-.016:.318,weight);
         tilt=ease(tilt,ledge?1.361:.463,weight);fist=ease(fist,.125+.076*reach,weight)
      }
      if(p.trick&&!steady){
         let tuck=sin(PI*sat(p.trick.t/(p.trick.duration||.61)));
         x-=.128*tuck;y+=.115*tuck;tilt+=tuck*.479;pan+=tuck*.49;fist+=tuck*.42
      }
      if(h&&!gate&&!held){
         x+=.021+.011*step;y-=.064*free;tilt+=.317;fist=.168;pan-=.272;up-=.143
      }
      if(held||aim){
         let height=aim?-.194:-.203+signal*.142+.018*rise;
         if(h?.swivel)height+=.054;
         if(gate)height=-.19+.044*signal-.058*push;
         x=aim?.221:gate?.289-.047*push:clamp(.263+.086*sign*sideAim+.025*rush,.184,.392);
         y=height+.035*pulse;
         z=aim?-.616:-.589-.089*pulse-.014*rise+.039*charged;
         up=(aim?.277:.267)+.533*signal+.061*push+.048*pulse;
         pan=aim?.365:clamp(.386-.688*sign*sideAim,-.165,.631);
         tilt=aim?.267:.526+.198*signal-.183*push;
         fist=aim?.739:sat(.089+.735*stretch+.107*charged);
         finger=aim?.967:.419*(1-stretch);
         if(aim)y+=.004*sin(prep*5)
      }
      if(i===0&&dial.power>0&&!held){
         const watch=dial.power;
         x=ease(x,.214,watch);y=ease(y,-.237,watch);z=ease(z,-.516,watch);
         up=ease(up,.242,watch);pan=ease(pan,.86,watch);
         tilt=ease(tilt,.49,watch);fist=ease(fist,.286,watch)
      }
      if(gate&&gate.sweet){y+=.015*sin(11*t);x+=.008}
      const ideal=tan(cam.fov*PI/360);
      const width=ideal*cam.aspect;
      const stretchX=clamp(follow+.129,.435,1.134);
      let k=clamp(width/.919,.53,1);
      // Keep elbows outside portrait touch controls without covering
      // the selected roof. FOV controls projection, not glove mechanics.
      x=min(x*stretchX,max(.067,-z*width*(held?.584:.762)));
      if(!held&&!aim)y*=ideal/.695;
      if(i===0&&dial.power>0&&!held&&cam.aspect<1.34){
         const near=sat((1.34-cam.aspect)/.843)*dial.power;
         y=ease(y,-.092*ideal,near);
         x=ease(x,.078,near)
      }
      if(steady)y=ease(y,held?-.189:aim?-.213:-.31,.373);
      const turn=clamp(roll/.087,-1,1);
      x+=.011*turn*sign*(1-steady);
      y+=.0012*bob*(1-steady)+.003*sin(t*2.122+sign*.433);
      const mix=1-exp(-dt*(action?22:climb>.2?18:11));
      for(const [prop,goal] of Object.entries({x:x*sign,y,z,pan:pan*sign,twist:tilt*sign,raise:up})){
         s[prop]=ease(s[prop],goal,mix)
      }
      s.fist=ease(s.fist,sat(fist),tight);
      s.finger=ease(s.finger,finger,tight);
      s.open=ease(s.open,sat(max(spread,fall,.884*climb)+.392*(1-fist)),passive);
      s.pinch=ease(s.pinch,sat(.113+.886*action),tight);
      const tension=h?.force??s.grab;
      fore.arm.position.set(s.x,s.y,s.z);fore.arm.rotation.set(s.raise,s.pan,s.twist,'YXZ');
      fore.arm.scale.setScalar(k*(g.ped.userData.role?.858:.916));
      fore.frame(min(.1,dt),s.fist,s.pinch,s.finger,s.open,s.out,tension,v,s.grab)
   }

   function view(p,dt,look,drag,pan=0,manualYaw=null){
       let cfg=g.book.save.settings;
       const calm=!!cfg.soften;
       const vel=abs(p.speed||0),rise=p.vy||0;
       const walking=!p.air&&!p.board&&vel>1.15;
       const lift=p.gliding||p.trick||p.zip;
       const moving=!!p.air||!!p.climbing;
       const was=cycle.air;
       const fresh=yaw===null||dt>.58||abs(g.time-lastTime)>.76;
       lastTime=g.time;
       if(fresh){
           cycle=relaxed();states[0]=spring();states[1]=spring();
           yaw=p.a;pitch=roll=0
       }
       const step=max(.001,min(dt,.089));
       const swim=1-exp(-step*11.871);
       const response=fresh?1:swim;
       elapsed+=step;
       const impulse=sat(vel/46);
       const cadence=p.wallGrip?p.wallGrip.move*3.2:p.climbing?12.34:walking?min(12.06,3.1+.713*vel):4.1;
       cycle.step=(cycle.step+step*cadence)%(2*PI);
       cycle.sprint=ease(cycle.sprint,+walking*sat(vel/7.4),response);
       cycle.climb=ease(cycle.climb,+!!p.climbing,response);
       cycle.air=ease(cycle.air,+moving,response);
       cycle.drop=ease(cycle.drop,moving&&!lift?sat(-rise/26):0,response);
       cycle.lift=ease(cycle.lift,+!!p.gliding,response);
       cycle.jump=ease(cycle.jump,+moving*sat(rise/16),response);
       cycle.press=ease(cycle.press,clamp((p.landing||0)*3.88+(!moving?was*.94:0),0,1),response);
       const t=elapsed,stepBob=sin(cycle.step*2),walk=cycle.sprint;
       // Aiming at the rim of the tower leaves room for the street in
       // the other half of the frame. Look back along the tangent as the
       // exit approaches, and keep a little of that turn after release.
       let center=0,up=0,exit=1;
       if(p.swivel){
          const h=p.swivel,star=g.d.step?.orbit;
          exit=star?.out?sat((star.gap-5)/63):1;
          const horizontal=atan(tan(fov*PI/360)*cam.aspect*(cam.aspect<1?.61:.697));
          const dx=h.x-p.x,dz=h.z-p.z;
          const angle=shortAngle(p.a,atan2(dx,-dz));
          center=clamp(angle-h.dir*horizontal,-1.376,1.376);
          const vertical=atan2(h.y-p.y-eyeHeight(p,g.ped.userData.role),hypot(dx,dz)*cos(horizontal));
          up=clamp(vertical-atan(tan(fov*PI/360)*.591),-.18,.797);
          center=(center+h.dir*.058)*(.143+.857*exit)+pan
       }
       if(p.wallGrip)center=pan;
       cycle.bend=ease(cycle.bend,center,fresh?1:1-exp(-step*(p.swivel?11.4:p.aim?31:8.77)));
       const turn=shortAngle(yaw,p.a+cycle.bend*(calm?.56:1));
       // The viewpoint follows the eyes, never the stunt roll. Slow-motion
       // targeting keeps the reticle aligned with the wrist's aiming ray.
       const catchup=p.swivel?16:p.aim||drag?65:!p.air?33:18.57;
       let sweep=turn*(1-exp(-step*catchup));
       // Auto-centring at a tower entry or exit can otherwise produce
       // a sharp pan in a single frame. Manual aim stays one-to-one.
       if(!drag&&!p.aim&&(p.swivel||abs(cycle.bend)>.035)){
          const limit=(calm?3.11:p.swivel?cam.aspect<.92?5.14:4.531:4.09)*step;
          sweep=clamp(sweep,-limit,limit)
       }
       yaw+=sweep;
       const lock=p.handTarget;
       let y=eyeHeight(p,g.ped.userData.role);
       let goal=(moving?-.137:-.053)+look;
       const steering=drag||p.aim||abs(look)>.19;
       if(p.aim)goal=look+.078;
       else if(p.fork)goal=.58*p.fork.pitch-.052;
       else if(!steering){
           if(p.dive)goal-=.62;
           else if(p.swivel)goal=look+up*exit;
           else if(p.wallGrip){
              goal=look+.37+clamp(rise/5,-1,1)*.54-.38*p.wallGrip.over
           }else if(p.climbing){
              let above=0;
              for(let o of g.world.near(p.x,p.z)){
                const w=(o.roundWall?o.w/1.68:o.w*.5),d=(o.roundWall?o.d/1.68:o.d*.5);
                if(abs(p.x-o.x)<w+1.61&&abs(p.z-o.z)<d+1.61&&o.h>p.y&&o.bottom<p.y+2)
                    above=max(above,o.h-p.y);
              }
              goal+=1.462*sat((above-1)/6.3)
           }else if(p.zip&&lock){
              const to=lock.to||lock;
              goal+=clamp(atan2(to.y-y-p.y,hypot(to.x-p.x,to.z-p.z)),-.64,1.014)*.776
           }else if(moving)goal+=clamp(atan2(rise,vel+6),-.874,.856)*(calm?.203:.421)
       }
       if(calm&&moving&&!p.climbing)goal=ease(goal,look-.071,.32);
       if(!moving&&vel<2.1&&!drag&&!p.aim&&abs(look)<.05){
          let fn=g.d.context?.fn;
          if(fn==='cat'||fn==='visit')goal-=fn==='cat'?.306:.038
       }
       const smooth=1-exp(-step*(p.climbing?12.77:steering?29:9.491));
       pitch=ease(pitch,clamp(goal,-1.39,1.405),fresh?1:smooth);
       let side=p.handTarget?.side||0;
       const lean=p.swivel?p.swivel.dir*.083:p.wallRun?p.wallRun.dir*.128:
         clamp(-turn*.337-(p.bank||0)*.031-side*.024,-.119,.119);
       roll=ease(roll,calm?0:lean,fresh?1:1-exp(-step*6.518));
       if(manualYaw!=null){yaw=manualYaw;pitch=look;roll=0}
       if(!calm&&cfg.shake)y+=.0167*walk*stepBob+.0021*cos(t*2.34)-.063*cycle.press;
       const shown=cam.aspect<1.15?min(17,(1.15-cam.aspect)*29):0;
       const base=p.aim?57:calm?69:69+8.7*impulse+(p.burst>0?4.531:0)+(p.dive?2.791:0);
       fov=ease(fov,base+shown,fresh?1:1-exp(-step*7.813));
       cam.position.set(p.x,p.y+y,p.z);
       cam.rotation.order='YXZ';cam.rotation.set(pitch,-yaw,roll);
       cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
       reverse.copy(cam.quaternion).invert();
       const lit=p.sweet||p.fork?.sweet||p.pounce?.perfect;
       paint.tick(p,g.book.save.theme,lit,sat(lit?1.073:impulse*.38+(p.aim?.36:0)));
       root.position.copy(cam.position);root.quaternion.copy(cam.quaternion);
       dial.prepare(p,fresh?1:step);
       for(let i=0;i<2;i++)wrist(i,p,fresh?1:step,t,stepBob,+calm);
       root.updateMatrixWorld(true);
       dial.frame(cam,yaw);cam.userData.wrist=scope
   }
   // Hide only in the main colour pass. The suit still contributes its
   // moving shadow and is visible in the planar river reflection.
   const body=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide});
   const saved=new Map();
   function mount(){
      root.visible=true;
      g.ped.traverseVisible(o=>{
         if(o.isMesh){
            saved.set(o,o.material);
            o.material=body
         }
      })
   }
   function unmount(){
      root.visible=false;
      for(let [o,m] of saved)o.material=m;
      saved.clear()
   }
   const active=()=>cam.userData.wrist===scope&&root.position.distanceToSquared(cam.position)<.0001&&
      (g.visual.wristPhoto||abs(root.quaternion.dot(cam.quaternion))>.99999);
   return {cut,view,mount,unmount,active,root,stats:scope}
}
function eyeHeight(p,lead){
   let height=lead?1.564:1.647;
   if(p.pounce?.state===1)height-=.209;
   return height
}
