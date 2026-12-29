import * as T from 'three';
import {stoneColor,stoneNormal} from './staticpack';
import {roomAtlas} from './parallax';
import {style} from './look';
import {laneSigns,laneWind} from './laneart';
import {tileRoof,tenement} from './lilong';
import {riverFlags} from './riverflag';
import {quayHouse,finishFront,crownOfBund,riverRoof} from './bundheritage';

// Each block is batched independently, so Three can cull the far side of a street.
const trim = 0xffefd5, charcoal = 0x314057;
const stucco = [0xe7cebb,0xe3cbb8,0xc7d6e8,0xc6dcdb,0xf4e5d9,0xa1b6cc,0xcdb0ac,0xd7c4aa];
const accents = [0xc73845,0x177979,0x2d427a,0xee8a31,0xc83647,0x253359,0x72467d];
export const brands = [
  '申江大厦','外滩书局','云锦会馆','弦月剧场','海上邮局','浦江饭店','长风大楼','沪光影社',
  '江畔艺廊','星港中心','白玉兰广场','申城 07','东岸科技','天际云廊','飞鸟通信','辰光中心',
  '弄堂生煎','老街面馆','申城汽水','红墙花铺','兰亭茶舍','白猫甜品','八音琴行','小笼馄饨',
  '时光车站','晚风唱片','拾光书店','便利商店','海棠糕点','沪上面包','七号电台','星海影院',
  '申江饭店','外滩书局','东岸剧场','沪上茶楼','生煎小馆','弄堂里','申城飞索','海上风华',
  '江海航运','南港货运','七号仓库','浦江码头','东岸物流','星河船坞','海运中心','申城仓储'
];
const palettes = [
  ['#8e1f35','#fff0b7','#ec995d'],['#d7313c','#fff4cb','#ffce60'],
  ['#ffbc42','#391e3b','#873835'],['#162848','#ffe4ac','#f35464'],
  ['#8f2b4c','#fff1c9','#ffb049'],['#173958','#ffd891','#ed664d'],
  ['#364188','#fff4e3','#ffad38'],['#124862','#ffebb7','#ff9f62']
];
const legends = ['SHENJIANG','BUND BOOKS','YUN JIN','MOON STAGE','RIVER POST','PUJIANG','CHANG FENG','HUGUANG',
  'ART SPACE','STAR PORT','MAGNOLIA','SHANGHAI','EAST TECH','SKY DECK','WINGS','DAWN'];
