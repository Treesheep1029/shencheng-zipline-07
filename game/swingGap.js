// Both grapnels measure rope from a hand/harness, while p.y is the sole.
// A line cut straight to the desired radius at the bottom would teleport a
// rider who is still far to one side. Take up only slack available *here*.
export function guardSwing(p,h,floorY,grip,dt){
   const gap=p.y-floorY,height=h.y-grip-floorY;
   if(dt<=0||gap>9||gap<-.15||height<1.95||gap>=height)return;
   const dx=h.x-p.x,dz=h.z-p.z;
   // Round off the approach to the low point even on a shallow cast. The
   // safety arc falls less than a metre over the last 25 m of travel.
   const along=(dx*p.vx+dz*p.vz)/Math.max(8,Math.hypot(p.vx,p.vz));
   const room=Math.min(height-.45,1.26+.72*along*along/(360+along*along));
   const drop=height-Math.min(gap,room),margin=gap-room;
   const radius=Math.sqrt(dx*dx+dz*dz+drop*drop)+.36*Math.max(0,margin)**2;
   if(h.len>radius){
      h.len=radius;
      if(h.long)h.spool=h.paid+radius
   }
   // Brake early on a fast descent. Ease a low catch up to the arc without
   // changing the tangential speed, moving the actor or storing a rebound.
   const approach=margin*(1-Math.exp(-7*dt))/dt;
   const limit=margin>0?Math.min(approach,Math.sqrt(76*margin)):Math.max(-4.2,approach);
   p.vy=Math.max(p.vy,-limit)
}
