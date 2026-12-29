import * as T from 'three';
import {Batch} from './scenery';
import {style} from './look';
import {lines} from './coachline';
const {PI,sin,cos}=Math,font='"PingFang SC","Microsoft YaHei",sans-serif';
const inks=['#bc2429','#246dac','#0d5649','#37226e','#b54c21','#0c7377','#9f2137'];
const latins=['RIVERSIDE','CLOUD AIRPORT','LANTERN FAIR','MIDNIGHT','JIANGWAN','LILONG','CINEMA'];
const text=(g,s,x,y,size,color,max=600,align='left',type=font)=>{
    g.fillStyle=color;g.font='900 '+size+'px '+type;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y,max)
};
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function dot(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()}
const white='#fff6d9',night='#0b1630',amber='#ffce55';
function ink(rgb){return '#'+rgb.toString(16).padStart(6,'0')}
const coords=new Map();
let regular;
function posters(){
    let cv=document.createElement('canvas');cv.width=cv.height=2048;
    let g=cv.getContext('2d');
    const place=(id,x,y,w,h,draw)=>{
      g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
      draw();
      g.restore();
      coords.set(id,[(x+3)/2048,1-(y+h-3)/2048,(x+w-3)/2048,1-(y+3)/2048])
    };
    for(let line of lines){
      const {name,number,body,stops,index:i}=line,paint=ink(line.paint),trim=ink(line.trim),deep=inks[i],trolley=body===2;
      for(let o of stops){
        const k=o.key;
        place(k,k%4*512,Math.floor(k/4)*128,512,128,()=>{
           rect(g,0,0,512,128,deep);rect(g,110,6,396,116,white);
           text(g,number,55,55,74,white,88,'center','Arial');
           text(g,'申 城 公 交',55,103,15,white,90,'center');
           text(g,o.name,124,48,59,night,331);
           dot(g,476,45,21,deep);text(g,String(o.id+1),476,46,28,white,33,'center','Arial');
           rect(g,125,82,364,2,deep);
           text(g,'下一站  →  '+stops[(o.id+1)%6].name,125,104,23,deep,230);
           text(g,'SH   /   '+latins[i],490,103,17,deep,133,'right','Arial')
        });
      }
      place(42+i,(42+i)%4*512,Math.floor((42+i)/4)*128,512,128,()=>{
         const bg=trolley?white:'#0a1220',fg=trolley?deep:amber;
         rect(g,0,0,512,128,bg);
         text(g,number,69,68,91,fg,115,'center','Arial');rect(g,138,19,4,90,fg);
         text(g,name,326,55,68,fg,328,'center');
         text(g,latins[i]+'    ·    CIRCULAR',326,104,20,trolley?deep:'#ff9740',330,'center','Arial');
         if(!trolley)for(let x=3;x<511;x+=4)rect(g,x,0,1.1,128,'#0a11233e')
      });
      place(49+i,(49+i)%4*512,Math.floor((49+i)/4)*128,512,128,()=>{
         rect(g,0,0,512,128,deep);rect(g,11,11,490,106,white);rect(g,16,16,480,96,deep);
         for(let n=0;n<3;n++){
           rect(g,31+n*10,40+22*n,102-n*10,11,white);rect(g,379,40+22*n,102-n*10,11,white)
         }
         text(g,trolley?'申  城  電  車':'申  城  巴  士',256,55,51,white,217,'center');
         text(g,'S H E N    •    L I N E S',256,94,17,white,226,'center','Arial')
      });
      place(56+i,i%4*512,(14+Math.floor(i/4))*128,512,128,()=>{
        rect(g,0,0,512,128,paint);
        dot(g,391,65,42,trim);
        const skyline=[26,51,42,73,63,38,51,47,43,92,61,40,21,68,56,32,51,58,63,33,19,61,32];
        for(let [n,h] of skyline.entries()){
           let x=9+n*22;
           rect(g,x,118-h,n===9?14:22,h,deep);
           if(n%5===2)rect(g,x+7,103-h,7,37,deep);
           if(n%4===1)for(let j=109;j>126-h;j-=10)rect(g,x+4,j,7,4,trim)
        }
        for(let x of [94,286,342]){
           rect(g,x-2,13,5,76,white);dot(g,x,31,x===94?11:6,white);dot(g,x,68,14,white)
        }
        for(let j=0;j<2;j++){
           g.beginPath();
           for(let x=0;x<518;x+=2)g.lineTo(x,103+j*6+sin(x*.021)*9);
           g.strokeStyle=j?white:trim;g.lineWidth=j?3:6;g.stroke()
        }
        rect(g,0,117,512,11,paint)
      })
    }
    let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    regular=style(new T.MeshBasicMaterial({map:tex}),'screen');
}
// Uses one atlas for all illuminated front plates and six stops on each line.
export class Signboard extends Batch{
 constructor(){super();if(!regular)posters();this.uv=[]}
 plate(id,x,y,z,w,h,angle=0){
    const [l,b,r,t]=coords.get(id),cx=w*.5*cos(angle),cz=-w*.5*sin(angle);
    this.face([x-cx,y-h*.5,z-cz],[x+cx,y-h*.5,z+cz],[x+cx,y+h*.5,z+cz],[x-cx,y+h*.5,z-cz],0xffffff);
    this.uv.push(l,b,r,b,r,t,l,t)
 }
 finish(){
    let m=this.mesh(regular,false);m.geometry.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));return m
 }
}
