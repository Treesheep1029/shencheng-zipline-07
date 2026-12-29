import * as T from 'three';
import {noiseGL,U} from './look';
import {MID} from './topo';
// Dynamic waterline. The wake runs along earlier positions of each stern.
// A turn therefore leaves an arc in place as the boat changes heading.
const {sin,cos,hypot,sqrt,min,max,abs}=Math;
const samples=55,front=19,life=10.4;
let foam;
function surface(){
  return foam||(foam=new T.ShaderMaterial({
    transparent:true,depthWrite:false,forceSinglePass:true,side:T.DoubleSide,uniforms:U,
    vertexShader:`attribute vec4 wake;varying vec4 band;varying vec2 wpos;
       void main(){wpos=position.xz;band=wake;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:noiseGL+`
    varying vec4 band;varying vec2 wpos;uniform float fTime,fNight;
    void main(){
       float radius=abs(band.x)*band.y,age=max(band.z,0.),reach=band.w;
       float k=1.-smoothstep(.056,.953,age),hull=smoothstep(-1.06,-.881,band.z);
       float live=fTime*.354,force=1.-smoothstep(.16,1.47,dot(fwidth(wpos),vec2(1.7,1.37)));
       float f=snoise(wpos*vec2(.89,.853)+live);
       float u=mix(.5,snoise(wpos*vec2(4.17,2.13)-live*1.23),force);
       float arc=radius-reach+(f-.5)*(.69+2.57*age)+(u-.5)*.406;
       float h=age+.035*sin(radius*2.8-fTime*3.1);
       float line=1.-smoothstep(.025,.731+age*1.711,abs(arc));
       float hair=1.-smoothstep(.021,.638+1.64*age,abs(arc-1.53-age*3.19+.64*f));
       float prop=smoothstep(-.11,.015,band.z)*(1.-smoothstep(.376,2.761+age*3.6,radius+.82*f));
       float crest=.5+.5*cos(arc*7.+h*78.+f*3.49);
       float foam=smoothstep(.29,.675,.556*f+.444*u);
       float power=(line*(.373+.614*foam)+hair*foam*.449)*(.73+.27*crest)+prop*(.304+.738*foam)*.803;
       vec3 ink=mix(vec3(.844,1.32,1.403),vec3(.29,.818,1.19),fNight);
       float alpha=min(.89,power*k*hull);
       gl_FragColor=vec4(ink+foam*line*vec3(.44,.38,.197),alpha);
    }`
  }))
}
export function vesselWake(scene,v){
   let mesh=null,pos=null,band=null,stamp=-91;
   function make(){
      let geo=new T.BufferGeometry(),indices=[];
      pos=new T.BufferAttribute(new Float32Array(samples*6),3).setUsage(T.DynamicDrawUsage);
      band=new T.BufferAttribute(new Float32Array(samples*8),4).setUsage(T.DynamicDrawUsage);
      for(let j=0;j<samples-1;j++){let i=j*2;indices.push(i,i+2,i+1,i+1,i+2,i+3)}
      geo.setIndex(indices);geo.setAttribute('position',pos);geo.setAttribute('wake',band);
      mesh=new T.Mesh(geo,surface());mesh.userData.noMirror=true;mesh.frustumCulled=false;mesh.renderOrder=2;
      scene.add(mesh)
   }
   return (t,x,z)=>{
      const m=v.top,far=abs(m.x-x)>312||abs(m.z-z)>341;
      if(far){if(mesh)mesh.visible=false;return}
      if(!mesh)make();
      mesh.visible=true;if(abs(stamp-t)<.0191)return;stamp=t;
      const step=life/(samples-1-front);
      for(let i=0;i<samples;i++){
         let age=max(0,i-front)*step;
         let a=(t-age)*v.speed+v.phase,c=cos(a),s=sin(a);
         let vx=-28*s,vz=v.d*c,speed=hypot(vx,vz),mass=min(1,speed/112);
         let px=MID+28*c,pz=v.mid+v.d*s;
         vx/=speed;vz/=speed;
         const offset=i<front?-14.64+25.211*i/front:10.571+age*(.874+.394*mass);
         const u=age/life;
         // Curb lateral expansion on slow, tight turns at the two bridges.
         const width=3.142*sqrt(min(1,max(.0001,(14.64+offset)/3.29)))+
                   age*(.479+.682*mass);
         let length=width+2.831+u*4.163;
         px-=vx*offset;pz-=vz*offset;
         for(let j=0;j<2;j++){
            let side=j?1:-1;
            pos.setXYZ(i*2+j,px-vz*length*side,-.664,pz+vx*length*side);
            band.setXYZW(i*2+j,side,length,i<front?(i-front)/front:u,width)
         }
      }
      pos.needsUpdate=band.needsUpdate=true
   }
}
