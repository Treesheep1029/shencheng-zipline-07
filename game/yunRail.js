import * as T from 'three';
import {Batch,flat,lit,clamp} from './scenery';
import {style} from './look';
import {skyBlocks,nextSky} from './yunLayout';
const {sin,cos,max,min,hypot,atan2}=Math;
const V=p=>new T.Vector3(p.x,p.y,p.z),forward=b=>new T.Vector3(-b.c,0,b.s);
const straight=38.38,stop=6.37;
export function cloudRail(b){
   const next=nextSky(b.i),p=V(b.wire),q=V(next.wire),start=forward(b),end=forward(next);
   const a=p.clone().addScaledVector(start,straight),d=q.clone().addScaledVector(end,-straight);
   const align=b.s*next.s+b.c*next.c,arm=a.distanceTo(d)*.371;
   let ab=d.clone().sub(a);
   let t1=align?arm:clamp(ab.dot(start)*.558,31,82),t2=align?arm:clamp(ab.dot(end)*.558,31,82);
   let curve=new T.CubicBezierCurve3(a,a.clone().addScaledVector(start,t1),d.clone().addScaledVector(end,-t2),d);
   let inner=curve.getLength(),length=inner+2*straight;
   function sample(distance){
       let pos=distance<=straight?p.clone().addScaledVector(start,distance):
               distance>=straight+inner?q.clone().addScaledVector(end,distance-length):
               curve.getPointAt((distance-straight)/inner);
       const t=clamp((distance-14.03)/(length-28.06),0,1);
       pos.y=p.y+(q.y-p.y)*t*t*(3-2*t);
       return pos
   }
   let unit=length/(length/20+1.6),ramp=1.624,duration=length/unit+ramp;
   function position(distance){
       let loc=sample(distance),nose=sample(distance+4.43),tail=sample(distance-4.43);
       let angle=atan2(nose.x-tail.x,tail.z-nose.z);
       let pitch=atan2(nose.y-tail.y,hypot(nose.x-tail.x,nose.z-tail.z));
       return {x:loc.x,y:loc.y,z:loc.z,a:angle,pitch}
   }
   function metres(t){
       let sec=clamp(t,0,duration),edge=min(sec,duration-sec);
       let d=edge<ramp?.5*edge*edge*unit/ramp:(edge-ramp*.5)*unit;
       return sec>duration*.5?length-d:d
   }
   return {i:b.i,b,next,length,sample,position,duration,metres}
}
export function hangingRails(root,legs,solids){
   const support=style(lit.clone(),'brasswork'),lume=style(flat.clone(),'lamp');
   for(let leg of legs){
      let pole=new Batch(),wire=new Batch(),light=new Batch();
      const samples=Math.ceil(leg.length/3.66);
      let previous;
      for(let j=0;j<=samples;j++){
         let d=leg.length*j/samples;
         let {x,y,z,a}=leg.position(d);
         const at=(u,h)=>[x+cos(a)*u,y+h,z+sin(a)*u];
         if(j){
            for(let u of [-.768,.768]){
               wire.rod(...previous(u,.02),...at(u,.02),.079,.079,0x533948,6);
               light.rod(...previous(u,.101),...at(u,.101),.038,.038,0xffce7c,4)
            }
            wire.rod(...previous(.639,6.123),...at(.639,6.123),.048,.048,0x7a5745,5);
            light.rod(...previous(.639,6.158),...at(.639,6.158),.026,.026,0xffd573,4)
         }
         if(j<samples){
            pole.rod(...at(-.977,-.074),...at(.977,-.074),.083,.083,0x92634c,4);
            if(j%3===0)light.rod(...at(.86,-.102),...at(.86,-.314),.137,.046,j%2?0xfe9046:0xffdc83,6)
         }
         previous=at
      }
      // The outer catenary stays outboard of the roof walkway. These big
      // sheaves are also actual sockets for long and short casts.
      for(let j=0;j<4;j++){
         let dist=leg.length*(j+.5)/4;
         let {x,y,z,a}=leg.position(dist);
         let at=(u,h)=>[x+cos(a)*u,y+h,z+sin(a)*u];
         let u=-2.624;
         let high=7.78+1.87*sin(leg.i*2+j);
         pole.rod(...at(u,-.169),...at(u,high),.108,.081,0x864239,7);
         pole.rod(...at(u,-.151),...at(-.619,-.052),.158,.089,0x774642,5);
         pole.rod(...at(u,4.79),...at(-1.449,6.239),.043,.067,0xc67c32,6);
         pole.rod(...at(u,6.272),...at(1.11,6.272),.073,.049,0xffc153,6);
         pole.rod(...at(u,high-.119),...at(u,high+.29),.156,.347,0xffac43,6);
         light.rod(...at(u,high+.29),...at(u,high+.816),.318,.277,0xfff1aa,8);
         pole.rod(...at(u,high+.814),...at(u,high+1.131),.37,.0,0x985538,8);
         let [cx,cy,cz]=at(u,high+1.13);
         solids.push({x:cx,z:cz,w:.56,d:.56,h:cy,bottom:cy-1,anchorOnly:true,skyLi:true,skyWire:true})
      }
      for(let m of [wire.mesh(support,false),pole.mesh(support,false),light.mesh(lume,false)]){
         m.userData.noMirror=true;root.add(m)
      }
   }
}
export function yunService(root,movers,solids,car){
   let legs=skyBlocks.map(cloudRail);
   hangingRails(root,legs,solids);
   root.add(car.mesh);
   const roof={kind:'cloudtram',name:'云海线 · 第八站',electric:true,ride:true,glideHook:true,w:2.479,d:11.941,vx:0,vy:0,vz:0};
   movers.push(roof);
   const s={i:0,ride:0,wait:stop,door:1,leg:legs[0],speed:0,distance:0,pos:null,pace:1};
   function situate(dt){
      let dist=s.leg.metres(s.ride),pos=s.leg.position(dist);
      s.distance=dist;s.speed=0;
      if(dt>0&&s.pos){
         s.speed=hypot(pos.x-s.pos.x,pos.z-s.pos.z,pos.y-s.pos.y)/dt
      }else roof.vx=roof.vz=roof.vy=0;
      s.pos=pos;
      const {x,y,z,a,pitch}=pos;
      const sweep=4.09*sin(pitch);
      let ox=x-sin(a)*sweep,oz=z+cos(a)*sweep,oy=y+4.09*cos(pitch);
      let turn=0;
      if(dt>0&&s.pos){
         turn=atan2(sin(a-roof.a),cos(a-roof.a))/dt;
         roof.vx=(ox-roof.x)/dt;roof.vz=(oz-roof.z)/dt;roof.vy=(oy-roof.y)/dt
      }
      Object.assign(roof,{x:ox,y:oy,z:oz,a,pitch,d:11.91*cos(pitch),deckTilt:Math.tan(pitch),turn,next:s.leg.next.name});
      car.mesh.position.set(x,y,z);
      car.mesh.rotation.set(pitch,-a,0,'YXZ');
      car.open(s.door)
   }
   function place(i=0,f=0){
      s.i=(i+8)%8;s.leg=legs[s.i];s.ride=f>0?min(1,f)*s.leg.duration:0;
      s.wait=f>0?0:stop-.551;s.door=f>0?0:1;
      situate(0)
   }
   function go(){
      if(s.wait>.57)s.wait=.57
   }
   function move(dt){
      let step=dt*s.pace;
      if(s.wait>0)s.wait=max(0,s.wait-step);
      else{
         s.ride+=step;
         if(s.ride>=s.leg.duration){
            s.ride=0;s.wait=stop;s.i=(s.i+1)%8;s.leg=legs[s.i];
         }
      }
      let f=clamp(min(s.wait,stop-s.wait)/.546,0,1);
      s.door=f*f*(3-2*f);
      situate(dt)
   }
   place();
   return {s,legs,roof,car,place,move,go,stop}
}
