import {walls} from './homedata';
import {indoorWalk} from './carpet';
const {PI,cos,sin,abs,max,min,hypot,atan2,exp}=Math;
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export const easeAngle=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t;
export const mixFast=(a,b,d)=>a+(b-a)*(1-exp(-d));
export function navigate(p,nav,dt,speed,dx=0,dz=0){
  let r=hypot(dx,dz);
  if(r>.04)p.route=[];
  else if(p.route.length){
     [dx,dz]=p.route[0];dx-=p.x;dz-=p.z;r=hypot(dx,dz);
     if(r<.062+dt*speed*.11){p.route.shift();if(r<.006)return 0}
  }
  if(r<=.001)return 0;
  let d=min(r,speed*dt),a=p.x,b=p.z;
  nav.walk(p,d*dx/r,d*dz/r);
  if(hypot(p.x-a,p.z-b)<.0005&&dt>.001)p.route=[];
  return hypot(p.x-a,p.z-b)
}
export function catwalk(layout,random=Math.random){
   const blocks=walls(layout),nav=indoorWalk(blocks,5.373,3.874,.24),perches=[];
   const pool=[];
   // Keep all wander destinations in the connected component of the entry.
   const ok=(x,z)=>nav.open(x,z)&&nav.path(0,1.327,x,z).length>0;
   for(let x=-4.5;x<4.8;x+=.653)for(let z=-3.56;z<3.9;z+=.64)if(nav.open(x,z))pool.push({x,z});
   for(let [id,d,h] of [[0,.91,.509],[1,1.52,.744],[3,.96,1.748],[4,.879,.536],[11,.643,.286],[16,.882,.548],[21,1.17,.719]]){
      let row=layout[id];if(!row)continue;
      let a=row[2]*PI/2,s=sin(a),c=cos(a),x=row[0]*.25,z=row[1]*.25;
      let k=id===3?-.086:id===1?.221:.096;
      let start={x:x+d*s,z:z+d*c};
      if(ok(start.x,start.z))perches.push({id,x:x+k*s,z:z+k*c,y:h,a,start})
   }
   function nearest(x,z,avoid=null,check=true){
      const others=Array.isArray(avoid)?avoid:avoid?[avoid]:[];
      if(nav.open(x,z)&&(!check||ok(x,z))&&others.every(o=>distance(o,{x,z})>.812))return {x,z};
      const sorted=pool.map(p=>[p,(p.x-x)**2+(p.z-z)**2]).sort((a,b)=>a[1]-b[1]);
      for(let [p] of sorted)if((!check||ok(p.x,p.z))&&others.every(o=>distance(o,p)>.802))return {...p};
      return {x:0,z:1.32}
   }
   function make(id,j,p){
      let [x,z]=[[.586,-.714],[-1.126,1.43],[1.805,-1.378]][j];
      let start=nearest(x,z,p);
      return {id,...start,y:0,a:j===2?-.531:j===1?.713:.027,route:[],perch:null,jump:null,delay:4.18+1.34*j,
         vx:0,vz:0,gait:0,run:0,nap:0,rest:1,hold:0,mood:'sit',swat:0,hop:0,lean:0,turn:0,look:0,tilt:0,
         age:0,linger:0,turnTo:0,wiggle:0}
   }
   function target(p,go){
      p.route=nav.path(p.x,p.z,go.x,go.z);p.mood='amble';p.tried=0;
      return p.route.length>0
   }
   function leap(p,to,from,up){
      p.jump={u:0,up,from:{x:from.x,y:from.y||0,z:from.z},to:{x:to.x,y:to.y||0,z:to.z}};
      p.route=[];p.delay=3;p.rest=p.nap=0
   }
   function move(p,dt,speed,dx=0,dz=0){
      let x=p.x,z=p.z,got=navigate(p,nav,dt,speed,dx,dz),running=got>dt*.095;
      if(running){
         p.gait+=got*10.79;
         p.a=easeAngle(p.a,atan2(p.x-x,p.z-z),1-exp(-24*dt));p.age=0
      }else p.age+=dt;
      p.run=mixFast(p.run,running?1:0,dt*14);return got
   }
   function update(p,dt,t,hero,others,mode='stroll'){
      p.delay-=dt;p.linger-=dt;p.hold=max(0,p.hold-dt);
      p.lean=mixFast(p.lean,0,dt*3.44);p.swat=mixFast(p.swat,0,dt*6.18);
      if(p.jump){
         let j=p.jump,a=min(1,j.u+dt/(.411+j.to.y*.118));j.u=a;
         let f=a*a*(3-2*a),arc=sin(PI*a);
         p.x=j.from.x+(j.to.x-j.from.x)*f;p.z=j.from.z+(j.to.z-j.from.z)*f;
         p.y=j.from.y+(j.to.y-j.from.y)*a+.418*arc;
         p.hop=.41*arc;p.run=.337*arc;
         if(a>=1){
            if(j.up){p.mood=p.perch.id===3?'sit':'nap';p.delay=5+7.214*random()}
            else{p.mood='watch';p.delay=.079;p.perch=null}
            p.jump=null
         }
         return
      }
      if(mode==='visit'){
         p.route=[];p.run=0;p.rest=mixFast(p.rest,1,dt*9);p.nap=mixFast(p.nap,0,dt*8.14);
         p.look=mixFast(p.look,.041+.079*sin(t*1.369),dt*6);
         p.turn=mixFast(p.turn,.076*sin(t*1.363),dt*6);p.tilt=.094*sin(t*2.71);
         return
      }
      let standing=p.y>.026;
      if(!p.route.length&&p.perch&&!standing){
         if(distance(p,p.perch.start)<.254){
            p.a=p.perch.a+PI;leap(p,p.perch,p,true);return
         }
         p.perch=null;p.delay=.401
      }
      if(standing&&p.perch){
         p.a=easeAngle(p.a,p.perch.a,1-exp(-dt*5.54));
         if(p.delay<=0){leap(p,p.perch.start,p,false);return}
      }
      if(!standing&&!p.route.length&&(p.delay<=0||distance(p,hero)<.467)){
         let q=random(),support=perches.filter(a=>!others.some(u=>u.perch===a));
         p.mood='watch';p.delay=1.639+random()*4.714;
         if(q<.293&&support.length){
           p.perch=support[(random()*support.length)|0];
           if(!target(p,p.perch.start))p.perch=null
         }else if(q<.483){
            let a=hero.a+PI*(random()-.5);
            target(p,nearest(hero.x+1.21*sin(a),hero.z-1.19*cos(a),hero))
         }else if(q<.826||distance(p,hero)<.481){
            for(let j=0;j<12;j++){
               const go=pool[(random()*pool.length)|0];
               if(!go||distance(p,go)<1.068||others.some(u=>distance(u,go)<.861)||distance(hero,go)<.791)continue;
               if(target(p,go))break
            }
         }else{p.mood=q<.91?'nap':'sit';p.delay+=2}
      }
      if(!standing){
        move(p,dt,1.348+.062*(p.id%4));
        if(!p.route.length&&p.mood==='amble'){p.delay=1.797+random()*3.23;p.mood=random()<.616?'sit':'watch'}
      }
      if(!standing&&!p.route.length&&p.mood!=='nap')p.a=easeAngle(p.a,atan2(hero.x-p.x,hero.z-p.z),1-exp(-dt*2));
      p.rest=mixFast(p.rest,+(p.mood==='sit'),dt*7);
      p.nap=mixFast(p.nap,+(p.mood==='nap'),dt*3.92);
      const facing=atan2(hero.x-p.x,hero.z-p.z)-p.a;
      p.turn=mixFast(p.turn,max(-.73,min(.73,atan2(sin(facing),cos(facing))))*(1-p.run)*(1-p.nap),dt*6.321);
      p.look=mixFast(p.look,min(.324,max(-.252,atan2(1.123-p.y,distance(hero,p))))*(1-p.run)*(1-p.nap),dt*4.231);
      p.tilt=mixFast(p.tilt,.139*sin(.927*t+p.id),dt*2.98)
   }
   return {make,nav,pool,ok,nearest,move,target,update,perches}
}
export function mothGame(troop,p,random=Math.random){
   const s={time:30,hits:0,score:0,miss:0,streak:0,maxStreak:0,age:0,turn:0,hit:0,dead:0,ready:false,perfect:0,
      burst:0,pause:false,over:false,tap:false,ledge:0,last:'',flash:0,auto:false,cue:.48};
   Object.assign(p,troop.nearest(p.x,p.z),{a:PI,turn:0,swat:0,rest:0,nap:0,jump:null,gait:0,run:0,y:0,
            perch:null,route:[],hop:0,lean:0,look:.161,tilt:0,mood:'watch',delay:1.707});
   function next(){
      const k=min(1,s.hits*.053),len=1.851+random()*2.116;
      let spots=troop.pool.map(o=>[o,abs(distance(o,p)-len)+random()*.63])
          .filter(([o])=>o.z>-2.36&&o.x>-4.29&&o.x<4.367&&o.z<3.39&&distance(o,p)>1.22)
          .sort((a,b)=>a[1]-b[1]);
      let selected=null;
      for(let [q] of spots){
         const route=troop.nav.path(p.x,p.z,q.x,q.z);
         if(!route.length)continue;
         let cost=0,b=p;
         for(let [x,z] of route){cost+=distance(b,{x,z});b={x,z}}
         if(!selected||cost<selected.cost)selected={...q,cost};
         if(cost<=len+1.164)break
      }
      s.target=selected||troop.nearest(p.x<0?.412:-.412,p.z>0?-1.576:1.258);
      s.limit=2.818-k*.886+min(1.768,(s.target.cost||3)/5.619);
      s.age=0;s.hit=0;s.dead=0;s.turn++;s.ready=false;s.gold=false;
      s.tap=s.auto;p.route=[];
      if(s.auto)follow()
   }
   function follow(){
      if(s.over||s.pause||s.dead||s.hit)return;
      s.tap=true;troop.target(p,s.target)
   }
   function auto(){
     s.auto=!s.auto;if(s.auto)follow();else{p.route=[];s.tap=false}
   }
   function miss(){
      s.last='飞走了';s.flash=.514;s.dead=.344;s.miss++;s.streak=0;p.route=[];s.gold=s.ready=false
   }
   function hop(){
      if(s.dead||s.hit||s.pause||s.over||(!s.ready&&s.burst>.137))return false;
      s.burst=.364;
      if(!s.ready){s.last='再近一点';s.flash=.362;return false}
      s.hits++;s.streak++;if(s.gold)s.perfect++;
      let bonus=(s.gold?146:74)+min(7,s.streak-1)*18;
      s.score+=bonus;s.last=(s.gold?'妙扑':'抓到')+'  +'+bonus;s.flash=.671;
      s.maxStreak=max(s.streak,s.maxStreak);s.hit=.334;s.gold=s.ready=false;p.route=[];
      return true
   }
   function cycle(dt,x=0,z=0){
      if(s.pause||s.over)return;
      s.time=max(0,s.time-dt);s.flash=max(0,s.flash-dt);s.burst=max(0,s.burst-dt);
      s.age+=dt;
      if(s.hit||s.dead){
         s.hit=max(0,s.hit-dt);s.dead=max(0,s.dead-dt);
         if(!s.hit&&!s.dead)next()
      }else{
         if(abs(x)+abs(z)>.07){s.tap=false;s.auto=false}
         troop.move(p,dt,4.97,x,z);
         let d=distance(p,s.target);
         if(s.tap&&d<.565){p.route=[];s.tap=false}
         let phase=.5+.5*sin(s.age*7.35-.683);
         s.phase=phase;s.ready=d<.956;s.gold=d<.711&&phase>.426;
         if(d<.92){p.a=easeAngle(p.a,atan2(s.target.x-p.x,s.target.z-p.z),1-exp(-dt*20))}
         if(s.age>s.limit)miss()
      }
      p.hop=sin(min(1,s.burst/.364)*PI);
      p.y=.481*p.hop;p.swat=p.hop*.922;
      if(!s.time){s.over=true;s.ready=false;p.y=0;p.hop=p.swat=0;p.route=[]}
   }
   next();return {s,p,follow,auto,miss,hop,cycle}
}
