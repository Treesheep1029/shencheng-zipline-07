import * as T from 'three';
import {ink,plum,cream,oldGold,ivory,red,oak,linen,light,dial,paper,metal,glass,tile,groove,tau,shade} from './setwork';
import {makeCar} from './vehicles';
import {catalog,paints} from './motors';
import {enamel,privacy} from './lacquer';
import {booth} from './broadcastDesk';
const {PI,sin,cos,abs,exp,min,max}=Math;
const iron=0x37485f,fleck=0x97a7bd,gun=0x25283c,deep=0x151c36,paint=0xe84a31,blue=0x035869,sun=0xffac34,mint=0x71fbf0,ice=0xc1edff,lead=0x504655,chartreuse=0xbded5d;
// Keep a single parked amphibian between visits. The road and booth shaders
// differ, but the panel meshes need rebuilding only for another body colour.
const parked=new WeakMap();
function retire(root){
    root.traverse(o=>{if(o.userData.privatePanel)o.geometry.dispose()})
}
function chassis(k,g){
 let s=g.book.save,co=paints[s.paints[9]]?.[1]||catalog[9].paint;
 let old=parked.get(g);
 parked.delete(g);
 if(old&&old.color!==co){retire(old.root);old=null}
 const root=old?.root||makeCar(9,co,s.wraps[9]);
 root.position.set(0,0,0);root.rotation.set(0,0,0);root.scale.setScalar(1);
 root.userData.dress(s.wraps[9]);root.userData.amphibious(0);
 const materials=[];
 k.clean(()=>{
    root.removeFromParent();
    for(let [o,raw] of materials)o.material=raw;
    if(parked.has(g))retire(root);else parked.set(g,{root,color:co})
 });
 root.traverse(o=>{
    if(!o.isMesh)return;
    let raw=o.material;materials.push([o,raw]);
    if(raw.userData.livery){let {color,model,wrap}=raw.userData.livery;o.material=k.own(enamel(color,model,wrap,true))}
    else if(raw.userData.inkRole==='glassCar')o.material=privacy();
    else if(raw.isMeshLambertMaterial||raw.isMeshPhongMaterial){
      o.material=k.own(new T.MeshPhongMaterial({color:raw.color,vertexColors:true,specular:0x8fbef5,side:T.DoubleSide,shininess:51}))
    }
    if(o.material.transparent)o.renderOrder=3
 });
 return root
}
function drawings(k,print){
 const {at,box,pad,glow,cable,rod,cyl,ring,egg,dark,lamp,wall,r}=k;
 const {board,sign}=print;
 function wrench(x,y,z,s,yaw=0,roll=0){
   at(x,y,z,yaw,()=>{
      rod([0,-s*.449,0],[0,s*.411,0],s*.066,s*.067,fleck,metal,6);
      box(0,0,.06*s,.066*s,.531*s,.026*s,iron);
      ring(0,-.49*s,0,.095*s,.039*s,fleck,metal);
      ring(0,.478*s,0,.128*s,.042*s,fleck,metal,0,0,4.261,2.59)
   },0,roll)
 }
 function hazard(x,y,z,w,height,d,angle=0,tilt=0){
   at(x,y,z,angle,()=>{
      box(0,0,0,w,height,d,gun,metal);
      let n=Math.floor(w/(height*1.871));
      for(let i=0;i<n;i++)box((i+.5-n*.5)*w/n,0,d*.51,w/n*.446,height*1.06,.007,sun,0,0,0,-.57)
   },tilt)
 }
 function stack(x,z,n){
   for(let j=0;j<n;j++){
      let y=j*.289+.14,f=.064*r();
      cyl(x+f,y,z,.269,.393,.393,ink,groove,28);
      for(let h of [-1,1])ring(x+f,y+h*.081,z,.321,.067,0x292539,groove,0,-PI/2);
      cyl(x+f,y+.099,z,.043,.225,.235,lead,metal);
      for(let a=0;a<7;a++)box(x+f,y+.13,z,.457,.021,.024,fleck,metal,a*PI/7);
      cyl(x+f,y+.149,z,.032,.073,.073,ink,metal)
   }
   dark(x,z,.693,.63,.77);wall(x,z,.757,.757)
 }
 function tank(x,y,z,h,rad,c){
    cyl(x,y+h*.4,z,h*.79,rad,rad,c,metal,19);
    egg(x,y+h*.795,z,rad,.92*rad,rad,c,metal);
    cyl(x,y+h*.869,z,.14,.066,.05,gun,metal);
    ring(x,y+h*.449,z,rad,.019,cream,0,0,PI/2);
    ring(x,y+h*.483,z,rad,.026,gun,0,0,PI/2);
    ring(x,y+h*.927,z,.061,.014,paint,metal,0,PI/2);
    rod([x-.09,y+h*.9,z],[x+.107,y+h*.9,z],.018,.018,oldGold,metal);
    egg(x+.106,y+h*.926,z,.063,.063,.027,ink);
    egg(x+.106,y+h*.926,z+.023,.056,.056,.012,cream);
    box(x+.105,y+h*.936,z+.035,.009,.061,.011,paint,0,0,0,.54)
 }
 function shelf(x,z,width,yaw=0,col=blue){
    at(x,0,z,yaw,()=>{
       for(let s of [-1,1]){
          for(let t of [-1,1])box(s*width*.5,1.28,t*.262,.067,2.517,.066,col,metal);
          box(s*width*.5,1.41,0,.052,.046,.539,iron)
       }
       wall(0,0,width+.081,.62,2.47);dark(0,0,width*.763,.511,.7);
       for(let j=0;j<5;j++){
          let y=.127+j*.535;
          box(0,y,0,width,.07,.587,iron,metal);
          box(0,y,.282,width,.066,.035,col);
          let n=0;
          for(let i=-width*.48;i<width*.455;){
             let w=.144+.424*r(),h=.174+.21*r();
             if(i+w>width*.481)break;
             if(w<.244||j===2){
                cyl(i+w*.5,y+.035+h*.5,.071,h,w*.383,w*.383,[red,cream,blue,sun][n%4],metal);
                cyl(i+w*.5,y+h+.035,.071,.027,w*.398,w*.402,ink);
                cyl(i+w*.5,y+.039+h*.44,.071,h*.21,w*.398,w*.398,j===2?cream:ink)
             }else{
                let tone=[0xbf804b,blue,paint,0xa88665,gun,0xa57f6c][Math.floor(r()*6)];
                box(i+w*.5,y+.042+h*.5,.016,w,h,.463,tone,paper);
                box(i+w*.5,y+.052+h*.51,.239,w*.293,h*.56,.027,ivory,paper);
                box(i+w*.5,y+.039+h,.016,w*.151,.009,.441,oldGold,paper)
             }
             i+=w+.041;n++
          }
       }
    })
 }
 function vent(x,y,z){
    const arms=new T.Group();k.addMesh(arms,x,y,z+.076);
    const m=k.own(new T.MeshPhongMaterial({color:0x7b8ca3,specular:0xafe1e6,shininess:25}));
    let vane=k.own(new T.BoxGeometry(.437,.191,.043));
    for(let i=0;i<5;i++){
       let a=i*tau/5,blade=new T.Mesh(vane,m);
       blade.position.set(.257*cos(a),.257*sin(a),0);blade.rotation.set(.32,.053,a+.2,'ZXY');arms.add(blade)
    }
    k.animate(t=>arms.rotation.z=-t*2.17);
    box(x,y,z-.045,1.27,1.27,.132,iron,metal);
    egg(x,y,z,.538,.538,.058,ink);
    ring(x,y,z+.064,.546,.05,gun,metal);
    ring(x,y,z+.094,.559,.014,mint,light);
    for(let i=0;i<5;i++)ring(x,y,z+.169,.099*(i+1),.006,lead,metal);
    for(let i=0;i<4;i++)box(x,y,z+.171,1.04,.016,.02,gun,metal,0,0,i*PI*.25);
    egg(x,y,z+.197,.104,.104,.039,red,metal)
 }
 function plaque(x,y,z,w,h,a=0){
    return sign(x,y,z,w,h,(p,W,H)=>{
       p.fillStyle='#0c464f';p.fillRect(0,0,W,H);
       p.strokeStyle='#d9feff4a';p.lineWidth=.84;
       for(let i=0;i<=W;i+=17){p.beginPath();p.moveTo(i,0);p.lineTo(i,H);p.stroke()}
       for(let i=0;i<=H;i+=17){p.beginPath();p.moveTo(0,i);p.lineTo(W,i);p.stroke()}
       p.lineWidth=2;p.strokeStyle='#7afcfe';p.strokeRect(12,12,W-24,H-24);
       p.font='bold 29px Helvetica';p.fillStyle='#91fff0';p.fillText('HY–77    水陆两用    B / 07',38,49);
       p.save();p.translate(W*.491,H*.503);p.scale(W/651,H/371);
       function trace(pts,c='#bcf9ee'){
          p.strokeStyle=c;p.beginPath();for(let a of pts)p.lineTo(...a);p.stroke()
       }
       trace([[-242,36],[-261,11],[-240,-8],[-146,-28],[-47,-72],[89,-72],[163,-21],[246,-11],[243,26],[193,39],[-242,36]]);
       trace([[-113,-28],[-38,-63],[24,-63],[24,-28],[-113,-28]]);
       trace([[36,-63],[83,-63],[131,-29],[36,-28],[36,-63]]);
       trace([[-236,5],[-193,-12],[199,-12],[239,18],[147,9],[-236,5]],'#ffd267');
       for(let s of [-1,1])for(let j of [17,30,35]){
          p.beginPath();p.strokeStyle='#d5fadb';p.arc(149*s,28,j,0,tau);p.stroke()
       }
       trace([[-245,67],[-245,92],[245,92],[245,67]]);
       trace([[-244,-14],[-247,-63],[-138,-63]],'#fdba6d');
       p.restore();
       p.font='bold 21px Helvetica';p.fillText('07  •  SEAGULL HYDROSPORT     4820 MM      1 / 20',35,H-27)
    },a,0,0,.87,730)
 }
 return {tank,stack,wrench,hazard,shelf,vent,plaque}
}

