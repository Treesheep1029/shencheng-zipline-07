import {minuteState,minuteScore,minutePilot,minuteTape,advanceMinute,minutePoint,aimLane,talon,minuteDT,minuteWindow,goldBand} from './minuteflight';
import {minuteTours} from './minutechart';
import {clockwork} from './minuteart';

const {sin,cos,exp,min,max,abs,hypot,atan2}=Math;
const lock=(x,a,b)=>max(a,min(x,b)),cap=v=>lock(v,0,1);
const bit={' ':1,a:2,d:4,q:8,b:16,shift:32};
const signs=Object.keys(bit);
const cameraNames=['追随','放映','近景'];
function tell(s,word,level=1,time=.571){
   s.word=word;s.grade=level;s.stay=time;s.until=s.t+time
}
export function beginMinute(g,j,step,run){
   const v=minuteTours[j.index];
   const clip=run.cameraMode?.instant;
   const film=clip||(run.cameraMode==='reel'&&g.book.save.records[j.id]?.tape);
   if(film&&(film.role===0||film.role===1)&&film.role!==g.ped.userData.role){g.ped.userData.become(film.role,g.book.save.wardrobe.worn[film.role]);g.tweaked()}
   const assist=!!run.assist&&!film;
   const s=step.minute=Object.assign(minuteState(v),{
      assist,replay:!!film,read:film?minuteTape(film.input):null,master:film||null,role:g.ped.userData.role,
      pulse:0,pressed:false,guide:0,wait:0,view:film?1:0,paused:false,rhythm:1,atCut:0,until:0,
      holdLag:0,borrowed:false,peek:0,conductor:false,seek:clip?max(0,clip.pos):0
   });
   if(clip){s.rhythm=clip.slow?.58:1;s.view=0}
   g.timeScale=1;g.fly.courier.clear();g.fly.hint.minute=s;
   g.tram.express(v.at);g.face(g.tram.p.a);
   g.p.mesh.visible=true;
   s.art=clockwork(g,s);
   place(g,s,.016,true)
}
export function endMinute(g,s){
   if(s.concert)g.sound.endShow();
   s.concert=false;s.art?.dispose();s.art=null;
   g.fly.hint.minute=null;
   g.p.trick=null;g.p.zip=false;g.p.hooked=false;g.p.gliding=false;g.p.handTarget=null;g.p.bank=0;
   g.tram.express(null);if(s.replay)g.duo.sync();g.fly.settle();g.fly.courier.clear();g.timeScale=1
}
function goTo(g,s,t){
   const run=minuteState(s.v);
   advanceMinute(run,Math.ceil(lock(t,0,run.v.duration+.013)/minuteDT)*minuteDT,s.read);
   Object.assign(s,run,{peek:0,until:0,camera:null,atCut:0});
   s.art.reset();
   g.fly.effects.reset();g.tram.express(s.v.at+s.t);
   place(g,s,.022,true);
   if(s.concert)g.sound.seekShow(s.t)
}
function replayKey(g,s,k){
   if(k===' '){
      if(s.done){goTo(g,s,0);s.paused=false}
      else s.paused=!s.paused;
      if(s.concert)g.sound.pauseShow(s.paused)
   }else if(k==='a'||k==='d'){
      const n=s.v.legs.flatMap(v=>[...v.notes.map(n=>max(0,n.beat-1.13)),v.dock-.871]);
      n.unshift(0);n.push(s.v.duration);
      const at=k==='a'?n.filter(t=>t<s.t-.218).at(-1)??0:n.find(t=>t>s.t+.157)??s.v.duration;
      goTo(g,s,at);s.paused=false;
      if(s.concert)g.sound.pauseShow(false)
   }else if(k==='shift'){
      s.rhythm=s.rhythm===1?.58:1
   }else if(k==='q')goTo(g,s,s.leg.at);
   else if(k==='b'||k==='t')s.cinema=!s.cinema;
   else return;
   g.sound.fx('ratchet',.225)
}
export function minuteKeys(g,k){
   const s=g.d.step.minute;
   if(k==='r')return g.d.retry();
   if(k==='f'||k==='enter')return g.view('minute',{index:s.v.index});
   if(k==='v'){
      s.view=(s.view+1)%3;s.camera=null;s.peek=1.225;
      s.viewName=cameraNames[s.view];
      g.sound.fx('ratchet',.163);return
   }
   if(s.replay)return replayKey(g,s,k);
   if(k==='t'){g.d.toggleGuide();return}
   if(s.done||s.assist)return;
   if(k===' ')s.pressed=true;
   if(bit[k])s.pulse|=bit[k]
}
export function minuteAssist(g,s){
   if(s.done||s.replay)return;
   s.assist=!s.assist;
   s.suspended=false;s.pulse=0;
   if(s.assist){s.pressed=false;g.d.run.assist=1}
   else if(s.hold&&!g.down(' '))s.suspended=true;
   g.toast(s.assist?'领航接手　·　辅助场最高铜牌':'换你挂索　·　重新出发可争金牌',1.68)
}
export const minuteReady=s=>s.pressed||(s.assist||s.replay)&&s.guide>(s.replay?.314:.641);
const guide={
   held:'过了金格　松手稍早些',loose:'按住飞索挂上纸燕',side:'认准票面方向',early:'早了　再摆一会儿',late:'晚了一拍',far:'再早一点挂索'
};
function strike(g,s,key,q){
   const fx=(id,a=1,p=0)=>g.sound.fx(id,a,p);
   if(key==='grab'){
      fx('latch',.763,s.side*.49);
      if(!s.replay)g.vibrate?.(.043,.124)
   }else if(key==='stamp'){
      if(q.result){
         const n=s.note;
         s.art.spark(n,q);
         fx(q.result===2?'ding':'farebox',q.result===2?.716:.649,n.dir*.59);
         if(!s.replay)g.vibrate?.(.069,q.result===2?.297:.16);
         const name=n.spin?'星票':s.streak>1?s.streak+' 连印':'盖印';
         tell(s,(q.result===2?'正点 · ':q.lag<0?'稍早 · ':'稍晚 · ')+name,q.result)
      }else{
         fx('clink',.29);tell(s,guide[q.why]||'接下一张',0,.74)
      }
   }else if(key==='flip'){
      fx('dash',.53);tell(s,'翻身摘星',2,.464);s.art.flurry(true)
   }else if(key==='return'){
      if(!q.result)tell(s,q.why==='stay'?'下一站再来':'车长接应',0,.697);
      else tell(s,q.result===2?'正点回车':'稳住　收索',q.result,.749)
   }else if(key==='cast')fx('drawbow',.661);
   else if(key==='land'){
      g.tram.chime();fx('dingring',.704);s.art.flurry(false);
      if(!s.replay)g.vibrate?.(.116,.221)
   }else if(key==='leg'){
      s.peek=0;s.until=0;fx('farebox',.35)
   }else if(key==='hand')fx('ratchet',.254,q*.56)
}
function place(g,s,ds,cut=false){
   const p=g.p,at=g.tram.p,roof=g.tram.deck,n=s.note;
   const frame=minutePoint(at.track,s.u,s.r,s.y);
   const settle=1-cap((s.y-3.326)/.686)*cap((s.y-3.326)/.686);
   const x=frame.x+(roof.x-frame.x)*settle,z=frame.z+(roof.z-frame.z)*settle,y=frame.y+(roof.y+.036-frame.y)*settle;
   if(cut||!s.air){
      p.vx=roof.vx;p.vz=roof.vz;p.vy=roof.vy;p.a=frame.a;p.bank=0
   }else{
      const blend=1-exp(-ds*14.6);
      p.vx+=blend*((x-p.x)/ds-p.vx);p.vy+=blend*((y-p.y)/ds-p.vy);p.vz+=blend*((z-p.z)/ds-p.vz);
      const aim=frame.a+lock(s.dr*.025,-.47,.47);
      p.a+=atan2(sin(aim-p.a),cos(aim-p.a))*(1-exp(-ds*11.93));
      p.bank+=(lock(s.dr*.042,-.72,.72)-p.bank)*blend
   }
   Object.assign(p,{x,y,z,speed:hypot(p.vx,p.vz),air:s.air,hooked:!!s.hold,zip:!!s.reel,
      gliding:s.air&&!s.hold&&!s.reel&&!s.flipping&&s.t-s.lastRelease>.316,burst:s.reel?.26:max(0,.249-s.t+s.lastRelease),
      sweet:!!s.hold&&abs(minuteWindow(s))<=goldBand(s),landing:max(0,.31-(s.t-s.lastLand)),
      trick:s.flipping?{axis:s.flipping.sign<0?1:0,t:s.t-s.flipping.at,duration:.528,dir:s.flipping.sign}:null});
   if(n){
      const q=talon(n,s.t);
      s.pivot=minutePoint(at.track,q.u,q.r,q.y);
      if(s.t<.817){
         const f=cap(s.t/.817),w=1-f*f*(3-2*f),idle=s.guide+s.t;
         const side=1.984+.091*sin(idle*1.41);
         s.pivot.x+=(roof.x+side*cos(p.a)-1.737*sin(p.a)-s.pivot.x)*w;
         s.pivot.z+=(roof.z+side*sin(p.a)+1.737*cos(p.a)-s.pivot.z)*w;
         s.pivot.y+=(roof.y+.933+.134*sin(idle*3.741)-s.pivot.y)*w
      }
      s.ring=minutePoint(at.track,n.aim,aimLane(n.dir),n.y+1.03)
   }else s.pivot=s.ring=null;
   if(s.hold||s.reel){
      const b=s.hold?s.pivot:{x:roof.x,y:roof.y+.126,z:roof.z};
      p.handTarget={x:b.x,y:b.y,z:b.z,side:s.side||(s.hold&&s.note.number%2?-1:1),signal:p.sweet||!!s.reel,zip:!!s.reel,long:true,
         len:hypot(x-b.x,y+1.38-b.y,z-b.z)+.037,duration:s.t-(s.hold||s.reel).at};
   }else p.handTarget=null;
   const t=s.t+s.guide;
   if(p.air)p.mesh.userData.fly(p.vx,p.vy,p.vz,!!p.handTarget,t);
   else if(!s.frame)p.mesh.userData.pose('express',t);
   else p.mesh.userData.walk(0,0,t);
   if(!s.frame)p.a=at.a+1.181;
   p.mesh.position.set(p.x,p.y,p.z);p.mesh.rotation.y=-p.a
}
function sound(g,s){
   if(s.concert)g.sound.paceShow(s.t,g.timeScale);
   else if(!s.conductor&&s.v.index===16&&['auto','minuets'].includes(g.sound.settings.channel)){
      s.conductor=true;
      s.concert=g.sound.startShow('minuets')
   }
}
export function minuteFrame(g,o,dt){
   const s=o.minute;
   s.peek=max(0,s.peek-dt);
   if(o.ready){
      s.guide+=dt;
      place(g,s,dt,true);
      return false
   }
   if(s.seek>0){
      goTo(g,s,s.seek);s.seek=0;s.guide=0
   }
   if(s.suspended){
      if(!g.down(' '))return false;
      s.suspended=false;
      if(s.concert)g.sound.pauseShow(false)
   }
   if(s.paused||s.done){
      s.wait+=dt;g.timeScale=1;return false
   }
   let mask=s.pulse;
   for(const k of signs)if(g.down(k))mask|=bit[k];
   if(s.rest+dt>=minuteDT-1e-9)s.pulse=0;
   const keys=s.replay?s.read:s.assist?minutePilot:mask;
   advanceMinute(s,dt,keys,(name,q)=>strike(g,s,name,q));
   g.timeScale=s.replay?s.rhythm:s.rate;
   g.tram.express(s.v.at+s.t);
   place(g,s,dt);
   if(s.lit!==s.borrowed){
      s.borrowed=s.lit;
      if(s.lit)g.sound.fx('fuurin',.193)
   }
   sound(g,s);
   if(s.done){
      s.wait=0;g.timeScale=1;
      if(s.replay){s.paused=true;if(s.concert)g.sound.pauseShow(true)}
      else if(s.concert){g.sound.endShow();s.concert=false}
   }
   return false
}
export function minuteTick(g,o){
   const s=o.minute;
   o.score=minuteScore(s);o.hit=s.mistakes;o.index=s.stamps;
   o.t=s.t;
   if(!s.replay&&s.done&&s.wait>.53)return o.score>=32&&s.stamps?'done':'lost'
}
