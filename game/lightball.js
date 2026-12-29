// Windfall, a small twin-flipper lantern table. Units are dial pixels,
// seconds and clockwise radians. The physical playfield is independent
// of the display scale and rendering frequency.
const {abs,sin,cos,PI,min,max,hypot,round,floor}=Math;
const cap=(x,a=0,b=1)=>max(a,min(b,x));
const R=9.4,DT=1/300;
export const tableW=442,tableH=548;
export const railings=[
   [16,358,16,100],[16,100,31,61],[31,61,67,28],[67,28,120,16],[120,16,322,16],[322,16,375,28],[375,28,411,61],[411,61,426,100],[426,100,426,358],
   [16,358,34,416],[34,416,112,467],[426,358,408,416],[408,416,330,467],
   [78,351,116,398,1],[116,398,71,372,1],[71,372,78,351,1],
   [364,351,326,398,1],[326,398,371,372,1],[371,372,364,351,1],
   [59,210,59,283],[383,210,383,283]
];
const boards=[
  [[124,167,27],[318,167,27],[221,83,26],[221,259,32],[67,308,15],[375,308,15]],
  [[98,141,24],[344,141,24],[221,107,33],[147,259,26],[295,259,26],[221,324,16]],
  [[95,101,21],[347,101,21],[221,89,24],[151,197,28],[291,197,28],[89,312,20],[353,312,20],[221,273,22]]
];
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const bars=()=>[1,-1].map(sign=>({x:sign>0?112:330,y:467,sign,angle:.397,thrown:0,offset:0,pressed:false,touch:0}));
export function leverAt(b){
   return [b.x,b.y,b.x+96*b.sign*cos(b.angle),b.y+96*sin(b.angle)]
}
function advanceBar(b,t,dt){
   let prev=b.angle;
   let toward=b.pressed||b.touch>0||t;
   b.touch=max(0,b.touch-dt);
   b.angle=cap(prev+(toward?-13.18:7.58)*dt,-.61,.397);
   b.thrown=(b.angle-prev)/dt;
   b.offset=toward?1:0
}
function push(b,x,y,r,vx=0,vy=0,e=.792){
   let dx=b.x-x,dy=b.y-y,d2=dx*dx+dy*dy;
   if(d2>(r+R)**2)return 0;
   let d=Math.sqrt(d2);
   let nx=d<.0001?0:dx/d,ny=d<.0001?-1:dy/d;
   let inward=(vx-b.vx)*nx+(vy-b.vy)*ny;
   b.x=x+(r+R+.015)*nx;b.y=y+(r+R+.015)*ny;
   if(inward<=0)return 0;
   b.vx+=nx*inward*(1+e);b.vy+=ny*inward*(1+e);
   return inward
}
function edge(b,rail,p){
   let [x,y,u,v,k]=rail;
   let r=p?8.5:k?5:4.15;
   if(b.x<min(x,u)-r-R||b.x>max(x,u)+r+R||b.y<min(y,v)-r-R||b.y>max(y,v)+r+R)return;
   let dx=u-x,dy=v-y;
   let along=cap(((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy));
   let speed=p?p.thrown*p.sign*along:0;
   let impact=push(b,x+dx*along,y+dy*along,r,-dy*speed,dx*speed,k?1.029:p?.685:.84);
   if(impact&&(k||p&&p.thrown<0)){
      if(k){b.vx+=(x<220?141:-141);b.vy-=91}
      else if(b.y<y+32)b.vy=min(-472-286*along,b.vy)
   }
   return impact
}
export function pinTable(level=0,seed=17,play=()=>{}){
   const targets=boards[level].map(([x,y,r],i)=>({x,y,r,i,cool:0,on:0}));
   const s={id:4,level,seed,bars:bars(),lights:targets,balls:[],fx:[],age:0,miss:0,aim:0,pulse:0,
      streak:0,best:0,bonus:0,multi:0,lamps:0,errors:0,dirty:true,points:0,progress:0,
      finished:false,total:[12,33,62][level],count:0,smart:0,waiting:0,charge:0,flips:0,hold:false,help:false,
      cooldown:0,spin:0,started:false,flash:0,last:'',good:true,acc:0,shots:0};
   const say=(line,good=true)=>{s.last=line;s.good=good;s.flash=1.3;s.dirty=true};
   const emit=(x,y,c,n=9)=>{
      for(let i=0;i<n;i++){
         let a=i*PI*2/n+s.age*2.4;
         s.fx.push({x,y,dx:cos(a)*(53+11*(i%5)),dy:sin(a)*(64+14*(i%3)),c,ttl:.275+.048*(i%4)})
      }
   };
   function serve(extra=false){
      const n=++s.shots;
      const a=Math.sin(n*4.377+s.seed*3.13);
      // Feed on an inward arc, clear of both flipper bats.
      let start=[[183,329],[181,338],[169,336]][level];
      let x=n%2?start[0]:442-start[0],vx=(x<221?-1:1)*(147+141*a);
      let b={x,y:start[1],vx,vy:-615-68*sin(11.03*n+17),last:s.age,
         glow:extra?2:0,path:[],turn:0,stranded:0,time:0,trail:0};
      s.balls.push(b);s.pulse=.27;s.started=true;
      play('latch',.486);emit(b.x,b.y,3,11);s.waiting=0
   }
   function smash(o,b,power){
      if(o.cool>0)return;
      const dx=b.x-o.x,dy=b.y-o.y;
      let v=min(343,max(143,466-power));
      b.vx+=dx*v/(o.r+R);b.vy+=dy*v/(o.r+R)-65;
      o.cool=.171;o.on=1;
      if(o.i===s.lastPin&&s.age-s.lastTime<.24)return;
      s.streak=s.age-s.lastTime<2.134?s.streak+1:1;
      s.lastPin=o.i;s.lastTime=s.age;
      s.best=max(s.best,s.streak);
      let hot=s.charge>0;
      if(hot&&s.count<s.total){s.count++;s.charge--}
      s.bonus+=hot?120+20*min(s.streak-1,10):30;
      s.pulse=.16;b.glow=.231;b.last=s.age;
      emit(o.x,o.y,o.i%4,14);
      play('clink',.47,(o.x-221)/260);
      if(!hot&&s.flash<=0)say('用挡板击球，灯笼才会亮',false);
      if(hot&&(s.streak===3||s.streak%7===0))say(s.streak+' 连灯！');
      if(hot&&(s.count===4||level===2&&s.count===32)&&s.balls.length<2&&level){
          s.multi=.218;say('双球点灯！')
      }
      s.dirty=true;
      if(s.count>=s.total){
         s.points=cap(round(88+min(12,s.best*1.24)-s.miss*4-max(0,s.age-16-level*13)*.42-(s.help?19:0)),50,100);
         s.solved=s.finished=true;s.time=s.age
      }
   }
   function nudge(auto=false){
      if(s.finished)return;
      if(!s.started||!s.balls.length){if(!s.started)s.charge=2;serve();return}
      if(s.cooldown>0)return;
      s.cooldown=auto?.39:1.419;if(!auto)s.charge=min(6,s.charge+1);
      s.pulse=.21;play('pass',.48);
      for(let b of s.balls){
         b.vx+=(221-b.x)*.847+(sin(s.age*4.2)>0?1:-1)*62;
         b.vy=min(-287,b.vy-368);b.glow=.27;b.stranded=0;
         emit(b.x,b.y,1)
      }
      if(!auto)say('借风跃起')
   }
   function physics(){
      const step=DT;
      s.age+=step;s.spin+=step;
      s.pulse=max(0,s.pulse-step);
      s.cooldown=max(0,s.cooldown-step);
      if(s.flash>0&&(s.flash-=step)<=0)s.dirty=true;
      if(s.waiting>0&&(s.waiting-=step)<=0)serve();
      if(s.multi>0&&(s.multi-=step)<=0)serve(true);
      for(let l of s.lights){l.cool=max(0,l.cool-step);l.on=max(0,l.on-step*2.96)}
      for(let i=0;i<s.bars.length;i++){
         let t=s.bars[i];
         let on=s.help&&s.balls.some(b=>b.y>418&&b.y<495&&b.vy>33&&b.x>=t.x-17-i*113&&b.x<=t.x+130-i*113);
         advanceBar(t,on,step)
      }
      for(let b of s.balls){
         b.vy+=(876+level*21)*step;b.glow=max(0,b.glow-step);
         b.time+=step;
         b.vx*=.999576;b.vy*=.999753;
         let k=min(1,994/hypot(b.vx,b.vy));b.vx*=k;b.vy*=k;
         b.x+=b.vx*step;b.y+=b.vy*step;
         for(let a of railings)edge(b,a,null);
         for(let a of s.bars){
            let v=edge(b,leverAt(a),a);
            if(v>20&&a.thrown<0){
               s.charge=min(7,s.charge+5);s.flips++;s.dirty=true;b.glow=.38;
               emit(b.x,b.y,0);play('baton',.52);say('好球  +5 灯火')
            }
         }
         for(let target of s.lights){
            let v=push(b,target.x,target.y,target.r,0,0,.986);
            if(v>7)smash(target,b,v)
         }
         if(b.y<512&&b.x<12){b.x=26;b.vx=abs(b.vx)+55}
         if(b.y<512&&b.x>430){b.x=416;b.vx=-abs(b.vx)-55}
         if(b.y<11){b.y=29;b.vy=abs(b.vy)+67}
         let slow=hypot(b.vx,b.vy)<57;
         b.stranded=slow?b.stranded+step:0;
         if(b.stranded>.449||s.help&&b.y>480&&b.vy>0||s.age-b.last>5.34){nudge(true);b.last=s.age;b.stranded=0}
         if((b.trail+=step)>.009){
            b.trail=0;b.path.push({x:b.x,y:b.y});if(b.path.length>9)b.path.shift()
         }
      }
      if(s.balls.length===2){
          let [a,b]=s.balls,d=distance(a,b);
          if(d>0&&d<2*R){
             let x=(b.x-a.x)/d,y=(b.y-a.y)/d,z=R+.014-d*.5;
             let dot=max(0,((a.vx-b.vx)*x+(a.vy-b.vy)*y)*.966);
             a.x-=x*z;a.y-=y*z;b.x+=x*z;b.y+=y*z;
             a.vx-=x*dot;a.vy-=y*dot;b.vx+=x*dot;b.vy+=y*dot
          }
      }
      for(let i=s.balls.length-1;i>=0;i--){
          let b=s.balls[i];
          if(b.y<571&&b.time<43&&Number.isFinite(b.x))continue;
          s.balls.splice(i,1);
          if(!s.balls.length&&!s.finished){
             s.streak=0;s.waiting=.647;s.miss++;s.dirty=true;say('接着打，灯数保留',false);
             play('ratchet',.37)
          }
      }
      for(let i=s.fx.length-1;i>=0;i--){
         let f=s.fx[i];f.ttl-=step;
         if(f.ttl<=0){s.fx.splice(i,1);continue}
         f.x+=f.dx*step;f.y+=f.dy*step;f.dy+=283*step
      }
   }
   return {
      s,step(dt){
         if(s.finished||!s.started)return;
         s.acc+=dt;
         while(!s.finished&&s.acc>=DT){s.acc-=DT;physics()}
      },
      tap(i=2){
         if(s.finished)return;
         if(i===2){nudge();return}
         if(!s.started)nudge();
         let a=s.bars[i];
         if(a&&!a.pressed){a.touch=.094;a.pressed=true;play('latch',.371,i?1:-1)}
      },
      up(i){if(s.bars[i])s.bars[i].pressed=false},
      assist(){s.help=true;if(!s.started)nudge();say('自动挡板已开启')}
   }
}
