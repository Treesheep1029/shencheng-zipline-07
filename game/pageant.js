// Floating stage carriages for the festival. All four designs share a
// common gangway and propulsion drums. Origin is the flat traversable deck.
import * as T from 'three';
import {interior,metal,oak,linen,glass,reed,light,shade,paper,tau} from './setwork';
import {mascots} from './lanecourse';
import {U} from './look';
const {PI,sin,cos,abs,max,min,round}=Math;
const ebony=0x15152e,blue=0x1d2740,steel=0x56688b,satin=0xefe3c8,gold=0xffbb52,glint=0xffdb83,brass=0xb1672d,red=0xfb5138,peach=0xff9974,
 leaf=0x149e9d,fire=0xff7629,magenta=0xc1284c,lime=0xbfff9d,plum=0x6a2144,cream=0xffebc9,ivory=0xfffae1;
let mat;
const shapes=new Map();
function stock(){
   if(mat)return mat;
   mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:25,specular:0x302833});
   mat.onBeforeCompile=s=>{
      const names='varying float ink;varying vec3 vObj;\n';
      s.uniforms.fNight=U.fNight;s.uniforms.fTime=U.fTime;
      s.vertexShader=names+'attribute float desk;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         ink=desk;vObj=position;
         if(abs(ink-14.)<.25){
            float u=max(0.,-position.y);
            transformed.x+=.13*u*sin(position.z+fTime*5.4+5.2*u);
            transformed.z+=.32*u+.071*u*u*cos(position.z-fTime*4.+4.1*u);
         }
      `);
      s.vertexShader='uniform float fTime;\n'+s.vertexShader;
      s.fragmentShader=names+'uniform float fNight;uniform float fTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 col=diffuseColor.rgb;
         float rim=pow(1.-max(.0,abs(dot(normalize(normal),normalize(vViewPosition)))),2.9);
         float v=clamp(vObj.y*.085+.22,.0,.29);
         vec3 d=outgoingLight;
         float t=abs(sin(vObj.y*38.+vObj.z*6.));
         d=mix(d,col*(.66+v),.237+.35*fNight)+rim*(col*.28+vec3(.02,.04,.086));
         if(ink==1.)d*=.92+.041*sin(73.*vObj.x+sin(vObj.y+vObj.z*3.14));
         if(ink==3.)d+=rim*.49*vec3(1.,.64,.31)+.19*smoothstep(.97,.99,abs(normal.y));
         if(ink==4.)d=col*(.92+fNight*.61)*(.96+.108*t)+vec3(.09,.032,.01)*rim;
         if(ink==5.)d=col*(.62+.34*fNight)+.43*rim*vec3(.83,.93,1.18);
         if(ink==6.)d=col*(1.+.36*fNight);
         if(ink==8.)d*=.957+.061*sin(47.*vObj.y);
         outgoingLight=d;
         #include <opaque_fragment>
      `)
   };
   mat.customProgramCacheKey=()=> 'lantern-ink-1';
   return mat
}
export function craft(id,build){
   if(!shapes.has(id)){
       const batch=new T.Group(),k=interior(batch);
       build(k);
       let tmp=k.finish(),geo=tmp.geometry.clone();k.dispose();
       shapes.set(id,geo)
   }
   const mesh=new T.Mesh(shapes.get(id),stock());
   mesh.castShadow=mesh.receiveShadow=true;return mesh
}
function pinwheel(k,c){
   const {cyl,at,ring,box,rod,egg,glow}=k;
   cyl(0,0,0,.094,.477,.497,ebony,metal,24);
   ring(0,.037,0,.504,.049,gold,metal,0,PI/2);
   ring(0,.078,0,.376,.014,c.light,light,0,PI/2);
   for(let n=0;n<12;n++)at(0,0,0,n*PI/6,()=>{
       box(0,.061,.29,.059,.025,.37,n%2?brass:c.main,metal,.13);
       glow(0,.087,.412,.048,.008,.096,c.light,1.39,.21);
       rod([-.044,.076,.121],[.051,.056,.393],.031,.006,glint)
   });
   cyl(0,.061,0,.076,.167,.148,gold,metal,12);
   egg(0,.081,0,.128,.065,.128,c.accent,light);
   ring(0,.118,0,.111,.012,0xffefba,metal,0,PI/2)
}
function baseplate(k,c){
   const {box,pad,cyl,at,egg,rod,glow,cable,ring}=k;
   // Beam, satin-wrapped skirt and an inverted illuminated city below.
   pad(0,-1.466,.14,2.842,1.078,7.31,.264,ebony,metal);
   pad(0,-1.066,-.154,3.361,1.22,8.09,.24,c.base);
   pad(0,-.562,-.166,3.836,.842,8.48,.169,c.main,linen);
   box(0,-.233,-.206,4.026,.218,8.62,brass,metal);
   box(0,-.133,-.2,4.084,.102,8.68,gold,metal);
   box(0,-.069,-.2,4.062,.113,8.727,blue);
   for(let a of [-1,1]){
      let x=a*1.681;
      for(let j=0;j<6;j++){
         let z=-3.61+j*1.39;
         pad(x,-1.107,z,.272,.762,1.344,.067,ebony,metal);
         glow(x+a*.151,-1.156,z,.016,.475,1.047,c.light,1.23);
         for(let i=-1;i<=1;i++)box(x+.166*a,-1.153,z+i*.239,.033,.581,.031,c.base);
         box(x,-1.525,z,.391,.086,1.31,gold,metal);
         for(let q of [-1,1])box(x+.188*a,-1.533,z+.574*q,.033,.151,.087,cream);
         // Layered scalloped edge in the shape of a row of clouds.
         egg(1.894*a,-.593,z,.116,.429,.656,c.base,reed);
         for(let row of [0,1]){
           at(1.981*a,-.529,z,PI*.5,()=>{
              ring(0,0,0,.321-row*.082,.016,row?c.light:glint,row?light:metal,0,0,PI,PI);
              for(let s of [-1,1])
               ring(.436*s,0,0,.12+row*.076,.015,row?c.light:glint,row?light:metal,0,0,PI)
           })
         }
         egg(1.987*a,-.675,z,.036,.067,.067,gold,metal)
      }
      for(let y of [-.923,-.289])glow(1.94*a,y,-.182,.041,.037,8.42,c.light,1.47);
      // Four fan pods with dark metal keels.
      for(let n of [-1,1]){
         const z=n*2.837;
         pad(1.529*a,-1.65,z,1.107,1.098,1.412,.184,blue,metal);
         for(let j of [0,1,2])box(a*1.87,-1.993+j*.222,z,.56,.078,1.332,gold,metal);
         for(let i of [-1,1])glow(1.539*a,-2.223,z+i*.34,.49,.061,.334,c.light,2.41);
         cyl(1.704*a,-2.258,z,.092,.491,.512,c.base,metal,15);
         ring(1.704*a,-2.31,z,.408,.044,c.light,light,0,PI/2);
         cyl(1.704*a,-2.342,z,.065,.364,.372,c.light,light,16,2.28)
      }
   }
   pad(0,-1.39,3.99,2.25,1.401,.326,.104,ebony,metal);
   box(0,-1.26,4.154,1.998,.875,.044,c.base);
   for(let a of [-1,1]){
      box(0,-1.26+a*.421,4.181,2.105,.049,.04,gold,metal);
      box(a*.977,-1.26,4.175,.076,.842,.052,gold,metal);
      glow(a*1.449,-1.061,4.042,.532,.14,.19,c.main,2.36);
      glow(a*1.449,-1.36,4.043,.542,.069,.166,c.light,2.13);
   }
   // Articulated prow and the lamp underneath the moving puppet.
   pad(0,-.82,-4.151,3.118,1.477,1.66,.269,c.base,metal);
   pad(0,-.644,-4.515,2.93,.897,1.371,.178,blue,glass);
   for(let j=-1;j<=1;j++){
      box(j*.82,-.593,-5.21,.743,.54,.031,0x293951,glass);
      glow(j*.82,-.384,-5.235,.725,.064,.037,c.accent,.78)
   }
   for(let s of [-1,1]){
      pad(1.37*s,-1.188,-4.766,.709,.471,1,.145,gold,metal);
      egg(1.38*s,-1.192,-5.231,.26,.141,.121,0xffefa8,light,0,0,0,2.29)
   }
   // Exact walking surface at y=0.
   for(let j=-11;j<=11;j++){
      box(.155*j,-.022,-.195,.15,.041,8.421,j%2?0x803f37:0x713238,oak)
   }
   for(let s of [-1,1]){
      box(s*1.885,-.025,-.195,.169,.043,8.475,c.base);
      glow(s*1.897,.007,-.207,.051,.009,8.437,c.light,1.23);
      for(let j=0;j<=16;j++)box(s*1.686,.008,3.755-j*.481,.078,.014,.106,gold,metal);
      for(let row of [0,1])box(s*(1.582-row*.067),.009,.017,.027,.009,7.257,glint,metal);
      for(let z of [-3.66,3.66])box(s*.781,.009,z,1.631,.01,.048,glint,metal)
   }
   cyl(0,.014,.1,.014,1.18,1.18,c.base,linen,38);
   for(let r of [1.283,1.18,.934,.31])ring(0,.029,.1,r,.018,r<1?c.light:gold,r<1?paper:metal,0,PI*.5);
   for(let j=0;j<8;j++)at(0,.031,.1,j*PI*.25,()=>{
      for(let s of [-1,1]){
         box(s*.109,0,.621,.038,.014,.575,c.main,paper,-s*.376);
         box(s*.29,.002,.956,.013,.009,.166,ivory,paper,s*.32)
      }
      glow(0,0,.584,.066,.015,.34,c.light,.931)
   });
   for(let s of [-1,1]){
      for(let j=0;j<5;j++){
         let z=j*1.741-3.54;
         box(s*1.946,.154,z,.156,.359,.156,c.base);
         box(s*1.946,.323,z,.181,.074,.181,gold,metal);
         egg(s*1.946,.431,z,.099,.131,.099,c.light,light);
         if(j<4)box(s*1.957,.221,z+.871,.069,.086,1.701,c.main,metal)
      }
      for(let j=0;j<3;j++){
         let y=-.95-j*.31;
         rod([1.311*s,y,4.057],[1.493*s,y-.81,4.283],.088,.125,c.accent,14,6)
      }
   }
}

