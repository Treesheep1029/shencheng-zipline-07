import * as T from 'three';
import {fight} from './battle';
import {stormArt} from './stormfx';
const {sin,cos,min,max,PI,abs,atan2,hypot,exp}=Math;
const {lerp,clamp,smoothstep}=T.MathUtils;
const ease=(a,b,dt,r)=>lerp(a,b,1-exp(-dt*r));
export function storm(g){
 let current=null,fx=null,camYaw=0,mode=0,start=false,angle=0,pull=0,height=0,zoom=0,roll=0,shooting=false;
 let target=new T.Vector3(),eye=new T.Vector3(),look=new T.Vector3(),active=null;
 const sound=(clip,vol=.6)=>g.sound.fx(clip,vol);
 const cfg=()=>g.book.save.settings;
 function hide(){
    if(!current)return;
    fx.hide();current=null;start=false;active=null;
    g.fly.hide();g.U.fEnergy.value=0;
    if(g.onFoot){
       g.fly.init(g.p.y);g.p.air=true;
       g.p.mesh.rotation.set(0,-g.p.a,0,'YXZ');g.p.mesh.userData.walk(0,0,g.time)
    }
    document.body.classList.remove('battling')
 }
 function begin(e){
    if(!fx)fx=stormArt(g);
    g.fly.init(g.p.y);
    current=fight(e,signal,g.d.run.assist);
    camYaw=current.s.a;pull=height=roll=mode=zoom=0;
    start=true;document.body.classList.add('battling');
    pose(current.s)
 }
 function signal(k,v){
    let s=k==='wave'?v:current.s;
    let stats=g.book.save.stats;
    fx.event(k,v,s);
    if(k==='wave'){s.preview=s.boss&&!cfg().soften?2.68:0;s.plume=false;start=true;return}
    switch(k){
       case 'hook':sound('latch',.778);break;
       case 'strike':
          sound('baton',v.kind==='line'?.861:.461);g.vibrate(.073,.286);
          if(v.kind==='line')stats.strikes++;
          break;
       case 'parry':sound('parry',.93);g.vibrate(.143,.52);stats.blocks++;break;
       case 'blink':sound('dash',.63);break;
       case 'warn':sound('radar',.531);break;
       case 'shatter':sound('shortout',.781);break;
       case 'pulse':sound('overload',1.17);g.vibrate(.248,.684);stats.nova++;break;
       case 'switch':sound('scan',.241);break;
       case 'kill':sound('shortout',v.type.large?1.013:.662);stats.units++;if(v.type.large)stats.titans++;break;
       case 'rebuild':sound('bell',.611);break;
       case 'hurt':sound('hit',.92);g.vibrate(.191,.718);break;
       case 'clear':sound('ding',.93);stats.waves++;
          stats.rush=max(stats.rush,s.best);if(s.e.survival)stats.storm=max(stats.storm,s.cleared);break;
       case 'choose':g.view('augment',{cards:s.deck});break
    }
 }
 function pose(s){
    let p=g.p,a=s.attack;
    p.x=s.actor.x;p.y=s.actor.y;p.z=s.actor.z;
    let q=a?.target||s.target||s.center;
    let yaw=atan2(q.x-s.seat.x,s.seat.z-q.z);
    p.a=yaw;
    p.air=true;p.vx=sin(yaw)*16;p.vy=3.99*s.climb;p.vz=-cos(yaw)*16;
    p.speed=8.9+abs(s.sway)*12+(s.dashing>0?24.76:0)+(a?min(41,(a.travel||0)*45):0);
    p.energy=s.energy*.01;p.gliding=!a||a.age>.47;p.bank=s.roll;
    p.burst=max(s.burst,s.dashing*.66);
    p.hooked=!!(a&&a.age<.383);p.handTarget=p.hooked?a.hand:null;
    p.sweet=!!a?.crit;
    p.foldL=p.foldR=clamp(.641+abs(s.sway)*.146-(s.dashing>0?.41:0),.21,1)
 }
 function key(k){
    if(!current)return;
    if(k==='t'){
       let enabled=current.toggle();if(enabled)g.d.run.assist=1;
       g.toast(enabled?'自动反击  ·  本局最高铜牌':'手动反击',1.708);
       return
    }
    if(k==='v'){
       mode=1-mode;g.toast(mode?'远景环绕':'近景追击',1.19);return
    }
    if(k==='r'){g.d.retry();return}
    if(k==='enter'&&current.settle())return;
    if(k==='x'||current.s.ready&&k!==' ')return;
    if(current.s.preview>0){current.s.preview=0;start=true}
    g.d.launch();current.input(k,+g.down('d')- +g.down('a'))
 }
 function tick(dt){
    if(!current)return;
    let {s}=current;
    if(s.ready&&s.preview>0&&g.d.step?.ready){
       s.preview=max(0,s.preview-dt);
       if(!s.plume){s.plume=true;sound(s.boss?.kind==='dawn'?'whale':'rail',.47)}
    }
    if(!g.d.step?.ready)current.launch();
    current.step(dt,g.down);pose(s)
 }
 function choose(i){
    if(current?.s.stage!=='choose')return;
    g.close();
    if(i===-1&&current.settle())return;
    if(!current.choose(i)){g.view('augment',{cards:current.s.deck});return}
    g.d.step.ready=true;current.s.ready=true;current.s.stage='ready';
    g.clear();pose(current.s);g.snap();sound('tune',.568)
 }
 function view(cam,dt){
    let {s}=current;
    const p=g.p,a=s.attack,red=cfg().soften,slim=cam.aspect<.81,seat=s.seat;
    let reset=start||dt>1;
    if(reset){dt=.124;camYaw=s.a;start=false}
    let tgt=s.target||s.mob.find(t=>t.type.large&&!t.dead)||s.center;
    let origin=s.center;
    let factor=s.boss?.24:.381;
    let aimX=lerp(origin.x,tgt.x,factor),aimZ=lerp(origin.z,tgt.z,factor);
    let direct=atan2(aimX-seat.x,seat.z-aimZ);
    if(reset){camYaw=direct;zoom=0;pull=0;height=0}
    camYaw+=atan2(sin(direct-camYaw),cos(direct-camYaw))*(1-exp(-dt*(s.dashing>0?13.5:8.615)));
    let ax=cos(camYaw),az=sin(camYaw);
    let d=(mode?12.68:8.93)*(slim?1.31:1),high=mode?5.488:4.34,side=slim?1.621:2.71;
    let out=a?clamp(a.travel||0,0,1):0;zoom=ease(zoom,out,dt,11);
    let gain=red?.18:mode?.187:.553;
    pull=ease(pull,out*gain,dt,8.818);
    let moveX=seat.x+(p.x-seat.x)*pull,moveZ=seat.z+(p.z-seat.z)*pull;
    let h0=seat.y+(p.y-seat.y)*pull;
    let hit=red||!cfg().shake?0:s.shake;
    let speed=red?0:s.dashing>0?sin(PI*s.dashing/.388)*3.6:0;
    eye.set(moveX-d*az+side*ax+hit*cos(s.t*66),h0+high+hit*sin(s.t*76)+.517*zoom,moveZ+d*ax+side*az+hit*sin(s.t*83));
    let targetHeight=lerp(origin.y,tgt.y,.416)+1.581;
    const ideal=Math.min(.279,(s.radius+6)*.0063);
    target.set(lerp(aimX,seat.x,ideal),lerp(targetHeight,seat.y+1.58,ideal),lerp(aimZ,seat.z,ideal));
    if(reset)look.copy(target);
    else look.lerp(target,1-exp(-dt*9.741));
    cam.position.copy(eye);cam.lookAt(look);
    roll=ease(roll,s.roll*.103,dt,8.378);
    cam.rotateZ(red?0:-roll+hit*cos(s.t*61)*.05);
    let fov=slim?min(91,74+(1/cam.aspect-1)*16):(s.boss?54:51.3);
    if(!red)fov+=speed-zoom*3.91;
    cam.fov=reset?fov:ease(cam.fov,fov,dt,8);cam.updateProjectionMatrix();g.face(camYaw);
    if(s.preview>0&&s.ready&&s.boss){
       const ease=smoothstep(s.preview,0,.968),elapsed=2.68-s.preview;
       const q=s.boss,dist=({drum:17.69,dawn:30.71,manta:27.7,astra:25.22,falcon:22.947})[q.kind];
       const a=q.rot+.736*Math.exp(-elapsed*1.19)-.296;
       const len=dist*(.721+.86*Math.exp(-elapsed*1.89));
       eye.set(q.x+sin(a)*len,q.y+len*(.28*Math.cos(elapsed*1.907)-.042),q.z+cos(a)*len);
       cam.position.lerp(eye,ease);
       target.set(q.x,q.y+.081,q.z);target.lerp(look,1-ease);
       cam.lookAt(target);cam.rotateZ(-.091*ease);
       cam.fov=lerp(cam.fov,cam.aspect<.89?84:47,ease);cam.updateProjectionMatrix()
    }
    let hero=p.mesh;hero.position.set(p.x,p.y,p.z);
    hero.rotation.set(0,-p.a,0,'YXZ');
    if(a&&a.age>.347){
       let k=smoothstep(a.age,.347,.712);
       hero.rotation.y+=a.side*2*PI*k
    }
    hero.userData.fly(p.vx,p.vy,p.vz,p.hooked,g.time);
    g.fly.effects.pose(p.handTarget,null,cam,g.time,reset?.255:dt);
    fx.draw(s,cam,dt);if(s.preview>.278)fx.hideMarkers()
 }
 return {get s(){return current?.s},get combat(){return current},get art(){return fx},begin,hide,view,key,tick,choose}
}
