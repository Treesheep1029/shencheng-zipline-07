import * as T from 'three';
import {halo,cyl} from './atelier';
import {Batch,lit,flat} from './scenery';
const {PI,sin,cos}=Math;
const ink=0x151125,metal=0x68566b,black=0x282238,white=0xffeccc,rose=0xd64433,brass=0xb47333,shine=0xffcc6a,aqua=0x8df7e4;
// The removable deck is also the title object in the listening room.
export function takebox(){
 const root=new T.Group(),b=new Batch(),l=new Batch(),wheels=[],sliders=[];
 const top=streetprint(),screen=new T.Mesh(new T.PlaneGeometry(.497,.246),new T.MeshBasicMaterial({map:top}));
 b.box(0,.041,0,.534,.081,.292,ink);
 b.box(0,.077,0,.518,.031,.281,brass);
 b.box(0,.084,0,.515,.039,.278,black);
 for(let j of [1,-1]){
    b.box(.266*j,.061,0,.023,.118,.297,0x8a4633);
    b.box(.266*j,.121,0,.021,.004,.296,0xc97143);
    b.box(.255*j,.109,0,.003,.008,.296,shine);
    b.box(.251*j,.068,.148,.008,.096,.009,brass)
 }
 screen.rotation.x=-PI/2;screen.position.y=.1044;root.add(screen);
 b.box(-.076,.107,-.018,.294,.01,.148,0x421526);
 b.box(-.076,.115,-.018,.29,.009,.143,rose);
 b.box(-.076,.121,-.004,.252,.006,.096,cream());
 b.box(-.076,.125,-.004,.213,.009,.073,ink);
 const tape=caption();tape.rotation.x=-PI/2;tape.position.set(-.076,.1201,-.069);
 root.add(tape);
 for(let s of [1,-1]){
    const x=s*.074-.076;
    cyl(b,x,.129,-.005,.003,.035,metal,32);
    const d=new Batch();
    cyl(d,0,0,0,.006,.031,0x251a29,36);
    for(let k=0;k<4;k++)halo(d,0,.0063,0,.021+.0027*k,.00049,metal,35,'y');
    cyl(d,0,.007,0,.003,.021,white,32);
    cyl(d,0,.01,0,.004,.013,black,24);
    for(let k=0;k<6;k++){
       let a=k*Math.PI/3;
       cyl(d,.013*cos(a),.015,.013*sin(a),.0023,.0038,white,8)
    }
    cyl(d,0,.015,0,.0023,.0041,brass,12);
    let w=d.mesh(flat,false);w.position.set(x,.133,-.005);root.add(w);wheels.push(w);
    for(let z of [-.079,.046]){
       cyl(l,s*.134-.076,.119,z,.002,.00356,white,9);
       l.box(s*.134-.076,.1211,z,.004,.001,.001,ink)
    }
 }
 for(let i=0;i<12;i++)l.box(-.102+.0049*i,.132,.014,.00114,.001,i%4?.004:.01,white);
 b.box(-.076,.131,-.012,.065,.002,.031,metal);
 l.box(-.076,.1321,-.014,.059,.001,.015,0x130f1d);
 l.box(-.076,.1332,-.013,.003,.001,.013,rose);
 l.box(-.198,.125,-.005,.008,.001,.056,rose);l.box(.044,.125,-.005,.01,.001,.054,rose);
 for(let i=0;i<7;i++){
    let x=-.195+i*.039,y=i===1?.111:.119;
    b.box(x,y,.097,.036,.024,.041,i===0?rose:i===1?brass:metal);
    let k=i===0?rose:i===1?shine:white;
    if(i===0)cyl(l,x,y+.0123,.097,.003,.007,white,14);
    else if(i===2||i===3||i===1){
       let sign=i===2?-1:1;
       for(let j=0;j<(i===1?1:2);j++){
           const a=x+(i===1?0:j?.006:-.006);
           l.face([a-.004*sign,y+.013,.103],[a+.005*sign,y+.013,.096],[a-.004*sign,y+.013,.089],null,k)
       }
    }else if(i===4)l.box(x,y+.013,.097,.012,.002,.012,k);
    else for(let d of [-1,1])l.box(x+d*.004,y+.013,.097,.004,.002,.013,k)
 }
 const k0=.154;
 for(let k=0;k<2;k++){
    let x=k0+(k-.5)*.064;
    for(let j=0;j<12;j++){
       l.box(x-.022+.004*j,.106,.028,.002,.002,j%4?.0021:.0044,j>8?rose:aqua)
    }
    cyl(b,x,.105,.067,.024,.027,metal,22);
    cyl(b,x,.128,.067,.003,.025,ink,24);
    halo(l,x,.132,.067,.0217,.00082,shine,24,'y');
    l.box(x,.133,.054,.0031,.002,.014,white);
    for(let j=0;j<13;j++){
       let t=new T.Mesh(new T.BoxGeometry(.004,.0026,.006),new T.MeshBasicMaterial({color:j>=10?rose:j>=8?shine:aqua}));
       t.position.set(.109+j*.008,.107,.007+k*.011);root.add(t);
       sliders.push({m:t,i:j,row:k})
    }
 }
 l.box(-.236,.107,.011,.004,.003,.183,rose);
 for(let i=0;i<4;i++)cyl(l,-.235,.107,-.103+i*.008,.002,.00232,i===0?aqua:shine,8);
 for(let i=0;i<4;i++)b.box(-.11+i*.073,.049,.145,.039,.007,.003,brass);
 const body=b.mesh(lit,true),glint=l.mesh(flat,false);root.add(body,glint);
 function draw(t,amp=0){
   wheels[0].rotation.y=2.717*t;wheels[1].rotation.y=3.519*t;
   for(let {m,i,row} of sliders)m.visible=i<=1.41+9.5*amp+2.41*sin(t*8+row*.91);
 }
 function clean(){
    root.removeFromParent();
    root.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material&&m.material!==lit&&m.material!==flat){m.material.map?.dispose();m.material.dispose()}})
 }
 return {root,draw,clean}
}
function cream(){return 0xffdeab}
function paint(w,h){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   const g=c.getContext('2d');
   const paper=()=>{const a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;a.anisotropy=8;return a};
   function type(x,y,text,size,col='#efe0b7',face='Arial'){
      g.fillStyle=col;g.font='900 '+size+'px '+face+',"PingFang SC",sans-serif';g.fillText(text,x,y)
   }
   function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
   return {g,paper,type,rect}
}
function caption(){
   let {paper,type,rect}=paint(768,96);
   rect(0,0,768,96,'#ffd9a6');rect(8,8,93,80,'#3c1732');
   type(30,73,'A',73);type(146,68,'午夜电台',58,'#451e35');type(481,71,'岑 音',56,'#792e36','"Kaiti SC"');type(650,65,'07',48,'#cb473a');
   return new T.Mesh(new T.PlaneGeometry(.225,.028),new T.MeshBasicMaterial({map:paper()}))
}
function streetprint(){
   const {paper,type,rect}=paint(1024,512);
   rect(0,0,1024,512,'#343045');
   for(let i=0;i<256;i++)rect(0,2*i,1024,1,i%4?'#393448':'#403453');
   type(42,51,'SHEN   /   DECK       07',32);
   type(493,48,'STEREO',23,'#f58567');
   rect(663,22,324,180,'#19162a');
   rect(675,36,296,137,'#ffcf83');
   for(let j=0;j<67;j++)rect(697+j*4,49,2,j%5?24:46,j>51?'#b33730':'#261d2f');
   rect(788,38,3,132,'#ba4129');
   type(693,129,'FM  107.7',36,'#512035');
   type(893,127,'MHz',17,'#782f22');
   type(693,161,'M I D N I G H T   R A D I O',15,'#782f22');
   rect(663,242,317,64,'#17172b');
   type(666,476,'音量',19);type(801,476,'高音',19);type(879,476,'低音',19);
   type(48,384,'REC      PLAY       REW      FF        STOP      II      EJECT',16);
   for(let k=0;k<25;k++)rect(668+13*k,217,8,4,k>20?'#ff7250':'#debd90');
   return paper()
}
