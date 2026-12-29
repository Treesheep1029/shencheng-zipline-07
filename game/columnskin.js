// Section of the twelve-sided drum used by the glass office towers.
// The structure still has a compact footprint in the street index. At
// height y the curtain wall tapers from R to .898 R, with a wider cap.
const {PI,cos,sin,abs,hypot,min,max,atan2,floor,SQRT1_2}=Math;
const sector=PI/6,apothem=cos(sector/2);
const normals=Array.from({length:12},(_,i)=>[cos((i+.5)*sector),sin((i+.5)*sector)]);
export const roundPost=o=>(o.w/1.68*.94*apothem+.067)*SQRT1_2;
export function drumGap(o,x,y,z){
   const r=o.w/1.68,d=hypot(x-o.x,z-o.z);
   if(d>r+1.5)return d-r;
   const a=atan2(z-o.z,x-o.x),diff=a-(floor(a/sector)+.5)*sector;
   const along=max(0,min(1,(y-o.bottom)/(o.h-o.bottom)));
   const rim=y>o.h-2.11?.94:1-.102*along;
   return d-r*rim*apothem/cos(diff)
}
// Clip against the 12 tilted planes. The thin roof ring is treated as
// a separate prism so a camera skimming the shoulder sees the right rim.
function clip(o,p,x,y,z,pad,lid){
   let a=0,b=1;
   const lo=lid?o.h-1.01:o.bottom,hi=o.h;
   if(abs(y)<1e-7){
      if(p.y<lo-pad||p.y>hi+pad)return Infinity
   }else{
      let l=(lo-pad-p.y)/y,h=(hi+pad-p.y)/y;
      a=max(0,min(l,h));b=min(1,max(l,h));if(b<a)return Infinity
   }
   const r=o.w/1.68*apothem,taper=lid?0:r*.102/(hi-lo);
   const radius=r*(lid?.94:1)+pad-(p.y-lo)*taper;
   for(let k=0;k<12;k++){
      const n=normals[k];
      const offset=radius-(p.x-o.x)*n[0]-(p.z-o.z)*n[1];
      const vel=x*n[0]+z*n[1]+y*taper;
      if(abs(vel)<1e-7){if(offset<0)return Infinity;continue}
      if(vel<0)a=max(a,offset/vel);else b=min(b,offset/vel);
      if(b<a)return Infinity
   }
   return a
}
export function clipDrum(o,p,x,y,z,pad){
   const side=clip(o,p,x,y,z,pad,false);
   if(max(p.y,p.y+y)<o.h-1.01-pad)return side;
   return min(side,clip(o,p,x,y,z,pad,true))
}

// The cable can run along a tapered mullion, the roof edge or the lip
// beneath it. The shortest two spans touch an edge where their components
// along the edge cancel. The two tangent points need not be vertices.
const ribs=Array.from({length:12},(_,k)=>[cos(k*sector),sin(k*sector)]);
const distance=(p,q)=>hypot(p.x-q.x,p.y-q.y,p.z-q.z);
function contact(o,a,b,u,v){
   const span=distance(u,v);
   const x=(v.x-u.x)/span,y=(v.y-u.y)/span,z=(v.z-u.z)/span;
   const along=p=>(p.x-u.x)*x+(p.y-u.y)*y+(p.z-u.z)*z;
   const from=along(a),to=along(b);
   const height=(p,d)=>hypot(p.x-u.x-x*d,p.y-u.y-y*d,p.z-u.z-z*d);
   const left=height(a,from),right=height(b,to);
   const f=max(0,min(span,(from*right+to*left)/max(.000001,left+right)));
   return {x:u.x+x*f,y:u.y+y*f,z:u.z+z*f,box:o}
}
export function aroundDrum(o,a,b){
   const r=o.w/1.68,pad=.079,lo=max(.16,o.bottom-pad),hi=o.h+pad,neck=o.h-1.01-pad;
   const clear=(p,q)=>clipDrum(o,p,q.x-p.x,q.y-p.y,q.z-p.z,-.016)>=1;
   const ring=(h,d)=>ribs.map(([x,z])=>({x:o.x+x*d,y:h,z:o.z+z*d,box:o}));
   const foot=ring(lo,r+pad),crown=ring(hi,r*.94+pad),lip=ring(neck,r*.94+pad);
   const cut=ring(neck,r*(1-.102*(neck-o.bottom)/(o.h-o.bottom))+pad);
   const low=min(a.y,b.y),high=max(a.y,b.y);
   let best=Infinity,route;
   function single(u,v){
      const k=contact(o,a,b,u,v),price=distance(a,k)+distance(k,b);
      if(price<best&&clear(a,k)&&clear(b,k)){best=price;route=[k]}
   }
   for(let i=0;i<12;i++){
      const j=(i+1)%12;
      if(low<neck)single(foot[i],cut[i]);
      if(high>neck-2.74){
         single(crown[i],crown[j]);single(lip[i],lip[j]);single(lip[i],crown[i])
      }
      if(low<lo+2.74)single(foot[i],foot[j])
   }
   if(route)return route;
   // A tight cut across multiple flats may need more than one contact.
   // Trace both ways around the perimeter, then relax the contact heights.
   const far=ring(hi,r+pad);
   for(let i=0;i<12;i++)for(let dir of [-1,1]){
      const path=[];
      for(let n=0;n<6;n++){
         const k=(i+dir*n+12)%12;
         const last=path.at(-1)||a;
         const v=contact(o,last,b,foot[k],far[k]);
         if(!clear(last,v))break;
         path.push(v);
         if(!clear(b,v))continue;
         for(let t=n;t>=0;t--){
            let j=(i+dir*t+12)%12;
            const l=path[t-1]||a,q=path[t+1]||b;
            const p=contact(o,l,q,foot[j],far[j]);
            if(clear(l,p)&&clear(p,q))path[t]=p
         }
         let d=distance(path[n],b);
         for(let k=0;k<=n;k++)d+=distance(path[k-1]||a,path[k]);
         if(d<best){best=d;route=path}
         break
      }
   }
   return route
}
