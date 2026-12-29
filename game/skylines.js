import * as T from 'three';
import {indexSolids} from './topo';
const {PI,cos,sin,atan2,hypot,min,max,ceil,round,floor,abs}=Math;
const journeys=[
  ['一江两岸','跟着江面上的光点换道。越过红色矮栏，学会第一招翻板。',18.84,0,'cloudride',0x65ffe4,0xffbe38,
   [[-42,38,468],[-35,31,278],[-49,42,177],[-67,24,80],[-124,35,73],[-136,47,183],[-118,83,303],[-110,37,471],[-131,19,612],[-93,18,711],[-39,22,628]]],
  ['园林折纸','纸鸢把花灯串成一条线。紫色横梁要压低身子才能通过。',20.4,0,'paper',0xff85c6,0xffc258,
   [[167,34,76],[101,44,-42],[143,31,-232],[243,23,-269],[357,33,-237],[403,36,-172],[361,39,-104],[268,36,-56],[248,49,31],[283,53,132],[235,46,185]]],
  ['海风速递','穿过港湾塔吊，再俯冲到摩天轮附近。注意连续的高低门。',6.08,0,'cloudride',0x6bcdff,0xff7d51,
   [[480,48,485],[666,66,527],[831,41,667],[838,25,823],[711,35,862],[524,20,815],[378,30,717],[280,44,777],[90,56,773],[23,66,652],[125,39,544],[291,30,520]]],
  ['星港重力','星轨从天文馆上空掠过，在电台边急转。看到闪电图标就能补满脉冲。',21.47,0,'chase',0xb598ff,0x5bffed,
   [[574,79,246],[589,43,111],[520,65,13],[477,39,-138],[546,31,-285],[710,38,-244],[837,47,-193],[787,58,-43],[676,46,-37],[679,63,71],[814,39,129],[867,46,248],[810,62,332],[679,39,382]]],
  ['云层冲浪','从金融城向北飞，在机场看清降落灯，再沿港口返回新城。',17.94,.19,'cloudride',0xff9c3b,0xff4e78,
   [[-298,112,394],[-341,105,239],[-331,68,66],[-372,38,-65],[-318,18,-192],[-206,41,-132],[-166,73,51],[-206,133,133],[-232,111,242],[-179,94,391],[-229,49,522],[-337,48,577],[-415,66,452],[-396,82,354]]],
  ['零点的弧光','横穿双桥和整座城市的超长夜航。保持连击冲刺金牌。',22.36,.42,'speed',0x61ffb0,0xff7392,
   [[18,39,372],[31,45,175],[-98,42,119],[-161,68,-47],[-237,42,-238],[-401,72,-278],[-463,86,-16],[-416,105,168],[-264,151,336],[-308,54,535],[-406,44,717],[-309,29,842],[-114,36,789],[63,41,839],[245,36,706],[532,52,654],[805,65,562],[864,44,367],[810,57,164],[706,69,208],[593,64,249],[491,58,115],[389,71,91],[332,53,187],[415,54,372],[257,47,498],[95,43,522]]]
];
export const lines=journeys.map(([name,desc,hour,rain,music,light,second,path],line)=>{
 let [x,y,z]=path[0],[nx,,nz]=path[1],a=atan2(nx-x,z-nz);
 return {name,desc,hour,rain,music,light,second,path,line,origin:[x,y,z,a]}
});
const thresholds=[[4550,3060,1560],[4240,2790,1420],[8180,5320,2840],[8500,5520,2850],[9400,5840,3330],[24600,16600,9260]];
export const boardRaces=lines.map(({name,desc,hour,rain,music,line,origin})=>({
   id:'rail'+(line+1),name,desc,hour,rain,music,line,origin,kind:'rail',move:'rail',group:'skyline',
   metric:'points',reward:475+132*line,medals:thresholds[line],target:thresholds[line][2],
   hint:'W 出发，A / D 切换轨道。红栏跳起，紫门俯身，金环对准。空中按 B 翻板。'
}));
export const names=['','光环','跳跃','俯身','换道','充能','翻板'];
export const markers=[0,0xffda48,0xff594e,0xdd6aff,0x6ffcfb,0x62ff9e,0xffa62e];
export const laneWidth=3.14;
// The authored horizontal line is sampled every 2.15 m. A compact upper envelope
// over all solid roofs lifts the rails and the chase camera clear of roofs. We
// resample for uniform arc length before evaluating steering, gates and jumps.
export function networkFor(solids){
  const cache=[];
  const near=indexSolids(solids,o=>!o.anchorOnly&&o.h>=7,19,44);
  const make=(id)=>{
    if(cache[id])return cache[id];
    const data=lines[id];
    let spline=new T.CatmullRomCurve3(data.path.map(a=>new T.Vector3(...a)),true,'centripetal');
    spline.arcLengthDivisions=data.path.length*91;
    let n=ceil(spline.getLength()/2.15);
    const arr=spline.getSpacedPoints(n);arr.pop();
    let floors=[],heights=[];
    for(let p of arr){
       let y=0;
       for(let q of near(p.x,p.z))if(abs(q.x-p.x)<q.w*.5+7.49&&abs(q.z-p.z)<q.d*.5+7.49)y=max(y,q.h+(q.rail?9.6:5.25));
       floors.push(y);heights.push(max(p.y,y))
    }
    for(let r=0;r<2;r++){
       for(let i=0;i<n;i++)heights[i]=max(heights[i],heights[(i+n-1)%n]-.974);
       for(let i=n-1;i>=0;i--)heights[i]=max(heights[i],heights[(i+1)%n]-.937)
    }
    for(let i=0;i<n;i++){
       let y=0;
       for(let j=-14;j<=14;j++)y+=heights[(i+n+j)%n]*(15-abs(j))/225;
       arr[i].y=max(y+3.94,floors[i]+.42)
    }
    let cum=[0];for(let i=1;i<=n;i++)cum.push(cum[i-1]+arr[i%n].distanceTo(arr[i-1]));
    const len=cum[n],stride=len/n;
    let nodes=[],k=1;
    for(let i=0;i<n;i++){
       let s=i*stride;
       while(cum[k]<s)k++;
       let p=arr[k-1].clone().lerp(arr[k%n],(s-cum[k-1])/(cum[k]-cum[k-1]));
       nodes.push(p)
    }
    const frame=Array.from({length:n},(_,i)=>{
       let a=nodes[(i-3+n)%n],b=nodes[(i+3)%n];
       return {a:atan2(b.x-a.x,a.z-b.z),pitch:atan2(b.y-a.y,hypot(b.x-a.x,b.z-a.z))}
    });
    const angle=(a,b,t=1)=>a+atan2(sin(b-a),cos(b-a))*t;
    for(let i=0;i<n;i++){
       const a=frame[(i+n-9)%n].a,b=frame[(i+9)%n].a;
       frame[i].bank=clamp(atan2(sin(b-a),cos(b-a))*.346,-.31,.31);
       frame[i].slope=frame[i].pitch
    }
    function at(s,side=0,out={}){
      let t=((s%len)+len)%len/stride,i=Math.min(n-1,floor(t)),j=(i+1)%n,w=t-i;
      let a=nodes[i],b=nodes[j],u=frame[i],v=frame[j],r=angle(u.a,v.a,w);
      const l=lerp(u.bank,v.bank,w),offset=side*laneWidth;
      out.x=lerp(a.x,b.x,w)+offset*cos(r)*cos(l);
      out.y=lerp(a.y,b.y,w)-offset*sin(l);
      out.z=lerp(a.z,b.z,w)+offset*sin(r)*cos(l);
      out.a=r;out.bank=l;out.slope=lerp(u.pitch,v.pitch,w);
      return out
    }
    let line={id,data,nodes,frame,len,n,stride,at,phrases:patterns(id,len)};
    cache[id]=line;return line
  };
  function nearest(p,skip=-1){
     let best=null,minD=Infinity;
     for(let id of [0,1,2,3,4,5]){
        if(id===skip)continue;
        let data=lines[id],box=data.path;
        if(!box.some(([x,y,z])=>hypot(p.x-x,p.z-z)<minD+384))continue;
        let graph=make(id);
        for(let i=0;i<graph.n;i+=4){
           let q=graph.nodes[i],d=hypot(p.x-q.x,p.y-q.y,p.z-q.z);
           if(d<minD){minD=d;best={line:graph,s:i*graph.stride,d}}
        }
     }
     return best
  }
  return {get:make,nearest}
}
const clamp=(x,a,b)=>min(b,max(x,a)),lerp=(a,b,t)=>a+(b-a)*t;
function patterns(id,len){
 let list=[],seq=[
    [1,1,2,1,4,1,2,5,1,4,2,6,1,2,1,5],
    [1,1,3,1,2,3,5,4,6,2,3,1,4,5],
    [1,2,4,6,1,3,5,2,4,6,3,1,5],
    [1,4,2,1,3,4,6,5,1,2,6,3,4,5],
    [1,3,1,2,4,6,1,4,5,6,3,2,1,1,5],
    [1,2,1,4,3,4,6,1,5,3,2,3,1,1,6,5]
 ][id];
 let n=floor((len-91)/[62,62,61.5,58,55,55][id]),lane=0;
 for(let i=0;i<n;i++){
    let type=seq[i%seq.length],pos=75+(len-102)*i/n;
    let sign=sin(i*3.126+id*1.76)+.77*sin(i*2.01+2.61);
    let next=i===0?0:lane+(sign>0?1:-1);
    if(next>1||next<-1)next=0;
    if(id>2&&i%7===6)next=lane===0?1:-lane;
    if(i>0&&(type===2||type===3||type===6)&&i%3!==0&&id<2)next=lane;
    lane=next;
    list.push({s:pos,lane,type,id:i})
 }
 return list
}
