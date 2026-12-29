import * as T from 'three';
import {tailor,tau} from './tailor';
import {contactShadow} from './wardrobe';
import {swatches} from './homedata';
const {min,max,PI,abs,cos,sin}=Math;
// Topcoat, bib, tabby markings, eyes, ears, markings.
const white=0xfff0d8,tea=0xec9150,dusk=0x4e4159;
const coats=[
 [0xffae59,white,0xd06a2c,0x45d5af,0xef933b,'tabby'],
 [0xffefdf,white,0xbda5a9,0x77c8ff,0xd39b7c,'silk'],
 [0x383246,0x514456,0x211e35,0xfbcb46,0x473f61,'solid'],
 [white,white,0xa65b42,0x79dabb,0xee9d55,'calico'],
 [0x955433,0xffd3a2,0x522c2d,0x77d365,0x80503a,'tabby'],
 [0xfff3e7,white,0x527387,0x409fef,0x614e57,'seal'],
 [0xf4cfa0,white,0xbb806b,0x5beac4,0xc98973,'silk'],
 [0xaaa8cf,0xffeddb,0x716895,0xffae53,0x8484ad,'tabby'],
 [0x393449,white,0x2b2438,0x78b4ff,0x493656,'tux'],
 [0xfead65,0xffdda5,0xde7135,0xc390ff,0xe78641,'tabby'],
 [0x8290ae,0xeef1f9,0x484d73,0xffd550,0x737d97,'tabby'],
 [0xd06c32,0xffcc91,0x884025,0x7adf8a,0xad4a34,'tux'],
 [0xf7e9e5,white,0xc298a3,0xcb91fd,0xe1bfbc,'silk'],
 [0xfac045,white,0xd9702d,0x61c7ff,0xf8b958,'tabby'],
 [white,0xffeee1,dusk,0x54dec6,tea,'calico']
];
const hex=k=>'#'+k.toString(16).padStart(6,'0');
const tone=(a,b,r)=>new T.Color(a).lerp(new T.Color(b),r).getHex();
export const coatTone=i=>coats[i];
export function kittyFace(i,mini=false){
 let [fur,bib,stripe,iris,ear,pattern]=coats[i],calico=pattern==='calico';
 const cv=document.createElement('canvas');cv.width=cv.height=mini?256:1024;
 const ctx=cv.getContext('2d'),pen=ctx;
 const oval=(x,y,w,h,c,rot=0)=>{pen.fillStyle=c;pen.beginPath();pen.ellipse(x,y,w,h,rot,0,tau);pen.fill()};
 const path=(d,c,w)=>{let q=new Path2D(d);if(w){pen.strokeStyle=c;pen.lineWidth=w;pen.stroke(q)}else{pen.fillStyle=c;pen.fill(q)}};
 const wash=(x,y,rad,c)=>{
    let g=pen.createRadialGradient(x,y,2,x,y,rad);g.addColorStop(0,c+'ae');g.addColorStop(1,c+'00');oval(x,y,rad,rad,g)
 };
 function side(s,closed){
   pen.save();pen.scale(s,1);
   if(pattern==='tabby'||pattern==='silk'){
      for(let j=0;j<3;j++)path('M'+(302+j*12)+' '+(-16+j*48)+' q 67 -10 149 -38 l10 52 q-121 8 -159 -14',hex(stripe));
      let l=pattern==='silk'?.748:1;
      pen.save();pen.scale(l,l);path('M26 -313 Q23 -135 53 -78 Q82 -139 106 -294Z',hex(stripe));
      path('M145 -321 Q113 -193 119 -137 Q175 -174 213 -297Z',hex(stripe));pen.restore()
   }
   if(pattern==='seal')oval(113,-149,112,196,hex(stripe),.53);
   if(pattern==='tux'||pattern==='tabby'||pattern==='seal')path('M-4 -111 Q27 -96 53 17 Q72 88 158 104 Q253 121 327 235 L-4 250 Z',hex(bib));
   if(calico){
      if(s===1)path('M30 -261 C16 -147 90 -66 158 -82 Q119 -61 117 -52 Q147 -52 198 -81 C221 125 331 83 428 57 L586 -285Z',hex(ear));
      else path('M-68 -267 C-49 -86 57 -118 72 -63 C178 -67 185 2 215 35 Q245 69 312 87 L290 78 C390 120 441 21 518 8 L658 -277Z',hex(stripe));
      path('M224 83 Q289 116 345 99 Q292 147 208 102Z',hex(s===1?stripe:ear))
   }
   pen.restore()
 }
 function eyes(s,closed){
   pen.save();pen.scale(s,1);
   let use=calico&&s===-1?0xffb849:iris,outline='#261b31';
   let core=tone(use,0x191634,.85),edge=tone(use,0x271637,.672);
   wash(188,68,65,'#ff8b80');
   for(let m=0;m<3;m++)oval(174+m*15,69-m*3,3.3,10,'#da635bc4',.37);
   path('M88 -68 Q124 -104 155 -74 Q126 -87 88 -68',pattern==='solid'||pattern==='tux'?'#d39d85':'#804033');
   pen.translate(127,3);
   if(closed){
      path('M-50 13 Q-6 -37 56 4 Q26 -5 -6 -1 Q-31 3 -50 13',outline);
      path('M-48 11 Q-6 -31 51 3',outline,6);
      pen.restore();return
   }
   oval(0,0,54,61,outline);oval(-2,4,50,55,'#ffe8c4');
   let grad=pen.createLinearGradient(0,-52,0,53);
   grad.addColorStop(0,'#281633');grad.addColorStop(.37,hex(core));grad.addColorStop(.61,hex(edge));grad.addColorStop(.96,hex(use));
   oval(-4,1,46,57,grad);oval(-6,-8,28,42,'#20192e');oval(-6,-13,19,34,'#121326');
   path('M-53 -17 Q-37 -68 20 -58 Q35 -59 62 -65 L49 -48 L63 -50 L44 -29 Q0 -59 -53 -17',outline);
   oval(16*s,-26,13.6,16.1,'#fffefd');oval(31*s,-12,5.3,5.8,'#fff6ec');
   oval(-13*s,27,8.1,6.4,hex(use),-.34*s);
   oval(-24,13,3.1,2.7,'#fff2c5');oval(28,22,3.8,3.9,'#ffffff');
   path('M-19 46 Q2 51 19 38',hex(tone(white,use,.41)),4);pen.restore()
 }
 if(mini)pen.scale(.25,.25);
 for(let n=0;n<2;n++){
    pen.save();pen.beginPath();pen.rect(0,512*n,1024,512);pen.clip();
    pen.fillStyle=hex(fur);pen.fillRect(0,512*n,1024,512);
    pen.translate(512,512*n+242);pen.scale(.576,.982);
    pen.lineCap='round';pen.lineJoin='round';
    for(let s of [-1,1])side(s,n);
    for(let s of [-1,1])eyes(s,n);
    for(let s of [-1,1]){
       pen.save();pen.scale(s,1);
       for(let j=0;j<3;j++)oval(61+17*j,68+11*(j%2),2.8,2.84,'#87565c');
       path('M0 58 Q13 88 40 65','#532d38',6);pen.restore()
    }
    path('M-17 40 Q-12 34 0 35 Q14 34 17 40 Q10 55 0 56 Q-10 55 -17 40','#a64852');
    oval(-4,40,7,2.6,'#ffbf9a');
    pen.restore()
 }
 return cv
}
function model(i){
 const [fur,bib,stripe,,ear,pattern]=coats[i],calico=pattern==='calico';
 const b=tailor([swatches[6]]),{bone,bind,line,feel,orb,lattice,bar,tri,quad}=b;
 // One skeleton, including ears, tail chain, two segments per leg and a bell.
 const chest=bone(-1,0,320,0);
 orb(0,307,-26,192,190,329,fur,22,13);
 orb(0,357,159,184,216,174,bib,20,13);
 orb(0,319,-197,211,215,198,fur,18,13);
 if(calico||pattern==='tabby')for(let j=0;j<3;j++){
    let x=(j%2?1:-1)*63;
    orb(x,j===1?446:415,53-j*136,108,87,100,j===1?stripe:ear,16,9)
 }
 const neck=bone(chest,0,463,167);
 orb(0,399,152,196,41,197,-1,24,8);orb(0,414,155,202,24,198,-1,24,8);
 const tag=bone(neck,0,443,311);
 orb(0,343,357,41,42,41,0xffb53e,16,10);orb(0,351,357,44,6,43,0xffe096);
 orb(0,335,397,8,9,4,0x422330);
 bar([0,329,394],[0,317,389],3,2,0x653939);
 const head=bone(neck,0,591,169);
 const profile=[[398,8,9,173],[403,92,86,172],[414,155,135,170],[438,204,164,170],[461,241,194,170],[504,267,208,170],[538,284,215,170],[579,291,219,170],[622,286,217,170],[668,274,208,170],[715,247,184,170],[753,205,156,170],[782,149,111,170],[801,93,68,170],[807,36,25,170],[809,.5,.5,170]];
 const shell=b.seam(profile,0,.927);
 feel(1);
 lattice(56,profile.length-1,(u,v,j,n)=>shell(profile[n][0],u*tau),0xffffff,([,y],u)=>[2+1020*(1-u),240+(603-y)*1.138],head,false);
 feel(0);
 const paws=[],ears=[];
 for(let s of [-1,1]){
    let outer=s===-1&&calico?stripe:ear;
    bind(head);
    for(let j=0;j<3;j++){
       let y=546-j*19;
       line([[s*(173+j*7),y,341-j*9],[s*259,y+9-7*j,301],[s*377,y+31-29*j,226]], [2.3,2,1.1],tone(0x563d45,bib,.24),[0,1,0],4)
    }
    const e=bone(head,s*179,737,135);ears.push([e,s]);
    let a=[s*68,749,218],t=[s*248,918,143],d=[s*268,644,193],rear=[s*226,686,11];
    let q=[s*232,915,137];
    quad(a,d,t,q,outer);tri(d,t,rear,tone(outer,dusk,.19));tri(a,q,rear,outer);tri(t,rear,q,outer);
    tri([s*113,746,226],[s*249,674,204],[s*226,876,166],0xf4807a);
    tri([s*145,743,231],[s*243,689,209],[s*217,836,181],0xffab8c);
    for(let j=0;j<3;j++)tri([s*(184+j*13),720,219],[s*(208+j*12),705,216],[s*(206+j*13),755+j%2*21,211],bib);
    for(let rear of [false,true]){
       let x=s*(rear?146:101),z=rear?-205:124;
       const thigh=bone(chest,x,306,z);
       const tint=rear&&s===1&&calico?stripe:fur;
       orb(x,219,z,rear?92:64,rear?154:126,rear?139:81,tint,14,9);
       let shin=bone(thigh,x,163,z+19);
       bar([x,183,z+16],[x,62,z+56],rear?65:54,rear?54:46,tint,10,[0,0,1]);
       orb(x,67,z+44,62,65,65,bib,14,9);
       orb(x,53,z+94,69,51,77,bib,14,9);
       for(let j of [-1,1])orb(x+j*23,47,z+163,2.7,13,6,tone(bib,dusk,.31),8,6);
       paws.push({thigh,shin,x,z,rear,s})
    }
 }
 const tail=[];
 let parent=chest;
 for(let j=0;j<9;j++){
    let z=-298-j*66,y=334;
    parent=bone(parent,0,y,z);tail.push(parent);
    let u=calico?j>6?ear:stripe:j%3===0?stripe:j>7?bib:fur;
    orb(0,y,z-31,54-j,54-j,61,u,12,7)
 }
 return {...b.finish(),chest,neck,head,tag,paws,ears,tail}
}
export function kitten(id,collar=0){
 const m=model(id),{chest,neck,head,tag,paws,ears,tail,geo,joints,tints}=m;
 const tex=new T.CanvasTexture(kittyFace(id));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const blink={value:0};
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{pelt:{value:tex},blinkCat:blink});
    let face='varying vec3 kitten;\n';
    s.vertexShader=face+'attribute float surface;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nkitten=vec3(uv,surface);');
    s.fragmentShader=face+'uniform sampler2D pelt;uniform float blinkCat;\n'+s.fragmentShader
       .replace('#include <color_fragment>',`
          #include <color_fragment>
          if(kitten.z>.5)diffuseColor.rgb*=texture2D(pelt,kitten.xy-vec2(0.,blinkCat*.5)).rgb;
       `).replace('#include <opaque_fragment>',`
          vec3 c=diffuseColor.rgb;
          float glowRim=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
          vec3 up=vec3(.996,.923,.814);
          vec3 down=vec3(.455,.324,.532);
          float l=.5+.5*dot(normalize(vec3(-.42,.84,.47)),normal);
          vec3 key=mix(down,up,.228+.49*smoothstep(.349,.404,l)+.204*l);
          outgoingLight=.634*c*key+.304*outgoingLight+glowRim*(vec3(.083,.054,.033)+.16*c);
          #include <opaque_fragment>
       `)
 };
 mat.customProgramCacheKey=()=>'cat-in-07-v1';
 const root=new T.Group(),cat=new T.SkinnedMesh(geo,mat),bones=joints.map(()=>new T.Bone());
 joints.forEach(([parent,x,y,z],i)=>{
    if(parent<0){cat.add(bones[i]);bones[i].position.set(x,y,z)}
    else{
       const [,px,py,pz]=joints[parent];
       bones[parent].add(bones[i]);bones[i].position.set(x-px,y-py,z-pz)
    }
 });
 cat.bind(new T.Skeleton(bones));
 cat.castShadow=cat.receiveShadow=true;
 cat.boundingSphere=new T.Sphere(new T.Vector3(0,.46,0),1.41);
 const shade=contactShadow();shade.scale.set(.71,1,1.103);shade.position.set(0,.039,-.06);
 root.add(shade,cat);
 function dye(c){
    let col=new T.Color(swatches[c]||swatches[0]),buf=geo.attributes.color;
    for(let i=0;i<tints.length;i++)if(tints[i])buf.setXYZ(i,col.r,col.g,col.b);
    buf.needsUpdate=true
 }
 dye(collar);
 const ground=new T.Matrix4(),sole=new T.Matrix4(),apex=new T.Vector3(),stepCenter=new T.Vector3(),knees=new T.Vector3();
 const size=.963+.029*(id%4);root.scale.setScalar(size);
 function pose(t,p={}){
    let {gait=0,run=0,rest=0,nap=0,hop=0,stretch=0,lean=0,turn=0,look=0,tilt=0,lift=0,swat=0}=p;
    t+=id*11.13;
    let twitch=max(0,cos(t*1.86))**13,swing=sin(t*3.11),breath=sin(3.38*t),slow=cos(t*.963),air=abs(hop);
    let sit=rest*(1.-nap),walk=run,pulse=sin(gait*2)*.016*walk;
    let crouch=.149*nap+.073*sit+.049*stretch;
    let b=bones[chest];b.position.y=.326+.005*breath+pulse-crouch;
    b.rotation.x=-.226*sit+stretch*.329+.088*air;
    b.rotation.z=.057*walk*sin(gait);
    b.scale.set(1+.041*nap,1+.013*swing-.171*nap,1);
    b.updateMatrix();
    b=bones[neck];b.position.set(0,.14-.057*nap+.034*sit+.03*lean,.167+.055*walk+.029*nap);
    b.rotation.set(.217*sit-.27*stretch+.12*nap,0,0);
    b=bones[head];b.rotation.set(-.071-.031*breath+walk*.049*sin(gait)-look-.18*lean+.114*nap,turn+.106*slow*(1-lean)+.29*nap,tilt+.058*swing+.149*lean+.369*nap,'YXZ');
    b.position.y=.128+.012*sin(t*2.868)-.043*lean-.103*nap;
    bones[tag].rotation.x=.147*swing+.329*walk*sin(gait)+.41*lean;bones[tag].rotation.z=.147*slow;
    blink.value=+(nap>.6||lean>.228||sin(t*2.241)+.107*cos(t*.912)>.977);
    for(let [u,s] of ears){
       bones[u].rotation.set(-.14*lean+.223*twitch,0,-s*(.061+.169*lean+.322*nap+.201*twitch*(s===1?1:.32)))
    }
    for(let {thigh,shin,x,z,rear,s} of paws){
       let step=sin(gait+(s<0?PI:0)+(rear?PI:0)),knee=max(0,cos(gait)*(rear?-s:s))*walk;
       
       let j=bones[thigh],q=bones[shin];
       let salute=rear?0:swat*(s===1?1:.382);
       j.position.set(x*.001+s*(rear?.034*sit:.01*nap),-.016+crouch*(rear?.8:.503)+knee*.066+.008*walk-.029*sit*(rear?-1:1),
          .001*z+(rear?1:-1)*sit*.047);
       j.rotation.set(walk*.536*step+.29*air*(rear?1:-1)+.996*nap*(rear?1:-1)+(rear?.621:.139)*sit-1.651*salute-.228*stretch,0,s*(.126*walk+.219*sit+.089*nap));
       q.rotation.x=(rear?-.52:.462)*knee-(rear?1.498:.096)*sit+.16*air-.57*salute;
       j.scale.y=1-.18*nap+.09*sit*(rear?-1:1);
       // Correct the vertical offsets of the articulated paws after the
       // shoulder, crouch and gait have all rotated the skeleton.
       j.updateMatrix();q.updateMatrix();
       ground.multiplyMatrices(bones[chest].matrix,j.matrix);sole.multiplyMatrices(ground,q.matrix);
       const heel=apex.set(0,-.096,.025).applyMatrix4(sole).y-.064,
             toe=stepCenter.set(0,-.11,.075).applyMatrix4(sole).y-.051,
             hock=knees.set(0,-.087,0).applyMatrix4(ground).y-(rear?.154:.126);
       let offset=min(heel,toe,hock);
       j.position.y+=max(-.192,min(.106,(.002-offset+knee*.081)*(1-max(salute,air))))
    }
    for(let j=0;j<tail.length;j++){
       let a=bones[tail[j]];
       a.rotation.x=j===0?.437+.379*walk-.421*nap:j===8?.471:.133*(1-nap)+.192*walk+.042*sin(t*2+j*.49)-.114*nap;
       a.rotation.y=-.11*cos(t*1.774-j*.581)+.073*lean+.467*nap+.251*sit;
       a.rotation.z=.04*swing
    }
    shade.visible=lift<.43;
    shade.scale.set(.761+nap*.25-lift*.356,1,1.097+nap*.193-lift*.614);
    shade.position.y=.034-lift;
    cat.position.y=0
 }
 pose(0);
 function dispose(){
    root.removeFromParent();geo.dispose();cat.skeleton.dispose();mat.dispose();tex.dispose();
    shade.geometry.dispose();shade.material.dispose()
 }
 return {id,root,cat,bones,head:bones[head],shade,pose,dispose,dye}
}
