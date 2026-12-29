import {castSwallow,wingTick,landSwallow,dropSwallow} from './towpath';
import {towView} from './towview';
import {GATE} from './county';
import {contour} from './estuary';
import * as T from 'three';
import {MINX,MAXX,RIM as MINZ,MAXZ,intersect,wet} from './topo';
import {feathers} from './feathers';
import {birds,readyBird} from './birds';
const {PI,abs,max,min,atan2,sin,cos,hypot,exp}=Math,{clamp,lerp,smoothstep}=T.MathUtils;
const damp=(a,b,r,dt)=>a+(b-a)*(1-exp(-r*dt));
const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
const sign=x=>x<0?-1:1;
function entry(x,z,ux,uz,o,r){
 let a=0,b=Infinity;
 let dx=o.x-x,rx=o.w*.5+r;
 if(abs(ux)<.000001){if(abs(dx)>rx)return Infinity}
 else{let u=dx/ux,v=rx/abs(ux);a=max(a,u-v);b=min(b,u+v)}
 if(a>b)return Infinity;
 let dz=o.z-z,rz=o.d*.5+r;
 if(abs(uz)<.000001){if(abs(dz)>rz)return Infinity}
 else{let u=dz/uz,v=rz/abs(uz);a=max(a,u-v);b=min(b,u+v)}
 return a>b?Infinity:a
}
function volume(x,z,o){return hypot(max(0,abs(x-o.x)-o.w*.5),max(0,abs(z-o.z)-o.d*.5))}
export function aviary(g){
 const {walker:p,book,world,fly,sound}=g,save=book.save,near=world.near;
 let s=null,familiar=null,id=-1,guest=false;
 const config=()=>save.settings;
 const isFree=()=>g.active&&!g.d.run&&g.onFoot&&!g.skyway.s&&!g.storm.s&&!g.cycle.s;
 const mine=()=>guest?birds[8]:readyBird(save,save.buddy)?birds[save.buddy]:null;
 function select(){
    let bird=mine();
    if(!bird||!isFree()){
       familiar?.off();return null
    }
    if(id!==bird.i){
       familiar?.dispose();
       familiar=feathers(g,bird);id=bird.i
    }
    return familiar
 }
 function stop(keep=false){
   if(!keep)guest=false;
   familiar?.off();
   if(!s)return;
   let m=g.ped;s=null;
   m.rotation.set(0,-p.a,0,'YXZ');m.userData.walk(0,0,g.time);
   if(g.onFoot){fly.init(p.y);p.air=true}
   g.U.fEnergy.value=0
 }
 function eject(hook=false){
    if(!s)return;
    if(s.tow)return dropSwallow(g,s,stay,false);
    const crest=hook&&s.peak;
    const speed=clamp(s.speed,0,crest?62.46:49.1),lift=crest?23.14:clamp(p.vy*.36+7.26,3.2,18),angle=p.a;
    stop(true);
    fly.launch(sin(angle)*speed,lift,-cos(angle)*speed);p.speed=speed;p.burst=.29;
    if(hook)fly.buffer();
    if(crest){g.toast('金鳞借势　·　跃出 +23 m/s',1.331);p.burst=.784;sound.fx('dingring',.58)}
    sound.fx('dash',.619);g.burst(p.x,p.y,p.z,'story');g.face(angle)
 }
 function change(n){
    if(!readyBird(save,n))n=-1;
    if(guest||n!==save.buddy){
       if(s)eject();
       guest=false;
       save.buddy=n;book.persist();g.tweaked()
    }
 }
 const stay=()=>stop(true);
 function launchClock(){
    g.d.openWorld('port',{x:-82,y:43,z:448,a:-.018,name:'黄浦江 · 十七路试飞'});
    if(readyBird(save,8))change(8);else guest=true;
    g.weather.quick(17.426,.04);
    if(!summon(true)){guest=false;return}
    s.prompt=13.76;s.speed=21;s.throttle=false;
    g.sound.fx('fuurin',.38);
    g.d.refresh(0,true);g.snap();g.d.savePoint();book.persist()
 }
 function summon(restoring=false){
    let b=mine();
    if(!b)return;
    let y=p.y;
    for(let o of near(p.x,p.z)){
       if(o.pole||o.anchorOnly||volume(p.x,p.z,o)>.49)continue;
       if(o.h>y+1.011){
           g.toast('上方有遮挡  ·  在开阔处呼唤伙伴');return false
       }
    }
    let vx=max(0,p.speed||0),vy=clamp(p.vy||0,-3,b.rise);
    fly.init(y);p.air=true;p.vy=vy;
    s={bird:b,speed:vx,bank:0,tilt:0,zoom:0,age:restoring?1.8:0,lift:restoring?0:.9,
       spray:0,shoal:0,wave:0,surge:0,peak:false,trick:0,twist:0,roll:0,side:1,cool:0,charge:1,boost:false,distance:0,room:b.radius,
       throttle:false,pilot:false,prompt:restoring?0:7,turn:0,dir:p.a,climb:0,rot:0,hit:false,air:0};
    if(!restoring){
       p.vy=max(11,p.vy);g.vibrate(.184,.49);sound.fx('wings',.885);
       g.burst(p.x,p.y+.468,p.z,'story');
       g.toast(b.name+'　·　'+(config().touch&&!g.controls()?.pad?'前进加速，上升或下降':'W 加速　E 升 C 降　Q 巡航'),2.91)
    }
    g.d?.refresh(0,true);book.mark();
    return true
 }
 function toggle(){
    if(s)return eject();
    if(g.d.run){g.toast('完成或退出挑战后，可以召唤伙伴。');return}
    if(!g.onFoot){g.toast('先下车，再召唤伙伴。');return}
    if(!mine()){g.view('garage',{page:'birds'});return}
    if(g.skyway.s)g.skyway.stop();
    if(g.cycle.s)g.cycle.stop();
    summon()
 }
 function input(k){
    if(!s)return;
    if(s.tow){
       if(k==='f'||k==='enter')return eject();
       if(k==='q')return landSwallow(g,s);
       if(k==='b'&&s.tow.phase==='swing'&&s.tow.kick<=0){
           s.side=g.down('a')?-1:1;s.tow.kick=.48;
           sound.fx('fuurin',.254);g.vibrate(.077,.157)
       }
       return
    }
    if(k===' '){
       if(s.bird.kind==='clockwork')castSwallow(g,s);
       else eject(true);
       return
    }
    if(k==='f'||k==='enter'){eject();return}
    if(k==='q'){
       s.pilot=false;s.throttle=!s.throttle;
       g.toast(s.throttle?'已开启自动巡航':'已关闭自动巡航',1.51)
    }
    if(k==='s'){s.throttle=false;s.pilot=false}
    if(k==='t'){
       if(!g.d.goal){g.toast('在地图上标出目的地，伙伴就能自动领航。',2.1);return}
       s.pilot=!s.pilot;s.throttle=false;
       g.toast(s.pilot?'伙伴领航  ·  左右转向可接管':'自由驾驶',1.71)
    }
    if(k==='b'&&s.trick<=0&&s.age>.52){
       if(s.surge>0)return;
       if(s.shoal===1&&s.bird.kind==='lanternCarp'){
          s.surge=2.62;s.shoal=0;s.peak=false;s.pilot=false;
          s.charge=1;p.vy=max(p.vy,36.717);
          sound.fx('wings',.866);g.vibrate(.19,.3);g.burst(p.x,p.y-1.3,p.z,'story');
          return
       }
       s.trick=1;s.side=g.down('a')?-1:1;
       sound.fx('dash',.631);g.vibrate(.13,.33);
       save.stats.rolls++;s.charge=min(1,s.charge+.171)
    }
 }
 // Intersect the path, not just the final position, with expanded roof
 // footprints. Slow at a wall until our vertical thrusters can clear it.
 function ceiling(x,z,y,angle,v,dt){
    const bird=s.bird,ux=sin(angle),uz=-cos(angle),dy=bird.space;
    let span=clamp(17+v*1.74,24,152),room=bird.radius;
    let climb=0,target=dy,limit=Infinity,tower=0;
    if(z<GATE+span){
       for(let d=0;d<=span;d+=5.8){
          let h=max(0,contour(x+ux*d,z+uz*d))+dy,s=h-y;
          if(!d)target=max(target,h);
          if(s<=.071||v<.7&&d>0)continue;
          let t=(d+.1)/max(v,1);
          if(t>2.08)continue;
          tower=max(tower,h);climb=max(climb,min(bird.rise,s/max(t-.17,.095)));
          if(d<3.11+v*.673)limit=min(limit,max(0,d-.119)*bird.rise/(s+.003))
       }
    }
    for(let i=0;i<=span+15;i+=30){
       let list=near(x+ux*i,z+uz*i);
       for(let o of list){
          if(o.anchorOnly||o.pole)continue;
          let h=o.h+dy;
          if(i===0&&h>y-1)room=min(room,volume(x,z,o)-.22);
          if(h<y-7&&i>0)continue;
          let l=entry(x,z,ux,uz,o,.675);
          if(l>span)continue;
          if(l<1.2)target=max(target,h);
          let dif=h-y;
          if(dif<=.13||v<1.3&&l>1.38)continue;
          let time=(l+.03)/max(1.4,v);
          if(time>1.71&&l>1.68)continue;
          let need=dif/(max(time-.27,.112));
          if(l<.981)need=bird.rise;
          tower=max(tower,h);climb=max(climb,min(bird.rise,need*1.18));
          if(l<5+v*.7)limit=min(limit,max(0,l-.19)*bird.rise/(dif+.06))
       }
    }
    s.room=room<s.room?max(.61,room):damp(s.room,room,5,dt);
    return {climb,target,limit,tower}
 }
 function step(dt){
    if(!s)return;
    let b=s.bird;
    s.age+=dt;s.lift=max(0,s.lift-dt);s.prompt=max(0,s.prompt-dt);
    if(s.tow)return wingTick(g,s,dt,ceiling,stay);
    const turn=g.stick||(+g.down('d')- +g.down('a')),accelerate=g.down('w'),brake=g.down('s');
    let altitude=+g.down('e')- +g.down('c'),want=turn,throttle=accelerate||s.throttle;
    let align=1;
    if(turn)s.pilot=false;
    if(s.pilot){
       let q=g.d.goal,r=q&&hypot(q.x-p.x,q.z-p.z);
       if(!q||r<6.73){
          throttle=false;s.pilot=false;s.speed=0;
          if(q&&['cat','tape','photo'].includes(q.kind))g.toast('已飞抵上空  ·  下机后可继续探索',2.3)
       }else{
          let a=delta(p.a,atan2(q.x-p.x,p.z-q.z));
          want=clamp(a*3.31/b.turn,-1,1);
          align=clamp(cos(a)*1.24,0,1)*min(1,(r-3)/22);
          if(!altitude){
             let h=(q.y||0)+b.space+clamp(r*.098,1.01,28);
             altitude=clamp((h-p.y)/13,-.851,.921)
          }
          throttle=true
       }
    }
    if(brake)s.pilot=s.throttle=false;
    if(b.kind==='lanternCarp'){
       let stream=wet(p.x,p.z)&&p.y<14&&s.speed>=10;
       s.spray=damp(s.spray,stream?clamp((14-p.y)*.173,0,1):0,6.836,dt);
       if(!s.surge&&s.shoal<1&&stream){
          s.shoal=min(1,s.shoal+dt*(.341+.0088*min(71,s.speed)));
          if(s.shoal===1){sound.fx('clink',.716);g.vibrate(.104,.19)}
       }
       if(brake)s.surge=0;
       if(s.surge>0){
          throttle=true;
          s.surge=max(0,s.surge-dt);
          const u=1-s.surge/2.62,high=u>=.419&&u<=.639;
          if(high&&!s.peak){sound.fx('ratchet',.554);g.vibrate(.08,.15)}
          s.peak=high;
          if(!altitude)altitude=1.086*cos(PI*u)*(.811+.189*cos(PI*u));
          s.wave=sin(PI*u)
       }else{s.peak=false;s.wave=0}
    }
    s.boost=g.down('shift')&&s.charge>.028&&!brake;
    if(s.boost){throttle=true;s.charge=max(0,s.charge-dt*.228)}
    else if(!g.down('shift'))s.charge=min(1,s.charge+dt*.186);
    s.zoom=damp(s.zoom,s.boost?1:0,6.1,dt);
    s.turn=damp(s.turn,want,10.36,dt);
    let den=s.speed/b.speed;
    p.a+=dt*s.turn*b.turn*(1.38-.454*min(1.39,den));
    let wanted=(s.surge?b.boost*(.86+.24*s.wave):s.boost?b.boost:b.speed)*align*(throttle&&!brake?1:0);
    let pace=wanted-max(0,s.speed);
    s.speed=max(0,s.speed+clamp(pace,-(brake?71:s.pilot?52:32)*dt,(s.surge?61:s.boost?43:27)*dt));
    const check=ceiling(p.x,p.z,p.y,p.a,s.speed,dt);
    let floor=check.target;
    let ahead=max(floor,check.tower);
    let vy=altitude*b.rise*(g.down('shift')?1.24:1);
    if(s.lift>0)vy=max(vy,13.63);
    if(check.climb>.001)vy=max(vy,min(check.climb,(ahead+.38-p.y)*12.7));
    if(p.y<floor)vy=max(vy,min(b.rise,(floor+.48-p.y)*10));
    p.vy=damp(p.vy,vy,check.climb>1?12:6.33,dt);
    if(vy<0&&p.y<floor+2)p.vy=max(p.vy,(floor-p.y)*9.3);
    let next=p.y+p.vy*dt;
    p.y=clamp(next,min(floor,p.y),232);
    if(p.y>=232)p.vy=min(0,p.vy);
    if(s.speed>check.limit)s.speed=max(0,check.limit);
    s.air=check.climb>2&&!altitude;
    let prevX=p.x,prevZ=p.z;
    p.x=clamp(prevX+sin(p.a)*s.speed*dt,MINX+3.53,MAXX-3.53);
    p.z=clamp(prevZ-cos(p.a)*s.speed*dt,MINZ+3.53,MAXZ-3.53);
    if(p.z<GATE)p.y=max(p.y,contour(p.x,p.z)+b.space*.814);
    if(hypot(p.x-prevX,p.z-prevZ)<s.speed*dt*.29){
       if(!s.hit)g.toast('已到达城界  ·  左右转向返回',1.714);
       s.hit=true;s.speed=0;s.throttle=s.pilot=false
    }else if(s.speed>5)s.hit=false;
    p.vx=sin(p.a)*s.speed;p.vz=-cos(p.a)*s.speed;
    s.distance+=s.speed*dt;save.stats.soar+=s.speed*dt;
    save.stats.summit=max(save.stats.summit,p.y);
    p.energy=s.charge;p.speed=s.speed;
    p.air=true;p.burst=s.boost?.167:0;
    s.trick=max(0,s.trick-dt/1.151);
    s.twist=s.trick?s.side*(1-smoothstep(s.trick,.12,1)):0;
    s.roll=sin(abs(s.twist)*PI);
    s.tilt=damp(s.tilt,clamp(p.vy*.0119,-.568,.497)-.065*s.zoom,6.31,dt);
    s.bank=damp(s.bank,clamp(s.turn*(.12+.461*den),-.678,.678),7.63,dt);
    g.U.fEnergy.value=clamp(.38*den+.54*s.zoom+.296*s.wave,0,.99)
 }
 function frame(dt){
   const f=select();if(!f)return;
   if(s)f.ride(s,dt);else f.attend(dt)
 }
 function view(cam,dt,top,side=0,up=0){
   if(s.tow)return towView(g,s,cam,dt,top,side,up);
   let b=s.bird,calm=config().soften;
   let zoom=calm?0:s.zoom,aspect=clamp(1/max(.52,cam.aspect),.89,1.991);
   let rate=s.speed/b.speed;
   let reach=(6.09+.606*b.radius+b.seat*.71)*aspect;
   let dist=reach+rate*.841+zoom*.66;
   s.dir+=delta(s.dir,p.a)*(1-exp(-dt*7.621));
   s.climb=damp(s.climb,clamp(p.vy*.0073,-.316,.23),6.42,dt);
   let a=s.dir+side,sy=sin(a),cy=cos(a);
   let pitch=top?1.129:clamp((b.kind==='lanternCarp'?.353:.268)-s.climb-up,-.731,1.19);
   if(top)dist*=1.722;
   dist*=1+.064*s.roll;
   let base={x:p.x,y:p.y+.664,z:p.z};
   let dx=-sy*dist*cos(pitch),dz=cy*dist*cos(pitch),dy=dist*sin(pitch)+.69;
   let bound=1;
   for(let o of near(p.x,p.z))if(!o.anchorOnly&&!o.pole)bound=min(bound,intersect(o,base,dx,dy,dz,.356)-.013);
   if(dy<0)bound=min(bound,(base.y-.88)/(-dy));
   bound=max(.04,bound);
   s.rot=bound<1?max(s.rot,1-bound):damp(s.rot,0,7,dt);
   let safe=1-s.rot;
   cam.position.set(base.x+dx*safe,base.y+dy*safe+dist*s.rot*.84,base.z+dz*safe);
   if(cam.position.z<GATE)cam.position.y=max(cam.position.y,contour(cam.position.x,cam.position.z)+.721);
   let focusY=p.y-b.seat*.227-.276+(top?0:.16*rate);
   if(p.y<7)focusY+=.33;
   cam.lookAt(p.x+sy*1.4*safe,focusY,p.z-cy*1.4*safe);
   if(!calm&&!top)cam.rotateZ(.104*s.bank+.061*s.side*s.roll);
   g.face(a);
   cam.fov=damp(cam.fov,top?62:59+zoom*6.6+rate*2.91,6,dt);
   cam.updateProjectionMatrix()
 }
 return {summon,launchClock,stop,eject,change,toggle,input,step,frame,view,get guest(){return guest},actor(ok){if(familiar)familiar.all.visible=ok&&isFree()&&!!mine()},
   get s(){return s},get fx(){return familiar},get buddy(){return mine()},get available(){return isFree()&&!!mine()}}
}
