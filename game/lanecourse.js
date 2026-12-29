// Lantern car tracks. Each closed circuit rounds the street corners then
// builds a smooth height envelope over cable bridges and the overhead line.
import {S,bridge,crown,indexSolids} from './topo';
import {roadNear} from './raceway';
const {PI,ceil,cos,sin,abs,max,min,hypot,sqrt,atan2,round,floor}=Math;
export const mascots=[
 {name:'醒狮',tag:'小狮子',line:'灯市线',main:0xef4330,light:0xff8646,base:0x8c1c34,accent:0x42d8c1,css:'#ff9668'},
 {name:'玉兔',tag:'望月',line:'乐园线',main:0xada1f2,light:0xff95be,base:0x522c7d,accent:0xfccb6c,css:'#e8b4ff'},
 {name:'金鳞',tag:'余年',line:'跨江线',main:0xec7431,light:0xffc138,base:0x912344,accent:0x56cfc7,css:'#ffcf78'},
 {name:'青麒',tag:'东风',line:'云端线',main:0x1eaa9c,light:0x3ef9da,base:0x16446e,accent:0xf67955,css:'#68f6dc'}
];
const loops=[
 [[0,3],[0,-1],[2,-1],[2,-3],[5,-3],[5,1],[3,1],[3,4],[0,4]],
 [[3,5],[1,5],[1,8],[0,8],[0,10],[3,10],[3,9],[6,9],[6,6],[3,6]],
 [[0,4],[0,6],[-4,6],[-4,2],[-2,2],[-2,-2],[0,-2]],
 [[6,0],[6,-3],[10,-3],[10,4],[8,4],[8,6],[5,6],[5,2],[7,2],[7,0]]
];
const circ=(d,n)=>(d%n+n)%n;
const angle=(a,b)=>atan2(sin(b-a),cos(b-a));
function roundStreet(track,radius){
 let bits=[],length=0;
 const nodes=track.map(([x,z])=>({x:x*S,z:z*S}));
 let turns=nodes.map((p,i)=>{
     let last=nodes[(i+nodes.length-1)%nodes.length],next=nodes[(i+1)%nodes.length];
     let ax=Math.sign(p.x-last.x),az=Math.sign(p.z-last.z),bx=Math.sign(next.x-p.x),bz=Math.sign(next.z-p.z);
     let turn=ax*bz-az*bx;
     let r=turn?radius:0;
     let a=atan2(ax,-az);
     return {a,x:p.x-ax*r,z:p.z-az*r,X:p.x+bx*r,Z:p.z+bz*r,turn,r,ax,az,bx,bz}
 });
 for(let i=0;i<turns.length;i++){
    let q=turns[i],v=turns[(i+1)%turns.length];
    if(q.turn){
      let l=q.r*PI*.5;
      bits.push({lo:length,hi:length+l,sample:(s,o)=>{
          const u=s/q.r,x=q.r*sin(u),z=q.r*(1-cos(u));
          o.x=q.x+x*q.ax+z*q.bx;o.z=q.z+x*q.az+z*q.bz;
          o.a=q.a+q.turn*u;o.bend=q.turn;return o
      }});length+=l
    }
    let l=hypot(q.X-v.x,q.Z-v.z);
    bits.push({lo:length,hi:length+l,sample:(s,o)=>{
       o.x=q.X+q.bx*s;o.z=q.Z+q.bz*s;
       o.a=atan2(q.bx,-q.bz);o.bend=0;return o
    }});length+=l
 }
 function at(d,o={}){
    let u=circ(d,length);
    let q=bits.find(m=>m.hi>=u)||bits[0];
    return q.sample(u-q.lo,o)
 }
 return {length,at,bits}
}
export function courierWays(solids){
  const near=indexSolids(solids,o=>!o.anchorOnly&&!o.pole&&o.h>.96,8,23);
  const tracks=[];
  function heights(id){
    const street=roundStreet(loops[id],14.64);
    const {length,at}=street,n=ceil(length/2.2),step=length/n;
    const skim=Array.from({length:n},(_,i)=>{
      let p=at(step*i);
      let deck=8.03+1.08*cos(PI*12*i/n);
      // Race asphalt is analytic, outside the general building index.
      // Allow for its 7.4 m lamp posts as well as the rotors below us.
      let road=roadNear(p.x,p.z,14.96);
      if(road)deck=max(deck,road.y+12.039);
      if(bridge(p.z,6))deck=max(deck,crown(p.x)+8.571);
      for(let o of near(p.x,p.z)){
         if(abs(o.x-p.x)>o.w*.5+3.28||abs(o.z-p.z)>o.d*.5+3.28)continue;
         deck=max(deck,o.h+4.94+(o.rail?3.37:0))
      }
      // Intersecting floats pass over one another with enough room for
      // passengers, antlers, an airborne jump and the other vehicle's keel.
      for(let path of tracks)for(let q of path.nodes){
         if(abs(p.x-q.x)>14.7||abs(p.z-q.z)>14.7)continue;
         if((p.x-q.x)**2+(p.z-q.z)**2<207)deck=max(deck,q.y+10.17)
      }
      // A high section for each mascot to show off the night view.
      let sky=i/n;
      let hill=(a,r,h)=>h*max(0,1-((sky-a)/r)**2)**2;
      deck=max(deck,8+hill([.276,.59,.47,.31][id],.12,[16,20,33,31][id])+hill(.84,.086,9));
      return deck
    });
    const floor=skim.map((_,i)=>{
       let y=0;
       for(let j=-92;j<=92;j++){
           let h=skim[circ(i+j,n)];
           y=max(y,h-.288*max(0,abs(j)*step-11))
       }
       return y
    });
    const profile=floor.map((a,i)=>{
       let sum=0,w=0;
       for(let j=-7;j<=7;j++){let f=8-abs(j);sum+=f*floor[circ(i+j,n)];w+=f}
       return sum/w+.09
    });
    function height(d){
       const f=circ(d,length)/step,i=Math.floor(f)%n;
       return profile[i]+(profile[(i+1)%n]-profile[i])*(f-i)
    }
    const prev={},next={};
    function place(d,o={},v=0){
       at(d,o);
       const from=at(d-5.2,prev),to=at(d+5.2,next);
       let rel=angle(from.a,to.a);
       o.turn=rel/10.4;
       o.y=height(d);o.grade=(height(d+.75)-height(d-.75))/1.5;
       o.vx=v*sin(o.a);o.vz=-v*cos(o.a);o.vy=v*o.grade;o.speed=v;
       return o
    }
    return {id,length,at:place,profile,nodes:profile.map((y,i)=>({...at(i*step),y}))}
  }
  for(let i=0;i<loops.length;i++)tracks.push(heights(i));return tracks
}

