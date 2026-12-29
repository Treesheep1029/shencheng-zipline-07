import {tidal16} from './tidal16';
import {parcelVan} from './v08';
import {fireBike} from './sparrow77';
import {projectorCar} from './pursuitcar';
import {wutong} from './wutong';
import {seaFold} from './seafold';
import {coach,alloy} from './coach';
import {polar01} from './polar01';
import * as T from 'three';

// A car can pitch and roll independently of the road. The contact patch
// follows the deck and the four wheel centres, not the suspension animation.
const contacts=new Map();
const footprint=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function ground(track=.834,axle=1.291,rear=axle,body=2.15,rise=0){
  const key=[track,axle,rear,body,rise].join(',');
  if(!contacts.has(key)){
    const bike=track===0;
    const half=track+(bike?.224:.142),extent=half+(bike?.444:.756),length=body+(bike?.53:.815);
    const W=96,H=172,data=new Uint8Array(W*H*4);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const x=Math.abs((i+.5)/W*2-1)*extent,z=(1-2*(j+.5)/H)*length;
      const u=x/half,v=z/body;
      const shape=Math.pow(u**6+v**6,1/6);
      const box=Math.hypot(Math.max(0,x-half+.277),Math.max(0,Math.abs(z)-body+.306));
      const occlusion=(.43*(1-T.MathUtils.smoothstep(shape,.62,1.25))+
          .39*(1-T.MathUtils.smoothstep(box,.008,bike?.625:.974)))*(bike?.74:1);
      const slip=Math.abs(x-track),gap=Math.abs(z+(z<0?axle:-rear));
      const lip=(bike?.079:.149);
      const distance=Math.hypot(Math.max(0,slip-lip),Math.max(0,gap-.07));
      const hover=rise>0&&z<0;
      const weight=.958*Math.exp(-distance*distance*33.2)*(hover?(1-rise)**2:1);
      const fade=rise?1-rise*T.MathUtils.smoothstep(.39-z,.04,1.37)*.888:1;
      const patch=1-(1-occlusion*fade)*(1-weight);
      // This texture is linear. The previous purple midtone could brighten
      // unlit asphalt instead of darkening it.
      data.set([1,1,3,Math.round(255*patch)],(j*W+i)*4)
    }
    const tex=new T.DataTexture(data,W,H);
    tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;tex.needsUpdate=true;
    const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    const plane=new T.Mesh(footprint,mat);
    plane.scale.set(2*extent,1,2*length);
    plane.position.y=.014;plane.userData.footprint=true;
    plane.userData.tread={track,axle,rear};
    contacts.set(key,plane)
  }
  return contacts.get(key).clone()
}
const roadTwist=new T.Euler(0,0,0,'YXZ'),slope=new T.Quaternion(),patches=new WeakMap();
export function roadContact(c){
 const mesh=c.mesh;
 if(!patches.has(mesh)){
    const patch=mesh.children.find(o=>o.userData.footprint);
    if(patch)mesh.userData.tread=patch.userData.tread;
    patches.set(mesh,patch)
 }
 const patch=patches.get(mesh);
 if(!patch)return;
 patch.visible=!c.jump&&!c.foil&&!(c.fold>.53);
 if(!patch.visible)return;
 roadTwist.set(c.basePitch||0,-c.a,c.baseRoll||0,'YXZ');
 slope.setFromEuler(roadTwist);
 patch.quaternion.copy(mesh.quaternion).invert().multiply(slope)
}
export function makeCar(style=0,color=0xff4a28,wrap=0){
  if(style===8)return tidal16(color,wrap,ground);
  if(style===5)return parcelVan(color,wrap,ground,alloy(5));
  if(style===6)return fireBike(color,wrap,ground);
  if(style===11)return projectorCar(color,wrap,ground);
  if(style===10)return wutong(color,wrap,ground,alloy(4));
  if(style===9){const m=coach(style,color,ground,wrap);seaFold(m,color);return m}
  if(style===7)return polar01(color,wrap,ground);
  return coach(style,color,ground,wrap)
}
