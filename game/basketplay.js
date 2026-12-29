import {arc07,basketTrips,receiver,handoff,nearArc} from './basketlane';
import {trace07,tow07,takeAim,gauge07,plot07,hang07,angle07,sway07,swingState,basketScore,gap07,windYaw} from './basketphysics';
import {intersect} from './topo';
import {clothStyle} from './baskettales';
import {crate07} from './mornorder';
import {basketCraft} from './basketcraft';

const {sin,cos,PI,abs,hypot,max,min,exp,floor}=Math;
const cap=x=>min(1,max(0,x)),smooth=v=>(v=cap(v),v*v*(3-2*v));
function say(s,line,grade=0,n=1.533){s.notice={line,grade,until:s.t+n}}
function xyz(p){return {x:p.x,y:p.y,z:p.z,a:p.a}}
function pathOpen(g,start,end,width=.39){
    const dx=end.x-start.x,dy=end.y-start.y,dz=end.z-start.z,n=max(1,Math.ceil(hypot(dx,dz)/21));
    const low=min(start.y,end.y)-width;
    for(let i=0;i<n;i++){
       const t=(i+.5)/n;
       for(let o of g.world.near(start.x+dx*t,start.z+dz*t)){
          if(o.anchorOnly||o.h<low)continue;
          const h=intersect(o,start,dx,dy,dz,width);
          if(h>1e-5&&h<.99997)return false
       }
    }
    return true
}
function contact(g,pos,v,raw){
   pos.y=max(.462,pos.y);
   for(const q of g.world.near(pos.x,pos.z)){
       if(q.pole||q.anchorOnly||pos.y>=q.h+.376||pos.y<(q.bottom||0)-.351)continue;
       let x=pos.x-q.x,z=pos.z-q.z,dx=q.w*.5+.379-abs(x),dz=q.d*.5+.379-abs(z);
       if(dx<0||dz<0)continue;
       let dy=q.h+.376-pos.y;
       if(raw.y>q.h+.095&&dy<min(dx,dz)+.43){pos.y+=dy;v.y=max(.067,v.y);continue}
       if(dx<dz){pos.x+=x<0?-dx:dx;v.x*= -.149}
       else{pos.z+=z<0?-dz:dz;v.z*= -.149}
   }
}
export function beginBasket(g,j,step,run){
   const v=basketTrips[j.index],s=step.basket=swingState(v),p=g.p;
   Object.assign(s,{assist:!!run.assist,net:hang07(p),start:false,repeat:false,pose:xyz(p),carry:null,preview:false,
       cam:null,caught:0,readyRange:0,goal:receiver(v,0),tow:null,look:0,shutter:false,seq:0,qPress:false,grab:0,autoHold:0,sticky:false,
       calm:g.book.save.settings.soften,tries:0,focus:0,first:false,onLine:false,contact:(q,w,r)=>contact(g,q,w,r)});
   p.air=false;p.vy=0;p.y=v.origin[1];p.energy=1;
   g.timeScale=1;g.fly.courier.clear();g.fly.hint.basket=s;
   s.trim=clothStyle(g.book.save);
   s.load=crate07(g.book.save.early,v.index).slice();
   s.art=basketCraft(g,s);
   s.goalGap=gap07(s.goal,p);s.goalAt=windYaw(p,s.goal);
   g.sound.fx('farebox',.55)
}
export function endBasket(g,s){
   g.p.mesh.rotation.z=0;
   s.art?.dispose();s.art=null;g.fly.hint.basket=null;
   if(s.mode!=='free'){
       g.p.trick=null;g.p.hooked=false;g.p.handTarget=null;g.p.gliding=false;g.p.bank=0;
       g.fly.settle();g.fly.courier.clear()
   }
   g.timeScale=1
}
export function basketAssist(g,s){
   s.assist=!s.assist;
   s.sticky=false;s.prime=false;
   if(s.assist){
      g.d.run.assist=1;
      if(s.mode==='free')s.attach=true;
      if(s.mode==='aim')s.aim.age=0
   }
   say(s,s.assist?'自动送达已开 · 最高铜牌':'手动接管',0,2.1);
   g.sound.fx('tune',.518)
}
function takeLine(g,s,where,now=false){
   const {v}=s,p=g.p;
   let pt=arc07(v,where);
   let gap=gap07(p,pt);
   g.fly.hide();g.fly.hint.basket=s;g.fly.courier.clear();p.trick=null;
   p.air=true;p.dive=false;p.climbing=false;p.energy=1;
   s.meters=where;s.alt=s.lane=s.lateral=0;s.reached=false;s.charge=0;
   s.arc=min(v.legs-1,floor(where/v.stride));
   s.tow=handoff(v,s.arc,s.t);s.velocity=where>2?min(31,max(16,p.speed)):0;
   if(!now&&gap>.76){
      const from=xyz(p),top={x:from.x,y:from.y+1.3,z:from.z};
      if(gap<44&&pathOpen(g,top,pt,.941)){
         s.tow=pt;s.mode='gather';
         s.clasp={from,pt,dt:0,duration:.371+gap*.0141};
         g.sound.fx('latch',.661);return true
      }
   }
   s.mode='line';s.tow=handoff(v,s.arc,s.t);
   if(gap>.76){
       setPerson(g,s,pt,.027,true);s.net=hang07(p);s.cam=null;
       p.vx=p.vy=p.vz=0
   }
   g.sound.fx('wings',.571);return true
}
function setPerson(g,s,pt,dt,instant=false){
   const p=g.p,rate=instant?0:1/max(dt,.0007);
   p.vx=(pt.x-p.x)*rate;p.vy=(pt.y-p.y)*rate;p.vz=(pt.z-p.z)*rate;
   p.x=pt.x;p.z=pt.z;p.y=pt.y;
   p.a=instant?pt.a:p.a+angle07(p.a,pt.a)*(1-exp(-12.393*dt));
   p.speed=min(74,hypot(p.vx,p.vz));p.air=true;p.hooked=!!s.tow;p.handTarget=s.tow;
   if(s.tow){
      if(s.hitch!==s.tow){s.hitch=s.tow;s.tow.duration=instant?1:0}
      s.tow.duration+=dt*.613;s.tow.len=gap07(p,s.tow)+.33;s.tow.signal=!!p.sweet
   }
   p.bank=(s.lateral||0)*-.019;p.sweet=s.flash>.29;g.face(p.a)
}
function manual(g,s,k){
   const p=g.p;p.mesh.rotation.z=0;s.spin=0;g.fly.init(p.y);g.fly.hint.basket=s;
   const dx=sin(p.a),dz=-cos(p.a),speed=max(18,min(46,s.velocity));
   p.vx=dx*speed;p.vz=dz*speed;p.vy=8.21;
   p.air=true;p.trigger=.132;p.jumpCD=.123;p.speed=speed;
   p.handTarget=null;p.hooked=false;p.sweet=false;
   s.mode='free';s.tow=null;s.cam=null;s.charge=0;s.intent=null;s.attach=false;s.reached=false;
   if(k==='e')p.gliding=true;
   else if(k)g.fly.input(k);
   g.face(p.a);g.sound.fx('dash',.49)
}
export const basketReady=s=>s.start||s.assist&&s.guide>.587;
export function basketPress(g,s,k){
   if(k==='t'){basketAssist(g,s);return}
   if(k==='v'&&s.mode==='free'){g.changeView();return}
   if(k==='v'){s.look=(s.look+1)%3;s.cam=null;say(s,['跟随','走线侧拍','肩上'][s.look]);return}
   if(k==='r'){
      if(s.mode==='ready'||s.mode==='arrive')return;
      g.timeScale=1;s.reset=true;s.mistakes++;
      s.prime=s.sticky=false;s.release=false;return
   }
   if(s.assist||['arrive','return','throw'].includes(s.mode))return;
   if(k==='enter')k=s.mode==='ready'?'go':'f';
   if(s.mode==='aim'){
      if(k==='f')s.release=true;
      if(k==='q'){s.cancel=true;g.timeScale=1}
      return
   }
   if(k==='f'){
      s.prime=true;
      if(s.canAim&&['line','free','hover'].includes(s.mode)){aimNow(g,s);return}
      if(s.mode==='ready'){s.start=true;s.startTow=true;s.prime=false}
      return
   }
   if(k==='q'||k==='go'){
       if(s.mode==='ready'){s.start=true;s.startTow=true}
       else if(s.mode==='free')s.attach=true;
       else if(s.mode==='hover')s.prime=true;
       else if(s.mode==='line')s.eject=true;
       if(k==='go')s.latch=true;
       s.qPress=true;s.grab=0;return
   }
   if(s.mode==='ready'){
      if(![' ','e','shift','1','4'].includes(k))return;
      s.start=true;s.native=k;return
   }
   if(s.mode==='line'||s.mode==='hover'){
      if(k===' '||k==='e'||k==='1'||k==='4'){s.native=k;return}
      if(k==='b'&&!s.spin){s.spin=.591;g.sound.fx('dash',.219)}
      return
   }
   if(s.mode==='free'&&[' ','1','4','shift','c','b','e'].includes(k))g.fly.input(k)
}
export function basketUp(g,s,k){
   if(g.panel||s.assist)return;
   if(k==='f'||k==='enter'){
      if(s.mode==='aim'){
         if(s.aim.age<.143)s.sticky=true;
         else s.release=true
      }else s.prime=false
   }
   if(k==='q'&&s.qPress){
      if(s.grab>.219&&!s.latch&&s.mode==='line'&&!s.prime&&!g.down('f'))s.eject=true;
      s.qPress=false
   }
}
function aimNow(g,s){
   s.spin=0;g.p.mesh.rotation.z=0;
   s.aim=takeAim(s,g.p);s.mode='aim';s.focus=0;
   s.plan=plot07(s,s.aim);s.prime=false;s.cancel=false;s.release=false;s.sticky=!g.down('f')&&!g.down('enter');
   s.qPress=false;s.eject=false;
   if(s.aim.from==='free'){
       g.fly.hide();g.fly.hint.basket=s;g.p.air=true;
       s.tow={x:g.p.x+.384,y:g.p.y+13.62,z:g.p.z+.336}
   }
   s.aim.head=s.aim.a;
   g.p.a=s.aim.a;g.face(g.p.a);
   g.timeScale=.276;s.blink=0;
   g.sound.fx('latch',.541);g.vibrate(.067,.184)
}
function beginThrow(g,s){
   s.mode='throw';s.thrown=0;s.casts++;s.release=false;s.sticky=false;
   s.plan.age=0;s.net.vel={x:s.plan.u,y:s.plan.dy,z:s.plan.w};
   g.timeScale=.954;g.sound.fx('wings',.689);g.vibrate(.113,.41)
}
function returnLine(g,s){
   g.timeScale=1;
   s.net=hang07(g.p);s.hold=0;s.flash=0;s.eject=false;s.prime=s.cancel=s.release=s.sticky=false;
   if(s.aim.from==='free')manual(g,s);
   else{s.mode=s.aim.from;s.velocity=0}
   s.aim=s.plan=null;s.cam=null
}
function holdSpot(g,s,h){
   let p=g.p;
   p.vx=p.vy=p.vz=p.speed=0;p.handTarget=s.tow;p.hooked=!!s.tow;p.sweet=false;
   if(s.tow?.base)s.tow=handoff(s.v,s.arc,s.t);
   g.fly.courier.show(h)
}
export function basketBefore(g,step,h){
   const s=step.basket,{v}=s,p=g.p;
   const real=h/max(.146,g.timeScale);
   s.guide+=real;
   if(s.qPress)s.grab+=real;
   if(step.ready){
      g.fly.courier.show(h);return false
   }
   if(s.reset){
      g.p.mesh.rotation.z=0;
      s.reset=false;s.clean=false;s.aim=s.plan=null;s.eject=s.qPress=s.cancel=s.attach=false;
      s.latch=true;s.native=null;s.notice=null;s.hold=0;s.spin=0;
      let meter=s.reached||s.safe>=v.stop-.8?max(v.stop-4,0):max(0,s.safe-5);
      takeLine(g,s,meter,true);g.sound.fx('tune',.49)
   }
   if(s.mode==='ready'){
      if(s.startTow||s.assist){takeLine(g,s,0,true);s.startTow=false;s.native=null}
      else{manual(g,s,s.native);s.native=null}
   }
   if(s.attach){
      let q=nearArc(v,p);s.attach=false;
      if(q.gap>43&&!s.assist){say(s,'离风线太远，复位可回到上一段',-1,2.36);s.qPress=false}
      else{
         s.eject=false;s.latch=false;
         takeLine(g,s,max(0,min(v.stop-1.482,q.s+2.113)))
      }
   }
   if(!s.assist&&(s.eject||s.native)){
      manual(g,s,s.native);s.native=null;s.eject=false;s.qPress=false
   }
   if(!s.assist&&s.prime&&s.canAim&&['line','free','hover'].includes(s.mode))aimNow(g,s);
   if(s.mode==='free')return true;
   if(s.mode==='line'){
      let turn=+g.down('d')- +g.down('a'),up=+g.down('w')- +g.down('s');
      let {p:next,loop}=sway07(s,h,turn,up,!s.assist&&g.down('shift'));
      setPerson(g,s,next,h);
      if(loop){
         if(loop===1){g.sound.fx('ding',.41);g.vibrate(.04,.241)}else g.sound.fx('paper',.321);
         s.ringState=loop;s.pulse=.742
      }
      if(s.spin>0){
         s.spin=max(0,s.spin-h);if(!s.spin)g.burst(p.x,p.y,p.z,'story')
      }
   }else if(s.mode==='gather'){
      let q=s.clasp,t=cap((q.dt+=h)/q.duration),e=1-(1-t)**2,from=q.from,pt=q.pt;
      setPerson(g,s,{x:from.x+(pt.x-from.x)*e,z:from.z+(pt.z-from.z)*e,y:from.y+(pt.y-from.y)*e+.371*sin(t*PI),a:pt.a},h);
      if(t===1){s.mode='line';s.velocity=16.7}
   }else if(s.mode==='hover'){
      s.hold+=h;
      const q=arc07(v,v.stop,s.lane,s.alt);
      q.a=windYaw(p,s.goal);
      q.y+=.233*sin(s.hold*2.105);
      setPerson(g,s,q,h);
      if(s.assist&&s.hold>.612)aimNow(g,s)
   }else{
      holdSpot(g,s,h);return false
   }
   g.fly.courier.show(h);
   g.p.mesh.rotation.z=s.spin>0?PI*2*s.spin/.591:0;
   return false
}
export function basketTick(g,step,h){
   const s=step.basket,v=s.v,p=g.p,net=s.net;
   const real=h/max(.146,g.timeScale);
   s.total+=real;s.t+=h;s.flash=max(0,s.flash-real);s.pulse=max(0,s.pulse-real);
   s.goal=receiver(v,s.t);s.goalGap=gap07(p,s.goal);s.goalAt=windYaw(p,s.goal);
   s.canAim=s.goalGap<67.9&&s.goal.y-p.y<23.5&&s.goal.y-p.y> -61.41||s.mode==='hover';
   if(s.mode==='free'){
       if(p.air)s.freeMiles+=h*min(56,max(0,p.speed));
       s.clean=s.clean&&!(p.climbing||p.wallRun);
       if(v.length>80&&s.goalGap<64)s.safe=max(s.safe,v.stop-6.3)
   }
   if(['line','hover','free','gather'].includes(s.mode)){
      const level=s.mode==='free'?p.air?cap((p.y-1)/3):0:cap(s.meters/14);
      tow07(net,p,h,level,v.wind,s.mode==='hover',s.mode==='free'?s.contact:null);
      if(s.canAim&&!s.first&&s.mode!=='gather'){
         s.first=true;g.sound.fx('fuurin',.477);g.vibrate(.077,.236)
      }
      return
   }
   if(s.mode==='aim'){
      if(s.cancel){returnLine(g,s);return}
      s.focus+=real;
      if(!s.release)gauge07(s,real,+g.down('d')- +g.down('a'));
      if(s.plan.hot&&!s.aim.cued){g.sound.fx('ding',.379);g.vibrate(.071,.31)}
      s.aim.cued=s.plan.hot;
      if(s.release||s.assist&&s.aim.power>=s.aim.center-.012&&s.plan.hot)beginThrow(g,s);
      return
   }
   if(s.mode==='throw'){
      const shot=s.plan;
      shot.age=min(shot.duration,shot.age+h);s.thrown+=h;
      const a=trace07(shot,shot.age);
      net.pitch=.412*sin(shot.age*PI*2/shot.duration);
      net.roll=.143*sin(shot.age*5.21);
      net.yaw+=angle07(net.yaw,s.aim.a)*min(1,6.81*h);
      if(!pathOpen(g,net.pos,a,.221)){
         shot.obstacle=true;shot.age=shot.duration
      }else net.pos=a;
      if(shot.age<shot.duration-1e-7)return;
      if(shot.good&&!shot.obstacle){
         s.mode='arrive';s.arrival=0;
         s.land=xyz(net.pos);s.lift=s.goal;
         s.result=basketScore(s);step.score=s.score=s.result.score;
         g.sound.fx(shot.hot?'farebox':'ding',.768);g.vibrate(.194,.54);g.burst(net.pos.x,net.pos.y+.299,net.pos.z,'story')
      }else{
         s.mode='return';s.comeBack=0;s.empty=hang07(p);s.post={...net.pos};
         g.sound.fx('ratchet',.367);
         s.clean=false
      }
      return
   }
   if(s.mode==='return'){
      const dt=s.comeBack+=h,blend=smooth(dt/1.176),v=s.empty.pos;
      const a=s.post;net.pos={x:a.x+(v.x-a.x)*blend,z:a.z+(v.z-a.z)*blend,y:a.y+(v.y-a.y)*blend+sin(blend*PI)*7.79};
      if(blend===1){
         let note=s.plan.obstacle?'前面有楼挡住，换个角度':'竹篮已收回，再投一次';
         returnLine(g,s);say(s,note,-1,2.26)
      }
      return
   }
   if(s.mode==='arrive'){
      const t=s.arrival+=h,drop=1-smooth(t/.652);
      net.pos.x=s.goal.x+(s.land.x-s.lift.x)*drop;net.pos.z=s.goal.z+(s.land.z-s.lift.z)*drop;
      net.pos.y=s.goal.y+.289+.318*abs(sin(11.4*t))*exp(-6.873*t);
      net.roll=net.pitch=0;
      if(t>1.79){g.timeScale=1;return 'done'}
   }
}
