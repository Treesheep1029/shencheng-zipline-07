import * as T from 'three';
import {Batch,lit,flat} from './scenery';
import {ellipse,halo} from './atelier';
const palette={
 navy:0x19152c,steel:0x564961,cream:0xffecce,brass:0xb66a28,ivory:0xffeac9,gold:0xffbb43,
 red:0xe63e2e,lilac:0xb9a6ff,sea:0x68f7ec,blue:0x16759a,metal:0xdba266
};
const {navy,steel,cream,brass,ivory,gold,red,lilac,sea,blue,metal}=palette;
const {sin,cos,PI}=Math;
const props={6:'spool',7:'film',13:'map',18:'tag',20:'key',23:'relay',25:'news',30:'tube',37:'tape'};
const printed=(type,caption,color,bg,sub,w,h,x,y,z)=>{
   const c=document.createElement('canvas');c.width=768;c.height=Math.round(h/w*c.width);
   let g=c.getContext('2d');
   g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);
   g.textAlign='center';g.textBaseline='middle';
   const H=c.height;
   const print=(s,x,y,size)=>{g.font='900 '+size+'px "PingFang SC","Microsoft Yahei",system-ui,sans-serif';g.fillText(s,x,y)};
   if(type==='news'){
      let sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#271541');sky.addColorStop(.453,'#854075');sky.addColorStop(.713,'#ff875a');sky.addColorStop(1,'#181330');
      g.fillStyle=sky;g.fillRect(18,12,732,H-37);g.fillStyle='#ffe986';
      for(let j=0;j<27;j++){
         g.save();g.translate(374,H*.51);g.rotate(j*2*PI/27);
         g.globalAlpha=.24;g.fill(new Path2D('M -3 -109 L -8 -229 L 13 -184 Z'));g.restore()
      }
      g.fillStyle='#feb238';g.fillRect(225,H*.774,306,55);g.fillStyle='#43293b';g.fillRect(241,H*.79,276,23);
      let gold=g.createLinearGradient(246,0,519,0);gold.addColorStop(0,'#8e3412');gold.addColorStop(.37,'#ffe991');gold.addColorStop(.76,'#f69817');gold.addColorStop(1,'#ffe991');
      g.fillStyle=gold;
      g.fill(new Path2D('M 266 155 Q 278 296 348 306 L 347 367 L 316 398 L 444 398 L 414 367 L 412 306 Q 489 298 496 155Z'));
      g.lineWidth=17;g.strokeStyle='#ffe989';
      g.stroke(new Path2D('M263 184 Q158 149 209 245 Q226 271 306 265 M493 184 Q599 149 551 245 Q532 274 452 265'));
      g.fillStyle='#ca5820';g.beginPath();g.arc(381,232,50,0,2*PI);g.fill();
      g.fillStyle='#fffbd1';print('1',381,237,77);print('东岸速环 · 冠军杯',381,76,68);
      print('F I N A L S      /      R 1 6',384,H*.925,34)
   }else if(type==='map'){
      g.lineWidth=4;g.strokeStyle='#cd9d7c';g.strokeRect(16,16,736,H-32);
      g.fillStyle=color;
      print('豫 园 灯 市',384,74,66);
      for(let j=0;j<12;j++){
         let a=(j%4)*178+58,v=146+Math.floor(j/4)*124;
         g.fillStyle=j%3===2?'#8eb793':'#d3be8e';g.fillRect(a,v,126+(j*13%41),76+(j*11%27))
      }
      g.lineWidth=39;g.strokeStyle='#58b8cd';
      g.stroke(new Path2D('M42 438 C248 559 102 184 267 194 S394 523 712 265'));
      g.lineWidth=11;g.strokeStyle='#a54227';g.setLineDash([17,9]);
      g.stroke(new Path2D('M57 375 L138 372 L134 241 L303 253 L382 355 L582 308'));
      g.fillStyle='#d83232';g.beginPath();g.arc(582,308,21,0,2*PI);g.fill();print('九曲桥',619,223,39)
   }else{
      g.fillStyle=color;
      g.strokeStyle=color;g.lineWidth=6;g.strokeRect(13,11,742,H-22);
      print(caption,384,H*(sub?.419:.547),Math.min(133,H*.525,660/caption.length));
      if(sub)print(sub,384,H*.766,H*.156)
   }
   let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   let sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
   sign.position.set(x,y,z);
   return sign
};
function make(type){
   const group=new T.Group(),b=new Batch(),l=new Batch();
   const sign=(...args)=>group.add(printed(type,...args));
   const spin=(x,y,z,r,d,c,n=32)=>{
      b.rod(x,y,z-d*.5,x,y,z+d*.5,r,r,c,n);
      for(let j=0;j<n;j++){
         let end=(k,dir)=>[x+r*cos(k*PI*2/n),y+r*sin(k*PI*2/n),z+d*dir*.5];
         for(let s of [1,-1])b.face([x,y,z+d*s*.5],end(j+(s<0?1:0),s),end(j+(s<0?0:1),s),null,c)
      }
   };
   const rise=(a,c,d,r,h,k,n=18)=>b.rod(a,c,d,a,c+h,d,r,r,k,n);
   let base=.03;
   if(type==='film'||type==='spool'){
      spin(0,0,0,.111,.041,navy,48);
      spin(0,0,.016,.108,.02,brass,48);
      spin(0,0,.026,.101,.007,steel,48);
      halo(l,0,0,.03,.094,.002,metal,36,'z');
      for(let j=0;j<6;j++){
          let x=.067*cos(j*PI/3),y=.067*sin(j*PI/3);
          spin(x,y,.031,.023,.004,navy,24);
          halo(b,x,y,.033,.022,.0022,metal,18,'z')
      }
      spin(0,0,.033,.041,.006,brass);spin(0,0,.036,.037,.005,cream);
      sign('末场','#95312c','#ffe6b9','',.056,.029,0,0,.04);
      base=.087
   }else if(type==='tag'||type==='key'){
      const key=type==='key';
      b.box(0,0,0,.113,.058,.01,brass);b.box(0,0,.002,.108,.054,.011,gold);
      b.box(-.046,0,.009,.007,.008,.003,navy);
      halo(b,-.055,0,.002,.023,.0026,gold,24,'x');
      sign(key?'环线检修':'末班车 · 向东','#602b0a','#ffcc77',key?'车顶天线   /   017':'环线检修　No. 017',.087,.049,.0048,0,.008);
      if(key){
         spin(-.059,-.033,-.009,.024,.01,red);
         halo(l,-.059,-.038,.001,.013,.002,cream,18,'z');
         b.box(-.059,-.079,-.009,.014,.069,.009,ivory);
         b.box(-.051,-.089,-.009,.012,.012,.009,metal);
         b.box(-.052,-.104,-.009,.011,.01,.009,metal)
      }else{
         for(let h=0;h<2;h++)b.rod(-.056,-.021,-.016,-.057+h*.009,-.059,-.011,.0027,.0038,red);
         ellipse(b,-.056,-.066,-.014,.015,.016,.015,gold);
         halo(b,-.056,-.067,-.014,.015,.0016,brass,16,'y')
      }
      base=.051
   }else if(type==='tube'){
      rise(0,-.049,0,.016,.082,navy);
      for(let y of [-.01,.008,.031,.045])rise(0,y,0,.021,.005,gold);
      b.rod(0,.033,0,0,.057,0,.021,.036,brass,18);
      rise(0,.056,0,.035,.017,navy);rise(0,.071,0,.035,.01,brass);
      for(let j=0;j<8;j++){
         let x=.029*sin(PI*j/4),z=.029*cos(PI*j/4);
         b.rod(x,.081,z,x,.165,z,.0018,.0022,j%2?metal:brass)
      }
      for(let j=0;j<47;j++){
         let q=a=>[.016*cos(a*.811),.079+a*.0018,.016*sin(a*.811)];
         l.rod(...q(j),...q(j+1),.00273,.00257,j%3?0xffbe39:0xfff1b7)
      }
      rise(0,.082,0,.007,.079,red);rise(0,.16,0,.033,.008,brass);rise(0,.168,0,.02,.005,navy);
      const lens=new T.Mesh(new T.CapsuleGeometry(.037,.091,9,19),new T.MeshPhongMaterial({color:0xfde8b1,specular:0xffffee,emissive:0xfe9312,transparent:true,opacity:.25,shininess:22,depthWrite:false}));
      lens.position.y=.123;group.add(lens);
      l.rod(.026,.083,.026,.026,.142,.026,.0021,.0028,ivory);
      ellipse(l,0,.182,0,.007,.008,.007,cream);
      base=.008
   }else if(type==='news'){
      b.box(0,0,0,.224,.155,.006,ivory);
      sign('','#631d25','#ffedca','',.219,.151,0,0,.00371);base=.052
   }else if(type==='map'){
      b.box(0,0,0,.266,.168,.005,ivory);
      sign('','#753323','#faefca','',.262,.163,0,0,.0035);
      b.box(0,.026,-.002,.25,.021,.003,red);
      base=.042
   }else{
      b.box(0,0,0,.133,.084,.025,navy);
      b.box(0,.005,.011,.123,.065,.01,type==='tape'?red:blue);
      for(let s of [-1,1]){
         spin(.034*s,-.002,.016,.018,.004,cream,22);
         spin(.034*s,-.002,.018,.01,.004,navy,18);
         halo(l,.034*s,-.002,.021,.017,.0018,s<0?sea:gold,21,'z')
      }
      for(let j=0;j<5;j++)l.box(-.047+j*.024,-.028,.015,.009,.006,.01,j===2?red:lilac);
      sign(type==='tape'?'岑  音':'中继器','#351829','#ffe4b4','',.093,.016,0,.026,.017);
      if(type==='relay'){
         rise(-.052,.042,0,.004,.084,metal);
         rise(-.052,.117,0,.007,.017,navy);
         l.box(-.052,.133,0,.009,.008,.01,sea)
      }
      base=.047
   }
   if(b.p.length)group.add(b.mesh(lit,true));
   if(l.p.length)group.add(l.mesh(flat,false));
   const cleanup=()=>{
      group.removeFromParent();
      group.traverse(o=>{
         o.geometry?.dispose();
         if(o.material&&o.material!==lit&&o.material!==flat){o.material.map?.dispose();o.material.dispose()}
      })
   };
   return {group,base,cleanup}
}
export function serialProps(){
   const list={},w=new T.Vector3(),a=new T.Vector3(),h=new T.Vector3();
   let showing=null;
   function set(who,take,scene){
      const id=take.id,name=props[id],t=take.t;
      if(showing)showing.visible=false;
      if(!name)return null;
      const q=(list[name]??=make(name)),m=q.group;
      if(scene!==m.parent)scene.add(m);
      showing=m;m.visible=true;
      const {bones,arms}=who.actor.joints;
      const at=(n,p)=>p.set(0,-.353,-.014).applyMatrix4(bones[arms[n][1]].matrixWorld);
      at(1,w);
      if(id===13||id===18)w.lerp(at(0,a),.5);
      h.set(0,0,-1).applyQuaternion(who.root.quaternion);
      const tilt=id===13?.294:id===18?.211:id===37?.038:id===30||id===25?.051:.142;
      const yaw=take.at[3]+PI;
      m.rotation.set(-tilt,yaw+.079*sin(t*1.841),.109*cos(2.317*t),'YXZ');
      m.position.copy(w).addScaledVector(h,name==='tube'?0:id===37?.057:[18,20,25].includes(id)?.107:.052);
      m.position.y+=q.base;
      return m
   }
   function close(){for(let o of Object.values(list))o.cleanup()}
   return {set,close,hide(){if(showing)showing.visible=false}}
}
