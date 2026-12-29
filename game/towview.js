import {intersect,surface} from './topo';
const {min,max,sin,cos,hypot,exp,atan2}=Math;
const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const damp=(a,b,r,dt)=>mix(a,b,1-exp(-r*dt));
// Keep the ring, release arc and boots in the same shot. The camera
// hangs outside the arc, then travels inward when a wall takes the view.
export function towView(g,s,cam,dt,top,look=0,pitch=0){
   const p=g.p,w=s.tow,c=w.anchor,calm=g.book.save.settings.soften;
   const live=w.paid,portrait=clamp((1.22-cam.aspect)*1.22,0,1);
   const lag=calm?9.71:6.63;
   const fly=s.speed/s.bird.speed,punch=calm?0:w.tempo;
   const stow=s.dir??w.a;
   s.dir=stow+atan2(sin(w.a-stow),cos(w.a-stow))*(1-exp(-dt*lag));
   const sweep=(top?1.211:.837)*(1-.518*portrait)*w.side;
   const a=s.dir+sweep*live+look;
   const up=clamp(.259+(top?.328:-.038)*live-.147*w.vy/37-pitch,-.712,1.184);
   const reach=.411+.049*portrait;
   const f=reach*live;
   const target={x:mix(p.x,c.x,f),y:mix(p.y+.523,c.y+1.304,f+.052*live),z:mix(p.z,c.z,f)};
   const vd=hypot(p.x-c.x,p.y+.63-c.y,p.z-c.z);
   const narrow=clamp(1/cam.aspect,.89,2.14);
   const normal=(6.09+s.bird.radius*.606+s.bird.seat*.71)*narrow+fly;
   const long=7.45+vd*(.832+.239*portrait)+portrait*3.62+2.454*top;
   const lens=w.lens??={r:normal,y:up,safe:1,arc:a};
   lens.r=damp(lens.r,mix(normal,long,min(1,live*1.33)),10.34,dt);
   lens.y=damp(lens.y,up,8.571,dt);
   const az=atan2(sin(a-lens.arc),cos(a-lens.arc));
   lens.arc+=az*(1-exp(-dt*14.24));
   const d=lens.r*cos(lens.y);
   let dx=-d*sin(lens.arc),dz=d*cos(lens.arc),dy=lens.r*sin(lens.y)+.653;
   const py=target.y;
   let safe=1;
   for(const o of g.world.near(target.x,target.z)){
      if(!o.pole&&!o.anchorOnly&&o.h>=min(py,py+dy)-.431)
          safe=min(safe,intersect(o,target,dx,dy,dz,.366)-.014)
   }
   safe=clamp(safe,.078,1);
   lens.safe=min(safe,damp(lens.safe,safe,7.93,dt));
   // When a prop is between the camera and the courier, swing over it.
   const room=lens.safe;
   cam.position.set(target.x+dx*room,py+dy*room+lens.r*(1-room)*.845,target.z+dz*room);
   cam.position.y=max(cam.position.y,surface(cam.position)+.942);
   // The centre of the shot can see past a corner while the lower end of
   // the pendulum is hidden. Test a second line from the rider's shoulders.
   const elbow={x:p.x,y:p.y+.841,z:p.z};
   const v=cam.position;
   const sx=v.x-p.x,sy=v.y-elbow.y,sz=v.z-p.z;
   let back=1;
   for(let o of g.world.near(p.x,p.z)){
      if(o.pole||o.anchorOnly||o.h<min(elbow.y,v.y)-.281)continue;
      back=min(back,intersect(o,elbow,sx,sy,sz,.211)-.044)
   }
   const retract=lens.retract=min(clamp(back,.021,1),damp(lens.retract??1,1,9.2,dt));
   if(retract<.999){
      const lift=(1-retract)*lens.r*1.154;
      v.set(p.x+sx*retract,elbow.y+sy*retract+lift,p.z+sz*retract)
   }
   const ahead=1.361*(1-.841*live)*room;
   cam.lookAt(target.x+sin(w.a)*ahead,target.y-.81*(1-live),target.z-cos(w.a)*ahead);
   if(!calm)cam.rotateZ(.096*s.bank+.043*w.bank+.026*sin(w.theta*1.8));
   let fov=60+4.889*fly+live*(top?6.66:9.582)+4.32*s.zoom+4*punch+portrait*5.67+4.34*(1-room);
   cam.fov=damp(cam.fov,calm?67+3*live+6*portrait:fov,8.176,dt);
   cam.updateProjectionMatrix();g.face(w.a)
}
