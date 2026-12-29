import * as T from 'three';
import {U} from './look';
import {random,Batch,lit} from './scenery';
import {hillside} from './estuary';
import {piers} from './jetty';
import {lakeDocks,basin} from './county';
const {sin,cos,max,min,abs,floor,hypot,PI}=Math;
const tau=2*PI;
function reed(detail){
   let b=new Batch(),n=detail?23:10,r=random(66312);
   for(let i=0;i<n;i++){
      let a=tau*(i/n+r()*.33),x=cos(a),z=sin(a);
      let w=.043+(.096+.024*!detail)*r(),d=.74*r();
      let h=.911+1.486*r(),lean=.286+.873*r();
      let c=r()>.5?0x74a336:0x748632;
      let pt=(u,t)=>[x*(d+t*t*lean)-z*u*w,h*t-.211,z*(d+t*t*lean)+x*u*w];
      b.face(pt(-.681,0),pt(.681,0),pt(1,.471),pt(-1,.471),0x356c39);
      b.face(pt(-1,.471),pt(1,.471),pt(0,1),null,c)
   }
   for(let j=0;j<(detail?7:3);j++){
      let a=tau*r(),x=cos(a),z=sin(a),h=1.617+r()*.841,w=.083*r()+.088;
      let pt=(u,t)=>[(.23+.654*t*t)*x+w*z*u,h*t-.074,(.23+.654*t*t)*z-w*x*u];
      b.face(pt(-.075,0),pt(.075,0),pt(.115,1),pt(-.115,1),0x72882b);
      let l=.1+r()*.21;
      if(detail){
         for(let o=0;o<9;o++){
            let t=.86+o*l/10,v=t+.11,j=o%2?1:-1;
            b.face(pt(j*.1,t-.047),pt(j*.14,t+.006),pt(j*(.264+r()*.46),v),null,o%3?0xfef8d9:0xffd59b)
         }
      }
      b.face(pt(0,.82),pt(.434,.86+l*.5),pt(0,.893+l),pt(-.44,.86+l*.5),0xffebb2)
   }
   return b.mesh(lit).geometry
}
function pads(b,x,z,r,f){
   let a=f()*tau,c=f()<.68?0x539358:0x86ae58;
   let pt=(i,t)=>[x+r*t*cos(a+i),-.616+r*(.073*t+.092*t*sin(i*2)),z+r*t*sin(a+i)];
   for(let i=0;i<10;i++){
      let p=.588*i,q=p+.588;
      b.face(pt(0,0),pt(q,1),pt(p,1),null,i%4?c:0x56a764)
   }
   if(f()<.73)return;
   const core=[x,-.534,z],phase=f();
   for(let j=0;j<13;j++){
      let radius=j<8?.302:.177,h=j<8?.27:.414;
      let a=j*2.493+phase,s=sin(a),q=cos(a);
      const petal=(t,d)=>[x+t*radius*q-s*d*.112,-.527+t*h,z+t*radius*s+q*d*.112];
      b.face(core,petal(.72,1),petal(1.15,0),petal(.69,-1),j<8?0xf27499:j%2?0xffd6ed:0xff9cbb)
   }
}
function riprap(b,x,y,z,r,seed){
   let h=.42+seed()*.91,w=(.931+.851*seed())*r;
   let row=(i,u,s)=>[x+w*s*cos(i*1.047)+u*.118,y+(u-.566)*r*h,z+r*s*sin(i*1.047)];
   for(let j=0;j<6;j++){
      b.face(row(j,0,.746),row(j,.713,1),row(j+1,.713,1),row(j+1,0,.746),0x535867);
      b.face(row(j,.713,1),row(j,1,.729),row(j+1,1,.729),row(j+1,.713,1),j%3?0x86918b:0x7b7b8a);
      b.face(row(j,1,.729),row(0,1.073,0),row(j+1,1,.729),null,0x9c986e)
   }
}
function rim(art){
   let r=random(442161),rows=new Map(),span=126;
   for(let j=0;j<67422;j++){
      let x=46-r()*453,z=-564-r()*803;
      let bank=basin(x,-z);
      if(bank>7.36||bank< -5.8)continue;
      if(lakeDocks.some(([n])=>abs(z+n)<12)||piers.some(o=>hypot(x-o.x,z-o.z)<19))continue;
      if(x>-14&&bank>0&&[640,823,1001].some(n=>abs(z+n)<18))continue;
      let h=hillside(x,z);
      let w=cos(.123*x+.061*z)+sin(.066*x-.082*z)*.641+sin(.191*z+.177*x)*.36;
      if(bank>.964&&w>.316){
         if(r()<.39)continue;
         let plants=art.layer(x,z,'leaf',113,92);
         for(let m=0;m<3;m++)pads(plants,x+2.203*(r()-.495),z+2.189*(r()-.45),.313+.421*r(),r)
      }else if(bank>1.142)continue;
      else if(w<-.527&&r()<.73&&bank<.332){
         let k=art.layer(x,z,'country',412,158);
         riprap(k,x,min(3,h-.112),z,.477+1.075*r(),r);
         if(r()<.53)riprap(k,x+.994,h-.17,z+.932,.61*r()+.34,r)
      }else if(w>-.45&&bank> -3.93){
         let q=floor(x/span),j=floor(z/span),id=q*147+j;
         let row=rows.get(id);
         if(!row){row={x:(q+.5)*span,z:(j+.5)*span,list:[]};rows.set(id,row)}
         row.list.push([x,max(-.784,h-.175),z,(.437+.763*r())*(1+.165*w),tau*r()])
      }
   }
   let high=reed(true),low=reed(false);
   const m=lit.clone();
   m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,U);
      shader.vertexShader='uniform float fTime,fRain;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         vec3 root=instanceMatrix[3].xyz;
         float p=dot(root.xz,vec2(.31,.21))+fTime*1.72;
         float sway=.72*sin(p)+.217*sin(2.84*p+position.z+fTime*1.134);
         transformed.xz+=max(0.,position.y)*max(0.,position.y)*(.061+.02*fRain)*sway*vec2(.82,.341);
      `);
      shader.fragmentShader='uniform float fSeason;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight+=diffuseColor.rgb*.121;
        if(fSeason>1.5)outgoingLight=mix(outgoingLight,outgoingLight*vec3(2.36,1.15,1.48),.83);
        if(fSeason>2.5)outgoingLight=mix(outgoingLight,outgoingLight.bgr*.5+.29,.34);
        #include <opaque_fragment>
      `)
   };
   let temp=new T.Object3D();
   for(let row of rows.values()){
      let k=new T.InstancedMesh(low,m,row.list.length);
      for(let [i,[x,y,z,size,a]] of row.list.entries()){
         temp.position.set(x,y,z);temp.rotation.y=a;temp.scale.setScalar(size);temp.updateMatrix();k.setMatrixAt(i,temp.matrix)
      }
      k.computeBoundingSphere();k.boundingSphere.radius+=4;k.userData.noMirror=true;
      row.mesh=k;art.scene.add(k)
   }
   art.dynamic((x,z,t,level)=>{
      for(let row of rows.values()){
         const d=(x-row.x)**2+(z-row.z)**2;
         row.mesh.visible=d<([168,248,317,431][level]**2);
         row.mesh.geometry=d<([81,104,131,146][level]**2)?high:low
      }
   })
}
export function wetland(art){rim(art)}
