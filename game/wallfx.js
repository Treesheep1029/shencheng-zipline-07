import * as T from 'three';
import {wallSample} from './wallride';
import {U} from './look';
const {min,max,cos,sin}=Math;
const strength=t=>max(0,min(1,t));
export function wallInk(parent){
   const geometry=new T.BufferGeometry();
   const vertices=3072,positions=new T.BufferAttribute(new Float32Array(vertices*3),3),colors=new T.BufferAttribute(new Float32Array(vertices*4),4);
   geometry.setAttribute('position',positions.setUsage(T.DynamicDrawUsage));
   geometry.setAttribute('color',colors.setUsage(T.DynamicDrawUsage));
   const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.958,depthWrite:false,fog:false});
   const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=mesh.visible=false;mesh.userData.noMirror=true;mesh.renderOrder=3;
   parent.add(mesh);
   let n=0,last=null,beat=-1,fired=false,start=-1;
   const tracks=[],dust=[];
   const white=new T.Color(0xfff4db),gold=new T.Color(0xffc438);
   function v(p,c,alpha){
      positions.setXYZ(n,p[0],p[1],p[2]);
      colors.setXYZW(n,c.r,c.g,c.b,strength(alpha));n++
   }
   function tri(a,b,c,d,col,f){
      v(a,col,f);v(b,col,f);v(c,col,f);
      if(d){v(a,col,f);v(c,col,f);v(d,col,f)}
   }
   function project(q,y,x=0,l=0,u=0){
      return [q.x+q.nx*(x-q.gap)+q.tx*u,y+l,q.z+q.nz*(x-q.gap)+q.tz*u]
   }
   function arc(q,y,x,a,b,r,z,g,c,f){
      const o=(t,h)=>project(q,y,x,sin(t)*h,cos(t)*h);
      tri(o(a,r),o(b,r),o(b,z),o(a,z),c,f*g)
   }
   function spray(q,y,t,warm,num){
      for(let i=0;i<num;i++){
         let a=1.728*i+7.61*t,b=3.61+2.3*sin(1.361*i);
         if(dust.length>80)dust.shift();
         dust.push({q,t,warm,y,l:.18+.195*(.5+.5*sin(i*4.01)),vx:1.025+.976*cos(a),vy:3.97*sin(a),vz:-b*(2+cos(a))})
      }
   }
   function remember(q,y,t,warm,sign){
      let track={q,y,t,warm,sign};
      tracks.push(track);if(tracks.length>14)tracks.shift();
      spray(q,y,t,warm,6)
   }
   function draw(p,t,alloy){
      if(!p.wallRun&&!last&&!mesh.visible)return;
      n=0;
      let w=p.wallRun,soft=U.fCalm.value>.5;
      const rich=U.fDetail.value>.5;
      if(t<start||!rich||soft){clear();if(!rich||soft)return}
      start=t;
      if(w?.pose){
         const c=w.corner?gold:alloy,q=w.pose;
         let y=p.y+.461;
         const tick=Math.floor(w.stride*2);
         if(last!==w){beat=-1;last=w;fired=false}
         if(w.corner&&!fired){
            spray(q,y+.28,t,true,14);fired=true
         }
         if(!w.corner)fired=false;
         if(tick!==beat){
            beat=tick;
            if(q.off<.75)remember(q,y+(tick%2?.137:-.137),t,w.corner,tick%2?1:-1)
         }
         // Twin threads follow the next bend, projecting the current rise.
         const slope=w.vy/max(12.2,w.speed);
         for(let k=0;!w.paint&&k<24;k++){
            let u=k*.547,h=slope*u,s=w.s+w.dir*u;
            let a=wallSample(w.b,s,w.dir),b=wallSample(w.b,s+w.dir*.47,w.dir);
            if(y+h>w.b.h-.166||y+h<(w.b.bottom||0)+.151)continue;
            let col=a.corner?gold:c,opacity=.67*(1-k/24);
            let width=.035*(a.corner?1.54:1);
            for(let v of [-.367,.366]){
               const A=y+h+v,B=A+slope*.47,temp=width;
               tri(project(a,A,.38,temp),project(a,A,.38,-temp),project(b,B,.38,-temp),project(b,B,.38,temp),col,opacity)
            }
            if(k>1&&k%5===2){
               for(let k of [-1,1]){
                  tri(project(a,y+h,.383,.235*k,-.117),project(a,y+h,.383,.235*k,.049),project(a,y+h,.383,0,.326),project(a,y+h,.383,0,.16),col,opacity+.122)
               }
            }
         }
         if(w.corner){
            for(let i=0;i<16;i++){
               let u=i*Math.PI/8;
               arc(q,y,.306,u,u+.289,.582,.619,1,i%4?gold:white,.72)
            }
         }
      }else if(last){
         if(fired&&p.snapBurst>.42)spray(last.pose,p.y+.677,t,true,24);
         last=null;fired=false
      }
      for(let v of tracks){
         const u=(t-v.t)/.942;
         if(u<0||u>=1)continue;
         const {q,y,sign}=v,c=v.warm?gold:alloy;
         let f=(1-u)**.7;
         for(let i=0;i<3;i++){
            let a=.025-i*.095;
            const at=(l,d)=>project(q,y,.351,l+(a+d)*.127*sign,a+d);
            tri(at(-.097,.06),at(-.083,0),at(.083,0),at(.097,.06),i===1?white:c,f)
         }
         for(let j of [-1,1]){
            const at=(l,d)=>project(q,y,.353,l*j,d);
            tri(at(.052,.241),at(.146,.078),at(.126,.007),at(0,.18),c,f*.88)
         }
         for(let i=0;i<8;i++)arc(q,y,.34,i*.785,i*.785+.413,.204+u*.5,.251+u*.5,1,c,(1-u)**2)
      }
      for(let a of dust){
         let v=t-a.t,f=v/a.l;
         if(f<0||f>=1)continue;
         let q=a.q,y=a.y+a.vy*v-v*v*9.8,x=(a.warm?.362+.26*q.off:.226)+v*a.vx,z=a.vz*v;
         const m=(u,l)=>project(q,y,x,l,z+u);
         tri(m(-.118,0),m(0,.028),m(.207,0),m(0,-.028),a.warm?gold:alloy,1-f*f)
      }
      mesh.visible=!!n;
      if(!n){tracks.length=dust.length=0;return}
      geometry.setDrawRange(0,n);colors.needsUpdate=positions.needsUpdate=true
   }
   function clear(){mesh.visible=false;tracks.length=dust.length=0;last=null;start=-1;fired=false}
   return {draw,clear}
}

