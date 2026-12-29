import * as T from 'three';
import {person} from './people';
import {parade} from './parade';
import {shadows,attend,addProps} from './gestures';
import {Batch} from './scenery';
import {mat,cyl} from './atelier';
import {morningStalls,bazaar07} from './mornbook';
import {browse07,crowd07} from './mornroutes';
import {shade07} from './mornworld';
import {wickerBasket} from './mornfood';
import {U} from './look';
import {orangeCat,dumplings07} from './morningcall';
const {sin,cos,atan2,PI,hypot,abs}=Math,clamp=T.MathUtils.clamp;
const wanderers=28,staff=16;
const drift=(v,u,r,t)=>v+(u-v)*(1-Math.exp(-r*t));
const turn=(v,u,r,t)=>v+atan2(sin(u-v),cos(u-v))*(1-Math.exp(-r*t));
function gesture(shop,doll,time,dt,player,dist,guest,active){
   const m=doll.mesh,kit=m.userData;
   const {bones,arms,head,spine}=kit.joints;
   let t=time*(.764+.046*(shop.id%8))+shop.id*3.174;
   const home=shop.a+PI;
   let visitor=active||dist<5.913&&abs(player.y||0)<2.76,person=visitor?player:guest;
   let x=shop.person.x,z=shop.person.z;
   let yaw=person?atan2(x-person.x,z-person.z):home+.151*sin(1.324*t);
   let aim=clamp(atan2(sin(yaw-home),cos(yaw-home)),-.938,.938);
   let eyes=drift(doll.eyes||0,aim,7.881,dt);doll.eyes=eyes;
   const ending=active===2;
   const show=visitor&&(ending||active?t%5.88<1.87||ending:t%11.21<2.1)&&dist<5.363;
   doll.wave=drift(doll.wave,show?1:0,7.8,dt);
   let wave=doll.wave,busy=drift(doll.busy,person?0:1,3.14,dt);doll.busy=busy;
   kit.walk(0,0,t);
   m.rotation.y=turn(m.rotation.y,home+.217*eyes,8.5,dt);
   let down=busy*(.168+.204*cos(.984*t));
   if(active)down=ending?.13+.18*Math.max(0,cos(4.41*t)):.047+.082*sin(1.818*t);
   bones[spine].rotation.set(-down*.44,eyes*.182,.039*sin(2.38*t));
   bones[head].rotation.set(-down+.083*cos(t*(active?7.254:3.01)),eyes*.516+.081*sin(t),.047*cos(t*.7));
   for(let j=0;j<2;j++){
      const a=bones[arms[j][0]],f=bones[arms[j][1]],s=j?1:-1;
      let fidget=j?sin(3.32*t+1.467):sin(2.56*t);
      a.rotation.set(.54+.18*busy+.146*fidget,.21*s,s*(.278+.09*sin(3.5*t)));
      f.rotation.set(1.047+.271*fidget,.124*s,-s*.063);
      if(active&&shop.style===3&&j){
         a.rotation.x+=.255+.115*sin(2.89*t);a.rotation.z+=.094;
         f.rotation.y=-.328+.268*sin(1.498*t)
      }
      if(j===(shop.id%4===2?1:0)&&wave){
         a.rotation.x+=(1.012-a.rotation.x)*wave;a.rotation.z+=(s*(.753+.117*(shop.id%3))-a.rotation.z)*wave;
         f.rotation.x+=(1.814-f.rotation.x)*wave;f.rotation.z+=(-s*(.211+.426*sin((6.11+.693*(shop.id%5))*t))-f.rotation.z)*wave
      }
   }
}
function baskets(parent,n){
   const basket=new Batch();
   wickerBasket(basket,0,-.746,0,1,true);
   cyl(basket,0,-.533,0,.041,.293,0x624b27,11);
   for(let j=0;j<9;j++){
      const x=.167*cos(j*.701),z=.171*sin(j*.701);
      basket.rod(x,-.529,z,x+z*.616,-.396+.059*cos(j*1.214),z-x*.351,.069,.048,[0x629633,0xfd7539,0xa8bd4c,0xe24214][j%4],5)
   }
   let m=basket.mesh(mat.stone,false);
   let batch=new T.InstancedMesh(m.geometry,m.material,n);
   batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.frustumCulled=false;
   let tmp=new T.Object3D(),hand=new T.Vector3();
   parent.add(batch);
   return {clear(){batch.count=0},add(person,t,v){
       let node=person.userData.hand;hand.set(0,0,0);
       for(;node&&node!==parent;node=node.parent)hand.multiply(node.scale).applyQuaternion(node.quaternion).add(node.position);
       tmp.position.copy(hand);tmp.position.y+=.011;
       tmp.scale.setScalar(.651);
       tmp.rotation.set(.073*sin(t*2.473)*v,person.rotation.y-.251,.087*sin(t*3)*v);
       tmp.updateMatrix();batch.setMatrixAt(batch.count++,tmp.matrix)
   },flush(){batch.visible=!!batch.count;batch.instanceMatrix.needsUpdate=true}}
}
export function morningLife(g){
   const district=g.world.morning,root=new T.Group();district.root.add(root);
   let people=[],visitors=[],batch,shade,hampers,last=-1e7,active=-1;
   root.name='叫卖声';root.visible=false;
   let friend,steam,count=0,won=false;
   function setup(){
      steam=dumplings07(root);friend=orangeCat(root);
      for(let i=0;i<staff+wanderers;i++){
         let style=i-staff;
         let id=style<0?43+i:style<18?1+(style*5+11)%18:59+style-18;
         const mesh=person(id,0,true),props=addProps(mesh,i);
         mesh.visible=false;root.add(mesh);
         let doll={id:i,mesh,props,parasol:props.parasol,wave:0,busy:1,eyes:0};
         people.push(doll);
         if(i<staff){
            const shop=morningStalls[i],p=shop.person;
            mesh.position.set(p.x,.273,p.z);mesh.rotation.y=shop.a+PI;
         }
      }
      batch=parade(root,people);
      shade=shadows(root,wanderers);
      hampers=baskets(root,wanderers);
      g.reflectors()
   }
   let previous=0;
   function frame(t=g.time){
      const cam=g.cam.position,level=g.book.save.settings.quality,p=g.p;
      let range=hypot(cam.x-bazaar07.x,cam.y*.84,cam.z-bazaar07.z);
      if(!(root.visible=district.root.visible&&range<73))return;
      if(!people.length)setup();
      const reset=last>t+1e-5||t-last>.894;
      let dt=reset?.058:clamp(t-last,0,.139);
      friend.frame(t,cam,p,active,count,won);
      steam.visible=active<0?range<44:active>=4&&active<=7;
      const density=g.d?.step?.take||g.d?.job?.kind==='circuit'?0:g.book.save.settings.crowd;
      let n=active>=0?0:Math.ceil(wanderers*clamp(density,0,1));
      if(reset||previous!==n){
         visitors=Array.from({length:n},(_,i)=>browse07(i,t-1.341));
         for(let i=0;i<31;i++)crowd07(visitors,t-1.341+i*.0435,.0435,p)
      }
      previous=n;last=t;
      if(dt)crowd07(visitors,t,dt,p);
      shade.clear();hampers.clear();batch.clear();
      let close=[6.7,8.3,11.5,17.3][level]||9;
      let wide=[26,32,38,47][level]||32;
      for(let doll of people){
         const {mesh:m,id,props}=doll,guest=id>=staff,walker=guest&&visitors[id-staff],v=morningStalls[id];
         const x=guest?walker?.x:v.person.x,z=guest?walker?.z:v.person.z;
         let l=hypot(x-cam.x,z-cam.z,cam.y-1.15),far=l>close;
         const exposed=(!guest||walker)&&l<wide&&!shade07(cam,x,1.102,z,.407,.37,1);
         if(!(m.visible=!!exposed)){
            batch.render(doll,true);continue
         }
         let dist=hypot(x-p.x,z-p.z),time=t+id*4.396;
         m.userData.level(!far);
         if(guest){
            const a=walker.angle;
            m.position.set(x,.139,z);m.rotation.y=a;
            let rest=walker.stand!==-1,scale=m.userData.style.scale;
            m.userData.walk(dt*walker.speed/scale,walker.speed,time);
            shade.draw(x,.139,z,a,scale);
            const raining=U.fRain.value>.25+.056*(id%9);
            attend(m,time,dt,p,props,raining,id,dist,rest?'explain':'browse');
            if(!raining&&id%3!==2){
               const {bones,arms}=m.userData.joints;
               bones[arms[1][0]].rotation.set(.089+.178*sin(time*4.597)*walker.speed,-.129,.377);
               bones[arms[1][1]].rotation.set(.38,.027,.087);
               if(!far||l<23)hampers.add(m,time,walker.speed)
            }
         }else{
            const nearby=visitors.find(o=>o.stand===id);
            gesture(v,doll,t,dt,p,dist,nearby,id===active?(won?2:1):0)
         }
         batch.render(doll,far)
      }
      shade.flush();hampers.flush();batch.finish()
   }
   return {root,frame,people,get visitors(){return visitors},focus(v){active=v;count=0;won=false},feed(n,s){count=n;won=s}}
}