function mask(k,c,kind){
 const {egg,rod,cyl,ring,at,cable,pad,box,glow}=k;
 const lion=kind===0,bunny=kind===1,carp=kind===2,beast=kind===3;
 let white=bunny?ivory:lion?0xfff3ce:carp?0xffca6a:0xaaf2ed;
 let fur=bunny?0xfff5ed:c.main,face=bunny?0xffdfd6:beast?0x35b699:c.main;
 egg(0,.06,.032,1.186,.942,.845,c.base);
 egg(0,.09,-.219,1.115,.927,.826,fur,paper);
 egg(0,-.282,-.47,.964,.556,.64,face);
 egg(0,-.513,-.34,.919,.356,.69,white,reed);
 for(let side of [-1,1]){
    const s=side;
    if(bunny){
       at(s*.47,.645,.051,-.1*s,()=>{
          egg(0,.639,0,.287,1.056,.247,white,paper);
          egg(0,.704,-.098,.186,.813,.184,0xff9aab,paper);
          egg(-.044*s,.873,-.183,.071,.519,.114,0xffc5c0,paper);
          for(let j=0;j<3;j++)ring(0,.1+.075*j,0,.243,.036,j===1?c.main:gold,metal,0,PI*.5)
       },.226,-s*.248);
       for(let i=0;i<3;i++)egg(s*(.969+.07*i),-.3+.13*i,-.413,.221,.133,.162,white);
       egg(s*.785,-.296,-.952,.192,.087,.037,0xff8271,paper);
       for(let i=0;i<2;i++)rod([s*.817,-.303+i*.02,-.986],[s*1.162,-.38+i*.152,-.9],.013,.006,0x883647);
       ring(s*1.046,-.513,-.13,.164,.024,glint,metal);
       egg(s*1.046,-.678,-.128,.068,.106,.066,c.light,light);
    }else if(carp){
       egg(s*.783,-.212,-.32,.459,.51,.594,0xffa646,paper);
       for(let j=0;j<6;j++){
          const px=s*(1.241-.086*j),u=.565-j*.163;
          egg(px,.256-j*.037,.39,.249,.41,.866,shade(j%2?0xff7743:0xffb54e,1.18),paper,s*.588-j*s*.072,.321-j*.135,.263*s);
          rod([s*1.068,-.051,.034],[px+s*.4,u,.949],.042,.012,gold,metal)
       }
       for(let i=0;i<4;i++){
          at(s*1.148,-.326+i*.181,.01,PI*.5,()=>{
            ring(0,0,0,.131,.023,i%2?cream:gold,paper,0,0,PI*1.32,-PI*.14)
          })
       }
       cable([[s*.151,-.285,-1.124],[s*.662,-.327,-1.31],[s*1.168,-.652,-.908],[s*1.283,-.86,-.455]],.029,gold,metal)
    }else{
       // Curls, ears, and mirrored cloud eyebrows on the hand-painted mask.
       for(let i=0;i<10;i++){
          const a=i*.292-.994;
          let x=s*1.043*cos(a),y=.875*sin(a);
          egg(x,y,.009,.296,.29,.267,i%3?white:gold,i%2?paper:0);
          egg(x,y,-.163,.192,.191,.146,i%2?c.main:c.accent,paper);
          ring(x,y,-.316,.092,.033,glint,metal);
          egg(x,y,-.314,.055,.059,.04,white,light)
       }
       egg(s*.916,.653,-.037,.385,.469,.188,c.main,paper,0,0,-s*.65);
       egg(s*.969,.696,-.153,.25,.338,.138,c.base,linen,0,0,-s*.59);
       egg(s*.987,.732,-.249,.156,.225,.065,c.accent,paper,0,0,-s*.59);
       const horn=beast?1.777:1.231;
       let end=[s*(beast?.94:.716),horn,.134];
       rod([s*.511,.686,-.017],end,.158,.038,gold,metal,11);
       if(beast){
          rod([s*.722,1.199,.086],[s*1.26,1.523,.194],.094,.019,glint,metal,9);
          rod([s*.851,1.381,.106],[s*.654,1.691,.28],.071,.025,glint,metal,8)
       }
       egg(...end,.057,.093,.058,cream,light);
       for(let j=0;j<6;j++)egg(s*(.137+j*.147),.566+.239*sin(j*.476),-.935+.036*j,.147,.116,.123,white,reed);
       cable([[s*.096,.453,-1.047],[s*.416,.691,-1.014],[s*.819,.686,-.934],[s*1.041,.543,-.844]],.033,c.base,0,3.4);
       for(let j=0;j<5;j++){
          let x=s*(.137+.137*j),h=.61-.06*j;
          cable([[x,-.516,-1.006],[x+.064*s,-.71,-.827],[x+.124*s,-.486-h,-.664]],.062,white,reed,2)
       }
    }
    let x=s*(carp?.683:bunny?.493:.59);
    let y=carp?.09:bunny?.012:.175;
    const z=carp?-.831:bunny?-.959:-.914;
    let r=bunny?.147:carp?.274:.331;
    at(x,y,z,s*-.292,()=>{
       if(!bunny){
          egg(0,0,0,r*1.32,r*1.29,.137,c.base,metal);
          ring(0,0,-.047,r*1.198,.055,gold,metal);
          ring(0,0,-.096,r*1.014,.048,white,paper)
       }
       let h=bunny?1.31:1;
       egg(0,0,-.121,r,r*h,.136,bunny?0x53334c:ivory,paper);
       egg(-.013*s,0,-.199,r*.721,r*h*.77,.087,ebony);
       egg(-.058*s,.061,-.274,r*.28,r*.283,.023,ivory,light);
       egg(.036*s,-.053,-.279,r*.152,r*.138,.014,0xb7ffef,light)
    });
    if(beast||lion){
       egg(.23*s,-.371,-.978,.308,.229,.186,white);
       cable([[s*.129,-.224,-1.289],[s*.423,-.313,-1.302],[s*.816,-.39,-1.194],[s*1.27,-.213,-.99],[s*1.292,-.065,-.759]],.034,glint,metal,3.9);
       for(let j=0;j<3;j++)egg(s*(.231+j*.066),-.369-.012*j,-1.155,.018,.018,.023,brass)
    }
 }
 if(bunny){
    egg(0,-.201,-1.105,.082,.054,.054,0xd95f6d);
    for(let s of [-1,1])cable([[0,-.235,-1.086],[.083*s,-.307,-1.075],[.171*s,-.265,-1.053]],.015,plum);
    ring(0,.656,-.9,.154,.031,gold,metal,0,0,PI*1.468,-PI*.153);
    egg(.116,.724,-.957,.044,.044,.032,c.light,light)
 }else if(carp){
    for(let j=0;j<=6;j++)egg(0,.963,.6-j*.21,.118,.447-.026*j,.215,j%2?red:gold,paper,0,.719);
    egg(0,-.258,-1.064,.249,.244,.072,c.base);
    ring(0,-.258,-1.126,.191,.078,0xeb3c2b,paper)
 }else{
    egg(0,-.156,-1.168,.31,.166,.136,c.base,metal);
    for(let s of [-1,1])egg(s*.134,-.171,-1.278,.084,.043,.058,ebony);
    egg(0,.884,-.529,.309,.35,.241,red,paper);
    ring(0,.871,-.738,.197,.031,gold,metal);
    egg(0,.873,-.79,.128,.129,.045,c.accent,light);
    for(let j=0;j<5;j++)egg(-.457+j*.218,-.562,-1.062,.115,.066,.08,ivory)
 }
 // Concentric rosette on the reverse faces the passenger on the deck.
 ring(0,0,.788,.494,.081,c.main,paper);ring(0,0,.826,.374,.072,gold,metal);
 egg(0,0,.821,.27,.27,.055,c.light,light);
 for(let j=0;j<9;j++){
    let a=j*tau/9;
    egg(.707*cos(a),.621*sin(a),.562,.154,.139,.075,j%2?gold:cream,metal)
 }
}
function streamer(k,c){
  const {ring,cyl,rod,egg,box}=k;
  rod([0,0,0],[0,-.246,0],.022,.022,ebony);
  egg(0,-.51,0,.241,.364,.246,c.light,paper);
  for(let j=-3;j<=3;j++){
     let a=.314*j;
     ring(0,-.51+.357*sin(a),0,.236*cos(a),.011,j%3===0?glint:c.main,metal,0,PI/2)
  }
  for(let j of [-.829,-.193])cyl(0,j,0,.075,.124,.124,gold,metal,9);
  cyl(0,-.986,0,.329,.054,.081,c.main,14,7)
}

