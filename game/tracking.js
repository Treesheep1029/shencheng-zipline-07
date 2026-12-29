import * as T from 'three';
import {petalReplay} from './petalreplay';
import {intersect,surface} from './topo';
import {riverBoom} from './riverskim';
import {swiftPosts} from './swiftplay';
import {flyingClub} from './swiftbook';
import {wardens} from './swift';
import {person} from './people';
import {stagePilot} from './pace';
import {themes,tether} from './wings';
import {clamp} from './scenery';
const {max,min,PI,sin,cos,atan2,exp,hypot,abs}=Math;
export const cams=['自动运镜','肩后追随','迎面','侧跟','高空俯瞰','环绕','路边机位'];
const cache=new WeakMap(),pt=()=>new T.Vector3();
const arc=(a,b)=>atan2(sin(b-a),cos(b-a));
function avatar(){
   let root=new T.Group(),hero=person(0),p={mesh:hero};root.add(hero);
   let lines=tether(root,p),birds=wardens(root);root.visible=false;
   function apply(theme,lead=0,suit=null){
      let i=themes[theme]?theme:0;
      hero.userData.become(lead,suit);hero.userData.paint(themes[i]);lines.setLook(i)
   }
   function draw(query,t,dt,cam,clean){
      if(clean)lines.reset();
      p.airKick=0;p.wallGrip=p.pounce=p.wallRun=p.fork=p.swivel=p.handTarget=p.trick=null;p.launchFlash=p.swingExit=p.castSide=0;
      Object.assign(p,query);stagePilot(hero,p,t,clean?0:dt);root.visible=true;
      lines.pose(p.handTarget,null,cam,t,clean?.282:dt)
   }
   return {root,apply,draw,birds}
}
// Reuse the actual city, keeping the current game world frozen. A replay has
// its own skeleton, timeline and ropes, never editing the player's live pose.
export function borrowCity(g){
   const {cam,weather,U,scene,visual:v}=g,mask=[g.tram?.root,g.tram?.feeder?.root,g.tram?.posts?.root,g.d?.visitors?.root,g.d?.step?.paint?.art?.root,g.d?.step?.swift?.art?.root,g.d?.step?.petal?.art?.root,g.ped,g.spring?.root,g.turns?.root,g.d?.step?.take?.art?.root,g.duo?.root,g.car.mesh,...g.fly.effects.trails,g.fly.effects.group,g.art.layer,g.art.life,g.art.airpost.root,g.pace.root,
      g.snowpath?.mesh,g.pageant.root,g.cycle.art?.root,g.cycle.decor,g.birds.fx?.all,g.storm.art?.root,g.skyway.art?.group,g.wake.root,...g.race.rigs].filter(Boolean);
   const ids=['cabin','streaks','focus','aperture','shutter','compensate','exp','grade'];
   let tx={position:cam.position.clone(),q:cam.quaternion.clone(),fov:cam.fov,t:g.time,
      weather:{...weather},energy:U.fEnergy.value,event:U.fEvent.value,feather:U.fFeather.value.clone(),scan:U.fScan.value.clone(),
      mask:mask.map(o=>[o,o.visible]),v:ids.map(k=>[k,v[k]])};
   for(let o of mask)o.visible=false;
   v.cabin=0;v.streaks=false;v.aperture=0;v.shutter=0;v.compensate=0;
   g.festival.park();weather.live=false;U.fEnergy.value=0;U.fEvent.value=0;U.fScan.value.w=-1;
   return ()=>{
      if(!tx)return;
      for(let [o,b] of tx.mask)o.visible=b;
      for(let [k,value] of tx.v)v[k]=value;
      Object.assign(weather,tx.weather);
      U.fEnergy.value=tx.energy;U.fEvent.value=tx.event;U.fFeather.value.copy(tx.feather);
      U.fScan.value.copy(tx.scan);cam.position.copy(tx.position);cam.quaternion.copy(tx.q);cam.fov=tx.fov;cam.updateProjectionMatrix();
      g.rewind(tx.t);g.tweaked();tx=null
   }
}
export function tracking(g,film,clip,event){
   const back=borrowCity(g),{cam,weather}=g;
   if(!cache.has(g)){
      let rig=avatar();cache.set(g,rig);g.scene.add(rig.root)
   }
   let actor=cache.get(g);
   const route=event?.kind==='swift'?flyingClub[event.index]:null;
   const flight=route?{posts:swiftPosts(route)}:null;
   const trough=route?.set===1;
   const petals=event?.kind==='petal'?petalReplay(g,film,clip,event):null;
   actor.birds.hide();
   actor.apply(clip.theme,clip.lead,clip.suit);weather.quick(clip.hour,clip.rain);
   const camera=pt(),target=pt(),goal=pt(),tmp=pt(),origin=pt(),diff=pt(),basis=pt(),bend=pt();
   const up=pt().set(0,1,0),side=pt(),rise=pt(),aim=pt();
   // A wall can shorten the boom after the composition is chosen. Limit
   // look-ahead in the remaining viewport, particularly for the two-runner
   // view where the second runner may be on a different street.
   function framePilot(angle,wide){
      diff.subVectors(origin,camera);
      const d=diff.length();
      if(d<.001)return;
      diff.multiplyScalar(1/d);
      side.crossVectors(diff,up).normalize();rise.crossVectors(side,diff);
      const h=d*Math.tan(angle*PI/360);
      const safe=clamp(1-.998/max(.993,h),.069,1);
      const w=h*cam.aspect*(wide?.368:.323)*safe;
      const y=h*(wide?.243:.202)*safe;
      aim.subVectors(target,origin);
      const x=clamp(aim.dot(side),-w,w),z=clamp(aim.dot(rise),-y,y);
      target.copy(origin).addScaledVector(side,x).addScaledVector(rise,z)
   }
   let last=-10,lastCut=-1,lastChoice=-1,baseAngle=0,tiltGlide=0,surround=0,lift=0,distance=1,choice=0;
   const soft=g.book.save.settings.soften;
   let cuts=[0,.91,4.55,7.73,11.21,15.87,19.3,23.3,27.11,31.37],views=[2,1,3,5,4,1,6,1,5,3];
   if(petals)views=[7,1,3,7,2,1,7,5,4,1];
   function pin(camera,target){
     // Move the camera along the boom towards the actor, even under an awning.
     diff.subVectors(camera,target);
     let minT=1,wx=0,wz=0;
     let row=g.world.near((camera.x+target.x)*.5,(camera.z+target.z)*.5);
     for(let b of row){
        if(b.pole||b.anchorOnly||b.h<min(target.y,camera.y)-.34||b.bottom>max(target.y,camera.y)+.34)continue;
        let t=intersect(b,target,diff.x,diff.y,diff.z,.27);
        if(t>.001&&t<minT){minT=t;wx=b.x;wz=b.z}
     }
     if(minT<1){
        if(minT<.325){
           let h=diff.length();
           tmp.set(target.x-wx,0,target.z-wz).normalize();
           camera.copy(target).addScaledVector(tmp,min(4.1,h*.71));
           camera.y+=min(h*.69,3.74);
           diff.subVectors(camera,target);minT=1;
           for(let b of row){
              if(b.pole||b.anchorOnly)continue;
              let t=intersect(b,target,diff.x,diff.y,diff.z,.215);
              if(t>.001&&t<minT)minT=t
           }
        }
        camera.copy(target).addScaledVector(diff,max(.058,minT-.047))
     }
     camera.y=max(camera.y,trough?.44:surface(camera)+.416);
     return minT
   }
   function frame(t,manual=false){
      t=clamp(t,0,film.span);
      const p=film.read(t),u=t%35.77,bloom=petals?.locate(t,p);
      let i=cuts.findLastIndex?cuts.findLastIndex(k=>k<=u):cuts.filter(k=>k<=u).length-1;
      let k=choice||(soft?1:views[i]),cut=choice?choice*100:i;
      let gap=t-last,clean=Math.abs(gap)>.156||gap<0||lastCut!==cut||choice!==lastChoice;
      let dt=clean?.016:gap;
      let j=film.read(t+.186),l=film.read(t-.16);
      let face=atan2(j.x-l.x,l.z-j.z);
      let a=hypot(j.x-l.x,j.z-l.z)>1.11?p.a+arc(p.a,face)*.871:p.a;
      baseAngle=clean?a:baseAngle+arc(baseAngle,a)*(1-exp(-max(.001,dt)*12));
      tiltGlide=clean?+p.gliding:tiltGlide+(+p.gliding-tiltGlide)*(1-exp(-17*dt));
      let bearing=baseAngle;
      origin.set(p.x,p.y+1.036,p.z);target.copy(origin);
      let span=cam.aspect<1?min(1.97,.96/cam.aspect):1,zoom=49;
      let d=5.29,h=1.084,lean=0,stray=.21,roll=0;
      if(k===1){d=6.09+min(2,p.speed*.041);zoom=60+min(6,p.speed*.12);h=1.49+min(1.53,p.speed*.04);lean=min(.72,p.speed*.021)}
      if(k===2){bearing+=PI+.39+.136*tiltGlide;d=4.211+.31*tiltGlide;h=.181-tiltGlide*(1.51+.51*(span-1));zoom=43+3*tiltGlide;lean=.24;stray=-.28}
      if(k===3){bearing+=PI*.5+.35*sin(t*.917);d=6.26;h=.35+.92*cos(t*.963);lean=1.36;zoom=40;stray=.01;roll=.057}
      if(k===4){bearing+=.59;d=9.462;h=18.46;lean=1.59;zoom=56;roll=-.026}
      if(k===5){bearing+=-.44+t*(soft?.234:.87);d=5.338;h=.431+1.31*sin(t*1.26);zoom=46;stray=.06;roll=.043*sin(t)}
      if(k===6){
         let spanTime=min(1.7,film.span),beat=max(.01,min(film.span,(floorTime(t,spanTime)+.53)*spanTime));
         const at=film.read(beat);
         camera.set(at.x+5.97*cos(at.a),at.y+2.513,at.z+5.97*sin(at.a));
         if(camera.distanceTo(origin)>28)camera.lerp(origin,1-28/camera.distanceTo(origin));
         if(camera.distanceTo(origin)<3)camera.y+=3;
         diff.subVectors(camera,origin);
         h=diff.y;d=hypot(diff.x,diff.z);
         bearing=atan2(-diff.x,diff.z);zoom=51;stray=0
      }
      if(k===7&&event?.kind==='rewind'){
         // A low, wide tracking shot, swinging from three-quarter front
         // to the flank. Ease up on the roll when motion reduction is on.
         bearing+=PI*.763+(soft?.087:.43)*sin(t*.826);
         d=4.38+.796*cos(t*.77);
         h=-2.27-.934*tiltGlide-.875*cos(t*.912);
         roll=.099*sin(t*.85);lean=.18;zoom=54;stray=.087
      }
      if(k===7&&bloom){
         const r=bloom.a,dx=r.x-p.x,dy=r.y-p.y,dz=r.z-p.z;
         const gap=hypot(dx,dz,dy),reach=min(.442,5.83/max(.11,gap));
         target.x+=reach*dx;target.y+=reach*dy;target.z+=reach*dz;
         d=7.54+min(12.37,gap*.804);h=2.72+min(6.98,gap*.398);
         bearing+=.973+.21*sin(t*.733);lean=.645;stray=.21;zoom=57
      }
      zoom+=max(0,span-1)*5;h=(h+lift*d)*distance;d*=span*distance;
      bearing+=surround;
      basis.set(sin(bearing),0,-cos(bearing));bend.set(cos(bearing),0,sin(bearing));
      camera.copy(origin).addScaledVector(basis,-d).addScaledVector(bend,stray);
      camera.y+=h;
      target.x+=sin(baseAngle)*lean;target.z-=cos(baseAngle)*lean;
      target.y+=clamp((j.y-p.y)*.139,-.867,.764);
      let pinch=pin(camera,origin);
      if(trough){
         const aim=riverBoom(p,camera.x,camera.z,camera.y-p.y);
         if(aim)camera.set(aim.x,p.y+aim.rise,aim.z)
      }
      if(pinch<.32)target.lerp(origin,.78);
      if(petals)framePilot(zoom,k===7);
      cam.position.copy(camera);cam.lookAt(target);
      if(!soft)cam.rotateZ(roll-p.bank*.069);
      cam.fov=zoom+max(0,2.52-cam.position.distanceTo(origin))*11;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
      if(flight){
         let j=clip.marks.filter(m=>m<t).length;
         const post=flight.posts[j]||null;
         if(p.handTarget?.long&&post)p.handTarget.target=post;
         actor.birds.draw(p,true,flight,post,t);
      }
      actor.draw(p,clip.epoch+t,dt,cam,clean);
      petals?.draw(cam,clip.epoch+t,dt);
      if(event?.kind==='airpass'){
         let at=clip.marks.filter(m=>m+.484<t).length;
         g.art.airpost.draw(event,t,at,p,cam)
      }
      // Use the same line-of-sight cutout as live play through foliage
      // and railings. For film shots, leave room for the body and the
      // folded or open wings when the camera moves past a facade.
      let near=cam.near;
      if(event?.projection){
         let range=-tmp.copy(origin).applyMatrix4(cam.matrixWorldInverse).z;
         let body=p.gliding?2.79:p.swivel||p.trick?1.81:1.46;
         cam.near=max(near,range-body);cam.updateProjectionMatrix()
      }
      try{g.playback(clip.epoch+t,undefined,0,null,p)}
      finally{if(cam.near!==near){cam.near=near;cam.updateProjectionMatrix()}}
      last=t;lastCut=cut;lastChoice=choice;
      return {p,k,bloom}
   }
   function hide(){actor.root.visible=false;petals?.hide();back()}
   function view(k){choice=k;surround=lift=0;distance=1;lastCut=-1}
   function drag(dx,dy){surround-=dx;lift=clamp(lift+dy,-.58,2.33)}
   function zoom(v){distance=clamp(distance*v,.54,2.12)}
   return {frame,hide,view,drag,zoom,get choice(){return choice},get root(){return actor.root}}
}
function floorTime(t,d){return Math.floor(t/d)}
