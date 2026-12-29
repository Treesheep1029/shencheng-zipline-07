import * as T from 'three';
import {Batch,random} from './scenery';
import {U,lumGL,noiseGL} from './look';
import {cutFragment} from './sightline';
import {handbill,Type07} from './mornprint';
import {pos07} from './mornbook';
export const soot=0x232637,green=0x005448,leaf=0x28844a,bamboo=0xe0a251,twig=0x966039,oak=0x75412f,ruby=0xce3625,
     rust=0x8b3426,beige=0xf3c592,gilt=0xffb445,iron=0x486271,ivory=0xffedc4,plum=0x703038,gray=0xcddcdf,blue=0x153e56;
const {sin,cos}=Math;
// One draw call for the structure of each street and one for its produce.
// Labels, cloth and little bulbs have a separate shading mode in that batch.
export function stockMat(){
   let m=new T.MeshLambertMaterial({map:handbill(),side:T.DoubleSide,vertexColors:true});
   m.userData.inkRole='morning';
   m.customProgramCacheKey=()=>'morning-18';
   m.onBeforeCompile=q=>{
      Object.assign(q.uniforms,U);
      const share='varying vec3 wPoint; varying float shopInk;\n';
      q.vertexShader=share+'attribute float finish07;uniform float fTime,fCalm;\n'+q.vertexShader
        .replace('#include <begin_vertex>',`
           #include <begin_vertex>
           shopInk=finish07;
           if(finish07>3.55&&finish07<4.45){
              float wave=1.52*fTime+position.x*1.32-position.z*.868;
              float reach=clamp((3.48-position.y)*1.277,.0,1.);
              if(position.y>4.)reach=.63;
              float ripple=(sin(wave)+.334*sin(2.4*wave+position.y*2.))*(1.-fCalm);
              transformed+=reach*ripple*vec3(.026,.011,.038);
           }
        `).replace('#include <project_vertex>',`
           #include <project_vertex>
           wPoint=(modelMatrix*vec4(transformed,1.)).xyz;
        `);
      q.fragmentShader=share+lumGL+noiseGL+'uniform vec4 fTrack;\n'+q.fragmentShader
        .replace('#include <clipping_planes_fragment>',`
          #include <clipping_planes_fragment>
          float occlusion=-1.;
          `+cutFragment)
        .replace('#include <map_fragment>',`
           if(shopInk>.51&&shopInk<1.49){diffuseColor*=texture2D(map,vMapUv);}
        `)
        .replace('#include <opaque_fragment>',`
           vec3 base=diffuseColor.rgb;
           float kind=shopInk;
           vec3 n=inverseTransformDirection(normalize(normal),viewMatrix);
           float near=1.-smoothstep(18.,54.,distance(cameraPosition,wPoint));
           float fleck=(hash(floor(wPoint.xz*69.+wPoint.y*vec2(23.,85.)))-.5)*.033*near;
           float rim=pow(max(.0,1.-abs(dot(normalize(vViewPosition),normalize(normal)))),3.);
           float outside=smoothstep(2.65,4.7,wPoint.y);
           vec3 fire=vec3(1.,.64,.31);
           vec3 cream=vec3(1.,.89,.69);
           float low=smoothstep(.13,1.371,wPoint.y);
           float sunlight=smoothstep(.27,.31,dot(n,normalize(fSun+vec3(.01,.08,.0))));
           vec3 shade=base*(vec3(.986,.884,.806)*(.11+sunlight*.062)+fNight*mix(.527*cream,vec3(.23,.281,.466),outside));
           vec3 light=outgoingLight*.829+shade;
           light+=base*(fleck+.069*rim)*(.72+fNight);
           light+=smoothstep(.638,.75,n.y)*base*.035*(1.-fRain);
           light*=mix(.698,1.,low);
           if(kind>.51&&kind<1.49){
               light=light*.494+base*(vec3(.736,.692,.556)+.168*fNight*fire);
           }else if(kind>2.51&&kind<3.49){
               light=base*(1.29+fNight*1.19)+rim*fire*.23;
           }else if(kind>3.51&&kind<4.49){
               light+=base*cream*(.147+fNight*.225);
           }else if(kind>4.51){
               float band=smoothstep(.371,.39,dot(n,normalize(vec3(-.337,.76,.61))));
               light=light*.832+base*(.128+.26*band+fNight*.255);
               light+=cream*rim*.054;
               float spec=dot(n,normalize(vec3(.61,.72,.22)));
               light+=smoothstep(.945,.983,spec)*cream*.13;
           }
           outgoingLight=light;
           #include <opaque_fragment>
        `)
   };
   return m
}
export function shadeMat(){
   const m=new T.ShaderMaterial({
      uniforms:U,transparent:true,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-.731,polygonOffsetUnits:-.536,
      vertexShader:`attribute vec3 shade07;
        varying vec2 xy;varying vec3 amount;
        void main(){xy=uv;amount=shade07;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
      `,
      fragmentShader:`varying vec2 xy;varying vec3 amount;uniform float fNight;
        void main(){
           float u=amount.y<.5?max(abs(xy.x),abs(xy.y)):length(xy);
           float k=(1.-smoothstep(amount.z,1.,u))*abs(amount.x);
           if(amount.x<.0){gl_FragColor=vec4(1.,.496,.096,k*(.133+.867*fNight));}
           else gl_FragColor=vec4(.014,.011,.033,k*(1.-.33*fNight));
           #include <colorspace_fragment>
        }`
   });
   m.userData.inkRole='earlyshade';return m
}
function groupBox(){
   let b=new Batch();
   b.uv=[];b.mix=[];
   b.soft=(x,y,z,w,d,k,round=1,start=.02)=>{
      let u=w*.5,v=d*.5;
      b.face([x-u,y,z-v],[x-u,y,z+v],[x+u,y,z+v],[x+u,y,z-v],0xffffff);
      b.uv.push(-1,-1,-1,1,1,1,1,-1);
      for(let j=0;j<4;j++)b.mix.push(k,round,start)
   };
   return b
}
function offset(b,n,v){
   const {c,s,x,z}=v;
   for(let i=n;i<b.p.length;i+=3){
       let u=b.p[i],f=b.p[i+2];
       b.p[i]=x+c*u+s*f;b.p[i+2]=z-s*u+c*f
   }
}
export function morningRun(shared){
  const b=new Batch(),light=new Batch(),fabric=new Batch(),ad=new Type07(),orn=new Batch(),card=new Type07(),food=new Batch(),shade=shared||groupBox();
  const layers=[b,light,fabric,ad,orn,card,food,shade];
  function set(v,make){
     const a=v.a||0,c=cos(a),s=sin(a),anchor={x:v.x,z:v.z,c,s},first=layers.map(w=>w.p.length);
     const r=random(60722+(v.id??v.i??0)*2723+Math.floor(v.x*1129));
     make({b,light,fabric,ad,orn,card,food,shade,r},v);
     for(let i=0;i<layers.length;i++)offset(layers[i],first[i],anchor)
  }
  function collect(mat,pieces){
     let size=0,n=0;
     for(let [layer] of pieces){size+=layer.p.length/3;n+=layer.idx.length}
     if(!size)return;
     const geo=new T.BufferGeometry();
     const pos=new Float32Array(size*3),col=new Float32Array(size*3),uv=new Float32Array(size*2),fin=new Uint8Array(size);
     const face=size>=65535?new Uint32Array(n):new Uint16Array(n);
     let at=0,i=0;
     for(let [layer,k] of pieces){
        pos.set(layer.p,at*3);col.set(layer.c,at*3);if(layer.uv)uv.set(layer.uv,at*2);
        for(let id of layer.idx)face[i++]=id+at;
        const end=at+layer.p.length/3;fin.fill(k,at,end);at=end
     }
     geo.setAttribute('position',new T.BufferAttribute(pos,3));
     geo.setAttribute('color',new T.BufferAttribute(col,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));
     geo.setAttribute('finish07',new T.BufferAttribute(fin,1));
     geo.setIndex(new T.BufferAttribute(face,1));geo.computeVertexNormals();geo.computeBoundingSphere();
     let mesh=new T.Mesh(geo,mat);mesh.matrixAutoUpdate=false;return mesh
  }
  function finish(parent,mat,dye){
     let body=collect(mat,[[b,0],[light,3],[ad,1],[fabric,4]]),goods=collect(mat,[[orn,0],[card,1],[food,5]]),carpet;
     if(!shared&&shade.p.length){
        carpet=shade.mesh(dye,false);
        carpet.geometry.setAttribute('uv',new T.Float32BufferAttribute(shade.uv,2));
        carpet.geometry.setAttribute('shade07',new T.Float32BufferAttribute(shade.mix,3));
        carpet.renderOrder=-1;
     }
     for(let m of [body,goods,carpet])if(m)parent.add(m);
     return {body,goods,carpet}
  }
  return {set,finish,shade}
}
export function sceneBox(v,u,z,w,d,h,bottom=0){
    let p=pos07(v,u,z);
    return {x:p.x,z:p.z,w:v.c?w:d,d:v.c?d:w,h,bottom,detail:true,shop:true,early:true}
}
export function tarpTrail(b,p,t,c,w=.021,n=6){
   let prev=p;
   for(let i=1;i<=n;i++){
     let point=t(i/n);
     b.rod(...prev,...point,w,w,c,4);
     prev=point
   }
}
