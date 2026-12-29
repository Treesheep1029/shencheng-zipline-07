import {prepareScroll} from './scrollwing';
// Stencil projection in city space. The open city, route, photo studio and
// the closing presentation all use this same surface and texture.
import * as T from 'three';
import {muralPrints,locatePrint,sizeOf} from './muralbook';
import {wallFace,wallSample} from './wallride';
import {U} from './look';
import {Batch,flat} from './scenery';
const {atan2,hypot,min,max}=Math;
const vs=`
varying vec2 page;
varying float depth;
void main(){
   page=uv;
   vec4 p=modelViewMatrix*vec4(position,1.);
   depth=-p.z;gl_Position=projectionMatrix*p;
}
`;
const fs=`
uniform sampler2D sheet;
uniform float progress,fTime,fNight,fCalm;
uniform vec2 offset;
uniform vec3 fMist;
varying vec2 page;
varying float depth;
float hash21(vec2 n){return fract(sin(dot(n,vec2(42.28,98.77)))*21456.7);}
void main(){
   vec2 p=page;
   vec2 q=offset+.004+p*.492;
   vec3 original=texture2D(sheet,q).rgb;
   float light=dot(original,vec3(.284,.573,.143));
   float grain=hash21(floor(p*478.));
   float fence=sin(141.*p.x+sin(p.y*37.))*sin(27.*p.y-19.*p.x)*.016;
   float head=p.x*.81+p.y*.14+fence+grain*.03;
   float second=(1.-p.y)*.843+p.x*.12-fence+(grain-.5)*.027;
   float third=.53*length((p-.5)*vec2(2.,1.35))+.232*p.y+.033*grain;
   // Dotted blue proof, white outline, screen printed colour, moving lights.
   vec3 base=mix(vec3(.005,.017,.048),vec3(.08,.204,.291),smoothstep(.06,.87,light));
   base+=.013*step(.945,max(fract(p.x*16.),fract(p.y*16.)));
   vec3 line=mix(vec3(.011,.039,.094),vec3(.57,.782,.68),smoothstep(.144,.347,light));
   float s=progress*3.;
   float a=smoothstep(head-.029,head+.025,s),b=smoothstep(second-.028,second+.029,s-1.);
   float c=smoothstep(third-.047,third+.033,s-2.);
   vec3 k=mix(base,line,a);
   k=mix(k,original*(.543+.119*(1.-fNight))+.012,b);
   float rim=sin(1.92*fTime*(1.-fCalm)+p.x*10.+p.y*6.);
   vec3 gloss=original*(.953+.138*fNight+.041*rim)+vec3(.003,.004,.009);
   k=mix(k,gloss,c);
   float sweep=min(min(abs(head-s),abs(second+1.-s)),abs(third+2.-s));
   if(progress>.001&&progress<.999)k+=vec3(.93,.5,.087)*(1.-smoothstep(.003,.032,sweep))*.88;
   // Slight halftone texture goes away before the minified screen aliases.
   float fine=1.-smoothstep(32.,101.,depth);
   k*=1.-.064*fine*step(.8,fract(p.y*163.));
   float fog=smoothstep(39.,344.,depth);
   gl_FragColor=vec4(mix(k,fMist,.84*fog),1.);
}`;
function enclosure(){
   const b=new Batch(),edge=0x0c1730,metal=0x314262,ivory=0xffe8ad,gold=0xfdb140;
   b.box(0,0,-.003,1.029,1.029,.0056,edge);
   for(let s of [-1,1]){
      b.box(0,s*.509,0,1.055,.022,.014,metal);
      b.box(0,s*.504,.008,.994,.003,.002,gold);
      b.box(s*.516,0,0,.019,1.041,.015,edge);
      b.box(s*.507,0,.009,.003,.998,.002,ivory);
      for(let q of [-1,1]){
         b.box(s*.503,q*.505,.009,.058,.029,.004,gold);
         b.box(s*.516,q*.486,.01,.011,.061,.003,ivory);
         b.box(s*.451,q*.51,.008,.012,.013,.002,gold);
         for(let j=0;j<5;j++)b.box(s*(.351+.016*j),q*.509,.008,.009,.005,.002,j%2?gold:ivory)
      }
   }
   return b.mesh(flat,false)
}
function hang(v,near,image,casework){
   const b=locatePrint(near,v),width=sizeOf(v,b);
   const pose=wallSample(b,wallFace(b,v.side),1);
   const group=new T.Group();
   const z=v.i%4;
   let material=new T.ShaderMaterial({
      uniforms:{sheet:{value:image},offset:{value:new T.Vector2(z%2*.5,z<2?.5:0)},
        progress:{value:0},fTime:U.fTime,fCalm:U.fCalm,fNight:U.fNight,fMist:U.fMist},
      vertexShader:vs,fragmentShader:fs,toneMapped:false
   });
   const board=new T.Mesh(new T.PlaneGeometry(1,1),material);
   board.position.z=.001;
   group.add(board,casework.clone());
   const offset=.463;
   group.position.set(pose.cx+pose.nx*offset,v.y+.816,pose.cz+pose.nz*offset);
   group.rotation.y=atan2(pose.nx,pose.nz);
   group.scale.setScalar(width);
   group.visible=false;
   group.userData.noMirror=true;
   return {v,b,pose,group,board,width,material}
}
export function gallery(g){
   const {cam,world,scene}=g;
   const sheet=new T.TextureLoader(),casework=enclosure(),layer=new T.Group();
   prepareScroll(()=>g.tweaked());
   const images=window.PRINTS.slice(0,3).map(url=>{
      let tx=sheet.load(url,()=>g.tweaked());tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx
   });
   scene.add(layer);layer.userData.noMirror=true;
   const items=muralPrints.map(q=>hang(q,world.near,images[q.zone],casework));
   for(let q of items)layer.add(q.group);
   let preview=null;
   function refresh(){
      const s=g.book.save,job=g.d?.step?.paint,view=preview||job;
      const p=cam.position;
      for(let {v,b,group,material,pose} of items){
         const focus=view?.i===v.i;
         const active=focus||s.settings.showPrints&&!!s.records[v.id];
         group.visible=!!(active&&hypot(p.x-b.x,p.z-b.z)<365&&
            ((p.x-pose.cx)*pose.nx+(p.z-pose.cz)*pose.nz)>.37);
         if(!group.visible)continue;
         material.uniforms.progress.value=focus?max(0,min(1,view.progress)):1
      }
   }
   function show(v){preview=v;refresh()}
   return {layer,items,show,refresh}
}

