import * as T from 'three';
import {Batch,flat} from './scenery';
import {style} from './look';
const {PI,sin,cos,min,max,pow,abs,sign}=Math;
export const tau=PI*2,sides=[-1,1];
export const ink=0x111224,coal=0x1c2030,basalt=0x313546,pewter=0x52576a,steel=0x878da0,chrome=0xc3d4de,day=0xfff4da,
   tangerine=0xff7133,amber=0xffaa36,brass=0xd88832,blue=0x51ecfe,ice=0xaeedff,red=0xff2435,oxide=0x861627;
export const motorMetal=style(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x4f536b,shininess:57}),'car');
export const motorLight=style(flat.clone(),'carLight');
export const tailLight=()=>style(flat.clone(),'carLight');
export const cap=(x,l=0,r=1)=>min(r,max(l,x));
export const mix=(a,b,u)=>a.map((p,i)=>p+u*(b[i]-p));
export const blend=(a,b,u)=>new T.Color(a).lerp(new T.Color(b),u);
export const cut=(c,f)=>new T.Color(c).multiplyScalar(f);
export const point=(b,p,q,r,c,n=6,d=r)=>b.rod(...p,...q,r,d,c,n);
export const pipe=(b,pts,r,c,n=6)=>{
   for(let i=1;i<pts.length;i++)point(b,pts[i-1],pts[i],Array.isArray(r)?r[i-1]:r,c,n,Array.isArray(r)?r[i]:r)
};
export function bevel(b,pts,t,c,edge=coal){
   const mid=pts.reduce((a,v)=>a.map((q,i)=>q+v[i]/pts.length),[0,0,0]);
   const under=pts.map(v=>v.map((q,i)=>q+t[i]));
   for(let i=0;i<pts.length;i++){
      let j=(i+1)%pts.length;
      b.face(mid,pts[i],pts[j],null,c);
      b.face(pts[i],under[i],under[j],pts[j],Array.isArray(edge)?edge[i%edge.length]:edge)
   }
}
export function band(b,p,q,color){
   for(let i=1;i<p.length;i++)b.face(p[i-1],q[i-1],q[i],p[i],Array.isArray(color)?color[(i-1)%color.length]:color)
}
export function strip(b,rows,col){
   for(let i=1;i<rows.length;i++)band(b,rows[i-1],rows[i],typeof col==='function'?col(i-1):col)
}
export function rim(b,x,y,z,r1,r2,c,n=36,a=0,arc=tau){
   const at=(t,r)=>[x,y+r*cos(t),z+r*sin(t)];
   for(let i=0;i<n;i++){
      const t=a+i*arc/n,s=a+(i+1)*arc/n;
      b.face(at(t,r1),at(s,r1),at(s,r2),at(t,r2),Array.isArray(c)?c[i%c.length]:c)
   }
}
export function roll(b,row,n=36,y=0,z=0){
   for(let i=1;i<row.length;i++){
      const [x,r]=row[i-1],[u,w,c]=row[i];
      const p=t=>[x,y+r*cos(t),z+r*sin(t)];
      const q=t=>[u,y+w*cos(t),z+w*sin(t)];
      for(let j=0;j<n;j++){
         const t=tau*j/n,a=tau*(j+1)/n;
         b.face(p(t),p(a),q(a),q(t),Array.isArray(c)?c[j%c.length]:c)
      }
   }
}
// Longitudinal sections [z, y bottom, y top, half-width, taper, x, bank].
// A rounded rectangle profile is shared between the tank, seat, helmet and cowl.
const squash=(x,k)=>sign(x)*pow(abs(x),k);
export function loft(b,sections,c,n=16,exponent=.744){
   const hoops=sections.map(([z,lo,hi,w,taper=0,x=0,bank=0])=>Array.from({length:n+1},(_,i)=>{
      let a=tau*i/n,l=squash(sin(a),exponent),h=squash(cos(a),exponent);
      return [x+w*l*(1+h*taper),(lo+hi)*.5+(hi-lo)*.5*h+bank*l,z]
   }));
   for(let i=1;i<hoops.length;i++)for(let j=0;j<n;j++){
      const p=hoops[i-1],q=hoops[i];
      b.face(p[j],p[j+1],q[j+1],q[j],typeof c==='function'?c(i-1,j):c)
   }
   for(let i of [0,hoops.length-1]){
      const ring=hoops[i],center=mix(ring[0],n%2?mix(ring[(n-1)/2],ring[(n+1)/2],.5):ring[n/2],.5);
      const tone=typeof c==='function'?c(i?i-1:0,1):c;
      for(let j=0;j<n;j++)b.face(center,ring[j],ring[j+1],null,tone)
   }
   return hoops
}
export function spline(pieces,n=3){
   const out=[];
   for(let i=0;i<pieces.length-1;i++){
      const a=pieces[max(0,i-1)],b=pieces[i],c=pieces[i+1],d=pieces[min(i+2,pieces.length-1)];
      for(let j=0;j<n;j++){
         let t=j/n;
         out.push(b.map((v,k)=>v+t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k])))*.5))
      }
   }
   out.push(pieces[pieces.length-1]);return out
}
export function grouped(){
    return {shell:new Batch(),parts:new Batch(),lamps:new Batch(),glass:new Batch(),stops:new Batch()}
}
export function metal(b,material=motorMetal,shadow=true){
   return b.mesh(material,shadow)
}

// Split a convex patch at scalar isolines. Each resulting patch is painted
// once. This keeps pinstripes flush on compound curves even at grazing angles.
export function intarsia(b,pts,field,stops,base){
   let row=pts.map(p=>[p,field(p)]);
   const fill=(q,tone)=>{
      for(let j=2;j<q.length;j++)b.face(q[0][0],q[j-1][0],q[j][0],null,tone)
   };
   for(let [edge,tone] of stops){
      if(row.length<3)return;
      const near=[],far=[];
      let [p,u]=row[row.length-1];
      for(let v of row){
         const [pos,k]=v;
         if((u<edge)!==(k<edge)){
            const l=[mix(p,pos,(edge-u)/(k-u)),edge];
            near.push(l);far.push(l)
         }
         (k<edge?near:far).push(v);
         p=pos;u=k
      }
      fill(near,tone);row=far
   }
   fill(row,base)
}
