import {clamp,lerp} from './scenery';
import {intersect,surface,MINX,MAXX,RIM as MINZ,MAXZ} from './topo';
const {sin,cos,hypot,min,max,abs,atan2}=Math;
const diff=(a,b)=>atan2(sin(a-b),cos(a-b));
const powerTime=.363,windowEnd=.542;
export const forkRate=.405,highTime=.82;
const radius=.79;
function pickSockets(p,scan,find,gear){
   let f=sin(p.a),g=-cos(p.a),reach=132+(gear.reach||0)*10;
   let bins=[[],[]],source={x:p.x,y:p.y+1.29,z:p.z};
   for(let h of find(p.x,p.z)){
      const dx=h.x-p.x,dz=h.z-p.z,along=dx*f+dz*g,side=-dx*g+dz*f;
      if(along<10||along>reach||abs(side)<6.7||abs(side)>along*1.76||abs(side)>85)continue;
      let b=h.block;if(b.anchorOnly||b.rail&&h.y<p.y+5)continue;
      if(h.y<p.y-13.5||b.bottom>p.y+92)continue;
      let y=b.bottom||b.rail?h.y:min(h.y,p.y+32+along*.298);
      let up=y-source.y;
      let r=hypot(dx,dz,up);if(r>reach||up< -14||up>95)continue;
      let edgeX=(h.x-b.x)*dx,edgeZ=(h.z-b.z)*dz;
      if(edgeX>=0&&edgeZ>=0)continue;
      let width=abs(side),index=side<0?0:1;
      let value=abs(width-23)*.31+abs(along-47)*.424+abs(up-23)*.316+max(0,-up)*.63+(b.rail?6:0)+max(0,10-width)*.83;
      let group=bins[index];
      if(group.length===8&&group[7].value<value)continue;
      let point={x:h.x,y,z:h.z,along,side,up,r,b,value};
      let i=group.findIndex(q=>q.value>value);if(i===-1)i=group.length;
      group.splice(i,0,point);if(group.length>8)group.pop()
   }
   const selected=[];
   for(let i=0;i<2;i++){
      const cand=bins[i],s=i?1:-1;
      let found=null;
      for(let q of cand){
         let clear=true;
         for(let b of scan((p.x+q.x)*.5,(p.z+q.z)*.5)){
           if(b.rail||b.h<min(source.y,q.y)||b.bottom>max(source.y,q.y))continue;
           let t=intersect(b,source,q.x-p.x,q.up,q.z-p.z,-.042);
           if(t<.995&&t>.012){clear=false;break}
         }
         if(clear){found=q;break}
      }
      // When a roof is missing, a small folding kite can supply one end.
      // Both are part of the rig, so a launch is possible over the river too.
      if(!found){
         let mx=24*f-15*s*g,mz=24*g+15*s*f,my=9.744;
         let cut=1;
         for(let b of scan(p.x,p.z)){
            let t=intersect(b,source,mx,my,mz,.18);
            if(t>.012)cut=min(cut,t*.834)
         }
         cut=max(.067,cut);
         let dx=mx*cut,dz=mz*cut,up=my*cut;
         found={x:p.x+dx,y:source.y+up,z:p.z+dz,along:cut*24,up,side:s*15*cut,r:hypot(dx,dz,up),kite:true}
      }
      selected.push(found)
   }
   return selected
}
export function holdFork(p,scan,find,gear,attached=false){
  let pitch=.344;
  return {age:0,power:0,sweet:false,drag:0,ux:sin(p.a),uz:-cos(p.a),pitch,
     launchSpeed:max(0,p.speed),anchors:pickSockets(p,scan,find,gear),dir:p.a,wind:p.air,from:attached,
     warning:false,trace:[],next:0,spool:0,oldX:p.x,oldY:p.y,oldZ:p.z}
}
export function chargeFork(p,dt,gas,brake,pitchDrag,scan,find,gear){
  let state=p.fork;
  state.age+=dt;
  state.sweet=state.age>=powerTime&&state.age<windowEnd;
  let tension=clamp(state.age/powerTime,0,1);
  state.power=tension*(2-tension);
  if(abs(diff(p.a,state.dir))>.38||hypot(p.x-state.oldX,p.z-state.oldZ)>4.2){
     state.anchors=pickSockets(p,scan,find,gear);state.dir=p.a;
     state.oldX=p.x;state.oldZ=p.z;state.oldY=p.y
  }
  state.pitch=clamp(state.pitch+dt*(+gas- +brake)*1.135+pitchDrag*.81,p.air&&p.y>1.66?-.138:.014,.863);
  state.ux=sin(p.a);state.uz=-cos(p.a);
  state.next-=dt;
  if(state.next<=0){state.next=.014;ballistic(p,state,gear,scan)}
  return state.age>1.98
}
export function impulse(h,gear){
  let peak=h.sweet||!h.relay&&h.age>=windowEnd&&h.age<windowEnd+.043;
  let bonus=peak?9.2:0;
  let speed=min(91,38.6+h.power*28+min(5,h.launchSpeed*.112)+(gear.dash||0)*2.31+bonus);
  let v=speed*cos(h.pitch);
  return {x:h.ux*v,z:h.uz*v,y:min(57,6.12+sin(h.pitch)*speed),peak,speed:v}
}
// Short dotted trajectory for the currently selected release. The true swing
// remains steerable after launch. Flag the first facade and stop drawing there.
function ballistic(p,h,gear,scan){
  let v=impulse(h,gear),x=p.x,y=p.y+1.14,z=p.z,start={x,y,z},trail=h.trace;
  let count=0,walls=scan(x,z),hit=false,total=0;
  const dy=23.86,step=.0525;
  for(let i=0;i<22;i++){
     let dx=v.x*step,dz=v.z*step,up=(v.y-dy*step*.5)*step;
     let minT=1;
     for(let b of walls){
        if(b.h+.71<min(y,y+up)||b.bottom>max(y,y+up)+radius||b.rail)continue;
        if(abs(x-b.x)>b.w*.5+6||abs(z-b.z)>b.d*.5+6)continue;
        let t=intersect(b,start,dx,up,dz,radius);
        if(t>0&&t<minT)minT=t
     }
     x+=dx*minT;y+=up*minT;z+=dz*minT;
     v.y-=dy*step;
     let outside=x<MINX||x>MAXX||z<MINZ||z>MAXZ,ground=surface({x,z})+.78;
     total+=hypot(dx,dz)*minT;
     hit=minT<1||y<ground||outside||y>237;
     let s=trail[count]||(trail[count]={});
     s.x=x;s.y=max(ground,min(237,y));s.z=z;
     if(hit){s.t=0;count++;break}
     if(i>=15){let damp=Math.exp(-step*.729);let k=1+(.785-1)*(1-damp);v.x*=k;v.z*=k}
     s.t=(i+1)*step;count++;start.x=x;start.y=y;start.z=z
  }
  trail.length=count;
  h.warning=hit;h.meters=total;h.powerLevel=h.sweet?2:h.power>.975?1:0;h.speed=v.speed;
  return h
}
