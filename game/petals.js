import * as T from 'three';
import {U} from './look';
import {Batch,random} from './scenery';
const {sin,cos,PI,min,max,abs}=Math;
function grates(){
 const b=new Batch(),metal=0x4c3d4c,sun=0xe5a763;
 const p=(r,a,y)=>[cos(a)*r,y,sin(a)*r];
 for(let i=0;i<16;i++){
    let a=i*PI/8,d=a+PI/8;
    b.face(p(.832,a,-.047),p(.832,a,.091),p(.832,d,.091),p(.832,d,-.047),metal);
    b.face(p(.832,a,.087),p(.769,a,.121),p(.769,d,.121),p(.832,d,.087),0xbda48a);
    b.face(p(.769,a,.121),p(.708,a,.121),p(.708,d,.121),p(.769,d,.121),0xdecfbb);
    b.face(p(.704,a,.127),p(.696,a,.048),p(.696,d,.048),p(.704,d,.127),metal);
    b.face(p(.696,a,.048),[0,.048,0],p(.696,d,.048),null,0x443142);
    b.face(p(.62,a,.059),p(.562,a,.059),p(.562,d,.059),p(.62,d,.059),metal);
    b.face(p(.689,a,.061),p(.323,a,.061),p(.323,a+.113,.061),p(.689,a+.056,.061),i%2?0x8c6b57:0x625162);
    if(i%2){
       b.face(p(.758,a+.037,.123),p(.721,a+.037,.123),p(.721,d-.037,.123),p(.758,d-.037,.123),sun)
    }
 }
 const m=b.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),false);
 return m
}
function shade(){
 const gm=new T.PlaneGeometry(2,2).rotateX(-PI*.5);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{fNight:U.fNight},
   vertexShader:`varying vec2 pos;
     void main(){
       pos=uv-.5;
       gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position*3.64+vec3(0.,.018,0.),1.);
     }`,
   fragmentShader:`varying vec2 pos;uniform float fNight;
    void main(){
      float d=length(pos);
      float s=.335*(1.-smoothstep(.081,.22,d))+.149*(1.-smoothstep(.09,.49,d));
      gl_FragColor=vec4(.036,.019,.061,s*(1.-.24*fNight));
    }`});
 return {geometry:gm,material:mat}
}
function confetti(){
 const p=[],f=[],seeds=[],idx=[],rand=random(313);
 const petal=[[-.05,-.7],[.54,-.046],[.394,.427],[.022,.747],[-.436,.48],[-.494,-.148]];
 for(let i=0;i<86;i++){
    const v=i>=32?1:0,rx=rand(),rz=rand(),k=rand();
    for(let j=0;j<petal.length;j++){
       let [x,y]=petal[j];
       seeds.push(rx,rz,k,v);
       let h=(.052+.086*k)*(v?.79:1);
       p.push(x*h,(j%2===1?.101:0)*h,y*h)
    }
    for(let j=1;j<5;j++){
       let a=i*petal.length;idx.push(a,a+j,a+j+1)
    }
 }
 const gm=new T.BufferGeometry();
 gm.setAttribute('position',new T.Float32BufferAttribute(p,3));gm.setAttribute('seed',new T.Float32BufferAttribute(seeds,4));
 gm.setIndex(idx);
 const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{fSeason:U.fSeason,fNight:U.fNight,fTime:U.fTime,fRain:U.fRain,fMove:U.fMove},
    vertexShader:`uniform float fNight,fTime,fRain,fSeason;uniform vec4 fMove;
      attribute vec4 seed;
      varying vec3 petal;
      mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
      void main(){
        vec3 center=instanceMatrix[3].xyz;
        float size=length(instanceMatrix[0].xyz);
        float wind=fTime*.211;
        float n=seed.z;
        float id=center.z*31.47+center.x*22.38;
        float pink=step(.63,instanceColor.r)*step(.19,instanceColor.b);
        float count=step(.78,instanceColor.r);
        if(fSeason>.5&&fSeason<1.5)count=step(.626,n);
        if(fSeason>1.5)count=1.;
        float t=fract(.116*fTime*(1.+n*.237)+seed.x+seed.y*3.79+id);
        vec3 q=position;
        float heading=seed.y*6.283+id;
        float a=.227*id+seed.z*11.31;
        vec3 spot=vec3(0.);
        if(seed.w<.5){
           float r=1.34+2.149*seed.x;
           spot=vec3(r*sin(heading),(.12+5.384*(1.-t))*size,r*cos(heading));
           spot.x+=t*2.473+sin(a+wind*5.6)*.516;
           spot.z+=cos(a+wind*3.13)*.454+t*t*1.381;
           q.xy=spin(a+fTime*(1.+2.*seed.y))*q.xy;
           q.yz=spin(.391+.627*sin(a+fTime*2.531))*q.yz;
           q*=smoothstep(.0,.11,t)*(1.-smoothstep(.89,1.,t))*(1.-.59*fRain);
        }else{
           vec2 at=vec2(1.1+pow(seed.x,1.37)*2.76,0.)*spin(heading);
           spot=vec3(at.x,.024+.011*n,at.y);
        }
        vec3 loc=center+spot;
        float fly=(1.-smoothstep(.0,3.81,distance(loc,fMove.xyz)))*smoothstep(3.,22.,abs(fMove.w));
        vec2 wake=normalize(loc.xz-fMove.xz+vec2(.001,.001));
        loc.xz+=wake*fly*1.27;
        loc.y+=fly*(.36+n*.81);
        q.xy=spin(fly*(seed.z*5.61-3.14159))*q.xy;
        q.xz=spin(a+wind*(1.-seed.w)*9.1)*q.xz;
        q*=1.-.53*(1.-count);
        petal=mix(vec3(.873,.508,.093),vec3(1.196,.239,.49),pink);
        petal=mix(petal,vec3(1.,.85,.719),seed.z*.86);
        if(fSeason>.5&&fSeason<1.5){
           petal=mix(vec3(.041,.395,.053),vec3(.641,.837,.123),seed.y);
           q*=.73*(.22+.78*step(.358,n));
        }else if(fSeason>1.5&&fSeason<2.5){
           petal=mix(vec3(.659,.037,.016),vec3(1.105,.595,.054),seed.y);
           petal*=.769+.361*n;
           q*=1.31+.331*seed.y;
           q.z*=1.18;
        }else if(fSeason>2.5){
           petal=vec3(.894,.914,1.09);
           q*=.469+.162*n;
        }
        petal*=mix(vec3(1.),vec3(.682,.459,.736),fNight);
        petal*=1.23-.436*seed.w;
        gl_Position=projectionMatrix*viewMatrix*vec4(loc+q,1.);
      }`,
    fragmentShader:`varying vec3 petal;
      void main(){gl_FragColor=vec4(petal,1.);
       #include <colorspace_fragment>
      }`
 });
 return {geometry:gm,material:mat}
}
export function accents(scene,trees){
 function inst(proto,n){
    let m=new T.InstancedMesh(proto.geometry,proto.material,n);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.frustumCulled=false;m.count=0;m.userData.noMirror=true;
    scene.add(m);return m
 }
 const wells=inst(grates(),136),ao=inst(shade(),136),dust=inst(confetti(),52);
 dust.setColorAt(0,new T.Color(0xff8080));wells.receiveShadow=true;ao.renderOrder=1;
 let ox=-1600,oz=-1600,last=-1;
 const obj=new T.Object3D(),col=new T.Color(),bucket=[];
 return (x,z,quality,cam,slots)=>{
    let y=U.fCam.value.y;
    wells.visible=ao.visible=y<58;dust.visible=y<31&&quality>0;
    if(!wells.visible||abs(ox-x)+abs(oz-z)<2.97&&last===quality)return;
    ox=x;oz=z;last=quality;bucket.length=0;
    for(let slot of slots)if(abs(slot.x-x)<175&&abs(slot.z-z)<175){
       for(let t of slot.list){
          let d=(t.x-x)**2+(t.z-z)**2;
          if(d<9300)bucket.push({t,d})
       }
    }
    bucket.sort((a,b)=>a.d-b.d);
    let a=0,w=0,p=0;
    for(let {t,d} of bucket){
       let m=t.size;
       obj.position.set(t.x,t.y+.006,t.z);obj.scale.setScalar(m);
       obj.rotation.y=t.a;obj.updateMatrix();
       if(p<52&&t.type!==3&&d<3400&&(t.type!==1||t.n%4===0)){
          dust.setMatrixAt(p,obj.matrix);dust.setColorAt(p,col.setHex(t.tone));p++
       }
       if(a<136)ao.setMatrixAt(a++,obj.matrix);
       if(t.y<.19&&w<136)wells.setMatrixAt(w++,obj.matrix)
    }
    ao.count=a;wells.count=w;dust.count=p;
    for(let mesh of [wells,dust,ao])mesh.instanceMatrix.needsUpdate=true;
    if(dust.instanceColor)dust.instanceColor.needsUpdate=true
 }
}
