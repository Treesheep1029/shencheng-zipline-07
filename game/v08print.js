// Screen-print sheets on the V-08. The plates all use the same ink and paper.
// Only the small backlit station glass needs to change when the dial is turned.
import * as T from 'three';
import {style} from './look';
import {programArt} from './playlist';
const milk='#fff2ce',navy='#142243',blue='#067682',aqua='#71e9d3',orange='#ff9138',red='#f64232',sun='#ffdb54';
let sheet,nowPlaying,dial,disc;
function stock(w,h){
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   return [cv.getContext('2d'),map]
}
function tools(c){
    function box(x,y,w,h,f,r=0){
       c.fillStyle=f;
       if(!r){c.fillRect(x,y,w,h);return}
       c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
    }
    function print(t,x,y,px,f,limit,italic=false,anchor='center',weight=900){
       c.save();c.translate(x,y);c.transform(1,0,italic?-.196:0,1,0,0);
       c.font=weight+' '+px+'px "Arial Black","PingFang SC","Microsoft YaHei",Arial,sans-serif';
       c.fillStyle=f;c.textAlign=anchor;c.textBaseline='middle';c.fillText(t,0,0,limit);c.restore()
    }
    function poly(f,...points){
       c.beginPath();
       for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
       c.closePath();c.fillStyle=f;c.fill()
    }
    function wing(x,y,a){
       c.save();c.translate(x,y);c.scale(a,a);
       box(-82,-82,164,164,sun,82);
       box(-80,4,160,6,orange);box(-75,20,150,11,orange);box(-67,36,134,10,red);
       box(-54,52,108,8,red);box(-38,66,76,6,red);
       poly(navy,-123,57,-46,11,-99,-79,-14,-39,26,-66,70,-68,107,-87,84,-46,134,-27,77,-20,
            34,21,-11,24,-67,73,-53,37);
       poly(blue,-48,10,-99,-79,-41,-49,4,-8,54,-9,22,18,-11,24,-67,73,-48,29,-115,54);
       poly(milk,-86,-67,-40,-46,5,-14,58,-12,-12,-1);
       poly(milk,3,3,56,-7,25,11,-6,16);box(56,-50,12,12,milk,6);
       poly(milk,93,-14,103,10,129,10,110,25,116,52,93,37,71,52,76,26,56,10,83,10);
       c.restore()
    }
    return {box,print,poly,wing}
}
function paper(){
    let [c,map]=stock(1536,1280),{box,print,poly,wing}=tools(c);
    // 1472 × 592 side boards.
    c.save();c.translate(12,12);
    box(0,0,1472,592,navy,55);box(6,6,1460,580,milk,49);
    c.beginPath();c.roundRect(12,12,1448,568,44);c.clip();
    for(let j=0;j<10;j++){
        poly('#f5e5c1',270,285,190*j-850,790,190*j-770,790)
    }
    poly(orange,0,504,719,504,813,422,1500,422,1500,604,0,604);
    poly(red,0,529,732,529,828,448,1500,448,1500,550,0,550);
    poly(blue,0,555,741,555,838,471,1500,471,1500,602,0,602);
    for(let i=0;i<4;i++)poly(blue,1180+78*i,22,1220+78*i,22,1170+78*i,94,1130+78*i,94);
    for(let y of [159,223,287,351])box(-14,y,277,28,orange,14);
    wing(252,256,2.02);
    box(519,41,240,56,navy,28);print('沪  ·  V-08',637,72,45,milk,187,true);
    print('夜  班  专  递',931,74,47,red,266,true);
    print('飞燕速递',951,274,218,orange,904,true);
    print('飞燕速递',946,260,218,navy,904,true);
    print('S W A L L O W    E X P R E S S',956,397,51,blue,814,true);
    print('申 城  ⑦  黄 浦 两 岸',328,476,42,navy,522,false);
    print('风 雨 无 阻  ・  彻 夜 通 达',1136,533,51,milk,554,true);
    c.restore();
    // Back door insignia. Two hinges, one matching image.
    c.save();c.translate(12,624);
    box(0,0,850,520,navy,27);box(5,5,840,510,milk,24);
    for(let i of [-1,1]){
       for(let j=0;j<5;j++)box(425+i*(286+j*15)-48,137+j*33,96,12,[sun,orange,red,blue,navy][j],6);
       print(i===1?'08':'V',425+295*i,83,82,blue,112,true);
    }
    wing(425,189,1.93);
    print('飞燕速递',424,409,106,navy,667,true);
    print('S W A L L O W    E X P R E S S',425,480,32,red,593,false);
    c.restore();
    box(878,625,648,162,sun,22);box(885,631,634,150,navy,17);
    print('沪 A · 07108',1204,713,115,milk,598);
    box(879,811,623,133,navy,14);print('夜 班 电 台',1193,885,102,milk,579,true);
    box(879,966,623,112,orange,21);print('☾  FM  /  V • 08',1191,1023,81,navy,551,true);
    box(12,1161,447,102,red,22);print('轻  拿  轻  放',233,1216,63,milk,401);
    box(475,1161,491,102,aqua,22);print('沪  ·  黄 浦 站',717,1216,64,navy,441);
    box(982,1107,520,152,navy,19);print('ON AIR',1243,1189,114,'#ff6d49',465,true);
    return style(new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.44}),'sign')
}
const plates=[[12,12,1472,592],[12,624,425,520],[437,624,425,520],[878,625,648,162],[879,811,623,133],
   [879,966,623,112],[12,1161,447,102],[475,1161,491,102],[982,1107,520,152]];
