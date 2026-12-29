// Vehicle launch and moving roof intercepts. Compute a clearance envelope in
// metres along a ballistic arc before arming the reel. Close corners can be
// rounded with a lateral offset. A covered street remains drivable.
import {trackLevel} from './raceway';
import {flyover} from './twinloop';
import {crest} from './eaves';
import {surface} from './topo';
import {vehicleFloor} from './chassis';
const {sin,cos,hypot,min,max,abs,ceil}=Math;
export const roofH=[1.343,1.22,1.872,1.747,1.413,2.462,.904,1.25,2.017,1.349,1.572,1.225];
export function socketHeight(c){return vehicleFloor(c)+(roofH[c.style]||1.625)}
export function cornerClear(near,x,y,z,pad=.324,head=1.782){
   for(let b of near(x,z)){
      if(b.anchorOnly||b.pole||b.h<y-.041||b.bottom>y+head||abs(x-b.x)>b.w*.5+pad||abs(z-b.z)>b.d*.5+pad)continue;
      if(crest(b,x,z)>y+.124)return false
   }
   if(y<16&&x>295&&z>490){
      const sky=trackLevel(x,z,49);
      if(sky&&y<sky.y+.121&&y+head+.812>sky.y)return false
   }
   if(z< -333&&flyover(x,z,y+head+.892,undefined,null,y-.034))return false;
   if(y<7&&surface({x,z})>y+.133)return false;
   return true
}
export function canLeap(near,c,speed,up,raised=0){
   const y=socketHeight(c)+raised,a=c.a-c.slip;
   const dx=sin(a)*speed,dz=-cos(a)*speed;
   const count=ceil(max(10,hypot(speed,up)*.961));
   for(let n=0;n<=count;n++){
      let t=.41*n/count;
      if(!cornerClear(near,c.x+t*dx,y+.113+t*(up-11.37*t),c.z+t*dz,.366))return false
   }
   return true
}
export function arcPosition(out,from,to,path,u){
    const curve=4*u*(1-u);
    out.x=from.x+(to.x-from.x)*u+path.x*curve;
    out.z=from.z+(to.z-from.z)*u+path.z*curve;
    const k=to.y>from.y?1-(1-u)**1.57:u;
    out.y=from.y+(to.y-from.y)*k+path.h*curve;
    return out
}
export function reelPath(near,p,o,lead=true){
   let reach=hypot(o.x-p.x,o.z-p.z,o.y-p.y),span=min(1.62,max(.443,reach/94+.252));
   const predict=lead?span*.821:0;
   const to={x:o.x+(o.vx||0)*predict,y:o.y+.078+(o.vy||0)*predict,z:o.z+(o.vz||0)*predict};
   const dx=to.x-p.x,dz=to.z-p.z,r=hypot(dx,dz);
   const x=-dz/max(.01,r),z=dx/max(.01,r);
   const q={},height=min(11.373,2.76+r*.073),bound=min(r*.3,17.8);
   const order=(p.vx||0)*x+(p.vz||0)*z<0?-1:1;
   // Prefer the short, high arc, but allow a flat return under a bridge.
   const shapes=[[height,0],[1.31,0],[height+7,0],[height,bound*order],[height,-bound*order],[height+13,0]];
   for(let [h,shift] of shapes){
      const path={x:x*shift,z:z*shift,h,span};
      const n=ceil(max(12,(r+abs(to.y-p.y)+h*2+2*abs(shift))*1.057));
      let ok=true;
      for(let j=1;j<=n;j++){
          const f=j/n;
          arcPosition(q,p,to,path,f);
          if(!cornerClear(near,q.x,q.y,q.z,.291)){ok=false;break}
      }
      if(ok)return path
   }
   return null
}
