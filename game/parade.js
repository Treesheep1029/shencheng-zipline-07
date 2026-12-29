import * as T from 'three';
import {civilianInk} from './faces';
import {style} from './look';
import {mat} from './atelier';

// All distant outfits share one draw list. Every vertex follows a single joint.
// A row in this small floating-point texture contains one walking pose.
function batch(scene,objects,material){
   const geometries=[...new Set(objects.map(m=>m.geometry))];
   let nv=0,ni=0;
   for(let g of geometries){nv+=g.attributes.position.count;ni+=g.index.count}
   const mesh=new T.BatchedMesh(objects.length,nv,ni,material);
   mesh.sortObjects=false;mesh.frustumCulled=false;
   for(let g of geometries)mesh.addGeometry(g);
   for(let [i,m] of objects.entries()){
      const id=mesh.addInstance(geometries.indexOf(m.geometry));
      mesh.setVisibleAt(id,false)
   }
   mesh.userData.noMirror=true;mesh.matrixAutoUpdate=false;
   scene.add(mesh);return mesh
}
export function parade(scene,people){
   const rows=people.map(o=>o.mesh.children[0]),count=rows.length;
   const n=rows[0].skeleton.bones.length;
   const data=new Float32Array(count*n*16);
   const texture=new T.DataTexture(data,4*n,count,T.RGBAFormat,T.FloatType);
   texture.needsUpdate=true;
   const material=style(new T.MeshLambertMaterial({map:civilianInk().map,side:T.DoubleSide,vertexColors:true}),'actor');
   let old=material.onBeforeCompile;
   material.onBeforeCompile=shader=>{
      old(shader);
      shader.uniforms.streetJoints={value:texture};
      const pre='attribute vec4 skinIndex; uniform highp sampler2D streetJoints;\n';
      shader.vertexShader=pre+shader.vertexShader.replace('#include <batching_vertex>',[
        'int yId=int(getIndirectIndex(gl_DrawID));',
        'int xx=4*int(skinIndex.x);',
        'mat4 batchingMatrix=getBatchingMatrix(float(yId))*mat4(texelFetch(streetJoints,ivec2(xx,yId),0),',
        ' texelFetch(streetJoints,ivec2(xx+1,yId),0),texelFetch(streetJoints,ivec2(xx+2,yId),0),texelFetch(streetJoints,ivec2(xx+3,yId),0));'
      ].join('\n'))
   };
   material.customProgramCacheKey=()=>'parade-01';
   let poses=batch(scene,rows,material),rain=batch(scene,people.map(o=>o.parasol),mat.stone);
   const tmp=new T.Matrix4(),local=new T.Matrix4();
   let active=0,opened=0;
   function clear(){active=0;opened=0}
   function push(i,far){
      const avatar=rows[i],o=people[i],a=o.mesh,show=a.visible&&far;
      avatar.visible=!far;
      avatar.matrixWorldAutoUpdate=!far;
      poses.setVisibleAt(i,show);
      rain.setVisibleAt(i,show&&o.parasol.visible);
      if(!show)return;
      active++;
      // Pose matrices use model space. The outer transform is also used to
      // cull each citizen against the view and to locate a held umbrella.
      a.updateMatrix();avatar.updateMatrix();
      poses.setMatrixAt(i,tmp.multiplyMatrices(a.matrix,avatar.matrix));
      const {bones,boneInverses}=avatar.skeleton;
      let base=i*n*16;
      for(let j=0;j<n;j++){
         const b=bones[j];b.updateMatrix();
         if(!b.parent.isBone)b.matrixWorld.copy(b.matrix);
         else b.matrixWorld.multiplyMatrices(b.parent.matrixWorld,b.matrix);
         local.multiplyMatrices(b.matrixWorld,boneInverses[j]).toArray(data,base+j*16)
      }
      if(o.parasol.visible){
         opened++;o.parasol.updateMatrix();
         rain.setMatrixAt(i,tmp.multiplyMatrices(a.matrix,o.parasol.matrix));
         o.parasol.visible=false
      }
   }
   return {
    extras:[poses,rain],clear,
    render(o,far){
      push(o.id,far)
    },
    finish(){
      poses.visible=active>0;rain.visible=opened>0;
      if(active)texture.needsUpdate=true
    }
   }
}
