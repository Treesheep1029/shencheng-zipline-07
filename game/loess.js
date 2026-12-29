import * as T from 'three';
import {earthField,fieldInfo} from './estuary';
import {lit,random} from './scenery';
import {style} from './look';
const {min,max,sin,cos,abs,hypot,floor}=Math;
const {X,Z,S,W,H}=fieldInfo;
const blend=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));
const paint=[0x8ca968,0xa2b85d,0x81ac82,0xbed282,0x7b9076,0x96726a,0x8e8b85,0x526866,0xb6a06d,0xcea770,0x5a7475,0xdca973,0xb8a895,0x878389].map(c=>new T.Color(c));
export function loess(scene,shade){
   const land=style(lit.clone(),'grassland');
   land.polygonOffset=true;land.polygonOffsetFactor=.093;land.polygonOffsetUnits=3;
   const pos=new Float32Array(W*H*3),norm=new Int8Array(W*H*3),color=new Uint8Array(W*H*3);
   const {y,bank,distance}=earthField(),rand=random(45248);
   for(let j=0,k=0;j<H;j++){
      let n=j*S+Z;
      for(let i=0;i<W;i++,k++){
         const x=i*S+X,v=y[k],p=k*3;
         let dx=y[i>0?k-1:k]-y[i<W-1?k+1:k],dz=y[j<H-1?k+W:k]-y[j>0?k-W:k];
         let a=hypot(dx,dz),s=127/hypot(2*S,a);
         pos[p]=x;pos[p+1]=v;pos[p+2]=-n;
         norm[p]=dx*s;norm[p+1]=2*S*s;norm[p+2]=dz*s;
         const wave=sin(x*.04+sin(.033*n)*.8)+cos(.062*n)+cos(n*.026+x*.033);
         let tone=v>.54?wave>1?1:wave<-.92?4:2:wave>1.2?3:wave<-.71?0:2;
         if(a>2.296)tone=wave>.352?6:7;
         if(distance[k]<2.5)tone=distance[k]<1.02?13:8;
         if(n<530&&x>-408)tone=12;
         if(n>593&&n<1141&&x>=50&&x<503)tone=12;
         const shore=(bank[k]+6)*.213;
         const col=paint[tone],sand=paint[8],stone=paint[10],mix=(bank[k]+1.369)*.51;
         const value=(.945+.134*rand()+.034*wave)*(1-.519*(shade?.[k]||0));
         color[p]=min(255,255*blend(blend(col.r,sand.r,shore),stone.r,mix)*value);
         color[p+1]=min(255,255*blend(blend(col.g,sand.g,shore),stone.g,mix)*value);
         color[p+2]=min(255,255*blend(blend(col.b,sand.b,shore),stone.b,mix)*value)
      }
   }
   const p=new T.BufferAttribute(pos,3),u=new T.BufferAttribute(norm,3,true),c=new T.BufferAttribute(color,3,true);
   const shelf=[];
   const cells=80;
   for(let bj=0;bj<H-1;bj+=cells)for(let bi=0;bi<W-1;bi+=cells){
      const idx=[],i1=min(bi+cells,W-1),j1=min(bj+cells,H-1);
      let high=0,low=444;
      for(let j=bj;j<j1;j+=8)for(let i=bi;i<i1;i+=8){
         const from=j*W+i,di=min(8,i1-i),dj=min(8,j1-j);
         let shore=-500,deep=900,hi=-500,lo=400,road=50;
         for(let r=0;r<=dj;r++)for(let m=from+r*W,end=m+di;m<=end;m++){
            hi=max(hi,y[m]);lo=min(lo,y[m]);
            road=min(road,distance[m]);shore=max(shore,bank[m]);deep=min(deep,bank[m])
         }
         if(deep>0)continue;
         high=max(high,hi);low=min(low,lo);
         if(di===8&&dj===8&&shore<-2.87&&hi-lo<.59&&road>2.317){
            // Full resolution edges let a flat patch share the same vertices as a cliff.
            let q=from+4+4*W;
            for(let r=0;r<8;r++){
               let d=from+r,e=from+r*W;
               idx.push(q,d,d+1,q,d+8*W+1,d+8*W,q,e+W,e,q,e+8,e+W+8)
            }
         }else{
            for(let r=0;r<dj;r++)for(let m=from+r*W,end=m+di;m<end;m++){
               if(y[m]<-1.1&&y[m+1]<-1.1&&y[m+W]<-1.1&&y[m+W+1]<-1.1)continue;
               idx.push(m,m+1,m+W,m+W+1,m+W,m+1)
            }
         }
      }
      if(!idx.length)continue;
      let geo=new T.BufferGeometry();
      geo.setAttribute('position',p);geo.setAttribute('normal',u);geo.setAttribute('color',c);
      geo.setIndex(new T.Uint32BufferAttribute(idx,1));
      let center=new T.Vector3(X+S*(i1+bi)*.5,(high+low)*.5,-(Z+S*(bj+j1)*.5));
      geo.boundingSphere=new T.Sphere(center,hypot(S*(i1-bi),high-low,S*(j1-bj))*.502);
      // These patches share the entire valley's position attribute. Store
      // bounds for the indexed patch, instead of rescanning the whole valley.
      geo.boundingBox=new T.Box3(new T.Vector3(X+S*bi,low,-(Z+S*j1)),new T.Vector3(X+S*i1,high,-(Z+S*bj)));
      let field=new T.Mesh(geo,land);field.userData.fixedTile=true;field.receiveShadow=true;field.castShadow=false;
      field.userData.noMirror=true;field.matrixAutoUpdate=false;scene.add(field);shelf.push({center,field,radius:geo.boundingSphere.radius})
   }
   return (x,z,far)=>{
      for(let {center,field,radius} of shelf)field.visible=(center.x-x)**2+(center.z-z)**2<(far+radius)**2
   }
}