const sizeY=2560;
const art = [[0,2048,512,512],[512,2048,256,512],[768,2048,256,512],[1024,2048,1024,512]];
const zh='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
let wallMat, panelMat,bundMat,lightsMat,laneMat;
function setup() {
  if (wallMat) return;
  wallMat = new T.MeshLambertMaterial({vertexColors:true});
  bundMat=style(wallMat.clone(),'riverstone');
  laneMat=style(wallMat.clone(),'shikustone');
  lightsMat=style(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'shorelamp');
  style(wallMat,'plaster');
  const atlas = document.createElement('canvas');
  atlas.width=2048; atlas.height=sizeY;
  const g = atlas.getContext('2d');
  // The upper three quarters are original painted shop signs and projecting marquees.
  for (let n=0;n<brands.length;n++) {
    const [bg,fg,line] = palettes[n % 8];
    g.save();
    g.translate((n%4)*512, Math.floor(n/4)*128);
    g.fillStyle=bg; g.fillRect(0,0,512,128);
    if (n>=32 && n<40) {
      g.translate(512,0); g.rotate(Math.PI/2);
      g.lineWidth=5;
      g.strokeStyle=line; g.strokeRect(9,9,110,494);
      const letters = brands[n], gap=450/letters.length;
      g.font='900 82px '+zh; g.textAlign='center'; g.textBaseline='middle';
      for(let i=0;i<letters.length;i++){
        const y=32+gap*(i+0.5);
        g.fillStyle=line; g.fillText(letters[i],67,y+3,82);
        g.fillStyle=fg; g.fillText(letters[i],63,y,82);
      }
    } else {
      g.lineWidth=5;g.strokeStyle=line;g.strokeRect(9,9,494,110);
      g.textAlign='center';g.textBaseline='middle';
      const sub=legends[n], main=brands[n];
      if(sub){
        g.fillStyle=line; g.font='900 22px Arial';
        g.fillText(sub,256,99,372);
      }
      const y=sub?54:68;
      g.fillStyle=fg; g.font=(sub?'900 70px ':'900 81px ')+zh;
      const gap=main.length>4?81:101;
      for(let k=0;k<main.length;k++) g.fillText(main[k],256+(k-(main.length-1)/2)*gap,y,84);
    }
    g.restore();
  }
  // Four families of reflective glass, with alternate blinds and warm interiors.
  const glass = [
    ['#243355','#3577a0','#9edaf2','#454e76'],
    ['#222e4d','#566b9e','#cfb6d5','#835579'],
    ['#143458','#1a6ea7','#7ccadc','#414569'],
    ['#253850','#716988','#daa48b','#504962']
  ];
  for (let n=0;n<16;n++) {
    g.save(); g.translate((n%8)*256,1536+Math.floor(n/8)*256);
    const [base,mid,sky,ground]=glass[Math.floor(n/4)];
    const lit=n%4===3, grad=g.createLinearGradient(0,0,0,256);
    grad.addColorStop(0,base); grad.addColorStop(.21,lit?'#ffa963':mid);
    grad.addColorStop(.75,lit?'#ffdc84':sky); grad.addColorStop(1,ground);
    g.fillStyle=grad; g.fillRect(0,0,256,256);
    g.fillStyle=lit?'#673a353d':'#102b4344';
    for(let k=0;k<13;k++){
      const y = 186+Math.sin(k*17+n*3)*28;
      g.fillRect(k*20,y,21,256-y);
    }
    if(lit) {
      g.fillStyle='#ffebbc';
      g.fillRect(34,36,68,5); g.fillRect(154,36,68,5);
    }
    if(n%4===1){
      g.fillStyle='#eac7a972'; g.fillRect(0,9,256,99);
      g.fillStyle='#32495770'; for(let k=0;k<8;k++) g.fillRect(0,20+k*12,256,3);
    }
    if(n%4===2 || n%4===0) {
      g.fillStyle='#fff9ec2f';
      g.beginPath(); g.moveTo(122,0);g.lineTo(199,0);g.lineTo(65,256);g.lineTo(-10,256);g.fill();
    }
    g.fillStyle='#1c3049ba';
    g.fillRect(0,0,256,16); g.fillRect(0,0,7,256); g.fillRect(248,0,8,256);
    g.fillRect(0,246,256,10);g.fillRect(123,0,9,256);
    if (n%4!==1) g.fillRect(0,55,256,5);
    g.fillStyle='#eedfd17d'; g.fillRect(133,0,3,256);g.fillRect(8,0,3,256);
    g.restore();
  }
  paintDetails(g);
  const map=new T.CanvasTexture(atlas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  roomAtlas();
  panelMat=style(new T.MeshBasicMaterial({map,vertexColors:true}),'panes');
}

// Embossed clock face, arched stonework and a cel-painted radio mascot on the shared atlas.
function paintDetails(g) {
  const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()};
  const line=(a,b,x,y,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke()};
  const path=(p,c,ink=null,w=4)=>{
    const f=new Path2D(p);g.fillStyle=c;g.fill(f);
    if(ink){g.lineWidth=w;g.strokeStyle=ink;g.stroke(f)}
  };
  g.save();g.translate(256,2304);
  g.fillStyle='#bc9b7d';g.fillRect(-256,-256,512,512);
  for(const [r,c] of [[249,'#283651'],[236,'#bb7347'],[226,'#3a3150'],[211,'#fff2bc']]) disk(0,0,r,c);
  for(let a=0;a<60;a++) {
    line(0,-202,0,a%5===0?-157:-187,'#27314e',a%5===0?12:4);g.rotate(Math.PI/30);
  }
  g.font='900 36px Georgia,"Times New Roman",serif';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#312c39';
  for(let i=1;i<13;i++){
     let a=i*Math.PI/6;g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i%12],135*Math.sin(a),2-135*Math.cos(a))
  }
  for(let r of [108,102]){
     g.strokeStyle='#b47442';g.lineWidth=r===108?2.971:1.84;
     g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.stroke()
  }
  for(let k=0;k<12;k++){
     line(-4,-93,0,-82,'#ddae59',1.8);line(4,-93,0,-82,'#ddae59',1.8);g.rotate(Math.PI/6)
  }
  g.fillStyle='#604433';g.font='bold 21px '+zh;g.fillText('申　江',0,-52);
  g.font='bold 14px Georgia,serif';g.fillText('S  ·  0 7',0,51);
  // The long and short hands are read from the game clock on the GPU.
  g.restore();
  for(let a=0;a<2;a++){
    g.save();g.translate(512+a*256,2048);
    g.fillStyle='#e2ceb8';g.fillRect(0,0,256,512);
    for(const [radius,color] of [[124,'#a38672'],[118,'#fff0d4'],[104,'#262740'],[93,a?'#ffcf76':'#52678c']]){
      g.beginPath();g.arc(128,134,radius,Math.PI,Math.PI*2);g.lineTo(128+radius,507);g.lineTo(128-radius,507);g.fillStyle=color;g.fill();
    }
    g.save();
    g.beginPath();g.arc(128,134,92,Math.PI,Math.PI*2);g.lineTo(220,500);g.lineTo(36,500);g.clip();
    path('M-90 320 L165 -18 L228 -18 L-22 320 M-60 540 L237 90 L274 180 L40 544','#ffecd838');
    g.fillStyle=a?'#b04a4860':'#26183545';g.fillRect(36,382,184,133);
    for(let k=1;k<6;k++) line(128,134,128+92*Math.cos(k*Math.PI/6),134-92*Math.sin(k*Math.PI/6),'#29304d',6);
    for(const y of [137,245,358,462]) line(24,y,235,y,'#262743',9);
    for(const x of [96,160])line(x,135,x,505,'#222742',8);
    g.restore();
    path('M110 5 H146 L141 44 H115Z','#fff3dd','#ad8c72',3);
    g.restore();
  }
  g.save();g.translate(1024,2048);
  g.beginPath();g.rect(0,0,1024,512);g.clip();
  g.fillStyle='#252b62';g.fillRect(0,0,1024,512);
  path('M0 37 H700 L365 458 H0 Z','#e53949');
  for(let y=-450;y<1350;y+=110)path('M'+y+' 0 h20 l-360 512 h-20Z','#ffe3a329');
  disk(759,257,260,'#ffe0ae');
  const ink='#191e42';
  g.translate(756,266);
  // Windblown fringe, headphones and star hairpin.
  path('M-194 199 Q-245 105 -215 -93 Q-198 -272 47 -261 Q214 -238 233 -96 Q243 52 320 137 L267 116 L319 191 L115 234 L-140 239 L-159 184 Z','#323b7d',ink,10);
  path('M-100 145 L-66 237 L55 248 L105 139Z','#ee9c82',ink,9);
  path('M-185 -26 Q-204 138 -123 172 Q-20 242 10 220 Q167 153 165 64 L154 -121 L-103 -169 Z','#ffecd8',ink,8);
  path('M-184 -32 L-124 24 L-80 -78 L-51 -22 L-17 -82 L88 6 L121 -12 L146 96 L142 -179 L-105 -171 Z','#ffb09f');
  for(let k of [-117,43]) {
    g.save();g.translate(k,64);
    path('M-49 -25 Q2 -58 48 -11 Q45 55 -15 44 Q-49 26 -49 -25','#ffffff');
    disk(-5,5,35,'#19274b');disk(-5,10,28,'#2da4df');disk(-5,-4,24,'#334483');disk(-5,0,15,ink);
    disk(-20,-13,10,'white');disk(9,19,6,'white');
    path('M-61 -45 L-40 -38 Q5 -60 55 -13 Q4 -38 -51 -17 Z',ink);
    for(let i=0;i<3;i++)line(i*10-12,55,i*10-4,44,'#f79092',4);
    g.restore();
  }
  path('M-74 151 Q-34 165 2 141 Q-28 201 -74 151Z','#de5566',ink,5);
  path('M-213 12 C-249 -143 -139 -260 -28 -249 Q197 -298 202 -20 L140 150 L118 1 L99 29 L62 -15 L-7 -116 L26 -13 Q-17 -24 -66 -90 Q-103 -20 -139 -5 L-107 -65 Q-175 -35 -209 63Z','#303b79',ink,9);
  path('M-198 -104 Q-94 -220 56 -192 L28 -171 L105 -178 L130 -149 Q2 -180 -70 -145 L-55 -170Z','#597fdb');
  path('M111 -101 L131 -49 L188 -49 L143 -17 L159 42 L110 7 L65 36 L82 -17 L40 -49 L92 -49Z','#ffd253',ink,6);
  path('M-202 274 L-138 198 L-17 253 L110 179 L252 273Z','#faf5ec',ink,11);
  disk(186,69,74,ink);disk(186,69,57,'#f3435b');disk(186,69,44,'#fff1c8');
  g.fillStyle=ink;g.font='900 49px Arial';g.textAlign='center';g.fillText('07',186,87);
  g.restore();g.save();g.translate(1024,2048);
  g.textAlign='center';g.lineWidth=13;g.strokeStyle='#242750';
  g.font='900 110px '+zh;
  g.strokeText('申城放送',285,267,479);g.fillStyle='#fff7cf';g.fillText('申城放送',285,267,479);
  g.font='italic 900 46px Arial';g.fillStyle='#fffce8';g.fillText('FM  07    /    ON  AIR',273,339,425);
  g.fillStyle='#ffd15a';g.fillRect(71,118,248,32);g.fillStyle=ink;g.font='bold 26px Arial';g.fillText('SHANGHAI',195,144);
  g.restore();
}

