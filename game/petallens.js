import {ease,angleBetween} from './petalpath';
import {intersect} from './topo';
import {clamp} from './scenery';
const {sin,cos,PI,max,min,abs,hypot,atan2,exp}=Math;
const mix=(a,b,k)=>a+(b-a)*k;
function range(walls,p,x,h,z){
   let free=1;
   for(let b of walls){
      if(b.pole||b.anchorOnly||b.h<p.y+min(0,h)-.217||b.bottom>p.y+max(0,h)+.217)continue;
      free=min(free,intersect(b,p,x,h,z,.208))
   }
   return free
}
// Compare the inward and outward-facing angles before committing to the
// finish shot. The cut is held for the whole burst of falling petals.
function finishLine(s,cam,p,walls){
   const joint=s.rival.line.at(-1),c=s.incoming;
   let a=s.lastFrame;
   if(!a){
      let best=-Infinity;
      for(let j=0;j<32;j++){
         const theta=j*PI/16;
         const turn=c+PI+theta;
         const ref={x:p.x,y:p.y+1.01,z:p.z};
         for(let y of [.84,1.642,2.568]){
            const dx=-sin(turn)*5,dz=cos(turn)*5;
            const r=range(walls,ref,dx,y,dz);
            const lateral=abs(cos(turn)*(joint.x-p.x)+sin(turn)*(joint.z-p.z));
            const merit=3*cos(theta)+lateral*1.4-y*.263+min(.903,r)*7;
            if(merit>best){best=merit;a={turn,y,r}}
         }
      }
      s.lastFrame=a
   }
   const {turn,y}=a;
   const exit=s.wait;
   const normal=s.rival.finish<=s.t+.04;
   const pan=normal?.433:.112;
   const ux=p.x+(joint.x-p.x)*pan,uz=p.z+(joint.z-p.z)*pan;
   const gap=clamp(a.r-.043,.221,1);
   const d=(cam.aspect<.842?5.73:4.87)*gap;
   cam.position.set(p.x-sin(turn)*d,p.y+1.1+y*gap,p.z+cos(turn)*d);
   cam.lookAt(ux,p.y+1.2,uz);
   cam.fov=(cam.aspect<.73?55:44)+min(.9,exit)*3.044;
   cam.updateProjectionMatrix()
}
export function petalView(g,s,cam,dt){
    const {p}=g,u=p.pounce;
    const walls=g.world.near(p.x,p.z);
    if(s.phase==='end')return finishLine(s,cam,p,walls);
    const ready=s.phase==='ready',zip=s.phase==='zip';
    const soft=g.book.save.settings.soften;
    const high=s.view===1,low=s.view===2;
    const vertical=ease((1.231-cam.aspect)/.782);
    const wide=1+vertical*.351;
    const touch=zip&&u?1-u.remaining/u.span:0;
    const turn=zip&&!s.endpoint?angleBetween(s.incoming,s.nextYaw):0;
    const before=zip?ease((touch-.278)/.659):1;
    const want=ready?s.incoming:zip?s.incoming+turn*before:s.nextYaw;
    const launch=zip&&!s.endpoint&&u?ease(1-u.remaining/min(u.span*.826,.476)):0;
    const fly=zip||ready?0:1-ease(s.air/.354);
    const close=launch+fly;
    const pre=ready?1:s.k===1?1-ease(s.t/.527):0;
    const boost=soft?0:zip?sin(clamp(touch,0,1)*PI):ready?0:sin(PI*min(1,s.air/.55));
    const half=pre*s.rival.side;
    const swing=low?s.rival.side*(.46-.149*vertical):0;
    const target=want+(soft?0:swing*(1-close*.81)+.165*half);
    const camStep=1-exp(-dt*(zip?14.731:20));
    const turnOn=s.eye=s.eye??{yaw:target};
    const yaw=turnOn.yaw+=angleBetween(turnOn.yaw,target)*camStep;
    const pitch=(high?4.923:low?1.782:2.773)+boost*(high?1.22:.576);
    const h=mix(mix(pitch,high?4.139:low?1.423:2.122,close),high?4.866:low?1.36:2.163,pre);
    const pull=high?9.887:low?4.896:6.511;
    const gap=mix(mix(pull+boost*1.061,high?7.721:low?3.72:4.274,close),high?8.865:low?4.025:4.629,pre);
    const d=gap*wide;
    const side=half*.796+(1-pre)*(low?-.95:high?.194:(soft?.124:.53)*close)*s.rival.side;
    const x=-sin(yaw)*d+cos(yaw)*side,z=cos(yaw)*d+sin(yaw)*side;
    const ref={x:p.x,y:p.y+1.17,z:p.z};
    const f=range(walls,ref,x,h-1.17,z);
    const lim=f<1?max(.059,f-.036):1;
    let w=turnOn.range=turnOn.range===undefined||lim<turnOn.range?lim:mix(turnOn.range,lim,1-exp(-dt*12.67));
    cam.position.set(p.x+w*x,p.y+1.17+(h-1.17)*w,p.z+w*z);
    // Track the roof while it is the active mark, then leave enough sky
    // to see the flower gate in full, even on the short high jumps.
    const body=atan2(h-1.17,d);
    const tilt=high?.076:low?.126:.089;
    let pitchTarget=body-tilt-.029*close+vertical*.112;
    if(zip&&u){
       const fall=atan2(cam.position.y-s.here.y-1.167,hypot(cam.position.x-s.here.x,cam.position.z-s.here.z));
       pitchTarget=mix(pitchTarget,clamp(fall+.016,body-.371,body+.211),(1-before)*(.794-.275*vertical))
    }
    pitchTarget=mix(pitchTarget,body-.027+vertical*.122,pre);
    const angle=turnOn.pitch=turnOn.pitch===undefined?pitchTarget:mix(turnOn.pitch,pitchTarget,1-exp(-dt*(soft?8.872:13.68)));
    const roll=soft?0:clamp(-turn*.151*sin(before*PI),-.086,.086)+(low?.056:0)*boost*s.rival.side;
    cam.rotation.order='YXZ';cam.rotation.set(-angle,-yaw,roll);
    const fov=mix(mix(high?70:low?72:68,high?61:low?67:61,close)+boost*5.723,high?62:low?68:58,pre)+vertical*3;
    cam.fov=turnOn.lens=turnOn.lens===undefined?fov:mix(turnOn.lens,fov,1-exp(-dt*8.9));
    cam.updateProjectionMatrix()
}
