import * as T from 'three';
import {person} from './people';
import {seatPose} from './trolley';
import {themes} from './wings';
import {looks} from './neighbours';
import {chairs} from './dingroom';

const {sin,cos,abs,PI,min,max,hypot,sqrt}=Math;
const {smoothstep:smooth,lerp}=T.MathUtils;
const hand=new T.Vector3(),shoulder=new T.Vector3(),along=new T.Vector3(),bend=new T.Vector3(),from=new T.Vector3(),down=new T.Vector3(0,-1,0);
const frame=new T.Quaternion(),inverse=new T.Quaternion();
// Analytic two-link arm. Wheel, hand and elbow are all in the same
// (unscaled) local coordinate system, including pitch of the column.
function steer(o,turn){
   const {bones,arms,spine,hip}=o.userData.joints;
   const frameBone=bones[spine],scale=o.children[0].scale;
   inverse.copy(frameBone.quaternion).invert();
   for(let k=0;k<2;k++){
      const s=k?1:-1,[i,j]=arms[k],a=bones[i],b=bones[j];
      shoulder.copy(a.position);
      const t=(k?0:PI)-.32*s-turn*1.225;
      const z=.241*sin(t);
      hand.set(-.615+.241*cos(t),1.335-z*sin(.911),-4.082+z*cos(.911));
      hand.sub(o.position).divide(scale).sub(bones[hip].position).sub(frameBone.position).applyQuaternion(inverse);
      along.subVectors(hand,shoulder);
      const A=b.position.length(),B=hypot(.335,.016),d=min(A+B-.0001,max(.075,along.length()));
      const u=(A*A+d*d-B*B)/(2*d);
      along.normalize();bend.set(.48*s,-1,.62);bend.addScaledVector(along,-bend.dot(along)).normalize();
      const v=sqrt(max(0,A*A-u*u));
      bend.multiplyScalar(v).addScaledVector(along,u);
      a.quaternion.setFromUnitVectors(down,bend.normalize());
      frame.copy(a.quaternion).invert();
      hand.sub(shoulder).addScaledVector(bend,-A).applyQuaternion(frame).normalize();
      b.quaternion.setFromUnitVectors(from.set(.016*s,-.335,0).normalize(),hand)
   }
}
// One new passenger from each platform, staying on for four stops. The
// fifth seat at the seam keeps every person in one place across midnight.
const seatOf=i=>i===16?3:[1,7,2,8][i%4];
export const passengers17=[7,3,5,42,12,9,8,16,14,1,13,6,18,17,11,41,4].map((id,i)=>({id,i,name:looks[id-1].name,seat:seatOf(i)}));
export const publicSeats=[5,6,9,10,11,12,13];
function sit(r,t,turn,acc,focus,amount=1){
   const {o,slot,kind}=r;
   const [x,z]=chairs[slot],u=o.userData,{bones,hip,spine,head}=u.joints;
   const driver=kind==='driver',s=Math.sign(x);
   o.position.set(x,.57-.489*(o.children[0].scale.y-1),z-.043);
   o.rotation.set(0,driver?0:s*.107,0);
   seatPose(o,t,driver,turn);
   bones[hip].rotation.set(0,0,0);
   let neck=bones[head].rotation,chest=bones[spine].rotation;
   neck.z+=turn*.111;
   chest.z+=turn*.147;
   chest.x+=acc*.016;
   if(driver){
      neck.y-=turn*.579;
      steer(o,turn)
   }else{
      let window=.55*sin(t*.344+r.slot*.55);
      neck.y+=window+s*(kind==='conductor'?.496:.044);
      if(focus){
        const side=s||1;
        neck.x=.067+.038*sin(t*8);
        neck.y=side*.694+.093*sin(t*1.21);
        chest.y=side*.38+.056*cos(t*2.467);
        chest.z+=side*.094;
      }
   }
   if(amount<1){
      bones[hip].position.y=lerp(.918,.571,amount);
      for(let [k,[arm,elbow]] of u.joints.arms.entries()){
        const [leg,shin,foot]=u.joints.legs[k];
        for(let j of [arm,elbow,leg,shin,foot]){
           const a=bones[j].rotation;
           a.set(a.x*amount,a.y*amount,a.z*amount)
        }
      }
      chest.x-=.31*sin(amount*PI);
   }
}
// Poses along distance, independent of the visible frame rate. Passengers
// boarding at the front clear the narrow aisle as others leave by the back.
const walkers=new Map();
function curve(slot,into){
   const key=slot*2+Number(into);
   if(walkers.has(key))return walkers.get(key);
   const [x,z]=chairs[slot];
   const a=into?-3.86:1.437;
   const knots=into?[
      [-3,4.317,-3.37,.105,-.32],
      [-.62,4.317,-3.37,.105,-.32],
      [.09,3.36,-3.673,.079,-.31],
      [.635,2.316,a,.031,0],
      [1.044,1.487,a,.09,0],
      [1.44,.857,a,.591,.084],
      [1.741,.589,-3.714,.628,1.27],
      [2.121,.377,-3.148,.628,1.806],
      [2.426,.059,-2.837,.628,1.69]
   ]:[
      [-3,4.453,1.694,.105,-.22],
      [0,3.71,1.499,.105,-.124],
      [.43,2.842,a,.024,0],
      [1.061,1.519,a,.086,0],
      [1.386,.794,a,.596,-.077],
      [1.654,.368,1.352,.628,-.781],
      [1.907,.047,1.041,.628,-1.405]
   ];
   const start=knots.at(-1),face=into?PI*.5:-PI*.5;
   const nearZ=z+(into?-.127:.127);
   const e=start[0]+abs(nearZ-start[2])*.51;
   const d=into?e+1.031:e+1.321;
   if(e-start[0]>.39)knots.push([(e+start[0])*.5,0,(nearZ+start[2])*.5,.63,face]);
   knots.push([e,.012,nearZ,.633,face],[e+.206,x*.325,z,.633,Math.sign(x)*(into?1:-1)*.473],
             [d-.426,x*.766,z,.633,Math.sign(x)*-.426],[d,x,z-.043,.572,-PI/2+Math.sign(x)*.107]);
   const length=into?4.521:4.298;
   for(let point of knots){
      const base=into?2.426:1.907;
      if(point[0]>base)point[0]=base+(length-base)*(point[0]-base)/(d-base);
      if(!into)point[0]=length-point[0];
      point[4]+=into?PI*.5:-PI*.5
   }
   if(!into){knots.reverse();knots[0][4]=Math.sign(x)*.107}
   // Unwrap the heading, including the half-turn into each chair.
   for(let j=1;j<knots.length;j++){
      let diff=knots[j][4]-knots[j-1][4];
      if(abs(diff)>PI)knots[j][4]-=Math.sign(diff)*PI*2
   }
   const path=instant=>{
      let i=1;
      while(i<knots.length-1&&knots[i][0]<instant)i++;
      const a=knots[i-1],b=knots[i],c=knots[max(i-2,0)],e=knots[min(i+1,knots.length-1)];
      const dt=b[0]-a[0],u=min(1,max(0,(instant-a[0])/dt)),f=u*u*(3-2*u);
      const val=k=>lerp(a[k],b[k],f)+dt*u*(1-u)*((1-u)*(b[k]-c[k])/(b[0]-c[0])-u*(e[k]-a[k])/(e[0]-a[0]));
      return [val(1),val(2),val(3),val(4)]
   };
   walkers.set(key,path);return path
}
function move(r,t,m,into,stage,p){
   const o=r.o,at=curve(r.slot,into);
   let [x,z,y,yaw]=at(m);
   const q=at(m+.04);
   const pace=min(2.42,hypot(q[0]-x,q[1]-z)/.04);
   const g=abs(t-r.time)<.11?abs(t-r.time):.012;
   const bend=into?smooth(m,3.987,4.521):1-smooth(m,0,.536);
   if(bend>0){
       sit(r,t,0,0,false,bend);y-=.489*bend*(o.children[0].scale.y-1)
   }else o.userData.walk(g*pace,pace,t);
   if(stage!==p.dock){
      // Before it arrives, the passenger is already waiting on the kerb.
      // After departure, alighting passengers stay on the pavement.
      let dx=stage.x+x*cos(stage.a)-z*sin(stage.a)-p.x;
      let dz=stage.z+x*sin(stage.a)+z*cos(stage.a)-p.z;
      let dy=stage.y+y-p.y,w=dz*cos(p.a)-dx*sin(p.a);
      o.position.set(dx*cos(p.a)+dz*sin(p.a),dy*cos(p.pitch)+w*sin(p.pitch),w*cos(p.pitch)-dy*sin(p.pitch));
      yaw+=p.a-stage.a
   }else o.position.set(x,y,z);
   o.rotation.set(stage===p.dock?0:-p.pitch,yaw,0);
}
export function rollingCast(g,body){
   const actors=new Map(),eye=new T.Vector3();
   function get(id,slot,kind='guest'){
      let r=actors.get(id);
      if(!r){
         const o=person(id<0?0:id,id===-2?1:0);
         body.add(o);r={o,id,slot,kind,time:0};
         actors.set(id,r)
      }
      r.slot=slot;r.o.visible=true;
      return r
   }
   function show(p,t,turn,state){
      for(let r of actors.values())r.o.visible=false;
      if(state.empty)return;
      const hi=state.distance==null||state.distance<29;
      const highShadow=g.book.save.settings.quality===3;
      const focus=state.talk??null;
      const ready=(r,shift=0)=>{
         let o=r.o;o.userData.level?.(hi);
         // Seated figures are in the shadow of a solid carriage roof.
         // Keep their full skinned shadows in ultra and for exterior walkers.
         o.children[0].castShadow=highShadow;
         const speaking=r.slot===focus;
         sit(r,t+shift+(state.age||0),turn,p.acc,speaking);r.time=t;
         if(speaking){
             const {bones,arms,spine,head}=o.userData.joints;
             const m=state.age||0,beat=state.beat||0;
             const cue=sin(m*2.177)*.024+beat*(.023*cos(m*16.43)+.039*sin(m*5.487));
             const chin=bones[head].rotation;
             if(r.slot===0){
                chin.x=.083;chin.y=-.368;chin.z=.038
             }else{
                let side=Math.sign(chairs[r.slot][0]),[arm,elbow]=arms[side<0?1:0];
                bones[spine].rotation.y=side*.236;
                chin.y=.464*side+.062*sin(m*1.56);
                chin.z=.062*side;
                const lifting=.5+.5*cos(m*3.769-r.slot);
                bones[arm].rotation.x+=.202*lifting;
                bones[elbow].rotation.x+=beat*lifting*1.008;
                bones[elbow].rotation.y-=side*.426
             }
             chin.x+=cue
         }
      };
      ready(get(39,0,'driver'));ready(get(40,4,'conductor'),21);
      for(let k=p.arrival<9&&focus==null?-1:0;k<=(focus==null?4:3);k++){
         const i=(p.prev.i+17-k)%17;
         const guest=passengers17[i];
         const moving=focus==null&&(k<0||k===0&&p.at<4.521||k===4&&p.at<11.78);
         if(!moving&&k===4)continue;
         const r=get(guest.id,guest.seat);
         if(moving){
            let v=k<0?-p.arrival:p.at;
            r.o.userData.level(hi);
            move(r,t,v,k<=0,k<0?p.next:p.prev,p);r.time=t;
            r.o.children[0].castShadow=highShadow||Math.abs(r.o.position.x)>1.087;
         }else ready(r,i*5.739)
      }
      const {seat=-1,companion=false,hidden=false}=state;
      if(seat>=0){
         const save=g.book.save;
         for(let j of [0,1]){
            if(j?!companion:hidden)continue;
            const lead=(save.lead+j)%2;
            let s=j?seat===11?12:seat===13?12:seat===12?13:seat===5?6:seat===6?5:seat===9?10:9:seat;
            let r=get(-1-lead,s,'hero'),u=r.o.userData;
            u.become(lead,save.wardrobe.worn[lead]);
            const theme=themes[j?(lead?1:0):save.theme];
            if(r.theme!==theme){u.paint(theme);r.theme=theme}
            u.stow();ready(r,3.59*lead);
            const posing=state.portrait;
            for(let hand of [0,1])u.grip(hand,.32,.132);
            if(posing){
               const [x]=chairs[s],{bones,head,spine}=u.joints;
               const dir=companion?x<(seat===11?-.354:.354)?-1:1:(x>0?1:-1);
               const yaw=companion?dir*.319:x*.504;
               r.o.rotation.y=0;
               bones[spine].rotation.set(.006,yaw*.326,dir*.086);
               bones[head].rotation.set(.029+.019*sin(t*2.276),yaw*.681,.109*dir);
               const arm=dir>0?1:0,side=arm?1:-1;
               u.reach(arm,[side*(lead?.237:.249),1.652+.023*sin(t*1.89),-.205],[side,-.386,.493],1,side*.864);
               u.grip(arm,'peace',1.19,-.481*side,.108,.055)
            }
         }
      }
   }
   function clearView(cam){
      eye.copy(cam.position);
      body.updateWorldMatrix(true,false);
      body.worldToLocal(eye);
      if(abs(eye.x)>1.43||abs(eye.z)>5.32||eye.y>3.31)return;
      for(let {o} of actors.values()){
         if(!o.visible)continue;
         const pos=o.position;
         const x=abs(pos.x-eye.x),z=abs(pos.z-eye.z);
         if(x<.39&&z<.46&&hypot(x,z)<.492)o.visible=false
      }
   }
   return {actors,show,clearView}
}

