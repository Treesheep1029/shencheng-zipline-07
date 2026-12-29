import * as T from 'three';
import {U,lumGL,noiseGL} from './look';
import {random} from './scenery';
import {yunCentre} from './yunLayout';
// This deck is in the world, so an opening reveals the city with parallax.
// Key light and backscatter are derived from the same sun as the lower city.
const field=lumGL+`
varying vec3 ink,uvp,view;
varying vec4 rim;
`;
const cloudVS=field+`
void main(){
   vec3 o=instanceMatrix[3].xyz;
   vec3 lobe=mat3(instanceMatrix)*position;
   float t=fTime*.143;
   vec3 n=normalize(position*vec3(.88,1.19,.91));
   vec3 p=o+lobe;
   float r=sin(dot(p,vec3(.185,.077,-.035))+.714*t);
   float b=sin(dot(p,vec3(.051,.138,.19))-.56*t);
   p+=vec3(4.9*sin(t*.473+o.z*.014),1.671*b+1.21*r,2.43*cos(t*.37+o.x*.023));
   uvp=p*.118;
   vec3 eye=normalize(cameraPosition-p);
   float edge=1.-clamp(dot(n,eye),0.,1.);
   float warm=dot(n,normalize(fDisk+vec3(.0,.39,.0)));
   float flush=pow(max(0.,dot(-eye,fDisk)),5.);
   view=n;
   rim=vec4(.64*n.y+.35*warm+.053*r+.028*b,edge,flush,length(p-cameraPosition));
   ink=vec3(p.y*.009, r,b);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const cloudFS=field+noiseGL+`
