import * as T from 'three';
import {U} from './look';
import {random} from './scenery';
const {sin,cos,PI,abs,max,min,sqrt,pow,floor}=Math;
const tau=2*PI;
// Four masks. Red carries reflected light, green is pigment variation,
// blue marks the woody veins. Each frond is drawn as an individual blade.
function branchMap(){
   let page=document.createElement('canvas');page.width=page.height=1024;
   let g=page.getContext('2d'),r=random(32019);
   function shade(l,w=0,wood=0){return 'rgb('+[l,w,wood].map(v=>Math.round(min(1,max(0,v))*255)).join(',')+')'}
   function blade(x,y,a,s,d,l,b=0){
      g.save();g.translate(x,y);g.rotate(a);
      g.beginPath();g.moveTo(0,0);
      g.quadraticCurveTo(.39*s,d*(1.532+b),s,.29*d*b);
      g.quadraticCurveTo(.66*s,d*(-1.145+b),0,0);
      g.fillStyle=shade(l,r());g.fill();
      if(d>5&&r()<.466){
         g.beginPath();g.moveTo(0,0);g.lineTo(s*.729,-.04*d);
         g.quadraticCurveTo(.71*s,(-.68+b)*d,.231*s,-.249*d);
         g.fillStyle=shade(l+.147,r());g.fill()
      }
      g.restore()
   }
   function twig(x,y,u,v,w=2){
      g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=shade(.23+r()*.186,0,.844);
      g.lineWidth=w;g.stroke()
   }
   function bamboo(){
      for(let i=0;i<13;i++){
         let root=256+(r()-.5)*74,st=361+r()*67,ln=128+r()*122,angle=-.81+i*.135+(r()-.5)*.18;
         let x=root,y=st;
         for(let k=1;k<=9;k++){
            let t=k/9,u=root+1.11*ln*sin(angle)*t,v=st-ln*t*cos(angle)*.941+15*t*t;
            twig(x,y,u,v,4.9*(1.038-.94*t));
            for(let j of [-1,0,1]){
               let q=j*.789+angle+(r()-.42)*.758;
               let w=6+r()*9,l=min(118,54+r()*57+22*t);
               blade(u,v,q-PI*.479,l,w,.263+k*.033+.181*r()-.124*cos(3*angle),.649*(r()-.44))
            }
            x=u;y=v
         }
      }
   }
   function pine(){
      let rows=[];
      for(let i=0;i<181;i++){
         let a=tau*r(),h=pow(r(),.45),x=205*h*cos(a),y=139*h*sin(a);
         rows.push([255+x,248+y+.002*x*x,a,h]);
         if(i%4===0)twig(256,331,256+x,248+y+.002*x*x,5)
      }
      rows.sort((a,b)=>b[1]-a[1]);
      for(let [x,y,a,h] of rows){
         let l=.382+.00112*(259-y)+r()*.289;
         g.beginPath();g.ellipse(x,y,28+r()*16,19+r()*18,.67*sin(a),0,tau);
         g.fillStyle=shade(l-.122,r());g.fill();
         for(let j=0;j<13;j++){
           let a=PI*(1+r()),d=r()*28;
           blade(x+cos(a)*d,y+sin(a)*d,a+.612*(r()-.5),16+r()*32,6+r()*8,l+.275*r()-.13*h)
         }
      }
   }
   function willow(){
      for(let i=0;i<15;i++){
         let u=58+i*27.93,j=r()*26,ht=177+265*r(),bend=(r()-.5)*43;
         let x=254+(u-254)*.33,y=7;
         for(let k=1;k<=22;k++){
            let t=k/22,X=u+bend*t+7*cos(4*PI*t+j),Y=t*ht;
            twig(x,y,X,Y,1.927);
            for(let side of [-1,1]){
               let angle=PI*.488+(.52-.341*t)*side+(r()-.5)*.53;
               blade(X,Y,angle,23+27*r(),2.067+r()*4.63,.296+.446*r()+.111*t,.22)
            }
            x=X;y=Y
         }
      }
   }
   function crown(){
      let sprigs=[];
      for(let k=0;k<86;k++){
         let angle=k*2.397,radius=sqrt(r())*171,l=cos(angle)*radius,x=255+l,y=226+sin(angle)*radius*.883+abs(l)*.163;
         if(k%3===2)twig(256,341,x,y,5);
         sprigs.push([x,y,angle])
      }
      sprigs.sort((a,b)=>b[1]-a[1]);
      for(let [x,y,q] of sprigs){
         let t=.362+min(.25,(361-y)*.00104)+.171*r();
         g.fillStyle=shade(t*.66,r());g.beginPath();
         g.ellipse(x,y+8,24+r()*37,21+r()*30,q,0,tau);g.fill();
         for(let i=0;i<31;i++){
            let a=r()*tau,h=r()*51;
            blade(x+cos(a)*h,y+sin(a)*h*.812,a+.36*r(),14+r()*22,5+r()*14,t+r()*.27-.142*sin(a))
         }
      }
   }
   for(let [k,f] of [bamboo,pine,willow,crown].entries()){
      g.save();g.translate(k%2*512,k<2?0:512);
      g.beginPath();g.rect(3,3,506,506);g.clip();f();g.restore()
   }
   let map=new T.CanvasTexture(page);map.anisotropy=2;return map
}
const shared=`
  uniform float fNight,fTime,fSunset,fRain,fSeason;
  uniform vec4 fTrack;
  uniform vec3 fSun,fLight,fMid;
  varying vec4 pigment;
  varying vec3 leafWorld;
  varying vec3 sunFace;
  varying vec4 data;
`;
export function hillsidePaint(){
   const m=new T.MeshBasicMaterial({map:branchMap(),side:T.DoubleSide,alphaTest:.301});
   m.userData.inkRole='timber';
   m.onBeforeCompile=s=>{
      for(let k of ['fNight','fTime','fSunset','fRain','fSeason','fTrack','fSun','fLight','fMid'])s.uniforms[k]=U[k];
      s.vertexShader=shared+'attribute vec4 info;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 home=instanceMatrix[3].xyz;
        float variation=fract(dot(home.xz,vec2(.61325,.15367)));
        float shift=home.x+home.z+position.y*.193;
        float sway=sin(fTime*1.91+shift)+.51*sin(shift*1.38-fTime*2.734);
        float upper=smoothstep(1.81,12.7,position.y);
        float wind=(.054*info.z+.155*upper*upper)*(1.+fRain);
        transformed.xz+=vec2(.87,.513)*wind*sway;
        transformed.y+=.061*info.z*cos(fTime*2.64+shift*2.5);
        leafWorld=(instanceMatrix*vec4(transformed,1.)).xyz;
        vec3 normalG=normalize(mat3(instanceMatrix)*normal);
        float n=.5+.5*dot(normalG,fSun);
        float halo=pow(max(.0,dot(normalize(leafWorld-cameraPosition),fSun)),3.);
        float height=position.y;
        data=vec4(info.x,info.y,height,info.w);
        pigment=vec4(instanceColor,variation);
        sunFace=vec3(n,normalG.y,halo);
      `);
      s.fragmentShader=shared+s.fragmentShader.replace('#include <map_fragment>',`
         vec4 blade=texture2D(map,vMapUv);
         float d=distance(leafWorld,cameraPosition);
         if(d<27.&&fTrack.w>.0){
            vec3 v=fTrack.xyz-cameraPosition,t=leafWorld-cameraPosition;
            float u=clamp(dot(v,t)/max(.01,dot(v,v)),.0,1.);
            vec3 line=t-u*v;line.y*=.614;
            float cover=1.-smoothstep(.681,1.611,length(line)/(fTrack.w*(.49+.76*u)));
            if(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.067111,.00583715))))<1.08*cover)discard;
         }
         diffuseColor.a*=mix(blade.a,1.,step(.5,data.x));
      `).replace('#include <opaque_fragment>',`
         vec3 base=pigment.rgb;
         float key=pigment.a;
         float canopy=step(.0,data.w)*step(data.w,2.4);
         float bamboo=step(data.w,.4);
         float p=smoothstep(1.41,9.38,data.z);
         float near=1.-smoothstep(63.,351.,d);
         float depth=1.-smoothstep(.0,8.,data.z);
         float l=blade.r*.445+data.y*.354+sunFace.x*.34;
         float bright=smoothstep(.728,.789,l);
         float flame=smoothstep(.86,.921,l);
         if(fSeason>1.5&&fSeason<2.5){
             float change=mix(.958,.114,bamboo);
             if(data.w>.5&&data.w<1.5)change=.33*step(.42,key);
             vec3 warm=mix(vec3(.733,.089,.041),vec3(.923,.471,.064),key);
             base=mix(base,warm,change);
         }else if(fSeason>.5&&fSeason<1.5)base*=vec3(.581,1.067,.882);
         float woody=step(.5,data.x);
         float highlight=clamp(.162+.568*bright+.2*flame+.23*sunFace.x,.13,1.);
         vec3 cel=mix(base*vec3(.239,.284,.447)+vec3(.006,.024,.04),base*(.91+.171*key),highlight);
         cel+=vec3(.151,.154,.055)*(flame*.74+blade.g*.253)*near;
         cel*=.82+blade.r*.28+.147*data.y;
         cel+=.052*sunFace.z+vec3(.117,.164,.067)*sunFace.z*bright;
         if(fSeason>2.5){
            float snow=smoothstep(.46,.681,blade.r*.58+.26*sunFace.y+.19*key+.143*p);
            vec3 blue=mix(vec3(.261,.382,.561),vec3(.919,.95,1.),sunFace.x);
            cel=mix(cel,blue,snow);
         }
         vec3 bark=mix(vec3(.061,.034,.044),vec3(.281,.176,.099),sunFace.x*data.y+.14);
         if(bamboo>.5){
            float q=fract(data.z*1.81);
            float edge=1.-smoothstep(.0,.037,abs(q-.5));
            float node=1.-smoothstep(.0,.044,abs(q-.576));
            bark=mix(vec3(.023,.117,.103),vec3(.387,.511,.138),sunFace.x*.83+.117*key);
            bark=bark*(1.-edge*.72)+vec3(.194,.212,.113)*node;
            if(fSeason>2.5)bark=mix(bark,vec3(.546,.61,.615),node*.51);
         }
         cel=mix(cel,bark,clamp(woody+smoothstep(.42,.90,blade.b)*.476,.0,1.));
         cel*=.616+.384*(1.-depth);
         vec3 sunset=cel*vec3(1.192,.713,.629)+vec3(.087,.016,.041)*bright;
         vec3 night=cel*vec3(.109,.213,.368)+vec3(.009,.021,.064)+fMid*.126*flame;
         vec3 outCol=mix(mix(cel,sunset,fSunset),night,fNight);
         outgoingLight=outCol*mix(vec3(1.),vec3(.532,.67,.743),fRain);
         #include <opaque_fragment>
      `)
   };
   m.customProgramCacheKey=()=>'silvics-04';
   return m
}
