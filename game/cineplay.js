import {writeCut,readCut,sealCut} from './cinevault';
import {processNegative} from './cinenegative';
import {cinema} from './cinebook';
import {beginCarrier,chaseLine,cornerRequest,ready,remaining,restoreRoad,roadMarks,roadProps} from './cinedrive';
import {aimBrace,crossFrame,deckInput,followBrace,loadCamera,notice,roofFrame} from './cinedeck';
import {cineArt} from './cineart';
import {delta} from './cinepath';
import {cornerClear,reelPath} from './springpath';
import {minmax as clamp} from './topo';
const {min,max,hypot,atan2,round,exp}=Math;
function prepare(s){
   const seg=s.v.runs[s.k];
   s.armAt=s.seat.u+seg;
   s.props=roadProps(s);s.goalTokens+=s.props.filter(o=>o.type==='disk').length;
   s.pair=s.v.script[s.k].includes('x');
   s.which=0;s.hookQueued=0;s.to=null;s.timer=0;s.launching=0;
   s.assistWait=0;s.got=false;s.have=false;s.r=null;s.attack=0;
   s.quick=false;s.checked=false;s.seen=false;s.bonusPulse=0
}
export function beginTake(g,j,o,assist,resume=false){
   const v=cinema[j.index];
   const s=o.take={
      v,k:0,phase:'drive',assist:!!assist,model:j.model,t:0,guide:0,timer:0,rolling:false,
      driver:0,auto:0,entered:0,kept:0,miss:0,tokens:0,goalTokens:0,blocks:0,
      total:0,frames:0,perfect:0,caught:0,box:0,stock:[],stamp:0,quickCount:0,flips:0,
      chain:0,bestChain:0,swaps:0,splices:0,retries:0,brake:0,fail:'',note:'',keep:0,tint:0,
      score:0,clock:v.limit*(assist?1.71:1),action:0,queued:0,started:0,pulse:0,road:0,
      gold:g.book.save.stats.cornerGold,turns:g.book.save.stats.cornerBends,bends:0,bonus:0,
      carStart:0,track:null,view:null,grace:0,aid:0,log:[],active:false,safe:0,parts:[],fresh:0
   };
   const start=resume&&readCut(g,s,o);
   g.book.save.movie.marker=v.index;
   restoreRoad(g,s,start?start.u:0,false);prepare(s);
   s.safe=s.seat.u;
   s.art=cineArt(g);
   s.art.start(s);
   g.fly.hint.shot=s;g.timeScale=1;
   o.seconds=s.clock;o.left=s.clock-s.t;
   return s
}
export function endTake(g,s){
   s.art?.stop();s.art=null;s.view=null;
   g.fly.hint.shot=null;g.timeScale=1;
   if(g.onFoot&&g.p.board?.cinema)g.fly.settle()
}
export function takeAssist(g,s){
   s.assist=!s.assist;
   if(s.assist){
       if(!g.d.run.assist){s.clock+=s.v.limit*.67;g.d.step.seconds=s.clock}
       g.d.run.assist=1
   }
   g.clear();notice(s,s.assist?'搭档演示　·　随时接手':'由你接手',1.352,1)
}
export function pickup(g,s,manual=false){
   if(!s||s.phase==='done')return;
   // Pickups are local to a shot. Keep all sealed cases including the one
   // just loaded, and rejoin the road at a clear point before the bend.
   const old=s.seat.u,point=s.safe||old,left=clamp(s.armAt-point,18,109);
   const safe=clamp(point,old-69.3,old+23);
   if(g.onFoot)g.fly.courier.clear();
   restoreRoad(g,s,safe);
   if(!manual||s.active){
       s.retries++;s.chain=0;s.clock-=1.074;s.noise=.173;
       notice(s,'接上上一镜　·　已收片盒保留',1.19,0)
   }
   s.active=true;s.rolling=true;s.driver=1;s.got=false;s.r=null;s.hookQueued=0;
   s.armAt=s.seat.u+left;s.timer=0;s.grace=.477;s.pulse=.79;
   s.props=roadProps(s);g.fly.hint.shot=s;g.timeScale=1;
   g.sound.fx('paper',.459);g.face(g.p.a)
}
function airborne(g,s,auto=false){
   if(!ready(s)){
      if(!auto)notice(s,remaining(s)>0?'先跟到蓝灯下':s.gap>=37.61?'再靠近一点':s.busy?'出弯后弹射':'追上摄影车',1.042);
      return false
   }
   if(!g.spring.launch()||!g.onFoot||!g.spring.active)return false;
   const quick=s.heat<1.274;
   beginCarrier(g,s);s.flipped=false;
   s.phase='kick';s.timer=0;s.launching=0;s.hookQueued=0;
   s.pan=0;s.quick=quick;s.hopFrom=aimBrace(s,0);
   s.active=true;s.keep=0;g.fly.hint.shot=s;
   return true
}
function capture(g,s){
   if(s.phase!=='kick'||s.timer<.152)return false;
   let o=aimBrace(s,0),p=g.p;
   const path=reelPath(g.world.near,p,o);
   if(!path)return false;
   path.span=clamp(path.span+.08,.515,.872);
   s.hookQueued=0;s.quick=s.quick&&s.timer<.83;
   o.path=path;s.targeting=o;s.phase='zip';s.timer=0;s.which=0;
   g.fly.courier.clear();g.fly.courier.launch(o);
   g.sound.fx('snag',.477);g.vibrate(.078,.322);return true
}
function returnSeat(g,s){
   if(!g.spring.active||g.p.zip||!g.onFoot)return false;
   if(!g.spring.intercept()||!g.spring.active?.auto)return false;
   s.phase='home';s.timer=0;s.targeting=null;s.keep=0;
   g.fly.hint.shot=s;
   return true
}
function onRoad(g,s){
    const car=g.p;
    s.carrier=null;s.phase='drive';s.driver=1;s.pan=0;s.hookQueued=0;s.current=s.seat;s.timer=0;
    s.turnQueued=0;s.r=null;s.wrong=0;s.stalled=0;s.lateral=0;s.hold=0;s.grace=.274;s.rolling=true;
    s.seat.gap=0;s.seat.side=0;s.busy=false;
    g.face(car.a);
    if(s.got){
       const quality=s.quality/s.v.script[s.k].length;
       s.stock.push({quality,shots:s.clips,frames:s.v.script[s.k].length,quick:s.quick});
       s.box++;if(s.quick)s.quickCount++;
       s.k++;s.keep=0;s.safe=s.seat.u;s.pulse=1;
       if(s.k===s.v.size){
          s.phase='done';s.ended=1.512;notice(s,'杀青　·　全片收齐',1.44,2);
          g.sound.fx('fireworks',.444);g.burst(car.x,car.groundY+2,car.z,'story');g.burst(car.x+1,car.groundY+1.5,car.z,'glide');
          return
       }
       writeCut(g,s);g.book.persist();
       prepare(s);
       notice(s,'入盒　'+s.k+' / '+s.v.size+'　·　继续追',1.241,2);
       g.sound.fx('farebox',.51)
    }else{
       s.retries++;s.armAt=s.seat.u+54;s.props=[];s.pulse=.656;s.got=false;
       notice(s,'补拍这一镜　·　前面的片盒已保留',1.682)
    }
    s.which=0;pointToNext(s)
}
function pointToNext(s){
    s.target=s.mounts[0];s.targeting=null;s.seen=false;s.keep=min(s.keep,1.682);
    s.lastCue='';
    // Pull the camera truck out from the catch so the player has room to
    // choose a fresh lane without clipping its rear exhaust.
    s.speed=max(s.speed,s.seatSpeed+4.28,26.5)
}
export function takeKey(g,s,k){
   if(!s||s.phase==='done')return;
   if(k==='t'){takeAssist(g,s);return}
   if(k==='r'){pickup(g,s,true);return}
   if(k==='v'){s.wide=!s.wide;return}
   if(s.assist)return;
   if(k==='enter')k='f';
   if(s.phase==='drive'){
      if(k==='e'||k==='f'){
         if(!airborne(g,s)){s.launching=.467}
      }else if(k==='q'){
         if(!cornerRequest(g,s)){
            s.turnQueued=.639;
            if(s.corner.lead>87)notice(s,'金色弯标亮起后再挂索',.985)
         }
      }
      if(k==='w'||k==='shift'||k==='q'||k==='e')s.rolling=true;
      return
   }
   if(s.phase==='kick'){
      if(k==='q'||k===' '){
         s.hookQueued=.641;capture(g,s)
      }else if(k==='f')returnSeat(g,s);
      else if(k==='b'&&!s.flipped&&s.timer<1.12){
         g.fly.input('b');s.flipped=true
      }
   }else if(s.phase==='roof'){
      if(k==='f'&&s.timer>.521)returnSeat(g,s);
      else deckInput(g,s,k)
   }else if(s.phase==='loaded'&&(k==='f'||k==='e'||k===' '))returnSeat(g,s)
}
export function takeFrame(g,o,dt){
   const s=o.take;
   s.guide+=dt;
   if(o.ready){
      g.timeScale=1;s.art.rest(s,dt);return false
   }
   s.active=true;s.timer+=dt;if(s.phase!=='done')s.t+=dt;s.grace=max(0,s.grace-dt);
   s.keep=max(0,s.keep-dt);s.pulse=max(0,s.pulse-dt*1.417);
   if(s.phase==='done'){
      s.ended-=dt;g.timeScale=.79;
      g.p.speed*=exp(-dt*3.421);return false
   }
   chaseLine(g,s,dt);
   const launch=s.phase==='kick',reel=s.phase==='zip'||s.phase==='cross'||s.phase==='home';
   const focus=s.phase==='roof'&&(s.r?.code==='x'||s.r?.code==='h');
   g.timeScale=launch?.446:reel?.646:focus?.811:s.phase==='loaded'?.823:1;
   if(s.phase==='drive'){
      if(Math.abs(s.seat.facing)<.225&&s.seat.gap<4.09&&s.corner.lead>16)s.safe=s.seat.u;
      if(s.wrong>.713||s.stalled>6.237||s.seat.gap>18.92){pickup(g,s);return false}
      s.launching=max(0,s.launching-dt);
      if((s.assist&&s.heat>.184||s.launching>0)&&ready(s))airborne(g,s,true);
      if(!g.onFoot){
         s.driver=+(s.assist||g.down('w'));s.bonusPulse=max(0,s.bonusPulse-dt);
         if(roadMarks(s,g,dt))s.bonusPulse=.25;
         return true
      }
   }
   if(!g.onFoot){onRoad(g,s);return false}
   if(!g.spring.active){pickup(g,s);return false}
   const p=g.p;
   if(s.phase==='kick'){
      s.hookQueued=max(0,s.hookQueued-dt);
      // Lift stays ballistic. Small corrections inherit the driver's tangent.
      const a=atan2(s.mounts[0].x-p.x,p.z-s.mounts[0].z);
      if(hypot(s.mounts[0].x-p.x,p.z-s.mounts[0].z)>7.71)p.a+=clamp(delta(p.a,a),-dt*2.381,dt*2.381);
      if(s.assist&&s.timer>.41||s.hookQueued>0)capture(g,s);
      if(s.phase==='kick'){
         if(s.timer>(g.spring.active.low?.833:1.393)){
            if(!returnSeat(g,s))pickup(g,s);
            return false
         }
         g.fly.step(dt);return false
      }
   }
   if(s.phase==='zip'){
      followBrace(s,dt);
      p.a+=delta(p.a,s.targeting.a)*(1-exp(-dt*8));
      g.fly.courier.finish(dt);
      if(p.board===s.targeting){
         if(s.flipped){s.flips++;s.flipped=false}
         loadCamera(g,s)
      }else if(s.timer>1.286||!cornerClear(g.world.near,p.x,p.y,p.z,.12,1.436)){
         notice(s,'片场转弯　·　重新接线',1.66);pickup(g,s)
      }
   }else if(s.phase==='cross'){
      crossFrame(g,s,dt);if(s.timer>1.786)pickup(g,s)
   }else if(s.phase==='roof'||s.phase==='loaded'){
      roofFrame(g,s,dt);
      if(s.phase==='loaded'&&(s.assist&&s.timer>.579||s.timer>3.718)){
          const ok=returnSeat(g,s);
          if(!ok&&s.timer>5.11)pickup(g,s)
      }
   }else if(s.phase==='home'){
      g.fly.courier.finish(dt);
      if(!p.zip&&!p.board||s.timer>1.84)pickup(g,s)
   }
   return false
}
export function takeGrade(s){
   const v=s.v;
   let frames=s.stock.reduce((sum,a)=>sum+a.quality*a.frames,0)/v.maxCues;
   const fraction=s.k/v.size;
   const pace=clamp((s.clock-s.t)/(v.limit*.414),0,1);
   const grip=clamp((s.tokens*.75+s.bonus*1.315+s.flips*.751)/max(1,s.goalTokens*.571),0,1);
   const clean=clamp(1-.126*s.miss-.108*s.retries-.061*s.blocks,0,1);
   return [fraction*29,frames*37,fraction*(pace*8+7*s.quickCount/v.size),fraction*grip*9,fraction*clean*10]
}
export function takeScore(s){
   return clamp(round(takeGrade(s).reduce((a,b)=>a+b,0)),0,100)
}
export function takeTick(g,o,dt){
   const s=o.take,rec=g.book.save.stats;
   const gold=max(0,rec.cornerGold-s.gold);
   if(gold>s.bonus){s.chain++;s.bestChain=max(s.chain,s.bestChain);s.bonusPulse=.392}
   s.bonus=gold;s.bends=max(0,rec.cornerBends-s.turns);
   if(!g.onFoot&&s.phase==='home')onRoad(g,s);
   if(s.phase==='drive')s.road+=max(0,g.p.speed*dt);
   o.score=s.score=takeScore(s);
   o.left=max(0,s.clock-s.t);
   if(s.phase==='done'){
      if(s.ended<=0){
         g.timeScale=1;
         return 'done'
      }
   }else if(o.left<=0){
      s.fail='胶片用完了。下次看到青色灯条就弹射，等车顶的金环对齐再换索。';
      g.timeScale=1;return 'lost'
   }
}
export function finishTake(g,o,book){
   processNegative(o);
   const s=o.take,x=book.save.stats;
   x.shotSeconds+=s.t;x.shotDistance+=s.road;x.shotBoxes+=s.k;x.shotCues+=s.kept;x.shotSwap+=s.swaps;
   x.shotBest=max(x.shotBest,s.bestChain);
   if(!s.miss&&!s.blocks&&!s.retries&&!g.d.run.assist)x.shotClean++;
   o.takeBonus=Math.floor(s.tokens*15+s.bonus*55+s.quickCount*39+s.swaps*29+s.flips*55);
   o.takeSummary={boxes:s.k,kept:s.kept,entered:s.entered,chain:s.bestChain,bonus:s.bonus,swaps:s.swaps,
        meters:s.road,flips:s.flips,perfect:s.perfect,score:s.score,clock:s.t,tokens:s.tokens,splices:s.retries};
   o.takeBonus+=sealCut(g,o,s);
   return o.takeBonus
}
