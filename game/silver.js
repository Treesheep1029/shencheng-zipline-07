import {pressTime,holdTime,flyingTime} from './pointlaunch';
import {outfit} from './fashion';
// Compact pose keyframes for a wholly local time trial. Sampling is in game
// time, so a replay can be scrubbed independently of the machine's frame rate.
import {themes} from './flightwear';
import {towers} from './towers';
const stride=27,fps=15,limit=360,unit=32;
// Bit 7 in the last byte selects a local northing origin. Keep all previous
// v1 recordings readable at exactly the same 1/32 m resolution.
const north=816;
const offset=(view,i)=>view.getUint8(i+26)&128?north:0;
const {min,max,round,floor,abs,hypot,PI,atan2,sin,cos}=Math;
const tau=2*PI,range=(x,lo=0,hi=1)=>max(lo,min(hi,x));
const lerp=(x,y,k)=>x+(y-x)*k;
const close=(x,y,k)=>x+atan2(sin(y-x),cos(y-x))*k;
const encode=bytes=>{
  let parts=[];for(let i=0;i<bytes.length;i+=8192)parts.push(String.fromCharCode(...bytes.subarray(i,i+8192)));
  return btoa(parts.join(''))
};
function decode(code){
  try{
     if(!code||typeof code!=='string'||code.length>stride*(fps*limit+3)*4/3+2||code.length%4)return;
     let raw=atob(code);
     if(raw.length%stride||raw.length<stride*2)return;
     return new DataView(Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer)
  }catch{}
}
// Most recordings need only the anchor and the nearest bend. Keep extra
// stationary bends in runs of keyframes. The fixed frame stride is unchanged.
function readBends(ties,n){
   if(!Array.isArray(ties)||!ties.length||ties.length>n)return;
   let prev=-1;
   for(const a of ties){
      if(!Array.isArray(a)||a.length<5||a.length>20||a.length%3!==2)return;
      const [start,end]=a;
      if(!Number.isInteger(start)||!Number.isInteger(end)||start<=prev||end<start||end>=n)return;
      for(let j=2;j<a.length;j++)if(!Number.isInteger(a[j])||abs(a[j])>1792*unit)return;
      prev=end
   }
   return ties.map(a=>a.slice())
}
function tie(ties,points,index){
   if(!points||points.length<3)return;
   const next=[index,index];
   for(let j=1;j<points.length-1;j++){
      const p=points[j];next.push(round(p.x*unit),round(p.y*unit),round(p.z*unit))
   }
   const last=ties.at(-1);
   if(last&&last[1]+1===index&&last.length===next.length&&next.every((v,i)=>i<2||last[i]===v))last[1]=index;
   else ties.push(next)
}
export function safeReel(value,count){
  if(value?.v!==1||!Number.isFinite(value.span)||value.span<=0||value.span>limit||!Array.isArray(value.marks)||value.marks.length!==count)return;
  if(value.marks.some((v,i,a)=>!Number.isFinite(v)||v<(i?a[i-1]:0)||v>value.span+.003))return;
  let code=value.code,bytes=decode(code);
  if(!bytes||Math.abs(bytes.byteLength/stride-1-value.span*fps)>1.04)return;
  for(let i=0;i<bytes.byteLength;i+=stride){
    let x=bytes.getInt16(i)/unit,y=bytes.getInt16(i+2)/unit,z=bytes.getInt16(i+4)/unit-offset(bytes,i);
    if(x< -508||x>919||y< -14||y>239||z< -1672||z>919||bytes.getUint8(i+10)>16)return
  }
  const get=(n,a,b,c)=>Number.isFinite(n)?range(n,a,b):c;
  return {v:1,span:value.span,marks:[...value.marks],code,ties:readBends(value.ties,bytes.byteLength/stride),hour:get(value.hour,0,24,18.47),
          rain:get(value.rain,0,1,0),theme:round(get(value.theme,0,themes.length-1,0)),lead:value.lead===1?1:0,suit:outfit(value.suit),epoch:get(value.epoch,0,999999,9)}
}
const hundred=v=>Math.round(v*1000)/1000;
function writeFrame(p,n,view,ties){
  const base=n*stride,shift=p.z< -650?north:0;
  function xyz(i,t){
    view.setInt16(base+i,round(t.x*unit));view.setInt16(base+i+2,round(t.y*unit));view.setInt16(base+i+4,round((t.z+shift)*unit))
  }
  xyz(0,p);
  view.setInt16(base+6,round(atan2(sin(p.a),cos(p.a))*7200));
  view.setInt8(base+8,round(range(p.bank||0,-1.8,1.8)*66));
  let state=+(!!p.air)|(+!!p.gliding<<1)|(+!!p.hooked<<2)|(+!!p.dive<<3)|(+!!p.climbing<<4)|(+!!p.zip<<5)|(+!!p.sweet<<6)|(+(p.burst>0)<<7);
  view.setUint8(base+9,state);
  let seq=0,phase=0,two=p.fork,main=two?.anchors?.[1]||p.handTarget,aux=two?.anchors?.[0];
  if(two){seq=7;phase=two.power}
  else if(p.swivel&&main){
     let h=p.swivel;
     seq=h.dir<0?10:11;phase=h.force;
     view.setUint8(base+19,(h.target?.i??-1)+1);
     view.setInt16(base+20,round(range(h.bank||0,-1,1)*16000));
     view.setUint16(base+22,round((h.accum||0)%tau*10240))
  }
  else if(p.wallGrip){
     // An unhooked climb has spare anchor bytes. Keep v1 frame size
     // and command IDs, so older players still show the climb pose.
     const w=p.wallGrip;
     phase=w.stride%1;view.setUint8(base+13,round(255*w.over));
     view.setInt8(base+14,round(range(w.du,-6,6)*20))
  }
  else if(p.wallRun){
     const v=p.wallRun;seq=v.dir===1?12:13;phase=v.stride%1;
     view.setUint8(base+13,round(255*range(v.beat)));
     view.setUint8(base+14,round(255*range(v.age*8.71)))
  }
  else if(p.trick){seq=1+p.trick.axis*2+(p.trick.dir===1?1:0);phase=p.trick.t/p.trick.duration}
  else if(p.pounce&&(!main||p.zip)){
     const o=p.pounce;
     seq=14+o.state;
     if(!o.state){
        phase=1-o.remaining/o.span;
        xyz(19,o)
     }else{
        phase=o.state===2?o.t/flyingTime:o.loaded?o.t/pressTime:-o.remaining/holdTime;
        xyz(13,o);
        let a=o.out??o.run;
        view.setInt16(base+19,round(atan2(sin(a),cos(a))*7200));
        view.setInt8(base+21,range(o.turn||0,-1,1));
        view.setUint8(base+22,range(o.series||0,0,255))
     }
  }
  else if(p.shot>0){seq=8;phase=p.shot/.82}
  else if(p.hurdle>0){seq=9;phase=p.hurdle/.38}
  if(!main&&!seq&&p.airKick>0)phase=p.airKick/.44;
  if(main?.long&&!seq)phase=.5+(main.reel||0)/84;
  if((main?.long||main?.quick)&&main.chain?.length>1&&!seq){
     aux=main.chain[0];tie(ties,main.chain,n)
  }
  view.setUint8(base+10,seq);
  view.setUint8(base+11,round(255*range(phase)));
  view.setUint8(base+12,round(15*range(p.foldL??1))+16*round(15*range(p.foldR??1)));
  if(main)xyz(13,main);
  if(aux)xyz(19,aux);
  if(seq>=14){
     const o=p.pounce;
     view.setUint8(base+25,round(150*range(o.span,.25,1.66)));
     view.setUint8(base+26,(o.loaded?1:0)|(o.perfect?2:0)|(o.brisk?4:0)|(o.side<0?16:0)|(shift?128:0));
     return
  }
  view.setUint8(base+25,round(255*range((p.landing||0)/.31)));
  view.setUint8(base+26,(!seq&&!main&&p.wallGrip?4:!seq&&!main&&p.airKick>0?8:0)|+!!p.forkPeak|(+!!two?.sweet<<1)|(+!!main?.kite<<2)|(+!!aux?.kite<<3)|(main?.side<0?16:0)|(main?.long?32:0)|((main?.long||main?.quick)&&aux?64:0)|(shift?128:0))
}
function readFrame(data,k){
   let at=k*stride,shift=offset(data,at),xyz=i=>({x:data.getInt16(at+i)/unit,y:data.getInt16(at+i+2)/unit,z:data.getInt16(at+i+4)/unit-shift});
   let bits=data.getUint8(at+9),cmd=data.getUint8(at+10),phase=data.getUint8(at+11)/255;
   let flags=data.getUint8(at+26),fold=data.getUint8(at+12);
   let p={...xyz(0),a:data.getInt16(at+6)/7200,bank:data.getInt8(at+8)/66,bits,cmd,phase,
        foldL:(fold&15)/15,foldR:(fold>>4)/15,landing:.31*data.getUint8(at+25)/255,flags};
   if(cmd===14||cmd===7||cmd===10||cmd===11||bits&4&&cmd<14){p.main=xyz(13);if(flags&4)p.main.kite=true}
   if(cmd>=14){
      p.plant=xyz(cmd===14?19:13);
      p.span=range(data.getUint8(at+25)/150,.25,1.66);
      p.landing=0;
      if(cmd!==14){
         p.run=data.getInt16(at+19)/7200;
         p.turn=range(data.getInt8(at+21),-1,1);
         p.series=data.getUint8(at+22)
      }
   }
   if(cmd===10||cmd===11){
      p.mark=data.getUint8(at+19)-1;
      p.tilt=data.getInt16(at+20)/16000;
      p.spent=data.getUint16(at+22)/10240
   }
   if(!cmd&&!(bits&4)&&flags&4){
      p.over=data.getUint8(at+13)/255;p.du=data.getInt8(at+14)/20
   }
   if(cmd===12||cmd===13){
      p.lift=data.getUint8(at+13)/255;p.entry=data.getUint8(at+14)/255
   }
   if(cmd===7||flags&64){p.aux=xyz(19);if(flags&8)p.aux.kite=true}
   return p
}
export function recordFlight(g){
  const view=new DataView(new ArrayBuffer(stride*(limit*fps+3))),marks=[],ties=[],epoch=g.time;
  let frames=0,last=0;
  const old={};
  const {hour,rain}=g.weather,theme=g.book.save.theme,lead=g.ped?.userData?.role||0;
  const suit=outfit(g.ped?.userData?.look);
  function tick(t,p){
     if(t>limit)return;
     while(t+1e-6>=frames/fps){
        const f=t>last?range((frames/fps-last)/(t-last)):1;
        let blend=frames>0&&f<.9999?{...p,x:lerp(old.x,p.x,f),y:lerp(old.y,p.y,f),z:lerp(old.z,p.z,f),a:close(old.a,p.a,f)}:p;
        writeFrame(blend,frames++,view,ties)
     }
     last=t;old.x=p.x;old.y=p.y;old.z=p.z;old.a=p.a;
  }
  function pass(t){marks.push(hundred(t))}
  function stop(t,p){
     if(t>limit||t<.001)return null;
     tick(t,p);
     if(t-(frames-1)/fps>.003||frames<2)writeFrame(p,frames++,view,ties);
     else{
        const last=ties.at(-1);
        if(last&&last[1]===frames-1&&--last[1]<last[0])ties.pop();
        writeFrame(p,frames-1,view,ties)
     }
     return {v:1,span:hundred(t),marks:marks.slice(),ties:ties.length?ties:undefined,code:encode(new Uint8Array(view.buffer,0,frames*stride)),hour,rain,theme,lead,suit,epoch}
  }
  tick(0,g.p);
  return {tick,pass,stop,get marks(){return marks}}
}
export function playFlight(tape){
   const bytes=decode(tape.code);if(!bytes)return;
   const n=bytes.byteLength/stride;
   const pts=Array.from({length:n},(_,i)=>readFrame(bytes,i));
   for(let knot of readBends(tape.ties,n)||[]){
      const pivots=[];
      for(let k=2;k<knot.length;k+=3)pivots.push({x:knot[k]/unit,y:knot[k+1]/unit,z:knot[k+2]/unit});
      for(let j=knot[0];j<=knot[1];j++)pts[j].pivots=pivots
   }
   const timeAt=i=>i===n-1?tape.span:i/fps;
   let entry=null,lastSide=0,exit=-20;
   for(let j=0;j<n;j++){
      const pose=pts[j];
      if(pose.main&&pose.flags&32){
         if(entry==null)entry=timeAt(j);
         pose.start=entry;lastSide=pose.flags&16?-1:1;
      }else{
         if(entry!=null){exit=timeAt(j);entry=null}
         pose.depart=exit;pose.cast=lastSide
      }
   }
   function read(t){
      t=range(t,0,tape.span);
      let i=min(n-2,floor(t*fps));
      const a=pts[i],b=pts[i+1];
      let dt=max(.001,timeAt(i+1)-timeAt(i));
      const u=range((t-timeAt(i))/dt),z=u<.5?a:b,mode=z.cmd,bits=z.bits;
      const v=mode===a.cmd&&mode===b.cmd&&abs(a.phase-b.phase)<.55?lerp(a.phase,b.phase,u):z.phase;
      const p={x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u),z:lerp(a.z,b.z,u),a:close(a.a,b.a,u),bank:lerp(a.bank,b.bank,u),
          vx:(b.x-a.x)/dt,vy:range((b.y-a.y)/dt,-82,98),vz:(b.z-a.z)/dt,
          air:!!(bits&1),gliding:!!(bits&2),hooked:!!(bits&4),dive:!!(bits&8),climbing:!!(bits&16),
          zip:!!(bits&32),sweet:!!(bits&64),burst:bits&128?.17:0,
          foldL:lerp(a.foldL,b.foldL,u),foldR:lerp(a.foldR,b.foldR,u),landing:lerp(a.landing,b.landing,u),
          shot:mode===8?.82*v:0,hurdle:mode===9?.38*v:0,forkPeak:!!(z.flags&1)};
      p.speed=min(124,hypot(p.vx,p.vz));
      if(!mode&&!z.main&&z.over!=null){
          const stride=(a.phase+((b.phase-a.phase+1.5)%1-.5)*u+1)%1;
          p.wallGrip={stride,move:hypot(p.speed,p.vy),du:z.du,over:z.over}
      }
      if(!mode&&!z.main&&z.flags&8)p.airKick=.44*v;
      if(mode>0&&mode<7)p.trick={axis:floor((mode-1)*.5),dir:mode%2?-1:1,t:v,duration:1};
      if(mode===12||mode===13){
         const same=a.cmd===b.cmd;
         const delta=same?(b.phase-a.phase+1.5)%1-.5:0;
         p.wallRun={dir:mode===12?1:-1,age:(same?lerp(a.entry,b.entry,u):z.entry)/8.71,
            stride:same?(a.phase+delta*u+1)%1:v,beat:same?lerp(a.lift,b.lift,u):z.lift}
      }else if(mode===7)p.fork={anchors:[z.aux,z.main],age:v,power:v,sweet:!!(z.flags&2),trace:[],pitch:.33};
      else if(z.main){
          const h=p.handTarget={...z.main,duration:1,zip:p.zip,side:z.flags&16?-1:1,long:!!(z.flags&32)};
          if(mode===10||mode===11){
             let m=towers[z.mark],dir=mode===10?-1:1,bank=z.tilt,accum=z.spent;
             if(a.cmd===b.cmd&&a.mark===b.mark&&hypot(a.main.x-b.main.x,a.main.z-b.main.z)<12){
                for(let k of ['x','y','z'])h[k]=lerp(a.main[k],b.main[k],u);
                bank=lerp(a.tilt,b.tilt,u);accum=close(a.spent,b.spent,u)
             }
             let angle=m?atan2(p.x-m.x,m.z-p.z):p.a-dir*PI*.5;
             p.swivel=Object.assign(h,{swivel:true,side:0,dir,bank,force:v,target:m,angle,accum,origin:angle-accum*dir,
                nx:sin(angle),nz:-cos(angle),travel:accum*(m?.radius||24),
                sweet:p.sweet,aim:angle+dir*PI*.5+bank*.499,rad:m?hypot(p.x-m.x,p.z-m.z):24})
          }
          h.len=hypot(h.x-p.x,h.y-p.y-1.53,h.z-p.z)
      }
      if(mode>=14){
          const state=mode-14,loaded=!!(z.flags&1),span=z.span;
          const remaining=state===0?(1-v)*span:state===1&&!loaded?-holdTime*v:0;
          const elapsed=!state?0:v*(state===2?flyingTime:loaded?pressTime:0);
          const window=min(.413,span*.839);
          p.pounce={...z.plant,state,span,t:elapsed,window,remaining,gold:min(.192,span*.571),
             loaded,perfect:!!(z.flags&2),brisk:!!(z.flags&4),ready:remaining<=window,
             side:z.flags&16?-1:1,run:z.run??p.a,turn:z.turn,series:z.series};
          if(p.handTarget){
             p.handTarget.duration=span-remaining;p.handTarget.span=span;
             p.handTarget.kite=false
          }
      }
      const h=p.handTarget;
      if(h&&!h.swivel&&z.aux&&z.flags&64){
          h.chain=[z.aux,...(z.pivots||[]),z.main];h.target=z.aux;
          h.quick=!h.long;h.wrapped=h.chain.length-1;h.corner=0
      }
      if(h?.long){
          h.duration=max(.059,t-(z.start??t));h.reel=(v-.5)*84;
          h.target=z.aux||z.main;h.chain??=[z.main];h.corner=0;
          h.roll=range(((h.x-p.x)*cos(p.a)+(h.z-p.z)*sin(p.a))/max(4,h.len),-1,1);
          h.force=.76;h.tone=p.sweet;
      }else if(z.depart!=null&&t-z.depart<.776){
          p.swingExit=min(.776,.776-t+z.depart);p.castSide=z.cast
      }
      if(p.shot>0)p.launchFlash=max(0,p.shot-.365);
      return p
   }
   return {read,span:tape.span,marks:tape.marks}
}

