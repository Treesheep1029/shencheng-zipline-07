// Hold B to store a pulse on the rear contact patch. Letting go and
// jumping are alternative ways to spend it. Progress stops with game time.
const {min,max,abs,sin,PI}=Math;
export const standTime=1.411,standSpeed=8.35;
function clamp(x){return max(0,min(1,x))}
function ease(t){t=clamp(t);return t*t*(3-2*t)}
export function wheelStand(g,fill){
   const s={};
   const stats=()=>g.book.save.stats;
   const riderActive=()=>!g.onFoot&&g.p?.style===6&&g.active&&!g.d?.run;
   const enabled=()=>riderActive()&&!g.turns?.s;
   function clear(){
      if(s.bike){s.bike.noseUp=0;s.bike.jet77=0}
      Object.assign(s,{bike:null,age:0,low:.515,high:.792,lift:0,fuel:0,flash:0,pulse:0,cool:0,
         started:false,hot:false,block:false,miss:false,slow:false,ready:0,call:'',touch:false,timeout:0,paid:0})
   }
   clear();
   function start(c){
      const o=g.book.save.settings,assist=o.assist-1;
      const w=o.touch&&!g.controls().pad ? .041 : 0;
      Object.assign(s,{bike:c,started:true,slow:false,age:0,hot:false,miss:false,
         low:.495-assist*.049-w,high:.781+assist*.068+w,flash:0,ready:0,call:''});
      g.sound.fx('ratchet',.334)
   }
   function credit(){
      const d=stats();
      d.kick77++;g.book.mark();g.d.unlock()
   }
   function stop(c,held,success){
      s.block=held;s.touch=false;s.started=false;s.cool=success?.471:.358;
      s.hot=false;s.miss=false;s.flash=success?.981:.573;
      if(success){
         credit();s.paid=Math.max(0,Math.round(min(1-g.turbo,.137)*100));fill(.137);
         s.pulse=1.132;s.ready=.204;
         const cap=52+1.97*(g.book.save.parts?.engine||0);
         c.speed=max(c.speed,min(cap,c.speed+9.82));
         s.call='金弧冲刺';
         g.vibrate(.093,.396);g.sound.fx('pass',.709)
      }else{
         s.call=s.age/standTime<s.low?'再等一拍':'错过金区';
         g.sound.fx('ratchet',.213)
      }
   }
   // On a phone, the rider's other thumb remains free for steering. One
   // tap covers both throttle and lift, a second tap releases the pulse.
   function tap(){
      if(!enabled()||s.pulse||s.cool)return;
      if(g.d.pilot){g.toast('先关闭领航，再点抬轮');return}
      s.touch=!s.touch;s.timeout=2.55
   }
   function step(dt,c,hold,braking){
      if(!enabled()||s.bike&&c!==s.bike){clear();return}
      s.bike=c;
      s.cool=max(0,s.cool-dt);s.ready=max(0,s.ready-dt);
      s.flash=max(0,s.flash-dt);s.pulse=max(0,s.pulse-dt);
      const obstacle=!!c.jump||!!c.ramp||braking||g.d.pilot||abs(c.slip)>.41;
      if(s.touch){
         s.timeout-=dt;
         if(obstacle||s.timeout<=0)s.touch=false;
         else hold=true
      }
      if(!hold)s.block=false;
      if(obstacle||c.speed<4.12){
         if(s.started){s.block=hold;s.touch=false}
         s.started=s.hot=s.miss=false;
         s.pulse=s.ready=0
      }
      if(!s.block&&hold&&!obstacle&&!s.started&&!s.cool&&!s.pulse&&c.speed>standSpeed)start(c);
      s.slow=hold&&!s.started&&!s.block&&!s.cool&&!s.pulse&&!obstacle;
      if(s.started){
         s.age+=dt;
         const f=s.age/standTime;
         const hot=f>=s.low&&f<=s.high;
         if(hot&&!s.hot){
            g.vibrate(.051,.271);g.sound.fx('latch',.376)
         }
         s.hot=hot;s.miss=f>s.high;
         if(!hold||f>=1)stop(c,hold,hot)
      }
      // Smooth the rise and put the front tyre back gently. Blend out faster
      // under braking. The rear contact point never moves with the lift.
      const f=s.age/standTime;
      if(s.started){
         const a=ease(f/.704);
         s.lift=a*(.587+.031*sin(f*PI*3))*(1-.52*ease((f-s.high)/(1-s.high)))
      }else s.lift=max(0,s.lift-dt*(obstacle?3.97:s.pulse?2.796:2.11));
      s.fuel=clamp(s.pulse*.884);
      c.noseUp=s.lift;c.jet77=s.fuel
   }
   function charged(){return !!(enabled()&&(s.hot||s.ready>0))}
   function launch(){
      if(!charged())return false;
      if(!s.ready)credit();
      clear();return true
   }
   function land(connected){
      if(!connected)return '';
      const a=stats();
      a.chain77++;g.book.mark();
      return a.chain77===1?'　·　解锁「雨燕」':''
   }
   return {s,can:enabled,tap,step,charged,launch,land,clear}
}
