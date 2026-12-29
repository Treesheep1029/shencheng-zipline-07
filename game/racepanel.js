import {rallyMap} from './rallymap';
import {pad,icon} from './design';
const {abs,round,max,min,floor,ceil}=Math;
const cache=new Map();
const pt=(x,y)=>round(x*10)/10+','+round(y*10)/10;
const path=(points,project)=>points.map((p,i)=>(i?'L':'M')+project(p)).join('');
const dot=(xy,c,r=4.59)=>'<circle cx="'+xy.split(',')[0]+'" cy="'+xy.split(',')[1]+'" r="'+r+'" fill="'+c+'" stroke="#10172b" stroke-width="2.16"/>';
function graphics(e){
   if(cache.has(e.id))return cache.get(e.id);
   const m=rallyMap(e);
   let minX=1e8,minZ=1e8,minY=1e8,maxX=-1e8,maxZ=-1e8,maxY=-1e8,up=0,down=0,last=m.chain[0].y;
   for(let p of m.chain){
      minX=min(minX,p.x);minZ=min(minZ,p.z);minY=min(minY,p.y);maxX=max(maxX,p.x);maxZ=max(maxZ,p.z);maxY=max(maxY,p.y);
      let inc=p.y-last;
      if(inc>0)up+=inc;else down-=inc;
      last=p.y
   }
   let k=min(226/(maxX-minX),89/(maxZ-minZ));
   const xy=p=>pt(124+k*(p.x-(minX+maxX)/2),61+k*(p.z-(minZ+maxZ)/2));
   const elevation=p=>pt(7+234*p.s/m.length,77-57*(p.y-minY)/max(maxY-minY,13));
   const plan=path(m.graph,xy),profile=path(m.graph,elevation);
   const start=m.graph[0],end=m.graph.at(-1);
   let map='<svg viewBox="0 0 248 121" role="img" aria-label="赛道俯视图"><path d="'+plan+'" fill="none" stroke="#171833" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<path d="'+plan+'" stroke="#66ffea" stroke-width="3.75" fill="none" stroke-linejoin="round"/>'+
      m.cuts.slice(0,-1).map(s=>dot(xy(m.locate(s)),'#fff8cd',3.49)).join('')+dot(xy(start),'#50f7ef',6.31)+dot(xy(end),'#ff7c5e',6.31)+'</svg>';
   let poly=profile+'L241,86 L7,86 Z';
   let section='<svg viewBox="0 0 248 91" role="img" aria-label="海拔变化图"><path fill="#edb74633" d="'+poly+'"/>';
   for(let i=0;i<3;i++)section+='<path d="M7,'+(25+i*25)+' h234" fill="none" stroke="#ccdcec42" stroke-dasharray="3 4"/>';
   for(let s of m.cuts.slice(0,-1))section+='<path d="M'+(7+234*s/m.length)+' 13 v73" fill="none" stroke="#fff4d785" stroke-dasharray="3 4"/>';
   section+='<path d="'+profile+'" stroke="#ffd474" stroke-width="2.34" stroke-linejoin="round" fill="none"/>'+dot(elevation(start),'#66ffe4')+dot(elevation(end),'#ff7446')+'</svg>';
   let o={map,section,up:round(up),down:round(down),slow:m.alerts.filter(p=>abs(p.k)>.055).length,top:ceil(maxY),base:floor(minY)};
   cache.set(e.id,o);return o
}
export function routeImage(e){return graphics(e).map}
export function racePlan(e){
   let m=rallyMap(e),v=graphics(e);
   return '<div class="racePlan"><div><div class="planningLegend"><b>路线</b><em>起点</em><em>终点</em></div>'+v.map+'</div><div><div class="planningLegend"><b>'+m.cuts.length+' 段</b><span>海拔 '+v.base+' – '+v.top+' m</span></div>'+v.section+
      '<div class="riseInfo"><b>↗ '+v.up+' m</b><b>↘ '+v.down+' m</b><b>'+v.slow+' 个急弯</b></div></div></div>'
}
export function splitSheet(e,step,place,laps){
   let prev=step.previous;
   return '<div class="splitBlock"><h4>'+icon('flag')+' 第 '+place+' / '+(1+e.rivals)+' 名 <span>尾流 × '+step.streams+(step.penalties?'　回正 +'+(1.5*step.penalties).toFixed(1)+' 秒':'')+(step.bonus?'　+'+step.bonus+' 金币':'')+'</span></h4>'+
      '<div class="splitBook">'+laps.map((value,i)=>{
          let delta=prev&&prev.length===laps.length?value-(prev[i]-(prev[i-1]||0)):null;
          return '<span><i>S'+pad(i+1)+'</i><b>'+value.toFixed(2)+' s</b>'+(delta==null?'':'<small class="'+(delta<=0?'cut':'over')+'">'+(delta<=0?'−':'+')+abs(delta).toFixed(2)+'</small>')+'</span>'
      }).join('')+'</div></div>'
}
