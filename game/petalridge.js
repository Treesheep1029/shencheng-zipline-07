import {roofMap} from './petalmap';
import {pad} from './design';
const {sin,cos,max,min,PI,hypot,round,floor}=Math;
const label='-apple-system,"PingFang SC","Microsoft YaHei",sans-serif';
const base='#123647',cream='#fff4cc',gold='#ffda57',pink='#ff769f',light='#83f2ef';
const wrap=(f,n)=>((f%n)+n)%n;
const cache=new Map();
// Project the actual ledges to an axonometric route map. Find an angle that
// separates the terraces, even when the route wraps round on itself.
function layout(v,ratio,turn){
    const key=[v.index,ratio.toFixed(3),turn].join('/');
    if(cache.has(key))return cache.get(key);
    const extra=v.branches.map(([k,id])=>roofMap[id]);
    const points=v.points.concat(extra);
    const x0=points[0][0],z0=points[0][2];
    let best=null,score=-Infinity;
    const w=1000,h=1000/ratio;
    for(let j=0;j<52;j++){
        const a=j*PI/26,s=sin(a),d=cos(a);
        const p=points.map(([x,y,z],i)=>{
           const rise=turn===2?.069:turn===1?1.036:.683;
           const u=(x-x0)*d+(z-z0)*s;
           const f=(-(x-x0)*s+(z-z0)*d)*(turn===2?.738:.537);
           return {u,f,g:f-y*rise,y,i}
        });
        const lo=min(...p.map(q=>q.u)),hi=max(...p.map(q=>q.u));
        const top=min(...p.map(q=>q.g)),bottom=max(...p.map(q=>q.f));
        const scale=min(w*.865/(hi-lo||1),min(h*.636,max(h*.449,h-186))/(bottom-top||1));
        const xoff=w*.5-(lo+hi)*.5*scale,zoff=h*.508-(bottom+top)*.5*scale;
        const plane=(x,z)=>[(x-x0)*d*scale+(z-z0)*s*scale+xoff,(-(x-x0)*s+(z-z0)*d)*(turn===2?.738:.537)*scale+zoff];
        for(let q of p){
           q.x=xoff+q.u*scale;q.z=zoff+q.g*scale;q.floor=zoff+q.f*scale
        }
        const end=p[v.points.length-1];
        let rank=.281*(end.x-p[0].x)-.076*(end.z-p[0].z)+.252*scale*min(1524,v.total)+.016*(bottom-top)*scale;
        for(let k=1;k<p.length;k++)for(let m=0;m<k;m++)rank-=max(0,62-hypot(p[k].x-p[m].x,p[k].z-p[m].z))*3.453;
        if(rank>score){best={p,scale,plane};score=rank}
    }
    if(cache.size>116)cache.clear();cache.set(key,best);
    return best
}
function segment(c,points,color,sw=1){
    c.beginPath();
    for(let p of points)c.lineTo(...p);
    if(sw){c.strokeStyle=color;c.lineWidth=sw;c.stroke()}else{c.fillStyle=color;c.closePath();c.fill()}
}
function dot(c,x,z,r,tone){
   c.beginPath();c.arc(x,z,r,0,PI*2);c.fillStyle=tone;c.fill()
}
function ink(c,x,z,text,color,size,anchor='center'){
   c.fillStyle=color;c.font='780 '+size+'px '+label;c.textAlign=anchor;c.textBaseline='middle';c.fillText(text,x,z)
}
function skybridge(c,p,q,color,pen){
   let r=Math.min(33,hypot(p.x-q.x,p.z-q.z)*.173);
   c.beginPath();c.moveTo(p.x,p.z);
   c.quadraticCurveTo((p.x+q.x)*.5,(p.z+q.z)*.5-r,q.x,q.z);
   c.strokeStyle=color;c.lineWidth=pen;c.stroke()
}
const code={l:'↓',h:'↑',b:'✧',o:'●'};
export function drawRidge(canvas,v,turn=0,bits=0,progress=0,print=false){
   const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,ratio=w/h;
   const {p,scale,plane}=layout(v,ratio,turn);
   c.save();c.scale(w/1000,w/1000);
   const H=1000/ratio;
   const k=v.points.length,last=k-1;
   const bg=c.createLinearGradient(0,0,0,H);
   bg.addColorStop(0,print?'#133b4c':'#0f2037');bg.addColorStop(1,print?'#336269':'#284d58');
   c.fillStyle=bg;c.fillRect(0,0,1000,H);
   const x=v.points[0][0],z=v.points[0][2],radius=1962/scale,step=96*max(1,round(.602/scale));
   const l=floor((x-radius)/step)*step,r=x+radius,t=floor((z-radius)/step)*step,b=z+radius;
   for(let u=l;u<r;u+=step)segment(c,[plane(u,t),plane(u,b)],'#aaf9ea12',1.4);
   for(let i=t;i<b;i+=step)segment(c,[plane(l,i),plane(r,i)],'#aaf9ea12',1.4);
   if(l<0&&r>-162){
      segment(c,[plane(0,t),plane(-162,t),plane(-162,b),plane(0,b)],'#2db7bc40',0);
      for(let u of [0,-162])segment(c,[plane(u,t),plane(u,b)],'#7bf8ff57',2);
      for(let m=-135;m<0;m+=48){
         c.setLineDash([12,26,21,42]);segment(c,[plane(m,t),plane(m,b)],'#b5ffff65',2);c.setLineDash([])
      }
   }
   c.lineJoin=c.lineCap='round';
   for(let q of p.slice().sort((a,b)=>a.floor-b.floor)){
       const {x,z,floor:f,i}=q,extra=i>=k;
       const R=min(23,max(9.4,scale*19.7));
       if(!extra){
          const u=R*.436,ink=turn===1?'#2c5778':'#397079';
          segment(c,[[x-R,f],[x,f-u],[x+R,f],[x,f+u]],'#11273966',0);
          segment(c,[[x-R,z],[x,z+u],[x,f+u],[x-R,f]],ink,0);
          segment(c,[[x+R,z],[x,z+u],[x,f+u],[x+R,f]],'#1a435e',0);
          for(let y=z+6;y<f-3;y+=7)segment(c,[[x-R,y],[x,y+u],[x+R,y]],'#80ffff3f',1.32);
          segment(c,[[x-R,z],[x,z-u],[x+R,z],[x,z+u]],'#7cc5c3',0)
       }else{
          c.setLineDash([5,6]);segment(c,[[x,z],[x,f]],pink,2);c.setLineDash([]);
          dot(c,x,f,4,pink)
       }
   }
   for(let i=1;i<k;i++){
      skybridge(c,p[i-1],p[i],'#10132ebf',9);
      skybridge(c,p[i-1],p[i],i===last?light:cream,5)
   }
   v.branches.forEach(([i],j)=>{
      c.setLineDash([5,8]);skybridge(c,p[i-1],p[k+j],pink,4.7);
      skybridge(c,p[k+j],p[i+1],pink,4.7);c.setLineDash([])
   });
   for(let q of p){
       const {x,z,i}=q;
       const edge=!i||i===last;
       if(i<k){
          dot(c,x,z,edge?19:14,base);dot(c,x,z,edge?16:11,edge?i?gold:light:cream);
          ink(c,x,z+1,edge?i?'终':'起':turn===2?code[v.pattern[i-1]]:String(i),base,edge?19:i<10?15:13.5)
       }else{
          const found=bits&(1<<(i-k));
          c.save();c.translate(x,z);c.rotate(PI/4);c.fillStyle=base;c.fillRect(-14,-14,28,28);
          c.fillStyle=found?gold:pink;c.fillRect(-11,-11,22,22);c.restore();
          ink(c,x,z+1,found?'✓':'笺',base,15)
       }
   }
   if(!print&&progress>0){
      const val=wrap(progress,last),i=floor(val),a=p[i],b=p[i+1],t=val-i;
      const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t-2*t*(1-t)*min(33,hypot(a.x-b.x,a.z-b.z)*.173);
      dot(c,x,z,22,'#e5fdff44');dot(c,x,z,9,'#fff')
   }
   const fontScale=min(1,H/436);
   ink(c,38,38*fontScale,'花信赛   /   '+pad(v.index+1)+'    '+v.name,cream,27*fontScale,'left');
   const raise=max(...v.points.map(q=>q[1]));
   ink(c,963,38*fontScale,'最高  '+round(raise)+' m',gold,25*fontScale,'right');
   ink(c,38,H-34*fontScale,v.count+' 跃   ·   '+(v.total/1000).toFixed(2)+' km',light,26*fontScale,'left');
   ink(c,963,H-34*fontScale,v.branches.length?'粉色岔路    ×  '+v.branches.length:'单线赛段',v.branches.length?pink:cream,26*fontScale,'right');
   c.restore()
}
