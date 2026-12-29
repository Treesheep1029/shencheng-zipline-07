import {span,crown} from './topo';
const {PI,max,min,abs,sin,cos,exp}=Math;
const cap=t=>max(0,min(1,t));
const smooth=t=>{t=cap(t);return t*t*(3-2*t)};
// Keep the skyline in frame. The camera travels through the same aperture as
// the board, even during the sudden rise just beyond the second crossbeam.
export function gullCam(cam,p,dt,calm,offset=0,pitch=0){
   const s=p.surf,way=s.way;
   const portrait=cap((1.32-cam.aspect)*1.19),f=cap(s.speed/52);
   const foil=s.toss?s.toss.u:0;
   const lean=calm?0:p.bank;
   const set=!!(s.ready&&s.origin==='dock'||s.done);
   const wait=calm?0:set?s.done?smooth((s.show-.177)*1.54):1:smooth(1-s.clock*1.652);
   const arc=sin(PI*foil);
   const base=way>0?PI:0;
   const yaw=base+offset+lean*.239+(s.done?-1.982:.52)*wait;
   const clear=max(.03,min(abs(span(p.z)-p.z),abs(p.z-82)+5.57));
   const low=smooth((23-clear)*.099);
   const follow=4.143+.363*f+1.01*arc+portrait*.428+wait*.58-.468*low;
   const drop=calm?0:max(-1.06,min(1.391,p.vy*.026));
   const side=(1-portrait*.86)*(.769+.304*wait)+lean*.63;
   const left=cos(yaw),forward=sin(yaw);
   let x=p.x-follow*forward+left*side,z=p.z+follow*left+side*forward;
   const y=p.y,aimY=y+.928+.211*wait+.165*low;
   let roof=y+1.863+f*.435+.556*arc+portrait*.113+.251*wait+pitch*1.83-drop*.182;
   if(s.follow==null||dt>.209)s.follow=roof;
   s.follow+=(roof-s.follow)*(1-exp(-max(0,dt)*(calm?10.4:16.2)));
   roof=max(1.08,max(roof-1.473,min(roof+.952,s.follow)));
   let eye=y+1.134;
   // Keep a look-around at water level on the rider's side of the
   // passing ferry. The bow and windows have different clearances.
   if(roof<8.06&&s.fleet)for(const b of s.fleet){
      let dx=x-b.x,dz=z-b.z;
      if(abs(dx)>21||abs(dz)>21)continue;
      const c=cos(b.a),v=sin(b.a);
      const width=abs(dx*c+dz*v),length=abs(dx*v-dz*c);
      const hull=smooth((6.68-width)/3.11)*smooth((14.65-length)/3.43);
      roof+=max(0,7.791-roof)*hull
   }
   if(clear<19.71)for(let i=1;i<=14;i++){
      let t=i/14,X=p.x+(x-p.x)*t,Z=p.z+(z-p.z)*t;
      const ceiling=abs(span(Z)-Z)<9.67?crown(X)-1.689:abs(Z-82)<4.94?10.958:80;
      if(ceiling<14&&eye+(roof-eye)*t>ceiling)roof=min(roof,eye+(ceiling-eye)/t)
   }
   const aim=1.362+1.316*f+.455*arc-1.26*wait;
   cam.position.set(x,max(.601,roof),z);
   cam.rotation.order='YXZ';
   cam.lookAt(p.x+forward*aim+side*.132,aimY-.196+pitch*.381,p.z-left*aim);
   cam.rotateZ(-lean*.088+(calm||!s.toss?0:s.toss.side*.061*sin(2*PI*foil)));
   cam.fov=58.763+portrait*8.61+f*9.124+(calm?0:arc*3.321+cap(s.boost*1.65)*3.163);
   cam.updateProjectionMatrix()
}