const colors=new Map();
function rgb(c) {
  let a=colors.get(c);
  if(!a){a=new T.Color(c).toArray();colors.set(c,a);}
  return a;
}
function batch(group,material) {
  const pos=[],idx=[],col=[],uv=[],room=[],district=[];
  let line=null;
  return {
    house(height,style){line=[height,style]},
    // Vertices wind counterclockwise as viewed from outside.
    face(a,b,c,d,color,label=-1) {
      const p=pos.length/3, tint=rgb(color);
      pos.push(...a,...b,...c,...d);
      col.push(...tint,...tint,...tint,...tint);
      idx.push(p,p+1,p+2,p,p+2,p+3);
      if (label<0){
         if(line)district.push(...line,...line,...line,...line);
         return
      }
      const u=b[0]-a[0],v=b[2]-a[2],rh=d[1]-a[1];
      const seed=Math.sin((a[0]+group.position.x*.836+group.position.z)*.6187+a[1]*49.491+a[2]*7.353)*39571.413;
      for(let j=0;j<4;j++)room.push(u,v,rh,seed-Math.floor(seed));
      const sign=label<48, n=sign?label:label-48;
      let w=sign?512:256, h=sign?128:256;
      let x=(n*w)%2048, y=(sign?0:1536)+Math.floor(n*w/2048)*h;
      if(label>=64) [x,y,w,h]=art[label-64];
      const left=(x+3)/2048,right=(x+w-3)/2048,top=1-(y+3)/sizeY,btm=1-(y+h-3)/sizeY;
      if(label>=32 && label<40) uv.push(left,top,left,btm,right,btm,right,top);
      else uv.push(left,btm,right,btm,right,top,left,top);
    },
    finish() {
      if (!idx.length) return;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',stoneColor(col));
      geo.setIndex(idx);
      if (uv.length){
          geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
          geo.setAttribute('roomCell',new T.Float32BufferAttribute(room,4))
      }
      else{
         geo.computeVertexNormals();stoneNormal(geo);
         if(district.length)geo.setAttribute('uv',new T.Float32BufferAttribute(district,2))
      }
      geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,material);
      mesh.castShadow=mesh.receiveShadow=!uv.length;
      group.add(mesh);
    }
  };
}

