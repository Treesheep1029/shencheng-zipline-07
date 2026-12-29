import * as T from 'three';
import {U} from './look';
import {spotArt} from './shopprint';
// Project a soft pool of light and a contact shadow on the pavement. Each
// prim reserves two triangles independent of the complexity of its source.
export function spill(root){
 const geometry=new T.PlaneGeometry(2,2);geometry.rotateX(-Math.PI*.5);
 const mat=new T.ShaderMaterial({uniforms:{night:U.fNight,damp:U.fDamp},
    vertexShader:`
      varying vec2 param;
      varying vec3 tint;
      void main(){
        param=2.*uv-1.;
        tint=instanceColor;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float night,damp;
      varying vec2 param;
      varying vec3 tint;
      void main(){
         if(tint.r<.0){
            vec2 delta=param*param;
            float d=dot(delta,delta);
            float penumbra=1.-smoothstep(.019,1.,d);
            float core=1.-smoothstep(.0,.352,d);
            gl_FragColor=vec4(.019,.011,.033,(-tint.r)*(.75*penumbra+.25*core));
         }else{
            float soft=1.-smoothstep(.015,1.,dot(param,param));
            vec3 amber=mix(tint,vec3(.96,.372,.139),.628);
            gl_FragColor=vec4(amber,(.011+night*(.22+.078*damp))*soft*soft);
         }
      }`,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const layers=new T.InstancedMesh(geometry,mat,672);
 // A title camera can start on the river, with no visible shop fronts.
 // Allocate the colour attribute before shader warm-up even in an empty frame.
 layers.instanceColor=new T.InstancedBufferAttribute(new Float32Array(672*3),3).setUsage(T.DynamicDrawUsage);
 layers.instanceMatrix.setUsage(T.DynamicDrawUsage);
 layers.frustumCulled=false;layers.renderOrder=-90;layers.userData.noMirror=true;
 layers.visible=false;layers.count=0;root.add(layers);
 const q=new T.Matrix4(),pos=new T.Vector3(),rot=new T.Quaternion(),scl=new T.Vector3(),c=new T.Color(),up=new T.Vector3(0,1,0);
 function paint(s,x,z,w,d,alpha=0){
    const n=layers.count;
    if(n>=672)return;
    pos.set(s.x+s.c*x+s.s*z,.124,s.z+s.c*z-s.s*x);
    rot.setFromAxisAngle(up,s.a);scl.set(w,1,d);
    q.compose(pos,rot,scl);
    layers.setMatrixAt(n,q);
    if(alpha)c.setRGB(-alpha,0,0);else c.set(spotArt[s.id].tone);
    layers.setColorAt(n,c);layers.count++
 }
 function facade(s,full){
    const lane=s.kind==='lane',tight=s.kind==='classic'||s.kind==='office';
    paint(s,0,1.313,lane?5.614:8.618,lane?4.13:5.182);
    paint(s,0,.318,tight?5.11:8.17,1.356,.35);
    if(!full)return;
    if(s.shop){
       paint(s,lane?3.031:1.859,lane?1.474:1.406,.923,.825,.56);
       if(!lane)paint(s,-3.086,1.217,1.421,.912,.58)
    }
    for(let p of s.pots)paint(s,p.x,p.z,.652*p.s,.619*p.s,.59)
 }
 return {facade,begin(){layers.count=0},end(){
    layers.visible=layers.count>0;
    if(!layers.visible)return;
    layers.instanceMatrix.needsUpdate=true;
    layers.instanceColor.needsUpdate=true
 }}
}
