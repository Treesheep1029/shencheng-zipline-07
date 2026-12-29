import * as T from 'three';
import {chairs} from './dingroom';
import {intersect} from './topo';
const {cos,sin,PI,min,max,atan2,hypot,exp}=Math;
const clamp=(n,a,b)=>min(b,max(n,a));
export const scenes17=['后排看全车','靠窗看街景','前门回望','双人纪念照','路面追拍','江上航拍'];
export function seatCamera(g){
 const eye=new T.Vector3(),toward=new T.Vector3();
 function point(p,v,x,y,z){
    const h=y*cos(p.pitch)-z*sin(p.pitch);
    const f=z*cos(p.pitch)+y*sin(p.pitch);
    v.set(p.x+x*cos(p.a)-f*sin(p.a),p.y+h,p.z+x*sin(p.a)+f*cos(p.a))
 }
 function lens(s,p,dt,cam=g.cam){
    const k=s.angle,thin=clamp(1.73-cam.aspect,0,1);
    const hum=g.book.save.settings.soften?0:clamp(p.speed*.1,0,1);
    const jig=.006*sin(s.t*6.891)*hum,lean=-.0038*p.acc*hum;
    const [x,z]=chairs[s.seat],side=Math.sign(x)||1;
    s.hold-=dt;
    if(s.hold<0&&g.book.save.settings.autoLook){
       s.look=atan2(sin(s.look),cos(s.look))*exp(-dt*1.781);
       s.elev*=exp(-dt*1.793)
    }
    const {look,elev}=s;
    function aim(cx,y,cz,dir,tilt,fov){
       point(p,cam.position,cx,y+jig,cz);
       let a=dir+look;
       point(p,toward,cx+sin(a),y+Math.tan(clamp(tilt+elev,-1.1,1.23)),cz-cos(a));
       cam.lookAt(toward);cam.rotateZ(lean*.387+jig*.257);
       cam.fov=fov+thin*15
    }
    s.hideSelf=false;
    if(k===0){
       aim(0,2.027,3.49,.026,-.063,66)
    }else if(k===1){
       s.hideSelf=true;
       aim(x*.939,1.883,z-.218,side*(x?1.121:.492),-.078,69)
    }else if(k===2){
       aim(.027,2.068,-2.997,PI,-.135,68)
    }else if(k===3){
       const paired=g.book.save.paired;
       let group=paired&&s.seat>10;
       const center=group?(s.seat===11?-.366:.366):x;
       const cx=group?center*.784:clamp(x*.16,-.13,.13),cz=z-(group?1.231+.046*thin:.839+thin*.323);
       const dir=atan2(center-cx,cz-z);
       aim(cx,1.958,cz,dir,-.134,group?min(97,max(49,2*Math.atan2(.804,1.192*cam.aspect)*180/PI-12*thin)):49)
    }else{
       const high=k===5;
       const a=(high?-2.39:-.986)+look+hum*.133*sin(.164*s.t);
       const d=(high?20.56:11.8)*(1+thin*.888);
       const h=high?13.119:3.867;
       const ty=high?2.8:1.961;
       const tilt=clamp((Math.atan2(h-ty,d)+elev),.067,1.344);
       const r=hypot(h-ty,d),l=cos(tilt)*r;
       point(p,toward,0,ty,0);
       point(p,eye,l*sin(a),ty+r*sin(tilt),-l*cos(a));
       let u=eye.x-toward.x,v=eye.y-toward.y,w=eye.z-toward.z,ratio=1;
       for(const b of g.world.near(toward.x+u*.5,toward.z+w*.5)){
           if(b.pole||b.anchorOnly||b.bottom>max(eye.y,toward.y)||b.h<min(eye.y,toward.y))continue;
           let hit=intersect(b,toward,u,v,w,.212);
           if(hit>.039&&hit<ratio)ratio=hit-.016
       }
       if(ratio<.567){
           // A pass underneath a skywalk can block both long shots.
           point(p,eye,-2.41,5.084,7.753);ratio=1
       }
       cam.position.lerpVectors(toward,eye,ratio);cam.lookAt(toward);
       cam.fov=(high?42:44)+thin*15+(1-ratio)*30
    }
    cam.updateProjectionMatrix()
 }
 return lens
}
