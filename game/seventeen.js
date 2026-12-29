import {distant17} from './dingdistance';
import {stationPosts} from './dingpost';
import {crown} from './topo';
import {overhead,wireNetwork} from './dingpower';
import * as T from 'three';
import {rollingCast} from './dingcast';
import {passengerDeck} from './dingroom';
import {coachwork} from './dingbody';
import {tramAt,lane17,routeStops} from './dingline';

function groundPatch(parent){
  const geo=new T.PlaneGeometry(4.27,11.667,1,18).rotateX(-Math.PI*.5);
  const mat=new T.ShaderMaterial({
    vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 p;
      void main(){
       vec2 m=abs(p);
       vec2 c=max(m-vec2(.819,4.308),vec2(0.));
       vec2 tyre=(m-vec2(1.098,2.693))*vec2(4.813,3.854);
       float f=.59*exp(-2.54*dot(c,c))+.59*exp(-dot(tyre,tyre));
       gl_FragColor=vec4(.019,.009,.054,min(.916,f));
      }`,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  });
  const mesh=new T.Mesh(geo,mat);mesh.renderOrder=1;mesh.userData.noMirror=true;parent.add(mesh);
  const v=geo.attributes.position;
  let last=NaN;
  return p=>{
     if(last===p.x)return;
     last=p.x;
     for(let i=0;i<v.count;i++){
        const z=v.getZ(i),x=p.x+Math.cos(p.a)*v.getX(i)-Math.sin(p.a)*z;
        let y=crown(x)-p.y+.044;
        v.setY(i,(y+Math.sin(p.pitch)*z)/Math.cos(p.pitch)+.012)
     }
     v.needsUpdate=true
  }
}
export function pullman(g){
 const root=new T.Group(),body=new T.Group(),place={};
 const frame=distant17();
 root.add(body,frame);g.scene.add(root);
 body.userData.noMirror=true;body.userData.reflection=frame;
 frame.visible=false;
 const shade=groundPatch(root),cast=rollingCast(g,body),cabin=passengerDeck(body),outside=coachwork(body),current=overhead(root),feeder=wireNetwork(g),posts=stationPosts(g);
 function draw(t,door=null,state={}){
    const p=state.servicePose||tramAt(t,place);
    root.position.set(p.x,p.y,p.z);root.rotation.set(p.pitch,-p.a,0,'YXZ');
    const near=!state.far;
    body.visible=near;frame.visible=!near;
    body.userData.approximate=!near||state.distance>35||g.book.save.settings.quality<2;
    shade(p);current(p.s);
    if(state.x==null){feeder.show(p.x,p.z);posts.show(p.x,p.z)}
    if(!near)return p;
    const heading=lane17(p.s+3.281).a-lane17(p.s-2.61).a;
    const lean=-.78*Math.atan2(Math.sin(heading),Math.cos(heading));
    outside(p.s,lean,door??p.doors,t,g.weather.rain,p.acc<-.24||p.dock);
    cabin(t,lean,p.acc,state.bell??5);
    cast.show(p,t,lean,state);
    return p
 }
 return {root,draw,cast,posts,feeder,stops:routeStops,place}
}
