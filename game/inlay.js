import * as T from 'three';
import {random} from './scenery';
const {floor,min,cos,PI}=Math;
export const vendors=['三水茶铺','朱家角邮局','水上戏台','青泠绣坊','听雨书屋','绣溪粥铺','蓝印花布','桂花里','长街面馆','石库酱园','糕团店','评弹社','摇橹船','小满生煎','手捏泥人','叶家米行','吴记扇庄','花窗照相馆','船灯铺','江南客栈','云锦绸缎','放生桥','角里茶馆','桂花糖藕','梧桐电台','乌篷小筑','水墨丹青','阿婆粽','青石渡','桂月桥','拾光小院','朱家角'];
const inks=['#152835','#884130','#1b4540','#6a2436','#214068','#35323e','#6a3726','#9a2726'];
const pine=['#532e28','#3d2932','#512526','#452c2c','#214050','#3b303a','#554134','#69362c'];
const signs=['茶','面','糖','扇','书','鱼','茶','花'];
const silk=['#9d382d','#26516b','#eccb90','#932c38','#1b746c','#472644','#433d5e','#db7030'];
export const printer={ink:null};
function sheet(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=2048;
 let g=canvas.getContext('2d'),r=random(1782);
 let font='"STKaiti","Kaiti SC","KaiTi","Songti SC","Noto Serif SC","Noto Sans CJK SC","PingFang SC",serif';
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function frame(x,y,w,h,s,c){g.strokeStyle=c;g.lineWidth=s;g.strokeRect(x,y,w,h)}
 function arc(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()}
 function loop(x,y,r,s,c){g.strokeStyle=c;g.lineWidth=s;g.beginPath();g.arc(x,y,r,0,2*PI);g.stroke()}
 function shade(x,y,u,v,w,h,colors){
    let grd=g.createLinearGradient(x,y,u,v);
    colors.forEach((c,i)=>grd.addColorStop(i/(colors.length-1),c));
    rect(0,0,w,h,grd)
 }
 function glyph(s,x,y,size,c,max){
    g.font='bold '+size+'px '+font;g.textBaseline='middle';g.textAlign='center';g.fillStyle=c;g.fillText(s,x,y,max)
 }
 for(let i=0;i<32;i++){
    let j=i%8,t=vendors[i],f='#ffe2a4';
    g.save();g.translate(i%4*512,floor(i/4)*128);
    rect(0,0,512,128,inks[j]);
    for(let k=0;k<85;k++)rect(0,r()*127,512,.2+r()*2,r()<.41?'#ffb3400f':'#22081414');
    shade(0,0,16,128,512,128,['#09051993','#33152b00','#ffc87a2e','#0c081b7c']);
    frame(9,9,494,110,4,'#db9a53');frame(15,15,482,98,1.7,f);
    for(let x of [22,479])for(let y of [22,94]){
       frame(x,y,11,11,3,f);rect(x+4,y+4,3,3,'#fec266')
    }
    let s=403/t.length;
    Array.from(t).forEach((a,k)=>{
       let x=248+s*(k+.5-t.length/2);
       glyph(a,x+2.5,70,min(s,88),'#1b131b',s);glyph(a,x,65,min(s,88),f,s)
    });
    rect(453,70,21,25,'#ed4726');glyph('印',464,83,18,'#ffdda4',20);
    g.restore()
 }
 // Upper windows with four different lattice cuts. Luminous parts share the
 // warm mica pigments. Deep blue marks glass left dark behind the timber.
 for(let i=0;i<8;i++){
    g.save();g.translate(i%4*512,1024+floor(i/4)*256);
    let c=pine[i],d='#271625',gold='#bc8550';
    shade(0,0,34,254,512,256,i===1||i===4?['#171624','#395067','#548695','#252b42']:i===6?['#7b381f','#f3be7a','#db8240','#824431']:['#653a36','#eca056','#ffe6a7','#ee9b54','#9c4332']);
    let n=i%3===0?4:5;
    for(let j=0;j<n;j++){
      let u=j*512/n,w=512/n;
      rect(u+1,0,w-2,256,'rgba(23,16,33,'+r()*.38+')');
      if(i>=6){
         rect(u+2,167,w-4,89,c);frame(u+12,177,w-24,67,4,'#2c1421');frame(u+17,182,w-34,57,2,gold);
         arc(u+w*.5,211,9,gold);loop(u+w*.5,219,8,2.5,d)
      }
      for(let a of [0,w]){rect(u+a-7,0,14,256,d);rect(u+a-4,0,7,256,c);rect(u+a-5,0,1.8,256,gold)}
      const h=i>=6?168:256;
      g.save();g.beginPath();g.rect(u+5,7,w-10,h-12);g.clip();
      if(i===0||i===2||i===7){
        for(let x=1;x<4;x++)
          for(let y of [0,h-46])rect(u+x*w/4-3,y,6,46,c);
        for(let s of [1,-1])for(let k=1;k<=2;k++){
           let v=w*k*.12;
           frame(u+v,v,w-v*2,h-v*2,5.2,c)
        }
        let mid=u+w/2;
        arc(mid,h/2,w*.28,c);arc(mid,h/2,w*.23,i===7?'#dd6a38':'#ffc784');
        for(let t of [0,1,2,3]){
            g.save();g.translate(mid,h/2);g.rotate(t*PI/4);
            rect(-3,-w*.232,6,w*.464,c);g.restore()
        }
      }else if(i===1||i===3||i===6){
        for(let s of [-1,1]){
           g.save();g.translate(u+w*.5,h*.5);g.rotate(.25*s*PI);
           for(let x=-154;x<160;x+=22)rect(x-2,-170,4,340,c);
           g.restore()
        }
        frame(u+12,14,w-24,h-28,5,d)
      }else{
        for(let j=1;j<=3;j++)rect(u+w*j/4-2,0,4,h,c);
        for(let j=1;j<=5;j++)rect(u,h*j/6-3,w,6,c);
        for(let y of [h/6,5*h/6])frame(u+w*.5-11,y-11,22,22,4,c)
      }
      g.restore()
    }
    for(let u of [5,252,43,i>=6?168:212]){
       rect(0,u-6,512,12,d);rect(0,u-4,512,7,c);rect(0,u-4,512,1.86,'#936446')
    }
    shade(0,0,0,256,512,256,['#17091b80','#120e1700','#150d1300','#2913224b']);
    g.restore()
 }
 for(let i=0;i<8;i++){
    let bg=silk[i],fg=i===2?'#653032':'#ffddae';
    g.save();g.translate(i*128,1536);
    rect(0,0,128,512,bg);frame(8,11,112,487,3,fg);
    frame(11,17,106,473,1.5,fg);loop(64,83,34,4.5,fg);loop(64,83,29,1.5,fg);
    glyph(signs[i],64,84,47,fg,51);
    let t=['角里茶','汤面馆','海棠糕','绢花扇','旧书局','白水鱼','小笼包','蓝印布'][i];
    Array.from(t).forEach((a,k)=>glyph(a,64,191+94*k,85,fg,92));
    for(let j=0;j<3;j++)for(let k=-1;k<5;k++){
       for(let l=0;l<3;l++)loop(k*34+(j%2)*17,444+j*19,l*5+5,2,fg)
    }
    for(let x=0;x<127;x++)rect(x,0,1,512,'rgba(15,5,20,'+(.092+.073*cos(x*.145)+r()*.051)+')');
    g.restore()
 }
 for(let i=0;i<4;i++){
    g.save();g.translate(1024+i*256,1536);
    let bg=pine[i],c='#24131b';
    rect(0,0,256,512,bg);
    for(let j=0;j<7;j++){
       let x=j*256/7;
       rect(x,0,4,512,c);rect(x+4,0,2,512,'#945635')
    }
    for(let y of [16,153,397,472]){
        rect(0,y,256,27,c);rect(0,y,256,23,bg);rect(0,y,256,3,'#ae7450');
        for(let x=22;x<256;x+=43)arc(x,y+11,5,'#ddae61')
    }
    rect(122,0,12,512,c);rect(125,0,4,512,'#9a6a40');
    for(let x of [81,175]){
       arc(x,257,25,'#231327');arc(x,254,20,'#ac734f');arc(x,253,13,'#db9846');loop(x,277,21,5,'#d9ad6c')
    }
    g.save();g.translate(127,89);g.rotate(PI/4);rect(-42,-42,84,84,'#bd2d22');g.rotate(-PI/4);
    glyph('春福喜满'[i],0,3,58,'#ffdea5',65);g.restore();
    shade(0,0,0,512,256,512,['#13081786','#00000000','#13082230']);g.restore()
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
export function tiles(){return printer.ink||(printer.ink=sheet())}
// a,b,c,d counterclockwise from lower left as seen from outside.
export function mount(k,a,b,c,d,id,tint=0xffffff){
    let i=id&7;
    let [x,y,w,h]=id<32?[id%4*512,floor(id/4)*128,512,128]:
         id<40?[i%4*512,1024+floor(i/4)*256,512,256]:
         id<48?[i*128,1536,128,512]:[1024+i*256,1536,256,512];
    let u=(x+3)/2048,v=1-(y+h-3)/2048,s=(x+w-3)/2048,t=1-(y+3)/2048;
    (k.uv??=[]).push(u,v,s,v,s,t,u,t);
    k.face(a,b,c,d,tint)
}
