import * as T from 'three';
import {Batch} from './scenery';
import {U,noiseGL} from './look';
import {tau,ink,oak,oldGold,cream,glass,metal,aqua,v} from './setwork';
const {PI,cos,sin}=Math;
export function outThere(k,variant=0){
 const {scene,addMesh,own,r,animate}=k;
 const u={clock:U.fTime,weather:U.fRain,warm:{value:[.08,.39,.21,.52,.18,.48][variant]||0}};
 const vs=`varying vec3 pt;
    void main(){pt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}`;
 const header=`varying vec3 pt;uniform float clock,warm,weather;\n`+noiseGL;
 const sky=own(new T.ShaderMaterial({side:T.BackSide,uniforms:u,vertexShader:vs,depthWrite:false,
   fragmentShader:header+`
    void main(){
      vec3 ray=normalize(pt-cameraPosition);
      vec2 q=vec2(atan(ray.x,-ray.z),ray.y);
      vec3 horizon=mix(vec3(.791,.169,.251),vec3(1. , .394, .159),warm);
      vec3 purple=mix(vec3(.121,.063,.373),vec3(.091,.207,.622),warm);
      vec3 top=vec3(.01,.021,.085);
      vec3 c=mix(horizon,purple,smoothstep(-.228,.104,q.y));
      c=mix(c,top,smoothstep(-.077,.285,q.y));
      c*=.812+.188*smoothstep(-.412,-.116,q.y);
      float w=clouds(q*vec2(4.6,17.)+vec2(clock*.003,0.));
      float cloud=smoothstep(.462,.516,w);
      c=mix(c,mix(vec3(.334,.165,.456),vec3(.037,.029,.151),smoothstep(-.155,.22,q.y)),cloud*.557);
      c+=vec3(.447,.168,.103)*smoothstep(.582,.598,w)*(1.-smoothstep(.598,.661,w));
      float stars=step(.989,hash(floor(q*277.)))*(1.-smoothstep(.02,.243,length(fract(q*277.)-.5)));
      c+=vec3(.975,.745,.977)*stars*(.718+.282*sin(q.x*239.+clock*1.6));
      float md=distance(q,vec2(-.161,.051));
      c+=vec3(1.21,.92,.56)*(.086/(1.+md*md*88.)+1.-smoothstep(.034,.035,md));
      c=mix(c,vec3(.082,.051,.147),weather*.32);
      gl_FragColor=vec4(c,1.);
    }`}));
 let bowl=new T.Mesh(own(new T.SphereGeometry(80,36,22)),sky);scene.add(bowl);bowl.renderOrder=-10;
 let towers=new Batch(),trim=new Batch(),city=new Batch();
 for(let layer=0;layer<4;layer++){
   let back=-14.25-layer*10.73;
   for(let i=-17;i<=17;i++){
      let x=i*(1.719+.63*layer),z=back-r()*5.4,width=1.345+.67*layer+r()*.739,h=-7.9+r()*(5.7+1.9*layer)+layer*.71;
      if(layer===0&&Math.abs(x)<8)h-=.71;
      let c=[0x23234a,0x412d57,0x16315d,0x233769,0x35235f,0x5f3664][Math.floor(r()*6)];
      city.box(x,h*.5-12,z,width,24+h,2.2,c);
      city.box(x,h+.19,z,width*.81,.4,1.67,0x30315a);
      if(r()<.71)trim.box(x,h+.496,z,.068,.131,.113,r()<.61?0xff515a:0x4bfcd8);
      if(r()<.36)trim.box(x,h-.16,z+1.109,width,.05,.03,r()<.51?0xff6382:0x77e4fc);
      if(r()<.25)trim.box(x+width*.34,h-2.71,z+1.14,.087,5.2,.04,0x65dcfa)
   }
 }
 const skyScrapers=own(new T.ShaderMaterial({
   uniforms:u,vertexShader:'attribute vec3 color; varying vec3 tint;\n'+vs.replace('pt=','tint=color;pt='),
   fragmentShader:header+`
    varying vec3 tint;
    void main(){
      vec2 coord=pt.xy*vec2(4.72,4.26);
      float l=hash(floor(coord));
      vec2 f=fract(coord);
      float rim=smoothstep(.02,.22,f.y)*(1.-smoothstep(.72,.94,f.y))*smoothstep(.02,.17,f.x)*(1.-smoothstep(.61,.88,f.x));
      vec3 c=tint*.77+vec3(.069,.024,.084)*smoothstep(-8.,6.,pt.y);
      float b=hash(floor(pt.xz*1.23+3.*floor(pt.z)));
      vec3 window=mix(vec3(.052,.264,.406),vec3(1.22,.522,.19),l);
      if(b>.72)window=vec3(.281,.571,1.31);
      float gate=step(.58,hash(floor(coord)+.1));
      c+=window*rim*gate*(.19+.71*hash(floor(coord)*2.33));
      float fog=smoothstep(12.,71.,-pt.z);
      c=mix(c,vec3(.316,.16,.37),fog*.74);
      gl_FragColor=vec4(c,1.);
    }`
 }));
 // A second, abstracted skyline several kilometres downriver.
 let cx=-7.2,cz=-21.9;
 for(let j=0;j<3;j++){
    let u=sin(j*tau/3),w=cos(j*tau/3);
    towers.rod(cx+u*1.64,-9,cz+w*1.66,cx+u*.284,-3.22,cz+w*.283,.17,.173,0x87325a,9);
    towers.rod(cx+u*.281,-3.22,cz+w*.283,cx+u*.181,2.086,cz+w*.183,.13,.12,0x904f7f,9);
    trim.rod(cx+u*.27,-2.81,cz+w*.335,cx+u*.19,1.46,cz+w*.258,.036,.03,0xffbba6,5)
 }
 for(let [y,d] of [[-3.44,1.23],[1.491,.828],[3.24,.323]]){
    const point=(i,j)=>[cx+d*sin(i*tau/18)*sin(j*PI/10),y+d*cos(j*PI/10),cz+d*cos(i*tau/18)*sin(j*PI/10)];
    for(let i=0;i<18;i++)for(let j=0;j<10;j++){
      let c=j===4||j===5?0xffc777:0xf94a89;
      let b=j===4||j===1||j===7?trim:towers;
      b.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),c)
    }
 }
 towers.rod(cx,2,cz,cx,3.4,cz,.148,.113,0x87436a);
 trim.rod(cx,3.39,cz,cx,5.62,cz,.065,.022,0xffc27f,7);
 trim.rod(cx,5.61,cz,cx,5.74,cz,.081,.081,0xff335d,7);
 let x=5.42,z=-27;
 for(let j=0;j<18;j++){
    let h=-9+j*.821,a=j*.084,d=1.795-.038*j;
    let edge=(k,y)=>[x+cos(a+k*tau/5)*d,h+y,z+sin(a+k*tau/5)*d];
    for(let t=0;t<5;t++){
       city.face(edge(t,0),edge(t+1,0),edge(t+1,.855),edge(t,.855),0x202b67);
       trim.rod(...edge(t,0),...edge(t+1,0),.025,.025,j>15?0xff7e91:0x66adff,4)
    }
 }
 for(let s of [-1,1]){
   city.box(2.19+s*.814,-2.53,-24,.4,13.415,1.093,0x3d2359);
   trim.box(2.19+s*.984,-2.53,-23.436,.074,13.415,.03,0xa391ff)
 }
 city.box(2.19,-3.42,-24,1.87,12,1.08,0x271b45);
 city.box(2.19,4.19,-24,2.029,.249,1.1,0x2d256a);
 trim.box(2.19,4.304,-23.432,2.079,.167,.04,0xffbc91);
 let stone=own(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 let beams=own(stone.clone());beams.color.setScalar(1.74);
 for(let [b,m] of [[towers,stone],[city,skyScrapers],[trim,beams]]){
    let o=b.mesh(m,false);own(o.geometry);scene.add(o)
 }
 const track=new T.Group();
 let train=new Batch();
 for(let j=0;j<8;j++){
    train.box(j*2.17,0,0,2.134,.416,.531,0x4a4070);
    train.box(j*2.17,.196,.002,2.14,.06,.543,0xff9b83);
    for(let i=0;i<6;i++)train.box(j*2.17-.861+i*.348,.021,.271,.241,.19,.016,0xffcd78)
 }
 let tram=train.mesh(stone,false);
 own(tram.geometry);track.add(tram);scene.add(track);track.rotation.z=.045;
 let cue=null;
 k.callTrain=t=>cue=t;
 animate(t=>{
   let arriving=cue!==null&&(t-cue)<25;
   let x=arriving?7.65-(t-cue)*2.84:28-(t*1.636)%72;
   track.position.set(x,-1.493,-12.56)
 });
 const platform=new T.Mesh(own(new T.BoxGeometry(74,.431,1.11)),own(new T.MeshBasicMaterial({color:0x27214b})));
 platform.position.set(0,-1.991,-12.56);platform.rotation.z=.045;scene.add(platform)
}

