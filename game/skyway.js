import * as T from 'three';
import {boardArt} from './boardart';
import {networkFor,lines,markers,names} from './skylines';
import {intersect} from './topo';
const {clamp,smoothstep,lerp}=T.MathUtils,{PI,sin,cos,hypot,min,max,floor,round,atan2,abs,exp}=Math;
const ang=(a,b)=>atan2(sin(b-a),cos(b-a));
const approach=(x,y,dt,r)=>x+(y-x)*(1-exp(-dt*r));
const jumpTime=1.056;
const stunts=['追月回旋','浪尖侧翻','后空翻'];
const pos=(v)=>({x:v.x,y:v.y,z:v.z,a:v.a});
const tint=v=>'#'+v.toString(16).padStart(6,'0');
export function skyway(g,solids){
 const net=networkFor(solids);
 let s=null,fx,nearby=null,scanAt=-1;
 const tmp={},rear={},front={},aim={},sample={};
 const cfg=()=>g.book.save.settings;
 const hit=(sound,volume=.5)=>g.sound.fx(sound,volume);
 function stop(){
   if(!s)return;
   fx?.hide();s=null;
   let p=g.ped;p.rotation.set(0,-g.p.a,0,'YXZ');
   p.userData.walk(0,0,g.time);
   if(g.onFoot)g.fly.init(g.p.y),g.p.air=true;
   g.U.fEnergy.value=0;scanAt=-1
 }
 function pulse(label,color=0xffd264,seconds=.79){
    s.word=label;s.tint=tint(color);s.time=seconds;s.serial++
 }
 function schedule(line,dist,race){
    let jobs=line.phrases.map(q=>({...q,notes:0}));
    if(!race){
      jobs=jobs.filter(t=>t.s>dist+38);
      for(let q of line.phrases)if(q.s<=dist+38)jobs.push({...q,s:q.s+line.len,notes:0})
    }
    return jobs
 }
 function start(id,race,dist=0,join=null,former=null){
    let p=g.p,line=net.get(id),origin=pos(p);
    if(s)stop();
    if(g.birds.s)g.birds.stop();
    if(g.cycle.s)g.cycle.stop();
    if(!fx)fx=boardArt(g);
    g.fly.init(p.y);
    s={line,race,dist,side:0,lane:0,lean:0,leanRoll:0,switchCD:0,steer:0,charge:former?.charge??1,
       speed:race?0:23,impact:0,pitch:0,bank:0,jump:0,lift:0,land:0,flips:0,trick:false,flip:0,style:0,
       points:former?.points||0,hits:former?.hits||0,streak:former?.streak||0,best:former?.best||0,paid:former?.paid||0,
       done:false,cleared:0,missed:0,progress:0,serial:0,word:'',time:0,duck:0,pulse:0,gate:0,lap:0,ridden:0,transfer:null,
       upcoming:schedule(line,dist,race),assist:race&&!!g.d.run?.assist,auto:false,push:0,wait:0,force:false,
       attach:join,join:join?0:1,from:origin,dir:origin.a,roll:0,camY:0,look:0,timer:0,camTurn:0,
       onset:race,ready:false,zoom:0,boost:false,quick:0,startTrick:false,flipBuffer:0,jumpBuffer:0};
    pose(0);
    if(!race){
       g.sound.latch();g.vibrate(.12,.41);
       g.toast((former?'换乘  ·  ':'虹轨  ·  ')+line.data.name+(cfg().touch?'     点离轨跳出':g.controls().pad?'     Y 跳离':'     X 跳离'),2.06)
    }
    g.tweaked()
 }
 function eject(){
   let p=g.p;
   let a=p.a,v=clamp(s.speed*.93,21,42),vy=clamp(11.5+v*sin(s.pitch),9.68,18.6);
   stop();p.a=a;
   g.fly.launch(sin(a)*v,vy,-cos(a)*v);p.burst=.29;p.speed=v;
   if(g.down(' '))g.fly.buffer();
   g.sound.fx('dash',.75);g.vibrate(.132,.33);
   g.burst(p.x,p.y,p.z,'story');g.face(a);
   g.toast(g.controls().pad?'离轨  ·  按住 A 挂索，Y 展翼':cfg().touch?'离轨  ·  按住飞索摆荡，点展翼滑翔':'离轨  ·  按住左键挂索，E 展翼',1.64)
 }
 function nearbyLine(skip=-1){
    if(skip<0&&nearby&&scanAt>=0&&g.time-scanAt<.19&&g.time>=scanAt&&hypot(g.p.x-nearby.x,g.p.z-nearby.z,g.p.y-nearby.y)<4.9)return nearby;
    let item=net.nearest(g.p,skip);
    if(skip<0){nearby={...item,...pos(g.p)};scanAt=g.time}
    return item
 }
 function routeTo(item){
    let {line,s:dist,d}=item,p=g.p,target=line.at(dist);
    // A vertical winch reaches the highest roof along the crossing before
    // translating, so a pick-up across an alley cannot pass through a tower.
    let apex=max(p.y,target.y)+max(1.61,min(9.8,d*.079));
    let n=Math.ceil(d/.93)+1;
    for(let i=0;i<=n;i++){
       let x=lerp(p.x,target.x,i/n),z=lerp(p.z,target.z,i/n);
       for(let o of g.world.near(x,z)){
          if(o.anchorOnly||o.pole||abs(x-o.x)>.5*o.w+.46||abs(z-o.z)>.5*o.d+.46)continue;
          if(i===0&&o.bottom>p.y+1.41&&o.h>p.y+1.3)return null;
          apex=max(apex,o.h+1.49)
       }
    }
    return {apex,target,age:0,duration:clamp(.57+(d+(apex-p.y)*.42)*.008,.59,2.16)}
 }
 function hook(item,former=null){
    let attach=routeTo(item);
    if(!attach){g.toast('到露天的地方再接入虹轨',1.59);return}
    start(item.line.id,false,item.s,attach,former)
 }
 function toggle(){
    if(s){
       if(s.race){g.toast('挑战中  ·  R 重试，暂停菜单可退出');return}
       eject();return
    }
    if(g.d.run){g.toast('自由探索时，可用 X 挂上虹轨');return}
    if(!g.onFoot){g.toast('按 F 下车后再接入虹轨');return}
    let item=nearbyLine();
    if(item.d>168){
       let t=item.line.at(item.s);
       g.d.way({...t,name:'虹轨 · '+item.line.data.name},false);
       g.toast('距离较远，已标记最近的虹轨。接近到 168 米内按 X。',2.89);
       return
    }
    hook(item)
 }
 function transfer(){
    if(s.race){g.toast('金环换道，红跳紫蹲，橙环翻板',2.22);return}
    if(s.attach)return;
    let target=nearbyLine(s.line.id);
    if(target.d<=54)hook(target,s);else g.toast('等两条虹轨靠近时再按 F 换乘',1.75)
 }
 function guide(){
    if(!s)return;
    s.assist=!s.assist;
    if(s.assist&&g.d.run)g.d.run.assist=1;
    g.toast(!s.assist?'恢复手动换道':'自动换道  ·  跳跃和俯身由你控制'+(s.race?'，本局最高铜牌':''),2.65)
 }
 function shift(side){
    const next=clamp(s.lane+side,-1,1);s.switchCD=.34;
    if(next===s.lane)return;
    s.lane=next;s.wait=.52;
    hit('wings',.14)
 }
 function jump(){
   if(s.jump||s.attach)return;
   s.jump=.0004;s.land=0;s.duck=0;s.jumpBuffer=0;
   hit('wings',.47)
 }
 function flip(){
    if(!s.jump||s.trick||s.jump>.748)return;
    s.trick=true;s.flip=0;s.flipBuffer=0;
    s.style=g.down('s')?2:g.down('a')||g.down('d')?1:s.flips%3;
    s.startTrick=s.jump;
    hit('dash',.366)
 }
 function input(k){
    if(!s)return;
    if(k==='a'||k==='d')shift(k==='a'?-1:1);
    if(k===' '||k==='e'||k==='w'||k==='shift')s.force=true;
    if(s.attach)return;
    if(k===' '||k==='e'){
      if(!s.jump)jump();else s.jumpBuffer=.143
    }
    if(k==='b'){s.flipBuffer=.24;flip()}
 }
 function score(n){s.points+=round(n)}
 function complete(q){
    const lane=abs(s.side-q.lane)<.545;
    const raised=s.lift>=1.019&&!s.attach;
    const low=s.duck>.277&&s.lift<.19;
    const trick=raised&&(s.trick||s.flipBuffer>0);
    let action=q.type===2?raised:q.type===3?low:q.type===6?trick:true;
    let crash=q.type===4?!lane:(q.type===2||q.type===3)&&!action;
    if(crash){
       s.hits++;s.impact=1;s.speed*=.56;s.charge*=.82;s.streak=0;
       g.burst(g.p.x,g.y+.46,g.p.z,'skid');
       g.vibrate(.21,.67);hit('hit',.669);
       pulse('碰撞  ·  '+(q.type===4?'往空道滑':q.type===2?'红栏要跳':'紫门要蹲'),0xff654e,1.06);
       return
    }
    if(!lane||!action){
       s.missed++;s.streak=0;
       if(action&&(q.type===2||q.type===3)){
         score(50);pulse('越过  +50',0xf7f9c9)
       }else pulse(!lane?'错过光环':'跳起后按 B 翻板',0xbde8ff,.93);
       return
    }
    const perfect=abs(s.side-q.lane)<.172&&q.notes===3;
    let value=round((99+Number(perfect)*26+Number(s.boost)*25+(q.type>1?22:0)+Number(trick)*14)*(1+.071*min(s.streak,12)));
    s.streak++;s.cleared++;s.best=max(s.streak,s.best);score(value);
    s.charge=min(1,s.charge+(q.type===5?1:.129));
    s.gate=.332;
    s.push=q.type===5?1.39:.27;
    hit(q.type===5?'dash':'pass',q.type===5?.733:.664);g.vibrate(.075,.21);
    let p=g.p;
    g.burst(p.x,p.y+.88,p.z,'story');
    pulse((perfect?'完美':'命中')+'  +'+value,markers[q.type],.93);
    let stats=g.book.save.stats;
    stats.railChain=max(stats.railChain,s.streak);
    if(!s.race){
       g.book.reward(perfect?11:7,4);s.paid+=perfect?11:7
    }
 }
 function collect(){
    const list=s.upcoming;
    let q=list[0];
    if(!q)return;
    for(let i=0;i<3;i++){
       if(s.dist<q.s-26+7*i)break;
       if(q.note>i)continue;
       q.note=i+1;
       if(abs(s.side-q.lane)<.603){
           s.charge=min(1,s.charge+.023);score(12);q.notes++;
           hit('ding',.137)
       }
    }
    if(q.s<=s.dist){
       complete(q);list.shift();
       if(!s.race)list.push({...q,s:q.s+s.line.len,note:0,notes:0})
    }
 }
 function trickStep(dt){
    if(s.jump>0){
       s.jump+=dt/jumpTime;
       if(s.flipBuffer>0)flip();
       if(s.trick)s.flip=clamp((s.jump-s.startTrick)/(.973-s.startTrick),0,1);
       if(s.jump>=1){
          if(s.trick){
             let bonus=32+min(12,s.streak)*2;
             score(bonus);s.flips++;s.charge=min(1,s.charge+.092);g.book.save.stats.railFlip++;
             if(s.time<.28)pulse(stunts[s.style]+'  +'+bonus,0xffed65,.658)
          }
          s.trick=false;s.flip=0;s.jump=0;s.land=1;
          hit('latch',.252);g.vibrate(.054,.14)
       }
    }
    if(!s.jump&&s.jumpBuffer>0)jump();
    s.lift=4*s.jump*(1-s.jump)*3.116;
    s.land=max(0,s.land-dt*4.7);s.flipBuffer-=dt;s.jumpBuffer-=dt;
    s.duck=approach(s.duck,(g.down('c')||g.down('q'))&&!s.jump?1:0,dt,18)
 }
 function pose(dt){
    let p=g.p;
    if(s.attach){
       const a=s.attach,t=clamp(a.age/a.duration,0,1),{target,apex}=a;
       s.join=t;
       let u=smoothstep(t,.314,.786),from=s.from;
       p.x=lerp(from.x,target.x,u);p.z=lerp(from.z,target.z,u);
       p.a=from.a+ang(from.a,target.a)*smoothstep(t,0,.837);
       p.y=lerp(lerp(from.y,apex,smoothstep(t,0,.314)),target.y+.364,smoothstep(t,.786,1));
       s.pitch=.16*sin(t*PI*2);s.bank=-.072*sin(t*PI);
       if(t>=1)s.attach=null
    }else{
       let v=s.line.at(s.dist,s.side,tmp);
       p.x=v.x;p.z=v.z;p.a=v.a;
       p.y=v.y+.364+s.lift+.038*sin(g.time*6.68);
       s.pitch=v.slope;s.bank=v.bank
    }
    p.air=true;p.vx=sin(p.a)*s.speed;p.vz=-cos(p.a)*s.speed;
    p.vy=sin(s.pitch)*s.speed;p.speed=s.speed;p.energy=s.charge;
    p.burst=s.boost?.188:0;
 }
 function step(dt){
    if(!s||s.done)return;
    if(s.attach){
       s.attach.age+=dt;pose(dt);return
    }
    s.timer+=dt;s.time-=dt;s.switchCD-=dt;s.wait-=dt;
    s.impact=max(0,s.impact-dt*1.89);s.push-=dt;s.gate-=dt;
    const line=s.line,side=Number(g.down('d'))-Number(g.down('a'));
    if(side&&s.switchCD<0)shift(side);
    if(s.assist&&s.wait<=0&&!side&&s.upcoming.length)s.lane=s.upcoming[0].lane;
    s.lean=approach(s.lean,clamp((s.lane-s.side)*1.82,-1,1),dt,11);
    s.side+=clamp((s.lane-s.side)*dt*13.91,-5.33*dt,5.33*dt);
    if(abs(s.side-s.lane)<.0004)s.side=s.lane;
    if(s.onset&&g.d.step?.ready)return;
    s.onset=false;
    trickStep(dt);
    let boost=g.down('shift')&&s.charge>(s.boost?.013:.21);
    if(boost&&!s.boost){hit('dash',.321);g.vibrate(.077,.19)}
    s.boost=boost;s.pulse=approach(s.pulse,boost?1:0,dt,7.1);
    s.charge=clamp(s.charge+dt*(boost?-.287:.053),0,1);
    let base=s.assist?21.1:23.2+1.08*line.id;
    let target=g.down('s')?14.6:base+(g.down('w')?5:0)+(boost?12.1:0)+(s.push>.32?6:0);
    const curve=abs(ang(line.at(s.dist-6,0,tmp).a,line.at(s.dist+23,0,sample).a));
    if(curve>.52)target*=1-clamp((curve-.52)*.28,0,.394);
    s.speed=approach(s.speed,target,dt,s.impact>0?1.127:3.963);
    let m=dt*s.speed;
    s.dist+=m;s.ridden+=m;g.book.save.stats.rail+=m;
    if(s.dist>=line.len&&s.race){s.done=true;s.dist=line.len}
    s.progress=s.race?s.dist/line.len:(s.ridden%line.len)/line.len;
    if(!s.race&&s.ridden>=line.len*(s.lap+1)){
       s.lap++;let prize=141+line.id*17;g.book.reward(prize,57);s.paid+=prize;g.book.persist();
       g.toast('环游一周  +'+prize+' 金币',2.2)
    }
    pose(dt);collect();
    if(!s.race&&(s.quick-=dt)<=0){
       s.quick=.177;
       let next=nearbyLine(s.line.id);
       s.transfer=next&&next.d<51?next:null
    }
 }
 function view(cam,dt,top){
    let p=g.p,line=s.line,slim=cam.aspect<.89,reduced=cfg().soften;
    let r=slim?9.73:6.67,alt=slim?4.31:3.48;
    if(top){r*=1.16;alt+=5.51}
    line.at(s.dist-r,s.side*.69,rear);
    line.at(s.dist+15,s.side*.22,front);
    line.at(s.dist+33,0,aim);
    const phase=s.attach?smoothstep(s.join,.69,1):1;
    const turn=atan2(front.x-rear.x,rear.z-front.z);
    const a=p.a+ang(p.a,turn)*.627*phase;
    const straight=atan2(aim.x-p.x,p.z-aim.z);
    let pitch=clamp(atan2(front.y-rear.y,hypot(rear.x-front.x,rear.z-front.z)),-.43,.43);
    if(s.attach)pitch=lerp(-.138,pitch,phase);
    if(dt>1||!s.ready){s.dir=a;s.look=pitch;s.ready=true;s.roll=0;s.camY=s.lift*.438}
    s.dir+=ang(s.dir,a)*(1-exp(-dt*13.9));s.look=approach(s.look,pitch,dt,12.72);
    let shock=(cfg().shake&&!reduced?s.impact:0);
    s.camY=approach(s.camY,s.lift*.486,dt,9.12);
    let scale=reduced?1:(1+s.pulse*.053);
    let d=r*scale;
    let ax=cos(p.a),az=sin(p.a),lateral=-s.side*(slim?1.62:.891)*phase;
    const x=p.x-sin(s.dir)*d+lateral*ax,z=p.z+cos(s.dir)*d+lateral*az,y=p.y-s.lift+s.camY+alt-d*Math.tan(s.look);
    let pull=1;
    if(s.attach||slim){
      let a={x:p.x,y:p.y+1,z:p.z};
      for(let b of g.world.near(p.x,p.z))if(!b.pole&&!b.anchorOnly&&b.h>min(p.y,y)){
         let v=intersect(b,a,x-p.x,y-p.y-1,z-p.z,.11);
         if(v<1)pull=min(pull,max(.092,v-.048))
      }
    }
    cam.position.set(lerp(p.x,x,pull),lerp(p.y+2.24,y,pull)+shock*.138*sin(g.time*75),lerp(p.z,z,pull));
    let focusAhead=(top?4.3:8.18)*pull;
    let h=p.y-s.lift+s.camY+.881+focusAhead*Math.tan(s.look);
    let heading=s.dir+ang(s.dir,straight)*.303*phase;
    cam.lookAt(p.x+sin(heading)*focusAhead+ax*lateral*.59,h,p.z-cos(heading)*focusAhead+az*lateral*.59);
    s.roll=approach(s.roll,reduced?0:s.bank*.385+.042*s.lean,dt,6.3);
    cam.rotateZ(-s.roll+shock*.0147*sin(g.time*64));
    cam.fov=approach(cam.fov,(slim?72:61)+min(s.speed*.172,6.8)+(reduced?0:s.pulse*4.8),dt,7.3);
    cam.updateProjectionMatrix();g.face(s.dir);
    fx.frame(s)
 }
 return {get s(){return s},start,stop,step,toggle,input,transfer,guide,view,nearbyLine,get net(){return net},get art(){return fx}}
}