void main(){
   vec2 st=uvp.xz+uvp.y*vec2(.59,.82);
   float wax=clouds(st*.79+ink.y*.05);
   float dab=clouds(st*2.28+.32*wax);
   float glow=.78*rim.y+.48*rim.z;
   float rimdark=(wax-.5)*.518+(dab-.5)*.25;
   float up=rim.x+rimdark+clamp(ink.x-2.09,-.43,.58)*.59;
   float f=smoothstep(-.35,.857,up)*.63+smoothstep(.194,.302,up)*.25+.07*smoothstep(.6,.7,up)+.06*dab;
   vec3 blue=mix(vec3(.238,.387,.692),vec3(.016,.035,.13),fNight);
   vec3 pink=mix(vec3(.431,.265,.598),vec3(.084,.046,.181),fNight);
   vec3 shade=mix(blue,pink,fSunset*.74);
   float peach=fSunset*(.36+.5*rim.z+.13*glow);
   vec3 bright=mix(mix(vec3(1.,.989,1.172),vec3(.19,.292,.739),fNight),vec3(1.19,.629,.63),peach);
   vec3 a=mix(shade,bright,clamp(f,0.,1.));
   float light=smoothstep(.599,.903,up+glow*.47+rimdark*.37);
   vec3 gl=mix(vec3(1.09,1.07,1.28),vec3(.39,.57,1.18),fNight);
   gl=mix(gl,vec3(1.48,.839,.381),fSunset*(.75+.25*rim.z));
   a+=gl*(light*.22+smoothstep(.641,.83,glow+.45*rimdark)*.45+.28*rim.z);
   float haze=.04+.698*smoothstep(139.,981.,rim.w);
   a=mix(a,mix(fMist,fHorizon,.48),haze);
   gl_FragColor=vec4(a,1.);
   #include <colorspace_fragment>
}`;
function cloudSea(root,r){
   const cells=[],add=(x,y,z,rx,ry,rz)=>cells.push([x,y,z,rx,ry,rz]);
   for(let i=0;i<108;i++){
      const a=i*2.3999632,dist=i<24?79+r()*212:434+r()*388;
      let x=yunCentre.x+Math.cos(a)*dist,z=yunCentre.z+Math.sin(a)*dist;
      const radius=(.53+r()*.41)*(i<24?38:108);
      let y=192+r()*(i<24?26:58);
      const h=radius*(.32+r()*.256);
      add(x,y,z,radius,h,radius*.931);
      for(let j=0;j<8;j++){
         let angle=a+.7854*j,step=(.62+r()*.39)*radius;
         let w=radius*(.357+r()*.467);
         add(x+Math.cos(angle)*step,y+(r()-.5)*.58*h,z+Math.sin(angle)*step,w*1.23,w*(.29+r()*.362),w)
      }
   }
   // A single instanced batch. Smooth the normals on the silhouette in the shader.
   const mat=new T.ShaderMaterial({uniforms:U,vertexShader:cloudVS,fragmentShader:cloudFS});
   const lump=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),mat,cells.length);
   // Keep the full-resolution lobes. Reject only those wholly outside
   // the lens, allowing for their maximum shader displacement and sway.
   const clip=new T.Frustum(),matrix=new T.Matrix4();
   const field=cells.map(([x,y,z,w,h,d])=>({
      bound:new T.Sphere(new T.Vector3(x,y,z),Math.max(w,h,d)+6.38),
      lowPass:Math.hypot(x+81,z-526)<Math.max(w,d)+143,
      model:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)
   }));
   lump.userData.noMirror=true;lump.renderOrder=8;lump.frustumCulled=false;
   lump.instanceMatrix.setUsage(T.DynamicDrawUsage);
   const list=new Int16Array(field.length).fill(-1);
   root.add(lump);
   return (cam,pass)=>{
       cam.updateMatrixWorld();
       clip.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
       let count=0,changed=false;
       for(let j=0;j<field.length;j++){
          const q=field[j];
          if(pass&&q.lowPass||!clip.intersectsSphere(q.bound))continue;
          if(list[count]!==j){
             list[count]=j;lump.setMatrixAt(count,q.model);changed=true
          }
          count++
       }
       lump.count=count;
       if(changed)lump.instanceMatrix.needsUpdate=true
   }
}
const upVS=lumGL+`
attribute vec2 seed;
varying vec4 tint;
varying float glint;
void main(){
    float id=seed.x, w=seed.y;
    float t=fTime+49.*w;
    vec3 dim=vec3(55.,37.,55.)*(.61+.96*w);
    vec3 raw=dim*position;
    raw.y+=t*(1.468+id*3.318);
    raw.xz+=vec2(.29*sin(.91*t+id*3.72),.47*cos(t*1.22));
    vec3 r=mod(raw-cameraPosition+.5*dim,dim)-.5*dim;
    vec3 p=r+cameraPosition;
    float gl=pow(.5+.5*sin(id*77.+t*3.7),5.);
    float fade=(1.-smoothstep(.28,.476,length(r/dim)))*smoothstep(2.,7.,length(r));
    vec4 q=modelViewMatrix*vec4(p,1.);
    vec3 hue=mix(vec3(.47,1.,1.37),vec3(1.43,.896,.31),step(.79,w));
    float s=clamp((.119+id*.11+.036*gl)*840./max(1.,-q.z),3.28,43.);
    tint=vec4(hue,fade*(.339+.45*gl)*(.59+.47*id));
    glint=gl;
    gl_PointSize=s;gl_Position=projectionMatrix*q;
}`;
const upFS=`
varying vec4 tint;
varying float glint;
void main(){
   vec2 q=gl_PointCoord-.5;
   vec2 v=vec2(q.x*3.,(q.y+.21)*1.3);
   float drop=1.-smoothstep(.049,.247,length(v));
   float tail=(1.-smoothstep(.0,.107,abs(q.x)*1.61))*smoothstep(-.27,-.09,q.y)*(1.-smoothstep(-.14,.49,q.y));
   float star=(1.-smoothstep(.006,.057,abs(q.y+.21)))*(1.-smoothstep(.02,.493,abs(q.x)))*glint;
   float fog=1.-smoothstep(.04,.284,distance(q,vec2(.0,-.21)));
   gl_FragColor=vec4(tint.rgb+drop*.34,tint.a*(drop+tail+.30*fog+.41*star));
}`;
export function yunMist(root){
   let r=random(99117);
   const choose=cloudSea(root,r);
   let geo=new T.BufferGeometry(),mat=new T.ShaderMaterial({uniforms:U,vertexShader:upVS,fragmentShader:upFS,depthWrite:false,transparent:true,blending:T.AdditiveBlending});
   for(let [name,n] of [['position',3],['seed',2]])geo.setAttribute(name,new T.BufferAttribute(Float32Array.from({length:n*3200},r),n));
   let rain=new T.Points(geo,mat);
   rain.userData.noMirror=true;rain.frustumCulled=false;rain.renderOrder=15;root.add(rain);
   return {rain,choose}
}
