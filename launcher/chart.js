// This is a separate, read-only player for the seven flights. It shares
// coordinates and the replay decoder with the game, including its northing.
import {districtTable,bridges,BANK,QUAY,S} from '../game/topo.js';
import {avenues,natural,basin} from '../game/county.js';

const {min,max,round,hypot}=Math;
const paper='#112239',water='#16425a',ink='#1c3049',sun='#ffd16b',mint='#44e8db';
const face='"PingFang SC","Microsoft YaHei",sans-serif';

function strokeLines(c,points,color,width,dash=[]){
  if(!points.length)return;
  c.beginPath();
  for(let p of points)c.lineTo(...p);
  c.lineCap=c.lineJoin='round';c.setLineDash(dash);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();c.setLineDash([]);
}
function dot(c,x,y,r,color,rim=null,weight=1){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  if(rim){c.strokeStyle=rim;c.lineWidth=weight;c.stroke()}
}
function path(track){
  const coords=[];
  for(let t=0;t<track.span;t+=.15)coords.push(track.read(t));
  coords.push(track.read(track.span));
  return coords;
}

export function chart(canvas){
  const c=canvas.getContext('2d',{alpha:false}),base=document.createElement('canvas');
  const b=base.getContext('2d',{alpha:false});
  let w,h,dpr,scale,X,Z,ref,mine,road,route,ribbon,stamp=-1,lastTime=0;
  const xy=p=>[X(p.x),Z(p.z)],xy2=([x,,z])=>[X(x),Z(z)];
  function measure(){
     const box=canvas.getBoundingClientRect();
     w=box.width;h=box.height;dpr=min(2,window.devicePixelRatio||1);
     if(!ref||!w||!h)return;
     base.width=canvas.width=round(w*dpr);base.height=canvas.height=round(h*dpr);
     c.setTransform(dpr,0,0,dpr,0,0);b.setTransform(dpr,0,0,dpr,0,0);
     const all=[...road.points.map(([x,,z])=>({x,z})),...route,...ribbon];
     const xs=all.map(v=>v.x),zs=all.map(v=>v.z),l=min(...xs),r=max(...xs),t=min(...zs),bot=max(...zs);
     const margin=w<420?28:49,top=w<420?40:55,bottom=w<420?54:72;
     scale=min((w-2*margin)/max(1,r-l),(h-top-bottom)/max(1,bot-t));
     X=x=>w/2+scale*(x-.5*(r+l));
     Z=z=>(h+top-bottom)/2+scale*(z-.5*(t+bot));
     // Paint one static base per resize, leaving only the two cursors live.
     b.fillStyle=paper;b.fillRect(0,0,w,h);
     const rect=(x1,z1,x2,z2,color)=>{
       b.fillStyle=color;b.fillRect(X(x1),Z(z1),(x2-x1)*scale,(z2-z1)*scale)
     };
     const gridcolor='#1c2e49';
     for(let i=X(0)%38;i<w;i+=38)strokeLines(b,[[i,0],[i,h]],gridcolor,.7);
     for(let i=Z(0)%38;i<h;i+=38)strokeLines(b,[[0,i],[w,i]],gridcolor,.7);
     rect(-505,-341,915,915,ink);
     rect(BANK,-341,QUAY,915,water);
     for(let i=-6;i<=11;i++){
       if(i===-1)continue;
       strokeLines(b,[[X(i*S),Z(-341)],[X(i*S),Z(915)]],'#32475e',max(1.3,scale*8));
     }
     for(let j=-4;j<=11;j++){
       for(let [x,y] of [[-505,BANK],[QUAY,915]])strokeLines(b,[[X(x),Z(j*S)],[X(y),Z(j*S)]],'#32475e',max(1.3,scale*8))
     }
     for(let z of bridges)strokeLines(b,[[X(BANK-3),Z(z)],[X(QUAY+3),Z(z)]],'#597086',max(1.5,scale*9));
     if(Z(-341)>0){
       const step=2,shore=['#1b3348','#203e4d','#244555','#29535d','#316067'];
       for(let iy=max(0,Math.floor(Z(-1669)));iy<min(h,Z(-341));iy+=step){
         let n=-(iy+step*.5-Z(0))/scale;
         for(let ix=max(0,Math.floor(X(-505)));ix<min(w,X(915));ix+=step){
           let x=(ix+step*.5-X(0))/scale,wet=basin(x,n)>=0;
           b.fillStyle=wet?water:shore[max(0,min(4,Math.floor(natural(x,n)/24)))];
           b.fillRect(ix,iy,step,step)
         }
       }
       for(let a of avenues)strokeLines(b,a.chain.map(xy),'#456172',max(1.3,scale*a.width*.63));
     }
     const coords=route.map(xy);
     if(w>450){
        b.fillStyle='#7891a7';b.font='650 10px '+face;b.textAlign='right';
        let len=scale<.35?200:100;
        strokeLines(b,[[w-len*scale-22,24],[w-22,24]],'#7891a7',1.6);
        b.fillText(len+' m',w-22,38);
     }
     const gates=road.points.map(xy2),used=[];
     function label(text,x,y,focus=false){
       b.font=(focus?'800 13px ':'650 12px ')+face;
       const k=b.measureText(text).width/2+7;
       if(!focus&&(x-k<10||x+k>w-9||y<27||y>h-42))return;
       if(focus){x=max(10+k,min(w-9-k,x));y=max(16,min(h-35,y))}
       if(!focus&&(used.some(([u,v,m])=>Math.abs(u-x)<k+m+9&&Math.abs(v-y)<23)||coords.some(([u,v])=>Math.abs(u-x)<k&&Math.abs(v-y)<14)))return;
       if(!focus&&((x<63&&y<60)||(x>w-83&&y<45)||(x>w-90&&y>h-82)||(x<190&&y>h-66)))return;
       used.push([x,y,k]);
       b.fillStyle=focus?'#0b172beb':'#14253e8c';b.fillRect(x-k,y-10,k*2,21);
       b.fillStyle=focus?'#ffe7a5':'#90a9bd';b.textAlign='center';b.fillText(text,x,y+4)
     }
     const [a,g]=gates[0],[rX,rZ]=gates.at(-1);
     function endpoint(s,x,y){
        const places=[[0,-23],[0,23],[43,0],[-43,0],[47,-21],[-47,21],[-47,-21],[47,21],[-64,-35],[64,-35],[0,-48]];
        let pick=places[0],score=Infinity;
        for(let v of places){
           let u=x+v[0],j=y+v[1];
           let n=(u<40||u>w-40||j<15||j>h-48?5000:0)+(u<61&&j<58?1000:0)
             +(u>w-87&&(j>h-78||j<42)?1500:0)+(u<(mine?182:98)&&j>h-48?1000:0)
             +(used.some(([cx,cy])=>Math.abs(cx-u)<74&&Math.abs(cy-j)<25)?8000:0)
             +coords.filter(([cx,cy])=>Math.abs(cx-u)<30&&Math.abs(cy-j)<14).length*8;
           if(n<score){score=n;pick=v}
        }
        label(s,x+pick[0],y+pick[1],true)
     }
     endpoint('出发',a,g);endpoint('终点',rX,rZ);
     for(let [,n,x,z] of districtTable)label(n,X(x),Z(z));
     strokeLines(b,coords,'#0b162baf',7);
     strokeLines(b,coords,sun,3);
     if(mine)strokeLines(b,ribbon.map(xy),mint,2.4,[5,4]);
     for(let [i,[x,y]] of gates.entries()){
        let first=!i,last=i===gates.length-1;
        dot(b,x,y,first||last?5.4:3.7,first?sun:last?'#ff6745':paper,first||last?'#fff8df':sun,1.8);
     }
     stamp=-1;draw(lastTime)
  }
  function cursor(track,t,color){
     const p=track.read(min(track.span,t)),[x,y]=xy(p);
     dot(c,x,y,13,color+'44');dot(c,x,y,7.1,'#0c1930',color,2);dot(c,x,y,3.5,color)
  }
  function draw(t){
     lastTime=t;
     if(!ref||!w||!h)return;
     let now=round(t*60);
     if(stamp===now)return;
     stamp=now;
     c.drawImage(base,0,0,w,h);
     cursor(ref,t,sun);if(mine)cursor(mine,t,mint);
  }
  function set(line,main,own){
     road=line;ref=main;mine=own;route=path(ref);ribbon=mine?path(mine):[];lastTime=0;measure()
  }
  new ResizeObserver(measure).observe(canvas);
  return {draw,set}
}
