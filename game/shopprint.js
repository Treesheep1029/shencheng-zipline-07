import * as T from 'three';
import {brands} from './city';
export const spotArt=[
  ['1936','锅贴','锅气十足','蟹粉生煎','鲜肉生煎','虾仁生煎','SHENG JIAN',0xaf2731,0xffc762,0x4b2733],
  ['1947','汤面','浓油赤酱','葱油拌面','黄鱼煨面','爆鱼面','LANE NOODLES',0x06665f,0xffbb67,0x41303b],
  ['1980','冰橙','一口入夏','柑橘汽水','盐汽水','冰梅汤','SODA POP',0xf35813,0xffe771,0x0e548d],
  ['1951','花房','一束月光','粉色芍药','大丽花','白玉兰','RED BLOOM',0xaa2850,0xffc09d,0x125650],
  ['1922','清茶','一盏清欢','西湖龙井','碧螺春','桂花乌龙','LAN TEA',0x156848,0xe6bc56,0x382b26],
  ['2007','甜品','今天不忙','奶油蛋糕','草莓甜筒','奶酪冻','PETIT CHAT',0xe85c74,0xffda88,0x783956],
  ['1931','弦乐','琴声悠悠','提琴修复','新弦调音','琴谱专柜','OCTAVE',0x164d76,0xdca549,0x452237],
  ['1944','小笼','笼仔新出','南翔小笼','小馄饨','糯米烧卖','BAO & SOUP',0xc42a14,0xffca71,0x4b2b28],
  ['1908','时光','叮当到站','纪念车票','老式挂钟','电车模型','TIME STOP',0x056149,0xffc363,0x27374a],
  ['1986','唱片','现在试听','复古黑胶','现场录音','磁带修复','AFTERGLOW',0x502995,0x65e9fc,0x201b40],
  ['1928','书局','开卷有光','新刊上市','旧书交换','文具专柜','PAGE ONE',0x9c3127,0xffcd79,0x174845],
  ['1991','便利','通宵营业','草莓牛乳','鲜果冰沙','零食专柜','ALL HOURS',0x1b78ba,0xffbd76,0xbc3238],
  ['1956','酥点','一口海棠','海棠糕','枣泥酥','鲜肉月饼','BEGONIA',0xac2720,0xffac43,0x512123],
  ['1935','烘焙','刚好出炉','黄油可颂','香草布丁','蝴蝶酥','LA MIE',0x9b4e1e,0xffc24c,0x543432],
  ['1977','电台','今晚开播','凌晨来信','夜色留声','城市记忆','ON AIR 07',0xac1a2a,0xfee5a4,0x193461],
  ['1932','影城','本周映期','天际线','午夜留声','最后一班','STAR CINEMA',0x652d6d,0xffc663,0x311b47]
].map(([year,seal,line,v1,v2,v3,mark,tone,trim,ink],index)=>({year,seal,line,items:[v1,v2,v3],mark,tone,trim,ink,index,title:brands[index+16]}));
const type='"Songti SC",STSong,"SimSun",serif',heavy='"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
export const hex=i=>'#'+i.toString(16).padStart(6,'0');
const xx=[0,270,560,837,1122],yy=[0,350,726,1054,1402];
export function printCut(id,img){
 const x=id%4,y=(id/4)|0,w=img.naturalWidth/1122,h=img.naturalHeight/1402;
 return [(xx[x]+2)*w,(yy[y]+2)*h,(xx[x+1]-xx[x]-4)*w,(yy[y+1]-yy[y]-4)*h]
}
export function cell(x,y,w,h,index,k=2){
 const s=1/2048,l=index%4*512+x,t=Math.floor(index/4)*512+y;
 return [(l+k)*s,1-(t+h-k)*s,(l+w-k)*s,1-(t+k)*s]
}
export const artBounds=[
 [0,0,224,328],[228,0,121,328],[353,0,159,235],
 [353,239,159,89],[0,332,512,136],[0,472,512,40]
];
function plate(c,spot,img){
 const {year,seal,line,items,mark,title,index}=spot;
 const ink=hex(spot.ink),gold=hex(spot.trim),tone=hex(spot.tone),white='#fff3cf';
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const frame=(x,y,w,h,color,b=1.5)=>{c.lineWidth=b;c.strokeStyle=color;c.strokeRect(x,y,w,h)};
 const text=(s,x,y,size,col,w,font=heavy)=>{
   c.font='900 '+size+'px '+font;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
 };
 const coin=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 box(0,0,512,512,ink);
 if(img?.naturalWidth)c.drawImage(img,...printCut(index,img),0,0,224,276);
 frame(4,4,216,318,white,3.5);
 const sh=c.createLinearGradient(0,180,0,272);sh.addColorStop(0,'#140b2b00');sh.addColorStop(1,ink);
 box(3,180,218,96,sh);
 text(title,112,256,38,white,207,type);
 text(line,112,289,27,gold,185);
 text('SINCE '+year+' • SHANGHAI',112,310,11,white,204,'Arial');
 box(228,0,121,328,tone);frame(233,6,111,314,gold,3);frame(239,11,99,303,gold);
 for(let j=0;j<2;j++){
   text(seal[j],290,82+j*104,93,ink,88,type);
   text(seal[j],287,78+j*104,93,white,88,type)
 }
 box(248,237,81,2,gold);coin(288,275,28,gold);coin(288,275,24,ink);
 text('沪',288,274,34,gold,68,type);
 box(353,0,159,235,'#192f34');frame(358,5,149,225,white,2);
 text(line,433,32,26,gold,137,type);box(371,55,124,1,white);
 for(let j=0;j<3;j++){
    text(items[j],433,78+j*39,24,white,124,type);
    coin(370,78+j*39,2.1,gold);coin(496,78+j*39,2.1,gold)
 }
 box(371,175,124,1,white);text('✦',433,197,27,gold,121);text(mark,433,219,10,white,120,'Arial');
 box(353,239,159,89,ink);frame(358,244,149,79,gold,3);
 text('营业中',433,272,36,white,138);text('O P E N',433,308,18,gold,120,'Arial');
 box(0,332,512,136,tone);frame(6,338,500,124,gold,3);
 frame(12,344,488,112,white);coin(67,400,45,ink);coin(67,400,41,gold);coin(67,400,37,ink);
 text(seal[0],67,398,50,white,71,type);
 text(title,292,395,76,ink,349,index%4===2?heavy:type);
 text(title,290,391,76,white,349,index%4===2?heavy:type);
 text(mark+'     •     SINCE '+year,292,437,21,gold,351,'Arial');
 box(0,472,512,40,ink);text('◆    '+mark+'      /      申 城    '+year+'    ◆',256,492,25,white,472)
}
function makeMap(size){
 const c=document.createElement('canvas');c.width=c.height=size;
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;
 return m
}
export function signage(){
 const atlas=makeMap(2048),inside=makeMap(1024),lobby=makeMap(1024),ctx=atlas.image.getContext('2d');
 const ill=new Image();
 function refresh(){
   for(let spot of spotArt){
      ctx.save();ctx.translate(spot.index%4*512,Math.floor(spot.index/4)*512);
      plate(ctx,spot,ill);ctx.restore()
   }
   atlas.needsUpdate=true
 }
 refresh();ill.onload=refresh;ill.src=window.LANEART[5];
 function windows(inside,ix){
 const b=inside.image.getContext('2d');b.fillStyle='#825349';b.fillRect(0,0,1024,1024);
 const room=new Image();
 room.onload=()=>{
    for(let n=0;n<16;n++){
       const col=n%4,row=Math.floor(n/4);
       let w=room.naturalWidth/4,h=room.naturalHeight/4;
       b.drawImage(room,(col+.035)*w,(row+.035)*h,.93*w,.93*h,col*256,row*256,256,256)
    }
    inside.needsUpdate=true
 };
 room.src=window.LANEART[ix]||window.LANEART[6];
 }
 windows(inside,6);windows(lobby,7);
 return {atlas,inside,lobby}
}
