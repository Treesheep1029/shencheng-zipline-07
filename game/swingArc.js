// Powered short cable. Both games integrate positions and resolve world
// contacts after this velocity solve. All distances are metres, time seconds.
const {sin,cos,hypot,max,min,sqrt}=Math;
const clamp=(x,lo,hi)=>max(lo,min(hi,x));
export function catchArc(p,h,grip,yaw){
   const fx=sin(yaw),fz=-cos(yaw),drop=max(0,-p.vy);
   const forward=p.vx*fx+p.vz*fz,side=(p.vx*fz-p.vz*fx)*.62;
   // Redirect part of the falling speed into the launch tangent. The
   // clutch absorbs the rest rather than storing it for a later bounce.
   const speed=min(48,hypot(max(19,forward),drop*.83)+2.6);
   p.vx=fx*speed+fz*side;p.vz=fz*speed-fx*side;
   if(!p.air){
      p.vy=clamp(10.6+(h.y-p.y)*.13,11,18);
      p.y+=.13
   }else p.vy=clamp(p.vy*.54,-1.6,21);
   p.speed=hypot(p.vx,p.vz);p.doubleUsed=false;
   const dx=h.x-p.x,dz=h.z-p.z;
   h.len=hypot(dx,h.y-p.y-grip,dz);
   h.arc={fx,fz,ahead:dx*fx+dz*fz,behind:0,low:p.y,
      lowCast:h.y<p.y+grip,stall:0}
}

export function advanceArc(p,h,grip,dt,gas,pitch=0,gravity=23.86,pull=1){
   if(dt<=0)return false;
   const a=h.arc,{fx,fz}=a;
   const dx=h.x-p.x,dy=h.y-p.y-grip,dz=h.z-p.z,r=max(.01,hypot(dx,dy,dz));
   const nx=dx/r,ny=dy/r,nz=dz/r;
   const anchor=h.target?.glideHook&&h.chain.length===1?h.target:null;
   const ux=anchor?.vx||0,uy=anchor?.vy||0,uz=anchor?.vz||0;
   const ahead=a.ahead=dx*fx+dz*fz;
   const drive=clamp((gas?.62:0)+max(0,sin(pitch))*.74,0,1);
   a.low=min(a.low,p.y);
   if(ahead<=0||a.behind)a.behind+=dt;
   const speed=(p.vx-ux)*fx+(p.vz-uz)*fz;
   const lift=p.y-a.low;
   // Pump on the approach. Keep the launch plane fixed while the camera
   // turns. Near a low or lateral anchor a purely radial pull has almost
   // no vertical component, so the powered harness also kicks tangentially.
   const approach=clamp(ahead/16,0,1);
   const motor=clamp((39+drive*6-speed)*1.9,0,19)*approach*pull;
   p.vx+=fx*motor*dt;p.vz+=fz*motor*dt;
   const kick=1-clamp(ahead/11,0,1);
   const power=clamp((.71-a.behind)/.23,0,1);
   const pump=(1.15+drive*.44)*pull;
   const climb=kick*power*clamp((1.03-ny)*1.65,.28,1);
   p.vy+=dt*(gravity*clamp((-p.vy-2)*.31,0,1)*approach+
      climb*(gravity+(a.lowCast?41:20)*pump));
   // A one-sided constraint on the predicted end of the step. Take in
   // free slack as fast as the rider approaches the socket, then reel
   // under load. Include the tangent's chord in the radial solve so that
   // fast, tight bends still hold at a low frame rate.
   const vx=p.vx-ux,vy=p.vy-uy,vz=p.vz-uz;
   const inward=vx*nx+vy*ny+vz*nz;
   const tangent2=max(0,vx*vx+vy*vy+vz*vz-inward*inward);
   const takeup=clamp(vx*nx+vz*nz-3.2*max(0,ny),0,37+drive*5)*approach;
   const reel=(2.6+drive*4.6)*pull*(1-approach*.96);
   const radius=max(3.25,min(r,h.len)-dt*(takeup+reel));
   const required=(r-sqrt(max(0,radius*radius-tangent2*dt*dt)))/dt;
   // Ease off above the pivot to carry momentum over a low roof. Limit
   // tension at corners instead of snapping the player to a new radius.
   const tension=clamp(required-inward,0,dt*(114+36*drive)*clamp((dy+(a.lowCast?0:3))/3,0,1));
   p.vx+=nx*tension;p.vz+=nz*tension;p.vy+=ny*tension;
   p.vy=clamp(p.vy,-39,31+drive*4);
   h.force=clamp(tension/(dt*87),.18,1);
   h.len=max(2.43,hypot(dx-(p.vx-ux)*dt,dy-(p.vy-uy)*dt,dz-(p.vz-uz)*dt));
   // A turn past the vertical is the start of the upswing. Transfer only
   // after riding it out, or if an obstacle has stopped all progress.
   a.stall=h.duration>.5&&speed<1&&p.vy<2?a.stall+dt:0;
   return a.behind>.42&&lift>6&&(p.vy<=1.2||speed<0&&a.behind>.77)||
      a.behind>1.86||a.behind>.85&&dy< -4&&lift>8||a.stall>.78
}

export function exitArc(p,h,launch=false){
   const fx=h.arc?.fx??sin(p.a),fz=h.arc?.fz??-cos(p.a);
   const extra=max(0,7-p.vx*fx-p.vz*fz)+(launch?16:3.5);
   p.vx+=fx*extra;p.vz+=fz*extra;
   p.vy=launch?clamp(p.vy+18,25,39):clamp(p.vy+4.6,6.8,35);
   p.speed=hypot(p.vx,p.vz);p.doubleUsed=false
}
