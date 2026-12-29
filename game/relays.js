import * as T from 'three';
import {tailGear} from './plumage';
import {kit} from './rigid';
import {units} from './stormbook';
const {PI,cos,sin,min,max,abs,floor}=Math;
const soot=0x15162c,ink=0x22203e,night=0x382d5b,iron=0x524d77,cream=0xffefc7,white=0xf9fbff,red=0xff3930,
      sea=0x3df0d9,sky=0x6eafff,blue=0x3a579f,ruby=0xa82151,pink=0xff69ac,sun=0xffc349,gold=0xe57e27;
const twist=(p,a)=>[p[0]*cos(a)-p[1]*sin(a),p[1]*cos(a)+p[0]*sin(a),p[2]];
const radial=(a,r,z)=>[r*cos(a),r*sin(a),z];
function battery(k,c,x=0,y=0,z=.69,r=.53){
  const {rod,ring,oval,box}=k;
  rod(soot,[x,y,z-r*.8],[x,y,z],r*1.15,r,1,16);
  ring(iron,x,y,z,r,.1*r);
  ring(c,x,y,z+.043*r,r*.887,.056*r,0,PI*2,2.4);
  oval(soot,x,y,z,r*.85,r*.85,r*.24);
  ring(c,x,y,z+r*.2,r*.642,r*.09,0,PI*2,2.3);
  oval(c,x,y,z+r*.18,r*.536,r*.536,r*.339,2.04);
  oval(0xfff6db,x,y,z+r*.425,r*.311,r*.311,r*.158,2.27);
  for(let i=0;i<6;i++){
     let a=i*PI/3;
     ring(cream,x,y,z+r*.263,r*.79,r*.029,a+.15,.491,1.62);
     box(soot,x+r*cos(a),y+r*sin(a),z+.09*r,.39*r,.117*r,.19*r,0,0,a);
  }
}
function rotors(k,c,r=.94,teeth=5,z=0){
 const {ring,rod,patch}=k;
 ring(soot,0,0,z,r,.055*r);ring(c,0,0,z,r*.949,.025*r,0,PI*2,1.77);
 for(let i=0;i<teeth;i++){
   let a=PI*2*i/teeth;
   patch(i%2?iron:ink,[[.09*r,.06*r,z],[.77*r,.01*r,z],[r*.87,r*.34,z],[.23*r,.17*r,z]].map(p=>twist(p,a)));
   ring(c,0,0,z,r*1.02,.043*r,a+.1,PI*.57/teeth,1.81);
   rod(sun,radial(a,r*.25,z),radial(a,r*.77,z),r*.044,r*.022)
 }
 rod(iron,[0,0,z-r*.123],[0,0,z+r*.083],.23*r,.16*r);
 ring(c,0,0,z+r*.091,.119*r,.048*r,0,PI*2,2.35)
}
function feather(k,s,p,q,w,c1,c2,c3,up=.122){
 const {rod,patch,ridge}=k;
 let dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz);
 let px=-dz/l*w,pz=dx/l*w;
 const at=(t,side,raise=0)=>[s*(p[0]+dx*t+px*side),p[1]+t*(q[1]-p[1])+raise,p[2]+dz*t+pz*side];
 let a=at(0,-.44),b=at(.21,.74),d=at(.88,.61),e=at(1,.15),j=at(.55,-.596),f=at(.18,-.689);
 ridge(c1,c2,[a,b,d,e,j,f],[0,up,0]);
 patch(c2,[d,e,j,at(.58,.555,up*.732)],1.02,.15);
 rod(c3,at(.29,.77,.052),at(.862,.65,.047),.058,.027,2.19,5);
 patch(c3,[at(.611,.52,.123),at(.83,.595,.089),at(.754,.256,.175)],1.555,.24)
}
function core(kind,k){
 const {box,oval,rod,patch,ring,ridge,solid}=k,c=units[kind].tone;
 const shell=kind==='vault',pulse=kind==='ray',bell=kind==='chime',pin=kind==='pin';
 const primary=bell?sea:pin?sun:shell?gold:pulse?sky:red;
 const rad=pin?.77:shell?1.21:1;
 oval(ink,0,0,-.039,rad,rad*.76,rad*1.11);
 for(let s of [-1,1]){
    let points=[[.06,.58,-.86],[.827,.55,-.64],[1.02,.24,.28],[.48,.53,.81],[.042,.619,.8]].map(([x,y,z])=>[x*s*rad,y*rad,z*rad]);
    ridge(primary,pulse?blue:shell?red:night,points,[0,.29,0]);
    box(soot,s*.551*rad,-.25*rad,-.316*rad,.651,.729,1.081,.02,-.1*s,.271*s);
    rod(c,[s*.39*rad,.58*rad,.815*rad],[s*.94*rad,.282*rad,.505*rad],.069,.055,2.317);
    rod(soot,[s*.541,.45,-.293],[s*(pulse?1.34:.946),pulse?1.639:1.04,-.863],.135,.031);
    rod(c,[s*(pulse?1.169:.83),pulse?1.28:.872,-.696],[s*(pulse?1.34:.946),pulse?1.639:1.04,-.863],.06,.056,2);
    if(pin||bell){
       let top=bell?1.83:1.28;
       rod(primary,[s*.29,.692,0],[s*.44,top,0],.196,.068);
       oval(c,s*.44,top,0,.091,.109,.094,2.17);
       rod(soot,[s*.27,-.56,-.134],[s*.12,-1.91,.1],.133,.053);
       rod(primary,[s*.12,-1.255,.026],[s*.117,-2.21,.102],.084,.018,1.8)
    }
 }
 if(pin){
    ring(ink,0,0,-.419,1.42,.074);
    for(let j of [-1,1])ring(c,0,0,-.368,1.46,.037,.161+j*PI/2,2.74,2.03)
 }
 if(bell){
    oval(night,0,-.92,0,.56,.334,.56);
    ring(0xffcc5a,0,-1.021,0,.531,.06,0,PI*2,1.26)
 }
 battery(k,c,0,0,rad*.921,rad*.606)
}
function fins(kind,s,k){
 let {box,rod,patch,oval,ridge,ring}=k;
 let c=units[kind].tone;
 if(kind==='vault'){
    box(soot,s*.47,-.1,.292,1.183,2.64,1.006,0,0,.16*s);
    for(let i=0;i<4;i++){
       let y=i*.629-.993;
       box(i%2?gold:0xfa743f,s*(.421-.16*y),y,.774,1.136,.637,.413,-.102,s*.138,s*.113);
       box(soot,s*(.421-.16*y),y,.954,.813,.193,.191,-.102,s*.138,s*.113);
       box(cream,s*(.421-.16*y),y,1.068,.607,.069,.111,0,0,s*.113,1.977)
    }
 }else if(kind==='chime'){
    for(let j of [1,-1]){
       ring(ink,s*.812,j*.448,0,.769,.139);
       ring(c,s*.812,j*.448,.098,.773,.046,0,2*PI,2.008);
       oval(cream,s*.812,j*.448,0,.204,.204,.14)
    }
 }else if(kind==='pin'){
    for(let j of [1,-1])rod(j>0?cream:gold,[0,0,0],[s*.897,j*1.152,-.38],.288,.053);
 }else{
    let ray=kind==='ray';
    feather(k,s,[.03,.07,.27],[ray?2.59:2.21,ray?1.19:.338,-1.32],.619,ray?sky:red,ray?blue:ruby,c,.24);
    feather(k,s,[.05,-.031,-.264],[ray?1.79:1.612,ray?.369:-.067,-1.8],.49,cream,iron,c);
    box(soot,s*.717,-.288,0,.599,.606,1.614,.061,0,.037);
    rod(iron,[s*.724,-.286,.68],[s*.724,-.286,1.088],.302,.251,1,10);
    ring(c,s*.724,-.286,1.091,.222,.049,0,PI*2,1.77);
    rod(c,[s*.724,-.286,1.065],[s*.724,-.286,1.12],.116,.133,2.53)
 }
}
function crane(k){
 const {rod,oval,box,patch,ridge,ring}=k;
 oval(ink,0,0,-.761,2.06,1.644,3.29);
 oval(ruby,0,.819,-1.203,1.86,1.288,2.847);
 battery(k,red,0,-.213,1.834,1.14);
 for(let s of [-1,1]){
   for(let i=0;i<3;i++){
     let y=.385-.46*i;
     ridge(i===0?red:cream,i===1?iron:ruby,[[s*.716,y+.371,1.88],[s*1.935,y+.961,.15],[s*2.418,y+.129,-1.09],[s*1.637,y-.558,.62],[s*1.151,y-.536,2.02]],[.291*s,.06,.37]);
   }
   for(let i=0;i<4;i++){
      feather(k,s,[.497+i*.128,.09,-2.57],[4.3-i*1.03,-2.144+i*.46,-7.74-i*.75],.928,i%2?cream:red,i%2?red:ruby,sun,.244)
   }
   rod(soot,[s*1.124,-.473,-1.07],[s*1.374,-2.22,-1.661],.409,.207);
   oval(gold,s*1.374,-2.22,-1.661,.31,.292,.393);
   for(let j of [-1,1])rod(cream,[s*1.374,-2.22,-1.661],[s*1.374+j*.183,-2.833,-1.194],.18,.038)
 }
 // Articulated-neck silhouette with a three-pronged crest.
 rod(ink,[0,.71,0],[0,2.103,1.202],1.206,.653,1,10);
 oval(soot,0,2.204,1.36,.921,.731,1.199);
 for(let s of [-1,1]){
    ridge(cream,red,[[0,2.914,.42],[s*.883,2.671,.698],[s*1.047,2.32,1.67],[0,2.352,2.701]],[0,.23,.04]);
    rod(sun,[s*.297,2.221,2.51],[s*.943,2.49,1.418],.112,.128,2.2);
    rod(red,[s*.42,2.484,.4],[s*.89,3.54,-1.785],.376,.041);
    ridge(sun,gold,[[0,2.359,2.568],[s*.622,1.943,2.14],[0,1.708,4.13]],[0,.161,0])
 }
 rod(red,[0,2.703,.892],[0,3.996,-.68],.391,.048)
}
function craneWing(k,s){
 const {rod,oval,ring}=k;
 rod(soot,[0,0,0],[s*4.75,1.12,.51],.842,.543);
 rod(red,[s*.27,.33,.469],[s*4.887,1.349,1.174],.47,.18);
 rod(sun,[s*.516,.227,.757],[s*4.551,1.197,1.218],.083,.051,2);
 oval(ink,s*4.756,1.147,.492,.926,.722,1.199);
 battery(k,sun,s*4.758,1.103,1.536,.496);
 for(let i=0;i<10;i++){
    let u=i/9,dx=4.71-3.72*u,dy=1.21-u*.961;
    let reach=10.62-u*8.45,h=3.65*cos(u*2.25)-.42;
    feather(k,s,[dx,dy,.56-u*.84],[reach,h,-2.18-3.969*u],1.053,i<3?red:i%3?cream:ruby,i<3?ruby:i%3?gold:red,sun,.322);
 }
 for(let i=0;i<5;i++){
    feather(k,s,[.39+i*.81,.334+i*.21,.471],[2.22+i*1.45,.98+i*.34,-2.07],.636,red,ruby,sun,.226)
 }
}
function rayBody(k){
 const {rod,oval,box,ring}=k;
 oval(blue,0,0,-.5,3.488,1.389,4.988);
 oval(ink,0,-.423,.061,3.404,1.267,4.395);
 oval(0x3165a5,0,.895,-.771,2.83,1.142,4.019);
 for(let s of [-1,1]){
    rod(ink,[s*1.912,.081,1.832],[s*2.109,.743,5.483],1.001,.829);
    rod(white,[s*1.912,.59,2.236],[s*2.109,1.511,6.081],.606,.141);
    rod(sea,[s*1.411,.744,4.764],[s*2.374,1.107,5.994],.142,.092,1.94);
    oval(0x55a6cb,s*1.61,1.21,1.556,.794,.494,1.618);
    battery(k,sea,s*2.101,.461,5.319,.62);
    for(let j=0;j<4;j++)
       rod(j%2?sea:blue,[s*.92,-1.416+.08*j,-.46-j*.87],[s*2.92,-1.24+.151*j,-1.38-j*.61],.103,.066,1.92);
    feather(k,s,[.3,1.189,-1.653],[1.683,3.051,-5.14],.863,0x6190e7,blue,sea,.463);
 }
 battery(k,sea,0,-.179,4.211,1.21);
 for(let i=0;i<9;i++){
   let v=i/9;
   rod(i%3?night:sea,[0,.14-v,-3.45-i],[0,.02-v,-4.46-i],.677-.591*v,.629-.59*v,i%3?1:1.97)
 }
}
function mantaFin(k,s){
 const {patch,ridge,rod,oval,box}=k;
 let fan=[[0,.23,2.73],[3.358,.147,2.561],[7.831,.421,1.32],[11.949,1.821,-4.379],[4.852,-.537,-3.467],[.757,-.434,-4.54]].map(([x,y,z])=>[s*x,y,z]);
 ridge(0x578fd0,blue,fan,[0,1.281,0]);
 for(let i=0;i<3;i++){
    rod(white,fan[i],fan[i+1],.243,.168);
    let u=fan[i],v=fan[i+1];
    rod(sea,[u[0],u[1]-.22,u[2]],[v[0],v[1]-.22,v[2]],.122,.093,2)
 }
 for(let i=0;i<6;i++){
    let x=1.074+i*1.39;
    feather(k,s,[x,.49,-.017-.307*i],[x+1.71,-1.26+.273*i,-6.47+.417*i],1.037,i%2?blue:0x3b658b,night,sea,.256);
    oval(white,s*x,.8,.27-.39*i,.167,.07,.211,1.17)
 }
 rod(soot,[s*4.89,-.18,.115],[s*4.89,-.18,2.44],1.058,.814);
 battery(k,sea,s*4.89,-.18,2.46,.839)
}

