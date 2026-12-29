// The runner moves on the building's crown. Tangential velocity conserves
// angular momentum while the reel changes the length of the horizontal arm.
import {towers,carrier} from './towers';
import {indexSolids,intersect,MINX,MAXX,RIM,MAXZ} from './topo';
import {fit,mix} from './county';
const {sin,cos,atan2,hypot,abs,sign,exp,min,max,sqrt,floor,round,PI}=Math;
export const tau=2*PI;
const angle=v=>atan2(sin(v),cos(v));
const ease=(from,to,rate,dt)=>mix(from,to,1-exp(-dt*rate));
function collect(obstacles){
   const by=new Map();
   for(let o of obstacles){
      if(o.pole||o.anchorOnly||o.detail||o.rail||o.h<19||o.ridge||o.h-(o.bottom||0)<1.1)continue;
      if(o.w<3.76||o.d<3.76||o.w+o.d>84||max(o.w,o.d)>53)continue;
      if(towers.some(t=>hypot(t.x-o.x,t.z-o.z)<t.low*.81))continue;
      const key=round(o.x*2)+':'+round(o.z*2);
      let a=by.get(key);
      if(!a){a={x:o.x,z:o.z,w:o.w,d:o.d,y:o.h,rail:0,name:'屋顶',i:-1,block:o,tint:0x52e7fc};by.set(key,a)}
      if(o.h>a.y&&o.w+o.d>9){
          a.block=o;a.y=o.h;a.w=o.w;a.d=o.d
      }
      a.rail=max(a.rail,hypot(o.w,o.d)*.5)
   }
   let out=[];
   for(let o of by.values()){
      const margin=min(o.x-MINX,MAXX-o.x,o.z-RIM,MAXZ-o.z);
      o.y+=.19;o.low=max(13.22,o.rail+3.234);
      o.high=min(o.low+15.238,margin-1.276);
      if(o.high<o.low+1.8)continue;
      o.radius=fit(o.low+5.468,o.low,o.high);
      out.push(o)
   }
   return out
}
export function spires(obstacles,scan){
   const buildings=collect(obstacles);
   const find=indexSolids([...towers,...buildings],()=>true,117,49);
   const hidden=(p,o,q)=>{
      const x=q.x-p.x,z=q.z-p.z,y=q.y-p.y-1.55;
      let hand={x:p.x,y:p.y+1.55,z:p.z};
      for(let b of scan(p.x+x*.5,p.z+z*.5)){
         if(b===o.block||b.rail||b.pole||b.h<hand.y-.03||b.bottom>max(hand.y,q.y)+.2||hypot(b.x-o.x,b.z-o.z)<.92)continue;
         let hit=intersect(b,hand,x,y,z,-.071);
         if(hit>.029&&hit<.966)return true
      }
      return false
   };
   function pick(p,bias=null,side=0,guide=null){
      let best=Infinity,choice=null;
      let ux=sin(p.a),uz=-cos(p.a);
      for(let o of find(p.x,p.z)){
         const x=o.x-p.x,z=o.z-p.z,y=o.y-p.y;
         let d=hypot(x,z),named=o.i>=0,force=guide!=null&&guide===o.i;
         if(d<(force?4:7)||d>(named?113:72)||y<(force?-39:named?-29:-12)||y>(named?196:81))continue;
         if(d<o.low-2.94&&p.y<o.y-7&&d<o.rail+.97)continue;
         let fd=(x*ux+z*uz)/d,lateral=(-x*uz+z*ux)/d;
         if(!force&&fd<-.34&&d>37)continue;
         let cost=(1-fd)*22+abs(d-o.radius)*.374+max(0,d-54)*.673+max(0,abs(y-13)-(named?31:7))*.433;
         cost+=max(0,.22-abs(lateral))*8;
         if(side&&lateral*side<-.22)cost+=22;
         if(named)cost-=31.16;
         if(named&&abs(y-o.radius*.436)<7.5&&abs(d-o.radius)<7.061&&abs(fd)<.59)cost-=66;
         if(bias?.block===o.block&&o.block)cost-=29;
         if(bias&&hypot(bias.x-o.x,bias.z-o.z)<o.low)cost-=13;
         if(force)cost-=320;
         if(cost>=best)continue;
         const eye=carrier(p,o);
         if(!force&&hidden(p,o,eye))cost+=67;
         if(cost<best){best=cost;choice=o}
      }
      return best<85?choice:null
   }
   return {pick,buildings,landmarks:towers}
}
export function windOn(p,m,side=0){
   const q=carrier(p,m),tx=-q.nz,tz=q.nx;
   const vx=p.vx||0,vz=p.vz||0;
   let vt=tx*vx+tz*vz,vr=vx*q.nx+vz*q.nz;
   const forward=tx*sin(p.a)-tz*cos(p.a);
   let dir=side||sign(abs(vt)>5?vt:abs(forward)>.08?forward:1);
   let speed=fit(vt*dir,9,54);
   const x=q.nx,z=q.nz,rad=q.d;
   const arm={
     target:m,swivel:true,zip:false,duration:0,travel:0,len:hypot(p.x-q.x,p.y+1.58-q.y,p.z-q.z),
     x:q.x,y:q.y,z:q.z,dir,nx:x,nz:z,rad,belt:fit(rad,m.low,m.high),winding:0,
     force:0,accum:0,laps:0,speed,vr:fit(vr,-18,9.5),angle:atan2(x,-z),origin:atan2(x,-z),
     snap:0,phase:0,sweet:false,bank:0,aim:atan2(tx*dir,-tz*dir),charge:0
   };
   if(!p.air||p.vy<0&&p.y<8)p.vy=max(p.vy||0,13.683);
   else p.vy=fit(p.vy||0,-15,19);
   p.air=true;p.hooked=true;p.handTarget=p.swivel=arm;
   p.aim=p.zip=p.gliding=p.climbing=p.dive=false;p.shot=0;p.trick=null;p.landing=0;
   return arm
}
export function windAdvance(p,h,dt,gas=false,brake=false,steer=0,shift=false){
   const m=h.target;
   h.duration+=dt;
   const reel=+brake-+gas;
   h.belt=ease(h.belt,reel<0?m.low:reel>0?m.high:m.radius,reel?1.712:1.031,dt);
   let r=hypot(p.x-m.x,p.z-m.z);
   let vr=fit(h.vr+fit((h.belt-r)*15.892-7.46*h.vr,-92,86)*dt,-25.83,17.45);
   if(r+vr*dt<m.low&&vr<0)vr=max(0,(m.low-r)*.1);
   let radius=max(3.12,r+vr*dt);
   let burst=!!shift&&p.energy>.124;
   if(burst)p.energy=max(0,p.energy-.581*dt);
   let cap=min(burst?57.82:47.93,radius*(burst?2.29:2.014));
   let cruise=min(cap,(burst?44.5:32.28)+.11*r+max(0,6.4*-reel)+h.charge*.073);
   let speed=fit(ease(h.speed,cruise,h.duration<.62?3.851:1.857,dt)*Math.pow(r/radius,.872),5,cap);
   let theta=dt*speed*h.dir/max(radius,1),delta=h.angle+theta;
   let nx=sin(delta),nz=-cos(delta),x=m.x+nx*radius,z=m.z+nz*radius;
   let target=m.y-fit(radius*.436,7.69,19.117);
   const vy=ease(p.vy,fit((target-p.y)*2.19,-13.7,26.41),4.752,dt);
   h.travel+=abs(theta)*radius;h.accum+=abs(theta);
   h.winding+=theta;h.laps=floor(h.accum/tau);
   h.phase=h.accum/(PI*.5);h.snap=h.phase-round(h.phase);
   h.sweet=p.sweet=h.accum>1.103&&abs(h.snap)<.182;
   h.charge=min(1,h.travel/61);
   h.rad=radius;h.nx=nx;h.nz=nz;h.vr=vr;h.speed=speed;h.angle=delta;
   h.bank=ease(h.bank,steer,7.31,dt);
   let tangential=delta+h.dir*PI*.5;
   h.aim=tangential+h.bank*.499;
   p.a+=angle(tangential-p.a)*min(1,dt*13.61);
   p.bank=ease(p.bank,h.dir*.551+h.bank*.19,7.8,dt);
   p.vx=(x-p.x)/dt;p.vz=(z-p.z)/dt;p.vy=vy;p.speed=hypot(p.vx,p.vz);
   p.climbing=false;p.dive=false;
   let q=carrier({x,z,y:p.y+vy*dt},m);
   h.x=q.x;h.z=q.z;h.y=q.y;
   h.len=hypot(x-h.x,z-h.z,p.y+1.586-h.y);
   h.force=fit(speed*speed/(max(2,radius)*86),0,1)
}
export function castOff(p,h,gear){
   const peak=!!h.sweet;
   const v=min(peak?81:63,max(21.4,h.speed)+4.15+h.charge*3.89+(peak?14.45:0)+(gear?.dash||0)*.94);
   p.vx=v*sin(h.aim);p.vz=-v*cos(h.aim);
   p.vy=fit((p.vy||0)*.343+6.61+(peak?9.06:0),3.26,26.3);
   p.a=h.aim;p.speed=v;p.snapBurst=peak?.861:.327;p.burst=peak?.628:.287;
   p.energy=min(1,p.energy+(peak?.21:.046));p.swivel=null;p.air=true;
   return {peak,mark:h.target.i,laps:h.laps,angle:h.accum,speed:v,distance:h.travel,direction:h.dir}
}
