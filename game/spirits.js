// Three creatures carried by the last transmission. All face local -Z.
// Vertical tail strokes, billowing whiskers and a segmented spine animate
// in 3D, whether the listener sees them in a cutscene or from a rooftop.
import * as T from 'three';
import {Batch,random,clamp} from './scenery';
import {ellipse,cyl,halo,TAU} from './atelier';
const {sin,cos,sqrt,PI,abs,max,min,atan2,hypot}=Math;
const ink=0x191836,plum=0x541f4b,garnet=0xa02348,red=0xf44136,flame=0xff8431,gold=0xffbb49,ivory=0xffebb5,sun=0xffed85,ice=0xb0fffa,sky=0x5eeaff,teal=0x15afc5,blue=0x4553af,deep=0x1d2253,white=0xfff7ef;
const brighter=(c,n=2.1)=>new T.Color(c).multiplyScalar(n);
const lamp=brighter(0xffc04d,2.66),core=brighter(0xfff1d3,2.8),sea=brighter(0x47ffff,2.4),coral=brighter(0xff3544,2.1);
const pulse={value:0};
const material=(id='',change='')=>{
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
    s.uniforms.phase=pulse;
    const vars='varying vec3 surfaceNormal;varying vec3 viewAxis;varying vec3 ribbon;uniform float phase;\n';
    s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ribbon=position;'+change).replace('#include <project_vertex>',`
       #include <project_vertex>
       mat3 norm=normalMatrix;
       #ifdef USE_INSTANCING
          norm*=mat3(instanceMatrix);
       #endif
       surfaceNormal=normalize(norm*normal);
       viewAxis=-mvPosition.xyz;
    `);
    s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 nn=normalize(surfaceNormal);
       float facing=abs(dot(normalize(viewAxis),nn));
       float glow=pow(1.-facing,2.6),shine=dot(nn,normalize(vec3(.35,.81,.26)));
       float band=smoothstep(-.1,.02,shine)*.161+smoothstep(.7,.74,shine)*.15;
       float sheen=.5+.5*cos(ribbon.z*.7+phase*1.37+ribbon.x*.2);
       outgoingLight=outgoingLight*(.85+band+.06*sheen)+(.031*vec3(.42,.41,.9)+outgoingLight*.49)*glow;
       #include <opaque_fragment>
    `)
 };
 m.customProgramCacheKey=()=>id+'spirit-9';
 return m
};
const glaze=material('glass');
const leviathan=material('fish',`
  float depth=smoothstep(1.,26.,position.z),wing=smoothstep(6.,17.,abs(position.x));
  float w=phase*2.33-position.z*.249;
  transformed.y+=6.21*depth*sin(w)+wing*2.2*sin(phase*2.33-abs(position.x)*.13);
  transformed.x+=1.41*depth*cos(phase*1.24-position.z*.12);
  transformed.z-=depth*1.41*(sin(w)*sin(w));
`);
const silken=material('tassel',`
  float k=smoothstep(-3.,16.,position.z);
  transformed.y+=k*1.87*sin(phase*4.-position.z*.53);
  transformed.x+=k*1.16*cos(phase*3.+position.z*.49);
`);
const hit=(b,a,c,s,d,col,n=7)=>b.rod(...a,...c,s,d,col,n);
function trail(b,pts,width,end,fill,n=7){
  for(let j=0;j<pts.length-1;j++){
    let r=(width-end)/(pts.length-1);
    hit(b,pts[j],pts[j+1],width-r*j,width-r*(j+1),fill,n)
  }
}
function path(b,source,width,end,color,n=17){
   let line=new T.CatmullRomCurve3(source.map(p=>new T.Vector3(...p)));
   trail(b,line.getPoints(n).map(p=>p.toArray()),width,end,color,7)
}
function diamond(b,x,y,z,size,axis,color){
 const pt=(x1,y1)=>axis==='x'?[x,y+y1,z+x1]:axis==='z'?[x+x1,y+y1,z]:[x+x1,y,z+y1];
 let k=size;
 for(let i=0;i<4;i++){
   const loc=(j,s=1)=>pt(k*s*cos(j*PI*.5),k*s*1.32*sin(j*PI*.5));
   b.face(loc(i),loc(i+.5,.29),loc(i+1),pt(0,0),color)
 }
}
function fin(b,pts,c,edge,normal=[0,.2,0]){
   const bottom=pts.map(p=>p.map((t,i)=>t-normal[i]));
   const center=pts.reduce((v,p)=>v.map((e,i)=>e+(p[i]+normal[i])/pts.length),[0,0,0]);
   for(let i=0;i<pts.length;i++){
      let j=(i+1)%pts.length;
      b.face(pts[i],pts[j],center,null,i%3===1?edge:c);
      b.face(pts[i],bottom[i],bottom[j],pts[j],edge);
      b.face(bottom[i],bottom[j],center.map((u,n)=>u-normal[n]*2.4),null,c)
   }
}
function paperWhale(){
   const b=new Batch(),rnd=random(7493104);
   // The upper contour and paler pleated throat taper at different rates.
   const rings=[[-16.44,.11,.1,-1.34],[-16.05,2.74,1.04,-.98],[-15.22,4.37,2.63,-.71],[-13.67,5.99,4.08,-.39],[-11.17,6.78,5.46,-.16],[-7.45,7.13,6.01,0],[-3.18,7.17,6.15,.08],[1,6.57,5.61,.32],[5,5.33,4.61,.31],[8,4.2,3.68,.19],[11.24,2.93,2.69,.23],[14.26,1.81,1.89,.06],[17.8,1.2,1.28,-.02],[20.5,.98,.83,0],[22.6,1.23,.42,.15]];
   const p=(j,a,s=1)=>{
      let [z,w,h,y]=rings[j],u=sin(a),v=cos(a);
      return [u*w*s,y+h*v*s,z]
   };
   const band=[0x313184,0x3b40ad,0x474abb,0x426bd0,0x2e8ae3,0x28a8e5,0x3dcced,0x54e5ec,0x79f7ed,0xb6f8ee,0xaeeeff,0xb0ecfa];
   for(let j=0;j<rings.length-1;j++)for(let n=0;n<28;n++){
     let a=n*TAU/28,f=(n+1)*TAU/28,u=min(n,27-n),k=band[min(11,u)];
     if(u>8)k=u%2?0xc5f1fd:0xbfe9ff;
     if(u<6&&j%3===1)k=new T.Color(k).multiplyScalar(1.1);
     b.face(p(j,a),p(j+1,a),p(j+1,f),p(j,f),k);
     if(u>=8&&j<9)hit(b,p(j,a,1.006),p(j+1,a,1.006),.042,.041,0x56abd6,5);
     if((n===6||n===21)&&j>2&&j<13){
        let i=(n+(n===6?0:1))*TAU/28;
        hit(b,p(j,i,1.013),p(j+1,i,1.013),.108,.096,sea,6)
     }
   }
   for(let sign of [-1,1]){
     const pt=(x,y,z)=>[x*sign,y,z];
     for(let j=0;j<5;j++)hit(b,p(j,sign*(2.12-j*.084),1.035),p(j+1,sign*(2.12-(j+1)*.084),1.035),.088,.091,deep,6);
     let [x,y,z]=p(4,sign*1.816,1.017);
     ellipse(b,x,y,z,.42,.74,.83,deep,18,9);
     ellipse(b,x+.227*sign,y+.063,z-.023,.231,.52,.59,lamp,12,7);
     ellipse(b,x+.41*sign,y+.09,z-.048,.113,.43,.34,ink,12,7);
     ellipse(b,x+.469*sign,y+.31,z-.21,.088,.157,.18,white,9,6);
     path(b,[pt(5.55,-.11,-14.4),pt(6.61,.07,-12.52),pt(7.02,-.09,-9.7)],.071,.096,sea);
     let flipper=[pt(5.71,-1.45,-5.24),pt(8.42,-1.21,-4.48),pt(15.3,-.53,.36),pt(19.63,.91,7.35),pt(14.83,-.35,5.564),pt(10.66,-1.46,3.71),pt(5.32,-1.83,.65)];
     fin(b,flipper,0x2783eb,0x6ed8ff,[0,.41,0]);
     trail(b,flipper.slice(0,4),.19,.044,sea,5);
     for(let u of [.3,.61,.77])hit(b,pt(8,-1.32,-1.66+u),pt(17.06-u*5,.17-u,4.6-u),.096,.03,sea,5);
     const tail=[pt(.24,.55,19.36),pt(5.43,1.02,19.79),pt(11.85,1.72,18.09),pt(10.39,.88,21.52),pt(6.11,.41,24.23),pt(2.1,-.27,24.22),pt(-.1,-.25,22.52)];
     fin(b,tail,0x5c95ff,0x41cdff,[0,.26,0]);
     trail(b,tail.slice(1,6),.184,.16,sea,6);
     for(let j=3;j<10;j++)for(let n=0;n<8;n++){
       let a=(.22+1.23*rnd())*sign;
       let left=p(j,a,1.02),right=p(j+1,a,1.02),f=rnd();
       let q=left.map((u,i)=>u*(1-f)+right[i]*f);
       let size=n===0?.31:.053+.116*rnd();
       if(n===0)diamond(b,...q,size,abs(a)>.85?'x':'y',lamp);
       else ellipse(b,...q,size,size,size,sea,5,3)
     }
   }
   fin(b,[[-.02,5.16,3.13],[0,7.42,6.5],[.01,8.01,9.2],[.02,6.52,8.48],[.06,3.12,9.7]],0x4451ce,sky,[.28,0,0]);
   let root=new T.Group(),mesh=b.mesh(leviathan,false);
   root.add(mesh);
   const orbit=new T.Group();root.add(orbit);
   const charm=new Batch();
   halo(charm,0,0,0,2.16,.074,lamp,48);
   halo(charm,0,.023,0,1.63,.02,lamp,48);
   for(let j=0;j<8;j++)diamond(charm,1.95*sin(j*PI/4),.07,1.95*cos(j*PI/4),.31,'y',core);
   const crown=charm.mesh(glaze,false);crown.position.set(0,7.22,-6.6);orbit.add(crown);
   return {root,rest:[0,6.19,-2.59],length:45,update(t){
      crown.rotation.y=t*.392;crown.position.y=7.22+.37*sin(t*2.6)
   }}
}
function dragonHead(){
   const b=new Batch(),t=new Batch(),root=new T.Group();
   // Painted lacquer, paper lashes, jade eyes, twin pronged antlers.
   ellipse(b,0,.33,0,3.57,3.17,3.73,(i,j)=>j>=8?garnet:j>6?red:j<2?flame:0xe1353a,27,12);
   ellipse(b,0,-1.48,-3.45,2.76,.96,3.016,0xffbc53,22,8);
   ellipse(b,0,-1.06,-4.23,2.726,.61,2.8,ink,23,8);
   ellipse(b,0,-.36,-3.92,2.77,1.29,3.13,red,23,9);
   ellipse(b,0,.53,-5.69,2.41,1.06,1.87,flame,21,9);
   for(let side of [-1,1]){
      const x=(w,y,z)=>[side*w,y,z];
      ellipse(b,...x(1.23,1.11,-6.49),.718,.568,.615,plum,12,7);
      ellipse(b,...x(1.23,1.19,-6.69),.52,.48,.59,ink,12,7);
      // Sculpted brow, cheek ruff and gold iris.
      ellipse(b,...x(2.38,1,-2.29),1.46,1.42,1.44,plum,17,10);
      ellipse(b,...x(2.51,1.19,-2.4),1.36,1.38,1.42,ivory,17,10);
      ellipse(b,...x(2.78,1.27,-2.92),1.15,1.25,1.08,0x134771,16,10);
      ellipse(b,...x(2.87,1.33,-3.06),1.1,1.11,1.09,sea,16,11);
      ellipse(b,...x(2.98,1.4,-3.28),.945,1.02,.98,ink,17,9);
      ellipse(b,...x(3.36,1.84,-3.74),.407,.47,.466,core,11,8);
      ellipse(b,...x(3.52,.96,-3.92),.182,.172,.18,ice,10,6);
      path(b,[x(.49,1.67,-4.16),x(1.96,2.63,-3.97),x(3.86,2.96,-2.32),x(4.71,3.71,-1.61),x(4.61,4.07,-1.61)],.48,.04,lamp);
      path(b,[x(3.12,-.04,-3.47),x(4.08,.13,-2.31),x(4.6,.73,-1.25),x(5.43,1.42,-.41)],.268,.025,flame);
      for(let n=0;n<3;n++){
        let k=n*.54;
        path(b,[x(2.25,-.31-k,-3.57),x(3.07,-.26-k,-2.84),x(4.54,.21-k,-1.89),x(5.72-n*.18,.68-k,-1.38)],.32-.036*n,.083,ivory);
      }
      // Curved horns and lacquered ears.
      path(b,[x(1.48,2.11,.23),x(2.15,3.94,.93),x(3.58,5.62,3.62),x(3.87,7.18,4.42)],.653,.09,lamp);
      path(b,[x(2.74,4.82,2.44),x(2.85,6.25,2.68),x(2.63,7.52,2.08)],.403,.04,lamp);
      path(b,[x(3.48,5.42,3.2),x(4.52,6.09,4.14),x(4.86,7.1,5.38)],.302,.043,ivory);
      fin(b,[x(2,1,.26),x(2.8,2.73,1.27),x(5.47,4.28,3.11),x(4.73,2.12,3.41),x(3.67,1.66,3.62)],red,flame,[side*.14,.04,-.23]);
      // Pointed mane, and flame-coloured side plates.
      for(let i=0;i<9;i++){
         let a=i*PI/9.9+.13,y=cos(a),z=sin(a);
         let l=1.33+.37*sin(i*3.4);
         const points=[x(2.58*z,3.01*y,.05),x((3.69+sin(a))*z,y*3.68,1.46),x((3.58+1.3*l)*z,y*(3.83+l),3*l),x((2.77+.6*l)*z,y*2.81,2.92)];
         fin(b,points,i%2?gold:flame,i%2?red:ivory,[-side*z*.61,-y*.43,0])
      }
      // Teeth and flowing wire moustache.
      for(let j=0;j<4;j++){
         const a=.21+j*.41,d=2.33*sin(a),z=-4.29-2.59*cos(a);
         b.rod(...x(d,-.55,z),...x(d+.05,-1.18-.17*(j%2),z),.25,.076,ivory,7)
      }
      const curl=[x(1.96,.64,-6.24),x(4.64,.39,-7.21),x(7.8,-.5,-4.46),x(10.09,-.3,.26),x(10.14,1.85,4.87),x(9.33,2.39,8.96),x(11.92,.84,13.51),x(12.1,.66,16.62)];
      path(t,curl,.162,.044,sun,40);
      ellipse(b,...x(2,.63,-6.17),.33,.31,.37,lamp,8,5);
      path(t,[x(.8,-1.97,-3.6),x(1.44,-2.82,-2.21),x(1.12,-3.5,.5),x(.25,-3.91,3.77),x(.82,-4.1,5.11)],.55,.048,flame);
   }
   diamond(b,0,2.48,-2.87,.86,'z',lamp);
   ellipse(b,0,3.34,-2.22,.695,.71,.697,gold,10,6);
   ellipse(b,0,3.6,-2.39,.55,.67,.53,sea,10,6);
   root.add(b.mesh(glaze,false),t.mesh(silken,false));
   return root
}
function lanternDragon(){
 const root=new T.Group(),head=dragonHead(),spine=new Batch(),paw=new Batch();
 root.add(head);
 ellipse(spine,0,0,0,1,1,1.38,(i,j)=>j<2?flame:j<=5?red:j<7?0xc83235:gold,16,10);
 halo(spine,0,0,.31,.983,.069,lamp,22,'z');
 for(let side of [1,-1]){
   for(let k=0;k<4;k++){
      let a=k*.574+.231;
      const loc=(ang,z,r=1)=>[r*side*sin(ang),r*cos(ang),z];
      spine.face(loc(a-.274,-.44),loc(a,.68,1.078),loc(a+.29,-.44),loc(a,-.7),k===3?ivory:k%2?flame:0xda3431);
      hit(spine,loc(a-.232,-.2,1.026),loc(a,.614,1.101),.036,.054,ivory,4);
      hit(spine,loc(a,.614,1.101),loc(a+.245,-.2,1.026),.054,.036,ivory,4)
   }
   spine.rod(side*.92,.13,0,side*1.41,.47,.84,.21,.018,flame,6)
 }
 // Thin dorsal crest and little fires over each ridge.
 fin(spine,[[-.036,.86,-.45],[0,1.41,-.04],[.024,1.61,.7],[0,1.21,.44],[.03,.74,.69]],flame,lamp,[.18,0,0]);
 let temp=spine.mesh(glaze,false),count=36,chunks=new T.InstancedMesh(temp.geometry,glaze,count);
 root.add(chunks);chunks.frustumCulled=false;
 const legs=[];
 path(paw,[[0,0,0],[1.46,-1.02,1.5],[3.16,-1.72,1.27],[4.1,-2.49,-1.03]],1.16,.59,red,10);
 ellipse(paw,4.05,-2.7,-1.03,1.04,.66,1.1,gold,12,6);
 for(let j=-1;j<=1;j++){
   path(paw,[[4.1+j*.38,-2.57,-1.25],[4.8+j*.799,-2.55,-1.94],[5.04+j*.953,-2.13,-2.28]],.35,.07,lamp,8)
 }
 const foot=paw.mesh(glaze,false);
 for(let n of [6,21])for(let dir of [-1,1]){
    let o=foot.clone();root.add(o);o.scale.x=dir;legs.push({n,dir,o})
 }
 const tassel=new Batch(),end=new T.Group();
 for(let i=-4;i<=4;i++){
    const q=i*.451;
    path(tassel,[[0,0,0],[q*.7,.61,3.22],[q*2.41,.73+abs(q)*.21,7.41],[q*2.63,1.25,10.48-abs(q)*1.3],[q*2.08,.26,13-abs(q)*2.7]],.704,.02,i%2?lamp:flame)
 }
 end.add(tassel.mesh(silken,false));root.add(end);
 const stamp=new T.Object3D();
 const pos=(t,n,v)=>{
    let z=3.5+n*2.41;let u=min(1,max(0,z/17));
    let y=8.73*sin(z*.106-t*2.26)+1.7*cos(t*3.6-z*.144);
    let x=7.86*sin(z*.119-t*1.98+PI);
    v.set(u*x,u*y,z);return v
 };
 const a=new T.Vector3(),q=new T.Vector3(),diff=new T.Vector3();
 function update(t){
    head.rotation.set(.11*cos(t*2.18),.237*sin(t*1.89),.081*sin(t*3.1),'YXZ');
    let r=1;
    for(let n=0;n<count;n++){
       pos(t,n,a);pos(t,n+.16,q);diff.copy(q).sub(a);
       stamp.position.copy(a);
       r=(2.47-.052*n+.27*sin(PI*n/count))*(1+sin(n*1.37-t*3.5)*.027);
       stamp.scale.set(r,r,max(1.78,2.17-n*.011));
       stamp.rotation.set(-atan2(diff.y,hypot(diff.x,diff.z)),atan2(diff.x,diff.z),sin(t*2.71-n*.117)*.24,'YXZ');
       stamp.updateMatrix();chunks.setMatrixAt(n,stamp.matrix);
       for(let {n:j,dir,o} of legs)if(n===j){
          o.position.copy(a);o.position.x+=dir*r*.71;
          o.rotation.set(.12,dir*sin(t*2.07+j+dir)*.64,-dir*(.21+sin(j+dir+t*2.07)*.46))
       }
    }
    end.position.copy(a);end.quaternion.copy(stamp.quaternion);chunks.instanceMatrix.needsUpdate=true
 }
 return {root,rest:[0,3.45,-.2],length:94,update}
}
function nightExpress(){
 const root=new T.Group(),b=new Batch(),cab=new Batch(),rail=new Batch(),wheel=new Batch();
 const shell=0x21325c,silk=0xb1234c,metal=0x8d92b7,rose=brighter(0xff487b,1.91),glass=brighter(0xffd789,1.92);
 // A streamliner interpretation of an old steam locomotive.
 b.box(0,-1.41,0,4.12,.61,14.86,ink);
 b.box(0,-1.15,0,4.36,.17,14.97,gold);
 b.box(0,-1.76,-.24,4.12,.44,15.28,silk);
 b.rod(0,.64,3.81,0,.64,-6.82,1.78,1.64,shell,24);
 for(let z of [-6.87,-6.51,-3.61,-.86,1.91]){
    halo(b,0,.64,z,1.73,.11,gold,32,'z');
    b.rod(0,.64,z,0,.64,z+.22,1.792,1.786,gold,24)
 }
 ellipse(b,0,.62,-6.71,1.64,1.65,.66,shell,23,14);
 halo(b,0,.62,-7.21,1.318,.083,lamp,32,'z');
 halo(b,0,.61,-7.38,.879,.025,lamp,32,'z');
 diamond(b,0,.62,-7.461,.85,'z',glass);
 cyl(b,0,1.64,-4.62,1.89,.48,silk,12,.66);
 cyl(b,0,3.33,-4.62,.36,.809,gold,13,.879);
 cyl(b,0,2.14,.31,.66,.76,metal,16,.59);
 ellipse(b,0,2.79,.31,.57,.55,.57,gold,12,6);
 b.box(0,1.12,5.25,4.21,4.36,4.51,silk);b.box(0,2.07,5.25,4.37,1.87,4.69,shell);
 b.box(0,3.24,5.25,4.74,.4,5.18,gold);b.box(0,3.51,5.25,4.92,.31,5.44,ink);
 b.box(0,2.27,2.86,3.63,1.11,.16,glass);
 b.box(0,2.31,2.68,.31,1.48,.23,shell);
 for(let s of [-1,1]){
    b.rod(s*1.81,.29,3.94,s*1.81,.29,-6.37,.136,.162,lamp,8);
    b.rod(s*1.87,.85,3.2,s*1.87,.85,-5.71,.076,.072,metal,8);
    for(let j of [-1,0,1])b.box(s*1.87,.37,-2.11+j*2.38,.31,1.51,.14,gold);
    b.box(s*2.17,2.07,5.25,.17,1.09,3.89,glass);
    b.box(s*2.32,2.11,5.25,.12,1.62,.22,shell);
    for(let j=0;j<5;j++){
       let x=(.22+j*.42)*s;
       b.rod(x,-1.85,-7.45,x,-2.84,-9.04+abs(x)*.18,.127,.078,flame,6)
    }
    for(let n of [-1,1]){
       let x=1.6*s,y=-.29+n*.3;
       ellipse(b,x,y,-6.91,.401,.42,.434,gold,12,7);
       ellipse(b,x,y,-7.15,.352,.36,.34,core,12,7)
    }
 }
 b.box(0,-2.86,-8.9,4.22,.29,.62,rose);
 cab.box(0,.84,0,4.24,4.37,13.51,0x6f2453);
 cab.box(0,1.49,0,4.33,2.37,13.64,shell);
 cab.box(0,-1.58,0,4.12,.54,13.81,ink);
 cab.box(0,2.96,0,4.51,.43,13.83,flame);
 cab.box(0,3.271,0,4.64,.36,13.94,deep);
 cab.box(0,3.51,0,3.61,.29,12.94,shell);
 cab.box(0,-.87,0,4.36,.17,13.61,gold);
 cab.box(0,.106,0,4.36,.1,13.61,rose);
 cab.box(0,.26,6.97,3.12,4.33,1.38,ink);
 for(let s of [-1,1]){
   for(let n=-3;n<=3;n++){
     let x=s*2.18,z=n*1.869;
     cab.box(x,1.52,z,.084,1.73,1.46,n%3?glass:lamp);
     cab.box(x+.07*s,1.87,z,.094,.12,1.48,shell);
     cab.box(x+.119*s,1.52,z,.087,1.79,.073,shell);
     if(n%2===0)diamond(cab,s*2.214,-.38,z,.29,'x',lamp)
   }
   cab.rod(1.54*s,-1.6,-7.48,1.54*s,-1.6,7.5,.076,.076,rose,5)
 }
 wheel.rod(-.167,0,0,.167,0,0,1.04,1.04,ink,24);
 for(let s of [1,-1]){
    halo(wheel,.169*s,0,0,.993,.099,gold,24,'x');
    halo(wheel,.169*s,0,0,.826,.048,rose,24,'x');
    for(let j=0;j<8;j++){
       const a=j*PI/4;
       hit(wheel,[.19*s,0,0],[.19*s,sin(a)*.832,cos(a)*.832],.079,.05,flame,5)
    }
 }
 wheel.rod(-.22,0,0,.22,0,0,.29,.24,metal,14);
 const engine=b.mesh(glaze,false),car=cab.mesh(glaze,false),tyre=wheel.mesh(glaze,false),rods=[],carriages=[],wheels=[];
 for(let j=0;j<5;j++){
     const express=!j;
     let c=express?engine:car.clone();c.position.z=j*14.75;
     root.add(c);carriages.push(c);
     for(let s of [1,-1]){
        for(let z of express?[-5.13,-2.63,-.13,2.37,4.87]:[-5.42,-3.23,3.23,5.42]){
          let w=tyre.clone();w.position.set(s*1.82,-2.28,z);wheels.push(w);c.add(w)
        }
        if(express){
            let rod=new Batch();rod.box(0,0,0,.17,.194,10.23,ivory);
            let track=rod.mesh(glaze,false);track.position.x=2.17*s;
            rods.push(track);c.add(track)
        }
     }
 }
 for(let s of [1,-1]){
    path(rail,[[s*1.82,-3.34,-45],[s*1.82,-3.34,32],[s*1.82,-3.34,98]],.171,.181,lamp,26);
    path(rail,[[s*2.039,-3.36,-36],[s*2.039,-3.36,22],[s*2.039,-3.36,77]],.042,.067,rose,26)
 }
 root.add(rail.mesh(glaze,false));
 let board=new Batch();board.box(0,0,0,5.8,.17,.44,rose);
 let m=board.mesh(glaze,false),track=new T.InstancedMesh(m.geometry,glaze,55);
 track.frustumCulled=false;root.add(track);
 const steam=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xfccde1,transparent:true,opacity:.21,depthWrite:false}),49);
 steam.frustumCulled=false;root.add(steam);
 let stamp=new T.Object3D();
 const update=t=>{
   let a=t*11.21;
   for(let wheel of wheels)wheel.rotation.x=-a;
   for(let bar of rods){bar.position.y=-2.28+.49*cos(a);bar.position.z=-.13+.49*sin(a)}
   for(let j=0;j<55;j++){
      let v=(j*2.57+t*22.88)%141.35;
      let f=min(1,min(v,141.35-v)/27);
      stamp.position.set(0,-3.57,-44+v);stamp.scale.set(f,f,f);stamp.updateMatrix();track.setMatrixAt(j,stamp.matrix)
   }
   track.instanceMatrix.needsUpdate=true;
   for(let j=0;j<49;j++){
      let v=(j/49+t*.36)%1;
      let k=(.62+sin(PI*v)*1.19)*(1+.14*sin(j*481.1))*min(1,(1-v)*3.5);
      stamp.position.set(v*sin(1.31*t+j*23)*1.63,3.86+v*11.49+sin(v*10)*.72+cos(j*31)*.8,-4.69+v*v*43.7);
      stamp.scale.set(k,k*.87,k*1.07);stamp.updateMatrix();steam.setMatrixAt(j,stamp.matrix)
   }
   steam.instanceMatrix.needsUpdate=true
 };
 return {root,rest:[0,3.677,5.21],length:61,update}
}
export const relics=[
 {id:'whale',name:'潮汐鲸',color:0x61fbff,tone:'whale'},
 {id:'dragon',name:'灯火游龙',color:0xffb637,tone:'bell'},
 {id:'express',name:'星河夜班车',color:0xff71ba,tone:'rail'}
];
export function spirit(k){
   let entity=[paperWhale,lanternDragon,nightExpress][k]();
   const fn=entity.update;
   entity.update=t=>{pulse.value=t;fn(t)};
   return entity
}
export function parade(scene,world){
   const cache=new Map();
   function get(k){
      if(!cache.has(k)){
         const model=spirit(k);model.root.visible=false;cache.set(k,model);scene.add(model.root)
      }
      return cache.get(k)
   }
   const pos=new T.Vector3(),jumps=[];
   function park(){
      for(let [i,{root}] of cache)root.visible=false;
      for(let o of jumps)if(o)o.y=NaN
   }
   function move(t,save,enabled,x,z,dt){
      const selected=save.endings;
      if(!enabled||!selected.length){if(cache.size)park();return}
      for(let k=0;k<3;k++){
          if(!selected.includes(k)){
             if(cache.has(k))get(k).root.visible=false;
             if(jumps[k])jumps[k].y=NaN;
             continue
          }
          let o=jumps[k],{root,rest,update}=get(k);
          if(!o){
             o={id:540+k,kind:relics[k].id,festival:true,mesh:root,w:[6.8,3.53,3.95][k],d:[8,4,4][k],x:0,z:0,vx:0,vz:0};
             jumps[k]=o;world.movers.push(o)
          }
          let w=[.041,.119,.051][k],u=t*w+[.82,-1.14,.54][k],cx=[-81,291,204][k],cz=[267,-128,281][k];
          let rx=[33,216,581][k],rz=[505,143,458][k],h=[107,119,214][k];
          let X=cx+rx*sin(u),Z=cz+rz*cos(u),Y=h+[12,17,6][k]*sin(u*3.11+.7*k);
          o.vx=w*rx*cos(u);o.vz=-w*rz*sin(u);o.a=atan2(o.vx,-o.vz);
          root.position.set(X,Y,Z);
          root.rotation.set(0,-o.a,0,'YXZ');
          root.visible=hypot(X-x,Z-z)<(k===2?665:473);
          if(root.visible)update(t*.81+k*9.2);
          pos.set(...rest).applyQuaternion(root.quaternion).add(root.position);
          o.x=pos.x;o.y=pos.y;o.z=pos.z
      }
   }
   return {get,move,park,jumps}
}
