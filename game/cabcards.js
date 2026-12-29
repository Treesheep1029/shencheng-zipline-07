import {routeRoad} from './routing';
import {mapState} from './navigation';
import {clockText} from './sky';
import {pad,saveFile} from './design';
const {min,max,sin,cos,PI}=Math;
const navy='#122637',amber='#ffc755',aqua='#6af4d4',paper='#fff4d5';
const font='"PingFang SC","Microsoft YaHei",sans-serif',digits='"Helvetica Neue","Arial",sans-serif';
const word=(c,x,y,str,size,color,bold=800,align='left',w=1300,k=font)=>{
  c.fillStyle=color;c.font=bold+' '+size+'px '+k;c.textBaseline='middle';c.textAlign=align;c.fillText(str,x,y,w)
};
function clip(c,x,y,w,h,r=0){
   c.beginPath();c.roundRect(x,y,w,h,r)
}
const frame=(c,x,y,w,h,k,r=0)=>{clip(c,x,y,w,h,r);c.fillStyle=k;c.fill()};
function pathFor(v){
   let start=v.first.center,end=v.last.center,pass=v.via?.center||v.via;
   return pass?[...routeRoad(start,pass),...routeRoad(pass,end).slice(1)]:routeRoad(start,end)
}
export function drawFare(c,a,w,h,margin=1){
   let way=pathFor(a),xs=way.map(b=>b.x),zs=way.map(b=>b.z);
   let x0=min(...xs),x1=max(...xs),z0=min(...zs),z1=max(...zs);
   let dx=x1-x0,dz=z1-z0;
   let rotation=dz>dx*1.692&&w>1.312*h?-PI/2:0;
   const unit=min(h/425,w/683);
   let k=min((w-194*unit)/max(204,rotation?dz:dx),(h-173*unit)/max(128,rotation?dx:dz))/margin;
   const cx=(x0+x1)*.5,cz=(z0+z1)*.5;
   const project=p=>({x:w*.5+k*((p.x-cx)*cos(rotation)-(p.z-cz)*sin(rotation)),y:h*.5+k*((p.x-cx)*sin(rotation)+(p.z-cz)*cos(rotation))});
   c.save();c.beginPath();c.rect(0,0,w,h);c.clip();frame(c,0,0,w,h,'#112940');
   c.save();c.translate(w*.5,h*.5);c.rotate(rotation);c.scale(k,k);
   const m=mapState.paper;
   c.drawImage(m.src,m.x0-cx,m.z0-cz,m.sw,m.sh);c.restore();
   frame(c,0,0,w,h,'#04132357');
   c.beginPath();
   for(let x=0;x<w;x+=30*unit){c.moveTo(x,0);c.lineTo(x,h)}
   for(let y=0;y<h;y+=30*unit){c.moveTo(0,y);c.lineTo(w,y)}
   c.lineWidth=.816*unit;c.strokeStyle='#9ce5ea13';c.stroke();
   c.lineJoin='round';c.lineCap='round';
   let dots=way.map(project);
   const stroke=(color,r)=>{
      c.strokeStyle=color;c.lineWidth=r*unit;c.beginPath();
      for(let [i,d] of dots.entries())if(!i)c.moveTo(d.x,d.y);else c.lineTo(d.x,d.y);
      c.stroke()
   };
   stroke('#142534',12);stroke('#00ae98',8);stroke(aqua,4.4);
   function mark(p,color,label,name){
      const d=project(p);
      c.save();c.translate(d.x,d.y);c.scale(unit,unit);
      c.fillStyle=navy;c.beginPath();c.arc(0,0,21.9,0,2*PI);c.fill();
      c.fillStyle=color;c.beginPath();c.arc(0,0,19.2,0,2*PI);c.fill();
      word(c,0,1,label,19,navy,900,'center');
      let width=18*name.length+24;
      let x=max((-d.x+12*unit)/unit,min(-width*.5,(w-d.x-12*unit)/unit-width));
      let y=d.y>h*.55||label==='终'&&d.y===h*.5?26:-60;
      if(d.y<h*.3)y=26;
      frame(c,x,y,width,34,navy,5);
      word(c,x+width*.5,y+17,name,17,color,800,'center',width-9);c.restore()
   }
   mark(way[0],amber,'起',a.from);
   if(a.via)mark(a.via.center||a.via,'#ff977a','经',a.spot);
   mark(way.at(-1),aqua,'终',a.to);
   c.save();c.translate(w-42*unit,44*unit);c.rotate(rotation);c.scale(unit,unit);
   frame(c,-29,-29,58,58,'#0c1e32ca',30);
   c.fillStyle=paper;c.beginPath();c.moveTo(0,-19);c.lineTo(10,3);c.lineTo(0,-1);c.lineTo(-10,3);c.closePath();c.fill();
   word(c,0,13,'N',13,amber,800,'center',23,digits);c.restore();
   c.restore()
}

