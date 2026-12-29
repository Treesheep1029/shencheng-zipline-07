import * as T from 'three';
import {style} from './look';
// A single texture per set of graphics and two reusable meshes per vehicle.
// Horizontal and vertical vectors are in local vehicle space.
export function marks(width,height,design){
    let paper;
    function print(){
       const cv=document.createElement('canvas');
       cv.width=width;cv.height=height;
       const c=cv.getContext('2d');
       function ink(t,x,y,f,col,w=width,lean=0,align='center',face='"Arial Black","Helvetica Neue","PingFang SC","Microsoft YaHei",sans-serif'){
           c.save();c.translate(x,y);c.transform(1,0,-lean,1,0,0);
           c.font='900 '+f+'px '+face;c.textAlign=align;c.textBaseline='middle';
           c.fillStyle=col;c.fillText(t,0,0,w);c.restore()
       }
       function box(x,y,w,h,col,r=0){
           c.fillStyle=col;
           if(!r)c.fillRect(x,y,w,h);
           else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
       }
       function path(d,col,r=0){
           let p=new Path2D(d);
           if(!r){c.fillStyle=col;c.fill(p)}
           else{c.strokeStyle=col;c.lineWidth=r;c.stroke(p)}
       }
       design({c,ink,box,path});
       const map=new T.CanvasTexture(cv);
       map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
       return style(new T.MeshBasicMaterial({side:T.DoubleSide,map,alphaTest:.53}),'sign')
    }
    return function batch(){
       const pos=[],uv=[],idx=[];
       function patch([x,y,w,h],p,u,v){
          const a=pos.length/3;
          for(let [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
             pos.push(...p.map((q,n)=>q+u[n]*(i-.5)+v[n]*(.5-j)));
             uv.push((x+1+i*(w-2))/width,1-(y+1+j*(h-2))/height)
          }
          idx.push(a,a+2,a+1,a,a+3,a+2)
       }
       // Project an illustration onto an existing parametric surface. Local
       // u runs to the right, v towards the lower edge of the printed page.
       function curve([x,y,w,h],m,n,sample){
          const start=pos.length/3;
          for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
             const u=i/m,v=j/n;
             pos.push(...sample(u,v));
             uv.push((x+1+(w-2)*u)/width,1-(y+1+(h-2)*v)/height);
             if(i*j){
                const a=start+j*(m+1)+i;
                idx.push(a-m-2,a,a-m-1,a-m-2,a-1,a)
             }
          }
       }
       return {curve,patch,at:(tex,x,y,z,w,h,side=0)=>patch(tex,[x,y,z],[side?0:w,0,-w*side],[0,h,0]),mesh(){
           const geo=new T.BufferGeometry();
           geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
           geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
           return new T.Mesh(geo,paper||=print())
       }}
    }
}