// A rolling wind film is sampled in simulation time. It holds only 361
// compact poses. Neither the framebuffer nor microphone input is recorded.
export const windRate=fps;
export function ribbon(seconds=24){
   const size=Math.round(seconds*fps)+1;
   const view=new DataView(new ArrayBuffer(size*stride));
   const bytes=new Uint8Array(view.buffer);
   const knots=Array.from({length:size},()=>[]);
   const cues=Array(size),times=new Float64Array(size);
   let n=0;
   function write(p,cue,hour){
      const index=n++%size;
      // Unused bytes used to belong to a different pose before the wrap.
      bytes.fill(0,index*stride,index*stride+stride);
      knots[index].length=0;
      writeFrame(p,index,view,knots[index]);
      cues[index]=cue;times[index]=hour
   }
   function take(head,meta){
      const start=max(n-size,head),len=n-start;
      if(len<2)return;
      const ties=[],cuts=[],data=new Uint8Array(len*stride);
      for(let i=0;i<len;i++){
         const id=(start+i)%size,knot=knots[id][0];
         data.set(bytes.subarray(id*stride,(id+1)*stride),i*stride);
         if(knot){
            const last=ties.at(-1);
            if(last&&last[1]===i-1&&last.length===knot.length&&last.every((v,k)=>k<2||v===knot[k]))last[1]=i;
            else ties.push([i,i,...knot.slice(2)])
         }
         const cue=cues[id],last=cuts.at(-1);
         if(cue&&i<len-2){
            if(last&&i-last.index<11){
               if(cue.level<=last.level)continue;
               cuts.pop()
            }
            cuts.push({...cue,index:i})
         }
      }
      const span=hundred((len-1)/fps),marks=cuts.map(v=>hundred(v.index/fps));
      marks.push(span);
      return {...meta,v:1,span,marks,cuts,ties:ties.length?ties:undefined,code:encode(data),
              hour:times[start%size],epoch:meta.epoch+start/fps}
   }
   return {write,take,clear(){n=0},get n(){return n}}
}
// Windline clips start on an actual pose. Interpolate the final partial
// frame so a cut on a gate plane cannot accelerate the player at the end.
export function passClip(tape,film,first,marks){
   const last=marks.at(-1),input=decode(tape.code);
   if(!input||!Number.isInteger(first)||first<0||last<.18||first/fps+last>tape.span+.003)return;
   const n=floor(last*fps+.001),stop=first+n;
   const count=last-n/fps>.003?n+2:n+1;
   const data=new DataView(new ArrayBuffer(count*stride));
   new Uint8Array(data.buffer).set(new Uint8Array(input.buffer,first*stride,(n+1)*stride));
   const ties=[];
   for(let [a,b,...points] of tape.ties||[]){
      if(b<first||a>stop)continue;
      ties.push([max(0,a-first),min(n,b-first),...points])
   }
   if(count===n+2)writeFrame(film.read(first/fps+last),n+1,data,ties);
   const {hour,rain,theme,lead,suit,epoch}=tape;
   return {v:1,span:hundred(last),marks:marks.map(hundred),code:encode(new Uint8Array(data.buffer)),
      ties:ties.length?ties:undefined,hour,rain,theme,lead,suit,epoch:epoch+first/fps}
}
