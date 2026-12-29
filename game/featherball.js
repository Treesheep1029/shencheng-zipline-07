// A feather shuttle decelerates throughout its flight. Solve the launch
// velocity for a chosen contact point, then integrate the analytic solution
// (linear air resistance, constant gravity and a small crosswind). The marker
// shows the same trajectory that is checked at the player's toe and hoop.
const {sin,abs,exp,expm1,min,max,round}=Math;
const cap=(v,a=0,b=1)=>min(b,max(a,v)),noop=()=>{};
const foot=.574,k=.94,g=13.77,offset=.541;
const drag=t=>-expm1(-k*t)/k;
export const kicks=['平踢','挑高','快扣'];
export const hues=[0x4eece7,0xffc441,0xfd5970];
const loft=[1.212,1.497,.904];
export function serve(x0,x1,time,wind=0,y=foot){
   const q=drag(time);
   return {x0,x1,y,time,wind,vx:(x1-x0-wind*time)/q+wind,vy:(g/k*time+foot-y)/q-g/k}
}
export function arc(v,t){
   let s=drag(t),d=exp(-k*t);
   return {x:v.x0+(v.vx-v.wind)*s+v.wind*t,y:v.y+(v.vy+g/k)*s-g/k*t,
      vx:(v.vx-v.wind)*d+v.wind,vy:(v.vy+g/k)*d-g/k}
}
function crossing(q){
   let lo=0,hi=q.time;
   for(let k=0;k<20;k++){
      const m=.5*(lo+hi);
      if((arc(q,m).x>0)===(q.x0>0))lo=m;else hi=m
   }
   const spot=arc(q,hi);
   return {...spot,t:hi}
}
function nextArc(s,k,x){
   const end=s.friendX-offset;
   return serve(x,end,loft[k],s.wind*.766)
}
function plan(s){
   const i=s.hits,t=s.level+1,b=s.faults,q=3.27*t+4.711*i+2.17*b;
   let slot=-(2.806+1.433*sin(1.673*i+.936*t+3.361*b));
   if(s.level<2&&i===0)slot=-2.846;
   s.target=slot;
   s.friendX=2.84+1.374*sin(q*.54);
   s.kind=s.level<6?0:s.level<12?(i+t+Math.floor(i/3))%2:(i+t+Math.floor(i/2)+Math.floor(i/3))%3;
   if(s.level>=12&&i%3===2)s.kind=2;
   s.wind=(s.level<4?0:s.level<12?1.6:2.833)*sin(q);
   const gap=abs(s.target-s.me.x);
   const base=s.level<2?1.536:1.45-.0218*s.level;
   s.flight=max(base+.094*sin(q+.43),.865+gap*.157);
   s.range=s.level<3?.718:s.level<10?.601:.521;
   s.window=s.level<3?.306:s.level<9?.27:.225;
   s.hoop=s.level>=6?crossing(nextArc(s,s.kind,s.target+offset)):null;
   s.hot=false;s.glow=0;s.lastGate=null
}
function puppet(x,facing){
   return {x,dx:0,step:0,walk:0,facing,kick:0,kind:0,heel:0,toe:0,smile:0}
}
export function startMatch(level,aid=0){
   let s={level,all:6+Math.floor(level/3),time:0,age:0,phase:'idle',scale:1,throwTime:0,
      me:puppet(-2.846,1),friend:puppet(2.97,-1),aid,used:aid,
      ball:null,feather:{x:2.97-offset,y:foot,vx:0,vy:0},faults:0,hits:0,precise:0,hoops:0,
      row:0,chain:0,best:0,glow:0,perfect:false,answer:null,locked:0,hot:false,early:0,wide:false,
      tally:0,rank:0,done:false,won:false,ready:true,last:'',hush:0,stamp:0};
   plan(s);return s
}
export function setAid(s,i){
   s.aid=cap(i,0,2);s.used=max(s.used,s.aid);
   if(i>1)s.answer=null
}
export function rallyScore(s){
   let gates=s.level<6?s.hits:s.hoops;
   return cap(round((49*s.hits+30*gates+21*s.precise)/s.all-5*s.faults),0,100)
}
function pose(o,type,x){
   o.kick=.373;o.kind=type;o.heel=o.step%1<.5?0:1;o.toe=x;o.smile=.577
}
function prepare(s){
   const target=s.friend;
   s.phase='serve';s.age=0;s.stamp++;
   s.ready=false;s.answer=null;s.hot=false;s.wide=false;
   s.feather={x:target.x-offset,y:foot,vx:0,vy:0}
}
function begin(s,mode,ball){
   s.phase=mode;s.age=0;s.stamp++;s.ball=ball;
   s.feather=arc(ball,0);s.throwTime=ball.time;s.answer=null;s.hot=false;s.wide=false
}
function arrive(s,emit){
   let x=s.friend.x-offset;
   let a=serve(x,s.target+offset,s.flight,s.wind);
   pose(s.friend,s.level%3,x);
   begin(s,'catch',a);s.countdown=a.time;
   emit('return')
}
function volley(s,emit){
   let {me,feather:p,answer:a}=s;
   pose(me,a.kind,p.x);
   s.perfect=abs(a.delta-.108)<=.108&&abs(me.x-s.target)<s.range*.77;
   s.row++;s.best=max(s.row,s.best);
   s.chain=s.perfect?s.chain+1:0;
   s.hits++;if(s.perfect)s.precise++;
   s.shot=a.kind;
   const throwOut=nextArc(s,a.kind,p.x);
   // Measure the actual height on crossing x=0, including any drift.
   s.check=crossing(throwOut);
   begin(s,'send',throwOut);
   s.tally=rallyScore(s);
   s.last=s.perfect?'正中':'接住了';s.hush=.551;
   emit(s.perfect?'bright':'kick')
}
function miss(s,emit){
   s.faults++;s.chain=s.row=0;
   s.phase='down';s.hot=false;s.age=0;
   s.last=s.wide?'离落点太远':s.answer?'再早一点':'没踢到';
   s.drop={...s.feather};
   s.tally=rallyScore(s);s.hush=.874;s.stamp++;
   emit('miss')
}
function readyScore(s,won,emit){
   s.phase='end';s.age=0;s.won=won;s.hot=false;
   s.tally=rallyScore(s);
   s.rank=won?min(3-s.used,s.tally>=90?3:s.tally>=73?2:1):0;
   emit(won?'win':'fail')
}
export function rallyInput(s){
   const dx=s.target-s.me.x;
   return {side:abs(dx)<.078?0:Math.sign(dx),strike:s.phase==='catch'&&s.countdown<=.119&&!s.answer?s.kind:-1}
}
function move(o,dt,side,target){
   const start=o.x;
   let speed=side*4.891;
   if(target!=null){
      const d=target-o.x;
      speed=cap(d*10.3,-4.607,4.607)
   }
   o.dx+=(speed-o.dx)*-expm1(-dt*(side||target!=null?24:33.2));
   o.x=cap(o.x+dt*o.dx,o.facing>0?-4.575:1.158,o.facing>0?-1.158:4.575);
   o.walk=abs(o.x-start);o.step+=o.walk*.55;
   o.kick=max(0,o.kick-dt);o.smile=max(0,o.smile-dt)
}
export function playRally(s,dt,{side=0,strike=-1,start=false}={},emit=noop){
   if(s.done||dt<=0)return;
   s.frame=(s.frame||0)+dt;
   if(s.ready){
      if(!start&&strike<0&&s.aid!==2)return;
      prepare(s);emit('start');return
   }
   const receive=s.phase==='catch',out=s.phase==='send',end=s.phase==='end';
   const auto=s.level<2||s.aid>0;
   let left=s.throwTime-s.age;
   const slow=receive&&left<.345?(s.level<2?.562:s.level<6?.682:.82):1;
   s.scale=slow;
   // Substep splinters the interval at the exact contact frame.
   if((receive||out)&&dt*slow>left)dt=left/slow;
   dt*=slow;s.time+=dt;s.age+=dt;
   s.glow=max(0,s.glow-dt);s.early=max(0,s.early-dt);s.hush=max(0,s.hush-dt);
   if(receive||out){
      s.feather=arc(s.ball,s.age);
      s.countdown=s.throwTime-s.age;
      left=s.countdown
   }
   move(s.me,dt,!auto&&!end?cap(side,-1,1):0,auto&&receive?s.target:null);
   move(s.friend,dt,0,receive||out?s.friendX:null);
   s.wide=abs(s.me.x-s.target)>s.range;
   if(receive){
      if(s.aid===2&&left<=.116&&!s.answer)strike=s.kind;
      s.hot=left<=s.window;
      if(strike>=0){
         if(left>s.window+.091){s.early=.241;emit('early')}
         else{
            s.answer={kind:cap(strike|0,0,2),delta:left};
            s.me.kind=strike;s.me.toe=s.target+offset;
            s.me.heel=s.me.step%1<.5?0:1
         }
      }
      if(!s.announced&&left<=s.window+.101){s.announced=true;emit('tap')}
      if(left<=.00001){
         if(s.answer&&!s.wide){
            volley(s,emit);s.announced=false
         }else miss(s,emit)
      }
   }else if(out){
      if(s.hoop&&!s.lastGate&&s.age>=s.check.t){
         let yes=abs(s.check.y-s.hoop.y)<.438&&s.shot===s.kind;
         s.lastGate=yes?'in':'out';
         if(yes){s.hoops++;s.glow=.44;s.last='穿过花环';emit('ring')}
         else{s.last='换个脚法';emit('low')}
         s.hush=.513;s.tally=rallyScore(s)
      }
      if(left<=.00001){
         if(s.hits>=s.all)readyScore(s,true,emit);
         else{plan(s);arrive(s,emit)}
      }
   }else if(s.phase==='serve'){
      let u=cap(s.age/.75);
      s.feather.y=foot+4*u*(1-u)*1.088;
      s.feather.vy=4*(1-2*u)*1.088/.75;
      if(u>=1){s.announced=false;arrive(s,emit)}
   }else if(s.phase==='down'){
      let u=s.age,v=s.drop,b=.105;
      s.feather.y=max(.045,v.y+v.vy*u-5*u*u)+max(0,.11-abs(u-b-.155)*.79);
      s.feather.x=v.x+min(u,.26)*v.vx*.54;
      if(s.age>1.083){
         if(s.faults>=3)readyScore(s,false,emit);
         else{plan(s);prepare(s)}
      }
   }else if(end&&s.age>.987)s.done=true
}
