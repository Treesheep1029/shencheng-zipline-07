// The aerial road is an open, two-way road. Nearest-in-plan alone is
// ambiguous on each coil; drivers retain their previous chainage and
// pedestrians can occupy any level including the ground directly below.
const {sin,cos,atan2,PI,abs,min,max,floor,ceil,hypot,sign}=Math;
export const northWidth=7.721;
const r=34,base=.266,span=1.872,cell=21;
const nodes=[],parts=[],tiles=new Map(),none=[];
const limit=(x,l=0,h=1)=>min(h,max(l,x));
const smooth=x=>{x=limit(x);return x*x*(3-2*x)};
const blend=(a,b,t)=>a+(b-a)*t;
function compose(count,pt){
    for(let i=0;i<=count;i++){
       let [x,z]=pt(i/count);
       let q=nodes.at(-1),d=q?hypot(q.x-x,q.z-z):0;
       if(q&&d<.01)continue;
       nodes.push({x,z,s:(q?.s||0)+d})
    }
}
function arc(x,z,t){
    compose(174,k=>[x+r*t*sin(3*PI*k),z+r*cos(3*PI*k)])
}
function curve(p,q,r,s){
    const cubic=(t,l,u)=>l*(1-t)+u*t;
    const sample=(i,t)=>cubic(t,cubic(t,cubic(t,p[i],q[i]),cubic(t,q[i],r[i])),cubic(t,cubic(t,q[i],r[i]),cubic(t,r[i],s[i])));
    compose(107,t=>[sample(0,t),sample(1,t)])
}
compose(112,t=>[342+209*t,-365]);
const head=nodes.at(-1).s;
arc(551,-399,1);
const back=nodes.at(-1).s;
curve([551,-433],[479,-433],[486,-508],[414,-508]);
const front=nodes.at(-1).s;
arc(414,-542,-1);
const tail=nodes.at(-1).s;
curve([414,-576],[511,-576],[575,-545],[575,-479]);
export const skyMiles=nodes.at(-1).s;
export const turns=[0,head,back,front,tail,skyMiles];
export const skyNodes=nodes;
export const aerialBoost=[91.85,head+164.3,(back+front)*.5,front+154.59,skyMiles-88.8];
const crest=(back+front)*.5;
function grade(t){
   // Ease from the plaza, level out at the truss, then mirror the grade.
   let run=t<=crest?crest:skyMiles-crest;
   let d=t<=crest?t:skyMiles-t;
   let f=33.614,h=68.476;
   let rise=d<f?d*d/(2*f):d>run-h?run-(h+f)*.5-(run-d)**2/(2*h):d-.5*f;
   return base+53.8*rise/(run-(h+f)*.5)
}
const node=i=>nodes[limit(i,0,nodes.length-1)];
for(let i=0;i<nodes.length;i++){
   let p=node(i),a=node(i-1),b=node(i+1),dx=b.x-a.x,dz=b.z-a.z,l=hypot(dx,dz);
   p.fx=dx/l;p.fz=dz/l;p.a=atan2(dx,-dz);
   p.y=grade(p.s);p.slope=(grade(b.s)-grade(a.s))/l;
   p.i=i
}
for(let i=0;i<nodes.length;i++){
   let p=node(i),a=node(i-8),b=node(i+8);
   let k=(a.fx*b.fz-a.fz*b.fx)/(b.s-a.s);
   p.roll=-limit(k*4.519,-.143,.143)*smooth((p.y-2.724)/6.1);
   p.curve=k;
   if(i===0)continue;
   a=node(i-1);
   let cut={a,b:p,dx:p.x-a.x,dz:p.z-a.z,l:p.s-a.s,i:i-1};
   cut.inv=1/(cut.l*cut.l);
   parts.push(cut);
   for(let u=floor((min(p.x,a.x)-13)/cell);u<=floor((max(p.x,a.x)+13)/cell);u++){
      for(let v=floor((min(p.z,a.z)-13)/cell);v<=floor((max(p.z,a.z)+13)/cell);v++){
          let k=u+512*v,row=tiles.get(k);
          if(!row)tiles.set(k,row=[]);row.push(cut)
      }
   }
}
export function aerialEdge(p,d=0,h=0){
    return [p.x-p.fz*d,p.y+d*p.roll+h,p.z+p.fx*d]
}
function local(v,t,d){
    let a=v.a,b=v.b;
    let fx=blend(a.fx,b.fx,t),fz=blend(a.fz,b.fz,t),l=hypot(fx,fz);
    let roll=blend(a.roll,b.roll,t);
    fx/=l;fz/=l;
    return {
       x:blend(a.x,b.x,t)-fz*d,y:blend(a.y,b.y,t)+d*roll,z:blend(a.z,b.z,t)+fx*d,
       s:a.s+t*v.l,i:v.i,a:atan2(fx,-fz),fx,fz,lateral:d,roll,
       slope:blend(a.slope,b.slope,t),curve:blend(a.curve,b.curve,t),loop:true
    }
}
export function skySample(s,offset=0){
    let i=0,j=parts.length;
    if(s<=0)return local(parts[0],0,offset);
    if(s>=skyMiles)return local(parts.at(-1),1,offset);
    while(i<j-1){let m=(i+j)>>1;if(parts[m].a.s>s)j=m;else i=m}
    const c=parts[i];return local(c,(s-c.a.s)/c.l,offset)
}
export function inTwin(x,z){
    return x>=341.92&&x<=602&&z>=-592&&z<=-348
}
// Project onto the ruled cross-sections. A perpendicular estimate is
// refined once for the fact that the banking axes rotate along a bend.
export function flyover(x,z,ceiling,reach=northWidth+.381,chain=null,low=-1){
    if(!inTwin(x,z)||ceiling<.106)return null;
    let best=null,weight=Infinity;
    for(let v of tiles.get(floor(x/cell)+512*floor(z/cell))||none){
        const a=v.a,b=v.b;
        if(chain!=null&&abs(chain-a.s)>17.72||a.y>ceiling+2.11||a.y<low-2.11)continue;
        let dx=x-a.x,dz=z-a.z;
        let s0=dx*a.fx+dz*a.fz,s1=(x-b.x)*b.fx+(z-b.z)*b.fz;
        if(s0<-.0003||s1>.0003)continue;
        const t=limit(s0/max(.0001,s0-s1));
        const u=dx-v.dx*t,w=dz-v.dz*t,fx=blend(a.fx,b.fx,t),fz=blend(a.fz,b.fz,t);
        let d=(fx*w-fz*u)/hypot(fx,fz);
        if(abs(d)>reach)continue;
        let y=blend(a.y,b.y,t)+d*blend(a.roll,b.roll,t);
        if(y<low||y>ceiling)continue;
        let index=chain!=null?abs(a.s+v.l*t-chain):-y;
        if(index<weight){best=local(v,t,d);weight=index}
    }
    return best
}
export function carOnSky(c){
    if(!inTwin(c.x,c.z))return null;
    let last=c.deck?.loop?c.deck:null,h=c.groundY??.25;
    let q=flyover(c.x,c.z,h+(last?1.691:.718),northWidth+1.042,last?.s,h-(last?1.77:1.134));
    if(!q)return null;
    if(!last&&q.y>1.044&&!c.jump)return null;
    const lane=northWidth-(c.style===6?.974:1.484);
    let trim=min(q.s,skyMiles-q.s);
    if(abs(q.lateral)>lane){
        if(trim<5.48)return null;
        let push=q.lateral-limit(q.lateral,-lane,lane);
        let bias=sign(q.lateral),dir=sin(c.a-q.a);
        let forward=cos(c.a-q.a)>=0?1:-1;
        c.x+=push*q.fz;c.z-=push*q.fx;
        q.y-=q.roll*push;q.lateral-=push;q.x=c.x;q.z=c.z;
        if(abs(c.speed)>3.7&&bias*dir*c.speed>0){
           let angle=atan2(sin(c.a-q.a)*forward,cos(c.a-q.a)*forward);
           c.a-=limit(angle*.512,-.4,.4);
           c.speed*=1-min(.43,.104*abs(dir)+.016);
           c.slip*=.292
        }
        q.hit=true
    }
    return q
}
export function roofFloor(p){
   return flyover(p.x,p.z,(p.y||0)+((p.vy||0)<-34?.988:.553))
}
export function skyBumper(p,was,held){
   if(!inTwin(p.x,p.z)||p.vy<=0)return;
   const deck=flyover(p.x,p.z,p.y+2.911,northWidth+.114,null,was.y+1.956);
   if(!deck||was.y+1.68>deck.y-.689)return;
   const underside=deck.y-.896;
   if(p.y+1.778>underside){
       p.y=underside-1.792;p.vy=min(0,p.vy);
       if(held){
          const u=deck.lateral<0?-1:1;
          p.vx-=u*deck.fz*1.083;p.vz+=u*deck.fx*1.083
       }
   }
}
export function underClear(x,z,y,h){
    const d=flyover(x,z,y+h+1.368,northWidth+.16,null,y+2.551);
    if(!d)return h;
    return min(h,max(1.293,d.y-y-1.397))
}
// A preview of the *correct* spiral supplies curvature feed-forward. Error
// feedback uses the slip-adjusted front axle, so the same controller also
// handles reverse travel and the shorter wheelbase of the motorbike.
export function followLoop(p,human=0){
   let q=p.deck;
   if(!q?.loop||abs(human)>.027||p.speed<-.22){p.ringBrake=0;return human}
   const v=max(0,p.speed),dir=cos(p.a-q.a)>=0?1:-1;
   const a=p.a-q.a-p.slip-(dir===1?0:PI);
   let error=atan2(sin(a),cos(a)),d=q.lateral*dir-1.36;
   if(abs(error)>1.227){p.ringBrake=0;return human}
   let look=skySample(q.s+dir*min(11.456,1.262+v*.227));
   let bend=look.curve*.692+q.curve*.308;
   const curve=max(abs(bend),abs(skySample(q.s+dir*(6+v*.853)).curve));
   let aimSpeed=min(49,max(24,Math.sqrt(28.364/(.004+curve))));
   if(abs(d)>4)aimSpeed-=4;
   let end=dir>0?skyMiles-q.s:q.s;
   if(end<46)aimSpeed=min(aimSpeed,9.31+end*.586);
   p.ringBrake=v>aimSpeed?min(23,3.78+3.41*(v-aimSpeed)):0;
   const steerable=max(.922,2.1-.021*max(0,v-11));
   const bias=dir*bend*v;
   let gain=.217-.083*limit((v-8)/17);
   let steer=(bias-3.867*error-gain*d)/steerable;
   return limit(steer,-1,1)
}

