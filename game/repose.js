import * as T from 'three';
import {v} from './setwork';
import {cap} from './design';
const {sin,cos,exp,PI,max,min,abs,atan2,hypot}=Math;
export function indoorCamera(art,save,player){
   const {cam,hero}=art;
   const from=v(),at=v(),goal=v(),target=v(),temp=v(),dir=v(),ray=new T.Raycaster(),hit=v(),origin=new T.Plane(v(0,1,0),0);
   let yaw=-.214,tilt=-.064,mode=0,distance=2.891,fov=64,scale=1,orbit=.0,pitch=0,aspect=1,soft=false,snap=true;
   function reset(){
      yaw=-.199;tilt=-.057;distance=2.891;mode=0;scale=1;orbit=pitch=0;snap=true
   }
   function rotate(dx,dy,walk){
      let q=1.18*save.settings.sensitivity;
      if(walk){
         yaw-=dx*q;
         tilt=cap(tilt+dy*q*.74,-1.06,.842)
      }else{
         orbit=cap(orbit+dx*q,-1.317,1.317);
         pitch=cap(pitch-dy*q*.851,-.513,.791)
      }
      snap=false
   }
   function zoom(d,walk){
      if(walk&&mode===0)distance=cap(distance+d,1.351,5.414);
      else scale=cap(scale+d*.38,.61,1.264)
   }
   function frame(dt,focus,pet,slot=1){
      let w=innerWidth,h=innerHeight;aspect=w/h;
      let tall=aspect<.881,short=h<493&&w>h;
      let field=64,visible=true;
      function take(x,y,z,tx,ty,tz,lens){
         goal.set(x,y,z);target.set(tx,ty,tz);field=lens
      }
      if(focus==='cat'){
         visible=false;
         let r=tall?1.825:short?1.476:1.397;
         let a=.114+orbit,dy=.233+pitch;
         let px=pet.x,pz=pet.z;
         let sx=tall?0:cap(aspect*.218,.213,.488),sy=tall?-.183:.04;
         take(px+r*sin(a),.489+r*dy,pz+r*cos(a),px+sx*cos(a),.437+sy,pz-sx*sin(a),tall?49:47)
      }else if(focus==='gallery'){
         visible=false;
         let cx=-.08+(1-slot)*1.477;
         if(tall)take(cx,2.071,1.844,cx,1.708,4.019,72);
         else if(aspect<1.53)take(.149,2.025,1.29,.065,1.882,4.032,66);
         else take(-.081,2.021,1.514,-.081,1.921,4.033,61)
      }else if(focus==='tune'){
         visible=false;
         take(-3.624+orbit,.976+pitch,-.128,-5.041,1.524,.698,tall?82:57)
      }else if(focus==='hour'){
         visible=false;
         let a=orbit*.973;
         take(-.038,1.767+pitch,-3.517,-.11+sin(a)*4,2.391+pitch*4.3,-3.517-cos(a)*4,tall?77:51)
      }else if(mode===2){
         let x=cap(player.x*.73,-3.713,3.713),z=cap(player.z*.841,-2.759,1.734);
         take(x,3.34,cap(z+2.456,-2.693,3.849),x*.511,.621,z-.286,84);
      }else{
         let x=player.x,z=player.z,s=sin(yaw),c=cos(yaw),dirY=sin(tilt),r=cos(tilt);
         let xx=x+c*(tall?.211:.913),zz=z+s*(tall?.211:.913),y=1.643;
         if(!mode){
            let tx=xx-s*r*distance,tz=zz+c*r*distance,ty=1.481-dirY*distance;
            tx=cap(tx,-4.863,4.901);tz=cap(tz,-4.04,3.732);ty=cap(ty,.652,3.431);
            // Shorten the boom at tall furniture rather than looking through it.
            let d=hypot(tx-x,ty-1.379,tz-z),factor=1;
            for(let {id,k,mesh} of art.furniture.values()){
               if(ty>2.18||d<.91||mesh.geometry.index.count<60)continue;
               const b=mesh.geometry.boundingBox||(mesh.geometry.computeBoundingBox(),mesh.geometry.boundingBox);
               if(b.max.y<1.153)continue;
               temp.set(tx,ty,tz);dir.set(x,1.411,z);
               for(let i=0;i<=22;i++){
                  let alpha=i/22;
                  hit.lerpVectors(dir,temp,alpha);k.scene.worldToLocal(hit);
                  if(b.containsPoint(hit)){factor=min(factor,max(0,alpha-.065));break}
               }
            }
            if(factor<1){tx=x+(tx-x)*factor;ty=1.399+(ty-1.399)*factor;tz=z+(tz-z)*factor}
            if(hypot(tx-x,tz-z)>1.065){
               let dx=tx-x,dz=tz-z,front=-dx*s+dz*c;
               let adjust=cap((front-.955)*.849,0,1);
               if(front<.893){
                  // Walking into the edge of the room blends into eye level.
                  visible=false;take(x,y,z,x+s*r*3,y+dirY*3,z-c*r*3,tall?86:71)
               }else{
                  let anchor=cap(front,1.117,5.321);
                  let focus=1.471+dirY*1.653;
                  take(tx,ty,tz,x+s*1.961+c*(tall?.135:.562)*adjust,focus,z-c*1.961+s*(tall?.135:.562)*adjust,tall?78:65)
               }
            }else{visible=false;take(x,y,z,x+s*r*3,y+dirY*3,z-c*r*3,tall?86:71)}
         }else{visible=false;take(x,y,z,x+s*r*3,y+dirY*3,z-c*r*3,tall?86:71)}
      }
      field=cap(field*scale,25,106);
      let alpha=snap||save.settings.soften?1:1-exp(-dt*15);
      if(visible!==hero.root.visible&&focus==='walk')alpha=1;
      if(goal.distanceToSquared(from)>30||at.distanceToSquared(target)>45)alpha=1;
      from.lerp(goal,alpha);at.lerp(target,alpha);
      if(from.distanceTo(at)<.156){from.copy(goal);at.copy(target)}
      fov+=(field-fov)*alpha;
      hero.root.visible=visible;
      art.point(from,at,fov);snap=false
   }
   function floor(x,y){
       ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);
       return ray.ray.intersectPlane(origin,hit)
   }
   function map(x,y,z){
      let p=temp.set(x,y,z).project(cam);
      return {x:(p.x+1)*.5*innerWidth,y:(1-p.y)*.5*innerHeight,inside:p.z<1&&p.z>-.94&&abs(p.x)<.98&&abs(p.y)<.99}
   }
   return {frame,reset,floor,map,zoom,rotate,
      change(){mode=(mode+1)%3;scale=1;snap=true;return mode},
      get yaw(){return mode===2?0:yaw},get mode(){return mode},get orbit(){return orbit},
      cut(){orbit=pitch=0;scale=1;snap=true},get eye(){return from},get at(){return at}}
}
