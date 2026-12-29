import {schools,bearing,coast,freeArc,tetherCourse,reel,zipCourse,zipArc,arcBounds,tideDistance} from './shoalPath';
const {hypot,sin,cos,atan2,min,max,exp,round}=Math;
const clamp=(n,a,b)=>min(b,max(a,n));
const int=(n,m=86400000)=>Number.isInteger(n)?clamp(n,0,m):0;
const pair=(a,m)=>[int(a?.[0],m),int(a?.[1],m)];
export function crossingBook(o){
   const list=Array.isArray(o?.scales)?o.scales.slice(0,64):[];
   let rides=pair(o?.rides,99999),slot=o?.slot,route=null;
   if(slot&&[1,-1].includes(slot.way)&&Array.isArray(slot.marks)&&slot.marks.length<8){
      let marks=slot.marks.map(n=>[-1,0,1,2].includes(n)?n:-1);
      route={way:slot.way,marks,time:int(slot.time),retry:int(slot.retry,999),at:int(slot.at)}
   }
   return {rides,best:pair(o?.best),perfect:pair(o?.perfect,8),longest:pair(o?.longest,8),gold:pair(o?.gold,99999),
      scales:[...new Set(list.filter(i=>Number.isInteger(i)&&i>=0&&i<16))],slot:route,paused:!!route&&o?.paused===true}
}
const from=(way,k)=>way>0?k:8-k;
export function streak(marks){
   let perfect=0,centre=0,combo=0,longest=0,zip=0;
   for(let i of marks){
      if(i>0){perfect++;combo++;longest=max(longest,combo)}
      else combo=0;
      if(i===2)centre++;
      if(i===-1)zip++
   }
   return {perfect,centre,combo,longest,zip}
}
export function storeTide(r,v){
   if(!r||r.done){v.paused=false;return}
   v.slot={way:r.way,time:round(r.clock*1000),at:round(r.time*1000),marks:[...r.marks],retry:r.retry};
   v.paused=true
}
export function tideStart(g,s,way,slot=null){
   const fleet=s.region.makeShoal();
   let v=g.book.save.yun.tide;
   if(slot)way=slot.way;
   let r=s.tide={fleet,way,marks:slot?[...slot.marks]:[],clock:(slot?.time||0)/1000,
     time:(slot?.at||0)/1000,retry:slot?.retry||0,pulled:false,auto:false,phase:'rest',grade:0,flash:0,
     lean:0,grab:0,aim:0,look:0,lookTime:0,view:0,beat:0,pearl:-1,cool:.244,hot:false};
   s.dropping=false;s.aboard=s.challenge=s.lift=s.intro=null;g.fly.hint.wind=null;s.stamp=null;s.free=true;s.target=s.at=0;s.flash=0;
   document.body.classList.add('yunCurrent');
   fleet.group.visible=true;g.fly.district(fleet.basin);
   g.fly.hint.tide=r;g.fly.hint.active=false;
   g.clear();
   resetPost(g,r,true);
   storeTide(r,v)
}
export function tideEnd(g,s,clear=false){
   let r=s?.tide;
   if(!r)return;
   let v=g.book.save.yun.tide;
   if(!clear)storeTide(r,v);else v.slot=null;
   v.paused=false;
   r.fleet.group.visible=false;
   s.tide=null;
   g.fly.hint.tide=null;g.fly.hint.wind=null;
   g.fly.district(s.region);
   document.body.classList.remove('yunCurrent');
   g.p.handTarget=null;g.p.hooked=g.p.zip=g.p.sweet=false;
   g.clear()
}
function base(r,i=r.i){return r.fleet.fish[i-1]?.board||schools[i]}
function place(g,r){
   let p=g.p,o=base(r);
   p.x=o.x;p.y=o.y+(r.i===8?.055:.041);p.z=o.z;
   p.vx=o.vx||0;p.vy=o.vy||0;p.vz=o.vz||0;
   p.air=false;p.gliding=false;p.bank=0;p.speed=0;p.trick=null;
   p.handTarget=null;p.hooked=p.zip=p.sweet=false;
   p.mesh.userData.walk(0,0,r.time)
}
function resetPost(g,r,cut=false){
   r.i=from(r.way,r.marks.length);r.next=r.i+r.way;
   r.phase='rest';r.leg=min(r.i,r.next);r.rest=0;r.elapsed=0;r.lean=0;r.hot=false;r.pearl=-1;
   r.fleet.shift(r.time);
   g.fly.init(base(r).y+.039);
   if(r.i>0&&r.i<8)g.fly.board(base(r),true);
   g.fly.hint.tide=r;
   place(g,r);
   let p=g.p;
   r.angle=bearing(p,base(r,r.next));p.a=r.angle;
   r.q=tetherCourse(p,r.next,r.time);
   r.lastCamera=cut?null:r.lastCamera;
   r.points=streak(r.marks);
   if(cut){
      g.face(p.a);g.ped.visible=true;
      g.ped.position.set(p.x,p.y,p.z);g.ped.rotation.y=-p.a;
      g.snap()
   }
}
function toss(g,r,zip=false){
    const p=g.p;
    r.phase=zip?'fast':'swing';r.rest=r.elapsed=0;r.lookTime=r.look=0;
    r.hot=r.warn=false;r.arc=null;r.flash=0;
    r.q=tetherCourse(p,r.next,r.time);
    if(zip)r.run=zipCourse(p,r.next,r.time);
    g.fly.launch(0,9,0);
    const a=zip?base(r,r.next):r.q.anchor;
    let h={x:a.x,y:a.y,z:a.z,len:tideDistance(p,a),zip,side:r.leg%2?-1:1,signal:false,travel:0,duration:0};
    p.handTarget=h;p.hooked=true;p.zip=zip;p.airTime=0;
    p.x=r.q.start.x;p.y=r.q.start.y;p.z=r.q.start.z;
    g.sound.latch();g.sound.fx(zip?'dash':'foldout',.468)
}
function jump(g,r,auto){
   const p=g.p;
   r.arc=coast(r.q,r.elapsed,r.lean,auto);
   r.phase='sail';r.elapsed=0;r.hot=false;
   p.handTarget=null;p.sweet=p.hooked=false;
   p.burst=r.arc.hot?.464:.153;
   const {vx,vy,vz}=r.arc;
   p.vx=vx;p.vy=vy;p.vz=vz;p.speed=hypot(vx,vz);
   r.grade=r.arc.grade;
   r.word=auto?'自动松索':r.grade===2?'正中金心':r.grade===1?'金弧借力':r.arc.err<0?'松得稍早':'松得稍迟';
   r.flash=.912;
   g.sound.fx(r.grade===2?'clink':r.grade?'wings':'dash',.69);
   if(r.grade)g.vibrate(.128,.371)
}
function finish(g,r){
   const v=g.book.save.yun.tide,k=r.way<0?1:0;
   r.i=from(r.way,8);r.done=true;r.phase='done';r.points=streak(r.marks);
   v.slot=null;v.paused=false;
   const time=round(1000*r.clock),{perfect,longest,zip}=r.points;
   const best=!(v.best[k]&&v.best[k]<=time)&&!zip;
   if(best)v.best[k]=time;
   v.perfect[k]=max(v.perfect[k],perfect);v.longest[k]=max(v.longest[k],longest);
   const gold=perfect===8&&r.retry===0;
   if(gold)v.gold[k]++;
   const bonus=v.rides[k]===0?420:0;
   v.rides[k]++;
   r.gain=bonus+perfect*62+(gold?418:0)+24*(8-zip);
   r.gold=gold;r.best=best;
   g.book.reward(r.gain,(bonus?141:0)+perfect*16);
   g.fly.init(base(r).y+.04);g.fly.hint.tide=r;
   place(g,r);g.p.a=r.i===8?-1.773:-.095;g.face(g.p.a);
   g.ped.position.copy(g.p);g.ped.rotation.y=-g.p.a;
   g.sound.fx(gold?'farebox':'dingring',.85);
   g.yun.save(true);
   g.view('yun',{page:'crossed',cross:{way:r.way,unlock:r.unlock,gold,best,gain:r.gain,time,marks:[...r.marks],retry:r.retry,...r.points}})
}
function touchDown(g,r){
   const zip=r.phase==='fast',grade=zip?-1:r.arc.grade;
   r.marks.push(grade);r.flash=.538;r.grade=grade;
   r.word=zip?'追上鱼灯':grade?'落稳　·　'+streak(r.marks).combo+' 连':'平稳落脚';
   g.sound.fx(zip?'foldout':'latch',.394);
   if(r.marks.length===8){finish(g,r);return}
   resetPost(g,r);
   g.yun.save(true)
}
function movement(p,v,r,dt){
   const {x,y,z}=v;
   p.vx=(x-p.x)/dt;p.vy=(y-p.y)/dt;p.vz=(z-p.z)/dt;
   p.x=x;p.y=y;p.z=z;p.speed=min(75,hypot(p.vx,p.vz));p.airTime+=dt;
   p.bank=midStep(p.bank,r.phase==='swing'?r.lean*.48:0,8,dt);
   const a=atan2(p.vx,-p.vz);
   p.a+=turn(a-p.a)*(1-exp(-8*dt));
   p.mesh.userData.fly(p.vx,p.vy,p.vz,p.hooked,r.time)
}
const turn=x=>atan2(sin(x),cos(x));
const midStep=(p,v,k,dt)=>p+(v-p)*(1-exp(-k*dt));
function glow(g,r,orb){
   if(r.pearl>=0)return;
   let v=g.book.save.yun.tide;
   for(let side=0;side<2;side++){
      const tier=r.leg*2+(r.way>0?side:1-side);
      const ring=r.q.gates[side],gap=hypot(orb.x-ring.x,orb.y+1.191-ring.y,orb.z-ring.z);
      if(gap<2.074){
         r.pearl=tier;r.grab=.76;
         if(!v.scales.includes(tier)){
            v.scales.push(tier);g.book.reward(83,26);
            if(v.scales.length===16){
               r.unlock=true;g.book.reward(1230,350);
               g.sound.fx('farebox',.651)
            }
            g.yun.save(true)
         }
         g.vibrate(.082,.161);g.sound.fx('clink',.445,side?.643:-.643)
      }
   }
}
export function tideStep(g,r,dt){
   if(r.done)return;
   const p=g.p;
   r.time+=dt;
   if(r.marks.length||r.phase!=='rest')r.clock+=dt;
   r.flash=max(0,r.flash-dt);r.cool=max(0,r.cool-dt);r.grab=max(0,r.grab-dt);
   r.lookTime=max(0,r.lookTime-dt);
   if(!r.lookTime)r.look*=exp(-dt*2.936);
   r.fleet.shift(r.time);
   p.burst=max(0,p.burst-dt);
   let push=+g.down('d')- +g.down('a');
   if(r.phase==='rest'){
      r.rest+=dt;
      place(g,r);
      r.q=tetherCourse(p,r.next,r.time);
      p.a=bearing(p,base(r,r.next));
      r.lean=midStep(r.lean,push,8,dt);
      if(r.auto&&r.rest>=.993)toss(g,r,true);
      return
   }
   r.elapsed+=dt;
   if(r.phase==='fast'){
      let time=min(r.run.span,r.elapsed);
      let aim=base(r,r.next);
      Object.assign(p.handTarget,{x:aim.x,y:aim.y,z:aim.z,duration:time});
      movement(p,zipArc(r.run,time),r,dt);
      if(time===r.run.span)touchDown(g,r);
      return
   }
   if(r.phase==='swing'){
      if(push||g.down(' '))r.lean=midStep(r.lean,push,7.832,dt);
      let tip=reel(r.q,r.elapsed,r.lean);
      movement(p,tip,r,dt);glow(g,r,tip);
      let a=tip.phase;
      r.hot=a>=arcBounds[0]&&a<=arcBounds[1];
      p.sweet=r.hot;
      Object.assign(p.handTarget,{len:tip.length,duration:r.elapsed,signal:r.hot});
      if(r.hot&&!r.warn){r.warn=true;g.sound.fx('ratchet',.372);g.vibrate(.046,.163)}
      if(a>=arcBounds[2]||a>=.52&&!g.down(' '))jump(g,r,a>=arcBounds[2]);
      return
   }
   if(r.phase==='sail'){
       let q=r.arc,t=min(r.elapsed,q.duration),f=t/q.duration;
       p.gliding=f>.063&&f<.74;
       movement(p,freeArc(q,t),r,dt);
       if(t<.527&&r.pearl<0)glow(g,r,p);
       if(t>=q.duration)touchDown(g,r)
   }
}
export function tideKey(g,r,k,exit){
    if(r.done){exit();return true}
    if(k==='m'||k==='l'||k==='2'){g.yun.open('tide',0);return true}
    if(['esc','tab','p','h','z','program'].includes(k))return false;
    if(k==='r'){
       if(r.phase==='rest'&&r.marks.length)r.marks.pop();
       r.clock+=2.54;r.retry++;r.auto=false;
       resetPost(g,r,true);
       g.yun.save(true);return true
    }
    if(k==='g'){r.lookTime=r.look=0;return true}
    if(k==='v'){r.view=(r.view+1)%4;r.lookTime=r.look=0;
       g.toast(['追尾','斜侧','近身','鱼灯全景'][r.view]+'　·　'+(r.view+1)+' / 4',1.231);return true}
    if(k==='e'||k==='x'){exit();return true}
    if(k==='t'){r.auto=!r.auto;return true}
    if(k===' '||k==='q'){
       r.auto=false;
       if(r.phase==='rest')toss(g,r,k==='q');
       return true
    }
    if(k==='f'||k==='enter'){g.yun.open('tide',0);return true}
    return true
}
