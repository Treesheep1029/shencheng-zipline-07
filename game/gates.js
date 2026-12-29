// Physical centre and facing shared by graphics, guide and scoring.
const {min,max,sin,cos,hypot,atan2}=Math;
export function gateAt(o,j,k=o.index){
  const a=o.points[k-1]||o.start,b=o.points[k],c=o.points[k+1]||b;
  let l=max(.1,hypot(b.x-a.x,b.z-a.z)),l2=max(.1,hypot(c.x-b.x,c.z-b.z));
  let x=(b.x-a.x)/l+(c.x-b.x)/l2,z=(b.z-a.z)/l+(c.z-b.z)/l2;
  if(hypot(x,z)<.2){x=b.x-a.x;z=b.z-a.z}
  let angle=atan2(x,-z),nx=sin(angle),nz=-cos(angle);
  let radius=j.kind==='lift'?10.6:max(10,min(21,(j.r||20)*.686));
  return {angle,nx,nz,radius}
}
export function gateHeight(pt,j,y){
  if(!j.openY||j.relay)return pt.y;
  if(j.custom)return y+1+min(7.9,max(-7.9,(pt.y-y-1)*.18));
  return pt.y+min(151.6,max(-15,(y+1-pt.y)*.76))
}
export function through(p,j,o,assist){
  const b=o.points[o.index];
  if(!b)return 0;
  const {nx,nz,radius}=gateAt(o,j);
  let x=p.x-b.x,z=p.z-b.z,dy=p.y+1-gateHeight(b,j,p.y);
  let depth=x*nx+z*nz,side=x*nz-z*nx;
  const forgiving=assist?1.81:j.guide?1.38:1.195;
  let valid=hypot(x,z)<radius*forgiving;
  if(!valid||Math.abs(depth)>Math.max(1.25,Math.min(3.6,p.speed*.049)))return 0;
  if(!j.openY&&Math.abs(p.y-b.y)>(j.yBand||j.r)*(assist?1.52:1))return 0;
  return p.air&&hypot(side,dy)<radius*.495?2:1
}
