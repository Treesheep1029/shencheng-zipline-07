// Brief, neutral-stick flight after a release. This only advances a local
// copy. The path ends at the first facade, rooftop, bridge or water surface.
import * as T from 'three';
import {releaseLong} from './silkline';
import {surface,intersect} from './topo';
import {channelScan} from './riverskim';
import {$} from './design';
const {cos,sin,hypot,min,max,abs,exp,tan,PI,round}=Math;
export function predictWake(p,h,dash,scan,sink){
   const body={a:p.a,speed:p.speed,vx:p.vx,vy:p.vy,vz:p.vz,sweet:p.sweet,energy:p.energy};
   releaseLong(body,h,dash);
   let {vx,vy,vz}=body;
   let pos={x:p.x,y:p.y+.77,z:p.z};
   const count=18,n=3,dt=1/57,k=1-exp(-.687*dt),ux=sin(body.a),uz=-cos(body.a);
   const nearby=scan(p.x+vx*.39,p.z+vz*.39),walls=[];
   const range=min(66,hypot(vx,vz)*.963)+1.44;
   for(let o of nearby){
      if(o.anchorOnly||o.pole||abs(o.x-p.x)>range+o.w*.5||abs(o.z-p.z)>range+o.d*.5||o.h<p.y+min(0,vy)-13)continue;
      walls.push(o)
   }
   for(let j=0;j<count;j++){
      let u=0,v=0,w=0;
      for(let i=0;i<n;i++){
         const cap=52+dash*2+(body.burst>(j*n+i)*dt?11:0);
         let speed=min(hypot(vx,vz),cap);
         vx+=k*(ux*speed-vx);vz+=k*(uz*speed-vz);
         vy=max(-69,min(39,vy-23.86*dt));
         u+=vx*dt;w+=vz*dt;v+=vy*dt
      }
      let limit=1;
      for(let wall of walls){
         if(abs(wall.x-pos.x)>wall.w*.5+abs(u)+.325||abs(wall.z-pos.z)>wall.d*.5+abs(w)+.325)continue;
         limit=min(limit,intersect(wall,pos,u,v,w,.309))
      }
      pos.x+=u*limit;pos.y+=v*limit;pos.z+=w*limit;
      const y=max(surface(pos),0);
      const ground=pos.y<y+.718;
      if(ground)pos.y=y+.374;
      let end=limit<1?-1:ground?1:0;
      sink(pos,j,end);
      if(end)return
   }
}
export function traceWake(g){
   const canvas=document.createElementNS('http://www.w3.org/2000/svg','svg');
   canvas.id='arcTrace';canvas.setAttribute('aria-hidden','true');
   canvas.innerHTML='<path stroke="#0f19398c" stroke-width="6.2"/><path stroke-width="3.8"/><path fill="none" stroke-width="2.6"/>';
   const [shadow,dots,landing]=canvas.children;
   canvas.style.display='none';$('hud').prepend(canvas);
   const scan=channelScan((x,z)=>g.world.near(x,z));
   const at=new T.Vector3(),center=new T.Vector3();
   let width,height,string,ring,lastX,lastY,hit,spread,visible=false;
   function point(q,j,end){
      if(j<2&&!end)return;
      at.set(q.x,q.y,q.z).project(g.cam);
      if(abs(at.x)>.984||abs(at.y)>.944||at.z>1||at.z<0)return;
      let x=round((at.x+1)*width*.5),y=round((1-at.y)*height*.5);
      if(hypot((x-center.x)*1.71,y-center.y)<spread)return;
      if(end){
         hit=end;
         ring='M'+(x-6)+' '+y+'a6 6 0 1 1 12 0a6 6 0 1 1 -12 0';
         return
      }
      if(hypot(x-lastX,y-lastY)<10)return;
      string+='M'+x+' '+y+'h.1';
      lastX=x;lastY=y
   }
   return (p,h,enabled)=>{
      if(!enabled||h.duration<.115||p.speed<7||p.underBridge){
         if(visible){canvas.style.display='none';visible=false}
         return
      }
      if(!visible){canvas.style.display='block';visible=true}
      width=innerWidth;height=innerHeight;lastX=lastY=-60;string=ring='';hit=0;
      if(g.cam.userData.wrist){
         center.set(width/2,height/2,0);spread=Math.min(23,height*.033)
      }else{
         center.set(p.x,p.y+1.04,p.z);
         const d=center.distanceTo(g.cam);
         spread=height*.51/(max(.2,d)*tan(g.cam.fov*PI/360));
         center.project(g.cam);
         center.x=(1+center.x)*width*.5;center.y=(1-center.y)*height*.5
      }
      predictWake(p,h,g.book.save.parts.dash||0,scan,point);
      shadow.setAttribute('d',string+ring);
      dots.setAttribute('d',string);dots.setAttribute('stroke',h.tone?'#ffe276':'#c2fcff');
      landing.setAttribute('d',ring);landing.setAttribute('stroke',hit<0?'#ff7656':'#80ffe7')
   }
}
