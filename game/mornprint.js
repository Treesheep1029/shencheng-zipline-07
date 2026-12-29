import * as T from 'three';
import {Batch} from './scenery';
import {lanes07,morningStalls,tag07} from './mornbook';
const {floor,cos,sin,PI}=Math;
const blue='#113951',brick='#b32522',paper='#ffe9b7',gold='#efaf48',ink='#213043';
const serif='"Songti SC","Noto Serif CJK SC","STSong","SimSun",serif';
const sans='"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
const kai='"Kaiti SC","STKaiti","KaiTi",'+serif;
const css=n=>'#'+n.toString(16).padStart(6,'0');
export const cuts07=[];
// Shared print run. Draw the horizontal shopboards, all 48 price slips,
// gateway enamel plates and rectangular cloth banners into a single atlas.
export function handbill(){
   const cv=document.createElement('canvas');cv.width=cv.height=2048;
   let g=cv.getContext('2d',{alpha:false});
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const frame=(x,y,w,h,c,r)=>{g.strokeStyle=c;g.lineWidth=r;g.strokeRect(x,y,w,h)};
   function disc(x,y,r,c){g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()}
   function text(msg,x,y,size,c,width,font=sans,weight=800){
      g.font=weight+' '+size+'px '+font;g.fillStyle=c;
      g.textAlign='center';g.textBaseline='middle';g.fillText(msg,x,y,width)
   }
   function line(t,x0,x1,y,size,c,font=serif){
      const n=t.length,k=(x1-x0)/n;
      for(let j=0;j<n;j++)text(t[j],x0+(j+.5)*k,y,size,c,k*1.002,font,900)
   }
   function emblem(x,y,r,c){
      g.save();g.translate(x,y);
      for(let i=0;i<5;i++){
         g.rotate(.4*PI);g.beginPath();
         g.ellipse(0,-r*.61,r*.175,r*.443,0,0,2*PI);
         g.fillStyle=c;g.fill()
      }
      disc(0,0,r*.13,c);g.restore()
   }
   function stamp(key,x,y,w,h,fill,draw){
      cuts07[key]=[x+2,y+2,w-4,h-4];
      g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
      rect(0,0,w,h,fill);draw();g.restore()
   }
   rect(0,0,2048,2048,ink);
   for(let v of morningStalls){
      const i=v.id,x=i%4*512,y=floor(i/4)*144,deep=css(v.color),trim=css(v.trim);
      const col=[1,6,10,14].includes(i),fg=col?ink:paper,bg=col?paper:deep;
      stamp(i,x,y,512,144,bg,()=>{
         frame(9,8,494,128,fg,2);rect(9,10,494,6,col?deep:trim);
         rect(9,125,494,4,col?deep:trim);
         disc(66,71,42,col?deep:trim);disc(66,71,39,bg);disc(66,71,35,col?deep:trim);
         text(tag07(i),66,73,47,col?paper:ink,59,'Georgia,'+sans,900);
         let f=v.style===1?kai:v.style===2?serif:sans;
         line(v.name,121,474,67,74,fg,f);
         text('永  安    ·    '+lanes07[i>>2].label+'    /    第 '+tag07(i)+' 号',294,109,15,fg,307,sans,700);
         for(let s of [20,492])for(let z of [28,116])disc(s,z,3.5,fg)
      });
      for(let j=0;j<3;j++){
         stamp(16+i*3+j,x+134*j,y+576,134,144,paper,()=>{
            frame(8,7,118,129,brick,2);rect(10,11,114,26,brick);
            text('永 安 菜 场',67,24,15,paper,102);
            text(v.items[j],67,70,37,ink,106,kai);
            rect(27,97,80,2,brick);
            line(['时 鲜','今 早','尝 鲜','本 地'][(i+j)%4],23,111,116,19,brick,sans)
         })
      }
      stamp(64+i,x+402,y+576,110,144,deep,()=>{
         frame(7,8,96,128,trim,2.5);
         text(v.host[0],55,58,61,paper,75,serif);
         text('第 '+tag07(i)+' 摊',55,107,19,trim,91)
      })
   }
   for(let v of lanes07){
      let deep=css(v.color),vivid=[gold,'#ffe066','#d4f7ef','#ffcd8e'][v.i];
      stamp(80+v.i,v.i%2*1024,1152+floor(v.i/2)*204,1024,204,deep,()=>{
         frame(12,11,1000,182,paper,4);frame(20,19,984,166,vivid,1.5);
         for(let x of [46,978])for(let y of [44,160]){
            disc(x,y,11,paper);disc(x+1,y,8,deep);disc(x,y,4,paper)
         }
         disc(126,102,63,vivid);emblem(126,102,49,deep);
         line('永安菜场',213,809,85,126,paper,serif);
         text('Y  O  N  G    A  N       ·       S  H  A  N  G  H  A  I',512,163,19,vivid,557);
         rect(839,39,119,126,vivid);rect(845,46,107,112,deep);
         text('0'+(1+v.i),898,84,64,paper,89,'Georgia,'+serif,900);
         text(v.label,898,133,25,vivid,98,serif)
      });
      for(let j=0;j<2;j++){
         stamp(84+2*v.i+j,(2*v.i+j)*173,1560,173,488,j?paper:deep,()=>{
            const tint=j?deep:paper;
            frame(13,11,147,451,tint,3);frame(19,17,135,439,tint,1);
            emblem(86.5,64,33,tint);
            let phrase=j?['带露入市','小心烫手','清水河鲜','竹编老店'][v.i]:v.topic;
            for(let k=0;k<phrase.length;k++)text(phrase[k],86.5,143+83*k,81,tint,124,kai);
            rect(0,473,173,5,tint)
         })
      }
   }
   for(let j=0;j<4;j++){
      stamp(92+j,1384,1560+j*122,512,122,j%2?paper:blue,()=>{
         let fg=j%2?blue:paper;
         frame(9,9,494,104,fg,3);
         text(['十七路　永安菜场站  →','弄堂里慢点骑','大家搭把手　弄堂更体面','早市　日日见'][j],256,63,53,fg,454,serif)
      })
   }
   for(let v of morningStalls){
      const col=css(v.color),n=v.id;
      const glyph='田珠鲜兰季贺桂春江福顺莲南酱面竹'[n];
      stamp(96+n,1896+n%2*76,1560+Math.floor(n/2)*61,76,61,n%4===3?col:paper,()=>{
         const dark=n%4===3?paper:col;
         frame(4,4,68,53,dark,2);disc(38,31,22,dark);
         text(glyph,38,29,32,n%4===3?col:paper,36,kai,900);
         for(let x of [11,65])emblem(x,31,4,dark)
      })
   }
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   return tex
}
export class Type07 extends Batch{
   constructor(){super();this.uv=[]}
   label(id,x,y,z,w,h,a=0,tilt=0,rot=0){
      const [u,v,p,q]=cuts07[id],s=sin(a),c=cos(a),r=sin(tilt),t=cos(tilt),l=cos(rot),k=sin(rot);
      const at=(i,j)=>{
         const dx=(i*w*l-j*h*k)*.5,dy=(i*w*k+j*h*l)*.5;
         this.uv.push((u+(i>0?p:0))/2048,1-(v+(j>0?0:q))/2048);
         return [x+c*dx-s*r*dy,y+t*dy,z-s*dx-c*r*dy]
      };
      this.face(at(-1,-1),at(1,-1),at(1,1),at(-1,1),0xffffff)
   }
   mesh(mat){const m=super.mesh(mat,false);m.geometry.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));return m}
}
