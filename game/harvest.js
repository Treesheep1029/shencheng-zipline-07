import {barnYard,cottageDetail} from './threshing';
import {random} from './scenery';
import {hillside} from './estuary';
import {laneAt} from './backroad';
import {countryHome,hopper,catwalk} from './farmhouse';
import {laneSlabs,post} from './veranda';
import {beam} from './tillage';
const {sin,cos,PI,abs,min,max,hypot,round,ceil}=Math;
const row=[
 [358,1446,13,11,0,20,1,2],
 [380,1440,18,12,0,39,2,2],
 [401,1444,14,11,0,32,0,1],
 [423,1444,15,10,0,35,4,2],
 [295,1427,15,11,2,23,3,2],
 [277,1429,13,11,2,33,5,2],
 [259,1430,16,11,2,38,4,1],
 [318,1495,20,11,0,null,1,2],
 [277,1403,16,13,1,36,0,1],
 [150,1161,16,12,0,46,0,2],
 [173,1161,19,13,0,40,4,2],
 [199,1161,16,11,0,29,2,2],
 [105,1165,17,10,0,32,0,1],
 [125,1165,15,10,0,33,4,2],
 [98,1186,14,11,3,null,1,2],
 [431,1160,17,11,0,37,5,2],
 [409,1160,17,11,0,39,1,2],
 [101,1406,12,10,2,38,4,1],
 [136,1384,18,11,2,null,5,2],
 [366,1275,16,11,3,36,0,1],
 [374,1633,16,11,0,38,1,2],
 [346,1625,16,10,0,39,2,1],
 [194,1541,14,10,2,36,5,1],
 [-435,1325,15,11,1,22,2,2],
 [-431,1347,15,12,1,34,4,1],
 [-411,1362,17,11,1,38,0,2],
 [-401,1272,17,11,3,21,1,2],
 [-98,1396,11,9,2,38,1,1],
 [-122,1394,15,10,2,41,2,2],
 [-210,1402,15,10,2,34,4,2],
 [-220,1541,15,11,2,null,0,1],
 [-91,1540,12,11,2,38,1,2],
 [-474,684,17,11,1,39,2,2],
 [-426,838,17,10,3,40,4,2],
 [-412,1168,12,11,3,19,5,1],
 [-410,1186,13,11,3,22,1,2]
];
const towers=[
 [283,1503,5.7,24,false,36,0xe95d45],
 [268,1503,5.7,24,false,null,0xe95d45],
 [253,1503,5.7,24,false,null,0xe95d45],
 [291,1522,4.1,34,true,23,0x345c9c],
 [287,1380,4.97,24.56,true,20,0x3f9ca7],
 [148,1185,4.35,33,true,46,0xc54631],
 [377,1183,4.7,26,false,37,0x327c98],
 [391,1183,4.7,26,false,37,0x327c98],
 [103,1376,4.5,33,true,38,0x418c6b],
 [374,1240,5.54,23,false,36,0x318777],
 [379,1653,4.42,35,true,39,0xe87042],
 [198,1524,4.11,26,true,null,0xf3a645],
 [-414,1339,3.83,19,true,21,0xfb7c45],
 [-227,1401,3.87,22,true,21,0xff8762],
 [-432,1152,3.92,23,true,19,0xd44037]
];
function path(art,house,d){
    let {x,y,z,o}=house,[a,,b]=o.xyz(0,0,d*.5+.643),road=laneAt(a,b);
    let dx=a-x,dz=b-z,span=hypot(dx,dz);
    dx/=span;dz/=span;
    let edge=road&&((road.x-a)*dx+(road.z-b)*dz)/road.gap>.592;
    let gap=road?.margin??16,reach=min(max(1.56,gap-1.23),edge?7.831:5.7);
    let low=hillside(a+dx*reach,b+dz*reach);
    let count=max(1,ceil((y-low)/.332)),length=min(reach,count*.61+.694);
    const k=art.layer(x,z,'clinker',361);
    let x1=a+dx*length,z1=b+dz*length;
    let h1=hillside(x1,z1);
    for(let i=0;i<count;i++){
       let h=y+(h1-y)*i/count;
       let t=length*i/count,p=t+length/count;
       let l=a+dx*t,f=b+dz*t,u=a+dx*p,v=b+dz*p;
       beam(k,l,h-.578,f,u,h-.578,v,3.025,.578,i%2?0xdbc6ae:0xc6b399);
       art.solid((l+u)*.5,(f+v)*.5,abs(dx)*length/count+abs(dz)*3.025,abs(dz)*length/count+abs(dx)*3.025,h,h-.588,{stairs:true,detail:true})
    }
    let tx=road&&edge?road.x+(a-road.x)*(road.gap-gap+.57)/road.gap:a+dx*reach;
    let tz=road&&edge?road.z+(b-road.z)*(road.gap-gap+.57)/road.gap:b+dz*reach;
    laneSlabs(art,x1,z1,tx,tz,2.973,0xbda990,0x988179,.058);
    let total=hypot(tx-a,tz-b);
    for(let i=0;i<=total;i+=1.311)art.growth.mow(a+(tx-a)*i/total,b+(tz-b)*i/total,1.624,1.624);
    for(let u of [-1,1]){
       let l=a+dx*1.972+dz*u*3.36,p=b+dz*1.972-dx*u*3.36;
       post(art,l,hillside(l,p),p,.75)
    }
}
export function harvest(art){
   let r=random(8299);
   for(let [x,n,w,d,a,id,style,floors] of row){
      let house=countryHome(art,x,-n,w,d,a*PI*.5,id,style,floors);
      path(art,house,d);
      cottageDetail(art,house,w,d,style,r)
   }
   let bins=towers.map(([x,n,r,h,tank,id,c])=>hopper(art,x,-n,r,h,tank,id,c));
   for(let [a,b] of [[0,1],[1,2],[0,3],[6,7]])catwalk(art,bins[a],bins[b]);
   barnYard(art)
}
