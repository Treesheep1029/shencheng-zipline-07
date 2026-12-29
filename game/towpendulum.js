// Driven spherical pendulum. Tangential energy comes from wing strokes,
// a change of line length and the relative acceleration of the flying pivot.
// Metres and seconds, using the same high gravity as the courier's free fall.
const {sin,cos,min,max,abs,exp}=Math;
const clamp=(x,a,b)=>max(a,min(b,x));
const approach=(a,b,k,dt)=>b+(a-b)*exp(-k*dt);
export const gravity=53.2;
export const windup=.829,returnTime=.712;
export const trim=x=>(x=clamp(x,0,1),x*x*(3-2*x));
export function newWingLine(){
   return {l:12.74,theta:-.923,omega:0,bank:0,roll:0,age:0,paid:0,pumping:0,
      kick:0,tempo:0,hot:false,grace:0,forward:0,across:0,rise:0,speed:0,vertical:0,stroke:0,loops:0,
      paused:false,phase:'cast',winch:0,fired:false}
}
export function cycleWing(w,dt,want,turn,brake,rush,acc){
   w.age+=dt;w.kick=max(0,w.kick-dt);
   if(w.phase==='cast'){
      w.paid=trim(w.age/windup);
      if(w.age>=windup)w.phase='swing'
   }else if(w.phase==='catch'){
      w.winch=min(1,w.winch+dt/returnTime);
      w.paid=1-trim(w.winch)
   }
   const launch=w.paid;
   const target=12.74-want*2.99+(brake?3.467:0)-rush*1.415;
   const old=w.l,goal=clamp(target,8.477,16.6);
   if(w.phase!=='catch')w.l=approach(w.l,goal,2.133*launch,dt);
   const lean=clamp(-turn*.489-w.omega*.051,-.586,.586)*launch;
   w.roll+=dt*((lean-w.bank)*15.714-5.461*w.roll);
   w.bank=clamp(w.bank+dt*w.roll,-.832,.832);
   if(w.phase==='swing'||w.age>windup*.747){
      // L² dθ/dt is conserved through the winch, before gravity and the
      // pendulum motor add their separate torques. The escapement damps
      // near the desired amplitude, even when holding the pump button.
      const drag=exp(-dt*.081);
      w.omega*=drag*clamp(old*old/(w.l*w.l),.959,1.042);
      const a=w.theta,b=w.omega;
      const wanted=brake?.754:.982+.093*want+.078*rush+.145*w.kick;
      const energy=cos(wanted)-cos(a)+.5*w.l*b*b/gravity;
      const motor=clamp(-energy*2.93+.111,-1.97,1.517)*b;
      const lift=(w.kick>.146||rush>.73)&&b>0?.767:0;
      const start=trim((w.age/windup-.746)*3.94);
      const tangential=-gravity*sin(a)*cos(w.bank)-clamp(acc,-31,22)*cos(a)*.29;
      w.omega=clamp(b+dt*(tangential/w.l+motor+lift)*start,-2.857,2.965);
      w.theta=clamp(a+w.omega*dt,-1.263,1.301);
      if(abs(w.theta)>=1.26&&w.theta*w.omega>0)w.omega*=-.16;
   }
   const f=sin(w.theta),g=cos(w.theta),h=cos(w.bank),j=sin(w.bank);
   const dL=(w.l-old)/dt;
   w.forward=f*w.l;w.across=j*g*w.l;w.rise=w.l*(1-g*h);
   w.speed=g*w.omega*w.l+f*dL;
   w.vertical=w.l*(f*h*w.omega+j*g*w.roll)+(1-g*h)*dL;
   const arc=1-abs(w.theta-.239)/.369;
   w.tempo=clamp(arc,0,1)*trim((w.omega-.138)*1.429);
   const hot=w.phase==='swing'&&arc>=0&&w.omega>.647;
   w.fired=hot&&!w.hot;
   if(w.fired){w.loops++;w.stroke=1}
   // Leave the visible target tied to the real arc. One brief tail on
   // release accommodates a frame of display and touch input latency.
   w.grace=hot?.089:w.phase==='swing'&&w.omega>0?max(0,w.grace-dt):0;
   w.hot=hot;w.stroke=max(0,w.stroke-dt*2.58);
   return w
}
export function exitImpulse(w,base,blend){
   const perfect=w.hot||w.grace>0;
   const angle=perfect?1:.25;
   const available=clamp(blend,0,1);
   const drive=max(0,w.speed)*available*min(1,w.paid*1.44);
   const kick=perfect?10.36:w.tempo*5.27;
   const flat=clamp(base+drive*.866+kick,9,71);
   const vertical=clamp(9.3+angle*7.55+w.vertical*.757+w.tempo*4.991,6,29.71);
   return {flat,vertical,perfect}
}
