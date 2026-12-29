import {GATE,lakeDocks,basin} from './county';
import {QUAY,BANK,MID,S,crown,span} from './topo';
const {abs,PI}=Math;
export const launchZ=[-3,0,3,5,7,9].map(v=>S*v);
const names=['灯塔','空港','苏州河口','云岸','邮局','金贸','钟楼','滨江','天际园','制片厂','星轮','老影院'];
export const landings=launchZ.flatMap((z,j)=>[1,-1].map((side,b)=>{
  let index=2*j+b,bank=side>0?QUAY:BANK;
  return {x:bank+side*6.87,y:.16,z,a:-side*PI/2,bank,side,index,id:'slip'+index,kind:'slip',category:'travel',name:names[index]+'船台',detail:true}
}));
for(let [n,e,w,nameA,nameB] of lakeDocks){
  for(let side of [1,-1]){
    let index=landings.length,bank=side>0?e:w;
    landings.push({x:bank+side*6.87,y:.192,z:-n,a:-side*PI/2,bank,side,index,id:'slip'+index,kind:'slip',category:'travel',name:(side>0?nameA:nameB)+'船台',detail:true})
  }
}
export function nearestSlip(x,z){
 if(z<GATE){
    let q=null,best=Infinity;
    for(let i=12;i<landings.length;i++){
       let v=landings[i],d=(x-v.x)**2+(z-v.z)**2;
       if(d<best){q=v;best=d}
    }
    return q
 }
 let j=0;for(let i=1;i<launchZ.length;i++)if(abs(launchZ[j]-z)>abs(launchZ[i]-z))j=i;
 return landings[j*2+(x<MID?1:0)]
}
export function bankAt(x){return x<MID?BANK:QUAY}
export function waterDepth(x,z=0){return z<GATE?basin(x,-z):x<MID?x-BANK:QUAY-x}
export function offshore(x,z){
 return waterDepth(x,z)>0&&(abs(span(z)-z)>9.1||crown(x)>2.72)
}
export const clearance=(z,d=0)=>abs(z-span(z))>13+d?55:abs(z-span(z))<10+d?31:31+(abs(z-span(z))-10-d)*8;
