import {S,surface,isNode} from './topo';
import {routes} from './busbook';
const {PI,sin,cos,abs,max}=Math;
const track=5.84,radius=6.45,trim=radius+track,arc=radius*PI/2;
export const around=(s,len)=>((s%len)+len)%len;
export const ahead=(a,b,len)=>((b-a)%len+len)%len;
export const spot=(p,x,f,y=0)=>({x:p.x+cos(p.a)*x+sin(p.a)*f,z:p.z+sin(p.a)*x-cos(p.a)*f,y:p.y+y+(p.grade||0)*f,a:p.a});
export function laneAtStop(p,x,f,y=.118){
    let q=spot(p,x-track,f);
    q.y=y;return q
}
function chart(route){
 const [i,j,u,v]=route.bounds,corners=[[i,j],[u,j],[u,v],[i,v],[i,j]];
 const edges=[],lights=[],cornersAt=[],crossings=[];
 let start=0;
 for(let k=0;k<4;k++){
   let [x,z]=corners[k],[xx,zz]=corners[k+1];
   const dx=Math.sign(xx-x),dz=Math.sign(zz-z),a=(k+1)*PI/2;
   let cells=abs(xx-x)+abs(zz-z),l=cells*S-2*trim;
   let edge={x:x*S+dx*trim-dz*track,z:z*S+dz*trim+dx*track,l,start,a,dx,dz,side:k};
   edge.cx=edge.x+dx*l-dz*radius;edge.cz=edge.z+dz*l+dx*radius;
   edges.push(edge);
   for(let n=1;n<cells;n++){
      let m=x+dx*n,h=z+dz*n;
      if(!isNode(m,h))continue;
      let hit={x:m*S,z:h*S,key:m+h*128,s:start+n*S-trim,h:!!dx,delay:2*(m+h)+330,signal:(m+h)%2===0,side:k};
      crossings.push(hit);if(hit.signal)lights.push(hit)
   }
   cornersAt.push({x:xx*S,z:zz*S,key:xx+zz*128,s:start+l+arc*.5,turn:true,side:k});
   start+=l+arc
 }
 let line={...route,length:start,edges,lights,corners:cornersAt,nodes:crossings.concat(cornersAt).sort((a,b)=>a.s-b.s)};
 line.stops=route.stations.map(([k,j,name],id)=>{
    let e=edges[k],off=k===1?4.73:k===3?.33:k===2?6.09:6.48;
    let s=e.start+(j*S+off-(e.dx?e.x:e.z))*(e.dx||e.dz);
    let p=sampleCoach(line,s),stop=laneAtStop(p,11.71,0);
    return {...stop,id,key:route.index*6+id,name,line:route.index,side:k,s,p,door:laneAtStop(p,10.13,3.55)}
 });
 return line
}
export function sampleCoach(line,s){
  s=around(s,line.length);
  const t=line.edges,b=s>=t[2].start?(s>=t[3].start?t[3]:t[2]):s>=t[1].start?t[1]:t[0];
  let u=s-b.start,bend=max(0,u-b.l),a=b.a+bend/radius;
  let x=bend?b.cx-cos(a)*radius:b.x+b.dx*u;
  let z=bend?b.cz-sin(a)*radius:b.z+b.dz*u;
  let p={x,z,a,s,bend:bend>0,side:b.side,grade:0,pitch:0};
  p.y=surface(p);
  if(x>-149&&x<-15&&b.dx){
      let south=surface({x:x-b.dx*2.962,z}),north=surface({x:x+b.dx*2.962,z});
      p.grade=(north-south)/5.924;
      p.pitch=Math.atan(p.grade);p.y=max(p.y-.064,(south+north)*.5)
  }
  return p
}
export const lines=routes.map(chart);
export const platforms=lines.flatMap(r=>r.stops);
export function stationAt(x,z,margin=0){
   for(let o of platforms){
     if(abs(o.x-x)>(o.side%2?1.39:3.47)+margin||abs(o.z-z)>(o.side%2?3.47:1.39)+margin)continue;
     return o
   }
}
export function onBusLane(x,z){
  return lines.some(line=>line.edges.some(e=>{
     let along=(x-e.x)*e.dx+(z-e.z)*e.dz;
     return along>=-4&&along<e.l+4&&abs((x-e.x)*e.dz-(z-e.z)*e.dx)<2.46
  }))
}
export function runningLight(node,t){
   if(!node.signal)return true;
   let phase=(t+node.delay)%16;
   return node.h?phase>=8&&phase<14.37:phase<6.37
}
