// The landscape and its contact surface use the same sample grid. High roads
// have their own ribbon. The roadbed is graded before cutting out the canals.
import {ribbonY} from './ribbon';
import {fit,calm,LOW,basin,natural,RIM,GATE,overpass,canalsN,canalsX,viaduct} from './county';
import {laneAt,roadSegments} from './backroad';
const {min,max,hypot,floor,abs,sin,cos,ceil,sqrt,PI}=Math;
const X=-506,Z=340,S=2,W=713,H=667,L=W*H;
export const fieldInfo={X,Z,S,W,H};
export const innerTown=(x,n)=>x>=70&&x<=456&&n>=630&&n<=1098;
// Straight-run bridges oriented across each canal. First entry is the old five-arch bridge.
const slots=[
  [212,823,0,62,6.66,5.734,'放生桥',5],[386,823,0,55,5.71,4.71,'水月桥',3],
  [133,720,0,39,4.32,3.872,'廊桥',1],[296,720,0,38,4.33,4.161,'万安桥',1],
  [395,720,0,34,3.77,3.783,'惠民桥',1],[124,914,0,35,4.25,4.112,'永丰桥',1],
  [292,914,0,37,4.821,4.23,'灯影桥',1],[210,1001,0,36,4.76,3.86,'茶楼桥',1],
  [386,1001,0,38,5.28,3.921,'听雨桥',1],
  [134,640,0,44,6.51,4.45,'城隍桥',1],[382,640,0,36,5.88,4.16,'南石桥',1],
  [224,1088,0,38,5.41,3.82,'紫藤桥',1],[298,1088,0,40,5.91,4.21,'书院桥',1],
  [172,676,1,34,4.74,3.886,'纸鸢桥',1],[257.5,692,1,36,4.56,4.12,'三阳桥',1],
  [341,674,1,41,6.06,4.96,'双溪桥',3],[172,876,1,35,5.24,4.13,'摇船桥',1],
  [257.5,864,1,38,5.97,4.65,'评弹桥',1],[341,885,1,36,4.64,4.077,'湖心桥',1],
  [172,953,1,34,4.19,3.85,'荷香桥',1],[341,957,1,37,4.31,4.053,'金桂桥',1],
  [257.5,1049,1,42,6.624,4.3,'长乐桥',1],[341,1044,1,34,4.56,3.855,'杨柳桥',1],
  [445,874,1,40,4.91,4.13,'东门桥',1],[445,963,1,38,4.67,4.28,'古栈桥',1]
];
export const humpbacks=slots.map(([x,n,ew,l,w,h,name,arches],id)=>({x,z:-n,ew,l,w,h,name,arches,id,dx:ew?l/2:w/2,dz:ew?w/2:l/2}));
export function bridgeY(p,d){
   let q=min(1,abs(d)*2/p.l);
   return LOW+p.h*(1-q*q*(2.18-1.18*q))
}
export function footway(x,z,r=0){
   if(x<81||x>472||z> -606||z< -1112)return null;
   for(let b of humpbacks){
      if(abs(b.x-x)>b.dx+r||abs(b.z-z)>b.dz+r)continue;
      return b
   }
   return null
}
let field=null;
export function earthField(){
 if(field)return field;
 const y=new Float32Array(L),grade=new Float32Array(L),material=new Float32Array(L),bank=new Float32Array(L),distance=new Float32Array(L).fill(2000);
 for(let e of roadSegments){
   let {a,b,dx,dz,inv,road}=e,l=road.width*.5,range=l+29;
   if(a.z> -307)continue;
   let i0=max(0,floor((min(a.x,b.x)-X-range)/S)),i1=min(W-1,ceil((max(a.x,b.x)-X+range)/S));
   let j0=max(0,floor((-max(a.z,b.z)-Z-range)/S)),j1=min(H-1,ceil((-min(a.z,b.z)-Z+range)/S));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const k=j*W+i,u=X+S*i-a.x,v=-(Z+S*j)-a.z,t=fit((u*dx+v*dz)*inv,0,1),rx=u-t*dx,rz=v-t*dz;
      let d=rx*rx+rz*rz;
      if(d>=distance[k])continue;
      distance[k]=d;grade[k]=a.y+(b.y-a.y)*t;material[k]=l
   }
 }
 for(let j=0,k=0;j<H;j++){
    let n=Z+S*j;
    for(let i=0;i<W;i++,k++){
       let x=X+i*S,v=natural(x,n);
       let d=bank[k]=basin(x,n),m=distance[k]=sqrt(distance[k])-material[k];
       if(m<29){
         let cut=grade[k]-v;
         let span=min(29,8+abs(cut)*.894);
         let gradeMix=1-calm((m-1.435)/span);
         v+=(cut-.118)*gradeMix;
         if(m<1&&grade[k]>1.1)v-=.139*min(.89,1-m);
       }
       if(innerTown(x,n))v=LOW-.078;
       if(n>504&&x<48&&d> -6.71&&d<2.78){
          let level=LOW-.956*calm((d+2.62)/3.1)-1.723*calm((d-.36)/1.7);
          v=level+calm((-d-2.161)/4.522)*(v-LOW)
       }else if(d>=0)v=-2.465;
       else if(d>-6.71)v=LOW+calm((-d-.25)/5.2)*(v-LOW);
       y[k]=v
    }
 }
 field={y,bank,distance,grade,material};return field
}
export function hillside(x,z){
   const {y}=earthField(),u=fit((x-X)/S,0,W-1.001),v=fit((-z-Z)/S,0,H-1.001);
   const i=floor(u),j=floor(v),t=u-i,k=v-j,p=i+W*j;
   return k+t<=1?y[p]+(y[p+1]-y[p])*t+(y[p+W]-y[p])*k:
      y[p+W+1]+(y[p+W]-y[p+W+1])*(1-t)+(y[p+1]-y[p+W+1])*(1-k)
}
export function flood(x,z,pad=0){
   let n=-z;
   if(basin(x,n)<-pad)return false;
   if(overpass(x,n,-pad)||footway(x,z,-pad))return false;
   return true
}
export function contour(x,z){
   const deck=ribbonY(x,z);if(deck> -4)return deck;
   const n=-z;
   if(overpass(x,n)){
      let o=laneAt(x,z);if(o&&o.margin<.461)return o.y+.05
   }
   const b=footway(x,z);
   if(b)return bridgeY(b,b.ew?x-b.x:z-b.z)+.035;
   if(basin(x,n)>0)return -10;
   let road=laneAt(x,z);
   if(road&&road.margin<1.526)return road.y+.05;
   if(innerTown(x,n))return LOW+.044;
   if(x>=74&&x<=478&&n>=611.5&&n<=1118.1&&(x>=456||n<=630||n>=1098))return LOW+.032;
   if(x< -142&&x> -397&&n<609&&n>343)return max(.224,hillside(x,z));
   return max(LOW-.178,hillside(x,z))
}
export function hillPitch(x,z,angle,basis=1.1){
   const u=sin(angle)*basis,v=-cos(angle)*basis;
   return fit((max(.05,contour(x+u,z+v))-max(.05,contour(x-u,z-v)))*.5/basis,-.391,.391)
}
export function recover(x,z,pad=1.25,test=null){
   function ok(x,z){
      return x>-504&&x<914&&z>RIM+1&&z<GATE&&basin(x,-z)<-pad&&(!test||test(x,z))
   }
   if(ok(x,z))return {x,z,y:contour(x,z)};
   for(let r=2;r<=215;r+=min(4,.092*r+.7)){
     for(let i=0;i<32;i++){
        let a=i*PI/16,u=x+cos(a)*r,w=z+sin(a)*r;
        if(ok(u,w))return {x:u,y:contour(u,w),z:w}
     }
   }
   const o=laneAt(x,z,true);return {x:o.x,z:o.z,y:o.y+.057}
}
export function countyBumper(x,z,r){
    let d=basin(x,-z);
    if(d< -r||overpass(x,-z,-r)||footway(x,z,-r))return null;
    let n=-z,k=.561,dx=basin(x-k,n)-basin(x+k,n),dz=basin(x,n+k)-basin(x,n-k),s=hypot(dx,dz);
    if(s<.004){let p=recover(x,z,r+.1);return {x:p.x,z:p.z}}
    let w=min(8,d+r+.027)/s;
    return {x:x+dx*w,z:z+dz*w}
}
