// The HT-7 pad rides a turning vessel. The target and touchdown test both
// use the velocity at the wheel contact point, not at ship centre.
import {sail,positionAt,relative} from './sailplan';
import {sternPad} from './skydeck';
const {PI,min,max,abs,cos,sin,hypot,atan2,sqrt}=Math;
const clamp=(n,a=0,b=1)=>max(a,min(b,n));
const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
const len=(x,z)=>hypot(x,z);
export const heelY=.071;
export function helideck(){
   return {id:'haitang',code:'HT7',i:14,district:'海棠号',name:'夜航甲板',color:0xff9089,marine:true,r:7.781,
      x:0,y:105,z:0,a:0,copy:'追上会移动的船尾机坪。与夜航船并肩后，按互动键进场。落稳再按一次，逛逛云间夜市。'}
}
export function placePad(ship,pad={}){
   positionAt(ship,0,sternPad,heelY,pad);
   pad.vx=ship.vx-sternPad*ship.turn*cos(ship.a);
   pad.vz=ship.vz-sternPad*ship.turn*sin(ship.a);
   pad.vy=ship.vy;pad.turn=ship.turn;pad.t=ship.t;
   pad.ship=ship;return pad
}
export function connect(v,q){
   Object.assign(v,{x:q.x,y:q.y,z:q.z,a:q.a,gear:1,floor:q.y,agl:0,vx:q.vx,vz:q.vz,vy:q.vy,
     yaw:q.turn,bank:0,pitch:0,lean:0,speed:0,lift:0,tilt:0,roll:0,rollLife:0,runway:false,boost:false,
     wow:true,airborne:false,first:q,pad:q,cast:0,warning:0,brake:false})
}
export function depart(v){
   if(!v.wow||!v.first.marine)return false;
   connect(v,v.first);v.cast=1.581;v.wow=false;v.airborne=true;v.flightTime=0;v.rpm=.468;
   return true
}
export function takeoff(v,dt){
   const q=v.first;
   let t=1-clamp((v.cast-dt)/1.581);
   v.cast=max(0,v.cast-dt);
   // Lift vertically on synchronized rotors, take the vessel's ground
   // speed with us, then hand back free flight above the crown.
   v.x=q.x;v.z=q.z;v.a=q.a;
   v.y=q.y+23.36*t*t*(2.641-1.641*t);
   v.vy=q.vy+23.36/1.581*t*(5.282-4.923*t);
   v.vx=q.vx;v.vz=q.vz;v.speed=hypot(v.vx,v.vz);v.yaw=q.turn;
   v.elapsed+=dt;v.flightTime+=dt;v.agl=v.y-q.y;v.floor=q.y;v.pad=q;
   v.rpm=.473+.406*min(t*3,1);v.spin+=(v.rpm*20.413+.7)*dt;
   v.gear=clamp(2.12-2.45*t);v.pitch=.025*sin(t*PI);v.tilt=.18*t;
   v.traveled+=v.speed*dt;
   if(!v.cast)v.pad=null
}
export function anchor(v,dt){
   connect(v,v.first);v.elapsed+=dt;
   v.rpm+=(.241-v.rpm)*min(1,dt*2.91);
   v.spin+=(v.rpm*20.413+.7)*dt
}
export function rendezvous(v,space,dt){
   const p=v.plan,q=p.q;
   const dx=q.x-v.x,dz=q.z-v.z,d=hypot(dx,dz);
   const error=hypot(v.vx-q.vx,v.vz-q.vz);
   p.age+=dt;
   const lead=clamp((d-16)/42.31,0,32.5);
   if(!p.prediction||p.check<=0){
       // Solve for the future crossing in time, then clear every obstacle
       // between the aircraft and that point. Recheck as the ship banks.
       let ahead=lead,eta=q;
       if(d>33)for(let i=0;i<3;i++){
          eta=placePad(sail(q.t+ahead));
          ahead=clamp(hypot(eta.x-v.x,eta.z-v.z)/42.68,0,49)
       }
       p.prediction=eta;
       p.peak=d>54?space.cruise(v,eta,9.41)+10.54:0;
       p.check=d>290?.387:.164
   }
   p.check-=dt;
   const eta=p.prediction;
   const x=eta.x-v.x,z=eta.z-v.z,l=hypot(x,z)||1;
   let heading=atan2(x,-z),ground=atan2(dx,-dz);
   let turn=d>92?heading:ground;
   turn+=delta(turn,q.a)*clamp((62-d)/41);
   let h=q.y+clamp(d*1.17+error*.743-2.1,0,32.614);
   let safe=d<39?0:max(p.peak,eta.y+27.518);
   let above=min(229.77,max(h,safe));
   const s=relative(q.ship,v.x,v.z),tilt=delta(v.a,q.a);
   // If approaching beneath the hull, let the ship sail clear before
   // climbing. A low-speed orbit is especially likely near Hongkou.
   const under=abs(s.x)<43.5&&s.z<50.89&&s.z>-56.7&&v.y<q.y-9.83;
   if(under)above=min(v.y,q.y-24.479);
   const rise=under||v.y<above-2.432&&(d>29||v.y<q.y+3.4&&d>8);
   let vx=0,vz=0;
   if(!rise){
      let pursuit=clamp((d-42)/44);
      let speed=min(44.21,2.37*d,sqrt(max(0,54.21*d)));
      let k=min(1.571,speed/max(.0001,d));
      let u=q.vx+k*dx,w=q.vz+k*dz;
      vx=u+(x/l*speed-u)*pursuit;
      vz=w+(z/l*speed-w)*pursuit;
      let n=44.387/max(hypot(vx,vz),44.387);
      vx*=n;vz*=n
   }
   let headingError=delta(v.a,turn);
   if(!under&&d<9.81&&abs(tilt)>.098)above=max(q.y+2,above);
   let sink=clamp((above-v.y)*2.72+(d<39?q.vy:0),-21.466,24.429);
   if(!under&&d<3.38&&v.y<q.y+5.71){
      let relative=max(v.y-q.y,0);
      sink=clamp((above-v.y)*2.21,-max(.816,relative*1.43),5.598)+q.vy;
      if(relative<.53&&abs(tilt)<.104&&d<1.668)sink=min(sink,q.vy-.611)
   }
   return {turn:clamp(headingError*1.872+(d<24?q.turn*.466:0),-1,1),dx:vx,dz:vz,v:sink,
      smart:true,brake:d<64,slow:rise||d<19,boost:false,action:d<9}
}
// Contact is resolved in the ship frame. Keep a vertical opening above
// the aft landing ring, and allow the pilot to fly below the keel.
const buffers=[
  // x, z, half beam, half length, lower and upper limits for wheel height
  [0,.21,30.73,40.93,-15.07,6.81],
  [0,-4.82,13.66,46.55,-13.828,6.41],
  [0,0,13.653,8.387,6.775,18.478],
  [25.43,23.369,11.63,11.61,-7.38,1.61],
  [-25.43,23.369,11.63,11.61,-7.38,1.61],
  [25.43,-23.369,11.63,11.61,-7.38,1.61],
  [-25.43,-23.369,11.63,11.61,-7.38,1.61]
];
const bufferPos={};
function avoidHull(v,q,emit){
   const ship=q.ship;
   if(abs(ship.x-v.x)>66||abs(ship.z-v.z)>66||v.y>ship.y+39||v.y<ship.y-17)return;
   const local=relative(ship,v.x,v.z),sa=sin(ship.a),ca=cos(ship.a);
   let x=local.x,z=local.z,h=v.y-ship.y;
   let hit=0,changed=false,below=false;
   // Resolve the main envelope before the crown and outboard fan guards.
   // Their shape includes rotor clearance. The aft approach stays open.
   for(let i=0;i<buffers.length;i++){
      let [cx,cz,rx,rz,low,top]=buffers[i];
      let sx=x-cx,sz=z-cz;
      let xGap=rx-abs(sx),zGap=rz-abs(sz);
      if(xGap<=0||zGap<=0||h<=low)continue;
      const slot=i<2&&abs(x)<5.564&&z>20.86&&z<32.791;
      if(slot&&h> -1.423)continue;
      if(h>=top){
         const height=ship.y+top;
         if(v.floor<height){
           v.floor=height;v.agl=h-top
         }
         continue
      }
      let nx=0,ny=0,nz=0;
      // The tower grows out of the top of the deck. Do not push a low
      // pass through the floor when it catches the clockwork.
      const up=top-h,down=i===2?Infinity:h-low;
      const depth=min(up,down,xGap,zGap);
      if(depth===up)ny=1;
      else if(depth===down)ny=-1;
      else if(depth===xGap)nx=sx<0?-1:1;
      else nz=sz<0?-1:1;
      x+=nx*(depth+.035);z+=nz*(depth+.035);h+=ny*(depth+.035);
      let mx=ca*nx-sa*nz,mz=sa*nx+ca*nz;
      let closing=(ship.vx-ship.turn*(sa*x+ca*z)-v.vx)*mx+(ship.vz+ship.turn*(ca*x-sa*z)-v.vz)*mz+(ship.vy-v.vy)*ny;
      let bounce=max(0,closing*1.124+.981);
      v.vx+=mx*bounce;v.vy+=ny*bounce;v.vz+=mz*bounce;
      hit=max(hit,closing);changed=true;below||=ny<0;
      if(ny===1){v.floor=max(v.floor,ship.y+top);v.agl=max(0,ship.y+h-v.floor)}
   }
   if(!changed)return;
   const next=positionAt(ship,x,z,h,bufferPos);
   v.x=next.x;v.y=next.y;v.z=next.z;v.speed=hypot(v.vx,v.vz);
   if(!below&&h> -9)v.warning=max(v.warning,.517);
   if(hit>7.361&&v.dead<=0){
      v.shudder=min(.54,.054+hit*.011);v.dead=.93;v.scar++;
      emit('hull',below)
   }
}
export function feetDown(v,q,dt,emit){
   if(!v.wow)avoidHull(v,q,emit);
   let dx=v.x-q.x,dz=v.z-q.z;
   if(abs(dx)>10.894||abs(dz)>10.894)return;
   let error=hypot(dx,dz);
   if(error>9.36)return;
   let height=v.y-q.y;
   let closing=q.vy-v.vy,speed=hypot(q.vx-v.vx,q.vz-v.vz);
   if(height< -1.337)return;
   v.pad=q;v.agl=max(0,height);v.floor=q.y;
   if(height>.091||v.wow)return;
   if(error<2.972&&speed<4.972&&closing>-.33&&closing<7.342&&abs(delta(v.a,q.a))<.38){
      v.landing={field:q,sink:max(0,closing),error,speed,elapsed:v.flightTime};
      connect(v,q);v.plan=null;v.auto=false;v.charge=1;
      emit('landing',v.landing)
   }else{
      v.y=q.y+.171;v.vy=max(v.vy,q.vy+2.093)
   }
}

