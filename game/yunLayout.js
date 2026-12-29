// 云海里 | Portals and the eight places along the outside wire. Axes
// in a local block are right (u), up (h), towards the platform (v).
const {PI,sin,cos,atan2,hypot,abs,max}=Math;
export const yunCentre={x:-66,y:311,z:258};
export const skyNames=[
    ['云海里口','报时门','CLOCK GATE',-65,294,459,0,0x087e85],
    ['晒衣天井','雨水弄','RAIN COURT',-218,307,399,-1,0xe8514c],
    ['百声行','留声机','SOUND HOUSE',-294,299,254,-1,0x355da1],
    ['玉兰台','气象所','OBSERVATORY',-225,323,105,2,0x338b66],
    ['云上戏院','戏单廊','CINEMA',-63,334,46,2,0x9e295b],
    ['灯影桥','渡口边','FERRY BRIDGE',95,313,102,1,0xe95922],
    ['放鸢场','燕子巷','KITE YARD',164,299,259,1,0x2f8dac],
    ['明天总站','失物处','TOMORROW',91,318,411,0,0xce3930]
];
export function local(p,x=0,y=0,z=0){
   return {x:p.x+p.c*x+p.s*z,y:p.y+y,z:p.z+p.c*z-p.s*x}
}
export function projectLocal(p,q){
   const x=q.x-p.x,z=q.z-p.z;
   return {x:p.c*x-p.s*z,y:q.y-p.y,z:p.s*x+p.c*z}
}
export const skyBlocks=skyNames.map(([name,alias,en,x,y,z,face,hue],i)=>{
   const yaw=PI*.5*face,s=Math.round(sin(yaw)),c=Math.round(cos(yaw));
   let b={name,alias,en,i,x,y,z,yaw,s,c,hue,w:i?52:60,d:42};
   b.at=(u,v,w)=>local(b,u,v,w);
   b.door=b.at(0,.071,16.37);
   b.foot=b.at(-5.37,.065,11.87);
   b.wire=b.at(0,-.843,22.594);
   return b
});
export const nextSky=(i,d=1)=>skyBlocks[(i+d+8)%8];
export const skyDistance=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export const faceTo=(a,b)=>atan2(b.x-a.x,a.z-b.z);
export function closestSky(p){
    let best=1e6,id=0;
    for(let b of skyBlocks){
       const q=projectLocal(b,p);
       const gap=hypot(max(0,abs(q.x)-b.w*.5),max(0,abs(q.z)-b.d*.5),abs(q.y)*.39);
       if(gap<best){best=gap;id=b.i}
    }
    return skyBlocks[id]
}
// The smaller hung houses make a second, interior route. Every adjacent pair
// of stops has at least two safe perches within the ordinary cable's reach.
export const skySteps=[];
for(let b of skyBlocks){
    let q=nextSky(b.i),l=skyDistance(b,q);
    const count=l>175?3:2;
    const dx=(q.x-b.x)/l,dz=(q.z-b.z)/l;
    for(let j=1;j<=count;j++){
        const t=j/(count+1);
        const inward=18+sin(t*PI)*(12+(b.i%3)*8);
        const x=b.x+(q.x-b.x)*t-dz*inward,z=b.z+(q.z-b.z)*t+dx*inward;
        const y=b.y+(q.y-b.y)*t-4.5+sin(t*PI*(b.i%2?2:3))*8;
        const face=Math.round(atan2(x-yunCentre.x,z-yunCentre.z)/(PI*.5));
        let yaw=face*PI*.5,i=skySteps.length;
        let p={i,link:b.i,t,x,y,z,yaw,c:Math.round(cos(yaw)),s:Math.round(sin(yaw)),hue:b.hue,w:12+i%4*1.9,d:11+i%3*2.136};
        p.at=(u,h,w)=>local(p,u,h,w);
        skySteps.push(p)
    }
}
export function skyShape(solids,block,x,y,z,w,h,d,flags){
   const p=block.at(x,y,z);
   const o={x:p.x,z:p.z,h:p.y+h,bottom:p.y,w:block.c?w:d,d:block.c?d:w,skyLi:true,...flags};
   solids.push(o);
   return o
}
