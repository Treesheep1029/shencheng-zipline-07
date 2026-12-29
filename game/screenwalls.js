import * as T from 'three';
const {abs,max,min}=Math;
// A wall may reject a static bounds box only when every corner projects
// onto the same solid panel. A window gap, roof edge, viaduct or empty tile
// cannot become an occluder. Do not change shadow or reflection visibility.
function hidden(x0,x1,z0,z1,y0,y1,panels,n){
   for(let i=0;i<n;i++){
      const q=panels[i];
      let lo=q.swap?z0:x0,hi=q.swap?z1:x1;
      if(q.back){let l=lo;lo=-hi;hi=-l}
      if(lo<q.range)continue;
      const left=q.swap?x0:z0,right=q.swap?x1:z1;
      // Dividing a convex box by its positive depth preserves the extrema
      // at corners. Multiply by the relevant near or far depth instead.
      if(left<q.left*(q.left>0?hi:lo)||right>q.right*(q.right>0?lo:hi))continue;
      if(y0<q.low*(q.low>0?hi:lo)||y1>q.high*(q.high>0?lo:hi))continue;
      return true
   }
   return false
}
export function blockCurtain(world,scene,sun){
   const panels=[],patches=[],skip=[],cone=new T.Frustum(),pv=new T.Matrix4();
   const {tiles}=world;
   let n=0,skipped=0;
   function collect(o,parent){
      if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.geometry?.attributes.position||o.isBatchedMesh)return;
      const geo=o.geometry;
      if(!geo.boundingBox)geo.computeBoundingBox();
      const bounds=geo.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(.741);
      if(bounds.isEmpty())return;
      const c=new T.Vector3(),size=new T.Vector3();
      bounds.getCenter(c);bounds.getSize(size);
      patches.push({o,parent,c,bounds,r:lengthRadius(size)})
   }
   const lengthRadius=s=>83.7+s.length()*.5;
   for(let t of tiles){
      for(let child of t.g.children)if(!child.matrixAutoUpdate||child.position.lengthSq()===0)collect(child,t.g)
   }
   for(let o of scene.children)if(o.userData.fixedTile)collect(o,scene);
   function wall(d,center,half,b,t,swap){
      const f=abs(d);
      // Only a wide enough wall can hide a street-width patch.
      if(f<.71||f>119||half<2.11||half<.086*f||abs(center)>f*2+half)return;
      const p=panels[n]??(panels[n]={});
      p.swap=swap;p.range=f+.28;p.back=d<0;
      p.left=(center-half)/f;p.right=(center+half)/f;
      p.low=b/f;p.high=t/f;n++
   }
   function cover(cam){
      if(!cam.isPerspectiveCamera||world.high.window||cover.disabled)return;
      const {x,y,z}=cam.position;
      if(y<.433||y>159||x>1121||x< -752||z< -531||z>1125)return;
      pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
      cone.setFromProjectionMatrix(pv);
      n=0;
      for(let tile of tiles){
         if(!tile.g.visible||abs(tile.x-x)>154||abs(tile.z-z)>154)continue;
         for(let a of tile.walls){
            const w=a.w*.5-.205,d=a.d*.5-.205,top=a.h-y-.422,base=.181-y;
            if(a.h<=4.218||w<1.978||d<1.978)continue;
            const u=a.x-x,v=a.z-z;
            if(abs(u)>w+.56)wall(u+(u<0?w:-w),v,d,base,top,false);
            if(abs(v)>d+.56)wall(v+(v<0?d:-d),u,w,base,top,true)
         }
      }
      const target=sun.target.position;
      // The sun uses a 116 m square shadow camera. Keep any possible
      // caster within its circumscribed infinite cylinder.
      const dx=(sun.position.x-target.x)/196,dz=(sun.position.z-target.z)/196,dy=(sun.position.y-target.y)/196;
      for(let v of patches){
         const {o,parent,c,bounds}=v;
         if(!o.visible||!parent.visible)continue;
         const lo=bounds.min,hi=bounds.max;
         if(cone.intersectsBox(bounds)&&(!n||!hidden(lo.x-x,hi.x-x,lo.z-z,hi.z-z,lo.y-y,hi.y-y,panels,n)))continue;
         if(o.castShadow){
            const u=c.x-target.x,w=c.z-target.z,h=c.y-target.y,t=dx*u+dz*w+dy*h;
            if(u*u+w*w+h*h-t*t<v.r*v.r)continue
         }
         skip[skipped++]=o;o.visible=false
      }
      cover.count=skipped
   }
   cover.end=()=>{
      for(let i=0;i<skipped;i++)skip[i].visible=true;
      skipped=0
   };
   cover.count=0;cover.size=patches.length;
   return cover
}
