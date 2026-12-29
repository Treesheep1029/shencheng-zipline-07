import * as T from 'three';
import {style} from './look';
import {makeBoard,stillFor,printStill} from './silverprint';
export function silverWall(tiles,book){
   const active=Array(4),rows=Array(4);
   for(const {g} of tiles)for(const p of g.userData.silver||[]){
      const i=p.index;
      if(!rows[i]){
         const cv=makeBoard(1024);
         const b=cv.getContext('2d');b.fillStyle='#241829';b.fillRect(0,0,1024,576);
         const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
         const mat=style(new T.MeshBasicMaterial({map:tx}),'screen');
         rows[i]={cv,tx,mat}
      }
      const frame=new T.Mesh(new T.PlaneGeometry(p.w,p.w*9/16),rows[i].mat);
      frame.position.set(...p.pos);frame.rotation.y=p.dir;
      frame.name='银幕 '+(i+1);frame.matrixAutoUpdate=false;frame.updateMatrix();
      // The static street occluder reads world matrices before the first
      // render. Commit this late addition in its actual city block now.
      g.add(frame);frame.updateWorldMatrix(true,false)
   }
   function sync(){
      rows.forEach(({cv,tx},i)=>{
         const entry=book.save.silver[i];
         if(active[i]===entry)return;
         active[i]=entry;
         stillFor(book,i,entry).then(photo=>{
            if(active[i]!==entry)return;
            printStill(cv,photo,entry,i);tx.needsUpdate=true
         }).catch(()=>{})
      })
   }
   sync();return sync
}

// A brief establishing shot, released immediately by movement or camera input.
// On tall screens move over the road so both edges of the marquee stay in shot.
const eye=new T.Vector3(),target=new T.Quaternion();
export function showMarquee(p,cam,time,quiet){
   const m=p.marquee,t=Math.max(0,time-m.time),v=m.v;
   const a=cam.aspect,h=Math.max(0,Math.min(1,(1.57-a)*1.11));
   let d=17.35+h*11.48+(quiet?0:1.07*Math.cos(t*.531));
   const dx=(p.x-v.x)*(.926-.801*h)+(quiet?0:.72*Math.sin(t*.59));
   const dl=v.z+Math.cos(v.angle)*d;
   const length=Math.max(.01,d*a);
   const angle=Math.min(94,Math.max(55,Math.atan(10.84/length)*360/Math.PI));
   let x=Math.max(0,Math.min(1,(t-4.84)/1.05));
   x=x*x*(3-2*x);
   eye.copy(cam.position);target.copy(cam.quaternion);
   cam.position.set(v.x+dx,5.36+3.08*h,dl);
   cam.lookAt(v.x,v.y-.254+h,v.z);
   cam.position.lerp(eye,x);cam.quaternion.slerp(target,x);
   cam.fov=angle+(cam.fov-angle)*x;cam.updateProjectionMatrix()
}
