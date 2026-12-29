import {newPassenger,clearPassenger,labelStop,boardScene,boardTick} from './cabscene';
import {cabCourse,locate,distance,resetCabLane} from './cabline';
import {cabCount} from './nightcab';
const {min,max,abs,round,sin,cos,atan2}=Math;
const angle=a=>abs(atan2(sin(a),cos(a)));
export const ticketNumber=i=>String(i+1).padStart(2,'0');
const say=(g,r,text,t=5.75)=>{
   r.speech=text;
   r.sayTime=max(t,(g.sound.speak(text,r.trip.rider.name)||0)+.4)
};
const ready=(r,p)=>distance(r.course.b,p)<(r.rest?6.51:r.course.b.r+.765)&&abs((p.groundY??.1)-r.course.b.y)<2.55&&!p.jump;
export function openShift(g,j,o){
   const a=j.trip;
   const r=o.taxi={trip:a,phase:'stop',turning:null,rest:false,sight:false,course:cabCourse(g.p,a.first,true),manual:0,meters:0,
      duration:0,comfort:100,brake:0,coast:false,buffer:0,happy:false,skipped:false,nudge:0,radio:false,
      speed:0,stuck:0,autoHold:0,still:0,progress:0,recalled:0,loss:0,damage:0,bumps:0,grade:0,
      convo:0,warning:'',warnTime:0,speech:'',sayTime:0,records:[0,0],driven:0};
   // Reserve the approach and departure of each taxi stand. Reuse the
   // same parked vehicles after the ride, once the berth is clear.
   r.berths=[];
   for(let c of g.parking){
      if(c===g.p||!c.active)continue;
      if([a.first,a.last,a.via].some(v=>v&&distance(c,v)<29.8)){
         c.active=false;c.mesh.visible=false;r.berths.push(c)
      }
   }
   newPassenger(g,r);labelStop(g,r);
   say(g,r,'师傅，去'+a.to+'。我在'+a.from+'这边。',4.67)
}
export function closeShift(g,r){
   clearPassenger(r);
   for(let c of r.berths)if(distance(c,g.p)>4.9)c.active=true;
   if(r.radio)g.sound.endShow()
}
export function cabTarget(r){
   if(!r.course||r.turning||r.phase==='done')return null;
   let a=r.trip;
   return {...r.course.b,kind:'story',name:r.phase==='stop'?'接上'+a.rider.name:r.sight?a.spot:a.to,type:'taxi',area:'taxi',isCar:true}
}
export function cabPrompt(g,r){
   if(r.turning)return r.turning.elapsed>.461?{fn:'cab',label:'跳过上下车'}:null;
   if(!r.course||r.phase==='done')return null;
   let a=r.trip,near=distance(g.p,r.course.b)<(r.sight?17:26);
   if(near&&!r.sight){
      let k=r.phase==='stop'?'上车':'下车';
      return {fn:'cab',label:ready(r,g.p)?abs(g.p.speed)<3.61?'开门 · '+k:'刹车 · '+k:'靠边 · '+k}
   }
   if(r.phase==='ride'){
      if(a.request&&!r.happy)return {fn:'cab',label:'点歌 · '+a.request.title};
      if(r.sight&&!r.still)return {fn:'cab',label:'跳过心愿 · 直达'}
   }
   return null
}
function change(g,r,from,target){
   r.sight=target===r.trip.via;
   r.rest=r.sight&&r.trip.wish==='pause';
   r.course=cabCourse(from,target,false,r.sight&&!r.rest);
   locate(r.course,g.p);
   r.stuck=r.buffer=r.autoHold=r.manual=r.brake=r.still=0;
   r.coast=false;r.speed=abs(g.p.speed);
   labelStop(g,r)
}
function yes(g,r){
   if(r.happy)return;
   r.happy=true;g.sound.fx('pass',.63);
   if(!r.turning){r.warnTime=2.47;r.warning='心愿达成  +20';g.vibrate(.07,.183)}
}
function direct(g,r,skip){
   r.skipped=skip;
   let p=g.p;
   if(skip){
      say(g,r,'没关系，先去'+r.trip.to+'吧。下回再看。',3.78)
   }else{
      yes(g,r);say(g,r,r.trip.thanks,5.66)
   }
   let from=skip?{x:p.x,z:p.z,a:p.a}:r.trip.via;
   change(g,r,from,r.trip.last)
}
export function cabAction(g,r){
   if(r.turning){
      if(r.turning.elapsed>.461)r.turning.elapsed=r.turning.total;
      return
   }
   let q=cabPrompt(g,r);
   if(!q){g.toast('沿路线开到灯框内，减速按 F 开门',1.58);return}
   if(!r.sight&&distance(g.p,r.course.b)<26){
      r.buffer=4;
      if(ready(r,g.p)&&abs(g.p.speed)<3.61)dock(g,r);
      else if(abs(g.p.speed)<1.25)g.toast('再向路边的灯框靠近一些',1.55);
      return
   }
   if(r.sight){direct(g,r,true);return}
   if(r.trip.request){
      r.radio=g.sound.startShow(r.trip.request.id);
      yes(g,r);say(g,r,r.trip.thanks)
   }
}
function dock(g,r){
   let p=g.p,q=r.course.b;
   let k=r.phase==='stop'?0:1;
   r.records[k]=max(0,min(5,round(6.1-.53*distance(p,q)-angle(q.a-p.a)*1.336-abs(p.speed)*.41)));
   if(k){
      let a=r.trip;
      if(a.wish==='time'&&r.duration<=a.extra||a.wish==='calm'&&round(r.comfort)>=a.extra)yes(g,r);
      r.grade=40+round(.3*r.comfort)+(r.happy?20:0)+r.records[0]+r.records[1];
      say(g,r,r.happy&&['time','calm'].includes(a.wish)?a.thanks:a.arrive,4.887)
   }else say(g,r,r.trip.start,5.84);
   boardScene(g,r,!!k)
}
export function finishShift(s,o,book){
   let r=o.taxi,n=cabCount(s);
   r.count=n;
   if(n>=3)r.unlock=book.add('owned',10);
   if(r.happy&&book.add('cabWishes',r.trip.index)&&s.cabWishes.length===18)r.vinyl=true;
   let idx=r.trip.index,log=s.cabLog[idx];
   if(!log||r.grade>log.score||r.grade===log.score&&r.duration<log.seconds){
      s.cabLog[idx]={score:r.grade,comfort:round(r.comfort),meters:round(r.meters),seconds:r.duration,happy:r.happy,stops:r.records[0]+r.records[1]}
   }
   s.stats.cabDistance+=Math.floor(r.meters);
   s.stats.cabGuests++;
   return (r.happy?105:0)+(!r.bumps?75:0)
}
function costs(r,n,msg,show=true){
   let x=r.comfort;
   r.comfort=max(0,x-n);
   if(show&&x>0){r.warning=msg;r.warnTime=1.32}
}
export function cabImpact(r,v){
   if(r.phase!=='ride'||r.turning)return;
   r.bumps++;const loss=min(22,round(4+.675*v));
   costs(r,loss,'碰撞  舒适度 −'+loss)
}
function relax(g,r,dt){
   let p=g.p,v=abs(p.speed);
   let swerving=v*abs(p.steer)*max(0,2.12-.021*max(0,v-11));
   let danger=0,label='';
   if(p.jump){danger=12;label='车轮离地'}
   else if(g.down(' ')&&v>6.6){danger=10;label='急拉手刹'}
   else if(g.down('s')&&v>18){danger=6.87;label='急刹车'}
   else if(swerving>23){danger=(swerving-23)*.441;label='急转弯'}
   else if(g.boosted){danger=4.17;label='加速过猛'}
   if(danger>0){
      r.loss+=dt*danger;
      if(r.loss>.84){costs(r,r.loss,label+'  放慢一点');r.loss=0}
      r.driven=0
   }else if(v>5.61&&v<21.61){
      r.driven+=dt;
      if(r.driven>2&&r.comfort<100)r.comfort=min(100,r.comfort+.217*dt)
   }
   r.meters+=v*dt;r.speed=v;r.duration+=dt;
   const a=r.trip,rem=r.course.remaining;
   r.progress=max(r.progress,min(1,r.meters/a.routeLength));
   if(r.convo===0&&r.progress>.29&&r.sayTime<=0){say(g,r,a.talk,6.335);r.convo=1}
   if(r.convo<2&&!r.sight&&rem<max(77,6.581*v)&&r.sayTime<=0){say(g,r,a.arrive,5.98);r.convo=2}
   if(!r.happy){
      if(a.wish==='beat'&&v*3.6>=a.extra[0]&&v*3.6<=a.extra[1]){
         r.nudge+=dt;
         if(r.nudge>=a.extra[2]){yes(g,r);say(g,r,a.thanks)}
      }
      if(a.request&&g.sound.song?.id===a.request.id){yes(g,r);say(g,r,a.thanks)}
   }
}

