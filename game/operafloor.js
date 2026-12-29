import * as T from 'three';
import {Batch,random} from './scenery';
import {cyl,ellipse,halo,TAU,mat} from './atelier';
import {style} from './look';
import {lacquer} from './paperfolk';
const {sin,cos,PI,max,min}=Math;
const book=[
 ['#18142b','#322445','#592543','#ef7052','#ffe0a1','#ffad5a','#c25b56'],
 ['#101b30','#222f47','#4b2853','#58c6bf','#ffe3ac','#82ffe3','#aa646c'],
 ['#130e24','#33203a','#501830','#ec4664','#ffd398','#ffaeb9','#9d3c45'],
 ['#181734','#262647','#482650','#ac7aeb','#ffd598','#9fd7ff','#af86c9']
];
const decks=[],tints=[0xff7d36,0x41f1db,0xff5783,0x89afff];
function floorArt(skin){
 if(decks[skin])return decks[skin];
 const c=document.createElement('canvas');c.width=c.height=2048;
 const a=c.getContext('2d'),[ink,plum,rose,bright,bone,foil,fade]=book[skin];
 const roseGold='#bb7555',rnd=random(311+skin*81);
 a.translate(1024,1024);
 const arc=(r,w,color,start=0,end=TAU)=>{
   a.lineWidth=w;a.strokeStyle=color;a.beginPath();a.arc(0,0,r,start,end);a.stroke()
 };
 const poly=(pts,col,stroke=null,w=2)=>{
   a.beginPath();for(let t of pts)a.lineTo(...t);
   a.closePath();a.fillStyle=col;a.fill();
   if(stroke){a.lineWidth=w;a.strokeStyle=stroke;a.stroke()}
 };
 const rotate=(n,fn)=>{
    a.save();for(let i=0;i<n;i++){fn(i);a.rotate(TAU/n)}a.restore()
 };
 function bloom(x,y,r,col,n=5){
    a.save();a.translate(x,y);
    rotate(n,()=>{
      a.beginPath();a.moveTo(0,0);a.bezierCurveTo(-.27*r,-.62*r,-.192*r,-.93*r,0,-r);
      a.bezierCurveTo(.27*r,-.68*r,.22*r,-.5*r,0,0);a.fillStyle=col;a.fill()
    });
    arc(r*.18,r*.086,foil);a.restore()
 }
 let g=a.createRadialGradient(0,0,0,0,0,1024);
 g.addColorStop(0,ink);g.addColorStop(.21,plum);g.addColorStop(.32,ink);g.addColorStop(.77,plum);g.addColorStop(.882,ink);g.addColorStop(1,rose);
 a.fillStyle=g;a.fillRect(-1024,-1024,2048,2048);
 a.save();a.rotate(-.43);
 for(let x=-1000;x<1000;x+=65){
    a.fillStyle=x%2?'#fff0a308':'#211e4010';a.fillRect(x,-1024,63,2048);
    a.fillStyle='#09071d73';a.fillRect(x-2,-1024,2,2048);
    a.fillStyle='#ffdbc11c';a.fillRect(x,-1024,1,2048);
    for(let j=0;j<24;j++){
       a.fillStyle=j%2?'#ffb25c09':'#20080a12';
       a.fillRect(x+60*rnd(),rnd()*2028-1024,1.27,38+rnd()*161)
    }
 }
 a.restore();
 // Old carpentry, cloud scrolls and the woven border around the acting area.
 arc(1009,22,ink);arc(1014,6,foil);arc(999,3,ink);arc(992,7,bone);
 arc(970,22,rose);arc(954,3,roseGold);arc(941,5,bright);
 arc(924,19,ink);arc(904,2,fade);
 rotate(120,i=>{
    a.beginPath();a.moveTo(-23,-957);a.lineTo(-23,-981);a.lineTo(13,-981);
    a.lineTo(13,-962);a.lineTo(-11,-962);a.lineTo(-11,-973);a.lineTo(5,-973);
    a.lineWidth=3.114;a.strokeStyle=i%5?foil:bone;a.stroke()
 });
 rotate(24,i=>{
    a.globalAlpha=.94;
    poly([[0,-939],[-14,-914],[0,-902],[14,-914]],i%2?bright:bone);
    arc(881,1.5,bright,.02,.241);
    if(i%2===0){
       a.globalAlpha=.34;
       poly([[-56,-896],[0,-822],[56,-896],[0,-874]],fade);
       poly([[-31,-889],[0,-847],[31,-889],[0,-874]],bone);
       a.save();a.translate(0,-866);
       for(let x of [-1,1]){
          a.beginPath();a.moveTo(8*x,17);
          a.bezierCurveTo(131*x,-7,82*x,54,56*x,52);
          a.bezierCurveTo(31*x,48,42*x,24,57*x,31);
          a.lineWidth=3.5;a.strokeStyle=foil;a.stroke()
       }
       a.restore()
    }
 });
 a.globalAlpha=.28;arc(751,2,fade);arc(734,1.5,fade);
 a.globalAlpha=.126;
 // A plum branch crosses each corner of the fan. Keep the centre low contrast.
 rotate(4,()=>{
   for(let s of [-1,1]){
     a.beginPath();a.moveTo(342*s,-799);a.bezierCurveTo(389*s,-567,212*s,-546,236*s,-432);
     a.strokeStyle=foil;a.lineWidth=5;a.stroke();
     for(let j=0;j<7;j++){
       let x=237+136*rnd(),y=462+rnd()*288;
       bloom(x*s,-y,14+47*rnd(),j%2?bone:bright)
     }
   }
 });
 a.globalAlpha=.54;
 arc(384,2,fade);arc(371,5,rose);arc(356,1.4,foil);
 a.globalAlpha=.32;
 rotate(12,i=>{
    poly([[0,-57],[-54,-198],[0,-348],[54,-198]],i%2?rose:ink,fade,1.5);
    poly([[0,-83],[-25,-204],[0,-317],[25,-204]],plum,fade,1.31);
    bloom(0,-217,42,fade,4);
    arc(340,1.91,fade,.05,.456)
 });
 a.globalAlpha=.48;arc(131,7,ink);arc(121,2.62,foil);arc(108,2,fade);
 a.fillStyle=ink;a.beginPath();a.arc(0,0,105,0,TAU);a.fill();
 a.globalAlpha=.64;arc(84,2,fade);bloom(0,0,78,bright,8);
 a.globalAlpha=1;
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 return decks[skin]=style(new T.MeshLambertMaterial({map}),'lacquerboard')
}
const black=0x26162e,gold=0xffb543,cream=0xfff1bc,red=0xed3925,madder=0x8c1d35;
const cached={};
const coal=lacquer();
export function stageLantern(skin){
 if(!cached[skin]){
    let glow=new Batch(),b=new Batch(),tone=tints[skin];
    const a=0x4d253d;
    const bands=[[-.671,.139],[-.561,.253],[-.499,.315],[-.381,.395],[-.188,.452],[0,.471],[.198,.455],[.336,.411],[.455,.364],[.558,.28],[.595,.176]];
    for(let j=1;j<bands.length;j++){
       let [y,r]=bands[j-1],[v,R]=bands[j];glow.rod(0,y,0,0,v,0,r,R,j===2||j===9?gold:j>4&&j<7?cream:tone,16);
       for(let i=0;i<16;i++){
          let t=i*TAU/16;
          let f=(r,h)=>[(r+.004)*cos(t),h,(r+.004)*sin(t)];
          b.rod(...f(r,y),...f(R,v),.009,.009,i%2?a:gold,4)
       }
    }
    for(let d of [-1,1]){
       cyl(b,0,d*.574-.049,0,.116,.277,a,16,d===1?.216:.277);
       cyl(b,0,d*.546-.024,0,.036,.302,gold,16);
       cyl(b,0,d*.63-.03,0,.044,.227,gold,16);
       for(let i=0;i<4;i++){
          let angle=i*PI*.5;
          let p=(x,y,z)=>[x*cos(angle)+z*sin(angle),y,z*cos(angle)-x*sin(angle)];
          let A=p(0,d*.176,.479),B=p(.151,0,.458),C=p(-.151,0,.458);
          b.face(p(0,0,.486),B,A,C,red);
          b.face(p(0,d*.086,.486),p(.068,0,.481),p(-.068,0,.481),null,cream)
       }
    }
    cyl(b,0,.617,0,.121,.083,black,10);
    halo(b,0,.84,0,.152,.039,gold,12,'z');
    halo(b,0,.84,0,.152,.039,gold,12,'x');
    cyl(b,0,-.918,0,.29,.026,red,6);
    ellipse(glow,0,-.793,0,.094,.114,.094,gold,10,5);
    cyl(b,0,-1.31,0,.413,.11,[madder,tone,red,red],10,.079);
    cyl(b,0,-1.268,0,.033,.116,gold,10);
    const group=new T.Group();
    group.add(b.mesh(coal,false),glow.mesh(mat.lamp,false));
    cached[skin]=group
 }
 return cached[skin].clone()
}
const discs=new T.CircleGeometry(1,112).rotateX(-PI*.5);
export function platform(s){
 const {site:{x,y,z,r,skin,a}}=s;
 const root=new T.Group();root.position.set(x,y,z);
 const disc=new T.Mesh(discs,floorArt(skin));disc.scale.setScalar(r);disc.rotation.y=-a;
 disc.receiveShadow=true;root.add(disc);
 const b=new Batch(),glow=new Batch(),tone=tints[skin];
 const thick=y>195?5.01:z< -1290?1.33:.401;
 b.rod(0,-thick,0,0,-.143,0,r*.816,r*.982,[0x4c1a2f,black,0x341736],112);
 b.rod(0,-.164,0,0,-.011,0,r*.995,r,[red,madder],112);
 glow.rod(0,-.071,0,0,-.028,0,r+ .003,r+.003,tone,112);
 halo(glow,0,.022,0,r-.119,.019,gold,112);
 for(let i=0;i<24;i++){
    let w=i*TAU/24+a;
    let f=(q,h,k=0)=>[sin(w)*q+cos(w)*k,h,-cos(w)*q+sin(w)*k];
    let [u,,v]=f(r-.012,0),h=i%4?.211:.384;
    cyl(b,u,-.21,v,h+.15,.073,black,7,.058);
    cyl(b,u,h-.082,v,.06,.086,gold,7,.073);
    ellipse(glow,u,h,v,.091,.104,.091,tone,8,4);
    let p=i%4?1:2;
    for(let t of [-1,1]){
       b.face(f(r-.081,.009),f(r-.359*p,.008,t*.12),f(r-.493*p,.008,t*.067),f(r-.169,.009),gold)
    }
    if(i%4)continue;
    for(let j of [-1,1]){
       let w2=w+.087*j;
       let [m,,n]=[sin(w2)*r,0,-cos(w2)*r];
       cyl(b,m,.01,n,.081,.243,madder,8,.183);
       cyl(b,m,.091,n,.042,.173,gold,8);
       ellipse(glow,m,.19,n,.127,.061,.127,cream,8,4)
    }
 }
 let trim=b.mesh(coal,false),lit=glow.mesh(mat.lamp,false);
 root.add(trim,lit);
 let hooks=s.posts.map((q,i)=>{
    let lamp=stageLantern(i%2?(skin+1)%4:skin);lamp.position.set(q.x-x,q.h,q.z-z);
    root.add(lamp);return lamp
 });
 let wick=s.light==null?null:stageLantern(0);
 if(wick){root.add(wick);wick.scale.setScalar(.688)}
 return {root,move(s,cam){
   let t=s.now,l=s.p;
   for(let i=0;i<hooks.length;i++){
      const lamp=hooks[i],q=s.posts[i];
      let lock=l.hook?.post===q;
      let gap=Math.hypot(cam.position.x-q.x,cam.position.y-q.h-y,cam.position.z-q.z);
      lamp.visible=gap>2.71;
      lamp.position.y=q.h+.115*sin(t*1.58+i);
      lamp.rotation.set(.08*sin(t*2.84+i*.41),i+t*.216,.118*cos(i*.85+t*2.45));
      lamp.scale.setScalar(lock?1.45:1.055)
   }
   if(wick){
      wick.visible=s.light>0;
      wick.position.y=1.288+.14*cos(2.39*t);
      wick.rotation.y=t*.83;wick.rotation.z=.064*sin(t*3.33);
      wick.scale.setScalar(.47+.295*s.light/100)
   }
 },dispose(){trim.geometry.dispose();lit.geometry.dispose();root.removeFromParent()}}
}
