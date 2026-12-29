import * as T from 'three';
import {artBounds,cell,signage} from './shopprint';
import {U,noiseGL} from './look';
import {interior} from './setwork';
import {cutFragment} from './sightline';
const shaderHeader=`
 varying vec3 wPoint, shopNormal, shopLocal;
 varying float shopSurf;
 varying vec2 shopUV;
 uniform float fTime;
`;
const ink=`
  vec3 p=wPoint;
  vec3 N=normalize(shopNormal),V=normalize(cameraPosition-p);
  vec3 tint=diffuseColor.rgb;
  vec3 n=abs(N);
  float kind=floor(shopSurf+.5);
  float shine=pow(max(0.,1.-abs(dot(N,V))),3.);
  vec2 st=n.y>.6?p.xz:n.x>.68?p.zy:p.xy;
  float paper=hash(floor(st*449.21));
  float grain=1.;
  if(kind==1.){
     vec2 beam=vec2(st.x*2.2,st.y*48.);
     beam.y+=.66*sin(beam.x*.97)+snoise(beam*.25);
     grain=.77+snoise(beam)*.277+snoise(beam*vec2(.67,.156))*.26;
  }else if(kind==2.)grain=.97+.081*paper;
  float ground=smoothstep(.061,.74,p.y);
  float closeness=1.-smoothstep(10.,41.,distance(p,cameraPosition));
  float soft=.85+.15*ground;
  float lambert=dot(N,normalize(vec3(.16,.82,.541)));
  vec3 fill=vec3(1.,.698,.461)*(.147+.175*ground+.106*max(.0,-N.y));
  vec3 c=.776*outgoingLight+(fill*(.324+.895*fNight)+vec3(.039,.031,.053))*tint;
  float hot=max(.0,dot(V,reflect(normalize(vec3(.459,-.706,.531)),N)));
  float gloss=smoothstep(.69,.81,hot)*.08+smoothstep(.921,.963,hot)*.37;
  if(kind==3.||kind==5.){
     c+=tint*mix(vec3(.629,.597,.67),vec3(.39,.72,.89),fNight)*(.09+.23*shine+.241*step(.36,lambert));
     c+=vec3(.114,.074,.04)*(.3+.7*step(.29,hot))+vec3(1.,.82,.43)*gloss;
  }
  c*=grain*soft;
  c+=.047*shine*ground*vec3(.82,.61,.99);
  if(kind==6.||kind==9.){
     float blink=1.-.34*step(.925,sin(fTime*4.134+p.x+p.z));
     c=tint*(.92+.762*fNight)*(kind==6.?1.:blink);
  }
  if(kind>=10.&&kind<=13.){
      vec3 label=texture2D(placard,shopUV).rgb;
      vec3 lightA=vec3(.891,.803,.813)+.31*vec3(1.,.92,.81)*step(.02,lambert);
      if(kind==13.)lightA+=.227*sin(shopLocal.y*8.+shopLocal.x*9.+fTime*2.);
      if(kind==12.)lightA*=.795;
      float emit=kind==11.?.94:kind==10.?.36:.11;
      c=label*(lightA+.86*emit*fNight+emit*.274)*(kind==12.?.66+.32*ground:1.);
      c+=vec3(.027,.017,.034)*(.77+.54*shine);
  }
  if(kind>=32.&&kind<64.){
      float id=mod(kind-32.,16.);
      vec3 right=normalize(vec3(N.z,0.,-N.x)+vec3(.001,.0,.0));
      vec2 cam=-vec2(dot(V,right),V.y)*.211/max(.21,dot(V,N));
      vec2 uv=.5+(shopUV-.5)*.855+cam;
      if(shopLocal.x<-1.89)uv.x=1.02-uv.x;
      if(shopLocal.x>1.89)uv=vec2(.55,.52)+(uv-.5)*.82;
      vec2 bounds=(.5-abs(uv-.5));
      vec2 coord=vec2(mod(id,4.),3.-floor(id*.25));
      vec2 bounce=abs(fract((uv+1.)*.5)*2.-1.);
      vec2 tile=(coord+clamp(bounce,.012,.988))*.25;
      vec3 room=kind<48.?texture2D(shops,tile,.02).rgb:texture2D(lobbies,tile,.02).rgb;
      float edge=min(bounds.x,bounds.y);
      if(edge<0.){
        vec3 side=vec3(.209,.084,.062)+room*.17;
        float t=abs(edge);
        if(bounds.y<bounds.x&&uv.y<.0)side=vec3(.256,.145,.106)*(.643+.33*fract(uv.x*12.)+.12*t);
        if(bounds.y<bounds.x&&uv.y>1.)side=vec3(.24,.117,.064)*(.826+.167*fract(uv.y*17.));
        room=mix(room,side,1.-smoothstep(-.056,.0,edge));
      }
      vec2 wind=abs(shopUV-.5)*2.;
      float corner=1.-smoothstep(.71,1.,max(wind.x,wind.y));
      vec3 reflected=mix(vec3(.021,.036,.094),mix(fHorizon,fMid,.59),smoothstep(-.39,.591,reflect(-V,N).y));
      float veil=(.58+.34*corner)*(.857-.313*shine+.337*fNight);
      float line=smoothstep(.13,.189,fract((dot(V,right)-V.y)*1.138+shopUV.x*.35))*(1.-smoothstep(.211,.93,fract((dot(V,right)-V.y)*1.138+shopUV.x*.35)));
      c=room*veil+reflected*(.106+.33*shine)*(.41+.53*line)*(1.-.617*fNight);
      c+=vec3(.016,.022,.047)+.025*line*(1.-fNight);
  }
  c*=1.+(.031*paper-.013)*closeness;
  outgoingLight=c;
`;
export function parcelMaterial(){
 const {atlas,inside,lobby}=signage();
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 m.userData.inkRole='highstreet';m.customProgramCacheKey=()=>'parcel-3';
 m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,U,{placard:{value:atlas},shops:{value:inside},lobbies:{value:lobby}});
   shader.vertexShader='attribute float desk;\n'+shaderHeader+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     shopUV=uv;shopSurf=desk;shopLocal=position;
     if(desk==13.){
        float slack=clamp(3.91-position.y,.0,1.41);
        float time=fTime*2.65+position.x*1.6;
        transformed.z+=slack*(.079*sin(time+4.16*position.y)+.036*sin(5.84*position.x+fTime*3.75));
        transformed.x+=slack*.047*cos(time+2.504*position.y);
     }
     shopNormal=mat3(modelMatrix)*normal;
     wPoint=(modelMatrix*vec4(transformed,1.)).xyz;
   `);
   shader.fragmentShader=shaderHeader+noiseGL+`
      uniform sampler2D placard,shops,lobbies;
      uniform vec3 fHorizon,fMid;
      uniform float fNight;
      uniform vec4 fTrack;
      const float occlusion=-1.;
   `+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+cutFragment).replace('#include <opaque_fragment>',ink+'\n#include <opaque_fragment>')
 };
 // Expose the maps even before the first visible shop creates its meshes.
 return {mat:m,printMaps:[atlas,inside,lobby]}
}
const plane=new T.PlaneGeometry(1,1),flag=new T.PlaneGeometry(1,1,4,12);
export function glassWorks(seed,material){
 const host=new T.Group(),k=interior(host,0xfffbce,seed+440134);
 const panels=[];
 function poster(x,y,z,w,h,id,n=0,surf=10,a=0,p=0,r=0){
   const g=surf===13?flag:plane;
   const bounds=n<0?[0,0,1,1]:cell(...artBounds[n],id);
   const code=n<0?32+id:surf;
   k.bake(g,x,y,z,w,h,1,0xffffff,-1-panels.length,1,a,p,r);
   panels.push({g,bounds,code})
 }
 function seal(){
    const mesh=k.finish();
    host.remove(mesh);const geo=mesh.geometry;
    const desk=geo.attributes.desk.array;
    const uv=new Float32Array(desk.length*2);
    for(let n=0;n<desk.length;n++)if(desk[n]<0){
       const {g,bounds:[l,b,r,t],code}=panels[-1-desk[n]];
       const st=g.attributes.uv;
       for(let j=0;j<st.count;j++){
          desk[n+j]=code;
          uv[(n+j)*2]=l+(r-l)*st.getX(j);
          uv[(n+j)*2+1]=b+(t-b)*st.getY(j)
       }
       n+=st.count-1
    }
    geo.setAttribute('uv',new T.BufferAttribute(uv,2));
    mesh.material.dispose();mesh.material=material;
    geo.computeBoundingSphere();return mesh
 }
 return {...k,poster,seal}
}
