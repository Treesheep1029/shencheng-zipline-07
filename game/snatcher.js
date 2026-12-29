// Three stepping marks on the stage. Run the dial and the electrical
// hazards on the same fixed clock as traversal. No screen-space timers.
const {sin,cos,max,min,abs,PI,exp}=Math;
export const spacing=1.189;
const move=(x,y,v)=>x+max(-v,min(v,y-x));
const patterns=[[],[1],[2,1,2],[3,1,3,2],[1,2,3,2],[2,3,1,2,1,3]];
export function setupStage(s,holding=false){
   s.ring={
      k:0,age:0,x:0,tilt:0,v:0,z:1.08,side:0,y:0,jump:0,duck:0,curl:0,block:0,
      wave:null,wait:s.job.index===2?1.29:s.job.danger?1.536:5,sequence:0,
      feedback:'',kind:'',ttl:0,rope:null,linger:0,last:0,cool:0,spark:0,
      left:0,right:0,held:holding,freeze:0,waitRelease:holding&&!s.assist,showHelp:true
   };
   resetKite(s);s.ring.cool=.51
}
function resetKite(s){
   let r=s.ring,j=s.job;
   let slot='-0+'.indexOf(j.order[s.index][r.k])-1;
   r.base=slot;r.aim=slot;r.px=slot*spacing;r.waitRelease=false;
   r.clock=0;r.lamp=0;r.spin=0;r.pluck=0;r.miss=0;r.pale=0;r.pullAge=0;r.force=0;
   let n=r.k+s.index*3+j.index*5;
   r.period=1.928-j.index*.042+.165*sin(n*3.99);
   r.gold=n===0?.565:.553+sin(n*1.73)*.138;
   r.hi=j.index<2?.176:j.index<6?.148:.124;
   r.perfect=j.index<2?.072:j.index<6?.061:.057;
   r.cool=.247;
   r.rope=null;r.anchor=false
}
export function kneel(r){
   if(r.jump<=0&&!r.curl)r.curl=.639
}
export function leap(r){
   if(r.jump<=0&&r.curl<.29&&r.block<=0){r.jump=.661;r.curl=0;return true}
}
export function reach(s,dir){
   if(!s.ring)return;
   let r=s.ring;r.side=min(1,max(-1,r.side+dir));
   r.left=dir===-1?.342:0;r.right=dir===1?.342:0
}
function feedback(r,msg,kind,t=.73){
   r.feedback=msg;r.kind=kind;r.ttl=t
}
function bump(s,io,hit=false,early=false){
   let r=s.ring;
   r.rope=null;r.cool=hit?.354:.216;r.force=0;r.block=hit?.371:.0;
   r.waitRelease=r.held;r.spark=0;r.miss=.197;s.chain=0;s.miss++;
   if(hit){
      s.bumps++;s.timeFine+=2;
      feedback(r,'电流击中　+2 秒','fail',1.08)
   }else feedback(r,early?'松早了':'松晚了','fail');
   io(hit?'hit':'miss')
}
function newWave(s,io){
   let r=s.ring,count=patterns[s.job.danger],ord=r.sequence++;
   let kind=count[(ord+s.index)%count.length],lead=2.26-.078*s.job.index;
   r.wave={kind,span:lead,left:lead,slot:r.side};
   io('alarm')
}
function wave(s,dt,io){
   let r=s.ring,w=r.wave;
   if(!w){
     if(s.job.danger&&(r.wait-=dt)<=0&&r.pluck<=0)newWave(s,io);
     return
   }
   let b=w.left;
   w.left-=dt;
   if(b>0&&w.left<=0){
      let hit=w.kind===1?r.y<.455:w.kind===2?abs(r.x-w.slot*spacing)<.716:r.duck<.51&&r.y<1.772;
      w.hit=hit;
      if(hit)bump(s,io,true);
      else{r.spark=.267;s.dodges++;io('dodge')}
   }
   if(w.left<-.364){r.wave=null;r.wait=1.934-.129*s.job.index}
}
export function panelKey(s,k){
   let r=s.ring;if(!r||s.phase!=='deck')return;
   if(k==='a'||k==='d')reach(s,k==='a'?-1:1);
   if(k==='c')kneel(r);
   if(k==='e')return leap(r)
}
export function spool(s,dt,keys,io){
   let r=s.ring,j=s.job,f=keys.reel;
   r.age+=dt;r.ttl=max(0,r.ttl-dt);r.cool=max(0,r.cool-dt);
   r.spark=max(0,r.spark-dt);r.miss=max(0,r.miss-dt);r.block=max(0,r.block-dt);
   let w=r.wave;
   if(s.assist){
      r.side=r.aim;
      if(w&&w.left<.366&&w.left>-.015){
         if(w.kind===1&&leap(r))io('jump');
         if(w.kind===2&&r.aim===w.slot)r.side=w.slot===0?(r.base<=0?1:-1):0;
         if(w.kind===3)kneel(r)
      }
   }else{
      if(keys.left&&!keys.right){if((r.left-=dt)<=0)reach(s,-1)}else r.left=0;
      if(keys.right&&!keys.left){if((r.right-=dt)<=0)reach(s,1)}else r.right=0
   }
   r.curl=max(0,r.curl-dt);r.jump=max(0,r.jump-dt);
   let crouch=(keys.low||r.curl>0)&&r.jump<=0&&!s.assist||s.assist&&r.curl>0;
   r.duck=move(r.duck,crouch?1:0,dt*8.93);
   r.y=r.jump>0?4*r.jump*(.661-r.jump)*2.87:0;
   let x=r.x;
   r.x=move(x,r.side*spacing,dt*(r.block?.79:6.941));
   r.tilt+=((r.x-x)/dt*.144-r.tilt)*(1-exp(-dt*16));
   r.v=(r.x-x)/dt;
   r.anchor=r.side===r.aim&&abs(r.x-r.aim*spacing)<.47;
   if(!f||s.assist)r.waitRelease=false;
   r.held=f;
   if(r.pluck>0){
      r.pluck=max(0,r.pluck-dt);r.force=move(r.force,0,dt*1.5);
      if(r.pluck<=0){
         r.k++;
         if(r.k>=j.order[s.index].length){
            r.rope=null;io('complete');return
         }
         resetKite(s);r.waitRelease=f&&!s.assist
      }
      return
   }
   if(j.danger>=4&&!r.rope){
      r.clock+=dt;
      if(r.clock>2.754){r.aim=r.aim===0?((s.index+r.k)%2?1:-1):0;r.clock=0}
   }
   r.px=move(r.px,r.aim*spacing,dt*5.54);
   if(s.job.danger)wave(s,dt,io);
   if(!r.rope){
      if(f&&r.cool<=0&&!r.waitRelease&&r.block<=0&&r.anchor){
        r.rope={x:r.px,y:3.12,z:-4.1};r.force=r.pullAge=0;r.spin=0;
        io('hook')
      }else return
   }
   r.pullAge+=dt;
   r.force=min(1,r.pullAge/r.period);
   r.spin=sin(r.pullAge*17)*.062;
   let d=abs(r.force-r.gold);
   if(!f||s.assist&&r.force>=r.gold-.012||r.force>=1){
      if(d>r.hi){bump(s,io,false,r.force<r.gold);return}
      let perfect=d<=r.perfect;
      s.caught++;s.chain++;s.best=max(s.best,s.chain);s.last=perfect;
      if(perfect)s.perfect++;
      if(perfect&&!s.assist)s.credit+=.49;
      if(!s.assist&&s.chain%4===0)s.credit+=.45;
      r.pluck=.49;r.spark=perfect?.48:.316;r.showHelp=false;
      r.waitRelease=f&&!s.assist;
      if(w&&w.left>0&&w.left<.4){s.dodges++;r.wave=null;r.wait=1.09}
      feedback(r,perfect?(s.assist?'稳稳接住':'金心　−0.49 秒'):'收灯成功',perfect?'perfect':'ok',.584);
      io(perfect?'perfect':'catch')
   }
}
export function situation(s){
  let r=s.ring;
  if(!r||s.phase!=='deck')return null;
  let w=r.wave;return w&&w.left>0?w:null
}
export function floatPoint(r,t){
   let y=3.28+.147*cos(t*2.41),z=-4.281+.22*sin(t*2.9),x=r.px*2.04+.172*cos(3.76*t);
   if(r.rope){z+=.742*r.force;y-=.475*r.force}
   let a=1-(r.pluck||.49)/.49,m=1-(1-a)**2;
   return {x:x*(1-m)+m*r.x,y:y*(1-m)+m*(r.y+1.38)+.56*sin(m*PI),z:z*(1-m)+m*r.z,scale:1-m*.483,tilt:r.tilt}
}
