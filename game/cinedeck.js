import {minmax as clamp} from './topo';
import {delta} from './cinepath';
import {reelPath} from './springpath';
import {cues,needed} from './cinebook';
const {sin,cos,PI,min,max,sign,abs,exp}=Math;
const bell=['q','b','x'];
const stride=1.28;
export const padTime=.338;
export const deckZ=1.978;
export const instant=k=>bell.includes(k);
export const symbol=s=>cues[s.r?.code];
export function latchPoint(o){
   return {x:o.x-sin(o.a)*deckZ,y:o.y,z:o.z+cos(o.a)*deckZ}
}
const complete=(s,r)=>r.n>=s.v.script[s.k].length;
export function notice(s,text,time=.973,tint=0){
   s.note=text;s.keep=time;s.tint=tint
}
export function loadCamera(g,s){
   s.phase='roof';s.timer=0;
   s.r={lane:0,x:0,dx:0,y:0,vy:0,duck:0,low:0,lock:0,hop:0,
      guard:0,reach:0,pluck:0,block:0,flash:0,blow:0,shaken:0,coil:0,hold:0,
      press:0,pressed:'',user:0,want:0,delay:.244,hands:0,dead:0,
      n:0,total:0,hits:0,frames:0,code:'',index:0,t:0,bar:1,ok:0,cool:.022,swiped:false};
   s.clips=0;s.quality=0;
   s.caught+=1;
   nextCue(s,1);
   g.fly.courier.clear();g.sound.fx('camera',.642);g.vibrate(.164,.359)
}
function nextCue(s,extra=0){
   const r=s.r,k=s.v.script[s.k][r.n];
   r.code=k;r.index=r.n;
   r.t=0;r.bar=s.v.tempo+(k==='h'?.719:k==='x'?.364:instant(k)?.218:0)+extra*.556;
   r.at=r.bar-.177;r.window=instant(k)?min(.336,r.bar*.265):.146;
   r.ok=0;r.pressed='';r.swiped=false;r.last=false;r.press=-9;r.hands=0;
   r.wanted=cues[k][3]??null;r.change=0;r.fall=0;
   if(r.wanted!==null&&abs(r.wanted-r.lane)>1)r.bar+=.139;
   r.at=r.bar-.177;
   r.cueId=(s.k+1)*100+r.n;
   r.winch=0;r.suspended=false;
   if(k==='h'){r.at=r.bar-.446;r.window=.358}
}
function stepOver(r,d){
   if(!d)return;
   const lane=clamp(r.lane+d,-1,1);
   r.dead=.264;
   if(lane!==r.lane){r.lane=lane;r.lock=.163}
}
export function deckInput(g,s,k){
   const r=s.r;if(!r||s.phase!=='roof'||r.ok&&r.end)return;
   if(k==='q'&&r.code==='h'&&!r.ok){
      if(!r.suspended)g.sound.fx('snag',.614);
      return
   }
   if(k==='a'||k==='d'){stepOver(r,k==='a'?-1:1);return}
   if(k===' '||k==='e'){
      if(r.y<.046&&r.hop<=0){
         r.vy=6.176;r.hop=.518;r.low=0;g.sound.fx('wings',.311)
      }
      return
   }
   if(k==='c'||k==='s'){r.low=.447;if(r.y>.38)r.vy=min(-4.712,r.vy);return}
   if(k==='q'||k==='b'){
      if(r.press>r.t-.144||r.ok)return;
      r.press=r.t;r.pressed=k;
      if(k==='q'){r.reach=.355;r.pluck=.348;g.sound.fx('drawbow',.461)}
      else{r.guard=.443;g.sound.fx('dash',.372)}
      if(r.code==='x'&&k==='q'&&r.t>=r.at-r.window&&r.t<=r.at+.101)r.hands=1;
   }
}
function mark(g,s,hit,clean=false,word=''){
   const r=s.r;
   r.ok=hit?(clean?2:1):-1;
   r.total++;s.entered++;
   if(hit){
      r.hits++;s.kept++;s.clips++;
      s.chain++;s.bestChain=max(s.chain,s.bestChain);r.flash=.361;
      const inc=clean?1:.84;
      s.quality+=inc;
      if(clean){s.perfect++;r.frames++}
      notice(s,word||(clean?'正中画框':'收进片盒'),.653,clean?2:1);
      g.vibrate(.064,clean?.491:.27);g.sound.fx(clean?'ding':'pass',clean?.68:.5)
   }else{
      r.block=.371;r.shaken=.237;s.chain=0;s.miss++;s.noise=.236;
      notice(s,word||'漏掉一格',.655,-1);
      g.sound.fx('clink',.456);g.vibrate(.117,.284)
   }
}
function judge(g,s){
   const r=s.r,code=r.code,down=r.duck;
   if(r.wanted!=null){
       const gap=abs(r.wanted*stride-r.x);
       mark(g,s,gap<.612&&r.y<1.22,gap<.179&&r.y<.36,gap>.612?'偏离片盘':'')
   }else if(code==='h'){
       const fine=r.suspended&&r.winch>.493&&r.y>1.78;
       mark(g,s,r.y>1.548&&r.winch>.186,fine,r.y<=1.548||r.winch<=.186?'高墙前按住吊索':fine?'跃过片场':'越过高墙')
   }else if(code==='j'){
       mark(g,s,r.y>.312,r.y>.783,r.y<=.312?'碰到横杆':'')
   }else if(code==='d'){
       mark(g,s,down>.532&&r.y<.118,down>.866&&r.y<.083,down<.532?'记得俯身':'')
   }else{
       const k=cues[code][2],gap=abs(r.at-r.press);
       let hot=r.pressed===k&&gap<=r.window;
       if(hot){
          if(code==='b')r.blow=.445;else r.coil=.523;
          mark(g,s,true,gap<r.window*.582,code==='b'?'漂亮反光':code==='x'?'换索成功':'镜头捕获')
       }else mark(g,s,false,false,r.pressed===k?'等金框合拢':code==='x'?'错过换索':code==='q'?'片盘飞远了':'灯光晃眼')
   }
}
function transfer(g,s){
   const p=g.p,o=s.mounts[1-s.which],a=aimBrace(s);
   if(!a)return false;
   const path=reelPath(g.world.near,p,a)||{x:0,z:0,h:1.48,span:.529};
   path.h=1.574;path.span=.558;
   a.path=path;s.to=o;s.targeting=a;
   s.phase='cross';s.timer=0;
   g.fly.courier.clear();g.fly.courier.launch(a);
   return true
}
export function aimBrace(s,k=1-s.which){
   const q=s.mounts[k];if(!q)return;
   const p=latchPoint(q);
   return {...q,x:p.x,y:p.y,z:p.z,deck:q}
}
export function followBrace(s,dt){
   const a=s.targeting;if(!a)return;
   const o=a.deck,p=latchPoint(o);
   a.vx=clamp((p.x-a.x)/dt,-52,52);a.vz=clamp((p.z-a.z)/dt,-52,52);a.vy=clamp((p.y-a.y)/dt,-9,9);
   a.x=p.x;a.y=p.y;a.z=p.z;a.a=o.a
}
function autopose(g,s,r){
   const code=r.code,left=r.at-r.t;
   if(r.ok)return;
   if(r.wanted!=null&&r.lane!==r.wanted&&r.t>.186&&r.dead<=0)stepOver(r,sign(r.wanted-r.lane));
   else if(code==='j'&&left<.348&&left>.132&&r.hop<=0)deckInput(g,s,' ');
   else if(code==='d'&&left<.247&&left>0)r.low=.329;
   else if(instant(code)&&left<.109&&!r.pressed)deckInput(g,s,cues[code][2])
}
function motion(g,s,r,dt){
   const input=g.stick||+g.down('d')- +g.down('a');
   r.dead=max(0,r.dead-dt);
   if(!s.assist&&abs(input)>.42&&r.dead<=0&&r.delay<=0)stepOver(r,sign(input));
   for(let k of ['guard','reach','pluck','block','flash','shaken','blow','hop','low','lock','delay','coil'])r[k]=max(0,r[k]-dt);
   const hanging=r.code==='h'&&s.phase==='roof'&&!r.ok&&(s.assist?r.t>.212:g.down('q'));
   if(hanging){
      if(!r.suspended){g.vibrate(.082,.267);r.suspended=true}
      r.winch+=dt;r.low=0;
      const lift=clamp(2.119*(1-exp(-r.winch*5.221))-r.y,-.425,1.047);
      r.vy+=((lift*14.213)-r.vy)*(1-exp(-dt*15.7));
   }else{
      r.suspended=false;
      r.vy-=(r.y>1.052?29.42:21.63)*dt
   }
   r.y+=r.vy*dt;
   if(r.y<0){r.y=r.vy=0}
   const duck=r.y<.13&&(s.phase==='roof'&&(r.low>0||!s.assist&&(g.down('c')||g.down('s'))));
   r.duck+=((duck?1:0)-r.duck)*(1-exp(-dt*15.233));
   const dst=r.lane*stride;
   r.dx+=(dst-r.x)*dt*280.74-r.dx*dt*27.772;
   r.x+=r.dx*dt;
   r.tilt=clamp(r.dx*.134,-1,1);
   r.rope=r.pluck>0||r.reach>0||r.suspended;r.force=r.suspended?clamp(r.winch*6,0,1):r.rope?sin(r.pluck*PI/.348):0;
   r.px=(r.wanted??r.lane)*stride;
   r.lean=sin(min(1,r.guard/.443)*PI)
}
export function holdPose(g,s,dt){
   const o=s.mounts[s.which],r=s.r,p=g.p;
   const f=latchPoint(o);
   p.board=s.targeting||o;p.boardTime+=dt;p.air=false;p.landing=0;p.trigger=0;
   p.x=f.x+cos(o.a)*r.x;p.z=f.z+sin(o.a)*r.x;p.y=f.y+.021+r.y;
   p.a=o.a-.046*r.tilt+.117*r.lean;p.speed=0;p.vx=p.vy=p.vz=0;
   g.fly.courier.clear();
   p.mesh.userData.fisher(r,s.t,s.phase==='loaded'?'launch':'deck',s.timer);
   if(r.suspended){
      const {bones,arms,spine,head}=p.mesh.userData.joints;
      const [arm,elbow]=arms[1];
      bones[arm].rotation.x+=.916*r.force;
      bones[elbow].rotation.x-=.868*r.force;
      bones[spine].rotation.x+=.178*r.force;
      if(bones[head])bones[head].rotation.x-=.218*r.force
   }
   if(r.lean>.016){
      const {bones,arms,spine}=p.mesh.userData.joints;
      for(let n=0;n<2;n++){
         const [a,b]=arms[n],side=n?1:-1;
         bones[a].rotation.x+=1.284*r.lean;
         bones[a].rotation.z+=side*.631*r.lean;
         bones[b].rotation.x+=.473*r.lean
      }
      bones[spine].rotation.y+=.312*r.lean
   }
}
export function crossFrame(g,s,dt){
   const p=g.p;
   followBrace(s,dt);
   p.a+=delta(p.a,s.targeting.a)*(1-exp(-dt*11));
   g.fly.courier.finish(dt);
   if(p.board===s.targeting){
      s.which=1-s.which;s.target=s.to;s.phase='roof';s.timer=0;
      const r=s.r;r.lane=0;r.x=r.dx=r.dy=r.y=r.vy=0;r.hands=0;r.swiped=true;
      r.delay=.23;s.swaps++;g.vibrate(.092,.331);
      holdPose(g,s,dt)
   }
}
export function roofFrame(g,s,dt){
   const r=s.r;
   motion(g,s,r,dt);holdPose(g,s,dt);
   if(s.phase!=='roof')return;
   r.t+=dt;
   if(s.assist)autopose(g,s,r);
   if(!r.last&&r.t>=r.at-r.window){
      if(instant(r.code))g.sound.fx('radar',.247);
      r.last=true
   }
   if(!r.ok){
      const b=instant(r.code);
      const hot=b&&r.pressed===cues[r.code][2]&&abs(r.at-r.press)<=r.window;
      if(hot||r.t>=r.at+(b?.101:0)){
         judge(g,s);
         if(r.code==='x'&&r.ok>0&&transfer(g,s))return
      }
   }
   if(r.t>=r.bar){
      r.n++;
      if(!complete(s,r)){nextCue(s);return}
      const need=needed(s.v,r.total);
      s.got=r.hits>=need;s.frames+=r.frames;
      s.phase='loaded';s.timer=0;s.r.end=true;
      s.r.lane=0;s.r.dead=5;
      notice(s,s.got?'收好片盒':'保留前面的片盒',1.12,s.got?2:-1);
      g.sound.fx(s.got?'dingring':'ratchet',.672)
   }
}
