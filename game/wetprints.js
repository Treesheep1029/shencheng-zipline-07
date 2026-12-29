import * as T from 'three';
import {U,noiseGL} from './look';
import {BANK,QUAY,surface} from './topo';
import {GATE} from './county';
const {min,max,abs,hypot,sin,cos,atan2}=Math;
const heading=`
uniform float fTime,fCalm,fSeason;
attribute vec4 birth;
attribute vec4 slip;
varying vec2 st;
varying float fade;
`;

// Expanding rings and tiny fans of water ride on the same clock. The two
// batches keep a fixed capacity even on a continuous drive in heavy rain.
const circleVS=heading+`
varying float progress;
varying float wheel;
varying vec2 rippleAt;
void main(){
   float t=fTime-birth.w;
   progress=t/slip.z;
   if(fSeason>2.5||progress<0.||progress>1.){gl_Position=vec4(-3.,-3.,-3.,1.);return;}
   vec2 r=position.xy*vec2(2.,-2.);
   wheel=step(.0001,slip.w);
   st=r;
   vec2 xy=r*slip.x;
   xy.y=mix(xy.y,r.y*slip.w, wheel);
   vec2 n=vec2(cos(slip.y),sin(slip.y));
   vec2 xz=mat2(n.x,n.y,-n.y,n.x)*xy;
   vec3 p=birth.xyz+vec3(xz.x,0.,xz.y);
   rippleAt=p.xz;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   fade=(1.-progress*progress)*(1.-.57*fCalm);
}`;
const circleFS=noiseGL+`
uniform float fNight,fDamp;
varying vec2 st;
varying float fade,progress,wheel;
varying vec2 rippleAt;
void main(){
   if(wheel>.5){
      float ripple=snoise(rippleAt*5.482);
      float foam=smoothstep(.193,.879,.53*ripple+.47*snoise(rippleAt*24.93));
      float age=clamp(progress+st.y*.024,0.,1.);
      float s=abs(st.x);
      float aa=min(.18,fwidth(s)*.625);
      float ridge=s-(.189+.583*age+.168*(ripple-.5)+.074*(foam-.41));
      float edge=1.-smoothstep(.0,.099+aa,abs(ridge));
      float second=1.-smoothstep(.0,.064+aa,abs(ridge+.187));
      float smear=(1.-smoothstep(.0,.383+aa,abs(ridge)))*.261;
      float seam=(1.-smoothstep(.319,.787,abs(st.y)));
      float trail=(edge+.32*second+smear)*seam*(.102+.86*foam)*(.439+.561*ripple);
      vec3 c=mix(vec3(.678,.812,.914),vec3(.171,.254,.376),fNight)*(.446+edge*.907);
      gl_FragColor=vec4(c,trail*.426*fade*(1.-smoothstep(.326,.987,age))*smoothstep(.376,.932,fDamp));
      return;
   }
   float d=length(st);
   float t=d-.091-.844*progress;
   float aa=clamp(fwidth(d)*.672,.011,.139);
   float head=1.-smoothstep(.0,.041+aa,abs(t));
   float tail=1.-smoothstep(.0,.024+aa,abs(t+.176));
   float inner=1.-smoothstep(.0,.072+aa,abs(t+.064));
   float glitter=(head+.501*tail)*(.694+.39*st.y+.12*st.x);
   float foam=(1.-smoothstep(.14,.78,d))*(1.-smoothstep(.0,.27,progress));
   float a=clamp(.091*foam+.287*inner+.54*glitter,.0,.786);
   if(a<.008)discard;
   vec3 c=mix(vec3(.779,.956,1.178),vec3(.281,.457,.633),fNight);
   c*=.13+.93*glitter;
   gl_FragColor=vec4(c,a*fade*(1.-smoothstep(.795,1.,d))*min(1.,.048/aa)*smoothstep(.368,.86,fDamp));
}`;

