// The estuary is fictional. One unit is one metre. Keep the road graph, traffic,
// landscape, navigation and traversal on the very same coordinate system.
import {drumGap,clipDrum} from './columnskin';
import {crest,graze} from './eaves';
import {GATE,northZone,zonesNorth} from './county';
import {contour,flood} from './estuary';
export {RIM} from './county';
export const S=82, L=574;
export const WEST=-6,RIGHT=11,NORTH=-4,SOUTH=11, WHARF=-2;
export const BANK=-142.5, QUAY=-22, MID=(BANK+QUAY)*.5;
export const MINX=WEST*S-13, MAXX=RIGHT*S+13, MINZ=NORTH*S-13, MAXZ=SOUTH*S+13;
export const bridges=[-2*S,2*S,6*S,10*S];
export const minmax=(a,b,c)=>Math.min(c,Math.max(a,b));
export const span=z=>bridges[minmax(Math.round((z+2*S)/(4*S)),0,3)];
export const bridge=(z,margin=0)=>Math.abs(z-span(z))<=8.48-margin;
// Central navigation arch. All vehicles, tape pickups, pedestrians and
// painted bridge surfaces use the same elevation.
export function crown(x){
 const a=minmax((60.15-Math.abs(x-MID))/49.35,0,1);
 return a*a*(3-2*a)*6.29
}
export const crossfall=x=>(crown(x+.41)-crown(x-.41))/.82;
export const wet=(x,z)=>z<GATE?flood(x,z):x<QUAY&&x>BANK&&!bridge(z,.04);
export const tileDist=x=>Math.abs(x-Math.round(x/S)*S);
export const avenue=(x,z)=>x>-155&&x<-9?bridge(z):Math.min(tileDist(x),tileDist(z))<=9;
export function surface(p){
 if(p.z<GATE)return contour(p.x,p.z);
 if(p.x<QUAY&&p.x>BANK)return bridge(p.z)?.034+crown(p.x):-10;
 if(p.x<-9&&p.x> -155)return bridge(p.z)?.035:.118;
 return Math.min(tileDist(p.x),tileDist(p.z))>9?.097:.012;
}
export const gridZ=a=>minmax(Math.round(a/S),NORTH,SOUTH)*S;
export const gridX=a=>a<MID?minmax(Math.round(a/S),WEST,WHARF)*S:minmax(Math.round(a/S),0,RIGHT)*S;
export const isNode=(i,j)=>Number.isInteger(i)&&Number.isInteger(j)&&j>=NORTH&&j<=SOUTH&&i>=WEST&&i<=RIGHT&&i!==-1;
export const nodeId=(i,j)=>(i-WEST)+(j-NORTH)*(RIGHT-WEST+1);
export function* streets(){
 for(let i=WEST;i<=RIGHT;i++)if(i!==-1)
   for(let j=NORTH;j<=SOUTH;j++)yield [i,j];
}
export function* blocks(){
 for(let i=WEST;i<RIGHT;i++)if(i<WHARF||i>=0)
   for(let j=NORTH;j<SOUTH;j++)yield [i,j];
}
export const districtTable=[
 // key, title, map anchor, color, identifier
 ['bund','外滩',28,312,'#efbb75','01'],
 ['stone','石库门',145,274,'#ff916f','02'],
 ['square','人民广场',333,228,'#6bbce5','03'],
 ['freight','江南货场',489,476,'#ffc457','04'],
 ['lu','陆家嘴',-328,237,'#79b3ff','05'],
 ['port','北外滩',56,-167,'#57dcca','06'],
 ['yu','豫园灯市',306,-174,'#ff7a76','07'],
 ['tech','星穹科创城',681,-159,'#bba1ff','08'],
 ['neon','虹口夜街',734,259,'#ff77b0','09'],
 ['bay','世博江湾',128,732,'#5af4d4','10'],
 ['run','临港赛道',602,757,'#fd9c49','11'],
 ['film','浦江片场',-324,746,'#e68cc8','12'],
 ['air','云帆空港',-330,-173,'#9acdfa','13'],
 ['river','黄浦江',-82,395,'#73cceb','14'],
 ...zonesNorth
];
export const districtNo=({x,z})=>{
 if(z<GATE)return northZone(x,z);
 if(x<QUAY&&x>BANK)return 13;
 if(x<=BANK)return z<0?12:z>=574?11:4;
 if(z<0)return x<164?5:x<492?6:7;
 if(z>=574)return x<328?9:10;
 if(x>=574)return 8;
 if(x<82)return 0;
 if(x<246)return 1;
 return x>=410&&z>=328?3:2;
};
export const district=p=>districtTable[districtNo(p)][1];
export const region=p=>districtTable[districtNo(p)][0];
// Grid of padded collision buckets. Up to a 22 m radius uses a single list.
// The entries themselves remain stable for camera, radar and grappling anchors.
export function indexSolids(solids,filter=s=>true,padding=23,cell=41){
 let table=new Map(),none=[];
 function add(s){
  if(!filter(s))return;
  let l=Math.floor((s.x-s.w*.5-padding)/cell),r=Math.floor((s.x+s.w*.5+padding)/cell),
      u=Math.floor((s.z-s.d*.5-padding)/cell),d=Math.floor((s.z+s.d*.5+padding)/cell);
  for(let i=l;i<=r;i++)for(let j=u;j<=d;j++){
    let k=i+512*j,b=table.get(k); if(!b){b=[];table.set(k,b)} b.push(s)
  }
 }
 for(let s of solids)add(s);
 let get=(x,z)=>table.get(Math.floor(x/cell)+512*Math.floor(z/cell))||none;
 get.add=add;return get;
}
// Clip a ray to a static obstacle, including the space beneath open arches.
// The same ray test handles chase cameras and precision grappling.
export function intersect(o,p,dx,dy,dz,r=0){
 if(o.roundWall)return clipDrum(o,p,dx,dy,dz,r);
 let a=0,b=1,lo=o.bottom||0;
 for(let k=0;k<3;k++){
   let offset=k===0?o.x-p.x:k===1?o.z-p.z:.5*(o.h+lo)-p.y;
   let step=k===0?dx:k===1?dz:dy;
   let rad=.5*(k===0?o.w:k===1?o.d:o.h-lo)+r;
   if(Math.abs(step)<1e-6){if(Math.abs(offset)>rad)return Infinity;continue}
   let mid=offset/step,half=rad/Math.abs(step);
   a=Math.max(a,mid-half);b=Math.min(b,mid+half);if(b<a)return Infinity
 }
 return o.ridge?graze(o,p,dx,dy,dz,a,b,r):a;
}
export function terrace(solids,x,z,limit=Infinity,r=.1){
 let y=surface({x,z});
 for(let s of solids)if(!s.pole&&!s.anchorOnly&&s.h>y&&(s.roundWall?drumGap(s,x,s.h,z)<r:Math.abs(s.x-x)<s.w*.5+r&&Math.abs(s.z-z)<s.d*.5+r)){let h=crest(s,x,z);if(h<=limit)y=Math.max(y,h+.018)}
 return y
}
