// 朱鹮 / IBIS 07. The body is lofted around the cockpit, with independently
// tilting ducts and pivoted fan rotors. The local horizon faces negative Z.
import * as T from 'three';
import {Batch,clamp} from './scenery';
import {halo,ellipse,cyl,TAU} from './atelier';
import {style,U} from './look';
const {cos,sin,PI,abs}=Math;
const sides=[-1,1],ink=0x101428,night=0x20283e,deep=0x313852,gun=0x4e5770,al=0x98a2b1,
      ivory=0xffeed2,snow=0xfff8ea;
const lamp=(c,g=1.93)=>new T.Color(c).multiplyScalar(g);
const aqua=lamp(0x53fffb),lime=lamp(0x85ff95),flash=lamp(0xffe6a1),port=lamp(0xff3540),bright=lamp(0xe2faff);
export const ibisColors=[
 ['赤羽白瓷',0xe93024,0xfff2d4,0x9b1826,0xff9a21,0x80f7e5],
 ['青浦瓷蓝',0x247eaa,0xe8f7ee,0x12325b,0x1fe1c9,0xffda77],
 ['柠檬汽水',0xffc92e,0x152336,0xc34a16,0xff6218,0x75effc],
 ['星海邮差',0x473475,0x212042,0x290f39,0xf85e91,0x72e8fc],
 ['百鸟朝霞',0xf77da0,0xffe8e9,0xb42361,0xfbcb62,0x7ef6fc],
 ['极夜试飞',0x141f36,0x353c54,0x0b1424,0x68eeeb,0xff8f47]
];
function line(b,points,r,c,n=5){for(let i=1;i<points.length;i++)b.rod(...points[i-1],...points[i],r,r,c,n)}
const frameMaterial=()=>style(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'airframe');
function skin(b,group,mat,cast=true){
 let mesh=b.mesh(mat,cast);group.add(mesh);return mesh
}
function sleeve(b,at,stages,n=32){
 const point=(r,y,j)=>at(r*cos(j*TAU/n),y,r*sin(j*TAU/n));
 for(let i=1;i<stages.length;i++){
    let [s,v,c]=stages[i-1],[t,w]=stages[i];
    for(let j=0;j<n;j++){
       b.face(point(s,v,j),point(s,v,j+1),point(t,w,j+1),point(t,w,j),typeof c==='function'?c(j):c)
    }
 }
}
function ringFan(f,paint,frame,root){
 const [,red,body,dark,trim,hot]=paint;
 const unit=new T.Group(),rotor=new T.Group(),b=new Batch(),blades=new Batch(),air=new Batch(),green=lamp(hot);
 unit.add(rotor);unit.position.set(f*4.85,2.24,.62);root.add(unit);
 const rim=(x,y,z)=>[x,y,z];
 // Gear fairing and rounded lip with a notched leading edge.
 sleeve(b,rim,[
    [1.53,-.296,ink],[1.53,.036,deep],[1.54,.214,green],[1.55,.246,gun],[1.565,.313,ink],
    [1.591,.354,red],[1.676,.394,j=>j%16<2?trim:body],[1.813,.394,red],
    [1.901,.347,red],[1.981,.216,j=>j%8===2?body:red],[1.99,.106,ink],[1.99,.052,dark],
    [1.971,-.166,red],[1.914,-.254,j=>j%8<2?trim:body],[1.846,-.324,dark],
    [1.792,-.338,green],[1.766,-.34,night],[1.56,-.337,ink],[1.53,-.296]
 ],48);
 for(let i=0;i<8;i++){
    let a=i*TAU/8+.1037;
    let p=(r,t,q=0)=>[r*cos(a+q),t,r*sin(a+q)];
    b.face(p(1.71,.399,-.085),p(1.803,.399,-.085),p(1.803,.399,.152),p(1.71,.399,.152),ink);
    for(let k of [-1,0,1])b.face(p(1.733,.402,.04+k*.061),p(1.789,.402,.026+k*.061),p(1.789,.402,.044+k*.061),p(1.733,.402,.058+k*.061),trim);
    ellipse(b,...p(1.647,.383,.17),.039,.024,.039,gun,6,3)
 }
 for(let i=0;i<4;i++){
    let a=PI*.5*i;
    let pt=(r,t,q=0)=>[r*cos(a)-q*sin(a),t,r*sin(a)+q*cos(a)];
    line(b,[pt(.14,-.238),pt(.567,-.288,.031),pt(1.57,-.21,.105)],.051,deep);
    line(b,[pt(.327,-.284),pt(1.56,-.296,.088)],.025,al);
    if(i%2===1){
       b.box(0,.178,i===1?1.915:-1.915,.526,.156,.21,night);
       b.box(0,.178,i===1?2.017:-2.017,.391,.071,.073,i===1?green:flash)
    }
 }
 b.box(f*1.919,.044,0,.224,.35,.562,night);
 b.box(f*2.051,.073,0,.086,.24,.43,f<0?port:lime);
 b.box(-f*1.901,.014,0,.453,.47,.834,deep);
 for(let sign of sides)b.box(-f*1.941,.226,sign*.347,.491,.085,.093,trim);
 // Wheel hub is shared by all blade roots.
 sleeve(b,rim,[[.003,-.48,red],[.175,-.42,gun],[.287,-.311,ink],[.291,-.23,deep],[.301,.066,trim],
   [.292,.107,red],[.203,.262,body],[.114,.324,green],[.001,.363]],20);
 for(let i=0;i<7;i++){
    let a=i*TAU/7;
    let pt=(r,d,h)=>[(r*cos(a)-d*sin(a))*f,h,r*sin(a)+d*cos(a)];
    let span=[[.233,-.094,.078,.018],[.77,-.133,.174,.029],[1.194,-.075,.204,-.005],[1.374,-.046,.239,-.022],[1.476,.112,.278,-.025]];
    for(let q=1;q<span.length;q++){
       let [r,l,t,h]=span[q-1],[R,L,H,w]=span[q],v=(l*2+t)/3,V=(L*2+H)/3;
       blades.face(pt(r,l,h+.063),pt(R,L,w+.052),pt(R,V,w+.024),pt(r,v,h+.024),q===4?body:q===3?trim:gun);
       blades.face(pt(r,v,h+.024),pt(R,V,w+.024),pt(R,H,w-.085),pt(r,t,h-.085),q===4?trim:q===3?dark:night)
    }
 }
 skin(b,unit,frame);let prop=skin(blades,rotor,frame,false);
 for(let i=0;i<8;i++){
    let a=i*TAU/8;
    const pt=(q,r)=>[r*cos(a+q)*f,.032,r*sin(a+q)];
    for(let j=0;j<6;j++){
       let n=j*.077,v=(j+1)*.077;
       air.face(pt(n,.284),pt(v,.284),pt(v,1.472),pt(n,1.472),j<3?al:gun);
       air.face(pt(n,1.341+.017*j),pt(v,1.358+.017*j),pt(v,1.444+.004*j),pt(n,1.44+.004*j),j<3?trim:ivory)
    }
 }
 const streak=skin(air,rotor,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,opacity:.42,depthWrite:false}),false);
 return (tilt,spin,rpm)=>{
    unit.rotation.x=-tilt;
    // Fade an additional disc over the blades as they spin up.
    rotor.rotation.y=spin*f;
    streak.material.opacity=clamp((rpm-.19)*.674,0,.467);streak.visible=rpm>.208;
    prop.scale.y=1-.433*rpm
 }
}
// Height stations in local coordinates. Keep canopy and interior separate for
// unobstructed forward visibility at the pilot eye point.
const deck=[
 [-4.996,.041,1.31,1.42],[-4.61,.608,1.077,1.643],[-4.203,.859,.912,1.742],
 [-3.364,1.081,.739,1.861],[-2.476,1.307,.662,1.95],[-.934,1.435,.619,2.003],
 [-.409,1.426,.641,2.137],[.73,1.346,.743,2.271],[1.96,1.109,.935,2.142],
 [2.931,.866,1.146,1.993],[4.179,.541,1.388,1.846],[5.008,.288,1.557,1.78]
];
function belly(b,p){
 const [,red,body,dark,trim,hot]=p;
 const f=(s,j,q)=>{
    let [z,x,y,t]=deck[j],vector=[[0,t],[.716,t-.011],[.965,t-.069],[1,t-.225],[.99,y+.438*(t-y)],[.879,y+.159],[.65,y+.014],[0,y]][q];
    if(j===0)vector[1]=1.38+(3-q)*.012;
    return [x*s*vector[0],vector[1],z]
 };
 for(let s of sides){
    for(let k=0;k<deck.length-1;k++)for(let j=0;j<7;j++){
       let open=k===4||k===5;
       if(open&&j===0)continue;
       let color=[k<3||k>5?red:night,k<6&&k>2?ink:red,red,body,red,dark,ink][j];
       if(k===0)color=j>4?ink:red;
       if(k===1&&j>2)color=j>4?dark:red;
       if(k>=9)color=j>4?dark:body;
       b.face(f(s,k,j),f(s,k+1,j),f(s,k+1,j+1),f(s,k,j+1),color)
    }
    for(let j=0;j<7;j++){
       b.face(f(s,11,j),f(s,11,j+1),[0,1.644,5.012],null,night);
       b.face(f(s,0,j),f(s,0,j+1),[0,1.366,-5.005],null,ink)
    }
    for(let j of [2,3,6,7,8,9,10]){
       line(b,[f(s,j,2),f(s,j,3),f(s,j,4),f(s,j,5)],.013,dark,4)
    }
    for(let j=2;j<10;j++){
       let a=f(s,j,4),c=f(s,j+1,4);
       b.face([a[0]+s*.013,a[1]+.034,a[2]],[c[0]+s*.013,c[1]+.034,c[2]],
              [c[0]+s*.017,c[1]+.109,c[2]],[a[0]+s*.017,a[1]+.109,a[2]],j===4?trim:dark)
    }
    // Side intakes and power modules under the root of each wing.
    ellipse(b,s*1.186,1.357,.284,.464,.476,1.941,dark,12,8);
    b.rod(1.372*s,1.421,-1.134,1.372*s,1.404,1.481,.314,.384,red,12);
    ellipse(b,s*1.394,1.43,-1.119,.286,.237,.17,ink,10,5);
    b.rod(1.38*s,1.41,1.348,1.38*s,1.408,1.624,.401,.357,night,14);
    ellipse(b,s*1.38,1.408,1.611,.307,.307,.086,ink,12,6);
    halo(b,1.38*s,1.408,1.678,.214,.036,lamp(hot),18,'z');
    for(let j=0;j<5;j++){
       b.box(s*1.685,1.407,.646-j*.171,.072,.314,.08,night);
       b.box(s*1.702,1.415,.613-j*.171,.063,.291,.025,body)
    }
    for(let i of [0,1]){
       let x=s*(.893+.125*i),z=-3.69+.229*i,y=1.46+.029*i;
       ellipse(b,x,y,z,.135,.159,.241,ink,9,5);
       ellipse(b,x+.045*s,y+.012,z-.081,.123,.128,.184,i?flash:bright,9,5)
    }
    // Fixed step below the cabin, short forward canards and tow points.
    line(b,[[1.02*s,.968,-2.434],[1.537*s,.787,-2.39],[1.664*s,.79,-1.601],[1.251*s,1.109,-1.566]],.045,gun);
    line(b,[[1.549*s,.799,-2.289],[1.647*s,.8,-1.767]],.061,ink);
    let a=[.87*s,1.011,-3.358],c=[2.473*s,1.071,-2.75],d=[2.512*s,1.062,-2.461],e=[.844*s,1.024,-2.592];
    b.face(a,c,d,e,red);line(b,[a,c,d],.032,trim);
    b.face([1.927*s,1.064,-2.932],[2.141*s,1.066,-2.847],[2.178*s,1.075,-2.495],[1.963*s,1.074,-2.51],body)
 }
 // Panel edges meet across the two halves of the nose.
 for(let j of [1,2,3])line(b,[f(-1,j,2),f(-1,j,1),f(-1,j,0),f(1,j,1),f(1,j,2)],.014,j===1?body:dark,4);
 b.face([-.513,1.765,-4.18],[.513,1.765,-4.18],[.078,1.652,-4.582],null,body);
 b.box(0,.646,-.04,.797,.235,1.501,ink);
 b.box(0,.529,.103,.672,.091,.62,al);
 cyl(b,0,.408,.1,.136,.26,night,12,.272);
 halo(b,0,.41,.1,.196,.032,flash,16);
 // Rear cooling spine.
 let roof=[[0,2.982,-.562],[0,2.852,.617],[0,2.472,1.831],[0,2.139,2.96],[0,1.886,4.017]];
 for(let s of sides){
   for(let i=0;i<4;i++){
      let pt=(j,m)=>{let [,y,z]=roof[j],w=[1.228,1.17,.971,.746,.5][j];return [w*s*m,y-(m>.7?.863:.121)*[1,.85,.55,.233,.086][j],z]};
      b.face(roof[i],pt(i,.63),pt(i+1,.63),roof[i+1],red);
      b.face(pt(i,.63),pt(i,1.088),pt(i+1,1.088),pt(i+1,.63),i===1?ink:red);
      line(b,[pt(i,.63),pt(i+1,.63)],.024,i%2?dark:trim)
   }
   b.face([0,3.044,-.581],[.811*s,2.936,-.581],[1.405*s,2.058,-.581],[0,1.832,-.581],deep);
   line(b,[[.761*s,2.822,.632],[.69*s,2.467,1.756]],.044,body)
 }
 for(let i=0;i<6;i++){
    let z=.46+i*.236,y=2.928-(z-.46)*.319;
    b.box(0,y,z,1.167-.065*i,.089,.158,night);
    b.box(0,y+.033,z+.063,.971-.05*i,.038,.044,al)
 }
 line(b,[[0,2.923,.108],[0,3.551,.409]],.041,night);
 ellipse(b,0,3.553,.421,.068,.068,.068,port,6,4)
}
function planes(b,p){
 const [,red,body,dark,trim,hot]=p;
 for(let s of sides){
   const cut=(i,t,h=0)=>{
       let [x,z,d,y,w]=[[.94,-1.033,2.993,2.021,.344],[1.721,-.566,2.317,2.144,.34],[2.641,.003,1.205,2.268,.256],[3.129,.128,1.033,2.268,.251]][i];
       return [s*x,y+h*w,z+t*d]
   };
   for(let i=0;i<3;i++){
      b.face(cut(i,0),cut(i,.158,.712),cut(i+1,.158,.712),cut(i+1,0),i===1?red:dark);
      b.face(cut(i,.158,.712),cut(i,.726,.482),cut(i+1,.726,.482),cut(i+1,.158,.712),i===1?body:red);
      b.face(cut(i,.726,.482),cut(i,1),cut(i+1,1),cut(i+1,.726,.482),dark);
      b.face(cut(i,0),cut(i,1),cut(i+1,1),cut(i+1,0),i===1?body:night);
      line(b,[cut(i,.725,.493),cut(i+1,.725,.493)],.026,ink);
      line(b,[cut(i,.965,.072),cut(i+1,.965,.072)],.021,i===0?ink:lamp(hot));
      line(b,[cut(i,.042,.211),cut(i+1,.042,.211)],.042,trim)
   }
   b.rod(2.416*s,2.24,.62,3.403*s,2.24,.62,.294,.333,deep,14);
   b.rod(2.697*s,2.24,.62,2.769*s,2.24,.62,.34,.34,trim,14);
   // A twin tail gives a clear, recognizable outline from the chase camera.
   const l=(x,z,y=0)=>[s*x,1.622+(x-.25)*.142+y,z];
   let A=l(.326,3.283),B=l(.498,4.501),C=l(2.774,4.82),D=l(2.772,4.336);
   b.face(A,B,C,D,body);b.face(A,D,l(2.775,4.494),l(.322,3.741),red);
   b.face(l(.441,4.337),l(2.72,4.666),l(2.701,4.81),l(.445,4.493),dark);
   line(b,[A,D,C,B],.038,dark);
   for(let j=0;j<3;j++){
      let u=.956+.165*j;
      b.face(l(u,3.306+u*.382,.017),l(u+.073,3.327+u*.382,.018),l(u+.392,4.61+(u-1)*.147,.019),l(u+.209,4.59+(u-1)*.147,.019),j===1?dark:trim)
   }
   // Separate tail fin faces, inset hinge, navigation light.
   const fin=(x,y,d=0)=>[s*(1.88+y*.316+d),1.863+y,x];
   let pts=[[3.227,0],[4.567,1.625],[5.064,1.607],[4.916,.04],[4.044,-.339]];
   for(let u of sides){
      const q=(z,y,k=0)=>fin(z,y,u*(.055+k));
      for(let i=0;i<pts.length;i++){
         let w=pts[i],v=pts[(i+1)%pts.length];
         b.face(q(...w),q(...v),q(4.53,.411),null,i===3?dark:red);
         if(u<0)b.face(q(...w),q(...v),fin(...v,.055),fin(...w,.055),i===0?ink:dark)
      }
      b.face(q(3.677,.311,.006),q(4.421,.971,.006),q(5.003,1.13,.006),q(4.98,.902,.006),body);
      b.face(q(3.737,.213,.007),q(4.922,.733,.007),q(4.934,.621,.007),null,trim);
      b.face(q(4.576,1.472,.008),q(4.95,1.412,.008),q(4.856,.008,.008),q(4.589,.041,.008),dark);
      b.face(q(4.661,1.367,.01),q(4.901,1.339,.01),q(4.876,1.153,.01),q(4.686,1.202,.01),ivory)
   }
   line(b,[fin(4.574,1.635),fin(5.043,1.617)],.052,s>0?lime:port);
   line(b,[fin(4.918,.081),fin(5.039,1.445)],.039,ink);
   line(b,[fin(4.97,.761),fin(5.038,1.378)],.048,lamp(hot));
 }
 // Rear recovery strobe and a visible nozzle.
 b.rod(0,1.698,4.019,0,1.698,4.975,.328,.302,deep,16);
 b.rod(0,1.698,4.858,0,1.698,5.031,.322,.327,gun,16);
 ellipse(b,0,1.698,5.041,.314,.314,.044,ink,16,6);
 halo(b,0,1.698,5.092,.223,.046,lamp(hot),24,'z');
 ellipse(b,0,1.698,5.1,.087,.087,.046,flash,10,4)
}
function gear(p,frame,root){
 const wheels=[];
 for(let i of [-1,0,1]){
    const b=new Batch(),c=new Batch(),s=new T.Group(),z=i?1.05:-2.891,x=i*1.171;
    let r=i?.318:.23,y=r-.724,w=i?.22:.117;
    s.position.set(x,.724,z);root.add(s);
    for(let j of sides){
       let k=j*.292;
       b.rod(-i*.119,.271,k,0,y,0,.059,.037,gun,7);
       b.rod(-i*.119,.271,k,-i*.064,-.061,k*.513,.084,.073,ivory,7);
       b.rod(0,y,0,j*(w+.033),y,0,r*.58,r*.58,deep,12);
       halo(b,j*(w+.034),y,0,r*.396,.031,p[4],12,'x')
    }
    b.rod(0,.18,0,0,y,0,.054,.04,ink);
    b.box(-i*.227,.153,0,.294,.364,.751,p[1]);
    sleeve(c,(u,h,v)=>[h,u,v],[[r*.48,-w*.84,night],[r*.773,-w,ink],[r*.935,-w*.823,ink],[r,-w*.474,night],[r,0,ink],[r,.474*w,ink],[r*.935,.834*w,ink],[r*.773,w,deep],[r*.48,w,deep]],16);
    let tire=skin(c,s,frame);tire.position.y=y;
    skin(b,s,frame);wheels.push({s,tire,i,r})
 }
 return (extension,spin)=>{
    for(let {s,tire,i,r} of wheels){
       s.rotation.x=(i?1:-1)*(1-extension)*PI*.548;
       s.position.y=.724+(1-extension)*.586;
       tire.rotation.x=-spin/r
    }
 }
}
function cockpit(b,gl,p){
 const [,red,,dark,trim,hot]=p;
 // Shape a broad curved canopy out of pentagonal arches.
 const stations=[
    [-3.796,.922,1.803,1.859],[-3.066,1.072,1.864,2.47],
    [-2.041,1.235,1.928,2.966],[-1.384,1.276,1.943,3.12],
    [-.532,1.287,2.009,3.086],[-.166,1.221,2.064,2.866]
 ];
 for(let s of sides){
   const at=(k,j)=>{
       let [z,w,y,t]=stations[k];
       return [s*w*[0,.392,.694,.94,1][j],y+(t-y)*[1,.966,.834,.48,0][j],z]
   };
   for(let k=0;k<5;k++)for(let j=0;j<4;j++){
      let panel=k===4||k===3&&j<1?b:gl;
      panel.face(at(k,j),at(k,j+1),at(k+1,j+1),at(k+1,j),panel===b?red:j===0?0x63d0f1:j===3?0x4479a1:0x85cfe4)
   }
   for(let k of [0,3,4,5])line(b,[0,1,2,3,4].map(j=>at(k,j)),k===3?.034:.068,k===3?ink:k===0?dark:red,7);
   for(let j of [2,4]){
      let pts=[0,1,2,3,4].map(k=>at(k,j));
      line(b,pts,j===2?.045:.061,j===2?night:red,6);
      if(j===4)line(b,pts.map(([x,y,z])=>[x+s*.026,y+.061,z]),.021,trim)
   }
   line(b,[at(4,3),[1.259*s,2.271,-1.071],[1.304*s,1.918,-1.263]],.052,red);
   for(let j=0;j<4;j++){
      let z=-1.672+.211*j;
      b.box(s*1.399,1.691,z,.061,.125,.133,j===0?trim:dark)
   }
   // Exposed cockpit sill, side consoles and a pivoting control yoke.
   b.box(.912*s,1.854,-1.69,.37,.264,1.721,night);
   b.box(.883*s,1.992,-1.63,.316,.034,1.106,deep);
   for(let j=0;j<5;j++)b.box(s*.845,2.021,-1.98+j*.148,.162,.037,.071,j===2?lime:j===3?flash:gun);
   line(b,[[s*.472,1.736,-2.234],[s*.53,1.851,-2.115],[s*.524,1.837,-2.061]],.031,gun);
   b.box(s*.512,1.844,-2.059,.069,.158,.073,ink);
   b.box(s*.509,1.928,-2.054,.052,.03,.047,port);
   // Metal hold-down and cockpit light strips.
   line(b,[[s*.64,1.908,-2.713],[s*.653,1.993,-2.446],[s*.801,1.987,-2.181]],.035,al);
   b.box(s*.707,1.896,-2.275,.188,.031,.119,lamp(hot));
   for(let j=0;j<4;j++)b.box(s*.598,1.842,-2.293+j*.027,.111,.036,.015,j%2?al:ink)
 }
 b.box(0,1.134,-1.707,1.93,.21,1.735,deep);
 b.box(0,1.53,-2.31,1.548,.431,.272,night);
 b.box(0,1.71,-2.197,1.117,.055,.079,gun);
 b.box(0,1.423,-1.899,.508,.426,.62,night);
 for(let j=-2;j<=2;j++){
    let x=.175*j;
    b.box(x,1.638,-2.131,.113,.043,.094,ink);
    b.box(x,1.653,-2.077,.093,.019,.042,j===0?flash:j<0?lime:aqua)
 }
 b.box(0,1.399,-1.236,1.04,.258,.858,night);
 b.box(0,1.736,-.829,1.058,1.302,.279,ink);
 b.box(0,1.852,-2.442,1.312,.356,.296,ink);
 b.box(0,2.053,-2.416,1.338,.076,.322,gun);
 b.box(0,2.041,-2.244,1.157,.042,.026,lamp(hot));
 b.box(0,2.117,-2.384,.61,.062,.216,deep);
 b.box(0,2.131,-2.272,.456,.02,.031,flash)
}
function pilot(p,frame,root){
 const [,red,body,,trim]=p,b=new Batch();
 const seat=new T.Group();root.add(seat);
 const hair=0x23213b,skinTone=0xffc899;
 ellipse(b,0,1.868,-1.37,.402,.532,.311,night,10,6);
 ellipse(b,0,2.098,-1.361,.362,.149,.294,trim,12,5);
 ellipse(b,0,2.421,-1.404,.392,.429,.38,body,14,9);
 ellipse(b,0,2.36,-1.506,.349,.331,.342,hair,14,8);
 ellipse(b,0,2.314,-1.574,.313,.271,.303,skinTone,16,9);
 for(let s of sides){
   ellipse(b,s*.132,2.361,-1.846,.049,.066,.028,ink,8,5);
   ellipse(b,s*.128,2.392,-1.865,.018,.02,.015,snow,7,4);
   ellipse(b,s*.22,2.297,-1.785,.051,.02,.031,0xff7962,7,4);
   for(let j=0;j<3;j++){
      let x=s*(.119+j*.101),z=-1.763+.038*j;
      b.rod(x,2.698-j*.043,z,x-.132*s,2.49-j*.096,z-.08,.14,.009,hair,6)
   }
   b.rod(s*.344,2.415,-1.439,s*.476,2.415,-1.439,.184,.183,red,12);
   ellipse(b,s*.485,2.418,-1.437,.044,.165,.165,ink,10,7);
   halo(b,s*.537,2.418,-1.437,.091,.024,aqua,12,'x');
   b.rod(s*.367,2.01,-1.369,s*.498,1.788,-1.63,.157,.129,body,8);
   b.rod(s*.498,1.788,-1.63,s*.514,1.868,-1.989,.134,.096,red,8);
   ellipse(b,s*.512,1.847,-2.061,.101,.09,.108,night,10,6);
   b.rod(s*.183,1.579,-1.29,s*.259,1.623,-2.059,.144,.126,deep,7);
   b.rod(s*.264,1.616,-2.069,s*.267,1.197,-2.284,.122,.1,ink,7);
   line(b,[[s*.273,2.071,-1.531],[s*.19,1.662,-1.682]],.048,trim)
 }
 line(b,[[-.407,2.404,-1.598],[-.387,2.267,-1.775],[-.139,2.227,-1.869]],.019,night);
 ellipse(b,-.107,2.216,-1.881,.068,.032,.037,ink,9,4);
 line(b,[[0,2.832,-1.283],[0,2.765,-1.67],[0,2.738,-1.721]],.066,red);
 skin(b,seat,frame);
 return seat
}
function markings(p,root){
 const c=document.createElement('canvas');c.width=1024;c.height=512;
 const g=c.getContext('2d'),red='#'+p[1].toString(16).padStart(6,'0'),gold='#'+p[4].toString(16).padStart(6,'0'),fg='#fff3d1',black='#101629';
 const shape=(pts,fill)=>{g.beginPath();pts.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fillStyle=fill;g.fill()};
 const label=(x,y,text,size,style=fg,width=1000)=>{
   g.font='italic 1000 '+size+'px "Arial Black","PingFang SC",sans-serif';g.fillStyle=style;g.fillText(text,x,y,width)
 };
 g.translate(31,4);
 // Crested ibis with a crossed pair of paper wings.
 g.fillStyle=black;g.beginPath();g.arc(193,191,178,0,TAU);g.fill();
 g.strokeStyle=fg;g.lineWidth=9;g.stroke();
 g.strokeStyle=gold;g.lineWidth=4;g.beginPath();g.arc(193,191,157,0,TAU);g.stroke();
 shape([[38,119],[189,153],[314,67],[194,265]],fg);
 shape([[92,174],[272,207],[208,251],[87,288],[126,244],[11,246]],red);
 shape([[285,207],[317,263],[237,218],[147,255],[201,194]],gold);
 shape([[96,79],[186,143],[177,187],[153,165]],gold);
 shape([[114,229],[185,194],[199,118],[357,0],[321,102],[255,169],[205,213]],fg);
 shape([[189,196],[242,134],[313,72],[290,119],[257,144]],red);
 shape([[163,230],[258,187],[312,207],[254,204]],fg);
 g.translate(-31,-4);
 label(397,302,'07',348,black,570);
 label(403,303,'07',333,fg,548);
 label(453,365,'IBIS     /     Y U N F A N',41,gold,514);
 shape([[17,396],[991,396],[955,488],[1,488]],black);
 shape([[20,398],[261,398],[227,485],[2,485]],red);
 label(21,469,' 07',99,fg,184);
 label(254,467,'云 帆 飞 行 队   /   Y F - 0 7',65,fg,674);
 for(let i=0;i<2;i++)shape([[926+i*36,398],[944+i*36,398],[911+i*36,485],[893+i*36,485]],gold);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 let vs=[],uv=[],ids=[];
 const quad=(a,b,c,d,u0=0,v0=0,u1=1,v1=1)=>{
    let i=vs.length/3;vs.push(...a,...b,...c,...d);ids.push(i,i+1,i+2,i,i+2,i+3);
    uv.push(u0,1-v0,u1,1-v0,u1,1-v1,u0,1-v1)
 };
 for(let s of sides){
    let A=[1.283*s,1.695,-2.416],B=[1.404*s,1.699,-1.191],C=[1.409*s,1.523,-1.202],D=[1.317*s,1.524,-2.439];
    quad(A,B,C,D,s>0?0:1,.745,s>0?1:0,1);
    let q=(t,k)=>[s*(1.757+t*.81),2.395+t*.102-k*.045,-.239+t*.39+k*.73];
    quad(q(0,0),q(1,0),q(1,1),q(0,1),s>0?.405:1,.002,s>0?1:.405,.729);
    let f=(u,h)=>[s*(1.88+h*.316+.074),1.863+h,u];
    quad(f(4.097,.827),f(4.576,.827),f(4.576,.358),f(4.097,.358),s>0?0:.4,0,s>0?.4:0,.755)
 }
 quad([-.328,1.708,-4.462],[.328,1.708,-4.462],[.329,1.834,-3.816],[-.329,1.834,-3.816],0,0,.393,.746);
 // Registration and chevrons on the descending rear fuselage.
 quad([-.428,2.506,1.879],[.428,2.506,1.879],[.368,2.297,2.583],[-.368,2.297,2.583],.39,.012,.934,.621);
 quad([-.367,2.271,2.646],[.367,2.271,2.646],[.345,2.229,2.801],[-.345,2.229,2.801],.077,.763,.943,.962);
 let geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ids);
 let m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,transparent:true,alphaTest:.187,polygonOffset:true,polygonOffsetUnits:-2,polygonOffsetFactor:-1}));
 root.add(m);return m
}
function instruments(root){
 const f=document.createElement('canvas');f.width=768;f.height=210;
 let canvas=f.getContext('2d'),map=new T.CanvasTexture(f);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const glass=new T.Mesh(new T.PlaneGeometry(1.102,.299),new T.MeshBasicMaterial({map}));
 glass.position.set(0,1.879,-2.229);glass.rotation.x=-.339;root.add(glass);
 let last=-1;
 return (state,t)=>{
    if(!state.cabin||t===last)return;
    last=t;
    let speed=Math.round(3.6*abs(state.speed||0)),alt=Math.round(state.y),rpm=clamp(state.rpm||0,0,1);
    const g=canvas;
    g.fillStyle='#071322';g.fillRect(0,0,768,210);
    g.lineWidth=4;
    let dial=(x,num,name,pct,color)=>{
       g.beginPath();g.arc(x,113,87,PI*.762,PI*2.239);g.strokeStyle='#305566';g.lineWidth=8;g.stroke();
       g.beginPath();g.arc(x,113,87,PI*.762,PI*(.762+1.477*clamp(pct,0,1)));g.strokeStyle=color;g.stroke();
       g.fillStyle='#e9fcff';g.textAlign='center';g.font='bold 64px monospace';g.fillText(num,x,126);
       g.fillStyle=color;g.font='bold 25px sans-serif';g.fillText(name,x,165)
    };
    dial(129,speed,'KM/H',speed/218,'#66f4f3');dial(376,alt,'ALT  M',alt/292,'#ffe191');dial(628,Math.round(rpm*100),'RPM  %',rpm,'#ff7954');
    map.needsUpdate=true
 }
}
function glassShader(){
 const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{...U},vertexColors:true,
    vertexShader:`varying vec3 n,v,tone;
      void main(){vec4 world=modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*world;
      v=world.xyz-cameraPosition;n=mat3(modelMatrix)*normal;tone=color;}`,
    fragmentShader:`uniform vec3 fSun,fTop,fMid,fHorizon,fGlow;uniform float fNight;
      varying vec3 n,v,tone;
      void main(){
        vec3 h=normalize(n),eye=normalize(v),r=reflect(eye,h);
        float rim=pow(1.-abs(dot(eye,h)),1.62);
        float a=max(dot(fSun,r),0.);
        vec3 sky=mix(fHorizon,fMid,smoothstep(-.04,.26,r.y));
        sky=mix(sky,fTop,smoothstep(.26,.76,r.y));
        float solar=pow(a,160.)*.74+smoothstep(.964,.977,a);
        float shine=1.-smoothstep(.011,.036,abs(r.y+.132*r.x-.36));
        vec3 col=mix(sky,tone*.461,.4)+solar*vec3(1.,.842,.607)*(1.-fNight)+vec3(.24,.47,.71)*(.691*rim+.474*shine);
        gl_FragColor=vec4(col,.224+.44*rim+.34*shine+.116*solar);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
 });
 return mat
}
export const pilotEye=new T.Vector3(0,2.446,-1.233);
export function ibis(livery=0){
 const paint=ibisColors[livery]||ibisColors[0],frame=frameMaterial(),body=new Batch(),glass=new Batch();
 const root=new T.Group(),pivot=new T.Group(),rig=new T.Group();
 root.add(pivot);pivot.position.y=1.795;pivot.add(rig);rig.position.y=-1.795;
 belly(body,paint);planes(body,paint);cockpit(body,glass,paint);
 const fans=sides.map(s=>ringFan(s,paint,frame,rig)),wheels=gear(paint,frame,rig);
 const shell=skin(body,rig,frame),window=skin(glass,rig,glassShader(),false);
 const seated=pilot(paint,frame,rig),panel=instruments(rig),decal=markings(paint,rig);
 const strobe=skin((()=>{
    let b=new Batch();ellipse(b,0,3.579,.438,.082,.082,.082,port,8,4);
    for(let s of sides)ellipse(b,s*2.386,3.48,4.878,.071,.061,.103,bright,7,4);
    return b
 })(),rig,new T.MeshBasicMaterial({vertexColors:true}),false);
 // Avoid reallocating resources when switching from the runway to the sky.
 function update(s,t){
    const high=s.gear??1;
    let a=s.a||0,rpm=s.rpm||0;
    root.position.set(s.x,s.y,s.z);root.rotation.y=-a;
    pivot.rotation.set(s.pitch||0,0,s.bank||0,'ZXY');
    let tilt=s.tilt||0;
    fans.forEach(f=>f(tilt,s.spin||0,rpm));wheels(high,s.wheel||0);
    window.visible=seated.visible=!s.cabin;
    if(s.parked)seated.visible=false;
    decal.visible=!s.cabin;
    panel(s,t);
    strobe.visible=(t*1.062)%1<.091||abs((t*1.062)%1-.243)<.047;
    return root
 }
 function dispose(){
   const mats=new Set();
   root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)mats.add(o.material)});
   for(let m of mats){m.map?.dispose();m.dispose()}
   root.removeFromParent()
 }
 return {root,pivot,rig,shell,update,dispose,paint}
}
