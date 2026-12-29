import {saveFile,pad,swatch} from './design';
import {snippets} from './busbook';
import {clockText} from './sky';
const PI=Math.PI;
const font='"PingFang SC","Microsoft YaHei",sans-serif';
const title='"Songti SC",serif';
export function souvenir(line,id,marks,picture){
 const cv=document.createElement('canvas');
 cv.width=1920;cv.height=1320;
 const g=cv.getContext('2d'),ink='#152139',cream='#fff3d8',color=swatch(line.paint);
 const dark=['#ac2c29','#2562a6','#116b5b','#543694','#993728','#07675e','#922746'][line.index];
 const [book,actor,slices]=snippets[line.index];
 const words=slices[id],item=line.stops[id];
 const label=(s,x,y,size,w=1600,c=ink,a='left',typ=font,weight=850)=>{
    g.fillStyle=c;g.font=weight+' '+size+'px '+typ;g.textAlign=a;g.textBaseline='middle';g.fillText(s,x,y,w)
 };
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const dot=(x,y,r,c)=>{g.beginPath();g.fillStyle=c;g.arc(x,y,r,0,PI*2);g.fill()};
 rect(0,0,1920,1320,ink);
 g.save();g.beginPath();g.roundRect(43,44,1834,1232,22);g.clip();
 rect(40,40,1840,1240,cream);
 for(let j=-48;j<=60;j++){
    g.beginPath();
    for(let y=0;y<1320;y+=7)g.lineTo(j*40+y*.62+Math.sin(y*.0171+j/2)*13,y);
    g.strokeStyle=dark+'14';g.lineWidth=1;g.stroke()
 }
 const cover=1412,photoTop=188;
 rect(76,photoTop-8,cover+16,656,ink);
 g.save();g.beginPath();g.rect(84,photoTop,cover,640);g.clip();
 g.drawImage(picture,84,photoTop-(cover*9/16-640)*.41,cover,cover*9/16);
 const fade=g.createLinearGradient(0,645,0,841);fade.addColorStop(0,ink+'00');fade.addColorStop(1,ink+'d0');
 g.fillStyle=fade;g.fillRect(83,629,1414,208);
 label('BUS   /   '+line.number+'      ·      '+line.name,119,784,38,963,cream);
 label(clockText(line.hour),1460,784,44,320,cream,'right','Arial');g.restore();
 label('申  城  公  交',82,114,68,610,dark,'left',title);
 label('SHEN CITY   /   CIRCULAR',640,115,27,541,dark,'left','Arial');
 label('NO.   '+pad(item.key+1,4)+'    /    0042',1503,113,33,447,ink,'right','Arial');
 const tag=marks.filter(k=>Math.floor(k/6)===line.index).length;
 label('票背连载  ·  '+pad(id+1)+' / 06',89,906,33,412,dark);
 label(book,88,991,71,1051,ink,'left',title);
 label(actor,1495,987,34,364,dark,'right');
 let count=0,row=0,s='';
 for(let c of [...words]){
    if((count>=26&&!/[。，？！、”」]/.test(c))||count>=29){
        label(s,90,1089+row*57,41,1397,ink,'left',font,560);s='';row++;count=0
    }
    s+=c;count++
 }
 label(s,90,1089+row*57,41,1397,ink,'left',font,560);
 rect(90,1215,1403,3,dark);
 rect(1553,44,330,1232,dark);
 rect(1579,66,277,1173,cream);
 rect(1588,75,259,1155,dark);
 label('纪 念 车 票',1716,143,32,236,cream,'center');
 label(line.number,1717,271,166,213,cream,'center','Arial');
 rect(1614,371,208,4,cream);
 label(item.name,1717,429,42,218,cream,'center');
 for(let k=0;k<6;k++){
    const y=541+k*76;
    if(k<5)rect(1623,y,4,74,cream);
    dot(1625,y,14,cream);dot(1625,y,9,dark);
    if(marks.includes(line.stops[k].key))dot(1625,y,6,'#ffc454');
    if(k===id){
       rect(1653,y-27,172,54,cream);
       label(line.stops[k].name,1738,y,28,160,dark,'center')
    }else label(line.stops[k].name,1660,y,27,166,cream)
 }
 const u=1717,v=1090;
 g.save();g.translate(u,v);g.rotate(-.167);
 dot(0,0,95,cream);dot(0,0,91,dark);dot(0,0,84,cream);dot(0,0,81,dark);
 label('SHEN',0,-45,24,94,cream,'center','Arial');
 label(tag===6?'全程':'到站',0,-2,47,139,cream,'center',title);
 label(pad(tag)+' / 06',0,46,22,92,cream,'center','Arial');
 g.restore();g.restore();
 for(let y=87;y<1243;y+=29)dot(1549,y,5,ink);
 for(let y of [44,1276])dot(1549,y,34,ink);
 const duotone=[dark,color];
 for(let n=0;n<32;n++)rect(1121+n*12,895,4+n%4,29,duotone[(n+id)%2]);
 saveFile(cv.toDataURL('image/png'),'申城公交·'+line.number+'路·'+item.name+'.png')
}
