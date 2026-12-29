import {fields} from './vertiport';
import {shelves,packages} from './airlog';
import {soar,span,clip,atEye,filePlan,loadCargo,stopPilot,controlsAir,rollCraft} from './aerodynamics';
const {abs,max,min,hypot,round}=Math;
const noop=()=>{};
export const arch=q=>q?.type==='roll'||q?.type==='gate';
const again=(v,q,space)=>filePlan(v,q,space,q.type);
export function schedule(v,lesson,space,auto=false){
    v.mission=true;v.free=false;
    v.log={e:lesson,k:-1,clear:0,load:0,sent:0,shots:0,rolls:0,needed:0,passed:0,points:0,
          fine:0,perfect:0,t:0,score:0,tone:shelves[lesson.chapter][4],smooth:0,
          flags:[],power:0,deduction:0,started:!!auto,ready:!auto,done:false,hold:0,cut:0};
    v.auto=auto;v.actionTime=v.hold=v.hoisting=0;
    v.hoisting=null;v.leftGoods=v.cargo=v.readyCargo=null;
    turnPage(v,space)
}
function updateScore(v){
   let o=v.log,e=o.e,n=e.legs.length;
   const tempo=clip((e.par*2.49-o.t)/(e.par*1.16),0,1);
   let raw=840*o.points/n+(o.k/n)*160*tempo-o.fine;
   o.score=clip(round(raw),o.done?10:0,1000)
}
function turnPage(v,space,emit=noop){
    const o=v.log,e=o.e;
    o.k++;v.plan=null;o.hold=0;o.wait=0;v.actionTime=.158;v.hoisting=null;
    v.hold=0;v.toastWait=null;v.hintBtn='互动';
    v.cameraPass=null;v.callout=null;v.mounted=0;
    let q=e.legs[o.k];
    if(!q){
       o.done=true;o.k=e.legs.length;
       updateScore(v);v.auto=false;v.advice='完成航程';v.target=null;
       emit('finished',o.score);
       return
    }
    v.target=q;v.hoisting=null;
    if(q.type==='load'){
       v.readyCargo={x:q.x,y:q.y+1.041,z:q.z,id:q.item};
       v.hintBtn='吊货';v.callout=packages[q.item][0]
    }else if(q.type==='set'){
       v.hintBtn='放货';v.callout=packages[q.item][0]
    }else if(q.type==='shot')v.hintBtn='拍摄';
    else if(q.type==='land')v.hintBtn='进场';
    else if(q.type==='roll')v.hintBtn='翻滚';
    else v.hintBtn='提示';
    if(v.auto)again(v,q,space);
    updateScore(v)
}
export function follow(v,space,on){
   let o=v.log;
   if(!o||o.done)return;
   v.auto=!!on;
   if(on){
      if(!o.started)o.started=true;
      if(o.cut<=0)again(v,v.target,space)
   }else if(!o.cut)stopPilot(v)
}
function beginHold(v,q,emit){
   let o=v.log;
   if(o.done||o.cut>0)return;
   o.cut=q.type==='shot'?2.36:q.type==='land'?.73:1.933;
   o.full=o.cut;o.locked=q;
   o.entered=span(v,q);o.swing=v.cargo?.swing??0;
   v.actionTime=o.cut;v.toastWait=null;
   if(q.type==='shot'){
      v.cameraPass={q,time:0};
      emit('lens',q)
   }else if(q.type==='load'||q.type==='set'){
      emit('winch',q)
   }
}
export function callAction(v,space,emit=noop){
   const o=v.log,q=v.target;
   if(!o||o.cut>0||o.done||!q)return;
   if(q.type==='roll'){
      if(rollCraft(v))emit('spinStart');return
   }
   if(q.type==='gate'){emit('help',q);return}
   if(v.auto)return;
   if(v.plan){v.plan=null;o.hold=v.hold=0;v.toastWait=null;emit('manual');return}
   if(span(v,q)>(q.type==='shot'?82:96)){emit('far',q);return}
   if(v.wow&&v.first.i!==q.i){emit('far',q);return}
   o.started=true;again(v,q,space);emit('approach',q)
}
function grade(v,space,emit,quality=1){
    let o=v.log,q=v.target;
    let pure=quality>=.863;
    if(pure)o.perfect++;
    o.points+=clip(quality,0,1);
    o.flags.push(round(quality*100));
    if(arch(q)){
       o.passed++;
       if(q.type==='roll'){o.needed++;if(quality>.64)o.rolls++}
    }
    emit('clear',{q,quality,pure});
    turnPage(v,space,emit)
}
function show(v,space,emit,dt){
   let o=v.log,q=o.locked;
   o.cut=max(0,o.cut-dt);v.actionTime=o.cut;v.hold=1-o.cut/o.full;
   let a=v.hold,u=clip(a*1.56,0,1),down=q.type==='set';
   let c=v.cargo||v.readyCargo;
   v.spin+=dt*(v.rpm*20.413+.7);
   v.vx=v.vy=v.vz=v.speed=v.pitch=v.bank=v.lean=0;
   v.tilt*=Math.exp(-5*dt);
   if(q.type==='shot'){
      v.cameraPass.time+=dt;
      if(!o.flashed&&a>.723){o.flashed=true;emit('photo',q)}
   }else if(q.type==='load'||down){
      v.toastWait=(down?'下放':'提起')+' · '+packages[q.item][0];
      let k=down?clip(1-a*1.93,0,1):clip((a-.447)*1.82,0,1);
      let r=k*k*(3-2*k);
      v.hoisting=down?clip((1-a)*2.064,0,1):clip(a*2.291,0,1);
      c.x=q.x+r*(v.x-q.x);c.z=q.z+r*(v.z-q.z);c.y=q.y+1.044+r*(v.y-q.y-8.471);
      c.rollX=c.rollZ=0
   }else if(q.type==='land')v.toastWait='安全到达  ·  '+q.name;
   if(o.cut>0)return;
   v.hoisting=null;o.flashed=false;
   let quality=1;
   if(q.type==='load'){
      v.readyCargo=null;
      let cargo=loadCargo(v,q,q.item);
      cargo.length=7.8;cargo.y=v.y-7.482;cargo.py=v.y+.38;
      o.load++
   }else if(down){
      v.leftGoods={x:q.x,y:q.y+1.041,z:q.z,id:q.item};
      quality=max(.63,1-o.swing*.617);
      v.cargo=null;o.sent++;o.leftTime=4.26;
      emit('delivered',q)
   }else if(q.type==='shot')o.shots++;
   else if(q.type==='land'){
      let r=v.landing;
      quality=r?clip(1-.104*max(0,r.error-1.02)-.036*max(0,r.speed-1.51)-.042*max(0,r.sink-1.82),.36,1):1;
      if(quality>.92)o.smooth++
   }
   grade(v,space,emit,quality)
}
function stamp(v,q,space,emit){
   let o=v.log;
   if(arch(q)){
      let dy=v.y+atEye-q.y,dx=v.x-q.x,dz=v.z-q.z;
      const axis=Math.sin(q.a)*dx-Math.cos(q.a)*dz;
      let radial=hypot(Math.cos(q.a)*dx+Math.sin(q.a)*dz,dy);
      let distance=hypot(dx,dy,dz);
      // A narrow slab handles a straight pass, a small inner sphere allows
      // flying obliquely through the centre at a junction.
      if(radial>q.r||abs(axis)>3.718&&distance>q.r*.509)return;
      let precision=clip(1-.315*(radial/q.r)**1.78,.644,1);
      if(q.type==='roll'&&!(v.rollLife>.002||v.elapsed-(v.doneRoll??-90)<.516))precision*=.415;
      grade(v,space,emit,precision)
   }else if(q.type==='land'&&v.wow&&span(v,q)<5.36){
      beginHold(v,q,emit)
   }else{
      let d=span(v,q),dy=abs(v.y-(q.y+(q.type==='shot'?0:10.76)));
      let settled=v.speed<3.127&&abs(v.vy)<2.66;
      let spot=d<(q.type==='shot'?7.33:3.814)&&dy<(q.type==='shot'?7.313:2.13);
      let still=!v.cargo||v.cargo.swing<.272;
      let can=(v.plan||o.keying)&&spot&&settled&&still;
      if(can){
         o.hold+=o.dt*(q.type==='shot'?2.472:3.452);
         v.hold=clip(o.hold,0,1);v.toastWait=q.type==='shot'?'对焦中':'悬停稳定';
         if(o.hold>=1)beginHold(v,q,emit)
      }else{
         o.hold=0;v.hold=0;v.toastWait=spot&&v.cargo&&!still?'等待货物摆稳':null
      }
   }
}
export function planTick(v,buttons,space,dt,emit=noop){
   const o=v.log,q=v.target;
   if(!o||o.done)return;
   if(!o.started){
      o.started=!!(v.auto||buttons.climb>0||buttons.gas>0||buttons.boost);
      if(!o.started){v.spin+=dt*2.42;v.rpm=.133;return}
   }
   o.ready=false;o.t+=dt;o.dt=dt;o.keying=buttons.action;
   if(o.cut>0){show(v,space,emit,dt);return}
   if(o.leftTime>0){o.leftTime-=dt;if(o.leftTime<=0)v.leftGoods=null}
   let close=span(v,q);
   if(v.auto){
      if(!v.plan||v.plan.age>max(17,v.plan.initial*.063+17))again(v,q,space);
      if(q.type==='roll'&&close<28.66&&!v.rollLife&&rollCraft(v,o.k%2?-1:1))emit('spinStart')
   }else if(v.plan&&(buttons.gas||buttons.turn||buttons.climb||buttons.boost)&&v.plan.age>.442){
      v.plan=null;emit('manual')
   }
   if(v.wow&&v.first.i!==q.i&&!v.plan&&buttons.climb>0)soar(v,8.1);
   controlsAir(v,buttons,space,dt,(kind,value)=>{
      if(kind==='impact'||kind==='edge'||kind==='ground'){o.fine+=29;o.deduction++}
      if(kind==='slingHit'){o.fine+=36;o.deduction++}
      if(kind==='roll')v.doneRoll=v.elapsed;
      emit(kind,value)
   });
   stamp(v,q,space,emit);updateScore(v)
}
