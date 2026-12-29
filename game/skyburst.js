import * as T from 'three';
import {Batch,random} from './scenery';
import {cyl,halo,ellipse,TAU} from './atelier';
const {sin,cos,max,min,sqrt,PI}=Math;
const palette=[0xff9557,0xffdf6a,0x5affeb,0xfe7de5,0x91ccff,0xff6554,0xf7c476];
const showShader=`
  attribute vec3 vel;
  attribute vec3 tint;
  attribute vec4 moment;
  uniform float clock;
  uniform float size;
  varying vec3 glow;
  varying float alpha;
  void main(){
     float life=moment.y,lag=moment.z,age=clock-moment.x-.28*lag;
     float f=clamp(age/life,0.,1.);
     float age1=max(0.,age);
     float dist=(1.-exp(-age1*1.53))*.67;
     vec3 q=position+dist*vel+vec3(0.,-5.7*age1*age1,0.);
     float twinkle=.78+.22*cos(clock*19.+moment.w);
     alpha=smoothstep(0.,.06,age)*smoothstep(0.,.78,1.-f)*(1.-lag*.915)*twinkle;
     glow=mix(tint,vec3(2.),.72*exp(-f*10.));
     vec4 mv=modelViewMatrix*vec4(q,1.);
     gl_Position=projectionMatrix*mv;
     gl_PointSize=clamp(size/max(6.,-mv.z)*(.89+.59*(1.-lag))*(.94-.37*f),1.36,17.);
     if(age<0.||age>life)gl_Position=vec4(2.,2.,2.,1.);
  }`;
const frag=`
  varying vec3 glow;
  varying float alpha;
  void main(){
    vec2 p=(gl_PointCoord-.5)*2.;
    float d=length(p);
    float h=1.-smoothstep(.03,.44,d);
    float g=pow(max(0.,1.-d),1.7);
    gl_FragColor=vec4(glow*(1.3+.58*h),alpha*(.51*h+g));
  }`;
export function burstCloud(root,custom=null){
   const rand=random(2985),att={position:[],vel:[],moment:[],tint:[]},geom=new T.BufferGeometry(),origin=new T.Vector3();
   const schedule=[];
   function fire(time,x,y,z,range,hue,count=83,shape=0){
      schedule.push({time,x,y,z});
      let col=new T.Color(hue).multiplyScalar(1.96);
      for(let j=0;j<count;j++){
         const lat=j/count*2-1,theta=j*2.399963,v=shape===1?1:sqrt(1-lat*lat),h=shape===1?sin(theta)*.72:lat;
         const R=range*(j%5?1:.461)*(1+rand()*.15);
         let a=v*cos(theta),b=h,c=shape===1?sin(theta)*.66:v*sin(theta);
         if(shape===3){
            const ang=j/count*TAU,r=.801+.19*cos(ang*5);
            a=sin(ang)*r;b=cos(ang)*r;c=sin(ang*5)*.091
         }
         if(shape===2){
            let ang=j/count*TAU;
            a=sin(ang)**3;
            b=(13*cos(ang)-5*cos(ang*2)-2*cos(ang*3)-cos(ang*4))/16;c=a*.23
         }
         let tint=j%7?col:new T.Color(0xffd26a).multiplyScalar(2.8),life=1.185+rand()*.94;
         for(let i=0;i<8;i++){
            att.position.push(x,y,z);att.vel.push(a*R,b*R,c*R);
            att.moment.push(time,life,i/8,j*1.119);att.tint.push(...tint.toArray())
         }
      }
   }
   if(custom)custom(fire);else{
   // Night skyline and two banks. Fireworks remain at world coordinates.
   for(let i=0;i<5;i++)fire(.91+i*.53,549+rand()*146,92+rand()*35,48+rand()*85,38+rand()*22,palette[i]);
   for(let i=0;i<14;i++){
      const z=i%2?135+215*rand():-239+114*rand();
      fire(4.01+i*.994,-254+rand()*514,131+rand()*79,z,32+rand()*34,palette[i%7],77,i%4===1?1:0)
   }
   for(let i=0;i<10;i++)fire(5.3+i*1.21,114+rand()*331,105+rand()*72,-218-rand()*66,22+rand()*40,palette[(i+1)%7],85);
   for(let i=0;i<19;i++){
      let z=i%2?303+rand()*137:121+rand()*132;
      fire(16.78+i*.342,-269+rand()*105,94+rand()*99,z,31+rand()*42,palette[(i+2)%7],89,i===13?2:i%3===0?1:0)
   }
   }
   for(let [key,data] of Object.entries(att))geom.setAttribute(key,new T.Float32BufferAttribute(data,key==='moment'?4:3));
   let uni={clock:{value:0},size:{value:922}},mat=new T.ShaderMaterial({vertexShader:showShader,fragmentShader:frag,uniforms:uni,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
   const firework=new T.Points(geom,mat);firework.frustumCulled=false;root.add(firework);
   return {draw(t,px,calm){
      uni.clock.value=t;uni.size.value=Math.min(1620,Math.max(583,px*1.2));firework.visible=!calm
   },schedule}
}
function lanterns(root){
 const mesh=new Batch(),rnd=random(1940261);
 const fire=new T.Color(0xff771c).multiplyScalar(2.61),candle=new T.Color(0xffdc74).multiplyScalar(4.3);
 cyl(mesh,0,0,0,.91,.365,fire,8,.507);cyl(mesh,0,.91,0,.24,.507,0xff4c22,8,.31);
 halo(mesh,0,.94,0,.491,.052,candle,8);
 cyl(mesh,0,-.05,0,.14,.35,candle,8);
 for(let i=0;i<4;i++){
    let a=i*PI/2;
    mesh.rod(.369*sin(a),0,.369*cos(a),.51*sin(a),.915,.51*cos(a),.027,.034,candle,3)
 }
 const body=mesh.mesh(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})),count=712;
 const group=new T.InstancedMesh(body.geometry,body.material,count);group.frustumCulled=false;root.add(group);
 const seeds=Array.from({length:count},(_,i)=>[rnd(),rnd(),rnd(),rnd(),rnd()]);
 const m=new T.Object3D();
 return (t,k)=>{
    for(let i=0;i<count;i++){
       let [a,b,c,v,u]=seeds[i],h=(b*152+t*(2.78+u*1.6))%152;
       if(i>392){
         m.position.set(-166+148*a+sin(u*6+t*.54)*5.5,h,145+352*c)
       }else if(k===1)m.position.set(102+330*a,11+h,-241+217*c+8*sin(t*.34+u*4));
       else m.position.set(-291+631*a,h+21,15+c*449);
       m.rotation.set(.14*sin(u*24+t*1.6),u*4+t*.64,.14*cos(u*3+t*1.25));
       m.scale.setScalar((.39+v*1.58)*min(h*.21,(152-h)*.13,1));m.updateMatrix();group.setMatrixAt(i,m.matrix)
    }
    group.instanceMatrix.needsUpdate=true
 }
}
export function revelry(scene){
   const root=new T.Group();root.visible=false;scene.add(root);
   const sparks=burstCloud(root),lights=lanterns(root);
   function pose(t,k,calm,h){
      root.visible=true;sparks.draw(t,h,calm);lights(t,k)
   }
   return {pose,root,hide(){root.visible=false}}
}
