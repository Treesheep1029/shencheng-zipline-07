import * as T from 'three';
import {turbines,vane,spindle} from './turbine';
import {hillside} from './estuary';
import {Batch} from './scenery';
import {mat,ellipse} from './atelier';
import {basis} from './waterside';
import {tablet} from './waymarks';
import {disk,hoop} from './veranda';
import {tau} from './tillage';
import {U} from './look';
const {sin,PI}=Math;
const shell=0xfff9f1,skirt=0x237c99,deep=0x263e53,coral=0xee4829,sun=0xffc33b,bluebell=0x49eaff;
function rotorWing(){
    // Normalised across a range of hub heights. The final red chevron and
    // sockets are at 96.43 percent radius.
    let b=new Batch(),glow=new Batch();
    const sections=[[.029,-.012,.018,0,.032],[.09,-.021,.018,.006,.018],[.218,-.057,.031,.019,.012],[.286,-.066,.037,.016,.012],
       [.326,-.061,.038,.014,.009],[.357,-.061,.038,.012,.009],[.608,-.041,.029,.009,.009],[.862,-.029,.018,.006,.006],[.921,-.024,.015,.004,.004],[.971,-.022,.007,.002,.003],[1,-.022,-.009,.0,.003]];
    const pt=(j,p,s=1)=>{
       const [t,w,v,k,h]=sections[j];
       return [w+(v-w)*p,t,.5*k-p*k+s*h*(.25+.85*sin(PI*p))]
    };
    for(let j=1;j<sections.length;j++){
       let c=j===2?0xdde3e8:j===4||j===9||j===10?coral:j===5?0xf9a73f:shell;
       for(let s of [-1,1])for(let k=0;k<4;k++){
          let a=.25*k,p=a+.25;
          b.face(pt(j-1,a,s),pt(j-1,p,s),pt(j,p,s),pt(j,a,s),s>0?c:j>=9?0xc63125:j===4?coral:0xd6e4ea)
       }
       for(let f of [0,1])b.face(pt(j-1,f,1),pt(j-1,f,-1),pt(j,f,-1),pt(j,f,1),j<9?0x86a2ad:coral);
       if(j>=2)glow.rod(...pt(j-1,1,1),...pt(j,1,1),.00173,.00174,j<7?0x84edf3:0xff794d,5)
    }
    glow.rod(0,.958,0,0,.972,0,.019,.015,0xffe898,7);
    const normal=b.mesh(mat.stone),pin=glow.mesh(mat.lamp,false);
    return {normal,pin}
}
function tower(art,site){
   const {x,z,h,face,id}=site,y=hillside(x,z),b=basis(x,z,face);
   const k=art.layer(x,z,'stone',1152,231),m=art.layer(x,z,'stone',294),l=art.layer(x,z,'lamp',853),g=art.layer(x,z,'metal',406);
   let high=y+h;
   k.rod(x,y-2.85,z,x,y+.218,z,6.412,5.738,0x928c85,16);
   disk(k,x,y+.219,z,5.751,0xc9c0a5,16);
   hoop(m,x,y+.234,z,5.72,.089,.242,0xf1cb5e,16);
   art.solid(x,z,9.22,9.21,y+.228,y-1.677,{detail:true});
   art.growth.mow(x,z,6.762,6.762);
   const cuts=[[.11,2.968,skirt],[.766,2.971,deep],[4.637,2.562,skirt],[5.223,2.529,shell],[5.96,2.488,skirt],[6.16,2.48,deep],[h-8.393,1.429,shell],[h-7.61,1.451,coral],[h-.18,1.27,shell]];
   for(let i=1;i<cuts.length;i++){
       let [a,r]=cuts[i-1],[d,s,v]=cuts[i];k.rod(x,y+a,z,x,y+d,z,r,s,v,22)
   }
   for(let j=0;j<8;j++){
      let u=(h-8.93)*j/8,base=y+6.4+u,radius=2.541-1.03*j/8;
      m.rod(x,base-.043,z,x,base+.072,z,radius,radius,0xc2c2c4,21)
   }
   for(let s of [-1,1]){
      b.cuboid(m,s*.987,y+1.842,2.622,.144,3.224,.21,bone);
      b.cuboid(m,s*.501,y+1.696,2.698,.932,2.906,.172,deep);
      b.cuboid(g,s*.496,y+2.153,2.798,.746,1.083,.044,0x488ba2);
      b.cuboid(k,s*.121,y+1.449,2.834,.062,.482,.088,sun)
   }
   b.cuboid(k,0,y+3.533,2.77,3.073,.274,1.147,deep);
   b.cuboid(l,0,y+3.421,3.211,2.782,.074,.118,0xffdb87);
   tablet(art,21,...b.xyz(0,y+4.062,2.728),2.961,.737,face);
   art.solid(x,z,4.472,4.511,y+6.14,y+.247,{detail:true});
   art.solid(x,z,3.487,3.487,high-.139,y+6.06,{roof:true});
   let nacelle=(u,w,t)=>b.xyz(u,high+w,t);
   b.cuboid(k,0,high+.124,-2.07,3.631,3.657,9.382,shell);
   b.cuboid(k,0,high-.433,-2.089,3.678,1.224,9.434,0x98b8ce);
   b.cuboid(k,0,high-.343,-6.067,3.862,2.416,1.781,deep);
   for(let j=0;j<5;j++)b.cuboid(m,0,high+.582,-4.797+j*.407,3.733,1.257,.191,0x8197ae);
   b.cuboid(k,0,high+2.017,-3.298,3.149,.361,5.891,0xd9eaf0);
   b.cuboid(l,0,high+.094,-6.986,2.633,.272,.243,0xffad42);
   k.rod(...nacelle(0,0,2.402),...nacelle(0,0,6.583),2.11,1.73,deep,19);
   k.rod(...nacelle(0,0,5.07),...nacelle(0,0,7.22),2.115,2.031,shell,18);
   k.rod(...nacelle(0,0,7.206),...nacelle(0,0,7.73),2.036,1.713,coral,18);
   k.rod(...nacelle(0,0,7.73),...nacelle(0,0,8.189),1.722,1.416,shell,18);
   k.rod(...nacelle(0,0,8.182),...nacelle(0,0,8.727),1.415,.161,skirt,18);
   let q=nacelle(0,0,8.726);ellipse(l,...q,.41,.41,.417,0xffb546,9,5);
   for(let s of [-1,1]){
      let pt=(t,h)=>nacelle(1.24*s,h,t);
      k.rod(...pt(-5.716,2.031),...pt(-5.716,3.221),.064,.081,deep,6);
      l.rod(...pt(-5.716,3.218),...pt(-5.716,3.552),.176,.157,0xff3824,7)
   }
   art.solid(x,z,4.023,3.954,high+2.144,high-1.973,{roof:true});
   let [px,py,pz]=nacelle(0,2.148,-3.413);
   art.solid(px,pz,3.581,4.718,py,high-1.851,{roof:true});
   art.anchor(px,py+.391,pz)
}
const bone=0x93c6cb;
function sleeve(){
   let geometry=new T.PlaneGeometry(2,2),material=new T.ShaderMaterial({
      uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
      vertexShader:`
       uniform float fTime;
       varying vec2 p;
       varying vec3 tint;
       varying float alpha;
       void main(){
           p=position.xy;
           vec3 q=instanceMatrix[3].xyz;
           vec3 a=instanceMatrix[0].xyz;
           vec4 pos=viewMatrix*vec4(q,1.);
           float r=length(pos.xyz);
           float bright=step(.8,a.x);
           float pulse=.5+.5*sin(q.y*.16+fTime*4.77);
           float size=clamp(r*.061,1.47,5.6)*(1.+.169*pulse);
           pos.xy+=position.xy*size;
           tint=mix(vec3(.14,.796,.956),vec3(1.,.732,.096),bright);
           alpha=(1.-smoothstep(142.,255.,r))*(.679+.274*pulse+.1*bright);
           gl_Position=projectionMatrix*pos;
       }`,
      fragmentShader:`
       varying vec2 p;
       varying vec3 tint;
       varying float alpha;
       void main(){
           float d=length(p);
           float ring=1.-smoothstep(.012,.055,abs(d-.446));
           float halo=exp(-d*d*6.74);
           float core=1.-smoothstep(.08,.16,d);
           gl_FragColor=vec4(tint*(1.+.81*core),alpha*(.373*halo+.84*ring+.79*core));
       }`
   });
   let k=new T.InstancedMesh(geometry,material,turbines.length*3);
   k.frustumCulled=false;k.renderOrder=4;k.userData.noMirror=true;return k
}
export function windpark(art){
   const blade=rotorWing(),len=turbines.length*3;
   const wings=new T.InstancedMesh(blade.normal.geometry,mat.stone,len);
   const lines=new T.InstancedMesh(blade.pin.geometry,mat.lamp,len);
   const points=sleeve();
   lines.frustumCulled=wings.frustumCulled=false;
   wings.castShadow=true;wings.receiveShadow=true;lines.userData.noMirror=true;
   art.scene.add(wings,lines,points);
   let temp=new T.Object3D(),b=new T.Matrix4(),q=new T.Matrix4(),all=[];
   for(let site of turbines){
      tower(art,site);
      let tips=[0,1,2].map(i=>spindle(site,i));
      art.movers.push(...tips);all.push({tips,site,y:hillside(site.x,site.z)+site.h});
      art.runtime.push({x:site.x,z:site.z,fn:t=>{for(let p of tips)vane(site,t,p)}})
   }
   art.dynamic((x,z,t,quality,chart)=>{
      let i=0,n=0;
      const limit=chart>520?2112:[711,916,1152,1283][quality];
      for(let {site,tips,y} of all){
         let d=(site.x-x)**2+(site.z-z)**2;
         if(d>limit*limit)continue;
         temp.position.set(site.ax,y,site.az);
         temp.scale.setScalar(site.scale);
         temp.rotation.order='YXZ';
         for(let tip of tips){
            let angle=site.rate*t+site.offset+tau*tip.blade/3;
            temp.rotation.set(0,site.face,angle);
            temp.updateMatrix();wings.setMatrixAt(i,temp.matrix);lines.setMatrixAt(i,temp.matrix);i++;
            if(d<311*311){
               b.makeTranslation(.0,.9643,0.);
               b.premultiply(temp.matrix);q.identity();
               q.copyPosition(b);
               q.elements[0]=-sin(angle)>.465?1:.2;
               points.setMatrixAt(n++,q)
            }
         }
      }
      for(let o of [wings,lines,points]){
        o.count=o===points?n:i;o.visible=!!o.count;
        if(o.visible)o.instanceMatrix.needsUpdate=true
      }
      points.visible=!!n&&U.fTrack.value.w>0
   })
}
