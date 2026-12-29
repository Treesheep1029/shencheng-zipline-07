import * as T from 'three';
import {random} from './scenery';
import {U,noiseGL,lumGL} from './look';
import {corolla} from './corolla';
import {agronomy} from './cropland';
import {calm} from './county';
import {fieldInfo,earthField} from './estuary';
const {min,max,cos,sin,abs,floor,PI,round,hypot}=Math;
const {W,H,S,X,Z}=fieldInfo;
// The small plants move with the wind, but their roots remain in a fixed
// world grid. Only the local neighbourhood ever becomes geometry.
function seedbed(growth){
   const {y,bank,distance}=earthField();
   const a=new Uint8Array(W*H*4),soil=new Uint8Array(W*H*4);
   for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k++){
      let x=i*S+X,n=j*S+Z;
      // Two linearly filtered bytes encode a range of 160 m to a precision of 2.5 mm.
      let v=round((y[k]+7)*409.6);
      soil[k*4+2]=255*growth.shade[k];
      a[k*4]=v>>8;a[k*4+1]=v&255;
      if(distance[k]<.95||n<513||bank[k]>.17||x>=51&&x<477&&n>=594&&n<1140)continue;
      let risk=abs(y[k-W]-y[k+W])+abs(y[k+1]-y[k-1]);
      if(risk>6.68)continue;
      let b=bank[k],shade=growth.shade[k];
      let shoreline=b> -3.7&&x<51;
      let density=.632+.319*max(0,sin(n*.061+x*.034))+.179*cos(x*.161+n*.149);
      let category=x>509?(n>=1113?53:79):x>43&&n>1138?141:n>1302||x< -402?173:111;
      if(shoreline){category=225;density=1}
      const blossom=x<46&&n>558&&(n>1341||x< -366||x< -269&&n<712);
      const paddy=x>=46&&x<511&&n>1140;
      if(blossom||paddy)density=.937+.062*cos(x*.129-n*.206);
      if(risk>3.694)density*=.451;
      if(distance[k]<3.1)density*=calm((distance[k]-.839)/1.718);
      if(growth.bare[k]||growth.exclude?.(x,n))continue;
      a[k*4+2]=255*min(1,density*(1-.368*shade));
      a[k*4+3]=category;
      let crop=255*calm((distance[k]-1.341)/2.874)*calm((-b-3.053)/3.753)*calm((6.437-risk)/2.93);
      if(blossom)soil[k*4]=crop;
      if(paddy)soil[k*4+1]=crop;
      
   }
   let produce=new T.DataTexture(soil,W,H);
   produce.minFilter=produce.magFilter=T.LinearFilter;produce.needsUpdate=true;
   U.fCrops.value=produce;
   let texture=new T.DataTexture(a,W,H);
   texture.minFilter=texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
   return texture
}
function stems(){
   let g=new T.InstancedBufferGeometry(),r=random(69234612);
   let p=[],cl=[],f=[],about=[];
   function stem(angle,dist,height,width,lean,light,petal){
       let x=cos(angle)*dist,z=sin(angle)*dist,d=angle+(r()-.5)*1.233;
       let u=cos(d),v=sin(d);
       let k=p.length/3;
       function tip(t,w,xf,top){
          let h=t*height,l=t*t*lean+xf;
          p.push(x+l*u+v*w,h,z+l*v-u*w);
          about.push(x,z,t);
          cl.push(light,r(),top)
       }
       tip(-.258,-width,0,0);tip(-.258,width,0,0);
       tip(1,0,0,0);f.push(k,k+1,k+2);
       if(petal){
           let size=width*(.951+r()*.314);
           tip(.739,0,-.016,1);
           tip(.91,-size*.813,.008,1);
           tip(1.204,size*.027,-.019,1);
           tip(.99,size*.721,.013,1);
           f.push(k+3,k+4,k+5,k+3,k+5,k+6)
       }
   }
   for(let j=0;j<13;j++){
      let h=1-.38*j/13;
      stem(j*2.399,.013+.349*r(),h*(.498+.389*r()),.018+r()*.038,.079+r()*.249,r(),j===3||j===8||j===11||j===2)
   }
   for(let [name,dict] of [['position',p],['vert',cl],['bend',about]])g.setAttribute(name,new T.Float32BufferAttribute(dict,3));
   g.setIndex(f);
   return g
}
const vs=lumGL+noiseGL+agronomy+`
  uniform sampler2D bed;
  uniform int row;
  varying vec3 pigment;
  attribute vec3 vert,bend;
  void main(){
    float stepSize=.796;
    vec2 key=vec2(ivec2(gl_InstanceID%row,gl_InstanceID/row)-ivec2(row/2))+floor(cameraPosition.xz/stepSize);
    vec2 jitter=vec2(hash(key),hash(key+31.74));
    vec2 base=(key+jitter*.92)*stepSize;
    vec2 q=base+bend.xy;
    vec4 data=texture2D(bed,vec2((q.x+507.)/1426.,(-q.y-339.)/1334.));
    float y=dot(data.rg,vec2(65280.,255.))/409.6-7.;
    float dist=distance(cameraPosition,vec3(base.x,y,base.y));
    float radius=float(row)*stepSize*.5;
    if(jitter.x>data.b+.059||dist>radius||data.b<.061||q.x>917.||q.x< -505.||q.y< -1671.){
       gl_Position=vec4(3.,3.,3.,1.);pigment=vec3(.0);return;
    }
    float h=data.b*(1.-smoothstep(.78*radius,radius,dist));
    vec4 crops=texture2D(fCrops,gardenUV(q));
    float rice=crops.g;
    vec4 plot=vec4(9.,.8,.0,.0);
    if(rice>.05){
      plot=fieldRect(q,y);
      h*=smoothstep(.77,1.271,plot.x)*(.81+.276*plot.y)*(.66+.34*step(.074,plot.y));
    }
    float reeds=smoothstep(.693,.83,data.a);
    float flowers=crops.r;
    float height=h*(.562+.587*jitter.y+.638*rice+.26*flowers+.82*reeds)*smoothstep(.357,1.057,dist);
    float s=sin(.37*q.x+.26*q.y+fTime*1.7+.239*sin(.73*q.y-.9*fTime))+.114*sin(fTime*4.1+q.x);
    float t=max(.0,bend.z);
    float snow=step(2.5,fSeason);
    vec2 sway=t*t*h*(.117+.161*fRain+.107*reeds)*vec2(.86,.52);
    vec2 xz=base+position.xz+sway*s;
    float helper=max(flowers,rice);
    vec3 gap=vec3(q.x,y,q.y)-fMove.xyz;
    float touch=1.-smoothstep(.161,1.42+min(fMove.w*.047,.96),length(gap));
    xz+=t*t*touch*gap.xz*.58;
    height*=1.-.28*touch;
    float bloom=(1.-snow)*step(.866-flowers*.781-rice*.243-.268*reeds,jitter.x+.16*vert.x);
    if(vert.z>.5&&(bloom<.2||helper>.47&&jitter.x>.113+smoothstep(3.,10.,dist))){
       gl_Position=vec4(3.,3.,3.,1.);pigment=vec3(.0);return;
    }
    y+=position.y*height*(1.-.34*snow)-.018;
    gl_Position=projectionMatrix*viewMatrix*vec4(xz.x,y,xz.y,1.);
    float p=.473+.279*vert.x+.214*jitter.x+.196*s;
    vec3 root=vec3(.039,.118,.067),tip=vec3(.399,.602,.142);
    if(fSeason>.5&&fSeason<1.5)tip=vec3(.162,.529,.163);
    if(fSeason>1.5&&fSeason<2.5){tip=vec3(.729,.399,.089);root=vec3(.162,.061,.031);}
    root=mix(root,vec3(.216,.176,.029),rice);
    tip=mix(tip,straw(plot.y),.893*rice);
    root=mix(root,vec3(.381,.474,.526),snow);
    tip=mix(tip,vec3(.963,.992,1.),snow);
    vec3 tint=mix(root,tip,t)*p;
    if(vert.z>.5){
       vec3 petal=mix(vec3(1.,.224,.328),vec3(1.,.723,.928),jitter.y);
       if(vert.x<.5)petal=mix(vec3(.774,.389,.883),vec3(1.,.817,.348),step(.42,jitter.x));
       if(reeds>.114)petal=vec3(.91,.663,.413);
       if(rice>.166)petal=mix(straw(plot.y),vec3(1.,.947,.62),.22);
       if(jitter.y>.687&&rice<.166)petal=vec3(.967,.976,.74);
       if(flowers>.317){petal=poppy(swathe(q)+.281*(jitter.x-.5))*(.777+.3*jitter.y+.1*s);}
       tint=mix(tint,petal*(.25+.784*t),(1.-snow)*step(.866-flowers*.781-rice*.243-.268*reeds,jitter.x+.16*vert.x));
    }
    tint=mix(tint,tint*vec3(1.282,.647,.623)+vec3(.043,.014,.041),fSunset);
    tint=mix(tint,tint*vec3(.124,.188,.431)+vec3(.017,.026,.066),fNight);
    pigment=tint*mix(vec3(1.),vec3(.59,.74,.81),fRain);
  }`;
const fs=`varying vec3 pigment;
void main(){gl_FragColor=vec4(pigment,1.);}`;
export function sward(art){
   const g=stems(),bed=seedbed(art.growth);
   corolla(art,bed);
   const params={...U,bed:{value:bed},row:{value:86}};
   let material=new T.ShaderMaterial({uniforms:params,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide});
   let mesh=new T.Mesh(g,material);mesh.frustumCulled=false;mesh.userData.noMirror=true;mesh.matrixAutoUpdate=false;
   art.scene.add(mesh);
   art.dynamic((x,z,t,q,chart)=>{
      const n=[48,77,107,139][q];
      params.row.value=n;g.instanceCount=n*n;
      mesh.visible=z< -479&&chart<177&&((x<108||x>450)||z< -1069||z> -670)
   })
}
