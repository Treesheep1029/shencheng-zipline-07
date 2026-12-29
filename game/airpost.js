import {lead,roost,dart,throughSky,traced,twist,limit,blend,gForce} from './kitephysics';
const {sin,cos,hypot,abs,max,min,PI}=Math;
const full=t=>limit(t,0,1);
const ramp=t=>{let v=full(t);return v*v*(3-2*v)};
export const drawing=g=>g.down('1')||g.down('b')&&g.down('q')||g.fly.courier.tap;
const heading=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
function pad(s,j,index,t,p,gear){
   const m=j.stations[index],q=j.points[index];
   const k=roost(m,t);
   p.x=k.x;p.y=k.y;p.z=k.z;p.air=false;p.bank=0;
   p.vx=p.vy=p.vz=p.speed=p.forkCD=p.shot=p.burst=0;
   p.energy=1;
   s.station=m;s.index=index;s.net=q;s.phase='pad';s.age=0;s.dragX=s.dragY=0;
   s.lock=false;s.pull=null;s.airtime=0;
   s.ref=q?.a??p.a;
   if(!q)return;
   let a=lead(p,q,t,gear);
   s.yaw=j.tier>1?heading(k,q):a.a;
   s.pitch=j.tier?blend(.14,a.pitch,j.tier===1?.512:.13):a.pitch;
   p.a=s.yaw
}
export function skyStart(g,j,o,assist){
    let s=o.cloud={
        t:0,assist:!!assist,tier:j.tier,net:j.stations[1],station:j.stations[0],
        drives:0,errors:0,pure:0,peaks:0,combo:0,best:0,wait:0,lock:false,now:null,past:null,
        ring:[12.56,10.88,9.563,8.726][j.tier],result:null,failed:0,blocked:false,spin:0,auto:false
    };
    pad(s,j,0,0,g.p,g.book.save.parts);
    g.fly.hint.mail=s;return s
}
export function pull(g,x,y,sensitivity){
    const s=g.d.step.cloud;
    if(s.phase!=='draw'&&s.phase!=='pad')return;
    s.dragX+=x*sensitivity*.633;
    s.dragY-=y*sensitivity*.566
}
function stage(s,p,q){
    p.x=q.x;p.y=q.y;p.z=q.z;p.a=s.yaw;
    p.vx=p.vy=p.vz=p.speed=0;p.air=false
}
const ease=(a,b,f,dt)=>blend(a,b,1-Math.exp(-f*dt));
function swivel(g,s,p,dt,goal){
    const lag=p.fork?1:.51;
    let x=(+g.down('d')- +g.down('a'))*dt*.688*lag+s.dragX;
    let y=(+g.down('w')- +g.down('s'))*dt*.652*lag+s.dragY;
    s.dragX=s.dragY=0;
    // With assistance disabled, blue ribbons still indicate the moving lead.
    // Inputs are less sensitive in the last degree and a half.
    if(!s.assist&&s.tier>0){
       const bias=twist(s.yaw,goal.a),diff=goal.pitch-s.pitch;
       if(s.tier===1)s.yaw=goal.a;
       else{
          s.yaw+=x*(abs(bias)<.026&&abs(x)<.062?.486:1);
          if(abs(x)<.0001&&abs(bias)<.023)s.yaw+=bias*(1-Math.exp(-dt*11));
          s.yaw=s.ref+limit(twist(s.ref,s.yaw),-.391,.391)
       }
       s.pitch=limit(s.pitch+y*(abs(diff)<.026&&abs(y)<.062?.52:1),-.173,.607);
       if(abs(y)<.0001&&abs(diff)<.024)s.pitch=ease(s.pitch,goal.pitch,12,dt)
    }else{s.yaw=goal.a;s.pitch=goal.pitch}
    p.a=s.yaw;
    s.dx=twist(s.yaw,goal.a);s.dy=goal.pitch-s.pitch
}
function tension(g,s,p,h,dt,goal,gear){
   h.age+=dt;
   s.age+=dt;
   let u=s.age%1.016,c=full(u/.363),relax=full((u-.575)/.441);
   h.sweet=u>=.363&&u<.562;
   h.power=(2-c)*c*(1-ramp(relax)*.876);
   h.pitch=s.pitch;h.ux=sin(s.yaw);h.uz=-cos(s.yaw);
   let now=traced(p,s.net,s.t,h,gear);
   s.pulse=u;s.now=now;s.pull=goal;
   s.lock=now.distance<=s.ring;
   h.warning=h.power>.946&&!s.lock;
   // A compact solution shown at full tension while the actual dashed
   // ballistic path moves with the drawn string.
   s.ideal=throughSky(p,s.net,s.t,{
      x:goal.speed*sin(s.yaw)*cos(s.pitch),z:-goal.speed*cos(s.yaw)*cos(s.pitch),y:6.12+goal.speed*sin(s.pitch)
   })
}
function caught(s,p,hit){
   // Store the real pose. Conservation of horizontal momentum gives the
   // curved approach into the catch net and the arc of a failed return.
   s.phase=hit?'catch':'return';s.age=0;
   s.dockTime=hit?.484:.98;
   s.from={x:p.x,y:p.y,z:p.z,a:p.a,vx:p.vx,vy:p.vy,vz:p.vz};
   s.final=hit?s.net:s.station;
   if(hit){
      s.combo++;s.best=max(s.best,s.combo);s.wait=1.12
   }else{
      s.errors++;s.combo=0;s.failed=1.563;
      p.burst=.26
   }
}
function launch(g,o,s,p,h){
   const v=s.now;
   s.age=0;s.drives++;s.phase='air';
   s.isSweet=h.sweet;
   g.fly.courier.fire();
   if(s.isSweet)s.peaks++;
   s.canCatch=v.distance<=s.ring;
   s.airtime=s.canCatch?v.age:min(v.age*.862,.789);
   s.accurate=s.canCatch&&v.distance<=s.ring*.446;
   s.time=v.age;s.gap=v.distance;
   s.speed=p.speed;
   s.from={x:p.x,y:p.y,z:p.z,a:p.a,v:{x:p.vx,y:p.vy,z:p.vz}};
   s.past=v;
   s.last={miss:!s.canCatch,center:s.accurate,peak:s.isSweet,dy:v.dy,side:v.side};
   s.pull=null
}
function soar(g,o,s,p,dt,ping){
    s.age=min(s.airtime,s.age+dt);
    let u=s.age,r=s.from,v=r.v,q=s.net;
    let now=dart(q,u,r.x,r.y,r.z,v);
    p.x=now.x;p.y=now.y;p.z=now.z;
    p.vx=v.x+q.breeze*cos(q.a)*u;p.vz=v.z+q.breeze*sin(q.a)*u;p.vy=v.y-gForce*u;
    // The silk receiving net gathers a valid shot above the hull. Begin
    // flexing it well before contact so tangential catches never cross a wing.
    if(s.canCatch){
       const left=s.airtime-u;
       if(left<.562){
           let f=ramp(1-left/.562),a=roost(q,s.t);
           p.x=blend(p.x,a.x-sin(q.a)*left*(p.vx*sin(q.a)-p.vz*cos(q.a)),f);
           p.z=blend(p.z,a.z+cos(q.a)*left*(p.vx*sin(q.a)-p.vz*cos(q.a)),f);
           p.y=blend(p.y,a.y+.383+left*6.77,f);
           p.vy=blend(p.vy,-6.77,f)
       }
    }else if(u<.342){
       p.y=max(p.y,r.y+.83*sin(PI*u/.342)-.222)
    }
    p.speed=hypot(p.vx,p.vz);p.a=Math.atan2(p.vx,-p.vz);p.air=true;
    p.bank=.133*sin(s.age*3.65)+.069*q.breeze;
    p.shot=max(.371,min(.82,s.airtime-s.age+.197));
    if(s.age+1e-6>=s.airtime){
       if(s.canCatch){
           if(s.accurate)o.centers++;
           if(s.isSweet&&s.accurate)s.pure++;
           if(o.versus&&o.versus.marks[o.index]!=null){
              o.delta=o.t+dt-o.versus.marks[o.index];o.splitAt=o.t+dt
           }
           o.camera?.pass(o.t+dt);o.index++;
           g.fly.score(s.accurate&&s.isSweet?'金弦落印':s.accurate?'正中风铃':'踏上纸鸢',s.isSweet?237:105);
           ping(s.now.destination)
       }else{
           g.vibrate?.(.117,.326);g.sound.fx('drawbow',.37);o.hit++
       }
       caught(s,p,s.canCatch);
       p.shot=.42
    }
}
function settle(g,j,o,s,p,dt,gear){
    let hit=s.phase==='catch';
    s.age+=dt;
    let f=s.from,a=roost(s.final,s.t),u=full(s.age/s.dockTime);
    let v=ramp(u),z=s.dockTime*u*(1-u)*(1-u)*(hit?.69:.46);
    const ax=blend(f.x,a.x,v)+f.vx*z,az=blend(f.z,a.z,v)+f.vz*z;
    const ay=blend(f.y,a.y,v)+f.vy*z*.53+(hit?1.186:6.43)*sin(u*PI);
    const next=j.points[o.index],b=next?heading(a,roost(next,s.t+.4)):s.final.a;
    p.vx=(ax-p.x)/dt;p.vz=(az-p.z)/dt;p.vy=(ay-p.y)/dt;
    p.x=ax;p.y=hit?ay:max(ay,blend(f.y,a.y,v)+6.43*sin(u*PI));p.z=az;p.speed=hypot(p.vx,p.vz);
    p.a=f.a+twist(f.a,b)*v;p.bank=twist(f.a,b)*.218*sin(u*PI);
    if(u<1)return;
    pad(s,j,o.index,s.t,p,gear);p.landing=.22;
    if(hit&&!next){s.phase='end';s.done=true;return}
    s.blocked=!s.assist&&drawing(g)
}
export function mailTick(g,j,o,dt,ping){
    let p=g.p,s=o.cloud,gear=g.book.save.parts,rig=g.fly.courier;
    if(s.done)return;
    s.t=o.t+dt;
    s.wait=max(0,s.wait-dt);s.failed=max(0,s.failed-dt);
    if(s.phase==='air')soar(g,o,s,p,dt,ping);
    else if(s.phase==='catch'||s.phase==='return')settle(g,j,o,s,p,dt,gear);
    else{
        let down=drawing(g),node=roost(s.station,s.t);
        if(!down)s.blocked=false;
        stage(s,p,node);
        if(down&&!s.blocked&&s.phase==='pad'){
            let h=rig.start();h.relay=true;
            s.phase='draw';s.age=0;s.now=null;s.failed=0;
        }
        let h=p.fork;
        let leadPoint=lead(p,s.net,s.t,gear);
        swivel(g,s,p,dt,leadPoint);
        if(h){
           if(g.down('c')){
              g.fly.cancelFork();s.phase='pad';s.blocked=true;s.lock=false
           }else{
              let old=h.sweet;
              tension(g,s,p,h,dt,leadPoint,gear);
              if(!old&&h.sweet)g.vibrate?.(.071,.39);
              if(!down&&h.age>.066||s.assist&&s.pulse>=.418&&s.pulse<.538)launch(g,o,s,p,h)
           }
        }else if(s.phase==='draw'){s.phase='pad';s.blocked=true}
    }
    if(s.phase!=='air')p.air=s.phase==='catch'||s.phase==='return';
    rig.show(dt)
}
