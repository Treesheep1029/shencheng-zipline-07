// The actual road triangles form a narrow phase beneath tyres and feet.
// A small, immutable grid avoids a scene raycast at every physics substep.
const {abs,max,min,floor}=Math;
let grid=null;
const key=(a,b)=>a+512*b;
export function rememberRoads(batches){
   const index=new Map();
   for(let batch of batches){
      const pts=batch.p,idx=batch.idx;
      for(let i=0;i<idx.length;i+=3){
         let a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
         let x=pts[a],y=pts[a+1],z=pts[a+2];
         let u=pts[b]-x,v=pts[b+2]-z,p=pts[c]-x,q=pts[c+2]-z;
         let det=u*q-v*p;
         if(abs(det)<1e-7)continue;
         let record={x,y,z,a:q/det,b:-p/det,c:-v/det,d:u/det,k:pts[b+1]-y,l:pts[c+1]-y};
         const x0=floor(min(x,x+u,x+p)/8),x1=floor(max(x,x+u,x+p)/8);
         const z0=floor(min(z,z+v,z+q)/8),z1=floor(max(z,z+v,z+q)/8);
         for(let s=x0;s<=x1;s++)for(let t=z0;t<=z1;t++){
            let id=key(s,t),list=index.get(id);
            if(!list)index.set(id,list=[]);
            list.push(record)
         }
      }
   }
   if(index.size)grid=index
}
export function ribbonY(x,z){
   const a=grid?.get(key(floor(x/8),floor(z/8)));
   if(!a)return -100;
   let y=-100;
   for(let j=0;j<a.length;j++){
      let o=a[j],dx=x-o.x,dz=z-o.z;
      let l=o.a*dx+o.b*dz;
      if(l<-.00004||l>1.00004)continue;
      let m=o.c*dx+o.d*dz;
      if(m>=-.00004&&l+m<=1.00004)y=max(y,o.y+l*o.k+m*o.l)
   }
   return y
}
