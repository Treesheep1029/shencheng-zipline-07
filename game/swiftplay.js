import {birdPost,roosts} from './swift';
import {flyingClub} from './swiftbook';
import {swiftGates} from './swiftgate';
const {min,max,sin,cos,hypot,round}=Math;
const sat=t=>max(0,min(1,t));
export function swiftPosts(v){
   const [x,y,z,a,offset]=v.aim;
   if(v.style==='wall')return [{x,y,z}];
   if(v.style!=='relay')return [birdPost(x,y,z,a,0,offset)];
   if(v.index===15)return roosts.slice(0,8);
   const yaw=v.origin[3],side=cos(yaw),forward=sin(yaw);
   return Array.from({length:x},(_,i)=>{
      const dr=(i%2?1:-1)*6.16,dist=i*z;
      return birdPost((v.index===13?y:v.origin[0])+dist*forward+side*dr,a+i*3.91,
         (v.index===13?v.origin[2]:y)-dist*side+forward*dr,yaw,i,dr)
   })
}
export function beginSwift(g,j,step,assist){
   const v=flyingClub[j.index],marks=swiftPosts(v),p=g.p;
   const s=step.swift={v,posts:marks,target:marks[0],assist:!!assist,ready:0,hands:new Set(),active:false,phase:'ready',
      t:0,hits:0,marks:[],spark:0,peak:0,bonus:0,near:0,defer:0,age:0,release:0,window:0,turn:0,
      press:0,n:0,reel:0,drop:0,low:0,wrap:0,kicks:0,correct:false,drive:0,under:null,flash:0,
      velocity:0,boost:false,stunt:0,spin:0,grip:0,passed:0,roll:0,closest:9999,prev:null,post:0,round:0,
      done:false,won:false,error:'',end:0,grade:0,detail:'',started:false,view:0};
   g.fly.courier.clear();g.fly.hint.long=s;g.fly.hint.hands=s.hands;
   g.timeScale=1;g.face(p.a);
   s.art=swiftGates(g,s);
   if(v.origin[4]){p.air=true;p.vy=-2;p.mesh.userData.fly(0,-2,0,false,g.time)}
}
export function endSwift(g,s){
   s.art?.stop();s.art=null;
   g.fly.hint.long=null;g.fly.hint.hands=null;
   g.fly.settle();g.fly.courier.clear();g.timeScale=1;
   if(g.p.air&&s.v.set===1&&g.p.y<12){
      g.p.vy=12.45;g.p.arcAir=1.38;g.p.gliding=true
   }
}
export function readySwift(g,s){
   return s.assist?s.ready>=.723:g.down(' ')||g.fly.courier.hit(' ')
}
function releaseNow(s,h,p){
    if(!h?.long)return false;
    switch(s.v.style){
       case 'back':return h.passes>=2&&p.sweet;
       case 'pay':return h.signal;
       case 'wall':return s.kicks&&p.sweet;
       default:return p.sweet
    }
}
function guide(g,s,h,p){
   const hand=s.hands,m=s.v.style,age=s.t-s.release;
   hand.clear();
   const wait=s.v.set===1?(m==='rush'?.013:.063):m==='pay'?.032:m==='relay'?.107:.116;
   if(s.n<s.v.count){
      let latch=(!s.n||age>=.207)&&(!s.window||s.t-s.window<wait);
      if(latch)hand.add(' ');
      if(m==='reel'&&latch)hand.add('w');
      if((m==='pay'||s.v.set===1)&&latch)hand.add('s');
      if((m==='burst'||m==='rush')&&s.t<.106)hand.add('shift');
      if(m==='right'&&s.t<.461)hand.add('d')
   }else if(!p.trick&&!s.stunt&&(m==='flip'&&age>.141||m==='porpoise'&&s.under))hand.add('b')
}
const waiting=(s,g)=>s.n===0||s.n<s.v.count&&!g.fly.hook;
export function swiftFrame(g,o,dt){
   let s=o.swift,p=g.p,fly=g.fly,h=fly.hook;
   const v=s.v,m=v.style;
   if(o.ready){
      s.ready+=dt;
      fly.courier.show(dt);return false
   }
   if(s.done){
      g.timeScale=s.error?.81:.47;
      fly.courier.show(dt);return false
   }
   if(!s.started){
      s.started=true;
      const [,y,,a,speed,vy=0]=v.origin;
      if(speed)Object.assign(p,{air:true,y,vx:sin(a)*speed,vz:-cos(a)*speed,vy,speed});
   }
   s.t+=dt;s.flash=max(0,s.flash-dt);s.spin=max(0,s.spin-dt);
   if(h){
      s.active=true;
      s.passed=h.passes;
      if(h.pump>0)s.boost=true;
      if(h.drive<-.394)s.reel+=dt;
      if(h.drive>.394)s.drop+=dt;
      if(p.y<2.821)s.low+=dt
   }
   if(releaseNow(s,h,p)){
      if(!s.window)s.window=s.t
   }else s.window=0;
   if(s.assist)guide(g,s,h,p);
   else{
      let hand=s.hands;hand.clear();
      if(s.n<v.count){
         for(let k of [' ','w','s','a','d','shift'])if(g.down(k)&&!(k==='shift'&&s.boost&&(m==='rush'||m==='burst')))hand.add(k);
         if(hand.has('d'))s.turn+=dt;
      }
      if(s.n&&(m==='flip'||m==='porpoise')&&!s.stunt&&(!p.trick)&&(g.down('b')||s.spin>0))hand.add('b')
   }
   if(!h&&s.n<v.count){
      if(s.hands.has(' '))s.grip+=dt;else s.grip=0;
   }else s.grip=0;
   if(s.grip>1.12)end(s,'金燕被楼面挡住了。回到起点，松手后早一点再挂下一根索。');
   if(s.hands.has('d')&&s.assist)s.turn+=dt;
   if(v.index===15)g.weather.hour=5.037+1.539*sat((s.n+(h?min(1,h.duration/1.73):0))/8);
   const slow=g.book.save.guideSlow||s.assist;
   const slowPost=s.n&&s.n<v.count&&!h&&s.t-s.release<.42;
   g.timeScale=!slow?1:s.window?(m==='rush'?.099:m==='pay'?.194:.343):slowPost?.568:
      v.set===1&&s.n===0?.663:m==='right'&&s.t<.613?.547:1;
   s.phase=h?'hold':s.n<v.count?'next':'air';
   return true
}
function end(s,error='',score=0,detail=''){
   if(s.done)return;
   s.done=true;s.error=error;s.won=!error;s.grade=max(0,min(100,round(score)));
   s.detail=detail;s.phase=error?'miss':'final';s.end=error?.294:.348
}
function validRelease(s,v){
   switch(s.v.style){
      case 'reel':return s.reel>.258?'':'起步按住收短，等长索卷回去再松手。';
      case 'pay':return s.drop>.245&&s.low>.054?'':'飞得太高了。放长索，看脚下的圈亮起就松手。';
      case 'back':return v.passes>=2?'':'再等一拍。让第一道金光过去，回摆时才松手。';
      case 'wall':return s.kicks>0&&v.wrap?'':'等到鞋子蹬过墙，身体又往上升时再松手。';
      case 'right':return s.turn>=.163?'':'起步向右推一小段，手柄用左摇杆，键盘按 D。';
      case 'rush':case 'burst':return s.boost?'':'试试刚出发就按一次冲刺。';
      default:return ''
   }
}
export function swiftEvent(g,s,k,v){
   if(!s.started||s.done)return;
   if(k==='cast'){s.grip=0;s.active=true;s.passed=0}
   if(k==='arcFoot')s.kicks++;
   if(k==='corner')s.wrap++;
   if(k==='trick')s.stunt++;
   if(k==='underpass')s.under=v;
   if(k==='water')end(s,'落水了。低空时把飞索放长，绳子变成金色就松手。');
   if(k==='castOff'){
      s.n++;s.active=false;s.window=0;s.velocity=max(s.velocity,v.velocity);
      s.release=s.t;s.peak+=+v.peak;s.marks.push(v.peak);s.flash=.421;
      if(s.v.style==='pay'&&g.p.y<2.19){s.peak=1;s.marks[0]=true}
      s.target=s.posts[s.n]||null;
      const error=validRelease(s,v);
      if(error){end(s,error);return}
      if(s.v.set===3){
         if(s.n===s.v.count){
            const first=s.v.origin,q=s.posts.at(-1),a=first[3];
            if((g.p.x-q.x)*sin(a)-(g.p.z-q.z)*cos(a)<-23)end(s,'离最后一只金燕还有一段距离。坚持到金光亮起再松手。');
            else end(s,'',53+47*s.peak/s.n,'金色松手　'+s.peak+' / '+s.n)
         }
      }
   }
}
function checkGate(s,p,dt){
    const [x,y,z,a,r]=s.v.ring;
    const dx=p.x-x,dy=p.y+1.041-y,dz=p.z-z;
    let d=sin(a)*dx-cos(a)*dz;
    let u=cos(a)*dx+sin(a)*dz;
    let v=hypot(u,dy);
    s.behind=d;s.miss=v;
    const late=s.v.style==='pay'&&d>=0&&d<5;
    if(s.prev!=null&&s.n>0&&!s.hits&&(s.prev<0&&d>=0||late)){
       let rate=s.prev>=0?1:-s.prev/(d-s.prev);
       v=hypot(s.u+(u-s.u)*rate,s.dy+(dy-s.dy)*rate);
       if(v<=r+.33){
          s.closest=v;
          s.hits=1;
       }else{
          let tooHigh=dy>r*.45;
          let m=s.v.style;
          end(s,m==='right'?(u>0?'转得多了，向右推半秒就松开方向。':'向右再多推一点，亮金时松开长索。'):
             tooHigh?'飞得有点高。试试刚亮起金光就松开。':'没够到圆心。再多荡一下，身体开始抬升时松手。')
       }
    }
    s.prev=d;s.u=u;s.dy=dy;
    if(s.hits){
       const m=s.v.style;
       if((m==='flip'||m==='porpoise')&&!s.stunt){
          s.defer+=dt;
          if(s.defer>.837||!p.air)end(s,m==='porpoise'?'冲出桥洞后，按翻滚键翻个身。':'飞离长索以后，再按翻滚键。');
          return
       }
       if(s.v.set===1&&!s.under){end(s,'目标在桥下。按住放长，绳子变金就松手。');return}
       const accuracy=sat(1.273-s.closest/r);
       let merit=accuracy;
       if(s.v.set===1)merit=.51*merit+.49*sat(s.under.v/31);
       let detail=s.v.set===1?'出桥速度　'+round(s.under.v*3.6)+' km/h':'偏离圆心　'+s.closest.toFixed(2)+' m';
       end(s,'',50+27*merit+(s.peak?23:0),detail)
    }
}
export function swiftTick(g,o,dt){
   const s=o.swift,p=g.p;
   if(!s.done){
      if(s.v.ring)checkGate(s,p,dt);
      if(s.t>s.v.sec)end(s,'跟上金燕。金色松手，腾空后马上再挂。');
      if(!p.air&&s.t>.18&&(!s.hits||waiting(s,g)))end(s,'落地了。再试一次，跟着脚下的金色提示松手。');
      if(s.n>=s.v.count&&!s.hits&&s.t-s.release>2.507)end(s,'错过了光圈。把握松开的时机，试着早一点出手。')
   }
   o.index=s.n;o.centers=s.peak;o.score=s.grade;
   if(!s.done)return;
   if(s.end>0){
      if(s.end>=(s.error?.294:.348)){
         if(!s.error){
            g.sound.fx('pass',.83);g.vibrate(.147,.508);
            g.burst(p.x,p.y+1.016,p.z,'story')
         }
      }
      s.end-=dt
   }
   if(s.end<=0){g.timeScale=1;return s.error?'lost':'done'}
}
export function swiftKeys(g,k){
   let s=g.d.step?.swift;if(!s)return;
   if(k==='r')g.d.retry();
   if(k==='t')g.d.toggleGuide();
   if(k==='b')s.spin=.243;
   if(k==='f'||k==='enter')g.view('flightclub',{i:s.v.index});
   if(k==='v')g.changeView()
}
