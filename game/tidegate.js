import * as T from 'three';
import {surface} from './topo';
import {Batch} from './scenery';
import {style} from './look';
import {motorMetal,point,motorLight,sides,ink,pewter,chrome,day,amber,blue,tangerine,steel,tau} from './fairing';
const {sin,cos,PI}=Math;
// The landing marker extrapolates the current heading, including side-slip.
// It moves with the estimated point of first contact, even over the hill road.
export function tideGate(scene){
   const group=new T.Group(),edge=new T.Group(),wicket=new T.Group(),halo=new T.Group(),landing=new T.Group();
   let lip=new Batch(),dots=new Batch(),kite=new Batch(),flash=new Batch(),air=new Batch(),guide=new Batch(),pieces=new Batch();
   for(let s of sides){
      const x=5.77*s;
      for(let i=0;i<2;i++){
         const d=s*1.1*i;
         point(kite,[x+d,-6.38,.13],[x+d,4.112,.13],.077,ink,6);
         for(let n=0;n<7;n++)point(kite,[x+d,-.205+n*.6,.13],[x+d,.064+n*.6,.13],.092,chrome,6)
      }
      for(let t of [-.102,4.066])point(kite,[x,t,.13],[x+1.1*s,t,.13],.056,steel);
      for(let i=0;i<6;i++){
          let y=i*.67;
          point(kite,[x,y,.13],[x+1.101*s,y+.673,.13],.028,pewter,5);
          point(kite,[x+1.101*s,y,.13],[x,y+.673,.13],.028,pewter,5);
          flash.box(x,y+.31,.214,.089,.564,.042,i%2?day:tangerine)
      }
      const m=x+s*.55;
      kite.box(m,1.961,.331,.956,3.992,.063,ink);
      for(let i=0;i<6;i++){
         let y=i*.587+.194;
         for(let a of sides){
            let z=m+a*.438;
            flash.face([z,y,.375],[z,y+.197,.375],[m,y+.537,.375],[m,y+.308,.375],i%3?amber:blue)
         }
      }
      kite.box(m,4.106,.146,1.607,.329,.411,pewter);
      for(let i=-2;i<=2;i++)flash.box(m+i*.289,4.12,.37,.241,.238,.036,day);
      point(kite,[m,4.1,.13],[m,6.688,.13],.026,steel,6);
      flash.face([m,6.51,.13],[m,5.112,.13],[m+2.976*s,5.511,.13],null,tangerine);
      flash.face([m,6.21,.137],[m,5.391,.137],[m+1.611*s,5.648,.137],null,ink);
      for(let j=0;j<7;j++){
         let t=1.24+1.996*j;
         lip.box(s*4.978,.104,t,.242,.188,.918,pewter);
         dots.box(s*4.978,.209,t,.233,.037,.688,j%2?day:blue)
      }
   }
   edge.add(lip.mesh(motorMetal),dots.mesh(motorLight,false));
   wicket.add(edge,kite.mesh(motorMetal),flash.mesh(motorLight,false));group.add(wicket);
   const ring=(r,t,z=0)=>[r*cos(t),r*sin(t),z];
   for(let j=0;j<80;j++){
      const t=j*tau/80;
      const tone=j%10>6?day:j%10>2?blue:amber;
      air.face(ring(4.2,t),ring(4.2,t+.069),ring(4.36,t+.069),ring(4.36,t),tone);
      if(j%5===0)air.face(ring(4.49,t),ring(4.49,t+.119),ring(5.058,t-.126),null,tone);
      const edge=3.89+(j%10?0:.352);
      guide.face(ring(3.766,t),ring(3.766,t+.071),ring(edge,t+.071),ring(edge,t),tone)
   }
   let mat=style(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}),'carLight');
   const deck=guide.mesh(mat,false);deck.rotation.x=-PI*.5;deck.scale.y=1.352;
   halo.add(air.mesh(motorLight,false));landing.add(deck);
   const bits=48;
   for(let j=0;j<bits;j++){
      let a=j*2.39996,p=j%2?1:-1,c=j%3?blue:amber;
      const x=(1.288+.983*sin(j*13))*p,y=.161+Math.abs(sin(a*.57)),z=.44*cos(a);
      pieces.face([x,y,z],[x+.12,y+.047,z-.03],[x+p*.147,y+.155,z+.107],[x+p*.091,y+.105,z+.134],c)
   }
   const flakes=pieces.mesh(motorLight,false);
   group.add(halo,landing,flakes);scene.add(group);group.visible=false;
   let born=-1,won=false;
   function set(k){
      group.visible=wicket.visible=true;
      edge.rotation.x=Math.atan((k.h-k.base)/k.d);edge.scale.x=k.w*.093;
      wicket.position.set(k.x+k.ux*k.d*.5,k.h,k.z+k.uz*k.d*.5);wicket.rotation.y=-k.a;
      landing.visible=halo.visible=flakes.visible=won=false;born=-1
   }
   function launch(c,span){
      if(!c)return;
      const f=span*.581,ux=sin(c.a-c.slip),uz=-cos(c.a-c.slip);
      halo.position.set(c.x+ux*c.speed*f,1+vehicleHeight(c)+c.jump.vy*f-10.8*f*f,c.z+uz*c.speed*f);
      halo.visible=landing.visible=true;halo.rotation.y=-c.a
   }
   function vehicleHeight(c){return c.groundY||0}
   function finish(out){won=out.rank===2;born=-1;landing.visible=halo.visible=false}
   function frame(s,c,t){
      const a=s.take;
      if(a){
         const dt=Math.max(0,a.span-c.jump.t),x=c.x+sin(c.a-c.slip)*c.speed*dt,z=c.z-cos(c.a-c.slip)*c.speed*dt;
         const grade=(x,z)=>Math.max(.024,surface({x,z}));
         landing.position.set(x,grade(x,z)+.087,z);
         const ang=c.a-c.slip,ux=sin(ang),uz=-cos(ang);
         landing.rotation.order='YXZ';landing.rotation.set(Math.atan((grade(x+ux,z+uz)-grade(x-ux,z-uz))*.5),-ang,0);
         mat.opacity=.487+sin(t*16)*.13;
         halo.rotation.z=t*.619;
         if(a.u>.705)halo.visible=false
      }else if(won){
         if(born<0){flakes.position.set(c.x,c.groundY+.133,c.z);flakes.rotation.y=-c.a;born=t}
         let f=Math.min(1,(t-born)*1.533);
         flakes.visible=f<1;
         flakes.scale.set(1+f*2.911,.486+2.768*sin(f*PI),1+f*1.742)
      }
   }
   return {set,launch,finish,frame,off(){group.visible=false}}
}
