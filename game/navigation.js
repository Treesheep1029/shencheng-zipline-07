import {along as deckLine,cruiseSeconds} from './sailplan';
const plotted=Array.from({length:231},(_,i)=>deckLine(i*cruiseSeconds/230));
import {lines,sampleCoach} from './coachline';
import {lane17,route17,routeStops} from './dingline';
const tramInk=Array.from({length:321},(_,i)=>lane17(route17.length*i/320));
const busDraw=lines.map(l=>Array.from({length:209},(_,k)=>sampleCoach(l,l.length*k/208)));
import {street,path,grid,network,district} from './routing';
export {street,path,grid,district};
import {skyNodes,skyMiles,skySample} from './twinloop';
import {contour} from './estuary';
import {northChart} from './reliefmap';
import {S,MINX,MAXX,RIM as MINZ,MINZ as GATE,MAXZ,blocks,region,bridges,QUAY,BANK,districtTable} from './topo';
import {arc} from './raceway';
import {stations,onRail,railLength} from './rail';
const byId=id=>document.getElementById(id);
const {cos,sin,PI,hypot,abs}=Math;
const midX=(MINX+MAXX)*.5,midZ=(MINZ+MAXZ)*.5;
const fit=(a,b,c)=>Math.min(c,Math.max(a,b));
export const mapState={zoom:1,x:midX,z:midZ,scale:1,icons:[],hot:null,filter:'all',markers:[],labels:true,found:[],secrets:false,vehicle:null,ghost:null,focus:'',hideDone:false,track:null,movers:[],guide:null,station:true,
   reset(x=midX,z=midZ,zoom=1){this.x=x;this.z=z;this.zoom=zoom;this.hot=null;this.filter='all';this.focus=''},
   zoomAt(amount,x,z){
     let f=this.zoom;this.zoom=fit(f*amount,1,8.85);
     if(x!=null){this.x=x+(this.x-x)*f/this.zoom;this.z=z+(this.z-z)*f/this.zoom}
     this.center()
   },
   center(){
     let w=byId('big').width/this.scale,h=byId('big').height/this.scale;
     if(this.zoom<1.01){this.x=midX;this.z=midZ;return}
     this.x=fit(this.x,MINX+.19*w,MAXX-.19*w);
     this.z=fit(this.z,MINZ+.21*h,MAXZ-.21*h)
   }
};
export function fromMap(e,snap=true){
 const cv=byId('big'),r=cv.getBoundingClientRect(),a=mapState;
 const dx=((e.clientX-r.left)/r.width-.5)*cv.width,dz=((e.clientY-r.top)/r.height-.5)*cv.height;
 const x=a.x+dx/a.scale,z=a.z+dz/a.scale;
 if(!snap)return {x,z};
 let best=Infinity,pick=null;
 for(let item of a.icons){
   let len=hypot(x-item.x,z-item.z)*a.scale;
   if(len<best&&len<item.r){pick=item;best=len}
 }
 return pick||street(x,z)
}
function circle(b,x,z,r,c,border,line=1){
 b.beginPath();b.arc(x,z,r,0,2*PI);b.fillStyle=c;b.fill();
 if(border){b.lineWidth=line;b.strokeStyle=border;b.stroke()}
}
function trace(ctx,points,c,w,dash=[]){
 if(!points||points.length<2)return;
 ctx.beginPath();ctx.moveTo(points[0].x,points[0].z);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].z);
 ctx.setLineDash(dash);ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=c;ctx.stroke();ctx.setLineDash([])
}
const padding=70;
function baseMap(solids){
 const x0=MINX-padding,z0=MINZ-padding,w=MAXX-MINX+padding*2,h=MAXZ-MINZ+padding*2;
 const cv=document.createElement('canvas');
 let fac=1.31;
 cv.width=Math.floor(w*fac);cv.height=Math.floor(h*fac);
 let b=cv.getContext('2d');b.scale(fac,fac);b.translate(-x0,-z0);
 const rect=(x,z,w,h,c)=>{b.fillStyle=c;b.fillRect(x,z,w,h)};
 rect(x0,z0,w,h,'#0d324d');
 for(let i=0;i<236;i++){
    let z=z0+Math.sin(i*345.227)*h*.5+h*.5;
    let x=-82+47*cos(i*4.952);
    rect(x-3,z,i%2?7:11,1.1,'#195772')
 }
 for(let [v,u] of [[MINX,BANK],[QUAY,MAXX]]){
   rect(v-4,GATE-4,u-v+8,MAXZ-GATE+8,'#4aa1aa');
   rect(v,GATE,u-v,MAXZ-GATE,'#383c5c')
 }
 for(let [i,j] of blocks()){
   let x=i*S,z=j*S,r=region({x:x+41,z:z+41});
   const color=({yu:'#41405a',port:'#2b3a4d',bay:'#304b5b',run:'#3a374f',film:'#443957',lu:'#2e375a',stone:'#463751',neon:'#433356',tech:'#32345a',air:'#2e4059'}[r]||'#343352');
   rect(x+9,z+9,64,64,color);
   if([[1,3],[5,1],[2,6],[-3,3],[5,-4],[4,-2]].some(([u,v])=>u===i&&v===j))rect(x+10,z+10,62,62,'#205953')
 }
 northChart(b,trace);
 for(let [x,z,w,d] of [[-274,-403,237,17],[140,-403,257,11],[181,-398,8.8,111]])rect(x-w*.5,z-d*.5,w,d,'#5d5c71');
 for(let n of [-381,-425])rect(-374,n-1.46,96,2.92,'#20243e');
 for(let a of solids){
   if(a.pole||a.anchorOnly||a.rail||a.platform||a.w<3.8||a.d<3.8)continue;
   if(a.z<GATE){let y=contour(a.x,a.z);if(a.h-y<2.726||a.bottom>y+1.356||a.detail&&a.h-y<4.2)continue}
   else if(a.bottom>1)continue;
   rect(a.x-a.w*.5+.75,a.z-a.d*.5+.75,a.w,a.d,'#242540');
   rect(a.x-a.w*.5,a.z-a.d*.5,a.w-.54,a.d-.54,a.h>25?'#191e3d':'#292843');
   if(a.h>14)rect(a.x-a.w*.5,a.z-a.d*.5,a.w,.67,'#6d6984')
 }
 for(let {a,b:q,bridge} of network.edges){
   if(bridge)trace(b,[a,q],'#b1808c',18);
   trace(b,[a,q],bridge?'#735577':'#626989',bridge?14:12.76)
 }
 for(let {a,b:p} of network.edges){
    trace(b,[a,p],'#8a90a8',.78)
 }
 for(let z of bridges)trace(b,[{x:-142,z},{x:-22,z}],'#fece7e',2.11,[4,4]);
 const rail=Array.from({length:400},(_,i)=>onRail(railLength*i/399));
 trace(b,rail,'#292648',3.92);trace(b,rail,'#6ac9d4',1.75,[5.6,3.41]);
 for(let s of stations)circle(b,s.x,s.z,4.16,'#51fed7','#231e41',1.38);
 const twin=skyNodes.filter((q,i)=>i%2===0);
 trace(b,twin,'#20243b',16.262);trace(b,twin,'#936978',12.856);
 for(let turn of [0,1])trace(b,twin.filter(x=>turn?x.s>=608:x.s<609),turn?'#6cd5e3':'#f69d6e',2.6,[5.14,4.61]);
 const track=[...arc,arc[0]];
 trace(b,track,'#322542',15);trace(b,track,'#bc614f',11);trace(b,track,'#ef984e',2.23,[6,5]);
 for(let [x,z,r] of [[41,697,17],[-202,298,10],[287,-123,8],[697,205,8],[697,-123,11]]){
    circle(b,x,z,r,'#725268','#af869e',1.2);circle(b,x,z,r*.57,'#43314f','#b47591',1.51)
 }
 return {cv,x0,z0,w,h}
}
export const icons={
  liner:['花','#ff939a'],hangar:['飞','#88e4ff'],show:['戏','#ff977d'],bus:['站','#ffb77a'],tram:['铃','#95efc9'],day:['游','#ffd378'],mill:['风','#ffd96e'],scope:['星','#ffd882'],chime:['钟','#ffc263'],home07:['宅','#ffce79'],slip:['舟','#69e6fe'],guest:['家','#7ce9ec'],record:['录','#ff8679'],story:['◆','#ffcc48'],photo:['◎','#9be4ff'],garage:['修','#ffa55b'],star:['✦','#ffed94'],cat:['猫','#ffb683'],tape:['▣','#ff77a6'],race:['旗','#ff6853'],glide:['翼','#54fbe0'],car:['P','#b5ccef'],jump:['↟','#b08dff'],mission:['!','#ffda74'],metro:['M','#69efbc'],spot:['✧','#e9caff'],radio:['波','#f490dd'],activity:['★','#93d8ff'],target:['◆','#ffdd51'],route:['◆','#ffee58']
};
function pin(ctx,entry,x,y,size,angle,big,hover){
 const {kind,done}=entry;
 const [symbol,tone]=icons[kind]||icons.spot;
 const c=done?'#909eb4':entry.tone||tone;
 const k=hover?size*1.27:size;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 if(!big&&(kind==='star'||kind==='car')){
   circle(ctx,0,0,k*.55,c,'#19213e',.63);ctx.restore();return
 }
 circle(ctx,0,0,k*1.15,'#12152dce');
 circle(ctx,0,0,k,c,hover?'#ffffff':'#272747',k*.12);
 ctx.fillStyle='#152039';ctx.textBaseline='middle';ctx.textAlign='center';
 if(kind==='tape'&&!done){
   ctx.fillRect(-k*.685,-k*.421,k*1.37,.813*k);
   for(let a of [-1,1])circle(ctx,a*k*.306,-.061*k,k*.138,c)
 }else{
   ctx.font='900 '+(k*1.14)+'px "PingFang SC",sans-serif';
   ctx.fillText(done?'✓':entry.ship?'船':kind==='liner'?String(entry.i+1):kind==='tram'?String(entry.index+1):symbol,0,k*.06)
 }
 ctx.restore()
}
export function maps(solids){
 const {cv:src,x0,z0,w:sw,h:sh}=baseMap(solids),a=mapState;
 a.paper={src,x0,z0,sw,sh};
 return function draw(p,yaw,goal,cars,tapes,route,big=false){
   let cv=byId(big?'big':'mini'),ctx=cv.getContext('2d');
   let w=cv.width,h=cv.height;
   let scale=big?Math.min(w/(MAXX-MINX+109),h/(MAXZ-MINZ+87))*a.zoom:w/(p.air===true?294:Math.abs(p.speed)>26?274:223),angle=big?0:yaw;
   let unit=big?Math.max(1.24,Math.min(1.93,w/810))/scale:1;
   let x=big?a.x:p.x,z=big?a.z:p.z;
   if(big){a.scale=scale;a.icons=[]}
   ctx.fillStyle='#0d324d';ctx.fillRect(0,0,w,h);
   ctx.save();ctx.translate(w*.5,h*.5);ctx.scale(scale,scale);ctx.rotate(-angle);ctx.translate(-x,-z);
   ctx.drawImage(src,x0,z0,sw,sh);
   if(!big&&p.deck?.loop){
      let dir=cos(p.a-p.deck.a)>0?1:-1;
      let out=[],road=p.deck.s;
      for(let i=0;i<=27;i++)out.push(skySample(road+i*3.52*dir));
      trace(ctx,out,'#281d47',6.867);trace(ctx,out,'#ffd36b',4.37);
      trace(ctx,out,'#fff9d7',2.037,[2.127,7.826])
   }
   if(big){
      ctx.lineWidth=.64*unit;ctx.strokeStyle='#ccdfff25';
      for(let i=-6;i<12;i+=2){
        ctx.beginPath();ctx.moveTo(i*S,MINZ-45);ctx.lineTo(i*S,MAXZ+45);ctx.stroke();
        
      }
      for(let i=-20;i<=11;i+=2){ctx.beginPath();ctx.moveTo(MINX-45,i*S);ctx.lineTo(MAXX+45,i*S);ctx.stroke()}
      if(a.labels){
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4.61*unit;ctx.strokeStyle='#1f1a37e8';
        for(let [,title,x,z,color] of districtTable){
           ctx.font='800 '+(unit*(a.zoom>1.61?16:14))+'px "PingFang SC",sans-serif';
           ctx.fillStyle='#f6f5ef';
           let dy=0;
           const block=ctx.measureText(title).width*.5+12*unit;
           const visible=a.markers.filter(e=>!e.hidden&&(!e.done||!a.hideDone)&&(a.filter==='all'&&(!e.detail||a.zoom>=2.541)||a.filter==='play'&&e.activity||e.kind===a.filter||e.category===a.filter)&&abs(e.x-x)<block);
           for(let offset of [0,-21,21,-40,40]){
              if(visible.every(o=>Math.abs(o.z-z-offset*unit)>16*unit)&&!(Math.abs(p.x-x)<block&&Math.abs(p.z-z-offset*unit)<22*unit)){dy=offset*unit;break}
           }
           ctx.strokeText(title,x,z+dy);ctx.fillText(title,x,z+dy)
        }
      }
   }
   if(big&&a.filter==='liner'||!big&&p.board?.liner){
      const w=big?unit:1.06;
      trace(ctx,plotted,'#30112de8',5.316*w);
      trace(ctx,plotted,'#ff8a8a',3.712*w);
      trace(ctx,plotted,'#ffecaf',1.716*w,[4.83*w,6.004*w]);
      if(big){
         const vessel=a.markers.find(q=>q.ship);
         if(vessel){
           let radius=unit*17.26;
           circle(ctx,vessel.x,vessel.z,radius,'#f7a21c58','#ffd588',1.3*unit);
           ctx.save();ctx.translate(vessel.x,vessel.z);ctx.rotate(vessel.a);
           ctx.fillStyle='#ffde80';ctx.beginPath();ctx.moveTo(0,-radius*1.52);ctx.lineTo(-radius*.373,-radius*.82);ctx.lineTo(radius*.373,-radius*.82);ctx.fill();ctx.restore()
         }
      }
   }
   if(big&&a.filter==='bus'||!big&&a.aboard){
      let selected=a.markers.find(o=>o.id===a.focus&&o.kind==='bus');
      for(let l of lines){
         if(!big&&l!==a.aboard)continue;
         const hi=!big||selected?.line===l.index;
         const v=busDraw[l.index];
         let w=big?(hi?6.312:2.727)*unit:4.31;
         trace(ctx,v,'#0d152e',w+2);
         trace(ctx,v,l.color,w);
         if(!big)for(let q of l.stops)circle(ctx,q.p.x,q.p.z,4.16,'#fff3d8',l.color,2);
         let pos=a.fleet?.[l.index];
         if(big&&pos)circle(ctx,pos.x,pos.z,6.24*unit,'#11213e',l.color,2.71*unit)
      }
   }
   const tr=a.trolley,rail=tr&&(big?a.filter==='tram':tr.aboard||goal?.kind==='tram'||tr.active&&hypot(x-tr.p.x,z-tr.p.z)<126);
   if(rail){
      const u=big?unit:.72;
      trace(ctx,tramInk,'#182137',7.93*u);
      trace(ctx,tramInk,'#038977',5.66*u);
      trace(ctx,tramInk,'#9cffdd',2.58*u,[5.2*u,4.39*u]);
      if(!big)for(const q of routeStops){
         if(abs(q.x-x)+abs(q.z-z)>232)continue;
         circle(ctx,q.x,q.z,q===tr.p.next?5.23:3.351,q===tr.p.next?'#ffdf77':'#fffae1','#04565a',1.9)
      }
   }
   if(a.track&&a.track.length){
      trace(ctx,a.track,'#17213c',big?7*unit:6.1);
      trace(ctx,a.track,'#fb8957',big?3.86*unit:2.74)
   }
   if(route?.length>1){
     const width=big?6.4*unit:4.76;
     trace(ctx,route,'#242036',width+2);
     trace(ctx,route,p.air!==undefined?'#74ffe2':'#ffdc59',width,p.air!==undefined?[width*1.36,width*1.2]:[])
   }
   if(a.racers)for(let r of a.racers){
      if(!r.at||!r.mesh.visible)continue;
      circle(ctx,r.at.x,r.at.z,big?5.06*unit:3.892,r.css||'#fb9988','#302344',1.42)
   }
   for(let c of cars){
      if(!c.active||!big&&hypot(c.x-x,c.z-z)>145)continue;
      if(c.kind==='cop')circle(ctx,c.x,c.z,big?5.2*unit:4,'#ff3454','#761730',1);
      if(c.kind==='npc'&&!big)circle(ctx,c.x,c.z,1.44,'#c9c5df');
      if(c.kind==='park'&&(!big||a.zoom>1.54||a.filter==='car')){
        let r=big?3.02*unit:1.87;ctx.fillStyle='#fff6ef';ctx.fillRect(c.x-r,c.z-r,r*2,r*2)
      }
   }
   if(a.vehicle&&a.vehicle!==p&&(big||hypot(a.vehicle.x-x,a.vehicle.z-z)<130)){
      pin(ctx,{kind:'car'},a.vehicle.x,a.vehicle.z,big?8.7*unit:6,angle,big,false)
   }
   for(let m of a.movers)if(m.vane&&m.active&&Number.isFinite(m.y)){
      circle(ctx,m.x,m.z,big?4.65*unit:3.1,m.tone,'#3b274e',1.47);
      circle(ctx,m.x,m.z,big?2.28*unit:1.44,'#fff5c4')
   }
   if(a.station)for(let m of a.movers)if(m.kind==='train'&&m.car===0)circle(ctx,m.x,m.z,big?3*unit:2.44,'#78eaff','#253253',1.11);
   const show=entry=>{
      if(entry.hidden||a.hideDone&&entry.done)return;
      if(!big&&hypot(entry.x-x,entry.z-z)>145)return;
      if(big&&a.filter!=='all'&&(a.filter==='play'?!entry.activity:a.filter==='jump'?entry.kind!=='jump'||entry.activity:entry.kind!==a.filter&&a.filter!==entry.category))return;
      if(big&&a.zoom<2.541&&entry.detail&&a.filter==='all')return;
      if(!big&&(entry.done||entry.onlyMap))return;
      let size=big?(a.zoom<1.45&&a.filter==='all'?7.7:9.66)*unit:entry.kind==='star'?3.62:5.49;
      pin(ctx,entry,entry.x,entry.z,size,angle,big,a.hot===entry||entry.id===a.focus);
      if(big)a.icons.push({...entry,r:Math.max(16*unit,size*1.43),item:entry})
   };
   for(let d of tapes)if(!d.got)show({...d,kind:'tape'});
   for(let d of a.markers)if(!d.ship)show(d);
   for(let d of a.markers)if(d.ship)show(d);
   if(big){
      let target=a.custom||a.markers.find(o=>o.id===a.focus);
      if(target){
        let {x,z}=target;
        circle(ctx,x,z,17.5*unit,'#ffca6020','#fff2ba',1.65*unit);
        if(a.custom)pin(ctx,a.custom,x,z,10*unit,0,true,true)
      }
   }
   if(rail&&tr.active&&(big||!tr.aboard)){
     const c=tr.p,u=big?unit:1;
     const wide=big?13.8:7.68;
     ctx.save();ctx.translate(c.x,c.z);ctx.rotate(angle);ctx.scale(u,u);
     let y=big?-26:0;
     if(big){
        ctx.strokeStyle='#ffcb74';ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,y);ctx.stroke();
        circle(ctx,0,0,3.82,'#ffcc66','#39263d',1.49)
     }
     ctx.fillStyle='#fbcd78';ctx.strokeStyle='#442741';ctx.lineWidth=1.914;
     ctx.fillRect(-wide,y-wide*.77,2*wide,wide*1.54);ctx.strokeRect(-wide,y-wide*.77,2*wide,wide*1.54);
     ctx.fillStyle='#67262a';ctx.font='italic 950 '+(wide*1.074)+'px Arial,sans-serif';
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('17',-wide*.061,y+wide*.067);
     ctx.restore()
   }
   if(goal){
     let dx=goal.x-x,dz=goal.z-z,len=hypot(dx,dz),max=w/scale*.429;
     if(!big&&len>max){dx*=max/len;dz*=max/len}
     ctx.save();ctx.translate(x+dx,z+dz);ctx.rotate(PI*.25+angle);
     let r=big?7.67*unit:5.17;ctx.fillStyle='#ffdd52';ctx.strokeStyle='#291f3e';ctx.lineWidth=r*.328;
     ctx.fillRect(-r,-r,r*2,r*2);ctx.strokeRect(-r,-r,r*2,r*2);ctx.fillStyle='#423642';ctx.fillRect(-r*.39,-r*.39,.78*r,.78*r);ctx.restore()
   }
   ctx.save();ctx.translate(p.x,p.z);ctx.rotate(p.a);
   let factor=big?1.25*unit:1;
   ctx.scale(factor,factor);
   circle(ctx,0,0,14,'#27f1b533');
   ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(7.9,8.33);ctx.lineTo(0,5);ctx.lineTo(-7.9,8.33);ctx.closePath();
   ctx.strokeStyle='#15152e';ctx.lineJoin='round';ctx.lineWidth=3.2;ctx.stroke();ctx.fillStyle='#58ffe6';ctx.fill();
   ctx.restore();
   if(!big){
     ctx.restore();
     let nx=w/2-w*.424*sin(angle),ny=h/2-h*.424*cos(angle);
     circle(ctx,nx,ny,21,'#15172fae','#f8fcc5',1.2);
     ctx.fillStyle='#ffefd8';ctx.font='bold 25px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('N',nx,ny+1);return
   }
   ctx.restore();
   ctx.fillStyle='#b7cee4';ctx.font='bold '+Math.floor(11.5*unit*scale)+'px sans-serif';
   ctx.textAlign='left';ctx.textBaseline='bottom';ctx.fillText('100 m',20,h-26);
   ctx.fillRect(21,h-21,scale*100,2.2);ctx.fillRect(21,h-28,2,8);ctx.fillRect(20+scale*100,h-28,2,8)
 }
}
