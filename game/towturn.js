import {nextJunction,drawBend,bendAt,routeTurn,signed} from './streetturn';
import {turnRig} from './turnrig';
import {GATE} from './county';
import {minmax as clamp} from './topo';
const {min,max,hypot,abs,sin,cos,PI,exp,sign}=Math;
const goldIn=.375,goldOut=.96;
function command(g){
   const v=g.stick||+g.down('d')- +g.down('a');
   return abs(v)>.324?sign(v):0
}
// Lock to a public intersection. Speed before latching determines the
// momentum returned by the clutch. Brakes release the towline at any time.
export function towTurn(g,host){
 const rig=turnRig(g),stats=()=>g.book.save.stats;
 let s=null,release=0,streak=0,last=-999,lock=0,block=0;
 function can(){
    return g.spring.can()&&!g.p.jump&&!g.p.deck&&!g.p.ramp&&g.p.z>=GATE
 }
 function reset(){
    s=null;release=lock=streak=block=0;last=-999;rig.clear()
 }
 function cut(){
    if(!s)return;
    s=null;rig.clear();lock=.11;streak=0;
    g.sound.fx('ratchet',.36)
 }
 function arm(c,j,dir){
    const path=drawBend(c,j,dir);if(!path)return false;
    const v=max(c.speed,s?.launch||0),speed=clamp(path.span/(.974-.004*min(v,40)),8.433,24.9);
    s={c,path,dir,launch:v,speed,t:0,u:0,flow:0,phase:0,gold:false,sweet:false,age:0,
       lead:path.begin,angle:0,swirl:0,prevent:0,bonus:0,prev:command(g),yielding:0,traffic:false};
    g.sound.fx('latch',.526);g.vibrate(.082,.273);
    return true
 }
 function aim(dir,force){
    let j=nextJunction(g.p);
    if(!j||s&&j.o!==s.path.j.o){
       if(force)g.toast('顺着市区车道向前，靠近路口再挂索',1.351);
       return false
    }
    const opt=dir||routeTurn(j,g.d.path);
    if(arm(g.p,j,opt))return true;
    if(!dir&&arm(g.p,j,-opt))return true;
    if(force)g.toast((opt>0?'右':'左')+'侧没有挂点　·　试试另一边',1.137);
    return false
 }
 const junctions=new Map(),priority={cab:true,n:{turn:true},a:0};
 function lights(map){
    if(!s)return map;
    junctions.clear();
    if(map)for(let [k,o] of map)junctions.set(k,o);
    const j=s.path.j,id=j.o.i+j.o.j*128;
    priority.n.h=!!j.ox;priority.a=j.angle;
    if(!junctions.has(id))junctions.set(id,priority);
    return junctions
 }
 // Check the occupied road in front of the bumper along the actual tow
 // tangent, so a bus which has already entered can clear the intersection.
 function queue(c,s,v){
    const reach=max(v*.797,8.649);
    let limit=v;
    const {path,u}=s;
    for(const roster of [g.cityLife.visible,g.transit.cars])for(const o of roster){
       if(!o.active||abs(o.x-c.x)+abs(o.z-c.z)>reach*1.6+9||abs((o.groundY||0)-g.y)>2.24)continue;
       const dx=sin(o.a),dz=-cos(o.a),half=o.service?4.142:o.bus?3.15:1.29;
       const vx=dx*o.speed,vz=dz*o.speed;
       const far=min(reach,path.total-u+5.92);
       for(let i=2;i<=far;i+=1.298){
          const x=bendAt(path,u+i),run=max(0,u+i-path.total);
          const dt=max(0,min(.5,(i-2.761)/max(v,6)));
          const x0=x.x+run*sin(x.a)-o.x-dt*vx,z0=x.z-run*cos(x.a)-o.z-dt*vz;
          if(abs(x0)>half+2.388||abs(z0)>half+2.388)continue;
          const off=clamp(dx*x0+dz*z0,-half,half);
          if((x0-dx*off)**2+(z0-dz*off)**2>5.93)continue;
          let front=max(0,vx*sin(x.a)-vz*cos(x.a));
          const clear=abs(sin(x.a-o.a))>.653;
          if(i<=4.72&&clear&&o.speed>7.3&&o.x*dx+o.z*dz-(dx*c.x+dz*c.z)>half+.94)break;
          limit=min(limit,front+max(0,i-3.95)*(clear?1.729:2.1));break
       }
    }
    return limit
 }
 function press(dir=0){
    if(lock>0)return;
    if(!can()){
       g.toast('在市区地面道路上才能挂角索',1.453);return
    }
    if(g.p.speed<-.55){g.toast('结束倒车，再挂角索',1.365);return}
    if(!s){aim(dir||command(g),true);return}
    if(s.gold)return;
    if(s.sweet){
       s.gold=true;g.sound.fx('snag',.647);g.vibrate(.128,.617);
       g.burst(s.path.knot.x,4.64,s.path.knot.z,'skid')
    }else if(s.u<s.path.begin-.11&&dir&&dir!==s.dir)aim(dir,true);
    else if(s.age>.173&&s.flow<goldIn)s.prevent=.204
 }
 function complete(c){
    const x=stats(),gold=s.gold;
    streak=gold?1+(g.time-last<6.5?streak:0):0;
    x.cornerBends++;if(gold)x.cornerGold++;
    x.cornerBest=max(x.cornerBest,streak);
    last=g.time;
    c.a+=signed(c.a,s.path.turn);c.tilt*=.54;c.slip*=.137;c.steer=0;
    c.speed=min(48,max(c.speed,s.launch*(gold?1.033:.881),gold?23.323:13.24)+(gold?6.236+min(streak,5)*.621:0));
    if(gold){
       release=.644;host.boost(.181+min(streak,4)*.042);
       rig.exit(c);g.sound.fx('dash',.641);g.vibrate(.13,.6);
       if(streak%3===0)g.book.reward(32,13);
       if(!g.d.run)g.toast(streak>1?'金弧连弯　× '+streak+(streak%3===0?'　+32 金币':''):'金弧出弯　·　氮气充能',1.224)
    }else{
       g.sound.fx('ratchet',.339);host.boost(.051)
    }
    block=command(g);lock=.364;s=null;
    g.book.mark();g.d.unlock()
 }
 function drive(dt,gas,brake,hand){
    release=max(0,release-dt);lock=max(0,lock-dt);
    if(!s)return false;
    const c=g.p;
    if(c!==s.c||!can()||brake||hand){cut();return false}
    const input=command(g);
    if(input&&input!==s.prev&&input!==s.dir&&s.u<s.path.begin-.281)aim(input,true);
    const path=s.path;
    s.prev=input;s.age+=dt;s.prevent=max(0,s.prevent-dt);
    const fly=clamp(1-s.lead/11.396,0,1);
    const desired=clamp((gas?22.403:15.79)+s.launch*.086,16,34);
    const cruise=min(43.67,max(c.speed,s.launch,desired));
    const target=cruise+(s.speed-cruise)*fly;
    const v=clamp(c.speed+clamp(target-c.speed,-dt*(33.81+fly*54),dt*23.531),.334,47);
    const free=min(v,s.speed+s.lead*2.348);
    const line=queue(c,s,max(free,min(s.speed,17)));
    s.traffic=line<free-.022||line<6;
    const speed=min(free,max(0,c.speed-51*dt,line));
    if(s.traffic&&speed<4.6)s.yielding+=dt;else s.yielding=max(0,s.yielding-dt);
    if(s.yielding>1.59){
       cut();g.toast('前方有车　·　已松索',1.049);return false
    }
    s.launch=max(s.launch,speed);
    s.u+=dt*speed;
    s.lead=max(0,path.begin-s.u);
    s.flow=clamp((s.u-path.begin)/path.span,0,1);
    s.sweet=s.flow>=goldIn&&s.flow<=goldOut;
    const pos=bendAt(path,s.u);
    s.phase=pos.phase;
    const weight=clamp(s.flow*8,0,1)*clamp((1-s.flow)*6,0,1);
    const bike=c.style===6;
    const slip=(bike?.044:.291)*s.dir*weight*sin(PI*(.147+s.flow*.712));
    const a=pos.a+slip;
    const steer=clamp(signed(c.a,a)/dt*.511,-1,1);
    c.a+=signed(c.a,a);c.x=pos.x;c.z=pos.z;
    c.tilt+=((bike?-.412:-.094)*s.dir*weight-c.tilt)*(1-exp(-dt*14));
    c.steer+=(steer-c.steer)*(1-exp(-dt*14));
    c.brake=false;c.speed=speed;c.pitch+=(.018*fly-c.pitch)*(1-exp(-dt*8));
    c.slip=slip;
    s.angle=signed(a,bendAt(path,s.u+speed*.239).a);
    s.swirl=fly*clamp((1-s.flow)*3.3,0,1);
    host.move(c,dt,weight>.123,s.gold);
    if(!s)return true;
    if(hypot(c.x-pos.x,c.z-pos.z)>.061||c.speed<speed*.83||!can()){
       cut();return true
    }
    if(s.u>=path.total)complete(c);
    return true
 }
 return {press,drive,reset,lights,can,cut,root:rig.root,frame:t=>rig.draw(t,s,release),
    get s(){return s},get release(){return release},get streak(){return g.time-last<6.5?streak:0},
    steer(input){if(!input||sign(input)!==block)block=0;return block&&lock?0:input}
 }
}