const dropVS=heading+`
varying float pearl;
void main(){
   float t=fTime-birth.w;
   float life=slip.y/5.35;
   float q=t/life;
   if(fSeason>2.5||t<0.||q>=1.){gl_Position=vec4(-3.,-3.,-3.,1.);return;}
   vec3 p=birth.xyz+slip.xyz*t;
   p.y-=5.35*t*t;
   vec4 eye=viewMatrix*vec4(p,1.);
   vec3 velocity=mat3(viewMatrix)*(slip.xyz-vec3(0.,10.7*t,0.));
   vec2 dir=velocity.xy*inversesqrt(.0001+dot(velocity.xy,velocity.xy));
   vec2 size=vec2(slip.w,slip.w+min(.026,length(velocity.xy)*.0067));
   st=position.xy*2.;
   vec2 delta=mat2(dir.y,-dir.x,dir.x,dir.y)*(st*size);
   eye.xy+=delta;
   gl_Position=projectionMatrix*eye;
   pearl=clamp(slip.w*93.,.31,1.06);
   fade=(1.-smoothstep(.518,.984,q))*(1.-fCalm*.91);
}`;
const dropFS=`
uniform float fNight,fDamp;
varying vec2 st;
varying float fade,pearl;
void main(){
   float r=dot(st,st);
   if(r>.996)discard;
   vec3 light=mix(vec3(.716,.827,1.05),vec3(.296,.418,.595),fNight)*pearl;
   float spark=smoothstep(.17,.66,st.y+.33*st.x)*.544;
   float rim=.241+.51*smoothstep(.0,.64,r)+spark*.84;
   gl_FragColor=vec4(light+spark,(1.-smoothstep(.47,1.,r))*fade*rim*smoothstep(.36,.82,fDamp));
}`;

function shower(scene,vertexShader,fragmentShader,count){
    const uniforms={fNight:U.fNight,fDamp:U.fDamp,fTime:U.fTime,fCalm:U.fCalm,fSeason:U.fSeason};
    const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    const quad=new T.PlaneGeometry(1,1);
    const geo=new T.InstancedBufferGeometry();
    geo.setIndex(quad.index);geo.setAttribute('position',quad.attributes.position);
    const slot=name=>{
       const a=new T.InstancedBufferAttribute(new Float32Array(count*4),4);
       geo.setAttribute(name,a);a.setUsage(T.DynamicDrawUsage);return a
    };
    const start=slot('birth'),value=slot('slip');
    const mesh=new T.Mesh(geo,mat);
    geo.instanceCount=0;mesh.visible=false;mesh.frustumCulled=false;mesh.userData.noMirror=true;
    mesh.renderOrder=3;scene.add(mesh);
    let cursor=0,last=-100;
    function clear(){mesh.visible=false;geo.instanceCount=cursor=0;last=-100}
    function emit(x,y,z,t,u,v,w,s){
       const i=cursor++%count;
       start.setXYZW(i,x,y,z,t);
       value.setXYZW(i,u,v,w,s);
       last=t
    }
    function flush(t){
       if(!cursor)return;
       if(t-last>.989){clear();return}
       const n=min(cursor,count);
       if(last===t){start.needsUpdate=value.needsUpdate=true}
       geo.instanceCount=n;mesh.visible=true
    }
    return {clear,emit,flush,mesh,get count(){return cursor}}
}

