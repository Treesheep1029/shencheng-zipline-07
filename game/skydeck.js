import {relative,positionAt} from './sailplan';
const {max,min,abs,hypot,cos,sin,PI,sign}=Math;
export const shape=[
 [-41.61,.12],[-39.87,2.61],[-36.84,5.635],[-32.626,8.157],[-28.042,9.317],
 [-20.281,10.525],[-16,11.365],[-12,11.774],[-7.505,11.96],[0,12.1],
 [7.505,11.96],[12,11.774],[16,11.365],[22,10.858],[26,10.614],
 [29.051,10.05],[31.931,8.956],[34.878,6.788],[36.884,3.94],[37.664,.08]
];
export const colorsS={ink:0x171832,night:0x213354,marine:0x154357,sea:0x187681,foam:0x8beed8,sun:0xffb948,
   cream:0xffe9bb,bone:0xfff7db,wood:0x985741,oak:0x754247,peach:0xf68b63,rose:0xe33b4a,dark:0x762038,
   red:0xb51d37,brass:0xca8147,glint:0xffd793,bronze:0x774a41,light:0xffd892,white:0xfff2c6,cyan:0x51fffa};
export const booths=[
  {x:-7.976,z:10.73,side:-1,c:0xe74739,roof:0x953843,name:'海上花店',tag:'花房',vendor:0},
  {x:7.976,z:10.73,side:1,c:0x268589,roof:0x234864,name:'星光相馆',tag:'留影',vendor:15},
  {x:-8.27,z:0,side:-1,c:0x304573,roof:0x1e2a4c,name:'长脚书铺',tag:'印刷',vendor:10},
  {x:8.27,z:0,side:1,c:0xff892a,roof:0xc14333,name:'绵云茶社',tag:'茶点',vendor:13},
  {x:-7.976,z:-10.73,side:-1,c:0xb83956,roof:0x741849,name:'迎风百戏',tag:'游艺',vendor:5},
  {x:7.976,z:-10.73,side:1,c:0x237da7,roof:0x123b71,name:'七号唱片',tag:'留声',vendor:11}
].map((v,i)=>({...v,i}));
export const deckGarden=[[-7.66,-17.78],[7.66,-17.78],[-8.22,16.223],[8.22,16.223],[-9.52,5.41],[9.52,5.41],[-9.52,-5.41],[9.52,-5.41]];
export const bowStage=-28.388,sternPad=26.016;
export function breadth(z){
   if(z<shape[0][0]||z>shape[shape.length-1][0])return 0;
   for(let i=1;i<shape.length;i++){
      let [t,b]=shape[i],[s,a]=shape[i-1];
      if(z<=t)return a+(b-a)*(z-s)/(t-s)
   }
   return 0
}
export function deckHeight(x,z){
   return max(0,min(1,(-z-18.523)/5.81))*1.173
}
export const storeys=[
   ...booths.map(b=>({x:b.x+.179*b.side,z:b.z,rx:2.19,rz:3.54,top:5.384,shop:b.i})),
   ...deckGarden.map(([x,z])=>({x,z,r:1.197,top:.69})),
   {x:-3.608,z:0,r:.825,top:7.71},{x:3.608,z:0,r:.825,top:7.71},
   {x:-5.22,z:-26.965,r:.656,top:2.87},{x:5.22,z:-26.965,r:.66,top:2.87},
   {x:0,z:-35.183,r:1.236,top:2.998}
];
const stowed=storeys.concat([
 {x:0,z:25.447,rx:1.243,rz:4.578,top:3.314},
 {x:0,z:30.561,rx:.621,rz:1.063,top:3.169},
 {x:3.867,z:25.816,rx:.64,rz:.996,top:3.062},
 {x:-3.867,z:25.816,rx:.64,rz:.996,top:3.062}
]);
export function widthAt(x,z){
   return abs(x)<breadth(z)-.37&&z>=-39.44&&z<=37.324
}
export function floorOn(p,car){
   let u=relative(car,p.x,p.z);return car.y+deckHeight(u.x,u.z)
}
export const freeEdge=z=>abs(abs(z)-16)<1.8||z< -36.89||z>32.3;
export function walkOn(p,car,stay){
   const q=relative(car,p.x,p.z);
   let x=q.x,z=q.z,w=breadth(z),h=deckHeight(x,z);
   if(!stay&&!widthAt(x,z))return false;
   let moved=false;
   for(let item of car.occupied?stowed:storeys){
      let dx=x-item.x,dz=z-item.z;
      if(abs(dx)>4.12||abs(dz)>5.122)continue;
      if(item.r){
         let d=hypot(dx,dz);
         if(d>=item.r+.21)continue;
         let l=(item.r+.21)/max(d,.001);
         if(d<.002){dx=.002;dz=0;l=(item.r+.21)/.002}
         x=item.x+dx*l;z=item.z+dz*l
      }else{
         let u=abs(dx)-item.rx-.213,v=abs(dz)-item.rz-.216;
         if(max(u,v)>=0)continue;
         if(u>v)x-=u*(sign(dx)||-1);
         else z-=v*(sign(dz)||-1)
      }
      moved=true
   }
   if(stay&&abs(x)>w-.479&&!freeEdge(z)){
      x=(sign(x)||1)*max(.006,w-.479);moved=true
   }
   if(moved){positionAt(car,x,z,0,q);p.x=q.x;p.z=q.z}
   return widthAt(x,z)?car.y+h+.032:false
}
export function sailingCamera(car,p,eye){
   // Prevent the camera from going through an awning, trunk or arch pylon.
   let a=relative(car,p.x,p.z),b=relative(car,eye.x,eye.z),u=b.x-a.x,v=b.z-a.z;
   let dh=eye.y-p.y-1.31,base=p.y-car.y+1.31;
   let n=1;
   for(let o of car.occupied?stowed:storeys){
      if(o.top<base-.378&&o.r>1)continue;
      let w=o.rx||min(.84,o.r),d=o.rz||min(.84,o.r);
      let t=(o.x-a.x-w-.16)/(u||.000001),x=(o.x-a.x+w+.16)/(u||.000001);
      let s=(o.z-a.z-d-.16)/(v||.000001),z=(o.z-a.z+d+.16)/(v||.000001);
      let l=max(min(t,x),min(s,z)),r=min(max(t,x),max(s,z));
      if(r<0||l>r||l<.023||l>=n||base+dh*l>o.top+.61)continue;
      n=l-.044
   }
   return max(.258,n)
}
// Board over the bow, stern or outside the nearest outboard fan. Plan a
// route in the moving local frame so the destination stays beneath the soles.
const clip=(x,a=0,b=1)=>max(a,min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(t){let u=clip(t);return u*u*(3-2*u)}
export function joinDeck(p,boat){
   const q=relative(boat,p.x,p.z),alt=p.y-boat.y,h=sign(q.z)||1;
   let ax=abs(q.x),az=abs(q.z),v=sign(q.x)||1;
   let fore=az>max(30,ax*1.42),high=alt>7;
   let midX=fore?clip(q.x,-7.06,7.06):v*33.78,midZ=fore?h*50.59:h*17.411;
   let endZ=h*(fore?h>0?26.063:29.153:15.93);
   let endX=fore?.613:v*1.72;
   if(boat.occupied&&endZ>21){endX=v*2.063;endZ=21.672}
   let path=high?hypot(q.x-endX,q.z-endZ,alt):hypot(midX-q.x,midZ-q.z,alt-10)+hypot(midX-endX,midZ-endZ,10);
   return {q,alt,midX,midZ,endX,endZ,high,span:clip(.42+path/98,.91,3.79)}
}
export function reelTo(boat,path,t){
   let {q,alt,midX,midZ,endX,endZ,high}=path;
   let endY=deckHeight(endX,endZ)+.032;
   let m=smooth(t),u=high?0:smooth(t/.613),v=high?m:smooth((t-.567)/.433);
   let x=mix(mix(q.x,midX,u),endX,v),z=mix(mix(q.z,midZ,u),endZ,v);
   let reach=high?0:smooth(t/.738);
   let y=mix(mix(alt,12.831,reach),endY,high?m:smooth((t-.727)/.273));
   if(high)y+=sin(PI*t)*7.719;
   let mark=positionAt(boat,mix(midX*.31,endX,v),endZ,4.728-4.59*t);
   return {...positionAt(boat,x,z,y),grip:mark}
}
