import * as T from 'three';
export const axle=.747,tyre=.351;
export const stem=new T.Vector3(0,.95,-.511);
export const axis=new T.Vector3(0,stem.y-tyre,stem.z+axle).normalize();
export const grip=(s)=>new T.Vector3(s*.324,.978,-.327);
export const peg=(s)=>new T.Vector3(.274*s,.362,.185);
export function bikeGear(){
   const bar=new T.Quaternion(),grips=[grip(-1),grip(1)],pegs=[peg(-1),peg(1)];
   const socket={bar,grips,pegs,pace:0,brake:0};
   const local=grips.map(p=>p.clone().sub(stem));
   function step(steer,speed,braking){
      const pace=Math.abs(speed),k=T.MathUtils.smoothstep(pace,3.4,29.8);
      socket.pace=pace;
      socket.brake=braking?Math.min(pace*.129,1):0;
      bar.setFromAxisAngle(axis,-steer*(.283-.157*k));
      for(let i=0;i<2;i++)grips[i].copy(local[i]).applyQuaternion(bar).add(stem);
      return socket
   }
   return {step,socket}
}
