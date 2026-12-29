import * as T from 'three';
import {morningStalls,lanes07,bazaar07} from './mornbook';
import {stockMat,shadeMat,morningRun,sceneBox} from './mornkit';
import {morningBooth} from './earlybooth';
import {arch07} from './earlygate';
import {merchandise} from './mornfood';
import {U} from './look';
import {intersect} from './topo';
const {abs,hypot,sin,cos}=Math;
const walls07=[
  [97.2,117.2,507.2,526.2,14.42],[126.8,148.8,507.2,526.2,14.42],
  [97.2,116.2,536.8,558.8,11.14],[128.8,148.8,538.8,558.8,38.5]
].map(([a,b,c,d,h])=>({x:(a+b)*.5,z:(c+d)*.5,w:b-a,d:d-c,h,bottom:.05}));
export function shade07(p,x,y,z,dx,dz,dy){
   for(const wall of walls07){
      if(abs(p.x-wall.x)<=wall.w*.5&&abs(p.z-wall.z)<=wall.d*.5&&p.y<wall.h)continue;
      if(intersect(wall,p,x-p.x,y-p.y,z-p.z,-.081)===Infinity)continue;
      let blocked=true;
      for(let j=0;j<8;j++){
         if(intersect(wall,p,x+(j&1?dx:-dx)-p.x,y+(j&2?dy:-dy)-p.y,z+(j&4?dz:-dz)-p.z,-.081)===Infinity){blocked=false;break}
      }
      if(blocked)return true
   }
   return false
}

export function morningWorld(scene,near){
  const root=new T.Group();root.name='永安菜场';scene.add(root);root.visible=false;
  const counters=[];
  function solid(o){near.add(o);counters.push(o)}
  for(let v of morningStalls){
     solid(sceneBox(v,0,1.219,7.494,2.491,1.431));
     solid(sceneBox(v,0,2.011,7.626,1.688,3.389,2.731));
     solid(sceneBox(v,0,.621,7.655,1.159,4.815,2.871))
  }
  for(let a of lanes07){
     let v={...a,c:Math.round(cos(a.a)),s:Math.round(sin(a.a))};
     solid(sceneBox(v,0,0,v.w,.969,5.913,4.721));
     for(let s of [-1,1])solid(sceneBox(v,(v.w/2-.374)*s,.033,.681,.841,5.513))
  }
  let mat,dye;
  const rows=[],goods=[];
  function build(i){
     const k=morningRun();
     if(!mat){mat=stockMat();dye=shadeMat()}
     k.set(lanes07[i],arch07);
     for(let j=i*4;j<i*4+4;j++){
        k.set(morningStalls[j],morningBooth);
        const pieces=morningRun(k.shade);pieces.set(morningStalls[j],merchandise);
        const group=pieces.finish(root,mat,dye);
        const mesh=group.goods;
        const geom=mesh.geometry;geom.computeBoundingBox();
        const p=geom.boundingBox.getCenter(new T.Vector3()),r=geom.boundingBox.getSize(new T.Vector3()).multiplyScalar(.501);
        goods[j]={mesh,p,r}
     }
     const x=(lanes07[i].x+bazaar07.x)/2,z=(lanes07[i].z+bazaar07.z)/2;
     rows[i]={x,z,...k.finish(root,mat,dye)}
  }
  function show(x,z,t,level,window){
     const cam=U.fCam.value;
     let d=hypot(x-bazaar07.x,z-bazaar07.z);
     if(!(root.visible=d<182&&cam.y<178&&!(window&&window.i===1&&window.j===6)))return;
     if(rows.length<4){
         if(d<77){while(rows.length<4)build(rows.length)}
         else if(d<115)build(rows.length)
     }
     for(let v of rows){
         let l=hypot(cam.x-v.x,cam.z-v.z,cam.y*.93);
         v.body.visible=l<[87,103,119,148][level];
         v.carpet.visible=l<[35,49,62,87][level];
         v.goods.visible=l<[22,29,36,49][level]
     }
     const top=[25,29,34,42][level];
     for(let {mesh,p,r} of goods){
        mesh.visible=cam.distanceToSquared(p)<top*top&&!shade07(cam,p.x,p.y,p.z,r.x,r.z,r.y)
     }
  }
  return {root,rows,goods,show,counters}
}