export function prints(){
   const p=[],uv=[],i=[];
   return {
      at(idx,x,y,z,w,h,s=0){
         let [u,v,a,b]=plates[idx],n=p.length/3;
         for(let [r,t] of [[0,0],[1,0],[1,1],[0,1]]){
            p.push(x+(s?0:r-.5)*w,y+(.5-t)*h,z-(s===2?0:s)*(r-.5)*w);
            uv.push((u+1+(a-2)*r)/1536,1-(v+1+(b-2)*t)/1280)
         }
         i.push(n,n+2,n+1,n,n+3,n+2)
      },
      mesh(){
         let geo=new T.BufferGeometry();
         geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
         geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(i);geo.computeVertexNormals();
         return new T.Mesh(geo,sheet||=paper())
      }
   }
}
export function album(){
    if(!disc){
       const [ctx,map]=stock(512,344);
       disc={ctx,map,mat:style(new T.MeshBasicMaterial({map}),'sign')};
       sleeve()
    }
    let m=new T.Mesh(new T.PlaneGeometry(.652,.438),disc.mat);
    m.rotation.y=Math.PI;
    return m
}
function sleeve(song){
    if(!disc)return;
    const {ctx:c,map}=disc,{box,print,wing}=tools(c),color=song?.tone||sun;
    box(0,0,512,344,navy);
    wing(255,137,1.321);box(0,271,512,73,color);
    print(song?.title||'飞 燕 信 箱',254,311,43,navy,481,true);
    map.needsUpdate=true;
    const src=song?.cover&&programArt(song.cover);
    if(!src)return;
    const img=new Image(),id=nowPlaying;
    img.onload=()=>{
       if(id!==nowPlaying)return;
       let w=img.width,h=img.height,scale=Math.max(512/w,266/h);
       c.drawImage(img,(w-512/scale)/2,(h-266/scale)/2,512/scale,266/scale,0,0,512,266);
       box(13,16,147,44,navy,6);print(song.station,86,39,26,milk,129,true);
       map.needsUpdate=true
    };
    img.src=src
}
export function stationGlass(){
    if(!dial){
       const [ctx,map]=stock(816,192);
       dial={ctx,map,mat:style(new T.MeshBasicMaterial({map}),'screen')};
       nowPlaying='';tune()
    }
    return new T.Mesh(new T.PlaneGeometry(1.16,.273),dial.mat)
}
export function tune(song,mute=false){
    let key=mute?'silent':song?.id||'off';
    if(!dial||key===nowPlaying)return;
    nowPlaying=key;sleeve(mute?null:song);
    let {ctx,map}=dial,{box,print}=tools(ctx),tint=mute?orange:song?.tone||aqua;
    box(0,0,816,192,'#0d1428');
    box(9,13,21,21,tint,11);
    print(mute?'暂时静音':song?.station||'FM  V-08',50,29,42,tint,268,false,'left');
    print(mute?'待机中':song?.genre||'移动电台',789,31,44,tint,381,false,'right');
    print(mute?'稍后回来':song?.title||'欢迎点歌',404,112,93,milk,773,true);
    box(18,173,780,4,tint);
    map.needsUpdate=true
}
