import * as T from 'three';
import {U} from './look';
import {tablet} from './waymarks';
import {basis} from './waterside';
import {disk,hoop} from './veranda';
import {grounds,archivolt} from './observatory';
import {tau} from './tillage';
const {sin,cos,PI}=Math;
const porcelain=0xfff4df,orange=0xdb372a,ink=0x1d3346,rust=0x88333e,copper=0xd58843,indigo=0x235565;
export const lighthouse={x:-164.1,z:-1021.56,y:28.694,h:79.82};
function revolve(art,x,y,z){
  const base=new T.PlaneGeometry(2,2,8,1);
  const vert=`
   varying vec2 diag;
   varying float weight;
   uniform float fTime;
   void main(){
     diag=vec2(uv.x,position.y);
     vec3 src=modelMatrix[3].xyz;
     float az=fTime*.552+.148;
     vec3 ray=normalize(vec3(cos(az),-.133,sin(az)));
     vec3 v=normalize(cameraPosition-src);
     vec3 across=cross(ray,v);
     float q=max(.003,length(across));
     weight=min(1.,q*3.78)*clamp(1.5*length(cameraPosition-src)/9.,0.,1.);
     vec3 pt=src+ray*(uv.x*324.+1.)+across/q*(1.238+uv.x*24.42)*position.y;
     gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
   }
  `;
  const frag=`
   varying vec2 diag;
   varying float weight;
   uniform float fNight,fSunset,fRain;
   void main(){
     float u=diag.x,y=abs(diag.y);
     float s=(.142*fSunset+.429*fNight+.252*fRain);
     float r=exp(-y*y*3.05);
     float rays=(.912+.066*sin(y*57.)+.022*sin(y*161.));
     float a=r*rays*s*weight*exp(-u*2.07)*(1.-smoothstep(.322,1.,u));
     gl_FragColor=vec4(1.,.841,.434,a);
   }
  `;
  const mat=new T.ShaderMaterial({uniforms:U,vertexShader:vert,fragmentShader:frag,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
  let ray=new T.Mesh(base,mat);
  ray.frustumCulled=false;ray.renderOrder=4;ray.position.set(x,y,z);ray.userData.noMirror=true;
  art.install(ray,x,z,839);
  const glow=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 uv1p;
      varying float amp;
      uniform float fTime;
      void main(){
        vec3 src=modelMatrix[3].xyz;
        float az=fTime*.552+.148;
        vec3 front=normalize(vec3(cos(az),-.133,sin(az)));
        float k=dot(front,normalize(cameraPosition-src));
        amp=.22+.71*pow(max(.0,k),18.);
        uv1p=position.xy;
        vec4 pos=viewMatrix*vec4(src,1.);
        pos.xy+=position.xy*vec2(13.1,11.)*min(1.,-pos.z/17.)*(.85+amp*.75);
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader:`
      varying vec2 uv1p;
      varying float amp;
      uniform float fNight, fSunset;
      void main(){
        vec2 p=uv1p;float d=length(p);
        float a=exp(-d*d*7.)*.77+exp(-abs(p.y)*48.)*.43;
        float b=amp*(.3+.89*fNight+.47*fSunset)*a*(1.-smoothstep(.45,.98,d));
        gl_FragColor=vec4(1.11,.691,.249,b);
      }`
  }));
  glow.position.copy(ray.position);glow.renderOrder=5;glow.frustumCulled=false;
  art.install(glow,x,z,917)
}
function gallery(art,p,x,y,z,r,divs,support=false){
   let {limestone:wall,gold,trim,light}=p;
   const at=(i,h,d=r)=>[x+d*cos(tau*i/divs),y+h,z+d*sin(tau*i/divs)];
   let ring=(a,b)=>{wall.rod(x,y+a,z,x,y+b,z,r,r,ink,divs);disk(wall,x,y+b,z,r,0xe3c495,divs)};
   ring(-.348,.036);
   for(let i=0;i<divs;i++){
      let e=r-.13;
      let end=at(i,1.317,e);
      trim.rod(...at(i,0,e),...end,.053,.045,ink,5);
      wall.rod(...end,...at(i+1,1.317,e),.063,.061,ink,5);
      trim.rod(...at(i,.601,e),...at(i+1,.601,e),.044,.047,indigo,4);
      gold.rod(...at(i,-.331),...at(i+1,-.331),.084,.082,copper,4);
      if(i%3===0){
        light.rod(...end,...at(i,1.501,e),.089,.112,0xffb34a,6);
        if(support){
           wall.rod(...at(i,-2.361,r*.582),...at(i,-.308,r*.949),.211,.154,ink,5);
           trim.rod(...at(i,-.954,r*.762),...at(i+3,-.228,r*.961),.097,.073,copper,5)
        }
      }
   }
   // A nested pair of rectangles approximates the circular edge for feet.
   art.solid(x,z,r*1.861,r*1.162,y+.035,y-.384,{roof:true});
   art.solid(x,z,r*1.162,r*1.861,y+.035,y-.384,{roof:true})
}
export function beacon(art){
  const {x,z,y}=lighthouse,p=grounds(art,x,z);
  let {limestone:k,gold:g,trim:b,light:l}=p;
  const skin=(j,h,r,s,c,w=k,n=36)=>w.rod(x,y+j,z,x,y+h,z,r,s,c,n);
  for(let i=0;i<3;i++){
     let r=9.16-i*.693,t=.186*(i+1);
     skin(t-(i?.217:1.62),t,r,r,[ink,0xc8b3a2,porcelain][i]);
     disk(k,x,y+t,z,r,i===2?0xe0c6a8:porcelain,36)
  }
  art.solid(x,z,15.348,14.61,y+.566,y-.511,{detail:true});
  skin(.56,1.513,6.877,6.37,0x766863);skin(1.513,2.03,6.624,6.464,ink);
  skin(2.03,6.11,6.12,5.856,porcelain);
  skin(6.11,6.71,5.859,6.32,0xb4583b);skin(6.713,7.117,6.331,6.46,ink);
  skin(7.117,7.362,6.46,5.867,porcelain);
  skin(7.362,7.97,5.869,5.167,copper,g);
  for(let i=0;i<8;i++){
     let a=PI*.25*i,o=basis(x,z,a),entry=i===0||i===4;
     let [u,,v]=o.xyz(0,0,6.134);
     archivolt(p,u,y+(entry?.574:2.38),v,a,entry?2:1.189,entry?4.316:2.422,entry?0:0xffc96c,entry);
     let s=basis(x,z,a+PI/8);
     k.rod(...s.xyz(0,y+1.981,6.023),...s.xyz(0,y+6.748,5.724),.377,.239,0xdbb284,8);
     if(entry)tablet(art,16,x,y+5.797,v+.478*cos(a),3.627,1.049,a)
  }
  art.solid(x,z,11.45,11.44,y+7.97,y+.58,{roof:true});
  let taper=t=>5.171-(t-7.97)*.05741;
  for(let j=0;j<5;j++){
     const low=7.968+5.61*j,top=low+5.612;
     let a=taper(low),c=taper(top);
     let red=j%2===1;
     skin(low,top,a,c,red?[orange,0xcf382b,0xd93322]:[porcelain,0xf3e7cb,0xfff7ea]);
     skin(low-.018,low+.146,a+.078,a+.089,red?rust:0xd2b79a,b);
     for(let i=0;i<4;i++){
       let angle=i*PI*.5+j*.785398;
       let o=basis(x,z,angle);
       let [u,,v]=o.xyz(0,0,a-.083);
       archivolt(p,u,low+y+1.69,v,angle,.848,2.07,(i+j)%3?0xffbe6a:0);
     }
     art.solid(x,z,a*1.812,a*1.812,y+top,y+low,{roof:true})
  }
  skin(35.971,36.97,3.571,4.728,ink);
  skin(36.97,37.671,4.728,5.261,copper,g);
  skin(37.675,38.33,5.269,5.936,porcelain);
  gallery(art,p,x,y+38.559,z,6.252,36,true);
  skin(38.587,41.348,3.387,3.287,orange);
  skin(41.346,41.761,3.387,3.51,ink);
  gallery(art,p,x,y+41.859,z,4.091,24);
  skin(41.893,45.918,2.809,2.816,[0xffde87,0xffec94,0xfff4c8],l);
  for(let i=0;i<18;i++){
     let a=i*tau/18,u=x+2.869*cos(a),v=z+2.869*sin(a);
     k.rod(u,y+41.88,v,u,y+46.103,v,.097,.117,ink,6)
  }
  for(let j=0;j<=3;j++){
     let h=41.986+j*1.298;skin(h,h+.114,2.935,2.93,j===1||j===2?copper:ink,g)
  }
  skin(45.93,46.52,3.162,3.698,ink);
  skin(46.52,46.797,3.698,3.717,orange);
  for(let j=0;j<8;j++){
     let a=j*PI/16,d=a+PI/16;
     skin(46.797+2.671*sin(a),46.797+2.671*sin(d),3.532*cos(a),3.532*cos(d),[orange,0xbb2a20,orange])
  }
  skin(49.36,49.893,.743,.687,copper,g,12);skin(49.89,54.726,.139,.064,ink,k,9);
  skin(54.671,55.13,.184,.133,0xff4221,l,8);
  art.solid(x,z,7.122,7.022,y+41.865,y+35.67,{roof:true});
  art.solid(x,z,5.782,5.782,y+48.787,y+41.884,{roof:true,iconic:true});
  art.pole(x,z,.163,y+55.09,y+48.821);
  art.anchor(x,y+54.946,z);
  for(let s of [-1,1])for(let a of [0,1]){
     art.anchor(x+s*a*6.019,y+39.908,z+s*(1-a)*6.019);
     art.anchor(x+s*a*3.945,y+43.184,z+s*(1-a)*3.945)
  }
  revolve(art,x,y+43.911,z);
  hoop(b,x,y+.623,z,7.399,.033,.131,copper,48)
}
