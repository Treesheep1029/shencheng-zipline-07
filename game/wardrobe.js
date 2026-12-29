import * as T from 'three';
import {makePrint} from './print';
import {hair} from './fashion';
import {style} from './look';
const materials=[];
export function actorMaterial(lead=0){
  let m=materials[lead];
  if(!m){
     m=materials[lead]=style(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:makePrint(lead)}),'actor');
     m.userData.host=lead
  }
  return m
}
export function threadColors([name,c1,c2,c3,c4]){
  let p=new T.Color(c1),a=new T.Color(c2),b=new T.Color(c4),c=new T.Color(c3);
  return [p,a,p.clone().multiplyScalar(.68),p.clone().lerp(a,.18),p.clone().lerp(b,.53),p.clone().lerp(b,.82),b,
    b.clone().lerp(p,.078),b.clone().lerp(new T.Color(0xbac6ee),.082),b.clone().multiplyScalar(.58),c,p.clone().lerp(new T.Color(0xffe5bd),.27)]
}
export const threads=[0xff4536,0xffc144,0xc1372b,0xff7a31,0x9f3036,0x6c2b3b,0x271d43,0x562744,0x545273,0x161528,0x48fff0,0xffa779];
// The CPU copy of the skeleton, seam UVs, triangle indices and normals
// is immutable. Keep independent GPU handles so disposing one costume never
// invalidates another, even in the second WebGL context in the wardrobe.
export function costumeCopy(source){
  let g=new T.BufferGeometry();
  const share=a=>new T.BufferAttribute(a.array,a.itemSize,a.normalized);
  for(let [key,attr] of Object.entries(source.attributes)){
     g.setAttribute(key,key==='color'||key==='position'?attr.clone():share(attr))
  }
  if(source.index)g.setIndex(share(source.index));
  for(let r of source.groups)g.addGroup(r.start,r.count,r.materialIndex);
  if(source.boundingBox)g.boundingBox=source.boundingBox.clone();
  if(source.boundingSphere)g.boundingSphere=source.boundingSphere.clone();
  g.setDrawRange(source.drawRange.start,source.drawRange.count);
  return g
}
export function recolor(mesh,geo,tints,theme,look=null,lead=0){
  if(mesh.geometry===geo)mesh.geometry=costumeCopy(geo);
  const values=threadColors(theme),a=mesh.geometry.attributes.color;
  const src=geo.attributes.color,material=geo.attributes.surface;
  const dye=look?.hair?new T.Color(hair[look.hair][1]):null;
  for(let i=0;i<a.count;i++){
    let o=values[tints[i]-1];
    if(look&&material.getX(i)===3){
       let r=src.getX(i),g=src.getY(i),b=src.getZ(i);
       if(dye){
           let l=r*.27+g*.54+b*.19;
           let shade=Math.min(1.3,Math.pow(Math.max(.003,l)*(lead?5.27:17.8),.624));
           let spark=Math.max(0,l-(lead?.404:.183))*.427;
           a.setXYZ(i,dye.r*shade+spark*.68,dye.g*shade+spark*.88,dye.b*shade+spark+.005)
       }else a.setXYZ(i,r,g,b)
    }else if(o)a.setXYZ(i,o.r,o.g,o.b)
  }
  a.needsUpdate=true
}
export function contactShadow(){
   let mat=new T.ShaderMaterial({
     vertexShader:'varying vec2 st;void main(){st=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     uniforms:{bootL:{value:new T.Vector3(-.117,.068,1)},bootR:{value:new T.Vector3(.117,-.021,1)}},
     fragmentShader:`varying vec2 st;
       uniform vec3 bootL,bootR;
       float oval(vec2 p,vec2 s){vec2 d=p*s;return exp(-dot(d,d));}
       void main(){
         float q=.36*oval(st,vec2(4.9,6.2));
         q+=.635*bootL.z*oval(st-bootL.xy,vec2(16.,8.52));
         q+=.635*bootR.z*oval(st-bootR.xy,vec2(16.,8.52));
         gl_FragColor=vec4(.003,.002,.009,min(.943,q));
       }`,
     transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
   });
   let mesh=new T.Mesh(new T.PlaneGeometry(1.815,1.485).rotateX(-Math.PI*.5),mat);
   mesh.position.y=.014;mesh.renderOrder=2;mesh.userData.noMirror=true;
   return mesh
}
