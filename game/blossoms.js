// Self-contained bursts. Their stars use launch velocity, drag and gravity.
import * as T from 'three';
import {random} from './scenery';
const {PI,sin,cos,abs,sqrt,pow,max,min}=Math;
const R=294;
const colors=[0xff5055,0xdb93ff,0xff9227,0x40ffca];
export function festivalBurst(parent){
 let geom=new T.BufferGeometry();
 let verts=[],dye=[],age=[],rand=random(97642);
 const v=new T.Color();
 function add(x,y,z,k,s,q){
    verts.push(x,y,z);age.push(s,q);
    v.setHex(k);dye.push(v.r,v.g,v.b)
 }
 for(let i=0;i<R;i++){
    let a=2.4*i,dy=1-(i+.5)/R*2,r=sqrt(1-dy*dy),s=.48+rand()*.24;
    if(i<142){
      a=PI*2*i/142;let d=.81+.21*cos(7*a);
      add(d*cos(a),d*sin(a),.02*rand(),0xffc568,.5+rand()*.21,.92)
    }
    add(s*r*cos(a),s*dy,s*r*sin(a),[0xffd777,0xffffdc,0xd5f1ff,0xff8171][i%4],.59+rand()*.33,rand());
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geom.setAttribute('dye',new T.Float32BufferAttribute(dye,3));
 geom.setAttribute('age',new T.Float32BufferAttribute(age,2));
 let nodes=Array.from({length:7},()=>{
    let uniforms={time:{value:0},tint:{value:new T.Color()},scale:{value:1}};
    let m=new T.ShaderMaterial({uniforms,transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,
        vertexShader:`uniform float time;uniform vec3 tint;uniform float scale;
         attribute vec2 age;attribute vec3 dye;
         varying vec3 col;varying float w;
         void main(){
           float t=time*1.4,burst=1.-exp(-t*2.67);
           vec3 pos=position*burst*8.;
           pos.y+=t*2.15-t*t*.9;
           vec4 v=modelViewMatrix*vec4(pos,1.);
           gl_Position=projectionMatrix*v;
           col=mix(dye,tint,age.y);
           w=(1.-smoothstep(.29,age.x,time))*(.78+.22*cos(103.*age.y+t*18.));
           gl_PointSize=clamp(scale*(.069+age.x*.137)/(-v.z),1.6,23.);
         }`,
        fragmentShader:`varying vec3 col;varying float w;
         void main(){
          vec2 uv=(gl_PointCoord-.5)*2.;float r=dot(uv,uv);
          float l=.53*exp(-r*3.)+1.67*exp(-r*17.);
          gl_FragColor=vec4(col+.29*exp(-r*24.),l*w);
          #include <colorspace_fragment>
         }`});
    let o=new T.Points(geom,m);o.frustumCulled=false;o.visible=false;parent.add(o);
    return {o,uniforms,t:-1e4}
 });
 let n=0;
 function pop(x,y,z,a,hue,t,m=1){
    let v=nodes[n++%nodes.length];v.t=t;
    v.o.position.set(x,y,z);v.o.rotation.y=-a;v.o.scale.setScalar(m);
    v.uniforms.tint.value.setHex(colors[hue]);
 }
 function move(t,calm){
    for(let v of nodes){
       const f=(t-v.t)/2.02;v.o.visible=!calm&&f>=0&&f<1;
       if(!v.o.visible)continue;
       v.uniforms.time.value=f;v.uniforms.scale.value=Math.min(2110,innerHeight*devicePixelRatio)*v.o.scale.y
    }
 }
 return {pop,move,reset(){for(let q of nodes){q.t=-1e4;q.o.visible=false}}}
}
