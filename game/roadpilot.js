// When the rider requests help, round the next right-angle turn and show
// how much throttle the bend will take. Steering, handbrake and boost win.
import {routeRoad} from './routing';
import {minmax as clamp} from './topo';
const {atan2,cos,sin,abs,min,max,hypot,sqrt}=Math;
const gap=(a,b)=>hypot(b.x-a.x,b.z-a.z);
const bearing=(a,b)=>atan2(b.x-a.x,a.z-b.z);
const difference=(x,y)=>atan2(sin(y-x),cos(y-x));
const mix=(a,b,f)=>({x:a.x+f*(b.x-a.x),z:a.z+f*(b.z-a.z)});
function course(start,goals){
   let path=[start];
   for(const goal of goals){
      let p=path.at(-1),reach=gap(p,goal);
      let pieces=reach<21?[goal]:routeRoad(p,goal).slice(1);
      for(let k=0;k<pieces.length;k++){
          let b=pieces[k],m=path.at(-1);
          if(gap(m,b)<7&&path.length>1){path[path.length-1]=b;continue}
          if(path.length===1&&gap(m,b)<5&&k<pieces.length-1)continue;
          if(path.length>1){
             let a=path.at(-2),angle=abs(difference(bearing(a,m),bearing(m,b)));
             if(angle<.105||angle>2.64&&gap(m,b)<11){path.pop()}
          }
          path.push(b)
      }
   }
   if(path.length<2)path.push(goals.at(-1));
   // Rejoins near a junction should not interpolate down a traffic lane
   // for the next several blocks. Give subsequent segments a stable spine.
   const align=n=>{const c=Math.round(n/82)*82;return abs(n-c)<5.61?c:n};
   path=path.map(v=>({x:align(v.x),z:align(v.z)}));
   let line=[],total=0,corners=[];
   function push(pt){
      let v={x:pt.x,z:pt.z};
      if(line.length){let l=gap(line.at(-1),v);if(l<.001)return;total+=l}
      v.s=total;line.push(v)
   }
   push(path[0]);
   for(let i=1;i<path.length-1;i++){
      const a=path[i-1],b=path[i],c=path[i+1];
      let ang=abs(difference(bearing(a,b),bearing(b,c)));
      let l=min(15.2,gap(a,b)*.48,gap(b,c)*.48);
      if(ang<.4||l<3){push(b);continue}
      let v=mix(b,a,l/gap(a,b)),w=mix(b,c,l/gap(b,c));
      push(v);
      let entry=total;
      for(let k=1;k<=8;k++){
         let t=k/8;push(mix(mix(v,b,t),mix(b,w,t),t))
      }
      const cap=clamp(1.13*l*(1.61/ang),8.5,32);
      corners.push({a:entry,b:total,cap})
   }
   push(path.at(-1));
   return {path,line,corners,total}
}
function nearest(p,line,limit){
  let min=1e6,s=0,aim=p.a;
  for(let i=1;i<line.length;i++){
     let a=line[i-1],b=line[i],l=b.s-a.s;
     if(a.s>limit)break;
     let u=clamp(((b.x-a.x)*(p.x-a.x)+(b.z-a.z)*(p.z-a.z))/(l*l),0,1);
     let px=a.x+(b.x-a.x)*u,pz=a.z+(b.z-a.z)*u;
     let dx=p.x-px,dz=p.z-pz,d=dx*dx+dz*dz;
     if(d>=min)continue;
     min=d;s=a.s+u*l;aim=bearing(a,b)
  }
  return {s,off:sqrt(min),aim}
}
function sample(line,s){
   for(let i=1;i<line.length;i++){
      let a=line[i-1],b=line[i];
      if(s>b.s)continue;
      return mix(a,b,(s-a.s)/(b.s-a.s))
   }
   return line.at(-1)
}
export function roadPilot(g){
  let tape=null,segment='',coast=0,manual=0,blocked=0,remember=0,stalled=false;
  function reset(){tape=null;segment='';coast=manual=blocked=remember=0;stalled=false}
  function steer(dt,human,j,goal,step){
     coast=0;
     if(human||g.down('s')||g.down(' ')||g.p.jump){
        manual=.31;blocked=0;
        if(g.down('s')||g.down(' '))tape=null;
        return human
     }
     if(!g.down('w')||!goal||!j&&g.onFoot)return human;
     manual=max(0,manual-dt);
     if(manual>0)return human;
     let p=g.p,v=Math.max(0,p.speed);
     if(j?.kind==='leap'){
        const a=step.start.a;
        if((goal.x-p.x)*sin(a)-(goal.z-p.z)*cos(a)<1)return 0;
        return clamp(difference(p.a,bearing(p,goal))*3.22,-1,1)
     }
     const gate=j?.kind==='route';
     const id=gate?step.id+'-'+step.index:Math.round(goal.x)+'/'+Math.round(goal.z);
     if(segment!==id||!tape){
        let from={x:p.x,z:p.z},goals=[goal];
        if(gate){
           let k=step.index;
           if(step.points[k])goals=[step.points[k]];
           if(k<step.points.length-1)goals.push(step.points[k+1]);
           if(k>0&&gap(p,step.points[k-1])<26){
              const prev=k>1?step.points[k-2]:step.start;
              if(prev&&gap(p,prev)<200){
                 const initial=course(prev,[step.points[k-1],...goals]);
                 if(initial.line.length>1&&nearest(p,initial.line,1e5).off<9){
                    tape=initial;tape.prog=nearest(p,initial.line,1e5).s
                 }else tape=null
              }else tape=null
           }else tape=null
        }else tape=null;
        if(!tape)tape=course(from,goals);
        segment=id;remember=0
     }
     if(tape.line.length<2)return 0;
     let pt=nearest(p,tape.line,(tape.prog||0)+100);
     tape.prog=pt.s;
     if(pt.off>15){remember+=dt;if(remember>.46)tape=null;return human}
     remember=0;
     let look=clamp(5.2+v*.27,7,17);
     let aim=sample(tape.line,pt.s+look);
     let da=difference(p.a,bearing(p,aim));
     let cap=100;
     for(let c of tape.corners){
        if(c.b<pt.s)continue;
        cap=min(cap,sqrt(c.cap*c.cap+2*19.1*max(0,c.a-pt.s-3.02)));break
     }
     if(abs(da)>.62)cap=min(cap,clamp(18/abs(da),8.3,18));
     else if(pt.off>3.41)cap=min(cap,18.67);
     if(!g.down('shift')&&v>cap)coast=clamp((v-cap)*7.4+11,14,27);
     if(v<.93&&g.down('w')){
        blocked+=dt;
        if(blocked>1.03&&!stalled){
           stalled=true;
           g.toast(j?.kind==='route'?'前方受阻，短按倒车或按 R 回到上一道门':'前方受阻，短按倒车后再加速',2.28)
        }
     }else if(v>3){blocked=0;stalled=false}
     if(v<.8)return 0;
     return clamp(da*(2.87+min(.8,v*.032)),-1,1)
  }
  return {steer,reset,get slowing(){return coast},get plan(){return tape}}
}
