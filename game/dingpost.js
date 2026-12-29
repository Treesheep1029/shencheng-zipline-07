import * as T from 'three';
import {style} from './look';
import {Batch} from './scenery';
import {halo,cyl,ellipse} from './atelier';
import {routeStops} from './dingline';
import {shell,anchor,pad,rods,lamps,finish,loop} from './dingkit';
const {gilt,trim,leaf,milk,wine,rim,coal,sand}=shell;
const {PI,sin,cos,hypot,abs}=Math;

let signs;
function schedules(){
 if(signs)return signs;
 const c=document.createElement('canvas');c.width=c.height=2048;
 const b=c.getContext('2d'),ink='#103a38',sun='#ffdfa6',cream='#fff2c9',tint='#ffb146',red='#be3429',dust='#ac8652';
 const box=(x,y,w,h,f)=>{b.fillStyle=f;b.fillRect(x,y,w,h)};
 const dot=(x,y,r,f)=>{b.fillStyle=f;b.beginPath();b.arc(x,y,r,0,2*PI);b.fill()};
 const type=(text,x,y,w,sz,col,family='"PingFang SC","Microsoft Yahei",sans-serif')=>{
    b.font='900 '+sz+'px '+family;
    b.textBaseline='middle';b.textAlign='center';b.fillStyle=col;b.fillText(text,x,y,w)
 };
 const number=k=>String(k+1).padStart(2,'0'),song='"Songti SC","STSong",serif';
 for(const [i,q] of routeStops.entries()){
    const row=i%6,col=i/6|0;
    b.save();b.translate(row*340,col*680);
    box(0,0,340,680,ink);
    for(let v of [7,13]){b.lineWidth=3;b.strokeStyle=sun;b.strokeRect(v,v,340-2*v,680-2*v)}
    for(let a of [21,319])for(let y of [21,659])dot(a,y,9,dust);
    type('申 城   電 車',170,43,265,27,sun,song);
    type('17',165,131,216,155,'#fff4d4','"Avenir Next",Arial');
    for(let j of [-1,1]){
       for(let m=0;m<3;m++)box(170+j*109-(j<0?39:0)+m*j*4,125+m*13,39-4*m,7,tint)
    }
    box(17,208,306,92,cream);
    type(q.name,170,260,290,65,ink,song);
    box(17,300,306,38,red);
    type('環 線      •      ' +number(i)+'   /   17',170,320,260,23,cream);
    box(17,338,306,232,sun);
    box(42,364,5,193,ink);
    for(let k=-1;k<=3;k++){
       let y=392+k*41,a=(i+k+17)%17;
       if(!k){box(19,y-18,301,39,ink);dot(44,y,14,tint);dot(44,y,8,red)}
       else{dot(44,y,9,ink);dot(44,y,5,cream)}
       type(number(a),86,y,35,22,k?red:tint,'Arial');
       type(routeStops[a].name,207,y,166,27,k?ink:cream)
    }
    type('下  一  站     ›     '+routeStops[(i+1)%17].name,170,603,286,24,tint);
    type('T R O L L E Y   •   S T O P',170,636,279,16,cream,'Arial');
    b.restore()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 signs=style(new T.MeshBasicMaterial({map,color:0xdde1ed,side:T.DoubleSide}),'screen');
 return signs
}
function print(q){
 const x=q.i%6*340,y=(q.i/6|0)*680;
 const sheet=new T.PlaneGeometry(.923,1.846);
 const uv=sheet.attributes.uv;
 for(let j=0;j<4;j++)uv.setXY(j,(x+2+uv.getX(j)*336)/2048,1-(y+2+(1-uv.getY(j))*676)/2048);
 const facia=new T.Mesh(sheet,schedules());
 facia.position.set(0,1.727,.099);
 return facia
}
const high=3.271;
function castIron(){
 const b=new Batch(),g=new Batch();
 cyl(b,0,.137,0,.261,.333,coal,16,.271);cyl(b,0,.277,0,.091,.266,trim,16,.184);
 cyl(b,0,.46,0,.472,.156,leaf,16,.128);cyl(b,0,1.931,0,3.353,.072,leaf,16,.063);
 for(let y of [.328,.51,.66,2.824,3.686])cyl(b,0,y,0,.063,y<1?.183:.145,trim,12);
 for(let j=-1;j<=1;j++){
    let x=j*.114,h=3.822-abs(j)*.087;
    rods(b,[x,3.529,0],[x,h,0],.028,trim);
    ellipse(g,x,h,0,.055,.076,.055,sand,9,5)
 }
 for(let side of [1,-1]){
   const point=(x,y,d)=>[x,y,side*d];
   pad(b,point,0,1.72,1.124,2.147,.227,.087,leaf);
   pad(b,(x,y,d)=>point(x,y,d+.084),0,1.727,.983,1.927,.069,.012,trim);
   halo(b,0,high,.007*side,.389,.061,rim,26,'z');
   halo(b,0,high,.084*side,.349,.057,trim,36,'z');
   halo(g,0,high,.128*side,.341,.015,gilt,36,'z');
   b.rod(0,high,0,0,high,.125*side,.33,.33,milk,40);
   const tip=t=>point(.331*sin(t),high+.331*cos(t),.125);
   for(let j=0;j<40;j++)b.face(point(0,high,.125),tip(j*PI/20),tip((j+1)*PI/20),null,milk);
   for(let j=0;j<24;j++){
      let t=j*PI/12,thick=j%2?.005:j%6?.014:.021;
      const at=r=>point(r*sin(t),high+r*cos(t),.13);
      rods(b,at(.298),at(j%2?.286:j%6?.258:.237),thick,ink17,5)
   }
   ellipse(b,0,high,.17*side,.044,.044,.023,wine,8,5);
   for(let x of [-1,1]){
      b.box(x*.518,1.75,side*.091,.034,1.69,.029,trim);
      for(let y of [.712,2.712])ellipse(b,x*.377,y,side*.081,.033,.033,.021,gilt,8,5);
      const a=x*.552;
      loop(b,[point(x*.34,2.704,.004),point(a,2.906,.004),point(x*.38,3.084,.004),point(x*.267,3.07,.004)],.038,leaf);
      loop(b,[point(x*.435,.736,.004),point(x*.221,.488,.004),point(x*.113,.488,.004)],.027,gilt);
      for(let j=0;j<3;j++)b.box(x*(.366-j*.043),high+.126-j*.061,.017*side,.486,.04,.124,j===1?leaf:trim)
   }
   b.box(0,2.749,side*.034,1.37,.111,.227,rim);
   b.box(0,2.81,side*.045,1.28,.042,.249,trim);
   g.box(0,2.686,side*.118,.924,.027,.085,sand)
 }
 const h=new Batch(),m=new Batch();
 for(let side of [1]){
    rods(h,[0,-.046,.147*side],[0,.192,.147*side],.023,rim,7,.016);
    rods(m,[0,-.071,.158*side],[0,.272,.158*side],.015,wine,6,.009)
 }
 return [b.mesh(finish),g.mesh(lamps,false),h.mesh(finish,false),m.mesh(finish,false)]
}
const ink17=0x311d2c;
export function stationPosts(g){
 const [frame,light,h,m]=castIron();
 const root=new T.Group();g.scene.add(root);
 const posts=routeStops.map(q=>{
    const {x,y,z}=q.sign,post=anchor(root,x,y+.073,z);post.rotation.y=-q.a;
    post.add(frame.clone(),light.clone());
    const f=print(q),back=f.clone();back.position.z=-f.position.z;back.rotation.y=PI;
    post.add(f,back);
    const hour=h.clone(),minute=m.clone();
    hour.position.y=minute.position.y=high;
    const otherH=hour.clone(),otherM=minute.clone();otherH.rotation.order=otherM.rotation.order='YXZ';
    otherH.rotation.y=otherM.rotation.y=PI;
    post.add(hour,minute,otherH,otherM);
    return {q,post,hour,minute,otherH,otherM,front:f,back}
 });
 const show=(x,z,range=172)=>{
    const t=g.weather.hour;
    for(let {q,post,hour,minute,otherH,otherM,front,back} of posts){
       const d=hypot(x-q.sign.x,z-q.sign.z);
       post.visible=d<range;
       if(!post.visible)continue;
       // Each face reads clockwise when approached from its own side.
       hour.visible=otherH.visible=minute.visible=otherM.visible=d<48;
       hour.rotation.z=otherH.rotation.z=-PI*t/6;
       minute.rotation.z=otherM.rotation.z=-2*PI*t;
       front.visible=back.visible=d<115;
    }
 };
 return {root,posts,show}
}
