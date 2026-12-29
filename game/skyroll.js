// R-16 long-travel suspension. A preload raises the initial vertical speed,
// then the car follows the ordinary chassis integrator until road contact.
import {surface} from './topo';
import {vehicleFloor} from './chassis';
import {tideGate} from './tidegate';
const {abs,sin,cos,max,min,PI,hypot,sqrt,round,exp}=Math;
const limit=(n,l=0,h=1)=>min(h,max(l,n)),ease=n=>(n=limit(n),n*n*(3-2*n));
export const hills=[
    {name:'机场跑道',x:-287,z:-36,lead:37.75,dir:1},
    {name:'货场上空',x:533,z:697,lead:36.43,dir:-1},
    {name:'江南风口',x:-301,z:-403,lead:38,dir:1}
];
const distance=(q,p)=>(p.x-q.x)*q.ux+(p.z-q.z)*q.uz;
const side=(q,p)=>-(p.x-q.x)*q.uz+(p.z-q.z)*q.ux;
const from=(q,v,u=0)=>({x:q.x+q.ux*v-q.uz*u,z:q.z+q.uz*v+q.ux*u});
function landingTime(p,dt=0){
    const v=p.jump.vy-10.8*dt,h=vehicleFloor(p),dx=sin(p.a-p.slip)*p.speed,dz=-cos(p.a-p.slip)*p.speed;
    // Account for sloped ground on the north bank. Use the same gravity as
    // stepSuspension. Correct the expected touchdown while steering in air.
    let t=(v+sqrt(v*v+43.2*max(0,h-.018)))/21.6;
    for(let j=0;j<2;j++){
       const road=max(.015,surface({x:p.x+t*dx,z:p.z+t*dz}));
       const next=(v+sqrt(v*v+43.2*max(0,h-road)))/21.6;
       t=t*.18+next*.82
    }
    return max(0,t)
}
export function skyRoll(g,energy){
   const s={},marks=()=>g.book.save.tideMarks,stamps=()=>marks().filter(a=>a>=2).length;
   const ramps=hills.map(v=>g.world.ramps.find(r=>hypot(r.x-v.x,r.z-v.z)<1.8));
   let gate;
   function reset(){
      if(s.car)s.car.mesh.userData.travel?.();
      Object.assign(s,{car:null,route:-1,ramp:null,armed:false,auto:false,take:null,pressure:0,ride:0,compression:0,
         rebound:0,sink:0,angle:0,view:0,hit:false,warning:0,result:null,warm:0,flair:0,dir:1,
         paint:null,wrap:0,range:0,push:0,best:false,halt:0,pending:0});
      gate?.off()
   }
   reset();
   const can=()=>g.active&&!g.onFoot&&g.p.style===8&&!g.d?.run&&!g.heat&&!g.turns?.s;
   const lesson=()=>s.route>=0&&s.car===g.p&&can();
   const success=()=>s.result?.rank===2;
   function begin(i,paint,wrap){
      const k=ramps[i],course=hills[i];
      if(!k)return false;
      const q=from(k,-course.lead);
      g.clear();g.resetCops();g.gotoCar(q.x,.12,q.z,k.a,8,paint);
      const p=g.car;
      p.mesh.userData.dress(wrap);
      Object.assign(s,{car:p,route:i,ramp:k,armed:false,paint,wrap,dir:course.dir,range:course.lead+k.d*.5});
      g.cityLife.clear(k,128);
      gate||=tideGate(g.scene);
      gate.set(k,i);g.d.refresh(0,true);g.snap();return true
   }
   function leave(){
      reset();g.toast('已结束试跳　·　继续自由驾驶',1.471)
   }
   function cycle(step=0){
      if(lesson())return begin((s.route+step+3)%3,s.paint,s.wrap);
      return false
   }
   function charge(){
      const p=g.p;
      if(lesson()&&s.result){cycle(success()?1:0);return}
      if(s.take){
         const a=s.take;
         if(a.locked)return;
         if(a.hot){
            a.locked=true;a.precision=1-abs(a.u-(a.from+a.to)*.5)*2/(a.to-a.from);
            g.sound.fx('latch',.75);g.vibrate(.081,.344)
         }else if(a.u<a.from){
            s.warning=.28;g.sound.fx('ratchet',.266)
         }else s.warning=.18;
         return
      }
      if(p.jump){g.toast('在冲上跳台前先预压',1.1);return}
      if(s.car!==p){reset();s.car=p}
      if(s.armed){
         s.armed=s.auto=false;s.warm=0;
         g.sound.fx('ratchet',.15);return
      }
      s.armed=true;s.warm=14;s.result=null;s.hit=false;
      if(lesson())s.auto=true;
      g.sound.fx('ratchet',.486);g.vibrate(.077,.214)
   }
   function key(k){
      if(!can())return false;
      if(k==='b'){charge();return true}
      if(lesson()){
         if(k==='g')return cycle(0);
         if(k==='t')return cycle(1);
         if(k==='r'){reset();return false}
         if(k==='q'||k==='c'){if(!s.take)leave();else return true}
      }
      return !!s.take&&(k==='e'||k==='f'||k==='q'||k==='c'||k===' ')
   }
   function prep(c,ds,brake,input){
      if(!can()){
         if(s.car)reset();
         return false
      }
      if(s.car!==c){reset();s.car=c}
      if(s.route>=0&&s.ramp){
         let k=s.ramp,d=distance(k,c);
         s.range=k.d*.5-d;
         if(!s.take&&(abs(side(k,c))>15||d>192||d< -78)){leave();return false}
         if(s.auto&&(brake||abs(input)>.166))s.auto=false;
         if(!s.take&&!s.result&&!c.jump&&d>k.d*.5+1.8){
            s.auto=s.armed=false;s.result={rank:-1,dist:0};s.halt=.91
         }
         if(s.halt>0){
            if(g.down('w')||brake)s.halt=0;
            else{
               c.speed=max(0,c.speed-ds*33.44);
               if(!c.speed)s.halt=0
            }
         }
      }
      if(!s.take){
         if(s.armed&&((s.warm-=ds)<0||brake)){
            s.armed=false;s.auto=false
         }
         s.pressure+=((s.armed?1:0)-s.pressure)*(1-exp(-9.7*ds));
         if(!s.armed&&s.warm<0)s.warm=0
      }
      return !!s.auto&&!s.result&&!brake
   }
   function launch(lastRamp){
      let c=g.p;
      if(!can()||c!==s.car||!c.jump)return;
      if(!s.armed||s.pressure<.048){s.auto=false;s.armed=false;return}
      c.jump.vy+=2.556*s.pressure;
      let span=landingTime(c);
      if(span<.702){s.armed=s.auto=false;return}
      const right=g.down('d')||c.steer>.29,left=g.down('a')||c.steer<-.29;
      const size=limit((g.book.save.settings.assist-1)*.028+(g.book.save.settings.touch&&!g.controls().pad?.033:0),-.044,.061);
      const direction=left?-1:right?1:s.dir;
      s.armed=false;s.warning=0;s.push=.661;
      s.take={span,dir:direction,from:.467-size,to:.731+size,hot:false,locked:false,precision:0,u:0,dist:0,alt:vehicleFloor(c),
         startX:c.x,startZ:c.z,site:ramps.indexOf(lastRamp)};
      s.pending=0;g.vibrate(.19,.344);g.sound.fx('dash',.569);
      if(lesson())gate.launch(c,span);
   }
   function award(a,d){
      let stat=g.book.save.stats;
      let points=round(d*8+a.alt*4+320+(a.locked?275+185*a.precision:0));
      let i=lesson()?s.route:a.site;
      const rank=s.hit||d<=7?-1:a.locked?2:1;
      const old=i>=0?marks()[i]:0;
      let fresh=false;
      if(rank>0&&d>7){
         stat.roll16++;if(a.locked)stat.gold16++;
         s.best=points>stat.crest16;
         stat.crest16=max(stat.crest16,points);
         if(i>=0&&rank>old){
            marks()[i]=rank;const paid=rank-old;
            g.book.reward(106*paid,43*paid);fresh=true
         }
         if(rank===2){energy(.34);s.flair=1.13}
         g.vibrate(.198,rank===2?.56:.231);
         g.book.mark();g.d.unlock();g.book.persist()
      }
      s.result={rank,dist:d,points:rank<1?0:points,record:s.best&&rank>0,fresh,unlock:fresh&&rank===2&&stamps()===3};
      s.halt=s.auto?1:0;s.auto=false;
      s.pending=lesson()?5.6:3.211;
      if(lesson())gate.finish(s.result);
      if(rank===2)g.sound.fx('tune',.606)
   }
   function level(c,n){
      // As the suspension extends for landing, match the deck slope under
      // each axle. Vehicle pitch used for taking off is no longer the slope.
      const x=sin(c.a),z=-cos(c.a),at=(u,v)=>max(.015,surface({x:c.x+x*u-z*v,z:c.z+z*u+x*v}));
      const pitch=Math.atan((at(1.397,0)-at(-1.397,0))/2.794);
      const roll=Math.atan((at(0,1.035)-at(0,-1.035))/2.07);
      c.basePitch+=(pitch-c.basePitch)*n;c.baseRoll+=(roll-c.baseRoll)*n
   }
   function step(c,ds,hadJump,oldVy){
      if(!can()){
         if(s.car)reset();
         return
      }
      if(c!==s.car)return;
      const a=s.take,j=c.jump;
      s.warning=max(0,s.warning-ds);s.push=max(0,s.push-ds);s.flair=max(0,s.flair-ds);
      if(s.pending>0){
         s.pending=max(0,s.pending-ds);
         if(!s.pending&&!lesson())s.result=null
      }
      if(hadJump&&!j){
         s.rebound=-min(1.41,abs(oldVy)*.091);s.compression=-.017;
         if(a&&!c.ramp&&!c.deck)level(c,1);
         s.sink=0;
         if(a){
            const d=hypot(c.x-a.startX,c.z-a.startZ);
            award(a,d);s.take=null;s.angle=0
         }else if(lesson()&&!s.result){
            s.result={rank:0,dist:0};s.auto=false;s.armed=false;s.pending=7;gate.off()
         }
      }
      if(a&&j){
         let span=landingTime(c,ds)+j.t;
         if(abs(a.span-span)<.321||a.u<.4)a.span+=(span-a.span)*(1-exp(-ds*5.47));
         a.u=limit(j.t/a.span);
         a.dist=hypot(c.x-a.startX,c.z-a.startZ);a.alt=max(a.alt,vehicleFloor(c));
         a.hot=!a.locked&&a.u>=a.from&&a.u<=a.to;
         let u=ease((a.u-.019)/.89);
         s.angle=-a.dir*tau*u;
         if(a.locked&&u<1)s.angle+=sin(u*PI)*.126*a.dir;
         s.pressure*=exp(-18*ds);
         if(a.u>.719)level(c,ease((a.u-.719)/.268))
      }
      if(!j&&!a)s.angle=0;
      s.sink+=((j?.096:0)-s.sink)*(1-exp(-ds*(j?15:33)));
      if(a&&j&&a.u>.856)s.sink*=ease((1-a.u)/.14);
      s.rebound+=(-213*s.compression-13.67*s.rebound)*ds;
      s.compression=limit(s.compression+s.rebound*ds,-.119,.071);
      s.ride=s.compression-.068*s.pressure;
      s.view+=((s.take?1:0)-s.view)*(1-exp(-ds*(s.take?6.61:4.84)));
      if(s.view<.001)s.view=0;
      if(lesson())gate.frame(s,c,g.time);
   }
   function pose(c){
      if(s.car!==c)return;
      c.mesh.userData.travel?.(s.angle,s.ride,s.sink,c.jump?0:c.pitch||0,c.jump?0:c.tilt||0)
   }
   function rate(){
      const a=s.take;if(!a)return 1;
      return 1-.385*ease(a.u*4)*ease((1-a.u)*4)
   }
   return {s,can,lesson,reset,key,begin,prep,step,launch,pose,rate,stamps,get active(){return !!s.take}}
}
const tau=PI*2;