function lion(k){
 const {ring,rod,box,oval,ridge,solid}=k;
 // Painted lion mask, mirrored petals, lacquered cheeks and temple bells.
 oval(ink,0,.26,-.344,3.16,3.369,3.106);
 oval(red,0,.431,.153,2.931,3.091,2.933);
 rod(soot,[0,0,-3.641],[0,0,-1.932],3.109,3.451,1,16);
 ring(sun,0,0,-2.538,3.434,.31);
 ring(red,0,0,-2.131,3.462,.114,0,2*PI,2);
 for(let i=0;i<18;i++){
   let a=2*PI*i/18,r=i%2?3.03:3.121;
   let q=radial(a,r,0);
   oval(i%2?gold:sun,...q,.761,.831,1.057);
   rod(red,radial(a,3.09,.19),radial(a,3.893+(i%2)*.326,-.38),.437,.137)
 }
 for(let s of [-1,1]){
    oval(ruby,s*2.183,2.36,-.07,1.31,1.271,.737);
    ring(sun,s*2.357,2.494,.512,.829,.145);
    rod(gold,[s*1.672,2.573,-.66],[s*2.387,4.289,-1.341],.446,.112);
    oval(cream,s*1.362,1.289,2.321,1.287,1.278,.82);
    oval(soot,s*1.321,1.163,2.868,.942,.953,.382);
    battery(k,sun,s*1.319,1.101,3.039,.765);
    rod(soot,[s*.284,1.991,3.03],[s*2.363,2.572,2.493],.33,.206);
    rod(gold,[s*.31,2.214,3.036],[s*2.729,2.863,2.636],.169,.091);
    ring(cream,s*2.422,-.362,2.067,.66,.247);
    oval(red,s*2.422,-.362,2.037,.561,.561,.351);
    rod(cream,[s*1.569,-.66,2.12],[s*2.748,-1.89,1.067],.362,.063);
    rod(gold,[s*1.81,-1.513,1.742],[s*1.807,-3.475,1.514],.207,.104);
    oval(sun,s*1.81,-3.329,1.551,.41,.47,.443);
    ring(gold,s*1.81,-3.329,1.553,.452,.082);
    for(let i=0;i<3;i++){
       let x=.69+i*.81;
       rod(cream,[s*x,-1.589,2.357],[s*(x+.319),-3.719+i*.441,2.939],.512-.127*i,.04);
       rod(0xf24b25,[s*x,-1.449,2.707],[s*x,-2.513+i*.247,2.819],.13,.091)
    }
 }
 oval(ruby,0,.288,2.877,.892,.54,.561);
 oval(sun,0,.363,3.321,.596,.417,.28);
 oval(ink,0,-1.159,2.61,1.938,1.079,.744);
 ring(red,0,-1.18,3.187,.99,.159);
 battery(k,red,0,-1.148,3.231,.83);
 rod(sun,[0,2.644,.225],[0,4.49,.63],.613,.088);
 ring(gold,0,2.59,1.986,.67,.152);
 oval(red,0,2.59,1.987,.562,.6,.39,1.71)
}
function hammer(k,s){
 const {rod,ring,oval,box,solid}=k;
 rod(ink,[0,0,0],[1.58*s,0,-.09],.784,.944);
 rod(gold,[1.176*s,0,-.097],[1.86*s,-.92,1.211],.701,.846);
 let x=1.79*s,y=-1.088;
 rod(red,[x,y,.861],[x,y,2.678],1.613,1.724,1,16);
 for(let z of [.791,1.212,2.288,2.774])ring(sun,x,y,z,1.623,.167);
 rod(cream,[x,y,2.64],[x,y,2.78],1.57,1.57,1,20);
 ring(ink,x,y,2.82,1.33,.102);
 battery(k,0xff6a36,x,y,2.831,.979);
 for(let i=0;i<12;i++){
   let a=i*PI/6;
   oval(sun,x+1.534*cos(a),y+1.534*sin(a),2.861,.133,.146,.173,1.08)
 }
}
function clockCore(k,redMode=false){
 const {oval,ring,rod,solid,patch}=k,c=redMode?pink:0xce82ff,d=redMode?red:0x7660d8;
 solid(new T.IcosahedronGeometry(3.371,1),ink,0,0,0);
 ring(soot,0,0,1.49,3.011,.31);
 ring(d,0,0,1.643,3.13,.086,0,2*PI,1.98);
 for(let i=0;i<12;i++){
   let a=2*PI*i/12;
   const v=[[2.89,-.594,1.893],[4.118,0,.167],[2.89,.603,1.893],[1.159,0,3.31]].map(p=>twist(p,a));
   k.ridge(i%2?gold:d,i%2?cream:soot,v,twist([.089,0,.467],a));
   rod(c,radial(a,2.592,2.42),radial(a,1.883,3.279),.137,.04,1.97)
 }
 battery(k,c,0,0,3.142,1.677);
 ring(sun,0,0,3.171,2.096,.052);
 for(let i=0;i<31;i++){
   let p=radial(i*.20268,2.166,3.163);
   oval(cream,...p,.066,.068,.093,1.97)
 }
}
function dial(k,r,redMode,small){
 const {ring,rod,box,oval,ridge}=k,c=redMode?0xff6393:0xbd8bff,parts=small?8:12;
 ring(soot,0,0,0,r,.256);
 ring(c,0,0,.141,r-.092,.105,0,2*PI,1.96);
 ring(gold,0,0,-.31,r+.191,.086);
 for(let j=0;j<parts;j++){
   let a=PI*2*j/parts;
   let v=radial(a,r,0);
   box(night,...v,.86,.727,.827,0,0,a);
   box(sun,...radial(a,r,.471),.623,.169,.297,0,0,a,1.259);
   if((j%2||!small)&&!redMode)ring(cream,0,0,.084,r+.365,.05,a+.084,PI*.92/parts,1.63);
   if(j%2||small)
    for(let s of [-1,1]){
      let pts=[[r+.15,0,0],[r+1.86,s*.632,.047],[r+1.08,s*.15,.106],[r+.48,0,.391]].map(q=>twist(q,a));
      ridge(j%3?iron:gold,ink,pts,[0,0,.239]);
      rod(c,pts[0],pts[1],.061,.033,1.677)
    }
 }
}
function turret(k,s){
 const {rod,oval,ring,ridge}=k;
 let x=s*1.871;
 rod(soot,[0,0,0],[x,0,0],.66,.516);
 oval(ink,x,0,0,1.153,1.014,1.273);
 for(let i=0;i<4;i++){
    let a=i*PI/2;
    rod(gold,[x+.88*cos(a),.88*sin(a),.139],[x+1.42*cos(a),1.42*sin(a),.986],.329,.089)
 }
 battery(k,0xbd77ff,x,0,1.142,.891)
}
function aurora(k,s){
 const {rod,oval,ring,ridge,box}=k;
 rod(soot,[0,0,0],[s*5.371,1.836,.687],.978,.684);
 for(let i=0;i<8;i++){
    let u=i/7;
    let x=.47+4.38*u;
    let y=6.6-12*u;
    let spread=8.79+3.8*cos(u*PI*1.186-.7);
    feather(k,s,[x,1.663-.41*u,-.13],[spread,y,-2.23-2.69*u],1.216,i%2?red:0x463560,i%3?ruby:gold,0xff3673,.581);
    rod(i%2?pink:sun,[x*s,1.641-.41*u,.033],[(spread+.38)*s,y+.729,-2.01-2.69*u],.137,.035,1.72)
 }
 for(let i=0;i<3;i++){
   let x=s*(2.431+i*2.36),y=1+i*.569;
   oval(ink,x,y,.123,1.115,1.003,1.499);
   battery(k,red,x,y,1.353,.728)
 }
 for(let i=0;i<4;i++){
   feather(k,s,[.418+i*.38,-.2,0],[2+i*1.645,-7.66+i*.829,-3.251],1.038,i%2?cream:red,i%2?gold:ruby,sun,.227);
 }
}
const assets=new Map();
function cached(kind,part,f){
 const id=kind+':'+part;
 if(!assets.has(id)){let k=kit();f(k);assets.set(id,k.bake())}
 return assets.get(id)
}
const shieldMaterial=()=>new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color(0x69edff)},beat:{value:0},ratio:{value:1}},
 vertexShader:`varying vec3 dir;varying vec2 v;varying vec3 n;void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);dir=normalize(-p.xyz);n=normalMatrix*normal;v=uv;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 dir;varying vec2 v;varying vec3 n;uniform vec3 c;uniform float beat,ratio;
 void main(){
    float edge=1.-max(0.,dot(normalize(dir),normalize(n)));
    vec2 a=vec2(v.x*36.,v.y*16.);
    a.x+=mod(floor(a.y),2.)*.5;
    vec2 f=abs(fract(a)-.5);
    float grid=smoothstep(.392,.474,max(f.x,f.y));
    float ring=1.-smoothstep(.001,.054,abs(fract(.96*v.y-.49*beat)-.56));
    float alpha=.04+.16*grid+.611*edge*edge+.38*ring;
    gl_FragColor=vec4(c*(1.+.71*ring),alpha*(.51+.49*ratio));
 }`
});
const domeG=new T.SphereGeometry(1,44,25);
export function relay(kind){
 const root=new T.Group(),u=units[kind],size=u.large,main=new T.Group();root.add(main);
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 function part(parent,name,build,x=0,y=0,z=0){
   let o=new T.Mesh(cached(kind,name,build),mat);o.position.set(x,y,z);parent.add(o);return o
 }
 let body=part(main,'body',k=>{size===1?crane(k):size===2?rayBody(k):size===3?lion(k):size>=4?clockCore(k,size===5):core(kind,k);tailGear(k,kind,u.tone)});
 const fans=[],side=[];
 for(let s of [-1,1]){
    let dx=[.671,1.41,2.249,3.457,4.231,2.746][size||0],dy=[.12,.37,.05,.63,0,1.271][size||0];
    let a=part(main,'fin'+s,k=>size===1?craneWing(k,s):size===2?mantaFin(k,s):size===3?hammer(k,s):size===4?turret(k,s):size===5?aurora(k,s):fins(kind,s,k),s*dx,dy,0);
    side.push(a);
    if(!size&&kind!=='vault'&&kind!=='pin'&&kind!=='chime'){
       let rotor=part(a,'fan',k=>rotors(k,u.tone,.601),s*1.263,.186,-.673);rotor.rotation.order='YXZ';rotor.rotation.x=-1.232;fans.push(rotor)
    }
 }
 if(size>=4)for(let i=0;i<2;i++)fans.push(part(main,'dial'+i,k=>dial(k,i?7.331:5.343,size===5,!i),0,0,i?-1.43:-.912));
 if(kind==='vault'||kind==='chime'){
    let halo=part(root,'halo',k=>rotors(k,u.tone,1.628,7),0,1.349,0);
    halo.rotation.x=-PI/2;fans.push(halo)
 }
 const shield=new T.Mesh(domeG,shieldMaterial());shield.scale.setScalar(!size?2.627:8.185);root.add(shield);
 let motion0=size===1?3.91:size===2?2.241:size===5?2.079:3.14;
 function animate(t,d,aim,speed){
    let {charge,hit,layer}=d;
    let swing=sin(t*motion0+d.id*.71),beat=sin(t*motion0*.5);
    mat.color.setRGB(1+hit*2.68,1+hit*2.7,1+hit*3.842);
    main.rotation.set((size===2?-.082:0)+.052*swing+.081*charge,(size===4?.074:.046)*sin(1.73*t),.081*beat+.061*swing+.041*hit);
    for(let i=0;i<2;i++){
       let m=side[i],s=i*2-1;
       if(size===3){
          let h=sin(t*2.36+.53*i);
          m.rotation.set(-.238*h+charge*(i?.73:-.26),s*(.089-.167*charge),s*(-.11+.293*h+charge*.443));
          m.position.y=.63+.41*h+charge*.237
       }else if(size===4){
          m.position.y=s*2.191*sin(t*1.271);
          m.rotation.z=s*.662*sin(t*1.551);m.rotation.x=.026+.11*swing
       }else if(size){
          let wd=size===2?.267:size===5?.216:.343;
          m.rotation.set(.052*swing,-s*(.067*beat-.125*charge),s*(wd*swing+(size===2?.147:.387)*charge))
       }else if(kind==='vault'){
          m.rotation.y=s*(.201+.456*charge);m.position.x=s*(.736+.111*swing+.321*charge)
       }else m.rotation.z=s*(.159*swing+.089+charge*.294)
    }
    for(let i=0;i<fans.length;i++){
       let m=fans[i],s=i?1:-1;
       m.rotation.z=s*t*(size?1.04:14.791)+s*charge*1.41;
       if(size){
          m.rotation.x=s*.51*sin(t*.691+.21*i);
          m.rotation.y=(i?.412:.73)*cos(.72*t+.64*i)
       }
    }
    shield.visible=d.locked||d.shell>0;
    if(shield.visible){
       shield.material.uniforms.c.value.setHex(d.locked?0xffd659:0x67d8ff);
       shield.material.uniforms.beat.value=t;shield.material.uniforms.ratio.value=d.locked?1:d.shell/d.startShell
    }
    root.rotation.y=aim;root.position.set(d.x,d.y,d.z);
    root.scale.setScalar(d.scale*speed)
 }
 return {root,animate,dispose(){root.removeFromParent();mat.dispose();shield.material.dispose()}}
}
