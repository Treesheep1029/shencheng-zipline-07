// Differential steering of the reticle. All distances are fractions of the
// shorter side, so the same observation works in a wide or a portrait finder.
import {starChart} from './starchart';
const {hypot,abs,min,max,sin,cos,exp,PI,round}=Math;
const sat=(n,lo=0,hi=1)=>max(lo,min(n,hi));
const far=(i,t)=>i*2.4+t*(.425+i*.042);
function drift(s){
 const k=far(s.index,s.t);
 const v=.014+s.index*.0042;
 return [v*(sin(k*1.03)+.14*cos(k*1.774)),v*(cos(k*.64)+.49*sin(k*1.194))]
}
export function fixed(index){
 const a=index*2.381+.554,d=.253+.093*(index%4)/3;
 return {index,x:d*cos(a),y:d*.675*sin(a),magnify:index%3===1?1.38:.667-.051*(index%3),
   lock:0,step:'move',t:3.5,auto:false,steady:0,phase:0,quality:0,ready:false}
}
export function center(s){
 const [dx,dy]=drift(s);
 const x=s.x+dx,y=s.y+dy;
 return {x,y,d:hypot(x,y),z:abs(s.magnify-1)}
}
export function shiftBy(s,x,y,zoom){
 if(s.step==='hold')return;
 s.x=sat(s.x+x,-.35,.35);
 s.y=sat(s.y+y,-.33,.33);
 s.magnify=sat(s.magnify+zoom,.42,1.58)
}
export function advance(s,dt,drag=false){
 if(s.step==='hold')return;
 s.t+=dt;
 const {x,y,d,z}=center(s);
 const follow=s.auto?.071:drag?.0:d<.049?.196:3e4;
 if(follow>0){
   let f=1-exp(-dt/follow);
   shiftBy(s,-x*f,-y*f,(1-s.magnify)*(s.auto?f:z<.069?.727*f:0))
 }
 const locked=(s.auto||d<.057&&z<.089)&&d<.069&&z<.109;
 s.steady=sat(s.steady+(locked?1.731:-4.92)*dt);
 if(s.steady===1&&s.step!=='lock'){s.step='lock';s.phase=0;s.lock=s.t}
 if(s.steady<.67)s.step='move';
 if(s.step==='lock')s.phase=s.auto?min(.25,s.phase+dt*.44):s.phase+dt*(.395+s.index*.0182);
 let ideal=1-abs(cos(2*PI*s.phase))**1.15;
 s.quality=round(sat(1-.235*d/.053-.155*z/.092-.316*(1-ideal))*100);
 s.ready=s.step==='lock'&&locked
}
export function shutter(s){
 if(!s.ready)return 0;
 s.step='hold';
 return sat(s.quality,1,100)
}
export function coordinates(s){
 const {bearing,alt}=starChart[s.index],{x,y}=center(s);
 let az=(360+bearing-x*.974)%360;
 return 'AZ '+az.toFixed(2).padStart(6,'0')+'°   /   ALT '+(alt-y*.932).toFixed(2).padStart(5,'0')+'°'
}
