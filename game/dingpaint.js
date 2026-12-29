import * as T from 'three';
import {routeStops} from './dingline';
import {style} from './look';
const {PI,sin}=Math;
const cream='#ffebbb',lily='#fff4cb',gold='#ffc76d',wine='#952d2c',ink='#1e222d',teal='#075953',moon='#0f333a',tan='#dda25a';
let printed;
export function chapterPress(){
 if(printed)return printed;
 const cv=document.createElement('canvas');cv.width=2048;cv.height=2048;
 const g=cv.getContext('2d'),set={};
 const font='"PingFang SC","Microsoft Yahei",sans-serif',serif='"Songti SC","STSong","Noto Serif SC",serif';
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function line(pts,c,w){g.lineWidth=w;g.strokeStyle=c;g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.stroke()}
 function flower(x,y,size,color,seed=0){
    g.save();g.translate(x,y);g.rotate(seed);
    for(let i=0;i<6;i++){
       g.rotate(PI/3);g.beginPath();g.ellipse(0,-size*.57,size*.254,size*.513,0,0,2*PI);g.fillStyle=color;g.fill()
    }
    g.fillStyle=gold;g.beginPath();g.arc(0,0,size*.2,0,2*PI);g.fill();g.restore()
 }
 function type(t,x,y,n,c,w,f=font,weight=880){
    g.fillStyle=c;g.font=weight+' '+n+'px '+f;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y,w)
 }
 function frame(x,y,w,h,c,n=3){
    g.lineWidth=n;g.strokeStyle=c;g.strokeRect(x,y,w,h)
 }
 function panel(key,x,y,w,h,c,draw){
    g.save();g.translate(x,y);
    g.beginPath();g.rect(0,0,w,h);g.clip();if(c)box(0,0,w,h,c);draw(w,h);
    g.restore();set[key]=[x+2,y+2,w-4,h-4]
 }
 panel('17',0,0,512,256,ink,()=>{
    frame(13,12,486,232,tan,8);
    type('17',252,149,233,gold,399,'"Avenir Next",Arial',930);
    for(let j=0;j<8;j++)box(71+j*49,9,3,6,ink)
 });
 panel('low',512,0,768,256,teal,()=>{
    frame(12,13,744,230,tan,4);
    type('申 城 電 車',384,104,134,cream,696,serif);
    type('SHENCHENG   •   17   /   TROLLEYBUS',384,202,35,gold,639)
 });
 panel('ticket',1280,0,768,256,cream,()=>{
    frame(13,10,742,234,wine,6);
    type('全  程  車  票',384,74,71,wine,663,serif);type('当 日 有 效    •    十 七 路',384,181,47,moon,667)
 });
 panel('flowers',0,256,1024,256,moon,()=>{
    for(let m of [1,-1]){
       g.save();if(m<0){g.translate(1024,0);g.scale(-1,1)}
       line([[16,13],[320,13],[378,73]],tan,6);line([[16,237],[320,237],[378,177]],tan,6);
       for(let j=0;j<3;j++)line([[0,81+j*42],[253-j*36,81+j*42],[299,128]],j===1?cream:tan,6);
       flower(306,128,60,cream,jitter(m));flower(192,72,28,'#f59272');flower(134,194,26,gold,.6);
       g.restore()
    }
    for(let i=0;i<4;i++)frame(380+i*8,22+i*8,264-i*16,212-i*16,i%2?moon:tan,4);
    type('17',509,146,164,lily,315,'"Avenir Next",Arial',950);
 });
 function jitter(m){return m*.19}
 panel('blue',1024,256,1024,256,cream,()=>{
    box(0,0,212,256,wine);type('17',106,147,134,lily,187,'Arial');
    frame(218,10,793,236,moon,5);
    type('渡 口　　鐘 樓　　明 珠',610,91,74,teal,732,serif);
    type('观潮渡口　·　豫园灯市　·　旧车场',610,191,39,wine,692)
 });
 panel('arrival',0,512,1024,256,'#552c29',()=>{
    frame(19,16,986,224,gold,4);flower(115,128,65,cream,.2);flower(909,128,65,cream,.2);
    type('到 站 請 響 鈴',511,104,88,lily,648,serif);
    type('PLEASE  RING  FOR  THE  NEXT  STOP',512,190,28,gold,615)
 });
 panel('pearl',1024,512,1024,256,teal,()=>{
    frame(15,13,994,230,cream,4);
    for(let k=0;k<6;k++)flower(84+k*162,134+sin(k)*54,36,lily,.2*k);
    box(222,37,577,178,'#16423e');type('玉 蘭 號',512,135,126,gold,514,serif)
 });
 panel('plan',0,768,1536,384,cream,()=>{
    frame(14,12,1508,360,teal,5);type('十 七 路　　/　　環 形 綫',768,66,53,moon,692,serif);
    box(72,129,1392,7,wine);
    routeStops.forEach(({name},i)=>{
       let x=i*87+72;box(x-12,121,24,24,wine);box(x-5,127,10,10,lily);
       name.split('').forEach((t,j)=>type(t,x,182+j*48,41,moon,68))
    })
 });
 panel('step',1536,768,512,256,wine,()=>{
    frame(13,13,486,230,cream);type('前 門 上 車',256,89,85,lily,451,serif);
    type('请 保 管 好 车 票',256,186,42,cream,431)
 });
 panel('morning',1536,1024,512,512,'#ffc66f',()=>{
    frame(16,16,480,480,ink,5);box(35,35,442,145,teal);
    type('申 江 早 報',256,106,85,cream,402,serif);
    for(let i=0;i<7;i++)for(let j=0;j<3;j++)box(55+j*141,227+31*i,118,7,'#7c4935');
    flower(381,283,89,lily,.32)
 });
 panel('bell',0,1152,512,256,'#172539',()=>{
    frame(9,8,494,240,cream,5);type('下 车',256,129,142,cream,424)
 });
 panel('up',512,1152,512,256,'#a22930',()=>{
    frame(9,8,494,240,cream,5);type('上 车',256,129,142,cream,424)
 });
 panel('licence',1024,1152,512,256,'#ffb73e',()=>{
    frame(9,8,494,240,moon,8);type('申 E·1707',256,133,133,ink,459)
 });
 panel('radio',0,1408,768,256,'#772c34',()=>{
    type('午 夜 電 臺',384,99,106,cream,691,serif);
    type('FM   1 0 7 . 7      /      申  城',384,195,54,gold,692);
    frame(11,10,746,236,tan,5)
 });
 panel('lantern',768,1408,768,256,'#124e55',()=>{
    frame(11,10,746,236,tan,5);type('灯 市 今 宵',384,100,113,lily,587,serif);
    type('月  上  柳  梢　 一  路  生  花',384,195,42,gold,695)
 });
 panel('record',0,1664,1024,256,teal,()=>{
    type('夜校请提前一站按铃',512,129,83,cream,872,serif);frame(13,10,998,236,cream)
 });
 panel('fare',1024,1664,512,256,wine,()=>{
    frame(9,8,494,240,tan,5);type('售 票',256,128,131,lily,397,serif)
 });
 panel('plate',1536,1536,512,512,moon,()=>{
    for(let j=0;j<3;j++){g.lineWidth=8;g.strokeStyle=tan;g.beginPath();g.arc(256,256,240-j*10,0,PI*2);g.stroke()}
    type('電 車',256,185,132,cream,375,serif);type('17',256,361,195,gold,383,'Arial')
 });
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 printed={set,map,material:style(new T.MeshBasicMaterial({map,alphaTest:.23,side:T.DoubleSide}),'screen')};return printed
}

export class Placards{
 constructor(){this.xyz=[];this.uv=[];this.faces=[]}
 plate(key,x,y,z,w,h,yaw=0,pitch=0,zrot=0){
    const {set}=chapterPress(),[u,v,l,d]=set[key],i=this.xyz.length/3;
    const q=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,zrot,'YXZ'));
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
       const p=new T.Vector3((a-.5)*w,(.5-b)*h,0).applyQuaternion(q);
       this.xyz.push(x+p.x,y+p.y,z+p.z);this.uv.push((u+l*a)/2048,1-(v+d*b)/2048)
    }
    this.faces.push(i,i+2,i+1,i,i+3,i+2)
 }
 mesh(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
    geo.setIndex(this.faces);geo.computeVertexNormals();return new T.Mesh(geo,chapterPress().material)
 }
}
