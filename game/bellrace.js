import {courseBell,bellWorld,playBell} from './windbell';
import {cruiseSeconds} from './sailplan';
const {min,max,cos,sin,atan2,hypot,abs,PI,exp}=Math;
const cap=(n,a=0,b=1)=>max(a,min(b,n));
const mix=(x,y,u)=>x+(y-x)*u;
const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
export function beginBell(g,j,step,assist){
   let b=step.bell=courseBell(j,!!assist);
   b.roll=0;b.view=0;b.pan=0;b.up=0;b.hold=0;b.turn=0;
   g.fly.hint.bell=b;g.rose.motion(g.time);
   let pos=bellWorld(b,g.rose.boat);
   g.p.air=false;g.p.a=pos.a;g.face(pos.a);g.p.mesh.userData.walk(0,0,g.time)
}
export function endBell(g,b){
   const p=g.p;
   g.fly.hint.bell=null;
   if(p.board?.liner){
      // Continue in the same place on the moving deck when free roam
      // takes over. The world's next step must not move the ship twice.
      let t=b.route.epoch+b.time-g.rose.start;
      g.rewind(t+cruiseSeconds*Math.ceil((g.time-t)/cruiseSeconds))
   }else{
      g.fly.settle();p.hooked=p.trick=p.sweet=p.handTarget=null;p.bank=0;p.air=true;p.gliding=true;
      p.vx=sin(p.a)*26;p.vz=-cos(p.a)*26;p.vy=3.92
   }
   g.fly.courier.clear()
}
export function bellKeys(g,k){
   const b=g.d.step.bell;
   if(k==='v'){
      b.view=(b.view+1)%3;b.pan=b.up=0;
      g.toast(['追风','近身','侧拍'][b.view]+'视角',.983)
   }else if(k==='t')g.d.toggleGuide();
   else if(k==='f'||k==='enter'||k==='q')b.call=.372;
   else if(k==='r')g.d.retry();
   else if(k==='b')g.fly.input('b')
}
export function bellFrame(g,step,dt){
   let b=step.bell,cr=g.rose,p=g.p,fly=g.fly,boat=cr.boat,inputs=fly.courier;
   let pad=g.stick||(+g.down('d')- +g.down('a'));
   const stick={held:g.down(' '),press:inputs.hit(' '),steer:pad,reel:g.down('q')||b.call>0,
        pull:+g.down('w')- +g.down('s'),trick:inputs.hit('b')};
   b.call=max(0,(b.call||0)-dt);
   const emit=(k,s)=>{
      if(k==='hook'){g.sound.latch();g.vibrate(.063,.19)}
      if(k==='window'){g.sound.fx('pass',.396);g.vibrate(.081,.34)}
      if(k==='send')g.sound.fx('wings',.473);
      if(k==='flower'){g.sound.fx('ding',.649);g.burst(s.pick.x,s.pick.y,s.pick.z,'story')}
      if(k==='gold'){g.sound.fx('dash',.707);g.vibrate(.152,.411)}
      if(k==='net')g.sound.fx('latch',.586);
      if(k==='flip')g.sound.fx('pass',.52);
      if(k==='reel')g.sound.fx('linerbell',.64)
   };
   if(b.phase==='reel'){
      b.time+=dt;cr.motion(g.time);inputs.finish(dt);
      if(p.board===boat){b.finished=true;p.a=boat.a;g.face(p.a)}
      return
   }
   playBell(b,stick,dt,emit);
   cr.motion(g.time);
   let pt=bellWorld(b,boat);
   p.vx=(pt.x-p.x)/dt;p.vz=(pt.z-p.z)/dt;p.vy=(pt.y-p.y)/dt;
   p.x=pt.x;p.z=pt.z;p.y=pt.y;p.a=pt.a;g.face(p.a);
   p.burst=b.burst;p.shot=0;p.speed=min(82,hypot(p.vx,p.vz));p.hooked=b.hooked;p.sweet=b.sweet;
   p.air=b.phase!=='hold';p.gliding=b.phase==='home';p.handTarget=b.cable;p.bank=b.lateral;
   if(p.air)p.airTime+=dt;
   if(b.spin){
      if(!p.trick)p.trick={axis:abs(pad)>.28?1:0,dir:pad<0?-1:1,t:0,duration:.631};
      p.trick.t=.631-b.spin
   }else p.trick=null;
   if(b.phase==='reel')inputs.launch(boat);
   inputs.show(dt);
   step.index=b.knot;step.score=b.score;step.hit=b.missed;step.centers=b.perfect
}
export function bellView(g,b,cam,dt){
   let p=g.p,o=g.rose.boat;
   const soft=g.book.save.settings.soften;
   const ease=(a,d,n)=>mix(a,d,1-exp(-dt*n));
   if(b.hold<=0){
      b.pan=ease(b.pan,0,4.311);b.up=ease(b.up,0,4.311)
   }else b.hold-=dt;
   const side=b.view===2,pov=b.view===1;
   let a=p.a;
   if(b.phase==='reel'){
      a=atan2(o.x-p.x,p.z-o.z);
      a+=delta(a,o.a)*cap(1-hypot(o.x-p.x,o.z-p.z)/45)
   }
   let yaw=a+b.pan+(side?1.223:0);
   const roll=soft?0:.034*sin(b.time*2.237)-.118*p.bank;
   let aim=b.phase==='reel'?0:cap(-(p.vy||0)*.00294,-.121,.124);
   if(b.aimA==null||dt>1){b.aimA=yaw;b.tilt=aim;b.yHeld=p.y}
   b.aimA+=delta(b.aimA,yaw)*(1-exp(-dt*9.883));
   b.tilt=ease(b.tilt,aim,4.217);
   b.yHeld=cap(ease(b.yHeld,p.y,9.81),p.y-1.628,p.y+1.628);
   let portrait=cam.aspect<.91;
   const staging=!side&&!pov&&b.phase==='hold';
   if(b.launching==null||dt>1)b.launching=+staging;
   b.launching=ease(b.launching,+staging,staging?6.21:3.46);
   let debut=b.launching;
   const range=(side?12.77:pov?4.35:8.975+debut*1.08)*(portrait?1.294:1);
   let pitch=b.tilt+.187+b.up-debut*.215;
   const r=range*cos(pitch),ox=debut*(portrait?2.46:4.22);
   const u=sin(b.aimA),v=cos(b.aimA);
   cam.position.set(p.x-r*u+ox*v,b.yHeld+1.721+range*sin(pitch),p.z+r*v+ox*u);
   const freeSpace=portrait&&g.book.save.settings.touch?cap((.823-cam.aspect)*1.47,.217,.873)*((pov?.81:1)+.378*debut):0;
   cam.lookAt(p.x+u*3.572,p.y+(side?2.132:pov?1.827:2.091)+1.301*debut-1.824*freeSpace,p.z-v*3.572);
   cam.rotateZ(roll);
   let zoom=side?57.69:pov?69.1:63.62;
   cam.fov=ease(cam.fov,zoom+(portrait?8.54:0)+(soft?0:b.burst*13.07),5.68);
   cam.updateProjectionMatrix()
}