export function wetPrints(scene){
   const circles=shower(scene,circleVS,circleFS,128);
   const beads=shower(scene,dropVS,dropFS,720);
   let lx=0,lz=0,ly=0,la=0,mode=-1,up=0,strike=-1,salt=71;
   function alea(){salt=Math.imul(salt,1664525)+1013904223|0;return (salt>>>0)/4294967296}
   function clear(){
      mode=-1;up=0;strike=-1;circles.clear();beads.clear()
   }
   function spray(x,y,z,a,t,s,n,pace,scale){
      if(U.fCalm.value>.5||U.fDetail.value===1)return;
      const dx=sin(a),dz=-cos(a);
      for(let i=0;i<n;i++){
         const side=s|| (i&1?1:-1);
         const step=side*(.024+.045*alea());
         const kick=(.27+1.24*alea())*side*scale;
         const height=(.382+1.21*alea())*scale;
         const forward=(alea()*1.24-.72)*scale-pace;
         const size=(.0035+.0091*alea())*min(1.25,scale);
         beads.emit(x-dz*step,y+.024,z+dx*step,t,dx*forward-dz*kick,height,dz*forward+dx*kick,size)
      }
   }
   function tick(g,t,weather){
      const {damp,season}=weather;
      if(season===3||damp<.427||!U.fDetail.value){
         if(circles.count||beads.count||mode!==-1)clear();
         return
      }
      const p=g.p,x=p.x,z=p.z,y=g.y,a=p.a;
      const driver=!g.onFoot,bike=g.cycle.s;
      const want=driver?p.style+2:bike?1:0;
      const air=driver?!!p.jump:bike?!!bike.air:p.air;
      const valid=driver?!p.foil&&!p.ramp&&!p.deck:!p.board&&!g.skyway.s&&!g.storm.s&&!g.birds.s&&!g.pageant.deck&&!g.plane.s&&!g.transit.s&&!g.tram.s;
      const walk=p.mesh.userData.footfall;
      const dx=x-lx,dz=z-lz,d=hypot(dx,dz);
      if(mode!==want||!valid||!Number.isFinite(y)||d>4.9||x>BANK&&x<QUAY||
           !air&&(z<GATE&&abs(y-surface(p))>.055||z>=GATE&&y>.177)){
          up=0;mode=valid?want:-1;strike=walk?.step;
          lx=x;lz=z;la=a;ly=y;
      }else if(air){
          up=max(up,driver?-(p.jump?.vy||0):bike?-bike.vy:-p.vy,1);
          lx=x;lz=z;la=a;ly=y
      }else{
         const v=abs(p.speed||0),roadY=y+.014;
         if(!want){
            if(up>3.5||strike!==walk?.step&&v>.46&&walk){
               let s=up>3.5?0:walk.side;
               let along=s?-walk.z:0;
               let across=s?walk.x:0;
               let px=x+along*sin(a)+across*cos(a),pz=z-along*cos(a)+across*sin(a);
               let k=s?.86+min(v*.046,.387):1.18+min(.746,up*.031);
               circles.emit(px,roadY,pz,t,.393*k,a,.563+.143*k,0);
               spray(px,roadY,pz,a,t,s,s?14:37,.083*v,k)
            }
            strike=walk?.step;lx=x;lz=z;la=a;ly=y
         }else if(up>2.67||d>.327){
            const form=p.mesh.userData.tread;
            const track=driver?(form?.track??.814):0;
            const axle=driver?(form?.rear??1.174):.578;
            const k=min(1.,v*.037);
            const count=min(8,Math.ceil(d/.375));
            const tilt=atan2(sin(a-la),cos(a-la));
            const steps=max(1,count);
            if(v>.61||up>2.67)for(let i=1;i<=steps;i++){
               const f=i/steps,ax=la+f*tilt;
               for(let s=track?-1:0;s<=1;s+=2){
                  const px=lx+dx*f-axle*sin(ax)+s*track*cos(ax);
                  const pz=lz+dz*f+axle*cos(ax)+s*track*sin(ax);
                  const py=up?roadY:ly+.014+f*(y-ly);
                  const scale=.77+k*.676+min(.456,up*.041);
                  if(up>2.67){
                     circles.emit(px,py,pz,t,.477*scale,ax,.614,0)
                  }else{
                     // Span the actual path of the rear axle. A turn changes
                     // the inner and outer tracks by different distances.
                     const prev=ax-tilt/steps;
                     const ux=dx/steps-axle*(sin(ax)-sin(prev))+s*track*(cos(ax)-cos(prev));
                     const uz=dz/steps+axle*(cos(ax)-cos(prev))+s*track*(sin(ax)-sin(prev));
                     const len=hypot(ux,uz);
                     if(len>.014&&len<1.633)circles.emit(px-ux*.5,py,pz-uz*.5,t,(track?.417:.236)*scale,atan2(ux,-uz),.429+.246*k,len*.91)
                  }
                  spray(px,py,pz,ax,t,s,up>2.67?12:3+Math.round(k*5),p.speed*.052,scale)
               }
            }
            lx=x;lz=z;la=a;ly=y
         }
         up=0
      }
      circles.flush(t);beads.flush(t)
   }
   return {tick,clear,circles,beads}
}