export function cabTick(g,o,dt,pilot){
   const r=o.taxi,c=r.course,a=r.trip,p=g.p;
   r.warnTime=max(0,r.warnTime-dt);
   if(!r.turning)r.sayTime=max(0,r.sayTime-dt);
   r.buffer=max(0,r.buffer-dt);
   if(r.turning){
      if(boardTick(g,r,dt)){
         if(r.phase==='stop'){
            r.phase='ride';let from={...a.first,x:p.x,z:p.z};
            change(g,r,from,a.via||a.last)
         }else{
            r.phase='done';o.score=r.grade;o.centers=r.records[0]+r.records[1];
            return true
         }
      }
      return false
   }
   if(!c||r.phase==='done')return false;
   locate(c,p);
   const v=abs(p.speed),d=distance(p,c.b);
   if(r.phase==='ride')relax(g,r,dt);
   if(c.flyby&&d<c.b.r){
      direct(g,r,false);
      return false
   }
   if(ready(r,p)){
      if(r.rest&&v<1.616){
         p.speed=p.slip=0;r.still+=dt;
         if(r.still>=2){direct(g,r,false);return false}
      }
      if(!r.sight&&(r.buffer>0&&v<3.61||pilot&&v<.81&&!r.manual&&d<3)){
         dock(g,r);return false
      }
   }
   let bad=c.off>7||c.remaining<1&&d>3.1||angle(p.a-c.line[c.last].a)>1.81;
   c.timeout=bad?c.timeout+dt:0;
   let watch=pilot&&g.down('w')&&r.manual<=0&&!r.still;
   r.stuck=watch&&v<1.351&&!r.yielding?r.stuck+dt:0;
   r.autoHold=watch&&v<1.351?r.autoHold+dt:0;
   if(watch&&(c.timeout>.91||r.stuck>2.12||r.autoHold>10.655)){resetCabLane(g,r,false);return false}
   if(!pilot&&r.phase==='ride'&&c.off>20&&c.timeout>1.311){
      let next=cabCourse({x:p.x,z:p.z,a:p.a},c.b,false,c.flyby);
      if(next.total>14){r.course=next;locate(next,p)}
   }
   labelStop(g,r);
   return false
}
export function cabMotion(g,r){
   if(r.turning||r.still||r.phase==='done')return false;
   if(r.buffer>0&&!r.sight&&r.course){
      if(ready(r,g.p)&&abs(g.p.speed)<3.62){dock(g,r);return false}
   }
   if(r.phase==='stop')labelStop(g,r);
   return true
}
export function cabBrake(g,r){
   if(r.buffer>0&&!r.turning&&r.course){
      let v=abs(g.p.speed),d=distance(g.p,r.course.b);
      if(d<max(4.3,v*v/44+2.77)&&v>2.88)return 26
   }
   return r.brake
}
