import * as T from 'three';
import {U} from './look';
import {BANK,QUAY} from './topo';
const {sin,cos,abs,hypot,min,max,atan2,PI}=Math;
const vs=`
varying vec2 q;
varying vec3 data;
attribute vec3 message;
void main(){
   q=uv*2.-1.;
   data=message;
   gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
}
`;
const fs=`
uniform float fTime,fNight,fSeason;
varying vec2 q;
varying vec3 data;
void main(){
   float age=fTime-data.x;
   if(fSeason<2.5||age<-.01||age>20.)discard;
   vec2 p=q;
   float fill=.0,rim=.0,ink=.0;
   if(data.y<.5){
       p.x*=data.z;
       p.x+=.151*p.y;
       float top=length((p-vec2(.0,.33))*vec2(1.48,1.97));
       float heel=length((p-vec2(.043,-.49))*vec2(1.86,2.52));
       float d=min(heel,top);
       fill=1.-smoothstep(.793,1.,d);
       ink=fill*(.587+.226*step(.38,fract((p.y-.18*abs(p.x))*6.35)));
       rim=1.-smoothstep(.0,.176,abs(d-.989));
   }else{
       float d=abs(p.x);
       fill=1.-smoothstep(.607,.945,d);
       float grip=abs(fract(p.y*4.78-.48*d)-.5);
       ink=fill*(.472+.246*step(.14,grip)-.216*step(.55,d));
       rim=1.-smoothstep(.0,.231,abs(d-.839));
   }
   vec3 col=mix(vec3(.081,.095,.163),vec3(.011,.023,.075),fNight);
   col+=vec3(.531,.638,.749)*rim*(1.-.614*fNight);
   float fade=(1.-smoothstep(7.1,19.8,age))*(1.-smoothstep(.799,1.,abs(q.y)));
   gl_FragColor=vec4(col,fade*clamp(ink+.221*rim,.0,1.));
}
`;
export function imprint(scene){
   const count=396,mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{fSeason:U.fSeason,fTime:U.fTime,fNight:U.fNight},
       transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
   const geo=new T.PlaneGeometry(1,1);
   const stream=new T.InstancedBufferAttribute(new Float32Array(count*3),3);
   geo.setAttribute('message',stream);stream.setUsage(T.DynamicDrawUsage);
   const mesh=new T.InstancedMesh(geo,mat,count);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;mesh.userData.noMirror=true;scene.add(mesh);
   let index=0,lx=0,lz=0,ly=0,heading=0,side=1,kind=-1,last=-100;
   const obj=new T.Object3D();
   function print(x,y,z,a,w,h,mode,t){
       const i=index++%count;
       obj.position.set(x,y+.011,z);
       obj.rotation.set(-PI*.5,-a,0,'YXZ');obj.scale.set(w,h,1);obj.updateMatrix();
       mesh.setMatrixAt(i,obj.matrix);stream.setXYZ(i,t,mode,side);
       mesh.count=min(index,count);mesh.instanceMatrix.needsUpdate=stream.needsUpdate=true;last=t
   }
   function clear(){mesh.visible=false;mesh.count=index=0;kind=-1}
   function tick(g,t,season){
      if(season!==3||!U.fDetail.value){if(index)clear();return}
      mesh.visible=index>0&&t-last<20;
      const p=g.p,bike=!!g.cycle.s,driver=!g.onFoot,mode=bike||driver&&p.style===6?1:driver?2:0;
      if( (driver?p.jump||p.foil||p.ramp||p.deck:p.air||p.board||g.skyway.s||g.storm.s||g.birds.s||g.pageant.deck)
        ||p.x>BANK&&p.x<QUAY||!Number.isFinite(g.y)){
          kind=-1;return
      }
      let x=p.x,z=p.z,y=g.y,a=p.a,dx=x-lx,dz=z-lz,len=hypot(dx,dz);
      if(len>4.8||abs(ly-y)>.286||mode!==kind){lx=x;lz=z;ly=y;heading=a;kind=mode;return}
      const stride=mode?.43:.513+min(.51,abs(p.speed||0)*.046);
      if(len<stride)return;
      if(!mode){
         side=-side;
         print(x+side*.114*cos(a),y,z+side*.114*sin(a),a+side*.073,.214,.397,0,t)
      }else{
         const angle=atan2(dx,-dz);
         const lead=mode===2?-1.157:-.537;
         for(let s of mode===2?[-.814,.814]:[0]){
            const x1=x+lead*sin(a)+s*cos(a),z1=z-lead*cos(a)+s*sin(a);
            const x0=lx+lead*sin(heading)+s*cos(heading),z0=lz-lead*cos(heading)+s*sin(heading);
            let span=hypot(x1-x0,z1-z0);
            if(span>3.51)continue;
            print((x1+x0)*.5,max(y,ly),(z1+z0)*.5,span>.02?atan2(x1-x0,z0-z1):angle,mode===2?.318:.139,span+.103,mode,t)
         }
      }
      lx=x;lz=z;ly=y;heading=a;
   }
   return {mesh,tick,clear}
}