export function mechBay(k,f,print,g){
 const {box,pad,at,glow,cable,cyl,rod,ring,egg,lamp,dark,smudge,wall,spot,addMesh,animate,r}=k;
 const {board,sign,poster,snapshot,note}=print;
 const {tank,stack,wrench,hazard,shelf,vent,plaque}=drawings(k,print);
 const {monitor,keyboard,vu,speaker,turntable}=booth(k,f,print,g);
 const {table,cup,plant}=f;
 const s=g.book.save,p=s.evenings[1];
 const scene={fold:s.owned.includes(9)?.94:0,spread:s.owned.includes(9),mode:0,display:0};
 const hubX=-2.15,hubZ=-.394,yaw=-2.61;
 box(0,-.106,0,11.743,.207,8.78,0x556173,tile);
 box(0,2.644,-4.414,12,5.46,.289,0x68909e,groove);
 box(0,.756,-4.218,11.59,1.533,.126,blue,metal);
 box(0,1.562,-4.199,11.63,.144,.123,cream,metal);
 box(0,1.382,-4.152,11.641,.092,.115,paint,metal);
 box(0,4.842,-4.176,11.63,1.422,.146,deep);
 for(let side of [-1,1]){
    box(5.92*side,2.68,0,.309,5.444,8.789,0x577283,groove);
    box(5.731*side,.716,0,.197,1.427,8.617,blue,metal);
    box(5.731*side,1.491,0,.217,.14,8.651,sun,metal);
    box(5.661*side,.071,0,.197,.144,8.661,ink,metal);
    for(let j=0;j<3;j++){
       let z=-4.117+j*4.116;
       box(5.652*side,2.21,z,.254,4.42,.186,iron,metal);
       box(5.54*side,2.21,z,.072,4.419,.231,gun,metal);
       box(5.53*side,.67,z,.11,1.34,.262,iron,metal);
       for(let i=0;i<3;i++)box(5.469*side,.256+i*.413,z,.068,.143,.268,sun,metal);
    }
    box(5.624*side,4.04,0,.228,.406,8.51,iron,metal);
    glow(5.494*side,3.869,0,.042,.041,8.41,mint,2.71);
    for(let i=0;i<3;i++)rod([5.547*side,3.213+i*.176,-4.132],[5.547*side,3.213+i*.176,4.414],.046,.046,[paint,gun,ice][i],metal)
 }
 for(let i=0;i<4;i++){
    let x=-5.43+3.616*i;
    box(x,2.28,-4.104,.153,4.566,.287,iron,metal);
    box(x,2.28,-3.983,.249,4.526,.066,gun,metal)
 }
 for(let z of [-3.84,-1.55,1.854,4.27]){
    box(0,4.43,z,11.691,.307,.226,iron,metal);
    box(0,4.24,z,11.691,.064,.352,gun,metal);
    for(let d of [-1,1])rod([d*5.671,3.08,z],[d*4.38,4.305,z],.077,.077,gun,metal,5);
    for(let side of [-1,1]){
       let x=side*2.624;
       box(x,4.138,z,3.97,.123,.33,lead,metal);
       for(let f of [-1,1])glow(x,4.064,z+f*.108,3.844,.056,.08,side<0?ice:cream,2.35)
    }
 }
 box(0,4.647,-.552,11.752,.146,8.15,0x163047,groove);
 for(let i=-2;i<=2;i++){
    let x=i*2;
    cable([[x-.78,4.16,-3.865],[x-.37,3.893,-3.53],[x+.264,3.681,-3.557],[x+1.167,4.173,-3.84]],.016,ink)
 }
 // The service bay. A low hydraulic scissor lift leaves room to inspect
 // both waterjets and see the four hubs fold in from below.
 at(hubX,0,hubZ,yaw,()=>{
    for(let j=-4;j<=4;j++)wall(0,j*.475,3.643,.554,1.89);
    box(0,.007,0,4.284,.016,5.634,iron,metal);
    dark(0,.01,2.383,3.21,.841,.02);
    for(let side of [-1,1]){
       box(side*2.114,.023,0,.038,.018,5.635,sun);
       box(0,.023,side*2.764,4.28,.02,.076,cream);
       for(let i=-4;i<=4;i++)box(side*1.838,.03,i*.533,.31,.022,.236,sun,metal,.43);
       box(side*.961,.067,0,.727,.11,4.168,deep,metal);
       for(let f of [-1,1]){
          let x=side*.92+f*.143;
          rod([x,.113,-1.761],[x,.403,1.731],.054,.056,paint,metal,6);
          rod([x,.127,1.741],[x,.382,-1.767],.049,.049,paint,metal,6)
       }
       box(side*.954,.396,0,.651,.139,4.337,gun,metal);
       box(side*.96,.48,0,.648,.048,4.372,lead,metal);
       hazard(side*.96,.41,2.188,.688,.068,.013);
       for(let f of [-1,1]){
          cyl(side*.731,.499,f*1.321,.095,.146,.129,ink,metal);
          glow(side*1.281,.395,f*1.056,.017,.029,1.676,mint,1.634);
          cyl(side*.974,.215,f*1.734,.265,.061,.048,fleck,metal)
       }
    }
 });
 let car=chassis(k,g);addMesh(car,hubX,.518,hubZ,yaw);scene.car=car;
 // Under a clear inspection window are the two original mementos.
 const carPoint=(x,y,z)=>new T.Vector3(x,y,z).applyAxisAngle(new T.Vector3(0,1,0),yaw).add(car.position).toArray();
 at(hubX,.518,hubZ,yaw,()=>{
    at(1.072,.407,-.486,PI/2,()=>{
       box(0,0,0,.344,.226,.036,paint,metal);
       const art=sign(0,0,.022,.319,.204,(c,W,H)=>{
          c.fillStyle='#c74c30';c.fillRect(0,0,W,H);
          c.save();c.scale(W/319,H/204);c.translate(174,108);c.rotate(-.137);
          c.fillStyle='#f9cab0';
          c.beginPath();c.ellipse(-1,13,44,48,.071,0,tau);c.fill();
          for(let [x,y,dx,dy,a] of [[-58,1,12,28,-.731],[-32,-47,9,28,-.22],[-8,-56,11,34,-.1],[16,-52,10,29,.167],[37,-41,8,22,.37]]){
              c.beginPath();c.ellipse(x,y,dx,dy,a,0,tau);c.fill()
          }
          c.restore();
          for(let i=0;i<780;i++){
             c.fillStyle=i%3?'#c4462f8d':'#f8c3a721';
             c.fillRect(W*r(),H*r(),W*.009*r(),H*.021*r())
          }
          c.font='italic 800 40px Helvetica';c.fillStyle='#fce8ca';c.fillText('07',W*.817,H*.898)
       },0,0,0,.827);
       for(let s of [-1,1])for(let f of [-1,1])egg(.142*s,.083*f,.024,.009,.009,.006,ink,metal)
    });
    at(1.029,1.169,1.981,PI/2+.109,()=>{
       sign(0,0,.008,.357,.17,(c,W,H)=>{
          c.fillStyle='#ffe3a1';c.fillRect(0,0,W,H);c.strokeStyle='#b85b44';c.lineWidth=4;c.strokeRect(7,8,W-14,H-16);
          c.fillStyle='#234757';c.font='900 29px Helvetica';c.fillText('申 城 市 轮 渡　 SHENCHENG',28,49);
          c.font='bold 56px sans-serif';c.fillText('外 滩　→　浦 东',27,130,425);
          c.font='bold 30px Helvetica';c.fillStyle='#ad4c38';c.fillText('No. 077  •  19:07',32,192);
          c.strokeStyle='#d45049c6';c.lineWidth=6;c.beginPath();c.arc(389,169,54,0,tau);c.stroke();
          c.font='bold 24px sans-serif';c.fillText('已 检',355,182)
       },0,-.298,-.143,.92);
       box(.001,-.074,.044,.412,.028,.032,ink,metal)
    })
 });
 let last=0;
 animate((t,dt)=>{
    scene.fold=max(0,min(1,scene.fold+(scene.spread?1.409:-1.574)*dt));
    car.userData.update(0,.13+.041*sin(t*1.586),t-last<.86,t,false);
    car.userData.amphibious(scene.fold,t,.13+.041*sin(t*1.586));
    car.children[4].visible=false;
    if(t-last>11.6)last=t
 });
 lamp(-2.211,2.961,.471,4.712,0x6ccdff,1.381);
 lamp(-.114,.297,.363,2.268,mint,.764);
 lamp(-4.178,2.157,-2.306,2.978,0xff4f2f,.94);
 lamp(1.136,3.469,2.31,3.97,0xffb566,.73);
 // Ribbed roller shutter, enamel racing number, scalloped safety edge.
 at(-2.797,0,-4.069,0,()=>{
    box(0,1.716,.136,4.854,3.431,.203,gun,metal);
    for(let j=0;j<23;j++){
       let y=j*.141+.1;
       box(0,y,.25,4.376,.139,.084,j%2?0x275b6d:0x1e525e,metal);
       box(0,y-.057,.298,4.369,.019,.038,iron,metal)
    }
    for(let side of [-1,1]){
       box(2.297*side,1.713,.273,.182,3.42,.284,deep);
       glow(2.308*side,1.75,.445,.062,2.962,.041,side<0?0xff5a3a:mint,2.38)
    }
    board(0,3.413,.369,4.886,.632,'七 号 车 库',0xd43322,ivory,0,0,0,1.38,'S E V E N    /    M O T O R   W O R K S',0,885);
    board(-.161,1.978,.337,2.443,1.527,'07',0x0b3e49,0xffdf9a,0,0,0,.88,'S H E N C H E N G     H Y – 7 7',1,724);
    hazard(0,.129,.323,4.466,.137,.067)
 });
 for(let i=0;i<4;i++)rod([-5.59,3.886+i*.086,-3.705],[5.55,3.886+i*.086,-3.705],.033,.033,[paint,iron,blue,sun][i],metal);
 vent(.612,3.048,-3.901);
 for(let j=0;j<2;j++)tank(.264+j*.398,0,-3.61,1.678,.166,j?blue:paint);
 wall(.478,-3.611,.872,.477);dark(.469,-3.595,.62,.392,.7);
 cable([[.543,1.439,-3.578],[.97,1.346,-3.354],[.938,.241,-3.131],[.53,.039,-2.941],[-.317,.05,-2.943],[-.573,.162,-2.796]],.016,ink);
 k.at(5.521,0,-1.926,-PI/2,()=>{
    shelf(-.392,0,2.777,0,paint);
    board(-.47,2.753,.026,2.394,.429,'水上试航组',0x20354b,ice,0,0,0,1.24,'T E A M    S E V E N')
 });
 k.at(-5.45,0,-1.76,PI/2,()=>{
    shelf(.564,0,2.476,0,gun);
    board(.56,2.812,.074,2.437,.438,'SEA   •   AIR   •   ROAD',0xffa632,ink,0,0,0,1.09);
    poster(-1.932,2.17,.051,1.166,1.836,2,'海上飞燕','7 7   /   R I V E R   R U N',0x573047,0xfebd53)
 });
 stack(-4.849,1.349,3);stack(-4.967,2.173,5);
 stack(-4.181,2.482,2);
 for(let v of [-1,1]){
    box(1.361+v*.131,.016,.229,.041,.019,8.204,cream);
    for(let j=0;j<9;j++)box(1.361+v*.109,.021,-3.27+j*.831,.039,.012,.257,sun)
 }
 dark(-1.146,-3.499,4.151,1.276,.38);dark(-5.378,.024,.915,6.321,.51);

 // Workbench, real analogue test gear and the parts drawers beneath.
 at(3.167,0,-3.644,0,()=>{
    wall(0,0,4.126,.953);
    box(0,1.996,-.327,4.037,2.581,.166,iron,metal);
    for(let row=0;row<13;row++)for(let i=0;i<23;i++){
       let x=-1.764+i*.159;
       if(i>11&&row>3)continue;
       box(x,1.134+row*.132,-.242,.026,.026,.01,deep)
    }
    dark(0,0,2.834,.877,.793);
    for(let j=0;j<3;j++){
       let x=(j-1)*1.323;
       box(x,.497,0,1.301,.866,.841,deep);
       for(let i=0;i<6;i++){
          box(x,.168+i*.134,.451,1.249,.124,.071,j===0?paint:j===1?0x037686:0xab2632,metal);
          box(x,.196+i*.134,.497,.85,.027,.048,ink,metal);
          box(x,.21+i*.134,.514,.848,.02,.048,fleck,metal);
          box(x-.504,.163+i*.134,.496,.126,.067,.01,ivory,paper)
       }
    }
    box(0,.967,.003,4.173,.126,1.025,0xc9895b,oak);
    box(0,.953,.502,4.164,.041,.038,fleck,metal);
    box(0,3.089,-.127,4.09,.184,.697,gun,metal);
    glow(0,2.963,.112,3.97,.053,.103,ice,2.93);
    for(let i=0;i<8;i++)wrench(-1.791+i*.216,2.413-i*.022,-.143,.646-i*.046,0,-.177);
    for(let j=0;j<3;j++){
       let y=1.771+j*.023,x=-1.44+j*.463;
       ring(x,y,-.092,.209-j*.027,.037,ink,linen);
       ring(x,y,-.074,.161-j*.027,.023,j===2?sun:paint);
       box(x,y+.184,-.14,.041,.068,.189,fleck)
    }
    plaque(.978,2.251,-.141,1.867,1.128);
    board(.016,3.452,-.216,2.478,.41,'H Y – 7 7     /     CHECK',deep,mint,0,0,0,1.271);
    monitor(.411,1.045,.134,-.143,.752);
    keyboard(.385,1.041,.369,-.122,.024);
    for(let j=0;j<5;j++){
       let x=.974+j*.197,h=.198+.23*r();
       cyl(x,1.036+h*.5,.116,h,.076,.076,j%2?red:ivory,metal);
       cyl(x,1.051+h,.116,.041,.069,.065,iron,metal);
       cyl(x,1.126,.116,.1,.077,.077,j%2?cream:iron)
    }
    for(let side of [-1,1]){
       let x=-.981+side*.418;
       pad(x,1.255,.117,.751,.427,.427,.042,side===1?deep:paint,metal);
       pad(x,1.321,.319,.633,.239,.03,.021,gun,metal);
       for(let j of [-1,1]){
          egg(x+.137*j,1.329,.347,.102,.102,.021,cream,light,0,0,0,.946);
          ring(x+.137*j,1.33,.351,.107,.012,ink);
          box(x+.126*j,1.337,.368,.007,.137,.011,red,0,0,0,.689*j);
          cyl(x+.16*j,1.474,.167,.071,.051,.043,j===1?paint:ink,metal)
       }
    }
    cable([[-.81,1.517,.153],[-.627,1.523,.427],[-.321,.969,.638],[-.746,.716,.635],[-1.14,.896,.672],[-1.213,1.505,.171]],.013,red);
    cup(1.798,1.035,.371,cream,true);
    wrench(.919,1.057,.343,.447,-.23,PI/2)
 });
 lamp(3.337,2.471,-3.05,3.972,0xffc486,1.317);
 lamp(2.826,1.181,-2.304,1.583,0x37f2ff,.777);
 at(5.061,0,1.972,-PI/2,()=>{
    wall(0,0,2.815,.934);
    box(0,.461,0,2.772,.88,.828,gun,metal);
    box(0,.917,.015,2.787,.087,.866,0xa5603a,oak);
    for(let j=-2;j<=2;j++)box(j*.536,.439,.443,.517,.739,.038,shade(blue,.806+.26*r()),groove);
    turntable(.061,.971,.095,0);speaker(-.937,.967,.02,.494,.876,.237);speaker(1.016,.961,.023,.502,.858,-.287);
    poster(-.117,2.246,-.496,1.159,1.751,1,'回声湾','B A Y   /   F M   9 7 . 4',0x233454,0xffbd59);
    board(.03,3.462,-.418,2.15,.371,'请 勿 关 机',deep,cream,0,0,0,1.376);
    for(let j=0;j<2;j++)for(let a of [-1,1])snapshot(a*.977,2.016+.57*j,-.461,.721,.47,[14,2,3,12][j*2+(a===1?1:0)],0,0,-.037+a*.131)
 });
 lamp(4.128,1.738,1.511,2.997,0xff763e,1.316);
 plant(3.962,0,3.241,.929,paint,true);wall(3.956,3.241,.447,.447);
 lamp(-2.293,3.14,2.522,3.889,0xefdfc2,.89);
 wall(2.617,-1.611,.474,.482);
 dark(2.617,-1.611,.714,.491,.65);
 spot('talk',2.171,1.154,-1.57,1.946,-.477,'修叔','和修叔聊聊','story');
 spot('mix',3.548,1.811,-3.156,3.687,-2.314,'接线台','校准浮筒电路','bolt');
 spot('inspect',-.998,1.644,1.025,.799,1.937,'海燕 77','查看底盘和浮筒','car');
 spot('notes',.711,2.181,-3.697,1.242,-2.487,'试航簿','查看维修进度','book');
 spot('radio',4.671,1.786,1.573,3.698,1.496,'听唱片','选一张唱片','radio');
 spot('album',4.738,2.398,2.99,3.571,2.69,'相片夹','翻看城市相片','camera');
 spot('workshop',-.218,1.237,-1.727,.64,-1.491,'工坊','换车和改装','gear');
 k.finish();
 at(0,0,4.394,PI,()=>{
    box(0,2.41,0,11.842,5.331,.186,iron,groove);
    box(-.647,1.276,.163,1.606,2.632,.182,gun,metal);
    box(-.647,1.291,.26,1.493,2.478,.138,blue,metal);
    box(-.647,1.702,.331,1.062,.693,.058,deep,glass);
    box(-1.242,.993,.339,.164,.047,.107,fleck,metal);
    board(-.647,2.821,.244,1.288,.32,'安 全 出 口',0x135745,cream,0,0,0,1.356,'EXIT');
    plaque(2.023,1.92,.194,2.791,1.648);
    board(-3.389,1.826,.177,2.597,1.116,'凌 波',0xa52d22,ivory,0,0,0,.918,'R I V E R    R A L L Y   /   2 0 0 7');
    glow(0,3.639,.273,11.113,.062,.046,sun,1.959)
 });
 spot('exit',.741,.684,3.853,.665,3.217,'回到街头','离开车库','arrow');
 return {reverse:true,host:[20,2.617,-1.611,2.595],standing:true,hostHeight:1.777,visitor:[1.685,-.18,-.582],spawn:[1.174,2.163,-.137],machine:scene,
   poses:[
      [[2.696,1.756,-1.21],[1.68,1.495,-.184],37,.37],
      [[1.425,1.77,-.803],[2.619,1.64,-1.612],36,.404],
      [[.181,2.078,-2.936],[2.183,1.295,-.815],46,.199],
      [[.444,2.121,.981],[2.661,1.613,-1.612],47,.184],
      [[3.973,1.789,.46],[.32,1.349,-.287],49,.196]
   ],radio:[[2.281,2.143,.276],[4.812,1.447,1.934],48],
   views:[
      [[1.904,2.099,4.806],[hubX+.014,1.144,hubZ+.176],36,'海燕 77','1977 年第一张两栖跑车草图。修叔一直保留着那副圆灯。'],
      [carPoint(.414,.979,3.771),carPoint(0,.576,2.112),52,'双泵推进器','浮筒放下时，轮毂向内翻转。两侧喷口在车尾画出白色的平行线。'],
      [[.875,.736,2.547],[hubX+.819,.94,hubZ+.876],48,'液压升降台','把车子举起来。从下面看，能看到两边收起的轮组和藏在车门下的折叠关节。'],
      [[-4.997,2.683,3.867],[hubX,.987,hubZ],42,'水陆两栖','浮筒打开后，整辆车比原来宽一倍。喷口和支架在水上一起配合转弯。'],
      [carPoint(1.493,.889,-.628),carPoint(1.074,.421,-.486),34,'小小的掌印','亮橙色关节上有一个油漆手印。十年前，阿七在车库里试色时留下的。'],
      [carPoint(1.717,1.421,2.106),carPoint(1.009,1.134,1.988),32,'翼子板','缝里藏着一小片泛黄的票根。外滩，开往浦东。']
   ]}
}