const badges=[];
function seal(i,c){
   if(!badges[i]){
      const cv=document.createElement('canvas'),b=cv.getContext('2d');cv.width=512;cv.height=200;
      b.fillStyle='#fff5cf';b.textBaseline='middle';b.textAlign='center';b.font='900 118px sans-serif';b.fillText(c.name,256,86);
      b.font='800 26px sans-serif';b.fillText('SHANGHAI    /    '+c.line+'    /    0'+(i+1),256,169);
      for(let side of [-1,1]){
         b.save();b.translate(256+side*185,87);b.rotate(PI/4);b.strokeStyle=c.css;b.lineWidth=7;b.strokeRect(-24,-24,48,48);b.fillRect(-11,-11,22,22);b.restore()
      }
      const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
      badges[i]=new T.Mesh(new T.PlaneGeometry(1.92,.746),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
   }
   return badges[i].clone()
}
export function carriage(i){
   const c=mascots[i],root=new T.Group(),detailed=new T.Group();root.add(detailed);
   let add=(mesh,x=0,y=0,z=0)=>{mesh.position.set(x,y,z);detailed.add(mesh);return mesh};
   add(craft('deck'+i,k=>baseplate(k,c)));
   const face=add(craft('mask'+i,k=>mask(k,c,i)),0,.374,-4.677);
   const sealArt=add(seal(i,c),0,-1.27,4.204);
   const fans=[],fringe=[];
   for(let s of [-1,1]){
      for(let j of [-1,1]){
         let fan=add(craft('motor'+i,k=>pinwheel(k,c)),s*2.107,-1.669,2.834*j);
         fan.rotation.z=-s*PI/2;fans.push(fan)
      }
      for(let j=-1;j<=1;j++){
         let lamp=add(craft('lantern'+i,k=>streamer(k,c)),s*1.998,-.642,1.49*j);
         fringe.push(lamp)
      }
   }
   const proxy=craft('basic'+i,k=>{
       k.box(0,-.652,0,3.9,1.31,8.038,c.main,paper);
       k.box(0,-1.451,0,3.26,.88,7.672,c.base);
       k.glow(0,-.146,0,4.06,.073,8.299,c.light);
       k.egg(0,.247,-4.27,1.212,1.229,1.128,c.light,paper)
   });
   root.add(proxy);
   function pose(p,t,d=0){
      root.position.set(p.x,p.y,p.z);
      root.rotation.set(0,-p.a,0,'YXZ');
      proxy.visible=d>137;detailed.visible=!proxy.visible;
      if(proxy.visible)return;
      let bank=Math.max(-.133,Math.min(.133,p.turn*1.81));
      face.position.y=.367+.109*sin(t*3+i);
      face.rotation.set(p.grade*.472+.114*sin(t*3+.461),.188*cos(1.9*t+.11*i)-bank*1.63,.083*sin(1.38*t)-bank,'YXZ');
      for(let j=0;j<fans.length;j++)fans[j].rotation.y=t*(3.699+.315*(p.speed||0))*(j%2?1:-1);
      for(let j=0;j<fringe.length;j++)fringe[j].rotation.set(-.309+.205*cos(t*3.75+j*.418),0,.119*cos(t*3.168+j*.244)-bank*2.41)
   }
   function info(){let n=0;detailed.traverse(o=>{if(o.geometry)n+=o.geometry.index?.count/3||0});return n}
   return {root,face,detailed,pose,info}
}
export function paperFace(i){return craft('mask'+i,k=>mask(k,mascots[i],i))}
