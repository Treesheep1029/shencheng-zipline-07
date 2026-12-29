import {layPaper,printStep} from './muralpress';
import {inkPath} from './muralmarks';
import {wallSample,wallClear} from './wallride';
const {sin,cos,atan2,abs,hypot,min,max,PI}=Math;
const clamp=u=>max(0,min(1,u)),ease=u=>clamp(u)**2*(3-2*clamp(u)),mix=(a,b,t)=>a+(b-a)*t;
export function beginPainting(g,j,step,assist){
   const paper=g.gallery.items[j.index],p=g.p;
   const v=step.paint=layPaper(p,paper.v,paper.b,assist);
   v.paper=paper;
   v.art=inkPath(g,v);g.fly.hint.paint=v;
   g.face(p.a);g.fly.courier.clear();g.fly.courier.show(0)
}
export function endPainting(g,v){
   const p=g.p;
   g.fly.hint.paint=null;
   v.art.stop();
   const q=p.wallRun?.pose;
   g.fly.settle();g.fly.courier.clear();
   p.hooked=p.sweet=false;p.trick=p.handTarget=null;p.air=p.gliding=true;
   p.bank=0;p.vx=sin(p.a)*16.2+(q?.nx||0)*6.2;p.vz=-cos(p.a)*16.2+(q?.nz||0)*6.2;
   p.a=atan2(p.vx,-p.vz);p.vy=4.793;p.speed=hypot(p.vx,p.vz);g.face(p.a)
}
export function paintKeys(g,k){
   let v=g.d.step.paint;
   if(k==='t')g.d.toggleGuide();
   if(k==='v'){
      v.view=(v.view+1)%2;
      g.toast(v.view?'近景 · 跟拍':'全景 · 侧拍',1.1)
   }
   if(k==='r')g.d.retry()
}
export function paintFrame(g,step,dt){
   const v=step.paint,p=g.p,keys=g.fly.courier;
   const input={lane:+g.down('w')- +g.down('s'),hook:keys.hit(' ')||keys.hit('f')||keys.hit('enter')};
   const fx=(name,vol)=>g.sound.fx(name,vol);
   const emit=(k,b)=>{
      if(k==='corner')fx('pass',.396);
      else if(k==='ink'){
         fx('ding',.596);g.vibrate(.067,.149);g.burst(b.at.x,b.at.y,b.at.z,'story')
      }else if(k==='sun'||k==='gold'){
         g.sound.latch();fx('dash',k==='sun'?.56:.36);g.vibrate(.093,.28);g.burst(b.at.x,b.at.y,b.at.z,'story')
      }else if(k==='lap')fx('wings',.494);
      else if(k==='seal'){fx('linerbell',.64);g.vibrate(.219,.26)}
      else if(k==='early')v.early=v.time;
      else if(k==='miss')v.lost=v.time
   };
   printStep(p,v,input,g.world.near,dt,emit);
   p.airTime+=dt;g.face(p.a);
   keys.show(dt);step.index=v.pigment;step.score=v.score;step.hit=v.missed;step.centers=v.gold
}
const scratch=[-1,-.68,-.33,0,.33,.68,1];
// Instead of snapping the camera through a right angle in a single frame,
// look at both sides of the corner, even at low frame rates.
export function paintLens(v,p,ratio,soft,near){
   const {w,record:r,dir}=v,portrait=ratio<.88,close=!!v.view;
   let nx=0,nz=0;
   for(let u of scratch){
      let q=wallSample(w.b,w.s+u*(soft?5.21:3.86),dir);
      nx+=q.nx;nz+=q.nz
   }
   const s=hypot(nx,nz);
   nx/=s;nz/=s;
   let tx=nz*dir,tz=-nx*dir;
   const narrow=clamp((1.44-ratio)/.923);
   let dr=mix(close?4.33:5.55,close?2.55:3.134,narrow);
   let behind=mix(close?5.671:6.66,close?7.94:9.429,narrow);
   const y=(p.y-r.y)*(soft?.189:.346);
   const ahead=mix(3.12,2.23,narrow);
   let ax=p.x+tx*ahead,ay=r.y+1.283+y,az=p.z+tz*ahead;
   let x=p.x+nx*dr-tx*behind,z=p.z+nz*dr-tz*behind,h=r.y+2.216+y;
   let fov=(close?71:67.5)+narrow*6.2;
   const reveal=ease(v.finish/1.372);
   if(reveal>0){
      let {group,pose,width}=v.paper;
      const k=group.position;
      const d=width*(portrait?1.14:1.102),offset=width*(portrait?-.04:-.135);
      x=mix(x,k.x+pose.nx*d+pose.tx*offset,reveal);
      h=mix(h,k.y+width*.073,reveal);
      z=mix(z,k.z+pose.nz*d+pose.tz*offset,reveal);
      ax=mix(ax,k.x,reveal);ay=mix(ay,k.y,reveal);az=mix(az,k.z,reveal);
      fov=mix(fov,portrait?min(106,Math.atan(.49/ratio)*360/PI+7):59.3,reveal)
   }
   // A neighbouring tower can shorten the shot. Find a clear line of
   // sight before choosing the aperture, including the diagonal corners.
   const count=Math.ceil(hypot(x-p.x,z-p.z)/.513);
   let reach=1;
   for(let i=1;i<=count;i++){
      let u=i/count;
      if(!wallClear(near,null,mix(p.x,x,u),mix(p.y+.91,h,u)-.06,mix(p.z,z,u),.241)){
         reach=(i-1)/count;break
      }
   }
   if(reach<1){
      x=mix(p.x,x,reach);z=mix(p.z,z,reach);h=mix(p.y+.93,h,reach);
      fov+=min(23.69,(1-reach)*52.1)
   }
   return {x,y:h,z,ax,ay,az,fov,reach,tilt:soft?0:-(w.pose.off*.044+w.flash*.151)*w.dir*(1-reveal)}
}
export function paintView(g,v,cam,dt){
   const soft=g.book.save.settings.soften;
   let a=paintLens(v,g.p,cam.aspect,soft,g.world.near);
   cam.position.set(a.x,a.y,a.z);
   cam.lookAt(a.ax,a.ay,a.az);
   if(a.tilt)cam.rotateZ(a.tilt);
   cam.fov=a.fov;
   cam.updateProjectionMatrix();v.art.draw(cam)
}
