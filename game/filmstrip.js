// A small photographic edition printed from the sensor frames saved in
// this profile. An empty negative stays empty, including after import.
import {jobsAir,frames} from './airlog';
import {pad,saveFile} from './design';
import {clockText} from './sky';
export const strips=jobsAir.flatMap(job=>job.legs.filter(p=>p.type==='shot').map(p=>({job,i:p.i,frame:frames[p.i]})));
const cream='#fffcf1',ink='#122842',nude='#ded9c5',hot='#e8422e',black='#0c1529';
const sans='"PingFang SC","Microsoft YaHei",sans-serif',num='"Helvetica Neue",Arial,sans-serif';
const getImage=url=>new Promise(resolve=>{
   if(!url)return resolve(null);
   let pic=new Image();pic.onload=()=>resolve(pic);pic.onerror=()=>resolve(null);pic.src=url
});
export async function develop(book,at=-1){
  let page=at===-1,order=page?strips:[strips[at]],canvas=document.createElement('canvas');
  let pictures=await Promise.all(order.map(({i})=>getImage(book.save.aerialShots.includes(i)&&book.poster(14+i))));
  let n=pictures.filter(Boolean).length;
  if(!n)return false;
  let W=canvas.width=page?2640:1920,H=canvas.height=page?2590:1500,g=canvas.getContext('2d');
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const ring=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  const label=(a,x,y,size,max,col=ink,align='left',wt=800,font=sans)=>{
     g.font=wt+' '+size+'px '+font;g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.fillText(a,x,y,max)
  };
  const digits=(a,x,y,size,max,c,align)=>label(a,x,y,size,max,c,align,700,num);
  const photo=(pic,x,y,w,h,crop=true)=>{
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
    box(x,y,w,h,black);
    if(pic){
       let scale=(crop?Math.max:Math.min)(w/pic.width,h/pic.height);
       let rw=scale*pic.width,rh=scale*pic.height;
       g.drawImage(pic,x+(w-rw)/2,y+(h-rh)/2,rw,rh)
    }else{
       box(x+1,y+1,w-2,h-2,ink);
       for(let i=-h;i<w;i+=29){g.beginPath();g.moveTo(x+i,y);g.lineTo(x+i+h,y+h);g.strokeStyle='#b2bcd02b';g.lineWidth=2;g.stroke()}
       label('等待曝光',x+w/2,y+h/2,39,340,cream,'center')
    }
    g.restore()
  };
  const emblem=(x,y,r)=>{
    g.save();g.translate(x,y);g.scale(r,r);
    ring(0,0,1,hot);
    g.rotate(.19);
    g.fillStyle=cream;g.beginPath();
    g.moveTo(-.9,-.13);g.lineTo(-.09,.02);g.lineTo(.756,-.684);g.lineTo(.147,.169);g.lineTo(-.325,.554);g.lineTo(-.21,.267);g.fill();
    g.restore()
  };
  box(0,0,W,H,cream);
  if(page){
     emblem(165,154,84);
     label('云上摄影社',298,132,108,828);
     digits('AERIAL CLUB     /     SHENCHENG     07',305,221,32,856,hot);
     for(let j=0;j<3;j++)box(1008,97+j*47,706-j*71,11,hot);
     label('黄浦江上空的十二封信',W-65,126,55,766,ink,'right');
     digits('IBIS    07          /          CONTACT   SHEET          '+pad(n)+'   OF   12',W-68,210,29,816,hot,'right');
     box(63,292,W-126,8,ink);
     for(let j=0;j<order.length;j++){
        let x=70+j%3*845,y=345+Math.floor(j/3)*539,f=order[j],q=f.frame;
        photo(pictures[j],x,y,809,451);
        let px=x+17;
        if(pictures[j]){
           box(px,y+16,78,48,black+'ca');
           digits(pad(j+1),px+39,y+40,30,72,cream,'center')
        }
        label(q.name,x+1,y+489,33,403,pictures[j]?ink:'#627381');
        digits(f.job.no+'    /    '+q.y+' M     '+clockText(f.job.hour),x+806,y+490,24,364,hot,'right')
     }
     let t=book.save.stats;
     box(63,2510,W-126,4,ink);
     label('申城飞索    /    午夜电台     ·     云帆飞行队',66,2549,29,919);
     digits('FLIGHT    '+(t.airMiles*.001).toFixed(1)+' KM            LANDINGS    '+pad(t.touchdowns)+'            SORTIES    '+pad(jobsAir.filter(q=>book.save.records[q.id]).length),W-65,2550,27,1222,ink,'right')
  }else{
     let item=order[0],e=item.job,q=item.frame;
     box(40,42,W-80,1062,black);
     photo(pictures[0],52,54,W-104,1038,false);
     let end=e.ending;
     label(q.name,57,1207,88,1058);
     label(end,62,1329,43,1782,ink,'left',600);
     box(63,1390,W-126,4,nude);
     digits('NO.   '+pad(at+1)+'    /    12             '+e.no+'       ALT   '+q.y+' M       '+clockText(e.hour),1863,1211,33,727,hot,'right');
     emblem(88,1445,28);
     label('云上摄影社      /      申城飞索  07',141,1446,31,723);
     digits('IBIS    07        /        AERIAL   CLUB        /        SHENCHENG',1860,1447,26,975,ink,'right')
  }
  let size=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!size)return false;
  saveFile(size,'申城飞索07·云上摄影社·'+(page?'航拍印样':order[0].frame.name)+'.png');
  return true
}
