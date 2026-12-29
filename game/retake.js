import {windRate,ribbon,passClip,safeReel} from './silver';
import {outfit} from './fashion';
import {skylight,routeFromRun,raceFor} from './tracery';
import {through} from './gates';
import {district} from './topo';

const {min,max,round,hypot,abs}=Math;
const mark=(name,level=1)=>({name,level});
const flip=['凌空前翻','侧身滚转','回旋燕返'];
function action(p){
   if(p.pounce?.state===2)return mark(p.pounce.perfect?'金弦弹射':'踩点弹射',6);
   if(p.trick)return mark(flip[p.trick.axis]||'空翻',5);
   if(p.forkPeak)return mark('双索齐发',6);
   if(p.swivel)return mark('环楼',5);
   if(p.wallGrip)return mark(p.wallGrip.over?'翻檐':p.wallGrip.move>.12?'沿墙走':'贴墙',3);
   if(p.airKick>0)return mark('二段跳',3);
   if(p.swingLaunch>0&&p.air&&!p.hooked&&!p.doubleUsed&&!p.gliding&&!p.dive)return mark('荡索弹射',5);
   if(p.wallRun)return mark('踏墙',4);
   if(p.handTarget?.chain?.length>1)return mark('绕角',4);
   if(p.shot>.1)return mark('弹射',3);
   if(p.zip)return mark('牵引',3);
   if(p.fork)return mark('双索蓄力',2);
   if(p.dive)return mark('俯冲',3);
   if(p.gliding)return mark('展翼',3);
   if(p.hooked||p.handTarget)return mark(p.handTarget?.long?'长索':'摆荡',2);
   if(p.climbing)return mark('攀楼',2);
   if(p.landing>0)return mark('着陆')
}

// One flight survives boarding a vehicle or lingering on foot. The next
// flight takes its place only after a second of usable motion.
export function windMemory(g){
   const roll=ribbon(),rate=windRate;
   let saved,meta,start,tail=0,old={},lastName='',lastAt=0,clock=0,heroLook;
   const ready=()=>start!=null&&roll.n-start>=rate+1;
   const take=()=>ready()?roll.take(start,meta):saved;
   function finish(){
      if(ready())saved=take();
      meta=undefined;heroLook=null;start=null;roll.clear();lastName='';lastAt=-10;clock=tail=0
   }
   function reset(){finish();saved=null}
   function eligible(p){
      return g.active&&g.onFoot&&!g.d.run&&!p.board&&!p.surf&&!p.marquee&&!g.plane.s&&!g.skyway.s&&
         !g.cycle.s&&!g.yun?.s&&!g.tram.s&&!g.transit.s&&!g.theatre.s&&!g.storm.s&&!g.birds.s&&!g.pageant.s
   }
   function tick(dt){
      const p=g.p;
      if(!eligible(p)){
         if(meta)finish();
         return
      }
      const body=g.ped.userData,theme=g.book.save.theme;
      if(meta&&(heroLook!==body.look||meta.lead!==body.role||theme!==meta.theme||
        hypot(p.x-old.x,p.y-old.y,p.z-old.z)>max(7.2,dt*173)||
        abs(g.time-meta.epoch-clock-dt)>.17||abs(meta.rain-g.weather.rain)>.33))finish();
      const moving=p.air||p.hooked||p.gliding||p.fork||p.wallRun||p.climbing||p.pounce||p.swivel;
      if(!meta){
         if(!moving&&p.speed<.96)return;
         heroLook=body.look;
         meta={epoch:g.time,lead:body.role,theme,suit:outfit(heroLook),rain:g.weather.rain};
         clock=0
      }else clock+=dt;
      if(moving){
         tail=0;
         if(start==null)start=max(0,roll.n-8)
      }else if(start!=null&&(tail+=dt)>1.64){finish();return}
      while(clock+.000001>=roll.n/rate){
         const diff=clock-roll.n/rate;
         let q=p;
         if(roll.n&&dt>.00001&&diff>.00001){
            const w=min(1,diff/dt);
            q={...p,x:p.x+(old.x-p.x)*w,y:p.y+(old.y-p.y)*w,z:p.z+(old.z-p.z)*w,
               a:p.a+Math.atan2(Math.sin(old.a-p.a),Math.cos(old.a-p.a))*w}
         }
         const tag=start==null?null:action(p);
         const cue=tag&&(tag.name!==lastName||clock-lastAt>2.66)&&
            (tag.name!==lastName||tag.name==='摆荡'||tag.name==='长索'||tag.name==='环楼')?tag:null;
         if(cue)lastAt=clock;
         lastName=tag?.name||'';
         roll.write(q,cue,g.weather.hour)
      }
      old.x=p.x;old.y=p.y;old.z=p.z;old.a=p.a
   }
   return {take,tick,reset,finish,get available(){return ready()||!!saved}}
}

function skyIndex(clip){
   const dist=i=>{
      const d=abs(skylight[i][1]-clip.hour);
      return min(d,24-d)+abs(skylight[i][2]-clip.rain)*4
   };
   return skylight.reduce((best,_,i)=>dist(i)<dist(best)?i:best,0)
}
// An instant replay can be converted to a race against your earlier self.
// Use the same physical gate planes as a timed run. An unreachable corner
// never produces a false split or a personal record.
export function chaseWind(near,film,tape,left,right,sky){
   const rate=windRate,first=max(0,round(left*rate)),last=min(round(right*rate),round(film.span*rate));
   const sample=[];
   for(let i=first;i<=last;i++)sample.push(film.read(i/rate));
   const line=routeFromRun(near,sample,skyIndex(sky||tape));
   if(!line)return;
   line.name='回风 · '+district(sample[0]);
   const event=raceFor(line),point=([x,y,z])=>({x,y,z});
   let o={points:event.points.map(point),start:point(event.origin),index:0},marks=[];
   for(let i=1;i<=8*(last-first)&&o.index<o.points.length;i++){
      const t=i/(rate*8),p=film.read(first/rate+t);
      if(through(p,event,o,false)){marks.push(t);o.index++}
   }
   if(o.index===o.points.length){
      const ghost=safeReel(passClip(tape,film,first,marks),marks.length);
      if(ghost)line.rival={value:ghost.span,ghost,mirror:true}
   }
   return line
}
