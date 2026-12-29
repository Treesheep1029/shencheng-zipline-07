import * as T from 'three';
import {fields} from './vertiport';
import {tiles} from './inlay';
import {Batch,lit} from './scenery';
import {style} from './look';
import {mat} from './atelier';
import {rookery} from './rookery';
import {wetland} from './wetland';
import {fleet} from './sloop';
import {windpark} from './windpark';
import {lake} from './lake';
import {hongting} from './millpark';
import {oldquarter} from './oldquarter';
import {paradeFish} from './koi';
import {shuttles} from './sampan';
import {woodland,meadowMap} from './woodland';
import {observatory} from './observatory';
import {bambooCourt} from './monastery';
import {lift} from './lift';
import {signPaint} from './waymarks';
import {faces} from './crags';
import {thermals} from './aerostat';
import {harvest} from './harvest';
import {sward} from './sward';
import {headland} from './headland';
import {loess} from './loess';
import {carpetWays} from './towpaths';
const {min,max,floor}=Math;
export const countypaints={...mat,overpass:style(lit.clone(),'overpass'),thread:style(lit.clone(),'thread'),mill:style(lit.clone(),'millwall'),clinker:style(lit.clone(),'clinker'),metal:style(lit.clone(),'brasswork'),clay:style(lit.clone(),'rooflines'),tarmac:style(lit.clone(),'countryroad'),country:style(lit.clone(),'grassland')};
// Batch small scenery by region, material and range, with the same extent for
// camera, mirrors and collision. Nothing is generated as a screen-space card.
export function landscape(scene,solids,add,runtime,movers,plant,ramps=[]){
   let layers=new Map(),items=[],extras=[],ticks=[];
   function layer(x,z,kind='stone',range=390,width=133){
      let i=floor(x/width),j=floor(z/width),k=i+'/'+j+'/'+kind+'/'+range+'/'+width;
      let tile=layers.get(k);
      if(!tile){
         let batch=new Batch();
         tile={x:(i+.5)*width,z:(j+.5)*width,range,width,batch,kind};
         layers.set(k,tile)
      }
      return tile.batch
   }
   function solid(x,z,w,d,h,bottom=0,flags){solids.push({x,z,w,d,h,bottom,...flags})}
   function pole(x,z,r,h,bottom=0){solid(x,z,r*2,r*2,h,bottom,{pole:true})}
   function anchor(x,y,z,w=1.7,d=1.7){solid(x,z,w,d,y,y-1.044,{anchorOnly:true})}
   function dynamic(fn){ticks.push(fn)}
   function install(o,x,z,range=360){
      if(!o.parent)scene.add(o);
      extras.push({o,x,z,range})
   }
   function bake(){
      for(let {batch,kind,range,x,z,width} of layers.values()){
         if(!batch.p.length)continue;
         let building=kind!=='stripe'&&kind!=='lamp'&&kind!=='tarmac'&&kind!=='pavers'&&kind!=='country';
         if(kind==='signpost')countypaints.signpost=signPaint();
         if(kind==='inkboard'&&!countypaints.inkboard){
             const m=lit.clone();m.map=tiles();countypaints.inkboard=style(m,'inkboard')
         }
         let mesh=batch.mesh(countypaints[kind],false);
         if(batch.uv)mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(batch.uv,2));
         mesh.matrixAutoUpdate=false;mesh.userData.fixedTile=true;mesh.userData.noMirror=kind==='tarmac'||kind==='pavers'||kind==='country';
         scene.add(mesh);let c=mesh.geometry.boundingSphere;
         items.push({o:mesh,x:c.center.x,z:c.center.z,range:range+min(c.radius,width*.81),building})
      }
      layers.clear()
   }
   const art={scene,ramps,layer,solid,anchor,pole,add,runtime,movers,plant,install,dynamic,solids,bake};
   const growth=meadowMap();
   art.growth=growth;
   headland(scene);
   carpetWays(art);
   bake();
   hongting(art);
   oldquarter(art);
   paradeFish(art);
   shuttles(art);
   lake(art);
   fleet(art);
   wetland(art);
   rookery(art);
   windpark(art);
   harvest(art);
   thermals(art);
   bake();
   faces(art);
   bambooCourt(art);
   observatory(art);
   lift(art);
   growth.decorate(art);
   bake();
   for(let {x,z,i} of fields)if(i>=8&&i<=12){
      growth.mow(x,z,8.72,8.72,(u,v)=>Math.hypot(u-x,v-z)<8.891)
   }
   growth.flora=growth.flora.filter(o=>fields.every(f=>f.i<8||f.i>12||(f.x-o.x)**2+(f.z-o.z)**2>13.6**2));
   const ground=loess(scene,growth.shade);
   sward(art);
   woodland(art,growth);
   return function show(x,z,t,level,chart=0){
      let factor=chart>550?1.47:[.597,.778,1,1.21][level];
      ground(x,z,chart>548?1930:max(916,min(1560,1160*factor)));
      for(let q of items){
         let d=(x-q.x)**2+(z-q.z)**2;
         q.o.visible=d<(q.range*factor)**2;
         q.o.castShadow=!!(q.o.visible&&level>0&&q.building&&d<178*178)
      }
      for(let q of extras)q.o.visible=(x-q.x)**2+(z-q.z)**2<(q.range*factor)**2;
      for(let fn of ticks)fn(x,z,t,level,chart)
   }
}
