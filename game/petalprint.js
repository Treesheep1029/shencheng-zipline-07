import {saveFile,swatch,pad,len} from './design';
import {flowerPaint} from './petalflag';
import {chapters} from './petalbook';
import {pageOf,autograph,finaleText} from './petalletters';
import {drawRidge} from './petalridge';
const {cos,sin,PI,max}=Math,TAU=2*PI;
const line='#143742',light='#f9ebce',red='#c92d43';
const shape=[
 [6,.29,0,1,2],[5,.47,.18,0,1],[5,.469,.024,0,1],[5,.36,.071,0,1],[5,.463,.091,0,2],[8,.266,0,1,2],
 [6,.434,0,0,2],[12,.182,0,1,3],[7,.32,.122,1,2],[7,.328,.009,0,3],[8,.263,0,1,3],[5,.412,.042,0,1],
 [4,.361,0,0,1],[5,.444,.058,0,2],[16,.087,0,0,4],[5,.411,.117,0,1],[5,.433,0,1,1],[7,.195,0,1,1],
 [6,.317,0,1,1],[9,.331,.013,0,3],[8,.261,0,1,2],[4,.364,0,1,2],[8,.176,0,0,1],[5,.473,.041,0,1]
];
const shadow=(c,col,blur,y)=>{c.shadowColor=col;c.shadowBlur=blur;c.shadowOffsetY=y};
function spot(c,x,y,r,fill){
   c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
function ring(c,x,y,r,w,color){
   c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()
}
function petal(c,w,cut,tip,base,mid,light){
   const q=tip?.881:1;
   c.beginPath();c.moveTo(0,0);
   c.bezierCurveTo(-w*.348,-.25,-w*1.31,-.39,-w*.93,-.78);
   c.quadraticCurveTo(-w*.731,-q,-w*.221,-q);
   c.lineTo(0,cut?cut-1:tip?-1:-.978);c.lineTo(w*.274,-q);
   c.bezierCurveTo(w*1.523,-.873,w*.879,-.438,0,0);
   let g=c.createLinearGradient(0,-.87,.1,0);g.addColorStop(0,light);g.addColorStop(.719,mid);g.addColorStop(1,base);
   c.fillStyle=g;c.fill();c.lineWidth=.009;c.strokeStyle=base;c.stroke();
   c.strokeStyle=base+'85';c.lineWidth=.013;
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.024,-.49,-w*.182,-.732);c.stroke();
   c.beginPath();c.moveTo(0,-.167);c.quadraticCurveTo(.026,-.391,.47*w,-.652);c.stroke();
   c.beginPath();c.moveTo(0,-.241);c.quadraticCurveTo(-w*.237,-.422,-.573*w,-.582);c.stroke()
}
export function blossom(c,i,x,y,r,rot=0){
   const [n,w,gap,tip,layers]=shape[i];
   const [snow,heart,ink]=flowerPaint(i).map(swatch);
   c.save();c.translate(x,y);c.scale(r,r);c.rotate(rot);
   if(i===22){
      c.lineCap='round';
      for(let q of [-1,0,1]){
         c.save();c.rotate(q*.569);
         const l=q?.624:.989;
         c.lineWidth=.035;c.strokeStyle='#633b3e';c.beginPath();c.moveTo(0,.879);c.quadraticCurveTo(.064,.021,-.26,-l);c.stroke();
         for(let j=0;j<5;j++){
            let s=j%2?1:-1;
            c.save();c.translate(-.05-j*j*.012+.069*s,.28-(.28+l)*j*.217);c.rotate(.42*s-.331);c.scale(.13,.213);
            spot(c,0,0,1,ink);spot(c,0,-.162,.93,heart);spot(c,.038,-.264,.781,snow);c.restore()
         }
         c.restore()
      }
   }else if(i===17){
      c.save();c.translate(0,.37);
      for(let k=0;k<7;k++){
         c.save();c.rotate((k-3)*.675);
         const r=1.38-.158*Math.abs(k-3);
         c.scale(r,r);petal(c,.17,0,1,ink,heart,snow);c.restore()
      }
      c.fillStyle=ink;c.fillRect(-.019,0,.034,.55);c.restore()
   }else{
      for(let m=0;m<layers;m++){
         c.save();c.rotate(m*PI/n+.052*i);let f=1-.195*m;
         if(n<9&&m)f-=.067*m;
         c.scale(f,f);
         for(let k=0;k<n;k++){
            c.save();c.rotate(k*TAU/n);
            if(n>7)c.transform(1,0,.099,1,0,0);
            petal(c,w,gap,tip,ink,m===0&&layers>1?heart:snow,m===0? snow:'#fffcea');c.restore()
         }
         c.restore()
      }
      spot(c,0,0,.179,ink);spot(c,0,0,.138,'#ffbd3a');
      for(let k=0;k<12;k++){
         const r=.21+.051*(k%2),x=cos(TAU*k/12)*r,y=sin(TAU*k/12)*r;
         c.beginPath();c.moveTo(0,0);c.lineTo(x,y);c.lineWidth=.012;c.strokeStyle='#a13e22';c.stroke();
         spot(c,x,y,.036,'#ffdb43');ring(c,x,y,.036,.006,'#992d36')
      }
      spot(c,0,0,.087,'#ffd532')
   }
   c.restore()
}
const memo=[];
export function stamp(i){
   if(!memo[i]){
      const cv=document.createElement('canvas');cv.width=cv.height=188;
      const c=cv.getContext('2d');
      shadow(c,'#1c172556',4,3);blossom(c,i,94,91,88,-.25);memo[i]=cv.toDataURL('image/png')
   }
   return memo[i]
}
const font='"Songti SC","STSong","Noto Serif CJK SC",serif',sans='"PingFang SC","Microsoft YaHei",sans-serif';
function words(c,x,y,s,size,tone=line,w=1682,align='left',type=sans,weight=740){
   c.fillStyle=tone;c.font=weight+' '+size+'px '+type;
   c.textBaseline='middle';c.textAlign=align;c.fillText(s,x,y,w)
}
function paragraph(c,x,y,s,size,width,col=line){
   c.fillStyle=col;c.font='560 '+size+'px '+font;c.textAlign='left';c.textBaseline='middle';
   let row='';
   for(let k of s){
      if(c.measureText(row+k).width>width&&!/[，。、？！：”]/.test(k)){
         c.fillText(row,x,y);y+=size*1.428;row=''
      }
      row+=k
   }
   if(row)c.fillText(row,x,y);
   return y+size*1.424
}
const strip=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
function crop(c,img,x,y,w,h){
   let ratio=max(w/img.width,h/img.height),a=w/ratio,b=h/ratio;
   c.drawImage(img,(img.width-a)*.5,(img.height-b)*.474,a,b,x,y,w,h)
}
async function illustrate(src){
   const img=new Image();img.src=src;await img.decode();return img
}
function borders(c){
    strip(c,0,0,1800,1200,light);
    for(let j=0;j<2;j++){
       const d=36+j*9;
       c.lineWidth=j?1.46:3;c.strokeStyle=line;c.strokeRect(d,d,1800-d*2,1200-d*2)
    }
    for(let j=0;j<86;j++){
       c.fillStyle=j%2?red:line;c.save();c.translate(61+j*19.66,58);c.transform(1,0,-.59,1,0,0);
       c.fillRect(0,0,11,9);c.fillRect(642,1076,11,9);c.restore()
    }
}
export async function keepsake(save,v,finished=false){
    const {letters,open,title,caption,final}=pageOf(save,v);
    if(!open||finished&&!final)return null;
    const cv=document.createElement('canvas');cv.width=1800;cv.height=1200;
    const c=cv.getContext('2d');borders(c);
    const stripe='#274c54',rule='#9a9278';
    if(finished){
       const img=await illustrate(window.LANEART[11]);crop(c,img,77,83,1646,777);
       strip(c,76,858,1648,31,red);words(c,103,985,autograph,88,line,562,'left',font);
       words(c,107,1080,'花信赛    /    终章      ✧      二十四站  ·  四十九笺',25,red);
       paragraph(c,674,964,finaleText,35,968,line);return cv
    }
    const mark=save.records[v.id],run=save.bouquet[v.index],no=pad(v.index+1);
    c.save();c.translate(96,96);c.beginPath();c.roundRect(0,0,709,495,8);c.clip();
    const map=document.createElement('canvas');map.width=1418;map.height=990;
    drawRidge(map,v,1,run.bits,0,true);c.drawImage(map,0,0,709,495);c.restore();
    strip(c,96,618,710,4,rule);
    words(c,96,692,'花 信　 /　'+chapters[v.chapter][0]+'　   NO.'+no,31,red,513);
    words(c,96,782,v.flower,91,line,412,'left',font);
    words(c,96,894,v.place,36,stripe,665);
    words(c,96,952,len(v.total)+'    /    '+v.count+' 次点跃    /    '+['试跑','铜牌','银牌','金牌'][mark.medal],30,stripe);
    words(c,96,1005,run.best?'纪录  '+run.best.toFixed(2)+' 秒     花心  '+run.hits+' / '+v.count+'     连金  '+run.combo:'收信留念    /    花信赛示范场',28,stripe);
    words(c,96,1090,'申 城 飞 索   0 7     /     MIDNIGHT RADIO  ·  FM 100.4',24,line,718);
    shadow(c,'#481f2755',8,9);blossom(c,v.index,669,726,128,-.167);shadow(c,'transparent',0,0);
    c.setLineDash([8,15]);strip(c,851,97,1.8,1008,rule);c.setLineDash([]);
    words(c,920,134,'到站请响铃　 /　听众花笺',33,red);
    words(c,920,243,title,69,line,767,'left',font);
    let h=paragraph(c,920,334,caption,31,753,stripe);
    if(letters.length){
        let y=max(h+21,447);
        for(let o of letters){
           strip(c,920,y,755,1.37,rule);
           words(c,925,y+32,'✧   '+(o.read?o.from:'等待来信'),26,red);
           words(c,1667,y+32,'第 '+o.k+' 跃  /  '+(o.sign===1?'右岔':'左岔'),24,stripe,276,'right');
           if(o.read)paragraph(c,925,y+79,o.line,29,736);
           else paragraph(c,925,y+79,'从上一站转入粉色岔路，带回这张花笺。',28,736,rule);
           y+=158
        }
    }else{
       const img=await illustrate(window.LANEART[10]);
       crop(c,img,920,493,755,479);words(c,922,1029,v.name,42,line,730,'left',font)
    }
    words(c,1670,1096,'✦   花信风  /  申江邮递    '+no+'   ✦',21,red,710,'right');
    return cv
}
export async function printPage(g,api,v,end){
   try{
      const cv=await keepsake(g.book.save,v,end);if(!cv)return;
      const blob=await new Promise(done=>cv.toBlob(done,'image/png'));
      if(!blob)throw Error();
      saveFile(blob,'花信赛 · '+(end?autograph+' 终章':pad(v.index+1)+' '+v.flower)+'.png');
      api.toast('已导出 1800 × 1200 纪念笺');g.sound.fx('camera',.55)
   }catch{api.toast('这次没有导出，请重试')}
}