// Four possible facades. Each has a local horizontal coordinate u, with v outward.
const dx=[1,0,-1,0],dz=[0,1,0,-1];
export function makeBlock(i,j,seed=7,plant,frontage) {
  setup();
  let state=((Number(seed)||7) ^ (i+2)*716437 ^ (j+3)*319391)>>>0;
  function random(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  const pick=a=>a[Math.floor(random()*a.length)];
  const int=(a,b)=>a+Math.floor(random()*(b-a+1));
  const group=new T.Group(),solids=[];
  const block=batch(group,i===0?bundMat:wallMat), panes=batch(group,panelMat);
  const lane=i===1&&j!==3;
  const lights=i===0||lane?batch(group,lightsMat):null;
  const brickWalls=lane?batch(group,laneMat):null;
  const names=lane?laneSigns():null,wind=lane?laneWind():null;
  let walls=block,homeNo=3*(j>3?j-1:j);
  const flags=i===0?riverFlags():null;
  function facade(x,z,f=0) {
    const A=dx[f],B=dz[f];
    const pt=(u,y,v)=>[x+A*u-B*v,y,z+B*u+A*v];
    // y is the bottom edge.
    function box(u,y,v,w,h,d,color,underside=false){
      const l=u-w/2,r=u+w/2,b=v-d/2,a=v+d/2,t=y+h;
      const p=pt(l,y,a),q=pt(r,y,a),s=pt(r,y,b),k=pt(l,y,b);
      const P=pt(l,t,a),Q=pt(r,t,a),S=pt(r,t,b),K=pt(l,t,b);
      walls.face(p,q,Q,P,color);
      walls.face(q,s,S,Q,color);
      walls.face(s,k,K,S,color);
      walls.face(k,p,P,K,color);
      walls.face(P,Q,S,K,color);
      if(underside) walls.face(p,k,s,q,color);
    }
    function face(u,y,v,w,h,color,label=-1,lean=0) {
      const l=u-w/2, r=u+w/2;
      (label<0?walls:panes).face(pt(l,y,v),pt(r,y,v),pt(r,y+h,v-lean),pt(l,y+h,v-lean),color,label);
    }
    function pane(u,y,v,w,h,id,c=0xffffff) {face(u,y,v,w,h,c,id);}
    return {box,face,pane,pt,f,x,z};
  }
  const {box}=facade(0,0);
  function building(x,z,w,d,h,c) {
    box(x,.02,z,w,h-.02,d,c); const solid={x,z,w,d,h,opaqueHeight:h-.021};solids.push(solid);return solid;
  }
  function ac(x,z,y,w,d) {
    box(x,y,z,w,.78,d,0x909399);
    solids.push({x,z,w,d,bottom:y,h:y+.96,detail:true});
    box(x,y+.78,z,w+.13,.12,d+.13,0xc2c1b9);
    const units=w>2.7?2:1;
    for(let k=0;k<units;k++){
      box(x+(k-(units-1)/2)*w/units,y+.9,z,w/units*.72,.06,d*.69,0x45525d);
    }
  }
  function side(x,z,w,d,f) {
    const inset=(f%2?w:d)/2;
    return facade(x-dz[f]*inset,z+dx[f]*inset,f);
  }
  function glass(style,lit=.08) {
    const r=random(); return 48+style*4+(r<lit?3:r<lit+.15?1:r<.52?2:0);
  }
  // A sign on a projecting blade, visible to approaching traffic in both directions.
  function blade(s,offset,base,id,accent) {
    const h=5.5;
    s.box(offset,base,.88,.36,h,1.44,accent,true);
    s.box(offset,base,1.59,.23,h,.09,trim,true);
    for(const sign of [-1,1]){
      const [x1,,z1]=s.pt(offset+.19*sign,base,.2);
      const [x2,,z2]=s.pt(offset+.19*sign,base,1.58);
      const p=[x1,base,z1],q=[x2,base,z2],r=[x1,base+h,z1],t=[x2,base+h,z2];
      if(sign>0) panes.face(q,p,r,t,0xffffff,id);
      else panes.face(p,q,t,r,0xffffff,id);
    }
    for(const y of [base+.2,base+h-.45]) s.box(offset,y,.14,.16,.2,.3,charcoal);
  }
  function awning(s,u,w,color) {
    const count=Math.max(5,Math.round(w/.57)*2+1),sw=w/count;
    for(let k=0;k<count;k++){
      const a=u-w/2+sw*(k+.5),c=k%2?trim:color;
      s.face(a,2.67,1.65,sw,.64,c,-1,1.63);
      s.face(a,2.46,1.65,sw,.21,c);
    }
  }
  function door(s,w,name,kind,mode=0){
    if(Math.max(Math.abs(s.x),Math.abs(s.z))>25.62)
      frontage?.(s.x,s.z,-s.f*Math.PI/2,w,name,kind,mode)
  }
  function store(s,w,name,accent,mode) {
    door(s,w,name,name>=16?'arcade':'office',mode);
    const count=Math.round((w-1.5)/3.1),span=(w-1.5)/count;
    const center=Math.floor((count-1)/2);
    s.box(0,.08,.06,w,.32,.16,charcoal);
    for(let t=0;t<count;t++){
      const a=(t+.5-count/2)*span;
      if(t===center){
        s.pane(a,.1,.055,span-.18,2.95,58);
        s.box(a,.94,.09,.1,.56,.12,trim);
        s.box(a,.09,.21,span,.1,.43,0xb0ac9f);
      } else {
        s.pane(a,.43,.045,span-.16,2.61,glass(1,.24),0xdfd2d3);
        if(t%3===0) s.face(a,.54,.056,span-.27,.13,accent);
      }
    }
    if(mode===0) {
      s.box(0,3.18,.47,w-.2,1.15,1.04,accent,true);
      s.pane(0,3.24,1.004,5.55,1.03,name);
      s.face(0,3.22,1.002,w-.46,.065,trim);
      s.face(0,4.16,1.002,w-.46,.075,trim);
    } else {
      s.box(0,3.1,.095,6.66,1.4,.23,accent,true);
      s.pane(0,3.12,.23,6.5,1.34,name);
      if(mode===1&&frontage){
        s.face(0,3.1,.243,6.57,.05,trim);
      }else if(mode===1) {
        const signs=(w-7.6)/2;
        for(const k of [-1,1]) awning(s,k*(3.48+signs/2),signs,accent);
      } else {
        s.box(0,2.9,.8,7.21,.2,1.64,accent,true);
        s.face(0,2.94,1.63,7.12,.075,trim);
      }
    }
  }
  function ad(s,width,base) {
    s.box(0,base,.38,width+.4,width*.5+.4,.37,0x282943,true);
    s.pane(0,base+.2,.61,width,width*.5,67);
  }
  function cupola(x,z,h,r,withClock,house) {
    if(withClock){
      const sideLen=2*r;
      box(x,h,z,sideLen,11.6,sideLen,house.color);
      for(let a=0;a<4;a++) {
        const s=side(x,z,sideLen,sideLen,a);
        for(const k of [-1,1]){
          s.box(k*(r-.37),h,.09,.48,11.3,.44,trim);
          s.pane(k*1.21,h+.46,.06,1.88,3.8,65);
        }
        s.pane(0,h+5.39,.06,5.94,5.94,64);
      }
      for(let y of [0,4.55,11.54]) box(x,h+y,z,sideLen+.89,.55,sideLen+.89,trim,true);
      solids.push({x,z,w:sideLen,d:sideLen,bottom:h,h:h+12.1});
      h+=12.09;
    }
    crownOfBund(walls,lights,side,x,z,h,r,withClock,house);
    solids.push({x,z,w:r*1.54,d:r*1.54,bottom:h,h:h+2.36+r,cupola:r});
  }
  function terrace(x,z,h,start) {
    function decal(u,v,w,d,y,color) {
      const l=x+u-w/2,r=l+w,a=z+v+d/2,b=a-d;
      walls.face([l,h+y,a],[r,h+y,a],[r,h+y,b],[l,h+y,b],color);
    }
    decal(0,0,20.9,20.9,.007,0x97878d);
    const n=start?10:6,cell=20.4/n;
    for(let r=0;r<n;r++)for(let k=0;k<n;k++){
      const c=[0xcdc2bb,0xd0c4be,0xcbbdb7,0xc8bab5,0xd2c6c0,0xcfc2bc][(r*13+k*29+r*k)%6];
      decal((r+.5-n/2)*cell,(k+.5-n/2)*cell,cell-.04,cell-.04,.017,c);
    }
    for(const a of [-1,1]){
      decal(0,a*10.3,20.92,.11,.02,trim);decal(a*10.3,0,.11,20.92,.02,trim);
      if(start){
        decal(0,a*9.97,19.89,.13,.024,0xf5993a);decal(a*9.97,0,.13,19.89,.024,0xf5993a);
        for(let k=-9;k<=9;k++){
          decal(k,a*10.53,.57,.22,.021,0x52495a);decal(a*10.53,k,.22,.57,.021,0x52495a);
        }
      }
    }
  }
  function bund(x,z,w,d,f,other,a,b){
    const start=j===5&&a===-1&&b===1;
    const clock=a===-1&&((j===4&&b===1)||(j===1&&b===-1));
    const dome=!clock&&!start&&b===1&&j%2===0;
    const floors=start?6:clock?4:(j===5&&a===-1?3:int(3,6));
    const floor=3.9,h=6.6+floors*floor;
    const base=pick([0xf0d9bc,0xe4ccb4,0xe7c8ac,0xf2d6b5]);
    const logo=start?0:(j===5&&a===-1?1:clock?4:int(0,8));
    const house=quayHouse(j,a,b,base,logo);
    const {color:sandstone,deep,trim,metal,theme}=house;
    walls.house(h,house.n);
    building(x,z,w,d,h-.85,sandstone).h=h;
    for(const [y,thick,extra,c] of [[.1,.58,.48,deep],[.68,.18,.71,trim],[5.48,.43,.77,trim],[5.91,.17,.58,deep],
      [h-1.34,.42,.43,deep],[h-.92,.5,.96,trim],[h-.42,.28,.48,metal],[h-.14,.14,.24,trim]]){
      box(x,y,z,w+extra,thick,d+extra,c,true);
    }
    terrace(x,z,h,start);
    riverRoof(walls,lights,facade,house,x,z,h,clock||dome,start);
    if(clock||dome) cupola(x-2,z,h,clock?3.88:5.22,clock,house);
    for(let dir=0;dir<4;dir++){
      const s=side(x,z,w,d,dir),street=dir===f||dir===other;
      const count=5, cell=(w-1.3)/count;
      for(let k=0;k<count;k++){
        const u=(k-2)*cell;
        s.pane(u,.18,.07,3.14,5.05,random()<.23?66:65);
        for(let v=0;v<floors;v++){
          const y=6.13+floor*v;
          if(v===floors-1) s.pane(u,y+.05,.087,2.28,2.78,random()<.24?66:65);
          else{
            s.face(u,y+.37,.047,2.21,2.9,deep);
            s.pane(u,y+.42,.065,1.96,2.68,glass(theme==='liner'?0:theme==='post'?3:1,.13),house.glass);
            if(street) s.box(u,y+.23,.1,2.49,.18,.32,trim,true);
          }
        }
      }
      if(street){
        for(let k=0;k<=count;k++){
          const u=(k-count/2)*cell;
          s.box(u,.18,.23,.82,5.27,.46,trim);
          if(theme==='clock'||theme==='portico')s.box(u,6.07,.159,.45,h-7.34,.445,trim);
          s.box(u,h-1.9,.25,.95,.55,.57,trim);
          s.box(u,6.09,.24,.76,.45,.65,trim);
        }
        door(s,w,logo,'classic');
        s.box(0,4.55,.48,7.25,1.79,.59,house.cap,true);
        s.pane(0,4.63,.801,6.98,1.6,logo);
        s.box(0,4.24,.79,7.65,.36,1.74,trim,true);
        for(let k=0;k<9;k++)s.box(0,4.13,.45+k*.15,7.33,.13,.074,k%2?metal:0xc09462);
      }
      finishFront(s,walls,lights,house,h,dir,floors,street);
    }
    if(a===-1){
       const front=side(x,z,w,d,f);
       const choice=(j===5&&b<0)?33:pick([32,34,36,39]);
       const label=[undefined,39,34,37,32,35,36,38,32,39,33,38,35,34][house.slot]??choice;
       blade(front,8.4,6.52,label,metal);
       flags.add(front,h,house)
    }
  }
  function shikumen(x,z,w,d,f,other) {
    const floors=int(2,3), h=floors*3.3+4.64, brick=pick([0xaa5b4d,0xa35c50,0xb9614c,0x934e49]);
    const eaves=0x36364c,idx=homeNo++;
    walls=brickWalls;walls.house(h,0);
    building(x,z,w,d,h,brick).h=h+.42;
    box(x,h,z,w+1,.42,d+1,eaves,true);
    for(let k=0;k<3;k++) {
      const depth=d*(.85-k*.28),base=h+.42+k*.32;

      solids.push({x,z,w,d:depth,bottom:base,h:base+.32,detail:true});
    }
    tileRoof(walls,x,z,h,w,d,idx);
    for(let a=0;a<4;a++) {
      const s=side(x,z,w,d,a),width=a%2?d:w;
      const n=5,cell=(width-1)/n,street=a===f||a===other;
      for(let k=0;k<n;k++){
        const u=(k-2)*cell;
        if(k%2!==1 || !street) s.pane(u,.64,.072,2.15,2.79,glass(0,.24));
        for(let v=0;v<floors;v++){
          const y=4.44+v*3.3;
          s.pane(u,y+.48,.088,1.87,2.21,glass(2,.17));
          s.face(u,y+2.68,.095,2.34,.21,trim);
          s.face(u,y+.33,.095,2.18,.18,trim);
        }
      }
      tenement(s,walls,lights,h,width,idx,street,a===f,floors,names,wind);
      if(!street) continue;
      for(let k=0;k<15;k++) s.face((k-7)*width/15,3.75,.074,width/15-.16,.33,0xc78168);
      for(let k=0;k<=n;k++)s.box((k-n/2)*cell,.08,.06,.26,h,.2,0x734044);
      for(let k=0;k<floors;k++)s.box(0,4.08+3.3*k,.1,width,.23,.35,0xeac7a8);
      for(let k of [-1,1]) {
        const u=k*cell;
        s.box(u,.08,.19,3.24,3.58,.51,trim);
        s.face(u,.09,.48,2.48,3.28,0x342d40);
        s.box(u,3.66,.34,3.75,.29,1.16,eaves,true);
        s.box(u,3.95,.25,2.77,.34,.68,trim);
        s.box(u,4.28,.25,2.25,.2,.64,eaves);
        for(const a of [-1,1])s.face(u+a*.62,.2,.51,1.05,3.04,0x59323b);
      }
      s.box(0,3.21,.17,4.33,.95,.36,eaves);
      const shop=int(16,30);
      door(s,width,shop,'lane');
      s.pane(0,3.25,.38,4.2,.86,shop);
    }
    blade(side(x,z,w,d,f),-(f%2?d:w)/2+1.13,4.61,pick([35,36,37]),0xa32943);
    walls=block;
  }
  function lowRise(x,z,w,d,f,other,name,levels,style,billboard) {
    if(billboard) levels=Math.max(levels,4);
    const main=pick(stucco), accent=pick(accents);
    const gl=int(0,2), floor=3.12,h=4.85+floor*levels;
    building(x,z,w,d,h,main).h=h+.75;
    box(x,4.48,z,w+.64,.31,d+.64,trim,true);
    box(x,h,z,w+.78,.42,d+.78,trim,true);
    box(x,h+.42,z,w+.21,.28,d+.21,accent);
    box(x,h+.71,z,w-1,.04,d-1,0xa39b94);
    if(levels>1 || random()<.6) {
      box(x,h+.74,z,w*.39,1.53,d*.41,main);
      solids.push({x,z,w:w*.39,d:d*.41,bottom:h+.75,h:h+2.46});
      box(x,h+2.27,z,w*.39+.22,.19,d*.41+.22,trim);
      ac(x-w*.32,z+d*.12,h+.74,3.2,1.75);
    }
    ac(x+w*.28,z-d*.26,h+.74,2.6,1.55);
    const ins=side(x,z,w,d,f),W=f%2?d:w;
    if(billboard) ad(ins,W*.76,h-W*.38-.8);
    for(let a=0;a<4;a++){
      const s=side(x,z,w,d,a), width=a%2?d:w;
      const front=a===f, street=front||a===other;
      if (street) {
        const mode=int(0,2);
        store(s,width,front?name:int(16,30),accent,mode);
      } else {
        s.pane(0,.16,.04,2.3,2.68,56);
        s.box(0,2.92,.29,2.78,.18,.63,charcoal,true);
      }
      const n= Math.floor((width-1.25)/3.24), cell=(width-1.25)/n;
      for(let layer=0;layer<levels;layer++){
        const y=4.89+floor*layer;
        for(let t=0;t<n;t++){
          const u=(t+.5-n/2)*cell;
          if(front&&billboard&&y+2.7>h-W*.38-.8&&Math.abs(u)<W*.38) continue;
          const wd=(style===1?.94:style===2?.62:.78)*cell;
          s.pane(u,y+.47,.049,wd,2.05,glass(gl),street?0xffffff:0xd2c9c1);
          if(street&&style===2) s.face(u,y+.31,.06,wd+.25,.16,trim);
        }
        if(street && !(front&&billboard)){
          if(style===0) {
            s.box(0,y+.02,.52,width-.84,.19,1.13,trim,true);
            s.face(0,y+.21,1.077,width-1.02,.54,accent);
            s.box(0,y+.84,1.05,width-.92,.08,.09,trim,true);
          } else if (style===1) {
            s.box(0,y+2.57,.16,width-.15,.18,.43,trim,true);
          }
        }
      }
      if(street && style===2 && levels>0){
        for(let k=-1;k<=1;k+=2) s.box(k*(width/2-.49),.13,.15,.31,h,.31,trim);
      }
    }
    if(levels>0 && random()<.45) blade(ins, -(W/2-1.25),4.8,pick([33,34,35,36,38,39]),accent);
  }
  function tower(x,z,w,d,f,levels,spire=false) {
    const gl=pick([0,1,2,3]),steel=pick([0xc8d1cb,0x5f7681,0x375668,0x7a6e7d]);
    const base=5.75,h=base+levels*3.35, brand=spire?11:int(9,15);
    const horizontal=random()<.52;
    building(x,z,w,d,h,steel).h=h+.56;
    box(x,4.72,z,w+.58,.91,d+.58,trim,true);
    for(let a=0;a<4;a++) {
      const s=side(x,z,w,d,a),width=a%2?d:w;
      store(s,width,a===f?brand:int(9,15),charcoal,2);
      const count=Math.floor(width/3.58),cell=(width-.54)/count;
      for(let k=0;k<levels;k++){
        const y=base+k*3.35;
        for(let t=0;t<count;t++){
          const u=(t+.5-count/2)*cell;
          s.pane(u,y,.056,cell-(horizontal?.035:.21),horizontal?2.73:3.22,glass(gl,.055));
        }
        if(horizontal && k%4===0) s.box(0,y+2.86,.12,width+.48,.36,.28,charcoal,true);
      }
      if(!horizontal) {
        for(let t=0;t<=count;t+=2) s.box((t-count/2)*cell,base,.14,.24,h-base+.21,.34,trim,true);
      }
      if(a===f||a===(f+1)%4) {
        s.box(0,h-3.4,.19,10.3,2.48,.48,charcoal,true);
        s.pane(0,h-3.33,.46,10.15,2.28,brand);
      }
    }
    box(x,h,z,w+.72,.56,d+.72,trim,true);
    box(x,h+.56,z,w*.75,3.1,d*.75,steel);
    box(x,h+3.66,z,w*.75+.36,.38,d*.75+.36,trim);
    solids.push({x,z,w:w*.75,d:d*.75,bottom:h+.56,h:h+4.04});
    if(spire || levels>18){
      solids.push({x,z,w:w*.51,d:d*.51,bottom:h+4.04,h:h+7.14});
      solids.push({x,z,w:w*.33,d:d*.33,bottom:h+7.14,h:h+9.28});
      solids.push({x,z,w:2.13,d:2.13,bottom:h+9.28,h:h+13.6});
      box(x,h+4.04,z,w*.51,3.1,d*.51,charcoal);
      box(x,h+7.14,z,w*.33,2.14,d*.33,steel);
      box(x,h+9.28,z,2.13,4.32,2.13,trim);
      box(x,h+13.6,z,.57,7,.57,charcoal);
      box(x,h+20.6,z,.66,.68,.66,0xff5537);
    } else ac(x,z,h+4.04,4,2.53);
  }
  function hangar(x,z,w,d,f) {
    const h=int(8,13), color=pick([0x98b1b8,0xdbb883,0xb4b5b2,0x9fa7ab]),accent=pick([0xb9493c,0x315466,0xd58232]);
    building(x,z,w,d,h,color).h=h+.46;
    box(x,h,z,w+.82,.46,d+.82,accent,true);
    for(let n=0;n<3;n++){
      const a=x+w*(n-1)/3.3;
      box(a,h+.46,z,5.43,.85,d-3,0x8b999d);
      box(a,h+1.31,z,5.62,.14,d-2.89,0xd2d0c4);
      solids.push({x:a,z,w:5.62,d:d-2.89,bottom:h+.46,h:h+1.45,detail:true});
    }
    for(let a=0;a<4;a++) {
      const s=side(x,z,w,d,a),width=a%2?d:w;
      const count=Math.floor(width/6.16), cell=(width-1)/count;
      for(let t=0;t<count;t++){
        const u=(t+.5-count/2)*cell;
        s.box(u-cell/2,.07,.09,.29,h-.07,.27,accent);
        s.pane(u,h-2.4,.049,cell-.64,1.86,glass(0));
        if(a===f || (a===(f+2)%4 && t%2===0)){
          s.face(u,.11,.039,cell-.86,4.74,0x485365);
          for(let k=0;k<8;k++)s.face(u,.12+k*.55,.053,cell-1.18,.49,0x8d9ca5);
          s.box(u,4.78,.56,cell-.47,.25,1.18,accent,true);
        }
      }
      if(a%2===0) {
        s.box(0,5.12,.16,9.41,2.2,.37,accent);
        s.pane(0,5.21,.372,9.24,2.06,int(40,47));
      }
    }
  }
  function park() {
    for(const a of [-1,1]) for(const b of [-1,1]){
      const x=a*15,z=b*15;
      box(x,.085,z,21,.16,21,0xe7d5b4);
      box(x,.245,z,20.63,.04,20.63,0x80ab6a);
      // A terrace of sculpted evergreen trees and clipped hedging.
      for(const k of [-1,1]){
        const X=x+6*k,Z=z+5*b;
        const h=3.2+random()*2.25;
        plant?.(X,Z,.66+.247*(h-3.2)/2.25,k>0?1:2,.269,.831);
        solids.push({x:X,z:Z,w:.75,d:.75,h:h+2});
      }
      box(x,.3,z-4*b,12,.91,1.45,0x42865e);
      solids.push({x,z:z-4*b,w:12,d:1.45,h:1.19});
      box(x,.31,z-5.5*b,4.02,.31,.68,0xd28b51);
      solids.push({x,z:z-5.5*b,w:4,d:.68,h:.62});
    }
    box(0,.09,0,9.7,.52,9.7,trim);
    box(0,.61,0,9.11,.04,9.11,0x41d3cd);
    solids.push({x:0,z:0,w:9.7,d:9.7,h:.65});
    box(0,.65,0,2.3,.8,2.3,charcoal);
    if(district===51){
      for(let k=-3;k<=3;k++){
        const h=4.2+Math.cos(k*1.83)*2.46;
        box(k*.74,.65,Math.sin(k),.63,h,.63,k%2?0x147c86:0x54b8bd);
      }
    } else if(district===26) {
      for(let k=0;k<4;k++){
        const y=1.45+1.21*k, w=4.8-k;
        box(0,y,0,w,.22,w,0xffede0);
        box(0,y+.22,0,w-.25,.09,w-.25,0x54b8bd);
        box(0,y+.31,0,.6,.9,.6,0xd08558);
      }
    } else {
      // Stepped abstract public sculpture.
      for(let k=0;k<9;k++){
        const angle=k*.48, h=1.45+k*.74;
        box(Math.sin(angle)*1.2,h,Math.cos(angle)*.69,2.2,.74,1.55,k%2?0xf45d44:0xf99756);
      }
    }
  }
  const district=i*10+j;
  const downtown=i>=3&&i<=4&&j>=2&&j<=4;
  if([13,51,26].includes(district)) park();
  else if(i>=5 && j>=4) {
    hangar(0,-15,49,20,2);
    hangar(-13.5,15,23,20,0);tower(14.5,15,21,21,0,int(9,15));
  } else {
    for(const a of [-1,1])for(const b of [-1,1]){
      const w=i===0?21.6:int(19,23), d=i===0?21.6:int(19,23), x=a*(25.8-w/2),z=b*(25.8-d/2);
      const fx=a<0?1:3, fz=b<0?2:0;
      const f=i===0||random()<.5?fx:fz;
      const additional=(a===1&&b===(j%2===0?1:-1));
      if(i===0) bund(x,z,w,d,fx,fz,a,b);
      else if((downtown&&(a===b||random()<.38))||additional){
        const spire=district===33&&a===-1&&b===-1;
        tower(x,z,w,d,f,spire?25:int(8,downtown?20:i===1?12:16),spire);
      } else if(i===1) shikumen(x,z,w,d,f,f===fx?fz:fx);
      else {
        const levels=downtown?int(5,9):pick([2,3,3,4,5,6,7,8]);
        lowRise(x,z,w,d,f,f===fx?fz:fx,int(16,31),levels,int(0,2),a===-1&&b===1&&(j%2===1||i===2));
      }
    }
  }
  walls.finish(); panes.finish();lights?.finish();flags?.finish(group);
  brickWalls?.finish();names?.finish(group);wind?.finish(group);
  return {group,solids};
}
