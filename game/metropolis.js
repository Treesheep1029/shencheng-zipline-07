import * as T from 'three';
import {highStreet} from './highstreet';
import {shopfront} from './stoop';
import {Batch,pudong,random} from './scenery';
import {quaySilhouette} from './bundheritage';
import {style} from './look';
import {farWharf,farHouse} from './outerbank';
import {mapMirrors} from './skymirror';
import {makeBlock} from './city';
import {morningWorld} from './mornworld';
import {mat,Kit} from './atelier';
import {airports} from './apron';
import {groves} from './bosque';
import {boulevards} from './streetscape';
import {makeSpecial} from './districts';
import {S,MINX,MAXX,MAXZ,MINZ,blocks,indexSolids,region} from './topo';
import {railway} from './rail';
import {raceway} from './raceway';
import {visual} from './ink';
const {abs}=Math;
// One draw per material. Frustum and range tests skip the stretches
// behind the camera and across town, including in the mirror pass.
class Shoreline{
  constructor(){this.cells=new Map()}
  at(x,z){
    const key=71*Math.floor(x/169)+Math.floor(z/169);
    let out=this.cells.get(key);
    if(!out)this.cells.set(key,out=new Batch());
    return out
  }
  box(x,y,z,w,h,d,col){this.at(x,z).box(x,y,z,w,h,d,col)}
  face(a,b,c,d,col){this.at(a[0],a[2]).face(a,b,c,d,col)}
  bake(scene,finish){
     const list=[];
     for(let o of this.cells.values()){
        const low=o.mesh(finish,false),s=low.geometry.boundingSphere;
        list.push({low,x:s.center.x,z:s.center.z,d:s.radius})
     }
     mergeList(scene,list,finish);
     return list
  }
}
function horizon(scene){
 const r=random(5784),haze=new Shoreline(),strip=new Shoreline(),land=new Shoreline(),promenade=new Batch();
 // The outer city is deliberately low detail, but every tower belongs
 // to a pier or a block. Leave a thin belt of water and the river channel.
 const randomCoast=random(44833);
 function b(k,u,v,h,w,d,c,layer=land,y=0){
    layer.box(k<2?u:v,h*.5+y,k<2?v:u,k<2?w:d,h,k<2?d:w,c)
 }
 for(let k=0;k<4;k++){
    if(k===2)continue;
    let q=[MINX,MAXX,MINZ,MAXZ][k],sign=k%2?1:-1;
    const min=(k<2?MINZ-201:MINX-740),max=(k<2?MAXZ:MAXX)+740;
    for(let v=min,n=k*37+11;v<max;v+=53,n++){
       if(k>=2&&(v<16&&v>-184||v<MINX-113||v>MAXX+113))continue;
       let edge=q+sign*(87+randomCoast()*26);
       let hue=0x58647e;
       b(k,edge+sign*553,v,2.18,1112,53.1,hue,promenade,-1.997+randomCoast()*.142);
       b(k,edge,v,3.38,14.12,53.2,0x58617b,land,-2.28);
       b(k,edge-sign*6,v,1.2,.81,52.84,0x6e6884,promenade,-.27);
       farWharf(k,v,edge,sign,n,q,b,land,haze,strip);
       for(let i=0;i<6;i++){
          let a=q+sign*(122.297+33.241*i+randomCoast()*5.544),v1=v+(randomCoast()-.5)*8;
          let ht=4+randomCoast()*(i?21:9);
          farHouse(k,a,v1,ht,n,i,b,land,haze,strip);
          b(k,edge-sign*6.23,v+i*8.67-22,.57,.983,i%2?1.627:3.054,i%2?0xf8a35d:0xffca94,strip,1.28)
       }
    }
 }
 // Satellite skylines beyond the harbour, separated by an estuary.
 for(let k=0;k<4;k++){
    if(k===2)continue;
   let q=k===0?MINX:k===1?MAXX:k===2?MINZ:MAXZ;
   for(let i=0;i<68;i++){
     let u=q+(k%2?1:-1)*(145+r()*270),v=(k<2?MINZ:MINX)-190+i*26.34;
     const x=k<2?u:v,z=k<2?v:u;
     if(k>=2&&x<6&&x>-203)continue;
     let h=15+76*r()**2,w=16+r()*25,d=17+r()*23;
     let c=[0xa7a3b7,0x8795b0,0x7a87a7,0x857ca1,0xa084a2][i%5];
     haze.box(x,h*.5-2,z,w,h+4,d,c);
     if(i%3===1)haze.box(x,h+1,z,w*.7,4,d*.73,c);
     if(i%4===1)strip.box(x,h-.27,z,w+.06,.53,d+.06,i%2?0xff7a7b:0x77aaff)
   }
 }
 // The last band blends into the sky through distance fog.
 const bank=random(33112);
 for(let k of [0,1,3]){
   const start=k===3?MINX-278:MINZ-173,finish=(k===3?MAXX:MAXZ)+317;
   const site=k===0?MINX:k===1?MAXX:MAXZ,s=k===0?-1:1;
   for(let v=start;v<finish;v+=29.81){
     if(k===3&&v<56&&v> -208)continue;
     for(let j=0;j<3;j++){
       const u=site+s*(312+131*j+bank()*134),a=v+(bank()-.5)*13;
       const h=13+bank()**2*(j===1?93:56);
       const w=19+bank()*30,d=14+bank()*19;
       b(k,u,a,h,w,d,bank()>.5?0x58647d:0x655f80,haze);
       if(h>51) b(k,u,a,8.41,w*.741,d*.834,0x5b637b,haze,h)
     }
   }
 }
 const bulbs=style(mat.lamp.clone(),'coastlamp');
 scene.add(promenade.mesh(mat.stone,false));
 const list=[...haze.bake(scene,mat.glass),...strip.bake(scene,bulbs),...land.bake(scene,mat.stone)];
 return (x,z,far,chart)=>{
    const range=chart>521?2140:436+642*far;
    for(let t of list)t.low.mesh.setVisibleAt(t.low.index,(x-t.x)**2+(z-t.z)**2<(range+t.d)**2)
 }
}
// Doors and rooftop detail disappear beyond the block's visible range.
// Keep the distant silhouette in two culled draw lists, one per material.
const farBund=style(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'riverend');
function mergeHorizon(scene,tiles){
 for(let finish of [mat.glass,farBund]){
    let list=tiles.filter(o=>o.low&&o.low.material===finish);
    if(list.length)mergeList(scene,list,finish)
 }
}
function mergeList(scene,list,finish){
    let nv=0,ni=0;
    for(let {low} of list){nv+=low.geometry.attributes.position.count;ni+=low.geometry.index.count}
    let mesh=new T.BatchedMesh(list.length,nv,ni,finish);
    mesh.sortObjects=false;mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;
    for(let tile of list){
       let o=tile.low,index=mesh.addInstance(mesh.addGeometry(o.geometry));
       o.updateMatrix();mesh.setMatrixAt(index,o.matrix);
       tile.low={mesh,index}
    }
    scene.add(mesh)
}
import {landscape} from './homeland';
import {roofgarden} from './roofgarden';
export function metropolis(scene,solids){
 const cuts=[],tiles=[],runtime=[],movers=[],ramps=[];
 function add(o,x,z,d=250){cuts.push({o,x,z,d})}
 const stalls=[];
 const garden=groves(scene);
 const river=boulevards(scene,solids,add,movers,garden.plant);
 for(let landmark of pudong(scene,solids))add(landmark,-235,216,890);
 const coast=horizon(scene);
 let n=0;
 for(let [i,j] of blocks()){
    const x=(i+.5)*S,z=(j+.5)*S;
    let g,start=solids.length,seed=9385+71*i+417*j;
    function front(u,v,a,w,name,kind,mode){stalls.push({x:x+u,z:z+v,a,w,name,kind,mode,i,j})}
    let isCenter=i>=0&&i<=6&&j>=0&&j<=6;
    if(isCenter){
      let b=makeBlock(i,j,seed,(u,v,...rest)=>garden.plant(x+u,z+v,...rest),front);g=b.group;scene.add(g);g.position.set(x,0,z);
      for(let c of b.solids)solids.push({...c,x:c.x+x,z:c.z+z})
    }else{
      const k=new Kit(x,z,seed+841373*i-44729*j,solids);
      k.plant=(u,v,...rest)=>garden.plant(x+u,z+v,...rest);
      k.movers=movers;k.ramps=ramps;k.frontage=front;makeSpecial(k,i,j,fn=>runtime.push({x,z,fn}));
      g=k.finish(scene)
    }
    const haze=new Batch(),zone=region({x,z});
    let height=0, count=0;
    for(let m=start;m<solids.length;m++){
      let c=solids[m];if(c.w<3||c.d<3||c.h<6.83||c.pole||c.detail)continue;
      height=Math.max(height,c.h);
      let h=c.h-(c.bottom||0);if(h<1.7)continue;
      if(zone==='bund'){quaySilhouette(haze,c,x,z,j);count++;continue}
      let col=(zone==='yu')?0xd59884:[0x748aa3,0x827c96,0x5d7992,0x837e99,0x526c90][m%5];
      haze.box(c.x-x,c.h-h*.5,c.z-z,c.w,h,c.d,col);count++
    }
    let low=null;
    if(count&&haze.idx.length){
       low=haze.mesh(zone==='bund'?farBund:mat.glass,false);low.receiveShadow=false;
       low.position.set(x,0,z)
    }
    g.updateMatrixWorld(true);
    let special=!isCenter&&(height>=98||g.userData.key);
    const walls=[];
    for(let m=start;m<solids.length;m++){
       const b=solids[m];if(b.opaqueHeight==null)continue;
       // A stepped glass tower and its atrium share a solid inner core.
       const below=walls.find(q=>q.x===b.x&&q.z===b.z&&Math.abs(q.h-(b.bottom||0))<.008);
       if(below){
          below.w=Math.min(below.w,b.w);below.d=Math.min(below.d,b.d);below.h=b.opaqueHeight
       }else if((b.bottom||0)<.05)walls.push({x:b.x,z:b.z,w:b.w,d:b.d,h:b.opaqueHeight})
    }
    tiles.push({x,z,g,low,zone,walls,d:special?618:zone==='bund'?398:258,height,i,j});
    n++
 }
 shopfront(scene,solids,add,runtime);
 const home=roofgarden(scene,solids,add);
 mergeHorizon(scene,tiles);
 raceway(scene,solids,add);
 const rail=railway(scene,solids,add,movers);
 const county=landscape(scene,solids,add,runtime,movers,garden.plant,ramps);
 const trees=garden.bake();
 airports(scene,solids,add,runtime);
 mapMirrors(solids);
 const near=indexSolids(solids);
 const high=highStreet(scene,stalls,near);
 const morning=morningWorld(scene,near);
 function update(x,z,t,chart=0,altitude=0){
   const level=visual.quality,far=[.66,.85,1,1.25][level];
   const above=altitude>229;
   coast(x,z,far,chart);
   for(let tile of tiles){
     let {g,low,d}=tile;
     let l=(x-tile.x)**2+(z-tile.z)**2;
     const interior=high.window&&tile.i===high.window.i&&tile.j===high.window.j;
     const vertical=above&&low&&level<3?Math.max(0,altitude-tile.height):0;
     g.visible=!interior&&l+vertical*vertical<(d*far)**2;
     if(low)low.mesh.setVisibleAt(low.index,!interior&&!g.visible&&l<(chart>521?2080:896*far+95)**2)
   }
   const heightCost=above?(altitude-73)**2:0;
   for(let v of cuts)v.o.visible=(v.x-x)**2+(v.z-z)**2+heightCost<(v.d*far)**2;
   county(x,z,t,level,chart);
   high.show(x,z,t,level,above?410:chart,high.window);
   morning.show(x,z,t,level,high.window);
   trees(x,z,level);river.ground(x,z,level);
   motion(t,x,z)
 }
 let prev=-1e12,oldX=-1e9,oldZ=-1e9;
 function motion(t,x,z){
   if(t===prev&&Math.abs(x-oldX)+Math.abs(z-oldZ)<4)return;
   prev=t;oldX=x;oldZ=z;
   for(let v of runtime)if((x-v.x)**2+(z-v.z)**2<490**2)v.fn(t,x,z);
   river(x,z,t);rail.move(t,x,z)
 }
 return {update,motion,near,home,high,morning,garden,tiles,rail,ramps,movers,solids,cuts,add}
}
