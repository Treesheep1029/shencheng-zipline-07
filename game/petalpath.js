import {roofMap} from './petalmap';
const {sin,cos,hypot,atan2}=Math;
export const heading=(p,q)=>atan2(q.x-p.x,p.z-q.z);
export const angleBetween=(a,b)=>atan2(sin(b-a),cos(b-a));
export const flatDist=(p,q)=>hypot(p.x-q.x,p.z-q.z);
export const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
function site(id){
   const [x,y,z]=roofMap[id];
   return {id,x,y,z,moored:id>=30000}
}
export function coursePoints(v){
   const path=v.ids.map(site);
   for(const [k,id,sign] of v.branches){
      const side=path[k].extra=site(id);
      side.other=true;side.dir=sign;path[k].dir=-sign
   }
   return path
}
export function petalSocket(g,o){
   if(!o.moored)return g.fly.sockets[o.id];
   return {x:o.x,y:o.y+.185,z:o.z,i:0,j:0,
       block:{x:o.x,h:o.y-.053,z:o.z,w:8,d:8,mooring:true}}
}
export function atBloom(s,point=s.next){
   const k=s.k,q=s.path[k],p=s.here||q;
   if(!point)return null;
   const a=heading(p,point),need=s.v.pattern[k-1],low=need==='l',high=need==='h';
   return {x:p.x+sin(a)*22.6,z:p.z-cos(a)*22.6,y:p.y+(low?6.055:high?8.3:need==='b'?6.15:7.232),
      a,need,low,high,k,other:!!point.other}
}
export function addLetter(s,notice){
   return s.v.branches.findIndex(([k])=>k===notice)
}

