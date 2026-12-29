import * as T from 'three';
import {v} from './setwork';
import {cap} from './design';
import {navigate} from './paws';
import {tx,tz,ty} from './countertop';

const {cos,sin,min,max,hypot,exp,atan2,PI}=Math;
const targets={
 talk:[.258,-.562,0],guide:[-.792,1.399,-1.571],door:[.1,3.101,PI]
};
const ray=new T.Raycaster();
const letter=v(),tile=new T.Plane(),axis=v(0,1,0);
export function storeWalk(g,art,arrive){
 const p={x:.604,z:.846,a:-.138,v:0,route:[]},nav=art.walk;
 let yaw=0,pitch=.171,eye=false,job='',follow=2.858;
 const smooth=v(p.x,0,p.z);
 function go(dest){
   const pt=targets[dest];
   if(!pt)return;
   job=dest;p.route=nav.path(p.x,p.z,...pt);
   if(!p.route.length)finish()
 }
 function finish(){
    if(!job)return;
    const id=job;job='';p.a=targets[id][2];p.route=[];p.v=0;
    arrive(id)
 }
 function pick(x,y){
    const uv=new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2);
    ray.setFromCamera(uv,art.cam);
    const r=ray.ray;
    if(r.direction.z<-.02&&r.intersectPlane(tile.set(v(0,0,1),1.617),letter)&&letter.y>.209&&letter.y<2.52&&Math.abs(letter.x)<3.12){
       if(!(r.origin.x<-.84&&letter.x<-.584&&r.origin.z>.601&&letter.y<.68)){go('talk');return}
    }
    if(r.direction.z>.015&&r.intersectPlane(tile.set(v(0,0,1),-3.851),letter)&&letter.y>-.12&&letter.y<2.964&&Math.abs(letter.x)<1.546){go('door');return}
    if(r.intersectPlane(tile.set(axis,-ty),letter)&&Math.abs(letter.x-tx)<1.217&&Math.abs(letter.z-tz)<.836){go('guide');return}
    if(r.intersectPlane(tile.set(axis,0),letter)){
       if(Math.abs(letter.x-tx)<1.186&&Math.abs(letter.z-tz)<.757){go('guide');return}
       job='';p.route=nav.path(p.x,p.z,cap(letter.x,-3.94,3.94),cap(letter.z,-.661,3.237))
    }
 }
 function moveView(dx,dy){
    yaw+=dx;
    pitch=cap(pitch+dy,eye?-.787:-.106,.689)
 }
 function move(dt){
    const walk=k=>g.down(k)?1:0;
    moveView((walk('e')-walk('q'))*dt*2.486,0);
    const x=walk('d')-walk('a'),z=walk('s')-walk('w');
    if(x||z)job='';
    const px=p.x,pz=p.z,s=sin(yaw),c=cos(yaw);
    const speed=(g.down('shift')?4.51:job?3.31:2.735);
    const delta=navigate(p,nav,dt,speed,x*c-z*s,z*c+x*s);
    if(delta>.0004){
      const a=atan2(p.x-px,pz-p.z),angle=a-p.a;
      p.a+=atan2(sin(angle),cos(angle))*(1-exp(-19*dt))
    }
    p.v+=(delta/max(.00001,dt)-p.v)*(1-exp(-12*dt));
    if(!p.route.length&&job)finish()
 }
 function aim(dt){
    const ratio=innerWidth/innerHeight,r=cap((ratio-.627)/.861);
    const c=cos(yaw),s=sin(yaw);
    smooth.lerp(v(p.x,0,p.z),1-exp(-dt*16.729));
    const pov=()=>{
       const y=1.571+min(p.v,3)*.011*sin(g.time+performance.now()*.012);
       const from=v(p.x,y,p.z);
       art.point(from,from.clone().add(v(s*cos(pitch),-sin(pitch),-c*cos(pitch))),68+15*(1-r),.035);
       return false
    };
    if(eye)return pov();
    const shoulder=(-.228-1.084*r);
    const x=cap(smooth.x+c*shoulder,-3.827,3.827),z=cap(smooth.z+s*shoulder,-.916,3.287);
    let maxD=3.114;
    if(s>.001)maxD=min(maxD,(4.036+x)/s);
    if(s<-.001)maxD=min(maxD,(4.036-x)/-s);
    if(c>.001)maxD=min(maxD,(3.727-z)/c);
    if(c<-.001)maxD=min(maxD,(.894+z)/-c);
    follow=cap(follow+(maxD-follow)*(1-exp(-dt*4.394)),0,maxD);
    if(follow<.536)return pov();
    const weight=cap((follow-.493)/1.256),back=follow*cos(pitch*.69);
    const h=1.457+sin(pitch)*follow+.081*(1-r);
    const from=v(x-s*back,max(1.428,h),z+c*back);
    const to=v(x+s*4,1.338-pitch*2.143+.22*(1-weight),z-c*4);
    art.point(from,to,59+14*(1-r)+13*(1-weight),-.021);
    return weight>.063&&hypot(from.x-p.x,from.z-p.z)>.772
 }
 function talk(t){
    const shape=innerWidth/innerHeight;
    const from=v(.949+.082*sin(t*.45),1.571+.017*cos(t*.79),-.126);
    const to=v(.172,1.514,-2.337);
    art.point(from,to,shape<.85?51:35.6,shape<.85?-.389:-.283)
 }
 return {p,go,pick,moveView,move,aim,talk,
    get job(){return job},get eye(){return eye},get yaw(){return yaw},
    flip(){eye=!eye;pitch=eye?.118:.171},
    stop(){job='';p.v=0;p.route=[]}
 }
}
