// Reuse the flight preview. Project the candidate into the camera's local
// frame using the inverse unit quaternion. Classic updates matrixWorld later.
export function focused(cam,point,active=false){
   if(!point)return false;
   const p=cam.position,q=cam.quaternion,m=cam.projectionMatrix.elements;
   const x=point.x-p.x,y=point.y-p.y,z=point.z-p.z;
   const tx=2*(q.z*y-q.y*z),ty=2*(q.x*z-q.z*x),tz=2*(q.y*x-q.x*y);
   const depth=-(z+q.w*tz+q.y*tx-q.x*ty);
   if(depth<=cam.near||depth>=cam.far)return false;
   const u=m[0]*(x+q.w*tx+q.z*ty-q.y*tz)/depth-m[8];
   const v=m[5]*(y+q.w*ty+q.x*tz-q.z*tx)/depth-m[9];
   // A circle around screen centre with a wider release radius avoids
   // flicker as the moving socket crosses the acquisition boundary.
   const r=(active?.36:.28)*Math.min(1,cam.aspect);
   return u*u*cam.aspect*cam.aspect+v*v<r*r
}

// Read-only chase lens. The caller already low-passes the FOV with real
// elapsed time, so return a target rather than filtering the same cue twice.
export function cameraMotion(){
   let airborne=false,wall=false,vertical=0,speed=0,pulse=0,age=0,dash=0;
   const lens={degrees:0,rise:0,reset,step};
   function reset(){
      airborne=wall=false;
      vertical=speed=pulse=age=dash=lens.degrees=lens.rise=0
   }
   function step(p,dt,soft,shake=true,classicBoost=false){
      if(soft||dt>.15){reset();return}
      const attached=!!(p.wallGrip||p.wallRun),vy=p.vy||0,v=Math.abs(p.speed);
      const kick=wall&&!attached&&p.air&&!p.hooked&&vy>9;
      if(!shake)pulse=0;
      else if(airborne&&!p.air&&vertical< -5&&!wall){
         pulse=Math.min(.172,(-vertical-5)*.009);age=0
      }else if(kick){pulse=.119;age=0}
      if(pulse){
         age+=dt;
         if(age>.52)pulse=0
      }
      // Downward compression, one small return and then rest. This offsets
      // only the boom, before collision clipping. Never move the aim vector.
      lens.rise=pulse?-pulse*Math.sin(20*age)*Math.exp(-12*age):0;
      // The classic game exposes no dash timer. Detect the applied velocity
      // impulse so holding Shift against a wall won't keep widening the lens.
      if(!p.air||attached)dash=0;
      else if(classicBoost&&v-speed>6)dash=.34;
      else dash=Math.max(0,dash-dt);
      const swing=p.hooked?Math.min(1,Math.max(0,(v-13)/32)+Math.max(0,vy)/27):0;
      const launch=Math.min(1,Math.max(dash,p.swingLaunch||0,p.burst||0)*11);
      const jump=Math.min(1,(p.airKick||0)*5);
      lens.degrees=p.air&&!attached?Math.max(5.2*swing,6.4*launch,2.25*jump):0;
      airborne=!!p.air;wall=attached;vertical=vy;speed=v
   }
   return lens
}