export function pane(k,x,y,z,w,h,n=5,shade=0x413047){
 const {box,glow,lamp,at,own,addMesh}=k;
 at(x,y,z,0,()=>{
    for(let j=0;j<=n;j++){
      box((j/n-.5)*w,0,0,.093,h+.18,.186,shade,metal);
      box((j/n-.5)*w+.042,0,.098,.013,h,.008,oldGold,metal)
    }
    for(let j of [-1,1])box(0,j*.5*h,0,w+.19,.13,.21,shade,metal);
    box(0,h*.292,0,w,.053,.21,shade,metal);
    box(0,-h*.5,.042,w+.163,.19,.368,0x633147,oak);
    box(0,-h*.5+.074,.081,w+.164,.063,.392,0xc4784c,oak);
    glow(0,h*.5-.094,.044,w-.18,.026,.041,0xff9a65,2.39);
    const mat=own(new T.ShaderMaterial({uniforms:{fTime:U.fTime,rain:U.fRain},
      vertexShader:'varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:noiseGL+`
        uniform float fTime,rain;
        varying vec2 tex;
        void main(){
          vec2 uv=tex;
          float band=sin((uv.x-.137*uv.y)*43.);
          float gleam=.088+.086*step(.958,band)+.025*step(.163,band);
          vec2 cell=uv*vec2(69.,12.);
          float r=hash(vec2(floor(cell.x),47.));
          cell.y+=fTime*r*.147;
          float drop=1.-smoothstep(.09,.32,length((fract(cell)-.5)*vec2(1.,3.2)));
          drop*=step(.722,hash(floor(cell)))*rain;
          gl_FragColor=vec4(.33+drop*.44,.518+drop*.27,.899,gleam+drop*.291);
        }
      `,transparent:true,depthWrite:false
    }));
    addMesh(new T.Mesh(own(new T.PlaneGeometry(w,h)),mat),0,0,-.067)
 })
}
