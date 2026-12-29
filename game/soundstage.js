import * as T from 'three';
import {interior,v} from './setwork';
import {paperShop} from './paperwork';
import {furnish} from './furnish';
import {playerOnSet} from './onset';
import {canteen} from './canteen';
import {mechBay} from './mechbay';
import {radioStudio} from './onair';
import {U} from './look';
import {indoorWalk} from './carpet';
export function buildRoom(g,id=0){
 const room=new T.Scene(),cam=new T.PerspectiveCamera(47,innerWidth/innerHeight,.035,122);
 room.background=new T.Color(0x141125);
 let hemi=new T.HemisphereLight(0xffdbae,0x9279e1,1.32);
 const rim=new T.DirectionalLight(0x9cd6ff,1.453);
 rim.position.set(5,3,-4);
 let key=new T.DirectionalLight(0xffc389,2.162);
 key.position.set(4.4,7.2,2.46);key.castShadow=true;
 Object.assign(key.shadow.camera,{left:-7,right:7,top:6,bottom:-6,near:.17,far:19});
 key.shadow.camera.updateProjectionMatrix();
 key.shadow.mapSize.set(1536,1536);key.shadow.normalBias=.012;key.shadow.bias=-.00036;
 room.add(hemi,key,key.target,rim);
 let k=interior(room),print=paperShop(k),f=furnish(k,print);
 let info=([radioStudio,mechBay,canteen][id]||radioStudio)(k,f,print,g),mesh=k.finish();
 const nav=indoorWalk(k.blocks);
 const reverse=info.reverse?room.children.slice(room.children.findIndex(o=>o.isMesh&&o.geometry.attributes.desk!==undefined)+2):[];
 const host=playerOnSet(k,...info.host),hero=playerOnSet(k,0,...info.spawn,g.book.save.theme);
 k.clean(()=>key.shadow.dispose());
 let now=0;
 const look=(from,to,fov=47)=>{cam.position.set(...from);cam.lookAt(...to);cam.aspect=innerWidth/innerHeight;cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()};
 look([1.43,2.96,5.119],[-.14,1.25,-1.19],48);
 function update(t,dt){
    k.frame(t,dt);now=t
 }
 function render(focus=0,blur=0){
    for(let m of reverse)m.visible=cam.position.z<3.781;
    const vis=g.visual,store=[U.fTime.value,U.fNight.value,U.fScan.value.w,U.fEnergy.value,vis.focus,vis.aperture,vis.cabin,vis.compensate];
    let oldRain=U.fRain.value;U.fRain.value=0;U.fTime.value=now;U.fNight.value=.79;U.fScan.value.w=-1;U.fEnergy.value=0;
    vis.focus=focus;vis.aperture=blur;vis.cabin=0;vis.compensate=0;
    try{g.roomFrame(room,cam)}
    finally{
      [U.fTime.value,U.fNight.value,U.fScan.value.w,U.fEnergy.value,vis.focus,vis.aperture,vis.cabin,vis.compensate]=store;U.fRain.value=oldRain
    }
 }
 return {k,info,mesh,nav,hero,host,room,cam,update,render,look,dispose:k.dispose}
}
