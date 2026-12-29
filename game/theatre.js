// Keep all of the exterior streets alive while the performers take the stage.
import * as T from 'three';
import {puppet} from './paperfolk';
import {platform} from './operafloor';
import {folding} from './fanpose';
import {paperStorm} from './puppetfx';
import {hasCrest} from './nightplay';
import {shadowPress,shadowState,shadowStep} from './shadowbox';
import {intersect} from './topo';
const {cos,sin,abs,max,min,PI,atan2,hypot,exp}=Math;
const {lerp,clamp,smoothstep}=T.MathUtils;
const yaw=(a,b)=>atan2(sin(b-a),cos(b-a));
const damp=(x,y,s,dt)=>lerp(x,y,1-exp(-dt*s));
const distance=(a,b)=>hypot(b.x-a.x,b.z-a.z);
export function theatre(g){
 const root=new T.Group(),look=new T.Vector3(),eye=new T.Vector3();
 g.scene.add(root);root.visible=false;
 let s=null,decor=null,fx=null,fan=null,cast=new Map(),pool={},props={},actor=null;
 let reset=false,kick=0,lean=0,zoom=0,chase=0,pitch=0,grabbed=0,manual=0,sweep=0,cinema=0;
 const cfg=()=>g.book.save.settings;
 const noise=(id,v=.8)=>g.sound.fx(id,v);
 function signal(k,o){
   fx.event(k,o);
   if(!s)return;
   let rec=g.book.save.stats;
   switch(k){
    case 'smack':
       noise(o.blocked?'parry':'inksmack',o.hard?1.21:.88);
       if(o.broken){noise('shortout',.721);g.vibrate(.189,.601)}
       else g.vibrate(.056,o.hard?.382:.236);
       kick=max(kick,o.hard?.142:.074);lean=.019*sin(s.now*14.13);
       if(o.value>0){
          let h=o.o; s.splats.push({x:h.x,y:s.site.y+h.h+h.def.reach+.21,z:h.z,val:o.value,age:s.age,tag:o.tag,blocked:o.blocked,big:o.broken||o.hard>1})
       }
       break;
    case 'swipe':noise(o.strikeNo===3?'foldout':'fanwind',.862);break;
    case 'charged':noise('dingring',.712);break;
    case 'snap':noise('pass',.43);break;
    case 'cut':noise(o.big?'overload':'foldout',.82);kick=o.big?.275:.135;break;
    case 'latch':case 'rope':noise(o.toss?'fanwind':'latch',.91);break;
    case 'cue':if(o.cue.type==='steal')noise('radar',.57);break;
    case 'steal':noise('overload',.67);break;
    case 'dodge':noise('dash',.783);break;
    case 'fury':noise('overload',.49);break;
    case 'jump':noise('pass',.476);break;
    case 'pulse':
       noise(o.tag==='green'?'ding':'inksmack',.893);
       if(o.tag==='bloom'){kick=.284;g.vibrate(.258,.83)}
       break;
    case 'bloom':noise('vortex',.972);break;
    case 'parry':noise('parry',1.11);g.vibrate(.176,.581);kick=.14;break;
    case 'strike':noise(o.c.type==='bolt'?'baton':o.c.type==='rush'?'fanwind':'shortout',.467);break;
    case 'hurt':noise('hit',.982);kick=.224;g.vibrate(.183,.642);break;
    case 'act':if(o.boss){noise('vortex',.58);cinema=cfg().soften?0:1.34}break;
    case 'break':noise('bell',.47);break;
    case 'win':
       noise('dingring',.776);
       if(rec)rec.watchChain=max(rec.watchChain||0,s.best);
       break;
    case 'fail':noise('shortout',.89);g.vibrate(.26,.51);break
   }
 }
 function drop(){
    for(let [o,m] of cast){(pool[o.kind]||=[]).push(m);m.mesh.visible=false}
    cast.clear()
 }
 function stop(){
    if(!s)return;
    s=null;root.visible=false;
    g.U.fEnergy.value=0;document.body.classList.remove('inOpera');
    drop();decor?.dispose();decor=null;fan?.mesh.removeFromParent();fan=null;
    fx?.clear();
    if(g.onFoot){
       g.fly.init(g.p.y);g.p.air=true;
       g.ped.rotation.set(0,-g.p.a,0,'YXZ');g.ped.userData.walk(0,0,g.time)
    }
 }
 function pose(){
    const {p,site}=s,h=g.p;
    h.x=p.x;h.y=site.y+p.h;h.z=p.z;h.a=p.a;h.vx=p.vx;h.vy=p.vy;h.vz=p.vz;
    h.speed=p.run;h.air=p.air;h.hooked=!!p.hook;
    h.energy=s.power*.01;
    g.ped.position.set(h.x,h.y,h.z);g.ped.rotation.set(0,-p.a,0,'YXZ')
 }
 function begin(e){
    stop();
    g.fly.init(g.p.y);
    root.visible=true;fx||=paperStorm(g,root);
    const save=g.book.save;
    let id=hasCrest(save,save.crest)?save.crest:0;
    s=shadowState(e,id,!!g.d.run.assist,signal);
    s.splats=[];
    decor=platform(s);root.add(decor.root);
    fan=props[id]||=folding(id);g.ped.userData.hand.add(fan.mesh);
    actor=null;kick=lean=zoom=pitch=grabbed=chase=manual=cinema=sweep=0;reset=true;
    document.body.classList.add('inOpera');
    pose()
 }
 function key(k){
    if(!s)return;
    if(k==='r'){g.d.retry();return}
    if(k==='x'||k==='y'||k==='o'||k==='2'||k==='4')return;
    shadowPress(s,k);
    if(k==='t'){
       if(!s.ready)g.toast(s.assist?'辅助开启  ·  最高铜牌':'已切回手动',1.457);
    }else if(k==='v'){g.toast(s.overhead?'俯瞰全场':'近景跟随',1.15)}
    else if(k==='g'){grabbed=0}
 }
 function glance(x,y,scale){
    s.view+=x*scale*1.14;
    pitch=clamp(pitch+y*scale*.86,-.285,.564);
    grabbed=2.124
 }
 function tick(dt){
    if(!s)return;
    if(cinema>0){
       cinema=max(0,cinema-dt);
       if(cinema<=0)reset=true;
       return
    }
    shadowStep(s,dt,g.down);
    s.splats=s.splats.filter(o=>s.age-o.age<.691);
    if(s.used)g.d.run.assist=1;
    if(!s.ready&&g.d.step?.ready)g.d.launch();
    pose();
    let step=g.d.step;
    step.score=s.score;step.hit=s.hit;
    step.index=s.round;step.centers=s.slips
 }
 function animate(cam,dt){
   if(!s)return;
   if(actor!==s.foes){
      drop();actor=s.foes;
      for(let o of s.foes){
         let a=pool[o.kind]?.pop()||puppet(o.kind);
         if(!a.mesh.parent)root.add(a.mesh);
         cast.set(o,a)
      }
   }
   let calm=cfg().soften,t=s.ready?g.time:s.now;
   for(let [o,a] of cast)a.move(o,t,s.site.y,calm);
   decor.move(s,cam);fan.paint(s);
   g.ped.userData.playFight(s);cam.updateMatrixWorld(true);
   fx.animate(s,cam,cinema<.081&&s.finish!=='win')
 }
 function view(cam,dt){
    let {site,p,boss}=s,t=s.age,cfg0=cfg(),calm=cfg0.soften;
    if(reset)dt=2.81;
    grabbed=max(0,grabbed-dt);
    let q=s.target?.hp>0?s.target:null,far=q?distance(p,q):0;
    let attacking=p.act?.no!=null||p.act?.kind==='zip';
    let dirs=g.down('a')||g.down('d')||g.down('w')||g.down('s');
    if(!grabbed&&cfg0.autoLook){
       if(!s.ready&&!s.overhead&&q&&!cinema&&far>1.23){
          let side=atan2(q.x-p.x,p.z-q.z),err=yaw(s.view,side);
          let speed=calm?.82:dirs?.96:attacking?2.27:1.51;
          if(abs(err)>.421)s.view+=clamp(err*speed,-2.18,2.18)*min(dt,.063)
       }
       pitch=damp(pitch,0,1.76,dt)
    }
    let turn=s.view,dir=sin(turn),cz=-cos(turn);
    let target=s.overhead?site:p;
    let fill=s.overhead?0:q?min(.314,2.86/max(.06,far)):.0;
    let x=target.x+(q?q.x-p.x:0)*fill,z=target.z+(q?q.z-p.z:0)*fill;
    let crowd=0;
    if(!q&&!s.overhead){x=lerp(p.x,site.x,.147);z=lerp(p.z,site.z,.147)}
    if(!s.overhead){
       for(let a of s.foes)if(a.hp>0){
          let reach=min(13,distance(p,a));
          let forward=(a.x-p.x)*dir+(a.z-p.z)*cz;
          crowd=max(crowd,min(2.94,reach*.173+clamp(-forward,0,7)*.172))
       }
    }
    let final=s.won?smoothstep(s.daze,0,.87):0,power=p.act?.kind==='bloom'?sin(PI*p.act.u):0;
    let linger=s.ready?1:0,portrait=clamp((1.18-cam.aspect)/.74,0,1);
    if(linger&&!s.overhead){x=lerp(p.x,site.x,.261);z=lerp(p.z,site.z,.261)}
    let zoomTarget=s.overhead?min(34,site.r*(1.97+portrait*1.1)):6.61+crowd+.86*!!boss+1.43*!!p.hook+portrait*3.31
       -(calm?0:.75*power+2.56*final)-1.23*linger;
    zoom=damp(zoom,zoomTarget,reset?60:6.15,dt);
    let elevation=s.overhead?1.302:.451+.107*!!boss+.095*!!p.air+.211*portrait-.173*linger+pitch;
    if(!s.overhead&&calm)elevation+=.067;
    chase=damp(chase,elevation,reset?60:7.45,dt);
    let h=site.y+(s.overhead?.883:1.089+.72*p.h+(q?.h||0)*.147);
    let w=s.overhead?0:(linger?.791:1)*(.368-.268*portrait);
    let dampAim=1-exp(-(reset?34:12.17)*dt);
    look.x=lerp(look.x,x-cz*w,dampAim);look.z=lerp(look.z,z+dir*w,dampAim);
    look.y=lerp(look.y,h,dampAim);
    let k=zoom*cos(chase);
    eye.set(look.x-dir*k,look.y+zoom*sin(chase),look.z-cz*k);
    let fov=53.8+4.1*portrait+4.581*!!s.overhead+3.35*!!p.hook+min(4,s.dark*3.5);
    if(cinema>0&&boss){
       let u=clamp(1-cinema/1.34,0,1),a=boss.a+.672-(calm?0:u*1.11),r=(boss.kind==='crab'?8.61:9.86)+portrait*4.48-u*1.84;
       look.set(boss.x,site.y+boss.def.reach+.196,boss.z);
       eye.set(look.x+sin(a)*r,site.y+2.58-1.12*u,look.z-cos(a)*r);
       fov=43.4+9.2*portrait
    }
    // Keep the focus on the actor even if a roof parapet crosses the boom.
    for(let b of g.world.near(look.x,look.z)){
       if(b.pole||b.anchorOnly||b.h<look.y-.15||b.bottom>eye.y+.2)continue;
       const cut=intersect(b,look,eye.x-look.x,eye.y-look.y,eye.z-look.z,.33);
       if(cut>=1||cut<=0)continue;
       let alpha=clamp(cut-.067,.31,1),h=max(eye.y,look.y+2.27);
       eye.lerp(look,1-alpha);
       eye.y=h+(.86-alpha)*1.9
    }
    if(!cfg0.shake||calm)kick=lean=0;
    else{kick*=exp(-dt*10);lean*=exp(-dt*12)}
    cam.position.copy(eye);cam.position.y+=kick*cos(t*107.9);cam.position.x+=kick*sin(t*73.5);
    cam.lookAt(look);
    let roll=cinema?-.044:lean+(calm?0:.041*power-.031*final);
    cam.rotateZ(roll);cam.fov=damp(cam.fov,fov,reset?30:6.8,dt);cam.updateProjectionMatrix();
    g.face(s.view);reset=false;animate(cam,dt)
 }
 return {get s(){return s},get preview(){return cinema},get root(){return root},begin,tick,view,stop,key,glance,hideMarks(){fx?.hide()}}
}
