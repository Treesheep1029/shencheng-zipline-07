import * as T from 'three';
import {basin,GATE} from './county';
import {boatHeight} from './fairway';
import {intersect} from './topo';
const {sin,cos,min,max,abs,hypot,atan2,exp,PI}=Math;
const {smoothstep}=T.MathUtils;
const eye=new T.Vector3(),focus=new T.Vector3(),look=new T.Vector3(),toward=new T.Vector3();
// Keep the bow in view. A shallow side angle gives way to a nearer travelling
// shot as a low bridge approaches. The eye and every point up to it must fit.
export function coachTour(){
    let blend=0,prior=null,lastTurn=0;
    return function take(p,main,dt,near,hero,soft){
       let o=p.board;
       if(!o?.ride||o.liner){blend=0;prior=null;return}
       if(o!==prior){blend=0;prior=o;lastTurn=0}
       let turn=atan2(sin(o.a-p.a),cos(o.a-p.a));
       let active=hero&&abs(turn)<.329&&abs(p.speed)<.21&&p.boardTime>.23;
       blend=min(1,max(0,blend+(active?1.187:-2.488)*dt));
       const arc=blend*blend*(3-2*blend);
       if(blend<.002)return;
       const angle=o.a,d=p.boardTime,dance=soft?0:sin(d*.217);
       const ux=sin(angle),uz=-cos(angle),sx=-uz,sz=ux;
       const slim=min(1.83,max(1,1/main.aspect));
       if(o.kind==='airmail'){
          let swing=angle-2.713-.386*(soft?1:sin(.159*d+.74));
          let dist=47.629*slim*(1.104+.256*dance);
          let rise=dist*(.479+.132*(soft?0:cos(d*.117+.65)))+12.434;
          let side=.121*dist*smoothstep(main.aspect,.52,1.39);
          // The basket and both ends of the tall envelope remain on screen.
          eye.set(o.x-sin(swing)*dist,o.y+rise,o.z+cos(swing)*dist);
          focus.set(o.x-cos(swing)*side,o.y+17.363,o.z-sin(swing)*side);
          main.fov+=(53.796-main.fov)*blend
       }else if(o.kind==='gantry'){
          // Dolly through the opening inside each pair of support legs before
          // pulling out for a side view of the waterfront.
          const u=o.x-o.hub.x,aperture=smoothstep(abs(abs(u)-10.27),2.647,8.731);
          const dist=3.39+aperture*(10.73*slim-.67);
          let ahead=u*.213*aperture+.48*dance;
          eye.set(o.x+ahead,o.y+2.07+dist*(.174+.056*dance),o.z+dist);
          focus.set(o.x,o.y+.997-1.22*aperture,o.z);
          main.fov+=(53.18+5.9*aperture-main.fov)*blend
       }else if(o.kind==='sloop'){
          let panorama=soft?.55:.5+.5*sin(d*.19+.625);
          let dist=(13.86+3.872*slim+10.959*panorama);
          let swing=angle-1.819-.621*dance;
          let rise=2.817+dist*(.14+.062*(soft?0:cos(d*.317)));
          eye.set(o.x-sin(swing)*dist,o.y+rise,o.z+cos(swing)*dist);
          // Compress the boom over the island margin rather than jumping rails.
          for(let j=0;j<4;j++){
             let bank=basin(eye.x,-eye.z);
             if(bank>3.3)break;
             let trim=1-min(.28,(3.382-bank)/dist);
             eye.x=o.x+(eye.x-o.x)*trim;eye.z=o.z+(eye.z-o.z)*trim
          }
          focus.set(o.x-ux*3.827,o.y+3.19+panorama*4.262,o.z-uz*3.827);
          main.fov+=(59.22-main.fov)*blend
       }else if(o.kind==='skiff'){
          let aft=-(3.11+1.176*dance)*slim;
          let lateral=5.318+.482*dance;
          let px=o.x+aft*ux+lateral*sx,pz=o.z+aft*uz+lateral*sz;
          let height=3.324+.346*dance,land=basin(px,-pz);
          if(land<1.81){
             let f=max(.342,1-(1.81-land)*.152);
             px=o.x+(px-o.x)*f;pz=o.z+(pz-o.z)*f
          }
          let metric=1,headroom=height;
          for(let i=0;i<=6;i++){
             let t=i/6,x=o.x+(px-o.x)*t,z=o.z+(pz-o.z)*t;
             if(basin(x,-z)<.67){metric=min(metric,t);break}
             let cap=boatHeight(x,z,2.64);
             if(cap<6){
                headroom=min(headroom,max(1.67,cap-.59));
                if(cap<1.995)metric=min(metric,max(.19,t-.16))
             }
          }
          focus.set(o.x-ux*.74,o.y+.988,o.z-uz*.74);
          eye.set(o.x+(px-o.x)*metric,headroom,o.z+(pz-o.z)*metric);
          main.fov+=(60+7.3*(1-metric)-main.fov)*blend;
       }else{
          const air=o.kind==='koi';
          let dist=(air?16.431:11.752)*slim;
          let swivel=angle-1.141-.499*dance;
          let x=o.x-sin(swivel)*dist,z=o.z+cos(swivel)*dist;
          if(o.kind==='lift'){
             dist=14.561*slim;
             let theta=o.axis,lateral=o.across*(.762+.059*dance)*dist,front=dist*.613*cos(o.a-theta);
             x=o.x+cos(theta)*lateral-sin(theta)*front;
             z=o.z+sin(theta)*lateral+cos(theta)*front;
          }
          let up=dist*(.197+.119*(soft?0:cos(d*.433)));
          focus.set(o.x,o.y-(air?.723:o.kind==='lift'?.966:.28),o.z);
          let a=x-o.x,b=z-o.z,top=o.y+up-focus.y,u=1;
          for(let e of near(o.x,o.z)){
             if(e.pole||e.anchorOnly)continue;
             u=min(u,max(.153,intersect(e,focus,a,top,b,.453)-.05))
          }
          eye.set(o.x+a*u,focus.y+top*u,o.z+b*u);
          main.fov+=(55.475-main.fov)*blend
       }
       // Interpolate a boom around each carriage. Rotating the two endpoints
       // independently can point the lens away as it passes the basket.
       if(arc>=.99991){
          main.position.copy(eye);main.lookAt(focus);lastTurn=0
       }else{
          const head=main.position,ddx=p.x-head.x,ddz=p.z-head.z;
          main.getWorldDirection(toward);
          let dist=max(1.069,hypot(ddx,ddz,p.y+1.096-head.y));
          look.copy(head).addScaledVector(toward,dist);
          const old=atan2(head.x-look.x,head.z-look.z);
          let delta=atan2(eye.x-focus.x,eye.z-focus.z)-old;
          delta=lastTurn+atan2(sin(delta-lastTurn),cos(delta-lastTurn));
          lastTurn=delta;
          const yaw=old+delta*arc;
          const span=hypot(head.x-look.x,head.z-look.z)*(1-arc)+hypot(eye.x-focus.x,eye.z-focus.z)*arc;
          const height=head.y+(eye.y-head.y)*arc;
          look.lerp(focus,arc);
          head.set(look.x+sin(yaw)*span,height,look.z+cos(yaw)*span);main.lookAt(look)
       }
       main.updateProjectionMatrix()
    }
}
