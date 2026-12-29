const {min,max,abs}=Math;
export function roofArc(rise,t){
   return rise*(1-t)*(1-.363*t)
}
export function crest(s,x,z){
   let q=s.ridge;
   if(!q)return s.h;
   const dx=abs(x-s.x),dz=abs(z-s.z);
   const u=q.twist?dz:dx,v=q.twist?dx:dz;
   const cap=min(1,max(0,(u-q.a+1.85)/1.85)),f=min(1,v/q.b);
   return s.h-q.rise+roofArc(q.rise,f)+q.curl*cap*f*f
}
// Refine the slab test for a pitched roof. The incident side and the
// ridge are tested explicitly so a grazing line cannot skip the peak.
export function graze(o,p,dx,dy,dz,a,b,r){
  if(p.y+dy*a<=crest(o,p.x+dx*a,p.z+dz*a)+r)return a;
  const q=o.ridge,slope=q.twist?dx:dz;
  let ridge=abs(slope)<.0001?b:((q.twist?o.x-p.x:o.z-p.z)/slope);
  let far=ridge>a&&ridge<b&&p.y+dy*ridge<=o.h+r?ridge:b;
  if(p.y+dy*far>crest(o,p.x+dx*far,p.z+dz*far)+r+.003)return Infinity;
  for(let k=0;k<7;k++){
     let m=(a+far)*.5;
     if(p.y+dy*m<=crest(o,p.x+dx*m,p.z+dz*m)+r)far=m;else a=m
  }
  return far
}

