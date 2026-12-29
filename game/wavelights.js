import * as T from 'three';
import {U} from './look';
const vs=`
  uniform float fTime,fNight;
  attribute vec4 blink;
  attribute vec3 tint;
  varying vec3 dye;
  varying vec2 coord;
  varying float fade;
  void main(){
     vec4 eye=modelViewMatrix*vec4(position,1.);
     float size=blink.x*(.93+.077*sin(fTime*1.4+blink.y));
     fade=(.052+.91*fNight)*blink.z*(1.-smoothstep(blink.w*.61,blink.w,-eye.z));
     eye.z+=blink.x*.17;
     eye.xy+=uv*size;
     dye=tint;
     coord=uv;
     gl_Position=projectionMatrix*eye;
  }`;
const fs=`
  varying vec3 dye;
  varying vec2 coord;
  varying float fade;
  void main(){
     float d=dot(coord,coord);
     float a=pow(max(0.,1.-d),3.15);
     gl_FragColor=vec4(dye*(a*.167+.184*exp(-d*13.2)),fade);
  }`;
export function garland(art,x,z,range=328){
   let p=[],uv=[],ex=[],index=[],tone=[];
   function lamp(x,y,z,span,color=0xff7540,scale=1,range=277){
      let j=p.length/3,c=new T.Color(color);
      for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
         p.push(x,y,z);uv.push(u,v);ex.push(span,x+z,scale,range);
         tone.push(c.r,c.g,c.b)
      }
      index.push(j,j+1,j+2,j,j+2,j+3)
   }
   function bake(){
      const g=new T.BufferGeometry();
      for(let [name,a,item] of [['position',p,3],['uv',uv,2],['blink',ex,4],['tint',tone,3]]){
         g.setAttribute(name,new T.Float32BufferAttribute(a,item))
      }
      g.setIndex(index);g.computeBoundingSphere();g.boundingSphere.radius+=7;
      let mat=new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
      let o=new T.Mesh(g,mat);o.renderOrder=4;o.userData.noMirror=true;
      art.install(o,x,z,range);
      p=uv=ex=index=tone=null
   }
   return {lamp,bake}
}