const readImage=async src=>{let i=new Image();i.src=src;await i.decode();return i};
function photo(c,img,x,y,w,h,r){
  let zoom=max(w/img.naturalWidth,h/img.naturalHeight),a=img.naturalWidth*zoom,b=img.naturalHeight*zoom;
  c.save();clip(c,x,y,w,h,r);c.clip();
  c.drawImage(img,x+.5*(w-a),y+.5*(h-b),a,b);c.restore()
}
export function formatCabTime(seconds){
   return pad(Math.floor(seconds/60))+'′ '+pad(Math.floor(seconds)%60)+'″'
}
export async function receipt(g,f,api,instant=false){
   const a=f.trip,s=g.book.save,v=s.cabLog[f.index];
   if(!v||!s.records[f.id])return;
   let cv=document.createElement('canvas');cv.width=1120;cv.height=1760;
   const c=cv.getContext('2d');
   const [hero,sheet]=await Promise.all([readImage(window.LANEART[2]),readImage(window.LANEART[1])]);
   frame(c,0,0,1120,1760,'#0d2133');
   for(let i=0;i<29;i++){
      let p=113*i;c.strokeStyle='#143246';c.lineWidth=36;
      c.beginPath();c.moveTo(0,p);c.lineTo(1120,p-1120);c.stroke()
   }
   const mint='#03675e',red='#d44a2d',soft='#a38661';
   const draw=(x,y,t,z,col=navy,w=800,side='left',span=990,k=font)=>word(c,x,y,t,z,col,w,side,span,k);
   frame(c,50,51,1020,1658,paper,38);
   frame(c,75,76,970,478,navy,27);
   photo(c,hero,75,76,970,478,27);
   frame(c,101,102,212,58,amber,14);
   draw(207,133,'WT   /   07',35,navy,900,'center',202,digits);
   for(let i=0;i<48;i++)for(let j=0;j<2;j++)if((i+j)%2===0)frame(c,80+i*20,574+j*20,20,20,navy);
   draw(99,692,'梧桐夜班车',69);
   draw(100,762,'申 城 飞 索    0 7     ×     MIDNIGHT RADIO',26,mint,800,'left',609);
   draw(1019,701,'No. '+pad(f.index+1),70,mint,900,'right',282,digits);
   draw(1016,759,'乘车纪念票  /  '+clockText(f.hour),29,mint,800,'right');
   frame(c,98,799,923,3,'#d1bc92');
   const person=a.rider,i=person.i;
   c.save();clip(c,98,842,151,151,77);c.clip();
   const W=sheet.naturalWidth/6,H=sheet.naturalHeight/3;
   c.drawImage(sheet,(i%6)*W,Math.floor(i/6)*H,W,H,98,842,151,151);c.restore();
   draw(288,879,person.name+'　·　'+person.job,31,mint,800);
   draw(288,951,f.name,54,navy,900,'left',535);
   const badge=v.happy?'心愿达成':'顺利抵达';
   c.save();c.translate(928,918);c.rotate(-.142);c.strokeStyle=red;c.lineWidth=5;
   c.beginPath();c.arc(0,0,94,0,2*PI);c.stroke();c.lineWidth=2;c.beginPath();c.arc(0,0,83,0,2*PI);c.stroke();
   draw(0,-16,v.score,76,red,900,'center',138,digits);draw(0,42,badge,23,red,900,'center');c.restore();
   draw(98,1068,a.from+'   →   '+a.to,43,navy,900,'left',915);
   const quote=v.happy?a.thanks:a.arrive;
   frame(c,94,1120,932,144,'#eadfc0',17);
   let rows=[''];c.font='700 32px '+font;
   for(let t of '“'+quote+'”'){
      if(c.measureText(rows.at(-1)+t).width>836)rows.push('');
      rows[rows.length-1]+=t
   }
   rows.forEach((str,j)=>draw(139,1195+(j-(rows.length-1)*.5)*49,str,32,mint,700));
   for(let i=0;i<4;i++){
      let X=184+i*245;
      draw(X,1325,['里程 / 米','行程用时','舒适度','靠边停车'][i],25,soft,700,'center');
      draw(X,1389,[v.meters,formatCabTime(v.seconds),v.comfort+'%',v.stops+' / 10'][i],43,navy,900,'center',193,digits)
   }
   for(let k=0;k<31;k++)frame(c,94+30*k,1460,17,3,soft);
   for(let x of [50,1070]){c.fillStyle='#102739';c.beginPath();c.arc(x,1462,29,0,2*PI);c.fill()}
   draw(99,1547,'WT–07',52,mint,900,'left',215,digits);
   draw(99,1624,'天亮再收车',34,navy,900);
   for(let i=0;i<3;i++){
      let q=v.happy?mint:navy;frame(c,352+i*30,1541-i*17,16,48+i*34,q,8)
   }
   let x=539,seed=v.score+v.meters*33+i;
   while(x<1012){
      seed=(seed*16807)%2147483647;
      let width=(1+seed%4)*2;frame(c,x,1512,width,93,navy);
      x+=width+(seed%5+2)*1.62
   }
   draw(783,1644,'S C    •    0 7    /    W T    •    '+pad(f.index+1)+'    /    '+v.meters,22,navy,800,'center',516,digits);
   const blob=await new Promise(done=>cv.toBlob(done,'image/png'));
   if(blob){saveFile(blob,'梧桐夜班车 · '+pad(f.index+1)+' '+f.name+'.png');api.toast('纪念车票已导出');g.sound.fx('camera',.51)}
   else api.toast('车票导出失败，请重试')
}
