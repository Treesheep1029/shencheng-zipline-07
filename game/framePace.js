// Only the follow camera borrows time from a hitch. Movement, control holds,
// collision substeps, film cues and the FPS estimator use the original clock.
export function cameraClock(){
   let frame=0,debt=0;
   return function advance(dt){
      if(!frame||dt<=0||dt>.08){frame=dt;debt=0;return dt}
      const prior=frame;
      frame+=(dt-prior)*.19;
      // Cap the backlog to one nominal frame. Repay it in small increments.
      const held=Math.min(Math.max(0,prior-debt),Math.max(0,dt-prior*1.25)*.67);
      const release=held?0:Math.min(debt,prior*.14);
      debt+=held-release;
      return dt-held+release
   }
}
