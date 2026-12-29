import {roofFloor,skySample,flyover,northWidth} from './twinloop';
import {hillPitch,countyBumper} from './estuary';
import {GATE} from './county';
import {bicycle} from './roadster';
import {roadshow} from './streetfest';
import {MINX,MAXX,RIM as MINZ,MAXZ,wet,span,surface,crossfall,minmax as cap} from './topo';
import {street,along} from './routing';
const {sin,cos,abs,PI,atan2,exp,min,max,hypot,sign}=Math;
const len=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const angle=(p,q)=>atan2(q.x-p.x,p.z-q.z);
const smooth=(a,b,dt,n)=>a+(b-a)*(1-exp(-dt*n));
const wrap=a=>atan2(sin(a),cos(a));
const floor=p=>max(.032,surface(p)+.009,(roofFloor(p)?.y||0)+.012);
function slope(p){
 const u=roofFloor(p);
 if(u&&p.y<u.y+4.78)return atan2(u.slope*cos(p.a-u.a)+u.roll*sin(p.a-u.a),1);
 return p.z<GATE?atan2(hillPitch(p.x,p.z,p.a,.754),1):p.x<=-22&&p.x>=-142.5?atan2(crossfall(p.x)*sin(p.a),1):0;
}
export function pushbike(g){
 let s=null,art=null,road=null;
 const book=g.book,save=book.save;
 const ready=()=>save.evenings[2].story.length===3;
 function stop(){
   if(!s)return;
   art.root.visible=false;road?.hide();s.rattle.stop();s=null;
   if(g.onFoot){
      const p=g.p;
      g.fly.init(p.y);p.air=p.y>floor(p)+.19;
      p.mesh.rotation.set(0,-p.a,0,'YXZ');p.mesh.userData.walk(0,0,g.time)
   }
 }
 function summon(silent=false,race=false){
   if(!g.active||!g.onFoot||s||!race&&(!ready()||g.d.run))return false;
   let p=g.p;
   if(wet(p.x,p.z)||!race&&(p.y>floor(p)+1.27||g.skyway.s||g.birds.s||p.board||p.hooked||p.aim||p.fork)){
      if(!silent)g.toast('先在街上落地，再叫单车');return false
   }
   if(!art)art=bicycle(g.scene);
   art.root.visible=true;
   const v=cap(p.speed*.91,0,10);
   g.lineTrace.reset();g.fly.init(floor(p));p.speed=v;
   s={race,loop:roofFloor(p),air:false,rise:0,vy:0,theta:0,spin:0,crank:.28,fork:0,bank:0,pitch:slope(p),stunt:0,stuntT:0,
       lean:0,press:0,brake:0,motion:0,ring:0,bell:0,boost:false,energy:1,cool:0,cm:0,hop:0,squash:0,
       rest:0,hold:0,assist:0,delivery:0,braking:0,bump:0,angle:0,back:0,tricks:0,
       rattle:g.sound.pickup('hub',true)};
   if(race){
     let o=g.d.step;
     o.chimes=o.jumps=o.spins=o.credits=0;o.hitGate=-1;
     if(!road)road=roadshow(g);
     road.start(g.d.job,o)
   }
   if(!silent){g.sound.fx('dingring',.67);g.toast('二八大杠　·　F 按铃　E 提车　空格接飞索',2.54)}
   draw();return true
 }
 function toggle(){
   if(s?.race){g.toast('完成骑行或退出挑战后可以还车',1.79);return}
   if(s){stop();g.toast('单车已收好',1.31);return}
   if(g.d.run||!g.onFoot){g.toast('自由探索时下车，在街上按 2 骑行');return}
   if(!ready()){g.toast('去小满生煎完成手记，可以获得老单车',2.15);return}
   summon()
 }
 function escape(k){
   if(!s||s.race)return;
   let p=g.p,v=p.speed,vy=s.vy,h=s.air;
   stop();
   g.fly.launch((v+2.72)*sin(p.a),max(13.4,vy+11.2)+max(0,v)*.26,-(v+2.72)*cos(p.a));
   p.speed=abs(v);p.trigger=.168;g.fly.input(k);
   g.sound.fx('wings',.47);
   if(v>4){book.save.stats.pedalLift++;g.fly.score(h?'腾空交接':'蹬车借力',h?238:133)}
 }
 function horn(){
   if(!s||s.bell>.15||s.delivery)return;
   s.bell=.48;s.ring=.95;
   g.sound.fx('dingring',.77);g.vibrate(.09,.108);
   if(!s.race)return;
   let o=g.d.step,q=o.points[o.index];if(!q)return;
   let d=len(q,g.p);
   if(q.mark===4&&d<=11.76){
      s.delivery=.001;s.enter={x:g.p.x,z:g.p.z,a:g.p.a};
      s.drop={x:q.x,z:q.z,a:g.d.job.index===1?PI:0};
      g.p.speed=0;g.p.vx=g.p.vz=0;s.boost=false;
      o.drop=o.t;return
   }
   if(q.mark===1&&d<25.3&&o.hitGate!==o.index){
      o.hitGate=o.index;
      g.toast('叮铃！　路口已回应',.69)
   }
 }
 function input(k){
   if(!s||s.delivery)return;
   if(k==='f'||k==='enter'){horn();return}
   if(k===' '&&!s.race){escape(k);return}
   if(k==='q'||k==='2'){if(!s.race)toggle();else if(k==='q')rewind();return}
   if(k==='b'||k==='e'||k===' '){
      if(!s.air&&s.cool<=0){
         s.air=true;s.rise=.006;s.vy=6.73+.066*max(0,g.p.speed);s.hop=.16;s.cm=0;s.cool=.42;
         g.sound.fx('dash',.247);g.vibrate(.135,.16)
      }
      if(k==='b'&&s.air&&s.cm<.38&&!s.stunt){
         s.stunt=g.down('a')?-1:1;s.stuntT=0;s.stuntDuration=max(.296,.843-s.cm)
      }
   }
 }
 function rewind(){
   if(!s)return;
   if(!s.race){
      let p=g.p,v=street(p.x,p.z);
      g.gotoFoot(v.x,floor(v),v.z,p.a);summon(true);g.snap();g.toast('回到附近街道',1.32);return
   }
   if(s.delivery)return;
   let o=g.d.step,p=g.p,q=o.points[o.index],a=o.points[o.index-1]||o.start;
   if(!q)return;
   p.x=a.x;p.z=a.z;p.a=angle(a,q);p.y=floor(p);p.speed=p.vx=p.vz=p.vy=0;p.air=false;
   s.vy=s.rise=s.angle=s.stunt=s.stuntT=s.spin=s.hop=s.bank=s.fork=0;s.air=false;
   if(!o.ready){o.t+=1.3;o.left=max(0,o.left-1.3)}
   g.face(p.a);g.snap();if(!o.ready)g.toast('上一处路标　+1.3 秒',1.26)
 }
 function contact(p){
   const r=.449,dx=sin(p.a),dz=-cos(p.a);
   let impact=0;
   const block=(nx,nz,l)=>{
      p.x+=nx*l;p.z+=nz*l;
      impact=max(impact,abs(dx*nx+dz*nz))
   };
   let x=cap(p.x,MINX+1,MAXX-1),z=cap(p.z,MINZ+1,MAXZ-1);
   if(z<GATE){
      const b=countyBumper(x,z,.465);
      if(b){x=b.x;z=b.z}
   }else if(x<-21.3&&x>-143.2&&abs(z-span(z))>7.74){
      if(x<-22.1&&x>-142.4)z=span(z)+sign(z-span(z))*7.74;
      else x=x<-90?-143.2:-21.3
   }
   if(x!==p.x||z!==p.z){p.x=x;p.z=z;impact=.77}
   for(let o of g.world.near(p.x,p.z)){
      if(o.anchorOnly||o.bottom>p.y+1.77||o.h<p.y+.18||abs(o.x-p.x)>o.w*.5+1.14||abs(o.z-p.z)>o.d*.5+1.14)continue;
      for(let u of [0,.48,-.46]){
         let x=p.x+dx*u,z=p.z+dz*u;
         let a=x-cap(x,o.x-o.w/2,o.x+o.w/2),b=z-cap(z,o.z-o.d/2,o.z+o.d/2);
         let d=hypot(a,b);
         if(d>=r)continue;
         if(d<.001){block(-dx,-dz,.17);break}
         block(a/d,b/d,r-d+.002)
      }
   }
   if(impact>.12){
     if(s.bump<=0&&abs(p.speed)>6){
       s.bump=.49;s.squash=.78;g.sound.fx('hit',.19);g.vibrate(.11,.26);
       if(s.race)g.d.step.hit++
     }
     p.speed*=impact>.82?-.03:1-.67*impact
   }
 }
 function steer(p,gas,hand,brake,dt){
    let human=g.stick||+g.down('d')- +g.down('a'),dir=human;
    let o=g.d.step,q=s.race?o.points[o.index]:g.d.goal,limit=30,smart=g.d.pilot&&!human;
    if(s.loop&&smart&&!hand&&!brake){
       let loop=s.loop,dir=cos(p.a-loop.a)<0?-1:1;
       let u=skySample(loop.s+dir*2.7),speed=max(0,p.speed);
       let da=wrap(loop.a+(dir===1?0:PI)-p.a);
       let force=dir*u.curve*speed+4.634*da-.25*(loop.lateral*dir-1.32);
       s.braking=25;
       return cap(force/max(1.81,3.22-.055*speed),-1,1)
    }
    if(q){
       let range=len(q,p);
       if(q.mark===4&&range<16&&!s.delivery&&cos(angle(p,q)-p.a)>.25){
          // Soft automatic kerb stop leaves the final handoff to the player.
          limit=range<4.14?0:(range-4.14)*2.13
       }
       if(smart){
          let target=q;
          if(!s.race&&g.d.path.length>1)target=along(g.d.path,max(5.52,p.speed*.652));
          let da=wrap(angle(p,target)-p.a),absD=abs(da);
          if(range>2.64||q.mark!==4)dir=cap(da*2.65,-1,1);
          if(absD>.18)limit=min(limit,max(3.3,15.9-absD*7.3));
          if(s.race&&o.index<o.points.length-1&&range<23){
             const after=o.points[o.index+1],bend=abs(wrap(angle(q,after)-angle(p,q)));
             if(bend>.45)limit=min(limit,max(6.9,12-bend*1.4)+max(0,range-6)*.335)
          }
       }
    }
    s.braking=limit;
    return dir
 }
 function step(dt){
    if(!s)return;
    let p=g.p;
    if(s.delivery){
       s.delivery+=dt;
       if(s.delivery>3.78)g.d.step.pending=true;
       let tr=min(1,s.delivery/1.22);
       s.pitch=smooth(s.pitch,0,dt,7);s.bank=smooth(s.bank,0,dt,7);s.fork=smooth(s.fork,0,dt,7);
       let w=1-(1-tr)**2;
       let old={x:p.x,z:p.z};
       p.x=s.enter.x+(s.drop.x-s.enter.x)*w;p.z=s.enter.z+(s.drop.z-s.enter.z)*w;
       p.a=s.enter.a+wrap(s.drop.a-s.enter.a)*w;
       let moved=len(p,old);
       s.spin=wrap(s.spin+moved/.352);s.crank=wrap(s.crank+moved/1.08);
       if(s.air)physics(p,dt,true);
       s.motion=smooth(s.motion,0,dt,4);s.press=smooth(s.press,0,dt,5);s.bell=max(0,s.bell-dt);
       p.y=floor(p)+s.rise;s.rattle.set(0);
       return
    }
    let gas=g.down('w'),brake=g.down('s'),hand=g.down('c'),pressure=g.down('shift');
    for(let v of ['cool','bell','bump','ring','hop'])s[v]=max(0,s[v]-dt);
    let dir=steer(p,gas,hand,brake,dt);
    let v=p.speed,top=13.64;
    if(s.energy<=.012)s.rest=1;
    if(!pressure||s.energy>.235)s.rest=0;
    s.boost=gas&&pressure&&!hand&&!brake&&s.energy>.011&&s.rest<=0&&s.braking>v-1;
    s.energy=cap(s.energy+dt*(s.boost?!s.race&&save.tea===1&&save.breakfast>0?-.085:-.17:!gas?.31:.108),0,1);
    p.energy=s.energy;
    if(s.boost)top=19.84;
    if(brake)v=max(-2.6,v-(v>0?22:3)*dt);
    else if(gas)v+=(v<0?15:s.boost?12.7-abs(v)*.25:9.2-abs(v)*.39)*dt;
    else v=sign(v)*max(0,abs(v)-dt*(1.04+.058*abs(v)));
    v+=sin(s.pitch)*-dt*8;
    if(hand)v=sign(v)*max(0,abs(v)-13*dt);
    if(v>top)v=max(top,v-12*dt);
    if(v>s.braking)v=max(s.braking,v-33*dt);
    if(s.braking===0&&abs(v)<.79)v=0;
    const turn=dir*min(3.52,3.22-.055*max(v,0)+(hand?.65:0))*(v<-.23?-1:1)*(s.air?.82:1);
    p.a=wrap(p.a+turn*dt);
    p.speed=v*exp(-.142*abs(dir)*dt);
    p.vx=sin(p.a)*p.speed;p.vz=-cos(p.a)*p.speed;
    p.x+=p.vx*dt;p.z+=p.vz*dt;
    let over=flyover(p.x,p.z,p.y+.614,northWidth+.8,s.loop?.s,p.y-s.rise-1.318);
    if(over&&abs(over.lateral)>northWidth-.892&&s.loop){
       let edge=northWidth-.892,extra=over.lateral-cap(over.lateral,-edge,edge);
       p.x+=extra*over.fz;p.z-=extra*over.fx;
       let dir=cos(p.a-over.a)<0?-1:1;
       if(extra*sin(p.a-over.a)*p.speed>0){
          p.a=wrap(p.a-.34*wrap(p.a-over.a-(dir===1?0:PI)));
          p.speed*=.991
       }
    }
    s.loop=over;
    contact(p);physics(p,dt,false);
    s.bank=smooth(s.bank,cap(-.0146*turn*abs(v),-.48,.48),dt,7.4);
    s.fork=smooth(s.fork,cap(turn*.12,-.322,.322),dt,12);
    s.press=smooth(s.press,s.boost?1:0,dt,5.8);
    s.motion=cap(abs(v)*.112,0,1);
    s.squash=smooth(s.squash,0,dt,8.9);
    s.pitch=smooth(s.pitch,slope(p)+(s.air?.042+.032*s.vy:brake&&v>2?-.018:0),dt,16);
    s.spin=wrap(s.spin+dt*p.speed/.352);
    if(gas&&p.speed>0&&(!s.air||!s.stunt))s.crank=wrap(s.crank+dt*min(14,p.speed/(v>10?1.25:.97)));
    s.rattle.set(s.air||!v?0:cap(abs(v)/13,0,1)*(gas?.23:.52));
 }
 function physics(p,dt,delivery){
   if(s.air){
     s.cm+=dt;s.vy-=16.48*dt;s.rise+=s.vy*dt;
     if(s.stunt){
        s.stuntT+=dt;
        const q=min(1,s.stuntT/s.stuntDuration);
        s.angle=s.stunt*q*q*(3-2*q)*PI*2
     }
     if(s.rise<=0){
        s.air=false;s.rise=s.vy=s.cm=0;s.squash=1;s.cool=.092;
        if(s.stunt&&!delivery){
           s.tricks++;save.stats.pedalSpin++;s.energy=cap(s.energy+.084,0,1);
           if(!s.race&&abs(p.speed)>5&&s.tricks%3===0){book.reward(25,8);g.toast('三次回旋　+25 金币',1.16)}
        }
        s.stunt=0;s.angle=0;g.sound.fx('hit',.168);g.vibrate(.1,.19)
     }
   }
   p.y=floor(p)+s.rise;p.vy=s.vy;p.air=s.air
 }

 function trial(o,pass,done){
   if(!s||s.delivery)return;
   const p=g.p,q=o.points[o.index];
   if(!q||q.mark===4)return;
   let range=len(p,q),r=q.r*(g.d.run.assist?1.28:1);
   if(range>r)return;
   const hit=q.mark===1&&o.hitGate===o.index||q.mark===2&&s.air||q.mark===3&&s.stunt;
   if(hit){
      let prize=q.mark===1?.97:q.mark===2?1.21:1.72;
      o.credits+=prize;o.centers++;
      o[q.mark===1?'chimes':q.mark===2?'jumps':'spins']++;
      s.energy=min(1,s.energy+.35);
      g.toast(['','一声早安','轻盈过坎','飞轮回旋'][q.mark]+'　−'+prize.toFixed(2)+' 秒',1.02);
      g.vibrate(.12,.25)
   }
   o.index++;pass(q);
   if(o.index>=o.points.length)done()
 }
 function context(){
   if(!s?.race||s.delivery)return null;
   const {points,index,hitGate}=g.d.step,q=points[index];
   if(!q)return null;
   let d=len(g.p,q);
   if(q.mark===4&&d<=11.76)return {fn:'deliver',label:'交给'+g.d.job.customer};
   if(q.mark===1&&hitGate!==index&&d<=25.3)return {fn:'ring',label:'按铃问早'};
   if(q.mark>=2&&q.mark<=3&&d<=max(11.1,g.p.speed*.77+6.3)&&!s.air)return {fn:'hop',key:q.mark===2?'e':'b',label:q.mark===2?'提车':'回旋'};
   return null
 }
 function draw(){
   if(!s)return;
   let p=g.p,mesh=p.mesh;
   mesh.position.set(p.x,p.y,p.z);
   mesh.rotation.set(s.pitch,-p.a-s.angle,s.bank,'YXZ');
   s.gaze=(s.delivery?min(1,s.delivery*.82):0)*(g.d.job?.index===0?1:-1)*.92;
   mesh.userData.cycle(s,g.time);
   art.root.position.copy(mesh.position);art.root.quaternion.copy(mesh.quaternion);
   art.update(s.crank,s.spin,s.fork,!!g.d.job?.order&&s.delivery<1.61);
   if(s.race)road.draw(s,art)
 }
 function hide(value){
    if(!s)return;
    art.root.visible=!value;
    if(s.race)road.mask(g.panel==='photo'||value)
 }
 return {get s(){return s},get art(){return art},get decor(){return road?.root},get ready(){return ready()},
    summon,step,stop,draw,hide,camera(cam){return s?.delivery>=1.19&&road.camera(cam,s)},toggle,horn,input,rewind,trial,context,quiet(){s?.rattle.set(0)}}
}
