import * as T from 'three';
import {lumGL,noiseGL,U} from './look';
import {agronomy} from './cropland';
const {sin,cos,PI}=Math;
function plant(grain){
   const p=[],a=[],idx=[];
   function pt(x,y,z,v,l,w=0){
      let i=p.length/3;p.push(x,y,z);a.push(v,l,w);return i
   }
   function strip(u,v,x,y){
      idx.push(u,v,x);
      if(y!=null)idx.push(u,x,y)
   }
   const hue=grain?4:0;
   let h=grain?.91:1;
   for(let d=0;d<2;d++){
      let r=grain?.01:.014,u=d*r,v=(1-d)*r;
      strip(pt(-u,-.082,-v,hue,.327),pt(u,-.082,v,hue,.462),
            pt(.66*u,h,.66*v,hue,.88),pt(-.66*u,h,-.66*v,hue,.63))
   }
   for(let j=0;j<3;j++){
       let b=.176+.18*j,s=j*2.38;
       let leaf=(t,w,v,l)=>pt(t*cos(s)-w*sin(s),b+v,t*sin(s)+w*cos(s),hue,l);
       let dx=grain?.023:.059;
       strip(leaf(0,0,0,.474),leaf(.12,-dx,.121,.726),leaf(grain?.27:.198,0,grain?.289:.213,1),leaf(.117,dx,.152,.925))
   }
   if(grain){
      const ear=(r,w,k,y,l)=>pt(r*cos(k)-w*sin(k),y,r*sin(k)+w*cos(k),5,l);
      for(let row=0;row<9;row++){
         let y=.874+row*.0165,k=row*2.459;
         let w=.0137,r=.058-.038*row/9;
         strip(ear(.0,0,k,y,.412),ear(r*.63,-w,k,y+.021,.751),
          ear(r*1.24,0,k,y+.068,1.19),ear(r*.69,w,k,y+.024,1))
      }
      strip(pt(-.011,.877,0,5,.51),pt(.011,.877,0,5,.77),pt(0,1.126,.0,5,1.09))
   }else{
       const petal=(b,x,z,y,v,l)=>pt(cos(b)*x-sin(b)*z,1+y,sin(b)*x+cos(b)*z,v,l,1);
       const core=pt(0,1.027,0,2,1,1);
       const band=[];
       for(let i=0;i<8;i++){
          let b=i*PI*.25,h=sin(i*2.4)*.019;
          strip(petal(b,.012,0,.0,1,.287),petal(b,.096,-.044,.026,1,.798),
                petal(b,.146,.0,.048+h,1,1.353),petal(b,.085,.047,.014,1,.658));
          band.push(petal(b,.042,0,.017,2,i%2?.655:.79))
       }
       for(let i=0;i<8;i++)strip(core,band[i],band[(i+1)%8])
   }
   let g=new T.InstancedBufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('plant',new T.Float32BufferAttribute(a,3));g.setIndex(idx);
   return g
}
const vs=lumGL+noiseGL+agronomy+`
uniform sampler2D bed;
uniform int row;
uniform float spacing;
varying vec3 pigment;
attribute vec3 plant;
void main(){
  bool grain=plant.x>3.;
  vec2 key=vec2(ivec2(gl_InstanceID%row,gl_InstanceID/row)-ivec2(row/2))+floor(cameraPosition.xz/spacing);
  vec2 scatter=vec2(hash(key+16.9),hash(key-237.4));
  vec2 root=(key+scatter*.88)*spacing;
  vec2 uv=gardenUV(root);
  vec4 data=texture2D(bed,uv);
  vec4 cover=texture2D(fCrops,uv);
  float y=dot(data.rg,vec2(65280.,255.))/409.6-7.;
  vec3 base=vec3(root.x,y,root.y);
  float dist=distance(base,cameraPosition);
  float reach=float(row)*spacing*.5;
  float density=grain?cover.g:cover.r;
  if(dist>reach||density<.327||data.b<.227||fSeason>2.5||root.x< -505.||root.y< -1670.){
     pigment=vec3(0.);gl_Position=vec4(3.,3.,3.,1.);return;
  }
  float fade=1.-smoothstep(.713*reach,reach,dist);
  float size=fade*data.b*(.742+.567*scatter.y)*smoothstep(.381,1.261,dist);
  vec3 c=vec3(.114,.412,.081);
  float inclination=.4+.48*scatter.x;
  vec3 v=position;
  float phase=hash(key+43.66);
  float height=.858+.147*phase;
  if(grain){
     vec4 plot=fieldRect(root,y);
     if(plot.x<.811||plot.y<.114&&fSeason<1.5){
        pigment=vec3(0.);gl_Position=vec4(3.,3.,3.,1.);return;
     }
     height=1.092*(.883+.264*phase);
     height*=smoothstep(.81,1.181,plot.x);
     c=straw(plot.y);
     if(plant.x>4.5)c=mix(c,vec3(1.,.92,.42),.36+.29*scatter.x);
     else c=mix(vec3(.074,.222,.036),c,.86*position.y);
     float drop=smoothstep(.732,1.24,v.y);
     v.x+=drop*.191;
     v.y-=.17*drop;
  }else{
     if(plant.z>.5){
        float a=(phase-.37)*1.148;
        vec3 t=v-vec3(.0,1.,.0);
        t.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*t.yz;
        t.xy=mat2(cos(inclination),sin(inclination),-sin(inclination),cos(inclination))*t.xy;
        v=t+vec3(.0,1.,.0);
        float band=swathe(root)+.267*(phase-.53);
        c=poppy(band)*mix(vec3(.977,.733,.816),vec3(1.14,1.096,.934),phase);
        vec3 core=mix(vec3(.301,.062,.032),vec3(1.14,.722,.046),step(.36,c.b));
        if(plant.x>1.5)c=core;
        else c=mix(c,vec3(.973,.877,.804),.074+.094*phase);
     }
  }
  float rot=(scatter.x-.491)*(grain?2.79:5.71);
  v.xz=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*v.xz;
  float t=plant.z>.5?1.:max(.0,position.y);
  float sweep=sin(dot(root,vec2(.398,.24))+fTime*1.822+.313*phase)+.193*sin(3.1*fTime+root.y);
  float gust=(.119+.131*fRain)*sweep;
  vec3 gap=base-fMove.xyz;
  float touch=1.-smoothstep(.161,1.42+min(fMove.w*.047,.96),length(gap));
  float lean=t*t;
  v.y*=height*(1.-.28*touch);
  v.xz+=lean*(vec2(.92,.53)*gust+touch*gap.xz*.66);
  vec3 point=base+v*size;
  float shade=1.-cover.b*.483;
  float power=plant.y*(.784+.246*phase+.093*sweep+.149*scatter.y);
  pigment=petalLight(c*power*shade);
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}
`;
const fs=`varying vec3 pigment;
void main(){ gl_FragColor=vec4(pigment,1.); }`;
export function corolla(art,bed){
   for(let grain of [false,true]){
      let g=plant(grain);
      const params={...U,bed:{value:bed},row:{value:78},spacing:{value:grain?.289:.384}};
      const m=new T.ShaderMaterial({uniforms:params,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide});
      const roots=new T.Mesh(g,m);
      roots.frustumCulled=false;roots.userData.noMirror=true;roots.matrixAutoUpdate=false;
      art.scene.add(roots);
      art.dynamic((x,z,t,q,chart)=>{
         let n=[41,62,88,113][q];
         g.instanceCount=n*n;params.row.value=n;
         roots.visible=U.fSeason.value<2.5&&chart<68&&U.fCam.value.y<58&&
            (grain?z< -1112&&x>19&&x<538:z< -526&&x<76&&(x< -259||z< -1287))
      })
   }
}
