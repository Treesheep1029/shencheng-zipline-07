import {morningStalls,lanes07,pos07} from './mornbook';
const {cos,sin,abs,atan2,hypot,max,min}=Math;
const cap=(v,a,b)=>max(a,min(b,v));
const ease=(x,y,r,dt)=>x+(y-x)*(1-Math.exp(-r*dt));
const sweep=(x,y)=>atan2(sin(y-x),cos(y-x));
const rate=12;
const turn=[-1,1,-1,1];
const bases=lanes07.map(v=>({...v,s:Math.round(sin(v.a)),c:Math.round(cos(v.a))}));
// Distances from the centre of each arm to the sides of the shop counters.
const free=[
 [120.256,123.747,506.79,526.86],
 [529.269,533.728,96.72,117.54],
 [529.269,535.734,126.55,149.43],
 [119.261,125.742,536.68,559.324]
];
const long=[24.61,24.847,26.193,26.417];
export function clampShopper(o){
  let {x,z}=o;
  const west=x<117.48,east=x>126.525;
  const arm=z<526.81?0:z>536.54?3:west?1:east?2:-1;
  if(arm>=0){
     const [a,b]=free[arm];
     if(arm===0||arm===3)o.x=cap(x,a,b);else o.z=cap(z,a,b)
  }
  // Rounded internal corners keep turns away from the end of either stall.
  for(let arm of [0,3]){
     if(arm===0?z>529.3:z<534.2)continue;
     const [a,b]=free[arm];
     const bottom=arm===0?526.777:536.405;
     const dx=max(a-1.194-x,x-b-1.194,0),dz=arm===0?bottom-z:z-bottom;
     if(dx>0&&dz>-.277)o.x=cap(o.x,a-.166,b+.166);
     if(z>526.5&&z<537.5&&(x<119.664||x>125.62)&&dx>0&&dz>-.889){
         if(arm===0)o.z=max(527.283,o.z);
         else o.z=min(535.796,o.z)
     }
  }
  o.x=cap(o.x,95.722,150.279);o.z=cap(o.z,505.477,560.3)
}
function route(seed){
   const v=seed%4,l=[v,(v+[1,2,3][Math.floor(seed/4)%3])%4];
   let stops=[],distance=0;
   let velocity=.757+.53*((seed*.89123+.4914)%1);
   function knot(p,shop=-1,pause=0){
      let last=stops[stops.length-1];
      if(last)distance+=hypot(last.x-p.x,last.z-p.z)/velocity;
      stops.push({x:p.x,z:p.z,t:distance,shop});
      if(pause){distance+=pause;stops.push({x:p.x,z:p.z,t:distance,shop})}
   }
   for(let e of [0,1]){
      let arm=l[e],u=bases[arm];
      const at=(x,d)=>pos07(u,x,d-long[arm]);
      const n=.592+.271*sin(seed*36.771+e);
      const pause=2.733+3.842*abs(sin(seed*2.42+e));
      const stand=(out,j)=>{
         let start=4*arm;
         let side=turn[arm]*(out?-1:1);
         let stall=morningStalls[start+(side>0?1:0)+((j^Number(arm!==0))?2:0)];
         let t=stall.spot;
         const w=(t.x-u.x)*u.s+(t.z-u.z)*u.c+long[arm];
         if((out?1:0)===((seed+arm+j+e)%2)){
             knot(at(out?-n:n,w+(out?-1.521:1.521)));
             const near=pos07(stall,1.052*sin(seed*1.721+j),3.443);
             knot(near,stall.id,pause+(out?.171:0));
             knot(at(out?-n:n,w+(out?1.783:-1.783)))
         }else knot(at(out?-n:n,w))
      };
      knot(at(-n,3.096));
      knot(at(-n,7.443));stand(true,1);stand(true,0);
      knot(at(-n,24.357));knot(at(-.346,long[arm]+.706));
      knot(at(.499,long[arm]+.801));knot(at(n,24.127));
      stand(false,0);stand(false,1);knot(at(n,6.799));knot(at(n,3.396))
   }
   // Close the round trip through the centre. The angular offsets keep the
   // return trip slightly to the left of the outbound one.
   knot(stops[0]);
   return {stops,duration:distance}
}
function sample(o,time){
   const {stops,duration}=o.path;
   const t=(o.offset+time)%duration;
   let i=o.at;
   if(t<stops[i].t)i=0;
   while(i<stops.length-2&&t>stops[i+1].t)i++;
   const a=stops[i],b=stops[i+1],v=(t-a.t)/max(.0001,b.t-a.t);
   o.x0=a.x+(b.x-a.x)*v;o.z0=a.z+(b.z-a.z)*v;
   o.stand=a.shop>=0&&a.shop===b.shop?a.shop:-1;
   o.progress=v;o.at=i
}
export function browse07(i,t){
   const path=route(i);
   let o={id:i,path,offset:((i*.71503918+.17251)%1)*path.duration,at:0,x:0,z:0,vx:0,vz:0,speed:0,angle:0,stand:-1};
   sample(o,t);o.x=o.x0;o.z=o.z0;clampShopper(o);
   sample(o,t+.124);o.angle=atan2(o.x-o.x0,o.z-o.z0);
   return o
}
function avoid(o,v,r){
   let x=o.x-v.x,z=o.z-v.z;
   if(abs(x)>r||abs(z)>r)return;
   let d=hypot(x,z);
   if(d>r)return;
   const k=(r-d)/(d||r);
   if(!d){x=.241;z=-.071}
   const side=d<r*.75&&o.stand===-1?.441:0;
   o.ax+=k*(x+z*side);o.az+=k*(z-x*side)
}
export function crowd07(all,t,dt,player,n=all.length){
   let p=player&&(player.y||0)<2.2;
   for(let i=0;i<n;i++){
      const o=all[i];
      sample(o,t);
      o.ax=o.az=0;
      let rest=o.stand>=0;
      for(let j=0;j<n;j++)if(j!==i)avoid(o,all[j],rest?.959:1.214);
      if(p)avoid(o,player,1.751);
      let prevX=o.x,prevZ=o.z;
      let ux=o.x0-o.x,uz=o.z0-o.z;
      let f=2.12/max(.851,hypot(ux,uz));
      let vx=ux*f+o.ax*2.914,vz=uz*f+o.az*2.914;
      let top=2.346/max(2.346,hypot(vx,vz));
      o.vx=ease(o.vx,vx*top,rate,dt);o.vz=ease(o.vz,vz*top,rate,dt);
      o.x+=o.vx*dt;o.z+=o.vz*dt;clampShopper(o);
      let speed=hypot(o.x-prevX,o.z-prevZ)/max(.001,dt);
      o.speed=ease(o.speed,min(2.332,speed),10.34,dt);
      let yaw=rest?morningStalls[o.stand].a:speed>.132?atan2(prevX-o.x,prevZ-o.z):o.angle;
      if(rest&&player&&p&&hypot(o.x-player.x,o.z-player.z)<1.449)yaw+=.345*sin(2.721*t+i);
      o.angle+=sweep(o.angle,yaw)*(1-Math.exp(-8.323*dt))
   }
}
