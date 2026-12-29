import * as T from 'three';
import {bridge,crossfall,QUAY,BANK} from './topo';
import {Batch} from './scenery';
import {U,lumGL} from './look';
const {sin,cos,PI,abs,min,max,atan2}=Math;
// One typed surface attribute per vertex. Static bodywork and rolling
// wheels share the same draw, including the coloured taxi and bus stripes.
const paint=1,windowPane=2,lamps=3,brakes=4,flash=5,route=6,paintDeep=7;
const graphite=0x171a2a,soft=0x343650,chrome=0xabbdca,matte=0x1a2133,tire=0x0d0f1b,
      snow=0xe6edf4,trim=0x54627e,pearl=0xfff4e0,aqua=0x7aeeca;
const colour=[0x000000,0xffffff,0x334878,0xffeec8,0xff1824,0xff9c15,0xffc938,0xb6bfcd];
const colors=[0xffc341,0x3987d1,0xff5b2e,0xffefe2,0xcbd8e1,0xed6da7,0x289987,0x58459f,0x4e83ae,0xe62c36,0x2c3558,0xe6d5b5,0x20a9a5,0xdf4571].map(a=>new T.Color(a));
import {fleetIndex as mapping,fleetLen as lengths} from './roadbody';
class Forge extends Batch{
 constructor(level){super();this.tags=[];this.wheel=0;this.full=level}
 face(a,b,c,d,t){
   let id=t<=7?t:0;
   for(let i=0;i<(d?4:3);i++)this.tags.push(id,this.wheel);
   super.face(a,b,c,d,id?colour[id]:t)
 }
 geometry(){
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
   g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
   g.setAttribute('surface',new T.Float32BufferAttribute(this.tags,2));
   g.setIndex(this.idx);g.computeVertexNormals();g.computeBoundingSphere();
   return g
 }
 // Rounded octagonal cross sections. Profiles run from front to tail.
 shell(sections,t,roof=t){
   let corners=([z,x,b,y,top=x*.919,f=.112])=>[[-x+f,b,z],[-x,b+.136,z],[-x,y-.143,z],[-top,y,z],[top,y,z],[x,y-.143,z],[x,b+.136,z],[x-f,b,z]];
   let prev;
   for(let s of sections){
      let next=corners(s);
      if(prev)for(let j=0;j<8;j++){
        let k=(j+1)%8;
        this.face(prev[j],next[j],next[k],prev[k],j===3?roof:j===7?tire:t)
      }
      prev=next
   }
   for(let r of [sections[0],sections[sections.length-1]]){
      let a=corners(r);for(let j=1;j<7;j++)this.face(a[0],a[j],a[j+1],null,t)
   }
 }
 span(t,p,q,w){
    let x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2];
    let side=[0,0,w];
    if(abs(z)>abs(y))side=[0,w,0];
    else if(abs(z)+abs(y)<.01)side=[0,w,0];
    else if(abs(x)<abs(z))side=[w,0,0];
    this.face(p,q,q.map((v,i)=>v+side[i]),p.map((v,i)=>v+side[i]),t)
 }
}
function tireSet(k,x,r,wb){
 let n=k.full?14:7;
 for(let d of [-1,1])for(let s of [-1,1]){
    let z=d*wb,hub=x*s;
    let p=(a,ra,l)=>[hub+l*s,r+ra*cos(a),z+ra*sin(a)];
    k.wheel=d;
    for(let j=0;j<n;j++){
       let a=j*2*PI/n,b=(j+1)*2*PI/n;
       k.face(p(a,r,-.23),p(b,r,-.23),p(b,r,0),p(a,r,0),tire);
       k.face(p(a,r,.001),p(b,r,.001),p(b,r*.683,.023),p(a,r*.683,.023),matte);
       k.face(p(a,r*.688,.024),p(b,r*.688,.024),p(0,0,.029),null,k.full?trim:chrome);
       if(k.full){
          k.face(p(a,r*.681,.026),p(b,r*.681,.026),p(b,r*.58,.029),p(a,r*.58,.029),chrome);
          if(j%2===0)k.face(p(a,r*.613,.03),p(b,r*.613,.03),p(b+.339,r*.177,.049),p(a,r*.082,.049),snow);
          k.face(p(a,r*.165,.061),p(b,r*.165,.061),p(0,0,.067),null,graphite)
       }
    }
    k.wheel=0;
    if(k.full){
       let offset=r+.049;
       for(let j=0;j<9;j++){
          let a=(j/9-.5)*PI,b=((j+1)/9-.5)*PI;
          k.face(p(a,offset,-.011),p(b,offset,-.011),p(b,offset-.051,-.007),p(a,offset-.051,-.007),graphite)
       }
    }
 }
}
function tag(k,y,z,s=1){
 k.box(0,y,z,.482,.156,.023,s<0?0x2c6597:0x344ba1);
 for(let j=-2;j<=2;j++)k.face([j*.075-.018,y-.041,z+.018*s],[j*.075+.019,y-.041,z+.018*s],[j*.075+.019,y+.039,z+.018*s],[j*.075-.018,y+.039,z+.018*s],snow)
}
function exterior(k,n){
 // vehicles have four distinct roof lines: cab saloon, compact, shooting
 // brake and coupe. Narrow A-pillars flank a continuous tinted cabin.
 const taxi=n===0,hatch=n===1,wagon=n===3,fast=n===2,cross=n===4;
 const hi=cross||wagon,base=hi?1.061:fast?.872:.976,top=base+(hi?.731:fast?.445:hatch?.651:.541);
 const width=hi?.943:.91,nose=hatch?-1.934:fast?-2.236:-2.191,tail=hatch?1.918:wagon?2.283:2.171;
 let bot=hi?.267:.19,wb=hatch?1.219:hi?1.399:1.39,r=hi?.371:.344;
 let a=fast?-1.195:-1.304,b=a+(fast?.957:hatch?.64:.826);
 let d=wagon||hatch||cross?tail-.113:fast?1.54:1.437,c=d-(hatch?.27:hi?.4:fast?.913:.689);
 let low=width-.088,h=width-(fast?.278:.225),baseY=base-.016;
 let belt=fast?base-.27:base-.238;
 let full=k.full;
 k.shell([[nose,width-.115,bot+.056,base-.129],[nose+.247,width-.027,bot,base-.08],[-1.161,width,bot,base],...(full?[[.194,width*.991,bot,base+.012]]:[]),[tail-.302,width+.004,bot+.026,base+.063],[tail,width-.08,bot+.103,base+.014]],paint);
 let roof=cross?graphite:paint;
 k.box(0,top-.028,(b+c)*.5,h*2+.028,.067,c-b+.046,roof);
 k.face([-h,top+.007,b],[h,top+.007,b],[.89*h,top+.051,c-.19],[-.89*h,top+.051,c-.19],roof);
 k.face([-h,top+.007,c],[h,top+.007,c],[.89*h,top+.051,c-.19],[-.89*h,top+.051,c-.19],roof);
 // End glazing and shoulder trim.
 for(let j of [-1,1]){
    let u=j<0?a:d,v=j<0?b:c;
    k.face([-low,baseY,u],[low,baseY,u],[h,top,v],[-h,top,v],windowPane);
    for(let s of [-1,1]){
       let p=[s*low,baseY,u],q=[s*h,top,v];
       k.face(p,q,[q[0],q[1],q[2]-j*(j<0?.061:.166)],[p[0],p[1],p[2]-j*(j<0?.086:.259)],paint);
       if(full)k.rod(...p,...q,j<0?.038:.071,j<0?.056:.079,paint,4)
    }
 }
 for(let s of [-1,1]){
    let x=s*width;
    k.face([s*low,baseY,a+.086],[s*low,baseY,d-.259],[s*h,top,c-.166],[s*h,top,b+.061],windowPane);
    k.face([s*h,top,b],[s*h,top,c],[s*.89*h,top+.051,c-.19],[s*h,top+.007,b],roof);
    k.face([s*(low+.016),base-.066,a-.039],[s*(low+.016),base-.066,d+.043],[s*(low+.024),base+.019,d+.017],[s*(low+.024),base+.019,a],graphite);
    k.face([s*(low+.011),base,.093],[s*(low+.011),base,.204],[s*(h+.012),top,.271],[s*(h+.012),top,.158],graphite);
    k.face([x*1.008,bot+.01,nose+.262],[x*1.008,bot+.074,tail-.23],[x*1.011,bot+.181,tail-.266],[x*1.011,bot+.138,nose+.276],graphite);
    if(taxi){
       for(let j=0;j<11;j++){
          let y=.642+.103*(j%2),z=j*.155-.804;
          k.face([x*1.012,y,z],[x*1.012,y+.115,z],[x*1.012,y+.115,z+.147],[x*1.012,y,z+.147],graphite)
       }
    }
    if(!full)continue;
    k.face([x*1.011,belt-.028,-.882],[x*1.011,belt+.014,-.919],[x*1.011,belt+.124,1.026],[x*1.011,belt+.061,1.03],taxi?pearl:paintDeep);
    for(let off of [-.917,.173,.974]){
       k.face([x*1.013,.348,off-.018],[x*1.013,belt+.072,off+.091],[x*1.013,belt+.072,off+.109],[x*1.013,.348,off],soft);
       if(off>0)k.box(x*1.033,belt-.012+.049*off,off-.092,.034,.038,.183,chrome)
    }
    k.box(x*1.061,base+.072,a+.397,.206,.125,.179,paint);
    k.box(x*1.073,base+.077,a+.486,.179,.101,.037,trim);
    k.box(x*1.033,base+.06,a+.303,.141,.035,.016,flash);
    if(hi)k.rod(s*.541,top+.077,b+.197,s*.541,top+.053,c-.195,.035,.043,chrome,5)
 }
 if(taxi){
    k.box(0,top+.054,.066,.602,.08,.326,graphite);
    k.box(0,top+.162,.062,.556,.142,.289,pearl);
    k.box(0,top+.166,.061,.411,.096,.306,route)
 }
 k.box(0,base-.376,nose-.013,.933,.231,.084,graphite);
 k.box(0,base-.26,tail+.014,1.31,.174,.054,fast?graphite:paintDeep);
 k.box(0,bot+.163,tail-.024,1.561,.127,.168,graphite);
 for(let s of [-1,1]){
    let m=width-.129;
    for(let end of [-1,1]){
       let z=end<0?nose:tail,y=base-(end<0?.289:.205);
       let sign=(u,v,t=0)=>[s*u,y+v,z+t*end];
       k.face(sign(m,-.099,.052),sign(.322,-.141,.053),sign(.29,.087,.049),sign(m,.102,.05),graphite);
       k.face(sign(m-.027,-.061,.061),sign(.383,-.101,.061),sign(.351,.051,.062),sign(m-.031,.059,.062),end<0?lamps:brakes);
       if(full||end>0){
          k.face(sign(m,.097,.039),sign(m,-.036,.042),sign(width-.034,.014,-.254),sign(width-.041,.142,-.226),end<0?lamps:brakes);
          k.face(sign(m-.023,.013,.066),sign(m-.167,.01,.066),sign(m-.171,.067,.066),sign(m-.026,.069,.066),flash)
       }
       if(full){
          k.face(sign(.442,.017,.065),sign(m-.184,.039,.065),sign(m-.184,.049,.065),sign(.442,.028,.065),end<0?snow:0xff6c53);
          k.face(sign(.361,-.011,.064),sign(m-.026,.012,.064),sign(m-.026,-.01,.064),sign(.361,-.028,.064),graphite)
       }
    }
    if(full){
       k.box(.637*s,bot+.107,nose,.316,.061,.09,lamps);
       k.box(.592*s,bot+.176,tail+.019,.224,.069,.119,chrome);
       k.box(.592*s,bot+.173,tail+.069,.178,.042,.047,tire)
    }
 }
 if(full){
    for(let j=0;j<3;j++)k.box(0,base-.356+j*.053,nose-.054,.886,.014,.028,trim);
    k.box(0,base-.149,tail+.011,.268,.041,.037,chrome);
    tag(k,base-.386,tail+.036);tag(k,bot+.096,nose-.052,-1);
    if(fast||hatch){
       k.box(0,base+.147,tail-.163,1.479,.082,.223,graphite);
       for(let s of [-.52,.52])k.box(s,base+.096,tail-.176,.047,.173,.071,paintDeep)
    }
 }
 tireSet(k,width+.024,r,wb)
}
function utility(k,bus){
 const length=bus?4.126:2.422,h=bus?2.84:2.208,w=bus?1.052:.927;
 const low=.118;
 k.shell([[-length,w-.166,.282,h-.153,w-.23],[-length+.256,w,.18,h,w-.086],[length-.179,w,.18,h,w-.078],[length,w-.111,.24,h-.083,w-.19]],bus?paint:snow,snow);
 for(let s of [-1,1]){
    let x=(w+.017)*s;
    const panel=(t,z0,y0,z1,y1,off=0)=>k.face([x+s*off,y0,z0],[x+s*off,y0,z1],[x+s*off,y1,z1],[x+s*off,y1,z0],t);
    for(let j=0;j<(bus?7:1);j++){
       let z=-length+.28+j*1.086;
       panel(graphite,z,1.087,z+1.099,h-.189);
       panel(windowPane,z+.059,1.171,z+1.046,h-.256,.008);
       if(k.full&&bus){
          panel(trim,z+.043,h-.579,z+1.054,h-.552,.014);
          panel(matte,z+.583,h-.565,z+.621,h-.241,.017);
          if(j===0||j===4){
             panel(graphite,z+.068,.294,z+1.061,1.181,.018);
             panel(windowPane,z+.189,.414,z+.984,1.36,.023);
             panel(matte,z+.517,.278,z+.57,h-.39,.032);
             panel(chrome,z+.08,.211,z+1.021,.266,.008)
          }else{
             panel(pearl,z,.858,z+1.087,1.093,.016);
             panel(0x3f4568,z,.774,z+1.087,.857,.018)
          }
       }
    }
    if(!bus){
       panel(paint,-length+.296,.693,length-.213,.939);
       panel(paint,-.777,.856,1.827,1.587);
       if(k.full)for(let j=0;j<4;j++){
          let z=.233*j-.638;
          k.face([x*1.009,1.394,z],[x*1.009,1.394,z+.117],[x*1.009,1.033,z+.358],[x*1.009,1.033,z+.24],snow)
       }
    }
    if(k.full){
       k.box(x*1.027,h-.437,-length+.237,.156,.33,.14,graphite);
       k.box(x*1.062,h-.432,-length+.271,.108,.249,.103,chrome)
    }
    let z=s*(length+.017);
    k.box(0,.345,z,w*1.841,.18,.149,graphite);
    for(let j of [-1,1]){
       let lampY=bus?.711:.729;
       k.box(.66*j,lampY,z,.416,.283,.058,graphite);
       k.box(.66*j,lampY+.025,z+s*.033,.371,.172,.061,s<0?lamps:brakes);
       k.box(.78*j,lampY-.078,z+s*.061,.136,.056,.051,flash)
    }
    if(s<0||bus){
       k.box(0,1.068+(h-1.43)*.5,z,w*1.726,h-1.31,.069,graphite);
       k.box(0,1.094+(h-1.43)*.5,z+s*.037,w*1.619,h-1.49,.044,windowPane)
    }else{
       k.box(0,1.333,z,.026,1.477,.033,graphite);
       k.box(0,1.049,z+.026,.223,.049,.071,chrome)
    }
    if(k.full){
       tag(k,.534,z+s*.046,s);
       k.box(0,.86,z+s*.023,.911,.091,.08,matte);
       k.box(0,.868,z+s*.068,.351,.024,.043,chrome);
       if(bus){
          k.box(0,h-.416,z+s*.067,1.414,.286,.039,tire);
          // The buses on both banks serve line 07.
          for(let a of [-1,1]){
             k.box(-.46*s+.089*a,h-.415,z+s*.094,.021,.171,.018,route);
             k.box(-.46*s,h-.415+.082*a,z+s*.094,.178,.023,.018,route)
          }
          k.box(-.207*s,h-.333,z+s*.094,.139,.023,.018,route);
          k.box(-.152*s,h-.416,z+s*.094,.029,.191,.018,route);
          for(let i=0;i<6;i++)k.box((.093+i*.09)*s,h-.426,z+s*.094,.043,i%3===2?.137:.081,.023,route)
       }
    }
 }
 k.box(0,h+.035,.13,w*1.831,.09,length*1.847,pearl);
 if(bus&&k.full){
    k.box(0,h+.139,-.638,1.48,.194,2.728,chrome);
    for(let i=0;i<9;i++)k.box(0,h+.246,-1.578+i*.229,1.37,.061,.101,trim)
 }
 tireSet(k,w+.019,bus?.429:.366,bus?2.636:1.416)
}
function fleetFinish(){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const shared=`
    varying vec3 locus;
    varying vec3 fx;
    varying float coat;
 `;
 mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{fNight:U.fNight,fMid:U.fMid,fHorizon:U.fHorizon,fGlow:U.fGlow,fDisk:U.fDisk,fSunset:U.fSunset,fRain:U.fRain,fTime:U.fTime});
    shader.vertexShader=shared+`
      attribute vec2 surface;
      attribute vec4 drive;
      uniform float fTime;
      mat2 wheelturn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
    `+shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      coat=surface.x;
      if(abs(coat-1.)>.1&&abs(coat-7.)>.1)vColor.rgb=color;
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float z=surface.y;
      if(abs(z)>.1){
         vec3 axis=vec3(sign(position.x)*axle.x,axle.y,z*axle.z);
         vec3 q=position-axis;
         q.yz=wheelturn(-drive.x)*q.yz;
         if(z<0.)q.xz=wheelturn(drive.y*.33)*q.xz;
         transformed=axis+q;
      }
      fx=vec3(drive.z,step(.3,sign(position.x)*drive.w)*step(.0,sin(fTime*9.44)),position.y);
      locus=(instanceMatrix*vec4(transformed,1.)).xyz;
    `);
    shader.vertexShader='attribute vec3 axle;\n'+shader.vertexShader;
    shader.fragmentShader=shared+lumGL+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 N=inverseTransformDirection(normal,viewMatrix);
      vec3 eye=normalize(locus-cameraPosition);
      vec3 ref=reflect(eye,N);
      vec3 base=diffuseColor.rgb;
      float fr=pow(1.-abs(dot(eye,N)),2.);
      float lobe=pow(max(0.,dot(ref,fDisk)),18.);
      vec3 glaze=mix(fHorizon,fMid,clamp(ref.y,0.,1.));
      float sheen=smoothstep(.77,.912,cos(5.91*ref.x-locus.z*.047+ref.z*4.9));
      if(abs(coat-1.)<.01||abs(coat-7.)<.01){
         outgoingLight+=base*(.119+.14*fNight);
         outgoingLight+=glaze*(.045+.23*fr+.084*sheen)*smoothstep(.21,1.41,fx.z);
         outgoingLight+=fGlow*lobe*.351;
      }else if(abs(coat-2.)<.01){
         float ny=sin(5.73*ref.x+ref.z*2.73);
         float edge=step(.53,sin(ref.x*15.672+ref.z*1.19+locus.z*.22));
         outgoingLight=mix(base*.519,glaze,.095+.177*fr+.132*sheen+.038*edge);
         outgoingLight+=vec3(.075,.106,.193)*(edge*.573+sheen*.412);
         outgoingLight+=lobe*fGlow*.408;
         outgoingLight+=vec3(.266,.137,.084)*fNight*step(.873,ny)*edge;
      }else if(abs(coat-3.)<.025){
         outgoingLight=base*(.923+2.313*fNight+.687*fRain);
      }else if(abs(coat-4.)<.025){
         outgoingLight=base*(.917+1.02*fNight+fx.x*3.21);
      }else if(abs(coat-5.)<.025){
         outgoingLight=base*(.35+.16*fNight+4.13*fx.y);
      }else if(abs(coat-6.)<.025){
         outgoingLight=base*(.76+2.634*fNight);
      }else{
         outgoingLight+=base*fNight*.091;
      }
      #include <opaque_fragment>
    `)
 };
 mat.customProgramCacheKey=()=>'fleet-paint-03';
 return mat
}
function spill(scene){
 const gm=new T.PlaneGeometry(2,2).rotateX(-PI/2);
 const mat=new T.ShaderMaterial({
   uniforms:{fNight:U.fNight,fRain:U.fRain},
   depthWrite:false,transparent:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
   vertexShader:`
     varying vec4 info;
     void main(){
        vec2 d=position.xz*vec2(3.436,9.65);
        d.y-=2.763;
        info=vec4(d,instanceColor.x,instanceColor.y);
        gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(d.x,.012,d.y,1.);
     }`,
   fragmentShader:`uniform float fNight,fRain;varying vec4 info;
     void main(){
        float len=info.z;
        vec2 coord=info.xy;
        float w=mix(1.02,1.166,step(3.,len));
        float y=-coord.y-len;
        float d=length(max(vec2(.0),abs(coord)-vec2(w-.341,len-.43)));
        float dark=.674*(1.-smoothstep(.31,.979,d));
        float s=abs(abs(coord.x)-.639);
        float l=1.-smoothstep(.13,.163+max(0.,y)*.392,s);
        float vis=.017+.697*fNight+.276*fRain;
        float high=l*l*smoothstep(-.499,1.14,y)*(1.-smoothstep(1.02,8.15,y));
        float tail=length(vec2(.79*s,coord.y-len-.199));
        float red=1.-smoothstep(.126,.968,tail);
        float glow=vis*.39*high+.731*red*(.219*vis+.36*info.w);
        vec3 col=mix(vec3(.012,.007,.029),y>0.?vec3(.69,.69,.603):vec3(1.17,.017,.022),glow/max(.0001,glow+dark));
        gl_FragColor=vec4(col,clamp(dark+glow,0.,.84));
        #include <colorspace_fragment>
     }`
 });
 mat.forceSinglePass=true;
 const quad=new T.InstancedMesh(gm,mat,92);
 quad.userData.noMirror=true;quad.renderOrder=1;quad.setColorAt(0,new T.Color());
 quad.count=0;quad.frustumCulled=false;quad.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(quad);
 return quad
}
export function streetCars(scene){
 const pool=[],mat=fleetFinish(),points=spill(scene);
 const matrix=new T.Matrix4(),vec=new T.Color();
 const axles=[[.934,.344,1.39],[.934,.344,1.219],[.934,.344,1.39],[.967,.371,1.399],[.967,.371,1.399],[.946,.366,1.416],[1.071,.429,2.636]];
 for(let full of [false,true])for(let kind=0;kind<7;kind++){
    let kit=new Forge(full);
    if(kind>=5)utility(kit,kind===6);else exterior(kit,kind);
    let geom=kit.geometry(),raw=new Float32Array(geom.attributes.position.count*3);
    for(let i=0;i<raw.length;i+=3)raw.set(axles[kind],i);
    geom.setAttribute('axle',new T.BufferAttribute(raw,3));
    geom.setAttribute('drive',new T.InstancedBufferAttribute(new Float32Array(132*4),4).setUsage(T.DynamicDrawUsage));
    const m=new T.InstancedMesh(geom,mat,132);
    m.setColorAt(0,colors[0]);
    m.castShadow=m.receiveShadow=full;m.frustumCulled=false;m.count=0;m.visible=false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);pool.push(m);scene.add(m)
 }
 function reset(){for(let m of pool)m.count=0;points.count=0}
 const incline=new T.Matrix4();
 function show(c,x,z,near){
    let kind=mapping[c.type],a=c.a,m=pool[(near?7:0)+kind];
    if(m.count===132)return;
    let y=max(c.groundY,.017);
    matrix.makeRotationY(-a);
    if(c.county)matrix.multiply(incline.makeRotationX(c.grade));
    else if(c.x>BANK&&c.x<QUAY&&bridge(c.z))matrix.premultiply(incline.makeRotationZ(Math.atan(crossfall(c.x))));
    matrix.setPosition(c.x,y,c.z);
    let id=m.count++;
    let change=c.county?c.steer:c.lane.dx*c.next.dz-c.lane.dz*c.next.dx,remain=c.county?c.nextLamp?2:10:c.lane.d-c.s;
    m.setMatrixAt(id,matrix);m.setColorAt(id,colors[c.type]);
    let echo=c.brake||c.speed<.81?1:0;
    m.geometry.attributes.drive.setXYZW(id,c.roll||0,remain>8?0:change,echo,remain>28?0:change);
    if(near&&points.count<92){
       points.setMatrixAt(points.count,matrix);
       points.setColorAt(points.count++,vec.setRGB(lengths[kind],echo,0))
    }
 }
 function finish(){
    points.visible=points.count>0;points.instanceMatrix.needsUpdate=points.instanceColor.needsUpdate=true;
    for(let m of pool){
      m.visible=!!m.count;if(!m.visible)continue;
      m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=m.geometry.attributes.drive.needsUpdate=true
    }
 }
 return {pool,show,finish,reset}
}
