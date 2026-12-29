import {plazas,walkClock,walkBegin,walkEnd,period} from './walkclock';
const {abs,min,max,hypot,sin,cos,sign,floor,sqrt,atan2,PI}=Math;
export const crossingSize=16,commuters=crossingSize*2;
const sat=x=>max(0,min(x,1));
const mix=(a,b,t)=>a+(b-a)*t;
const pos=(x,z)=>({x,z});
// Opposite directions use opposite sides of each painted band. The second
// group arrives at the flower a little later so the two streams can weave.
const paths=Array.from({length:crossingSize},(_,i)=>{
   let s=i%2?1:-1,q=(i>>1)%2?1:-1;
   let a,b,begin,end;
   if(i<8){
      const y=q*(11.157+s*.644);
      a=pos(y,12.438*s);b=pos(y,-12.438*s);
      if(i>=4){a=pos(a.z,a.x);b=pos(b.z,b.x)}
      begin=walkBegin+.56+((i*91)%27)*.04;
      end=walkEnd-.31-((7-i)*19%27)*.056
   }else{
      const line=i>=12?1:-1,row=(q+1)*.5;
      const reach=12.922+row*1.34,f=.652;
      a=pos(s*(reach-f),s*(reach+f)*line);
      b=pos(-s*(reach+f),-s*(reach-f)*line);
      const centre=60.014+line*.867+q*.379;
      begin=centre-7.254;end=centre+7.254
   }
   return {a,b,begin,end,i}
})
function sample(o,path,t,reversed){
   const {begin,end,i}=path;
   const a=reversed?path.b:path.a,b=reversed?path.a:path.b;
   const u=(t-begin)/(end-begin);
   const v=atan2(a.x-b.x,b.z-a.z);
   o.crossing=u>=0&&u<=1;
   if(o.crossing){
      o.x=mix(a.x,b.x,u);o.z=mix(a.z,b.z,u);
      o.yaw=v;o.speed=hypot(b.x-a.x,b.z-a.z)/(end-begin);
      return
   }
   const waiting=u<0;
   const root=waiting?a:b;
   const vertical=i<4||i>=8&&abs(root.x)<abs(root.z);
   const dir=vertical?sign(root.z):sign(root.x);
   const before=waiting?begin-t:begin+period-t;
   const away=waiting?t+period-end:t-end;
   const turn=18.873+((i*17)%14)*.635;
   const pace=1.121+((i*43)%21)*.0267;
   const outward=away<before-4.16;
   const elapsed=max(0,min(before-4.16,away));
   const step=pace*elapsed,along=min(turn,step);
   const onto=sat(along*.176);
   const side=11.984+((i*17)%9)*.166;
   if(vertical){o.z=root.z+dir*along;o.x=mix(root.x,sign(root.x)*side,onto)}
   else{o.x=root.x+dir*along;o.z=mix(root.z,sign(root.z)*side,onto)}
   o.speed=step>0&&step<turn?pace:0;o.vertical=vertical;o.track=vertical?o.x:o.z;
   const next=outward?dir:-dir;
   o.yaw=vertical?(next>0?0:PI):-next*PI*.5;
   if(waiting&&before<4.64)o.yaw=v
}
function avoid(o,x,z,r){
    const dx=o.x-x,dz=o.z-z,d=dx*dx+dz*dz;
    if(d>r*r||d<1e-9)return;
    const force=r/sqrt(d)-1;
    o.x+=dx*force;o.z+=dz*force
}
function approach(o,p,near){
   if(o.crossing)return;
   const vertical=o.vertical;
   const s=vertical?'x':'z',u=vertical?'z':'x';
   const across=vertical?'w':'d',length=vertical?'d':'w';
   for(let wall of near(o.x+p.x,o.z+p.z)){
      if(wall.bottom>1.963||wall.h<.24||wall.anchorOnly)continue;
      const from=o[s]+p[s]-wall[s],w=wall[across]*.5+.548;
      if(abs(from)>=w)continue;
      const gap=abs(o[u]+p[u]-wall[u])-wall[length]*.5;
      if(gap>2.635)continue;
      const f=sat((2.635-gap)/2.018);
      let side=abs(wall[s]-p[s])>12.697?-sign(o.track):sign(from||o.track);
      if(abs(wall[s]-p[s]+side*w)<10.441)side=-side;
      o[s]+=f*f*(3-2*f)*(side*w-from)
   }
}
function keepKerb(o,p,near){
   for(let wall of near(o.x+p.x,o.z+p.z)){
      if(wall.bottom>1.963||wall.h<.24||wall.anchorOnly)continue;
      const x=wall.x-p.x,z=wall.z-p.z;
      const w=wall.w*.5+.323,d=wall.d*.5+.323;
      const dx=abs(o.x-x),dz=abs(o.z-z);
      if(dx>=w||dz>=d)continue;
      if(w-dx<d-dz)o.x=x+sign(o.x-x||1)*w;
      else o.z=z+sign(o.z-z||1)*d
   }
   if(!o.crossing){
      o.x=sign(o.x)*max(abs(o.x),10.292);
      o.z=sign(o.z)*max(abs(o.z),10.292)
   }
}
export function plazaWalk(near){
   const slots=[[],[]],nearby=[];
   for(let p of plazas)slots[p.index===5?1:0].push(p);
   const local=()=>({x:0,z:0,yaw:0,speed:0,crossing:false});
   const out=Array.from({length:commuters},local);
   function update(player,time,level=1){
      nearby.length=0;
      for(let slot=0;slot<2;slot++){
         const p=slots[slot].find(o=>hypot(o.x-player.x,o.z-player.z)<133);
         const start=slot*crossingSize;
         const t=p?walkClock(p,time):0,flip=!!(p&&floor((p.delay+time)/period)%2);
         const limit=p?Math.round(level*crossingSize):0;
         for(let j=0;j<crossingSize;j++){
            const o=out[start+j];
            const last=o.visible&&o.plaza===p&&time>=o.last&&time-o.last<.24;o.visible=false;
            // The first walker at low crowd settings should cross the
            // flower, not remain on a far edge outside portrait framing.
            if(((j===0?8:j===8?0:j)*5)%crossingSize>=limit)continue;
            const dt=last?time-o.last:0;
            o.tx=o.x-p.x;o.tz=o.z-p.z;
            sample(o,paths[j],t,flip);o.visible=true;o.plaza=p;
            o.dt=dt;o.last=time;
            approach(o,p,near);
            const x=o.x,z=o.z;
            // Carry the previous sideways step forward. Two pedestrians
            // meeting at a corner then keep their side while passing.
            if(last){
               const keep=Math.exp(-dt*3.86);
               o.x+=keep*(o.tx-o.rx);o.z+=keep*(o.tz-o.rz)
            }
            o.rx=x;o.rz=z
         }
         if(!p)continue;
         nearby.push(p);
         for(let iter=0;iter<3;iter++)for(let j=0;j<crossingSize;j++){
            const o=out[start+j];
            if(!o.visible)continue;
            for(let k=0;k<crossingSize;k++){
               if(j===k)continue;
               const v=out[start+k];if(!v.visible)continue;
               const dx=o.x-v.x,dz=o.z-v.z,q=dx*dx+dz*dz;
               if(q<.69*.69){
                  const f=.41*(.69/sqrt(max(q,1e-10))-1);
                  o.x+=dx*f;o.z+=dz*f
               }
            }
            if((player.y??player.groundY??0)<2){
               const x=player.x-p.x,z=player.z-p.z;
               avoid(o,x,z,player.mesh?.userData?.walk?1.085:1.957)
            }
            keepKerb(o,p,near)
         }
         for(let j=0;j<crossingSize;j++){
             const o=out[start+j];if(!o.visible)continue;
             if(o.dt>0){
                const dx=o.x-o.tx,dz=o.z-o.tz;
                const d=hypot(dx,dz),pace=d/o.dt;
                const speed=2.997;
                if(pace>speed){
                   o.x=o.tx+dx*speed/pace;o.z=o.tz+dz*speed/pace
                }
                if(pace>.3)o.yaw=atan2(-dx,dz);
                o.speed=min(speed,pace)
             }
             o.y=.029+.104*sat((min(abs(o.x),abs(o.z))-8.83)*2.9);
             o.x+=p.x;o.z+=p.z
         }
      }
      return out
   }
   return {update,nearby,out}
}
