import {marks} from './raceprint';
import {skyBlocks} from './yunLayout';
const shops=[
   ['时光修理所','CLOCKWORKS'],['报时咖啡','CAFÉ  ·  00:07'],['春风裁缝','TAILOR'],['红绳洗衣坊','LAUNDRY'],
   ['百声唱片行','VINYL & TAPE'],['声声慢','RADIO · 107.7'],['白玉兰书局','BOOKS'],['观星杂货铺','STARDUST'],
   ['云上大戏院','SKY CINEMA'],['场记照相馆','PHOTO STUDIO'],['摆渡人','FERRIES'],['小船邮局','SKY MAIL'],
   ['长线风筝店','KITE WORKS'],['轻舟茶室','TEAHOUSE'],['失物招领处','LOST & FOUND'],['明天总站','TERMINAL']
];
const ink='#202239',cream='#fff0b7',gold='#ffc365',green='#074351';
const serif='"Songti SC","STSong","Noto Serif CJK SC",serif';
export const stationMark=i=>[(i%2)*768,Math.floor(i/2)*192,768,192];
export const shopMark=i=>[(i%4)*512,768+Math.floor(i/4)*144,512,144];
export const windowMark=i=>[(i%8)*208,1344,208,384];
export const doorMark=i=>[i%3*320,1728,320,320];
export const decoMark=i=>[1536,192*i,512,192];
const swatch=['#175467','#bc3539','#343262','#167761','#981b38','#32435f','#0e5476','#cb3a29'];
function badge({c,ink:txt,box,path}){
    function rect(x,y,w,h,tone,weight=2){c.strokeStyle=tone;c.lineWidth=weight;c.strokeRect(x,y,w,h)}
    function disc(x,y,r,tone,weight=0){
       c.beginPath();c.arc(x,y,r,0,2*Math.PI);
       if(weight){c.strokeStyle=tone;c.lineWidth=weight;c.stroke()}else{c.fillStyle=tone;c.fill()}
    }
    function label(...args){txt(...args)}
    function sun(x,y,r,color){
       c.save();c.translate(x,y);
       for(let i=0;i<14;i++){
          path('M-3 -14 L-6 -'+r+' L6 -'+r+' L3 -14 Z',color);c.rotate(Math.PI/7)
       }
       disc(0,0,10,color);c.restore()
    }
    for(let {i,name,en} of skyBlocks){
       let [x,y,w,h]=stationMark(i);
       c.save();c.translate(x,y);
       box(0,0,w,h,green);
       box(8,8,160,h-16,swatch[i],3);
       rect(7,7,w-14,h-14,cream,5);rect(16,16,w-32,h-32,gold,1.6);
       disc(90,92,59,cream,4);disc(90,92,64,gold,2);
       label('0'+(i+1),90,95,73,cream,103);
       label('云 海 线',90,164,19,cream,109);
       label(name.split('').join(' '),419,80,94,cream,414,0,'center',serif);
       label(en,417,147,30,gold,363);
       label('◀',684,67,67,cream,85);label('下 一 站',681,119,17,cream,99);
       label(skyBlocks[(i+1)%8].name,681,148,21,gold,114);
       c.restore()
    }
    for(let [i,[text,en]] of shops.entries()){
       let [x,y,w,h]=shopMark(i),dark=i%4!==1;
       let col=swatch[(i>>1)+i%2&7],fg=dark?cream:col,bg=dark?col:cream;
       c.save();c.translate(x,y);box(0,0,w,h,bg);
       rect(6,6,w-12,h-12,fg,3);rect(11,11,w-22,h-22,fg,1);rect(14,14,w-28,h-28,fg,1);
       label(text,w*.5,63,69,fg,w-84,0,'center',serif);label(en,w*.5,115,21,fg,w*.5);
       for(let xx of [33,w-33])sun(xx,73,19,fg);
       c.restore()
    }
    for(let [i,a,b] of [[0,'云 海 里','YUN HAI  LI   ·   1932'],[1,'明天总站','EIGHTH   STATION'],[2,'云海线  08','CLOUD  EXPRESS'],[3,'失物招领','FOUND  IN  THE  RAIN']]){
       let [x,y,w,h]=decoMark(i);c.save();c.translate(x,y);
       box(0,0,w,h,i===2?cream:green);
       let fg=i===2?ink:cream;
       rect(9,8,w-18,h-16,fg,5);rect(16,15,w-32,h-30,gold,2);
       label(a,256,83,89,fg,432,0,'center',serif);label(b,256,148,24,i===2?ink:gold,396);
       c.restore()
    }
    for(let i=0;i<8;i++){
       let [x,y,w,h]=windowMark(i);c.save();c.translate(x,y);
       let cold=i===2||i===6,shade=cold?'#142d53':'#753a32';
       box(0,0,w,h,shade);
       const glass=c.createLinearGradient(0,0,52,364);
       for(let [t,q] of (cold?[[0,'#669bcc'],[.43,'#f1e6dc'],[.71,'#83bbe0'],[1,'#244669']]:[[0,'#e26931'],[.43,'#ffd16a'],[.68,'#fff4af'],[1,'#bf4227']]))glass.addColorStop(t,q);
       box(10,8,w-20,h-16,glass);
       for(let j=0;j<=14;j++)box(11,10+j*24,w-22,4,'#75204817');
       let l=42+(i*23)%76;
       box(108,0,3,l,shade);disc(109,l+9,15,'#fffccc');
       path('M73 '+l+' L95 '+(l-21)+' L121 '+(l-21)+' L151 '+l+' Z',shade);
       path('M11 9 L68 9 Q65 166 37 211 L60 373 L10 373 Z',i%2?'#f7d8adbf':'#963445ad');
       path('M198 8 L133 8 Q137 154 178 224 L143 375 L198 375 Z',i%3?'#fcf4cb80':'#a95261a6');
       if(i%2){
          box(27,294,132,18,shade);box(41,298,7,83,shade);box(138,298,6,83,shade);
          path('M60 294 L58 276 L54 267 L67 250 L64 238 L81 238 L78 249 L91 267 L80 294 Z',shade);
          path('M68 243 Q81 220 51 219 M73 248 Q69 231 101 223 M68 228 L56 189',shade,3);
          for(let [u,v] of [[52,217],[56,189],[101,221]])disc(u,v,10,'#cc4145')
       }else{
          for(let j=0;j<5;j++){
             let u=33+j*26,l=159+((i+j*23)%118);
             box(u,l,19,373-l,shade);box(u+3,l+8,13,3,gold)
          }
       }
       rect(7,7,w-14,h-14,ink,12);rect(13,14,w-26,h-28,gold,2);
       for(let j of [69,133])box(j,12,7,h-22,shade);
       box(9,91,w-18,8,ink);box(8,206,w-16,9,shade);
       if(i%3===0)for(let j=0;j<5;j++)path('M104 94 L'+(17+j*43)+' 10',shade,5);
       c.restore()
    }
    for(let i=0;i<3;i++){
       let [x,y,w,h]=doorMark(i);
       c.save();c.translate(x,y);
       box(0,0,w,h,ink);
       for(let j of [0,1]){
          box(j*160+8,8,145,307,[green,'#7f3434','#343350'][i]);
          rect(j*160+14,18,130,185,'#de9854',4);rect(j*160+14,216,130,89,'#bf8052',3);
          rect(j*160+21,24,116,170,ink,5);rect(j*160+23,222,112,76,ink,4);
          let u=160+(j?1:-1)*29;
          disc(u,169,15,ink);disc(u,170,12,gold,5);disc(u,178,11,gold,3);
          for(let k=0;k<7;k++)disc(j*160+19+20*k,11,3,gold)
       }
       c.restore()
    }
}
export const yunPrint=marks(2048,2048,badge);
