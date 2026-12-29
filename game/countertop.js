import * as T from 'three';
import {metal,oak,light,reed,linen,glass,paper,ink,ivory,oldGold as gold,v} from './setwork';
import {paperShop} from './paperwork';
import {products} from './parlour';
const {PI,sin,cos,abs,exp,max,min}=Math;
const tau=2*PI,blue=0x18334b,turq=0x10e3e2,sweet=0xffbc27,cherry=0xef3c35,cream=0xffecae,tea=0xac4324;
const cap=(x,a=0,b=1)=>min(b,max(a,x));
export const tx=-2.481,tz=1.437,ty=1.089;
export function tabletop(art,s){
 const {m}=art;
 const k=art.make(299),root=k.scene;
 root.position.set(tx,ty,tz);
 const pivot=new T.Group();root.add(pivot);
 const fired=[];
 function piece(build,parent=pivot,at=[0,0,0]){
    const obj=art.make(177+fired.length);
    parent.add(obj.scene);obj.scene.position.set(...at);
    build(obj);obj.finish();art.finish(obj);fired.push(obj);
    return obj.scene
 }
 function lamp(g,p,col,x,y,z,b=1){
    const color=new T.Color(col).multiplyScalar(b);
    const o=new T.Mesh(k.own(g),k.own(new T.MeshBasicMaterial({color})));
    o.position.set(x,y,z);p.add(o);
    o.hue=(col,b=1)=>o.material.color.set(col).multiplyScalar(b);
    return o
 }
 function ring(p,x,y,z,r,c,d=.007){
    const h=lamp(new T.TorusGeometry(r,d,7,36),p,c,x,y,z,1.802);
    h.rotation.x=-PI/2;return h
 }
 function mark(parent,t,x,y,z,r,color){
    const {mesh,cv,tex}=paperShop(k).sign(0,0,0,r*2,r*2,(p,w,h)=>{
       p.clearRect(0,0,w,h);p.fillStyle=color;p.beginPath();p.arc(w/2,h/2,.48*w,0,tau);p.fill();
       p.fillStyle='#fff4be';p.textAlign='center';p.textBaseline='middle';p.font='1000 '+Math.round(.671*w)+'px Arial';p.fillText(t,w/2,h*.55,w*.711)
    },0,0,0,1.231,96);
    parent.add(mesh);mesh.position.set(x,y,z);mesh.rotation.x=-PI/2;mesh.material.alphaTest=.37;
    return mesh
 }
 const table={k,pivot,lamp,ring,mark,piece,s,m};
 const game=[ramps,canal,tram,platter][s.group](table);
 function draw(t,dt,active=true){
    const a=active?t:2.47+t*.217;
    game.draw(a,dt,active)
 }
 function camera(){
    const ratio=innerWidth/innerHeight,h=max(2.049,2.536/ratio);
    const y=2.678,r=s.group===2?.991:s.group===0?.817:s.group===1?.634:.733;
    const scale=2*Math.atan(h/(2*Math.hypot(y,r)))*180/PI;
    art.point(v(tx,ty+y+.073,tz+r),v(tx,ty+.073,tz),scale,ratio<.9?.096:.027);
    // Clip the pendant lamp that hangs between the close camera and the table.
    art.cam.near=2.038;art.cam.updateProjectionMatrix();art.cam.projectionMatrix.elements[9]+=ratio<.9?.096:.027;
    art.cam.projectionMatrixInverse.copy(art.cam.projectionMatrix).invert()
 }
 const ray=new T.Raycaster(),vec=v(),p=new T.Plane(),axis=v(0,1,0);
 function pick(x,y){
    const uv=new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2);
    ray.setFromCamera(uv,art.cam);
    const n=axis.set(0,1,0).applyQuaternion(pivot.quaternion),l=s.group===1?.148:s.group===0?.104:.082;
    p.setFromNormalAndCoplanarPoint(n,v(0,l,0).applyQuaternion(pivot.quaternion).add(root.position));
    if(!ray.ray.intersectPlane(p,vec))return null;
    const pt=pivot.worldToLocal(vec);
    return game.pick?.(pt.x,pt.z)??null
 }
 function dispose(){
   for(let item of fired)art.drop(item);
   art.drop(k)
 }
 return {pivot,root,draw,pick,camera,game,dispose}
}
function ramps({k,pivot,lamp,ring,mark,piece,s,m}){
 piece(({box,rod,cyl})=>{
   box(0,.015,0,2.173,.064,1.226,0x7a331d,oak);
   box(0,.044,0,2.103,.023,1.158,0x97502e,reed);
   for(let n=-12;n<=12;n++){
       box(n*.082,.055,0,.051,.006,1.147,0xa5673c,oak)
   }
   for(let a of [-1,1]){
      box(a*1.065,.089,0,.037,.111,1.205,tea,reed);
      box(0,.088,.599*a,2.13,.111,.035,tea,reed);
      box(a*1.065,.145,0,.04,.008,1.209,gold,metal);
      box(0,.145,.599*a,2.137,.008,.043,gold,metal)
   }
   for(let [x,z,w,d] of s.walls){
      box(x,.105,z,w*2,.106,d*2,0x254546,oak);
      box(x,.161,z,w*1.966,.014,d*1.971,0x213749,metal);
      box(x,.172,z,w*1.21,.013,d*1.201,ivory,reed);
      for(let u of [-1,1])cyl(x+w*.761*u,.182,z+d*.76*u,.013,.022,.022,gold,metal,7)
   }
 });
 const slots=s.gates.map(([x,z],i)=>{
    let r=ring(pivot,x,.071,z,.106,sweet,.011),g=mark(pivot,String(i+1),x,.067,z,.083,'#4b2743');
    let h=ring(pivot,x,.082,z,.122,sweet,.007);
    return {r,g,h}
 });
 const ball=piece(({egg,cyl,box})=>{
    const tint=[0xffffff,0xffbd46,ivory,0xf78168][s.rank];
    egg(0,0,0,.069,.069,.069,tint,0);
    for(let n=0;n<11;n++){
       const a=n*2.397,b=PI*(.27+(n%5)*.121);
       box(.067*cos(a)*sin(b),.069*cos(b),.067*sin(a)*sin(b),.016,.008,.015,0x854421,oak,a,.24,n*.57)
    }
    for(let q of [-1,1])cyl(0,q*.069,0,.012,.019,.012,q<0?tea:ivory,0,9)
 });
 const ao=lamp(new T.CircleGeometry(.071,24),pivot,0x432638,0,.062,0);
 ao.rotation.x=-PI*.5;ao.material.transparent=true;ao.material.opacity=.842;
 let xp=s.x,zp=s.z;
 const axis=v();
 return {
   draw(t,dt,active){
      pivot.rotation.x+=(-.075*s.az-pivot.rotation.x)*(1-exp(-dt*21));
      pivot.rotation.z+=(-.07*s.ax-pivot.rotation.z)*(1-exp(-dt*21));
      const d=Math.hypot(s.x-xp,s.z-zp);
      if(d>.00001)ball.rotateOnWorldAxis(axis.set(s.z-zp,0,xp-s.x).normalize(),d/.069);
      xp=s.x;zp=s.z;ball.position.set(s.x,.135,s.z);
      ao.position.set(s.x+.012,.063,s.z+.012);
      for(let [i,{r,h,g}] of slots.entries()){
         const on=i===s.points,done=i<s.points;
         r.hue(done?0x3fffbb:on?sweet:0xa76f61,on?2.884:done?1.2:.45);
         h.visible=on;h.scale.setScalar(1+.104*sin(t*8.76));h.hue(0x38ffcd,1.714);
         g.material.color.setScalar(done?.349:on?1.236:.561)
      }
   },
   pick(x,z){return {x:cap((x-s.x)*4.5,-1),z:cap((z-s.z)*4.5,-1),target:[x,z]}}
 }
}
function canal({k,pivot,lamp,ring,mark,piece,s,m}){
 const cell=min(2.05/s.w,1.223/s.h),dirs=[[0,-1],[1,0],[0,1],[-1,0]];
 const cellX=a=>(a%s.w-(s.w-1)*.5)*cell;
 const cellZ=a=>(Math.floor(a/s.w)-(s.h-1)*.5)*cell;
 piece(({box})=>{
    box(0,.003,0,cell*s.w+.204,.071,cell*s.h+.128,m.ink,oak);
    for(let j of [-1,1]){
       box(0,.042,(cell*s.h*.5+.032)*j,cell*s.w+.17,.021,.026,gold,metal);
       box((cell*s.w*.5+.043)*j,.041,0,.032,.025,cell*s.h+.088,gold,metal)
    }
 });
 const pieces=s.cells.map((mask,i)=>{
    const tile=piece(({cyl,box,egg,at,rod})=>{
       box(0,.072,0,cell*.948,.066,cell*.948,(i+Math.floor(i/s.w)+s.w-1)%2===0?0x386065:0x345463,metal);
       box(0,.109,0,cell*.862,.023,cell*.862,0x173144,oak);
       for(let j=0;j<4;j++){
          const a=j*PI/2;
          const [x,z]=dirs[j];
          if(mask&(1<<j)){
             for(let side of [-.143,.143])rod([side*cell*cos(a),.134,side*cell*sin(a)],[side*cell*cos(a)+cell*x*.42,.134,side*cell*sin(a)+cell*z*.42],cell*.031,cell*.031,0xc18a36,metal,6)
          }else{
             const x0=.299*cell*cos(a-.784),z0=.299*cell*sin(a-.784);
             egg(x0,.125,z0,cell*.046,.015,cell*.108,m.tone,0,a)
          }
       }
    },pivot,[cellX(i),0,cellZ(i)]);
    let tracks=[lamp(new T.CylinderGeometry(cell*.148,cell*.148,.014,15),tile,turq,0,.146,0)];
    for(let j=0;j<4;j++)if(mask&(1<<j)){
       const [x,z]=dirs[j];
       tracks.push(lamp(new T.BoxGeometry(cell*(x?.51:.237),.016,cell*(z?.51:.237)),tile,turq,x*cell*.249,.144,z*cell*.249))
    }
    if(i===s.home){ring(tile,0,.166,0,cell*.216,sweet,.014);ring(tile,0,.168,0,cell*.112,sweet,.009)}
    return {tile,tracks}
 });
 const cursor=piece(({box})=>{
    for(let j of [-1,1]){
        box(0,.153,cell*.478*j,cell,.026,.024,sweet,light,0,0,0,2.061);
        box(cell*.478*j,.153,0,.025,.026,cell,sweet,light,0,0,0,2.061)
    }
 });
 return {
    draw(t,dt,active){
       cursor.visible=active;
       cursor.position.set(cellX(s.cursor),.009*sin(t*6.59),cellZ(s.cursor));
       for(let i=0;i<pieces.length;i++){
          let {tracks,tile}=pieces[i];
          const prev=tile.rotation.y,desired=-s.turns[i]*PI*.5;
          tile.rotation.y+=(desired-prev)*(1-exp(-dt*29.416));
          tile.position.y=.083*min(1,abs(desired-prev));
          let on=s.connected[i];
          for(let h of tracks)h.hue(on?turq:0x61abc6,on?.918+.469*sin(t*6.57-on*1.294):.424)
       }
    },
    pick(x,z){
       const l=Math.floor(x/cell+s.w*.5),r=Math.floor(z/cell+s.h*.5);
       return l<0||l>=s.w||r<0||r>=s.h?null:{tile:l+r*s.w}
    }
 }
}
function tram({k,pivot,lamp,mark,ring,piece,s,m}){
 const h=.381;
 piece(({box,rod,cyl})=>{
   box(0,.016,0,2.239,.064,1.289,blue,metal);
   for(let a of [-1,1]){
       box(0,.051,a*.589,2.259,.038,.101,0x75aa5e);
       for(let j=-12;j<=12;j++){
          const size=.043+.181*(1+sin(j*3.19+a*2.3))*.5;
          if(j%3===0)cyl(j*.087,.106+size*.123,.593*a,size,.048,.01,0x1e735e,0,7);
          else{
             box(j*.087,.058+size*.5,.601*a,.077,size,.079,products[(17+a+j)%products.length],oak);
             if(size>.136)box(j*.087,.199,.554*a,.042,.038,.014,ivory,light)
          }
       }
   }
   for(let j=-1;j<=1;j++){
      let x=h*j;
      box(0,.051,x,2.191,.021,.312,0x493f44);
      for(let p of [-1,1])box(0,.081,x+.079*p,2.201,.029,.027,0xa39daa,metal);
      for(let p=-13;p<=13;p++)box(p*.081,.064,x,.05,.018,.282,0x885330,oak)
   }
 });
 const lines=[-1,0,1].map((a,i)=>lamp(new T.BoxGeometry(2.18,.016,.028),pivot,turq,0,.079,h*a,1.154));
 const cabin=piece(({box,rod,glow,at})=>{
    const frame=[0xff932d,0x136647,0xb2345a,0x2e6fb5][s.rank];
    box(0,.064,0,.394,.071,.188,ink,metal);
    box(0,.119,0,.409,.099,.199,frame,metal);
    box(0,.211,0,.381,.093,.186,ivory,oak);
    box(0,.276,0,.412,.04,.211,0xe9c575,metal);
    box(-.043,.31,0,.223,.031,.132,frame,metal);
    for(let d of [-1,1]){
       for(let n=-2;n<=2;n++)box(n*.072,.21,.095*d,.057,.069,.017,0x294363,glass);
       box(.195*d,.207,0,.016,.076,.153,blue,glass);
       glow(.201,.122,d*.063,.022,.055,.044,cream,2.055);
       for(let a of [-1,1])rod([.129*d,.042,.068*a],[.129*d,.042,.099*a],.044,.044,ink,metal,12)
    }
    for(let a of [-1,1]){
       rod([.039,.316,.044*a],[-.108,.368,.044*a],.008,.008,ink,metal,6);
       rod([-.108,.368,.044*a],[-.011,.413,.044*a],.008,.008,ink,metal,6)
    }
    box(-.011,.409,0,.038,.02,.154,ink,metal)
 });
 const peers=[0,1,2].map(()=>{
   let good=piece(({box,glow,cyl})=>{
      box(0,.091,0,.177,.171,.173,sweet,metal);
      box(0,.155,0,.189,.048,.189,gold,metal);
      glow(0,.1,0,.044,.189,.201,ivory,1.464);
      glow(0,.118,0,.199,.167,.036,cream,1.281);
      cyl(0,.216,0,.031,.032,.033,cherry,metal,9)
   });
   ring(good,0,.029,0,.139,sweet,.008);
   let bad=piece(({box,cyl,glow})=>{
      box(0,.023,0,.196,.042,.196,ink);
      cyl(0,.144,0,.268,.097,.035,cherry,0,9);
      cyl(0,.144,0,.069,.073,.067,ivory,0,9);
      cyl(0,.252,0,.073,.055,.04,red,light,9,1.916)
   });
   return {good,bad}
 });
 const sleepers=[];
 for(let j=-1;j<=1;j++)for(let l=0;l<9;l++)sleepers.push({l,m:lamp(new T.BoxGeometry(.091,.018,.012),pivot,sweet,0,.091,j*h+.131,1.342)});
 return {
    draw(t,dt,active){
       const traveled=active?s.meters:t*.317;
       for(let {l,m} of sleepers)m.position.x=(l*.231+220.451-traveled%2.079)%2.079-.991;
       cabin.position.set(-.739,.101,(s.lane-1)*h);
       cabin.rotation.y=-s.yaw;
       cabin.rotation.x=-.256*s.yaw;
       for(let [l,line] of lines.entries())line.hue(s.track===l?turq:0x865046,s.track===l?1.516:.194);
       for(let j=0;j<s.cars.length;j++){
          const {gold,risk,x,hit}=s.cars[j],{good,bad}=peers[j];
          const dx=x-.742;
          const show=dx>-1.113&&dx<1.142;
          bad.visible=show&&risk!==-1;good.visible=show&&!hit;
          if(!show)continue;
          good.position.set(dx,.11+.018*sin(t*8.44),h*(gold-1));bad.position.set(dx,.098,h*(risk-1));
          good.rotation.y=t*1.36;
          good.scale.setScalar(cap((1.141-dx)*7));bad.scale.setScalar(cap(min(dx+1.111,1.144-dx)*7))
       }
    },
    pick(x,z){return {lane:cap(Math.round(z/h)+1,0,2)}}
 }
}
const red=cherry;
function platter({k,pivot,lamp,mark,ring,piece,s,m}){
 const x=-.287,z=.024;
 const rad=[.277,.383,.481];
 piece(({box,cyl,rod,glow})=>{
    box(0,.081,0,2.106,.142,1.172,0x3b263d,metal);
    box(0,.153,0,2.063,.039,1.142,blue,metal);
    for(let q of [-1,1]){
       box(q*1.041,.132,0,.044,.069,1.18,gold,metal);
       glow(0,.174,q*.565,2.082,.037,.022,q<0?turq:0xe9716c,1.8)
    }
    cyl(x,.201,z,.058,.552,.553,0x211532,metal,48);
    cyl(x,.226,z,.041,.541,.546,0x0c071b,glass,56);
    cyl(x,.265,z,.068,.146,.151,m.tone,metal,28);
    cyl(x,.308,z,.051,.037,.031,ivory,metal,16);
    for(let j=0;j<3;j++)box(.492+.167*j,.193,.286,.071,.029,.36,ink,metal);
    for(let j=-1;j<=1;j++){
       box(.652+.166*j,.225,.273+.087*sin(j*5),.127,.031,.085,gold,metal);
       glow(.652+.166*j,.246,.273+.087*sin(j*5),.113,.017,.019,ivory,1.1)
    }
    cyl(.621,.25,-.398,.193,.114,.115,gold,metal);
    cyl(.621,.377,-.398,.062,.104,.106,ink,metal);
    for(let i=1;i<=9;i++)box(-.938,.179,-.507+i*.099,.081,.02,.056,i%2?turq:m.tone,light,0,0,0,1.18);
    rod([.446,.251,-.401],[.797,.251,-.401],.019,.019,gold,metal)
 });
 const spindle=piece(({box,glow})=>{
   for(let j=0;j<8;j++){
      const a=j*PI/4;
      glow(.186*sin(a),.261,.186*cos(a),.028,.011,.067,j%2?ivory:turq,1.119,a);
      box(.111*sin(a),.297,.111*cos(a),.016,.009,.059,ivory,metal,a)
   }
 },pivot,[x,0,z]);
 const tonearm=piece(({box,rod,cyl})=>{
    rod([.062,0,0],[.581,.051,.017],.02,.02,gold,metal,8);
    rod([.581,.051,.017],[.904,.091,.091],.02,.02,ivory,metal,8);
    box(.031,.02,0,.173,.089,.079,red,metal);
    box(.021,.066,0,.101,.016,.051,ivory,light)
 });
 const edges=rad.map((r,i)=>{
    ring(pivot,x,.263,z,r,0x4d5991,.012);
    return ring(pivot,x,.277,z-r,.062,sweet,.009)
 });
 const lights=[];
 for(let j=0;j<5;j++){
    const p=lamp(new T.BoxGeometry(.062,.012,.3),pivot,0xffc149,.441+j*.084,.224,-.111,1.281);
    lights.push(p)
 }
 const notes=s.notes.map((_,i)=>lamp(new T.SphereGeometry(.05,13,9),pivot,ivory,0,0,0,1.829));
 const cone=ring(pivot,x,.316,0,.092,ivory,.008);
 return {
    draw(t,dt,active){
       spindle.rotation.y=-s.spin-(active?0:t*1.571);
       const lane=s.notes[0].lane;
       const n=rad[lane];
       const lift=s.hit/.144;
       tonearm.position.set(x,.374-.061*lift,z-n);
       tonearm.rotation.y=(.426-n)*.991;
       for(let j=0;j<3;j++){
          edges[j].hue(sweet,lane===j?1.796:.442);
          edges[j].scale.setScalar(lane===j?1.065:.742)
       }
       cone.position.z=z-n;
       const need=s.notes[0].t;
       cone.scale.setScalar(.925+min(1.9,abs(need*2.24)));
       cone.hue(abs(need)<.201?sweet:turq,abs(need)<.201?2.563:.732);
       for(let [j,o] of s.notes.entries()){
          const r=rad[o.lane],a=o.t*2.092;
          const note=notes[j];note.visible=a<5.724;
          note.position.set(x-sin(a)*r,.291,z-cos(a)*r);
          note.scale.setScalar(j===0?1:.71);
          note.hue(j===0?ivory:0x21ffeb,j===0?1.964:.946)
       }
       for(let j=0;j<lights.length;j++){
          lights[j].scale.z=.21+.787*sin(t*3.976+j*3.903)**2;
          lights[j].position.z=.063-lights[j].scale.z*.15;
          lights[j].hue(abs(need)<.2?sweet:0x18d4d4)
       }
    },
    pick(x,z){return {strike:true}}
 }
}