// Restrict the search to the rear of this particular float. Two streets can
// be neighbors in the map but several hundred metres apart on the route.
export function behind(o,p,limit=208){
  let d=o.distance,r=limit*10,delta;
  let q={};
  for(let v=o.distance-limit;v<o.distance+16;v+=6){
      o.lane.at(v,q);
      let t=hypot(p.x-q.x,p.z-q.z);
      if(t<r){r=t;d=v}
  }
  o.lane.at(d,q);
  let f=(p.x-q.x)*sin(q.a)-(p.z-q.z)*cos(q.a);
  d+=min(6,max(-6,f));o.lane.at(d,q);
  return {x:p.x-q.x,z:p.z-q.z,y:p.y-q.y,start:d,distance:o.distance-d,error:hypot(p.x-q.x,p.z-q.z)}
}
export function tetherPath(h,o,u,lead){
   let a=h.arc;
   if(!a){
       const q=behind(o,h.from,164);
       h.arc=a={ok:q.distance>2&&q.error<29&&q.distance<143,...q,p:{}};
   }
   if(!a.ok)return null;
   let p=o.lane.at(a.start+(o.distance+lead*o.speed-a.start)*u,a.p);
   let r=(1-u)**3;
   p.x+=a.x*r;p.z+=a.z*r;
   p.y+=a.y*(1-u)**1.62+sin(u*PI)*max(3.24,h.peak,3+a.y*.563)+u*.045;
   return p
}
