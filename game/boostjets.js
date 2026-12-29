// Local sockets on the different tail assemblies, modelled in metres.
// Each nozzle shares a single draw with a layered jet and curved speed lines.
import * as T from 'three';
import {axle,tyre} from './bikegear';
const {sin,cos,PI}=Math;
const sockets=[
   [.662,.227,2.344,.055,1.31],
   [.662,.241,2.19,.055,1.29],
   [.662,.327,2.373,.055,1.21],
   [.662,.270,2.436,.055,1.39],
   [.662,.251,2.333,.055,1.29],
   [.711,.265,2.61,.058,1.18],
   [.144,.929,.941,.023,.934],
   [.715,.331,2.515,.078,1.51],
   [.718,.436,2.479,.087,1.369],
   [.662,.26,2.44,.055,1.38],
   [.635,.32,2.409,.051,1.24],
   [.651,.26,2.44,.052,1.337,.092]
];
function fabric(){
   const geo=new T.BufferGeometry();
   const p=[],index=[],ids=[];
   const ring=11,n=15;
   for(let j=0;j<4;j++){
      const side=j%2?-1:1;
      for(let sheet=0;sheet<3;sheet++){
         const first=p.length/3;
         for(let i=0;i<=n;i++)for(let k=0;k<ring;k++){
            const a=PI*2*k/ring;
            p.push(cos(a),sin(a),i/n);ids.push(side,sheet,j<2?-1:1);
            if(i===n)continue;
            const v=first+ring*i+k,w=k===ring-1?v-ring+1:v+1;
            index.push(v,w,v+ring,w,v+ring,w+ring)
         }
      }
      for(let line=0;line<7;line++){
         const h=line*2.399;
         for(let i=0;i<3;i++)for(let t=0;t<2;t++){
            const k=p.length/3;
            p.push(h,t,i*.5);ids.push(side,line+3,j<2?-1:1);
            if(i!==2&&t===0)index.push(k,k+1,k+2,k+1,k+2,k+3)
         }
      }
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('layer',new T.Float32BufferAttribute(ids,3));
   geo.setIndex(index);return geo
}
export function burner(scene){
   const nozzle=new T.Vector4(),pulse=new T.Vector4();
   const mat=new T.ShaderMaterial({
      side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,transparent:true,
      uniforms:{nozzle:{value:nozzle},pulse:{value:pulse},spread:{value:0}},
      vertexShader:`
      uniform vec4 nozzle,pulse;
      uniform float spread;
      attribute vec3 layer;
      varying vec3 ray;
      void main(){
         float side=layer.x,key=layer.y;
         float t=pulse.x;
         float u=position.z;
         vec3 p;
         float seed=layer.z*3.16+side*5.336;
         vec2 radius=position.xy;
         float z=u;
         ray=vec3(u,key,1.);
         float taper=1.-u;
         if(key<2.5){
            float flicker=sin(37.7*t+seed-u*8.8)*.086+cos(46.81*t+seed*2.+u*9.)*.051;
            float scale=(key<.5?1.:key<1.5?1.314:2.216);
            float w=(.864+sin(u*12.746+t*5.)*.051+.537*smoothstep(0.,.139,u));
            w*=taper*(.964+flicker)+.019;
            p.xy=radius*nozzle.w*w*scale;
            z=u*(key<.5?.711:key<1.5?.94:1.021);
            z*=1.+sin(t*26.254+seed)*.084-.086*cos(35.741*t+seed*1.71);
            p.xy+=nozzle.w*u*(vec2(sin(9.*u-29.*t),sin(15.*u-t*36.2))*.529);
            ray.z=1.-.128*sin(position.x*4.54+position.y*3.+t*7.);
         }else{
            float a=position.x+seed;
            float f=fract(t*(2.936+.818*sin(a))+key*.319+seed);
            vec2 axis=vec2(cos(a),sin(a));
            float w=1.+f*f*(3.38+1.751*cos(a*3.21));
            p.xy=axis*w*nozzle.w;
            p.xy+=vec2(-axis.y,axis.x)*(position.y-.5)*nozzle.w*.296*sin(u*3.14159);
            ray.z=sin(f*3.14159);
            z=.261+1.046*f+.42*u;
         }
         p.z=z*pulse.y;
         p.x+=side*(nozzle.x+spread*layer.z)+z*side*nozzle.w*.661+pulse.w*p.z*p.z;
         p.y+=nozzle.w*z*z*1.171+nozzle.y;
         p.z+=nozzle.z;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
      fragmentShader:`
      uniform vec4 pulse;
      varying vec3 ray;
      void main(){
         float t=ray.x,k=ray.y;
         vec3 hot=mix(vec3(.032,.642,1.),vec3(1.,.166,.026),pulse.z);
         vec3 cold=mix(vec3(.138,.271,1.),vec3(1.,.774,.059),pulse.z);
         vec3 c=mix(vec3(.916,.992,1.),hot,smoothstep(.08,.7,t));
         float f=1.-smoothstep(.05,1.,t);
         if(k<.5)c*=1.378;
         else if(k<1.5){c=hot;f*=.51;}
         else if(k<2.5){c=cold;f*=.109;}
         else{
            c=k<6.?vec3(1.,.87,.452):cold;
            f=(1.-abs(t-.5)*2.)*.951;
         }
         gl_FragColor=vec4(c,f*ray.z);
      }`
   });
   mat.forceSinglePass=true;
   const obj=new T.Mesh(fabric(),mat);
   obj.visible=false;obj.frustumCulled=false;obj.userData.noMirror=true;
   scene.add(obj);
   const pitch=new T.Quaternion(),x=new T.Vector3(1,0,0),v=new T.Vector3();
   let previous=-1;
   return function(c,on,t){
      const boost=c.jet77||0;
      obj.visible=!!(on||boost&&c.mesh.visible&&c.mesh.userData.rider?.visible);
      if(!obj.visible)return;
      const id=c.style;
      if(id!==previous){
         const [x,y,z,r,,gap=0]=sockets[id];
         nozzle.set(x,y,z,r);mat.uniforms.spread.value=gap;
         obj.geometry.setDrawRange(0,obj.geometry.index.count*(gap?1:.5));
         previous=id
      }
      obj.position.copy(c.mesh.position);obj.quaternion.copy(c.mesh.quaternion);
      if(id===8&&c.mesh.userData.tumble16){
         const {tumble16,shell16}=c.mesh.userData;
         obj.position.add(v.copy(tumble16.position).applyQuaternion(obj.quaternion));
         obj.quaternion.multiply(tumble16.quaternion);
         obj.position.add(v.copy(shell16.position).applyQuaternion(obj.quaternion))
      }
      if(id===6&&c.noseUp){
         pitch.setFromAxisAngle(x,c.noseUp);
         v.set(0,tyre,axle).applyQuaternion(pitch).negate();v.y+=tyre;v.z+=axle;
         obj.position.add(v.applyQuaternion(obj.quaternion));
         obj.quaternion.multiply(pitch)
      }
      pulse.set(t,sockets[id][4]*(boost?.651+boost*.693:1),boost>0?1:0,-(c.slip||0)*.433)
   }
}
