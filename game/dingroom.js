import {Batch} from './scenery';
import {shell,finish,brass,lamps,anchor,rods,loop} from './dingkit';
import {ellipse,cyl,halo} from './atelier';
import {Placards} from './dingpaint';

const {PI,cos,sin,abs}=Math;
const {gilt,trim,bone,wine,rim,deep,oak,floor,saffron,leaf,coal,iron}=shell;
// Position of the belt line is 1.42 m. The aisle is clear between -0.37
// and +0.37 and every cushion is reachable from it.
export const chairs=[
    [-.621,-3.758],[-.758,-2.575],[-.758,-1.431],[-.758,-.287],[-.758,.857],[-.758,2.001],[-.758,3.145],
    [.759,-2.344],[.759,-1.052],[.759,.199],[.759,2.782],
    [-.729,4.293],[0,4.293],[.729,4.293]
];
function bucket(b,c,x,z,driver){
   const hue=driver?0x523638:0x1d675b,pad=driver?deep:0x18483e;
   for(let s of [-1,1]){
      let j=x+.287*s;
      loop(b,[[j,.577,z-.212],[j,.941,z-.207],[j,.976,z+.237],[j,.557,z+.215]],.027,rim,6);
      b.box(j,.628,z,.061,.116,.486,iron);
      rods(c,[j,1.007,z+.187],[j,1.54,z+.283],.026,trim);
      ellipse(c,j,1.566,z+.293,.038,.038,.037,gilt,8);
      for(let y of [1.132,1.417])ellipse(b,j,y,z+.277,.024,.025,.032,gilt,7);
      if(abs(j)<.55||driver){
         loop(c,[[j,1.105,z-.181],[j,1.218,z-.153],[j,1.231,z+.221]],.024,trim);
         b.box(j,1.235,z+.048,.065,.046,.32,oak)
      }
   }
   b.box(x,.936,z,.65,.094,.504,floor);
   b.box(x,.986,z,.617,.085,.507,hue);
   b.box(x,.956,z-.25,.629,.015,.025,gilt);
   b.box(x,1.253,z+.286,.616,.53,.079,floor);
   b.box(x,1.292,z+.242,.579,.406,.082,pad);
   for(let j=-2;j<=2;j++){
      b.box(x+j*.11,.992,z-.017,.106,.095,.43,hue);
      b.box(x+j*.11,1.29,z+.169,.107,.399,.096,hue);
      if(!driver){
         b.box(x+j*.101,1.287,z+.328,.061,.328,.012,oak);
         ellipse(c,x+j*.101,1.436,z+.342,.011,.012,.012,trim,6,4)
      }
   }
   b.box(x,1.483,z+.291,.632,.079,.138,oak);
   b.box(x,1.521,z+.29,.651,.012,.129,gilt);
   if(!driver){
      loop(c,[[x-.187,1.506,z+.27],[x-.158,1.609,z+.27],[x+.158,1.609,z+.27],[x+.187,1.506,z+.27]],.017,trim)
   }
}
function panel(b,c,l,root,ads){
 const x=-.615;
 b.box(x,.858,-4.621,1.111,.736,.638,rim);
 b.box(x,1.236,-4.556,1.176,.103,.77,oak);
 b.box(x,1.269,-4.557,1.224,.039,.797,gilt);
 b.box(x,1.321,-4.634,1.132,.18,.367,iron);
 b.box(x,1.328,-4.431,1.092,.246,.065,rim);
 for(let j=0;j<4;j++){
    let a=x-.381+.252*j,y=1.341;
    halo(c,a,y,-4.39,.096,.009,trim,18,'z');halo(l,a,y,-4.392,.046,.047,bone,18,'z');
    for(let k=-5;k<=5;k++){
       let t=k*PI/8;
       b.box(a+sin(t)*.076,y+cos(t)*.076,-4.381,.007,.011,.01,coal)
    }
    rods(c,[a,y,-4.369],[a+.026*j-.03,y+.063,-4.362],.005,wine,5)
 }
 for(let k=0;k<4;k++){
    b.box(-.225,.707,-4.246+k*.079,.132,.071,.05,iron);
    cyl(c,-.132,1.287,-4.512+k*.081,.071,.023,trim,6);
    cyl(l,-.132,1.35,-4.512+k*.081,.026,.033,k===0?0xef5135:k%2?saffron:0x70ffc7,8)
 }
 rods(c,[x,.836,-4.43],[x,1.312,-4.087],.067,iron);
 const hub=anchor(root,x,1.335,-4.082);
 hub.rotation.x=.911;
 let d=new Batch();
 for(let j=0;j<22;j++){
    const p=i=>[.241*cos(i*PI/11),0,.241*sin(i*PI/11)];
    rods(d,p(j),p(j+1),.019,deep)
 }
 for(let j=0;j<3;j++){
    let t=j*2*PI/3;
    rods(d,[0,.001,0],[.234*cos(t),0,.234*sin(t)],.022,trim,7,.018)
 }
 cyl(d,0,-.023,0,.059,.071,coal,16);cyl(d,0,.025,0,.03,.053,trim,16);
 const clock=d.mesh(brass);hub.add(clock);
 for(let s of [-1,1]){
    rods(c,[s*.01,.55,-3.125],[s*.01,2.691,-3.125],.022,trim);
    rods(c,[s*.288,2.681,-3.976],[s*.288,2.581,-3.976],.02,iron)
 }
 b.box(-.479,1.074,-3.124,.952,1.033,.056,floor);
 for(let j=0;j<14;j++)b.box(-.91+.066*j,1.068,-3.084,.036,.884,.028,oak);
 b.box(-.476,1.598,-3.124,.976,.067,.084,trim);
 b.box(.063,1.311,-3.603,.332,.701,.373,leaf);b.box(.063,1.681,-3.603,.368,.065,.394,trim);
 b.box(.063,1.737,-3.603,.265,.04,.078,coal);
 ads.plate('fare',.063,1.423,-3.403,.265,.137);
 ads.plate('step',.241,1.473,-3.583,.286,.172,PI/2);
 b.box(.061,2.373,-4.02,.563,.212,.039,coal);
 b.box(.061,2.379,-3.987,.527,.179,.028,0x436475);
 for(let z of [-3.127,3.601]){
    b.box(0,2.438,z,2.15,.495,.053,deep);
    b.box(0,2.657,z,2.13,.039,.073,trim);
    b.box(0,2.211,z,2.13,.032,.073,trim)
 }
 ads.plate('plan',0,2.439,-3.084,2.021,.397);
 ads.plate('arrival',0,2.443,3.553,1.864,.37,PI);
 b.box(.72,1.647,4.614,.488,.882,.04,wine);
 ads.plate('morning',.719,1.682,4.574,.442,.78,PI);
 ads.plate('pearl',0,2.429,4.844,1.966,.365,PI);
 return steer=>{clock.rotation.y=steer*2.69}
}
function handle(root,x,z,s){
 const group=anchor(root,x,2.509,z),a=new Batch();
 a.box(0,-.067,0,.037,.163,.022,s?oak:deep);
 a.box(0,-.146,0,.053,.047,.034,trim);
 halo(a,0,-.244,0,.095,.013,bone,16,'z',1.09);
 group.add(a.mesh(finish,false));return group
}
function ceiling(root,b,c,l,ads){
 const handles=[];
 for(let s of [-1,1]){
    rods(c,[.421*s,2.51,-3.069],[.421*s,2.51,4.219],.022,gilt,7);
    for(let i=0;i<13;i++){
       let z=-2.875+i*.531;
       if(!(s===1&&i>5&&i<10))handles.push(handle(root,s*.421,z,i%2))
    }
    for(let z of [-2.45,-.76,.93,2.62,4.271])rods(c,[s*.421,2.521,z],[s*.55,2.702,z],.021,trim);
    for(let z of [-3.103,3.565])rods(c,[s*.922,2.208,z],[s*1.103,2.134,z],.018,trim);
    for(let i=0;i<9;i++){
       let x=s*(.096+i*.122);
       b.box(x,2.73,0,.121,.054,9.457,i%3===1?0xffddaa:0xf1c396)
    }
    for(let [j,z] of [-2.17,-.22,1.786,3.811].entries()){
       b.box(.61*s,2.67,z,.574,.047,1.571,oak);
       b.box(.61*s,2.642,z,.546,.026,1.52,gilt);
       ads.plate(['radio','lantern','ticket','record'][(j+Number(s===1)*2)%4],.63*s,2.62,z,1.491,.487,-s*PI*.5,PI*.5)
    }
 }
 for(let j=0;j<8;j++){
    let z=-4.451+1.237*j;
    b.box(0,2.681,z,2.18,.056,.065,oak);
    b.box(0,2.661,z,2.186,.021,.033,trim);
    cyl(c,0,2.591,z,.078,.157,trim,14,.128);
    ellipse(l,0,2.586,z,.132,.068,.131,0xffdf97,14,6)
 }
 return (t,turn,speedup)=>{
    for(let j=0;j<handles.length;j++){
       let o=handles[j],m=.46+.35*sin(j*2.4);
       o.rotation.z=-turn+.009*sin(.94*t+m)+.038*m*sin(t*2.121+j*.53);
       o.rotation.x=speedup*.047+sin(t*1.891+m*8)*.041
    }
 }
}
function bell(root,b,c){
 let x=1.029,z=.698;
 rods(c,[x,.536,z],[x,2.651,z],.031,gilt,9);
 cyl(c,x,1.413,z,.151,.127,trim,18,.093);
 cyl(c,x,1.459,z,.141,.089,oak,16,.046);
 cyl(c,x,1.384,z,.038,.116,deep,12);
 const clapper=anchor(root,x,1.387,z),d=new Batch();
 cyl(d,0,-.173,0,.173,.016,deep);
 cyl(d,0,-.211,0,.055,.046,trim,14);
 clapper.add(d.mesh(brass));
 for(let a of [1.739,2.045])b.box(x,a,z,.101,.059,.086,wine);
 return time=>{clapper.rotation.z=time<0?0:.78*Math.exp(-time*2.9)*sin(time*19)}
}
export function passengerDeck(root){
 const b=new Batch(),c=new Batch(),l=new Batch(),ads=new Placards();
 const steer=panel(b,c,l,root,ads),sway=ceiling(root,b,c,l,ads),ring=bell(root,b,c);
 for(let i=-7;i<=7;i++){
    let x=i*.148;
    b.box(x,.594,0,.145,.063,9.211,i%2?oak:floor);
    for(let q=0;q<8;q++)b.box(x,.629,(q-3.51)*1.134,.015,.003,.016,0x4a241c)
 }
 for(let s of [-1,1]){
    b.box(.352*s,.627,0,.024,.014,8.989,gilt);
    for(let z of [-2.708,2.708])b.box(.931*s,.798,z,.393,.382,1.023,floor)
 }
 b.box(0,.628,0,.666,.012,8.944,0x983c31);
 for(let j=-3;j<=3;j++){
    const z=j*1.047;
    for(let i of [-1,1]){
       const edge=s=>[s*.264,.637,z];
       loop(b,[edge(-1),[0,.637,z+i*.166],edge(1)],.009,gilt,4);
       loop(b,[[i*.301,.637,z-.52],[i*.301,.637,z+.52]],.007,0xba6441,4)
    }
 }
 for(const [i,[x,z]] of chairs.entries())bucket(b,c,x,z,i===0);
 for(let s of [-1,1])for(let z of [-4.449,-3.211,.792,2.084]){
    rods(c,[s*1.057,.603,z],[s*1.057,2.705,z],.023,trim,7)
 }
 for(let k=0;k<2;k++)cyl(c,1.057,.651,[-3.207,.786][k],.221,.082,iron,12);
 root.add(b.mesh(finish),c.mesh(brass),l.mesh(lamps,false),ads.mesh());
 return (t,turn,acc,elapsed)=>{steer(turn);sway(t,turn,acc);ring(elapsed)}
}
