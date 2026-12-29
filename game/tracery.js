// Share a small declarative route, never application code or a player profile.
import {safeReel} from './silver';
import {terrace,surface,MINX,MAXX,RIM as MINZ,MAXZ,wet} from './topo';
const {min,max,floor,atan2,sin,cos,hypot,abs,round,ceil}=Math;
export const shelves=12,maxPoints=25;
export const routeFlag='Shencheng.Windlines/1';
export const skylight=[['晚霞',18.48,0],['午夜',22.57,0],['清晨',5.91,.08],['春日',12.24,0],['阵雨',21.11,.91],['蓝调',19.18,0]];
export const opening=[['宽门',28],['标准',22],['窄门',16]];
export const routeMusic=['moon','paper','speed','sunrise','cloudride','squall','bluewake','claypot'];
const clip=(v,a,b)=>min(b,max(a,v));
const Int=(v,a,b,d=0)=>Number.isInteger(v)?clip(v,a,b):d;
const tenth=n=>round(n*10)/10;
const distance=(a,b)=>hypot(a[0]-b[0],a[2]-b[2]);
export const wash=s=>String(s??'').replace(/[^\u3400-\u9fff\u3040-\u30ffA-Za-z0-9０-９。！？「」《》（）·._! -]/gu,'').trim().slice(0,16);
export function floorAt(near,x,z){
  let y=terrace(near(x,z).filter(s=>!s.anchorOnly),x,z,224,1.36);
  return ceil((max(y,0)+.166)*10)/10
}
export function positionAt(near,x,y,z,origin=false){
  x=clip(tenth(x),MINX+6,MAXX-6);z=clip(tenth(z),MINZ+6,MAXZ-6);
  let minimum=max(wet(x,z)?9:origin?.5:3.8,floorAt(near,x,z)+(origin?.48:2.56));
  return [x,min(228,max(tenth(y),ceil(minimum*10)/10)),z]
}
const skyPos=q=>Array.isArray(q)&&q.length===3&&q.every(Number.isFinite)&&q[0]>=MINX+5&&q[0]<=MAXX-5&&q[1]>=.1&&q[1]<=229&&q[2]>=MINZ+5&&q[2]<=MAXZ-5;
export function lineLength(pts){
  let sum=0;for(let i=1;i<pts.length;i++)sum+=distance(pts[i-1],pts[i]);
  return Math.round(sum)
}
export function geometry(a){
   const points=a.points;
   if(!Array.isArray(points)||points.length<3)return '请放置起点和至少两道光门';
   if(points.length>maxPoints)return '一条航线最多可以放 24 道光门';
   for(let i=0;i<points.length;i++){
      if(!skyPos(points[i]))return '坐标超出飞行范围';
      if(!i)continue;
      let d=distance(points[i-1],points[i]);
      if(d<32)return '第 '+i+' 道光门离上一点太近，请拉开至 32 米';
      if(d>491)return '第 '+i+' 道光门太远，请在前面补一道门';
      if(a.fixed&&points[i][1]-points[i-1][1]>max(43,d*.54))return '第 '+i+' 道光门升得太高，可以降低高度或改用浮动门'
   }
   if(lineLength(points)>4300)return '航线太长，请缩短到 4.3 公里以内';
   return ''
}
export function designOnly(line){
  if(!line||typeof line!=='object'||!Array.isArray(line.points)||line.points.length>maxPoints||!line.points.every(skyPos))return;
  return {name:wash(line.name)||'我的风线',points:line.points.map(v=>v.map(tenth)),sky:Int(line.sky,0,skylight.length-1),width:Int(line.width,0,2,1),fixed:!!line.fixed,track:Int(line.track,0,routeMusic.length-1)}
}
function scorecard(prev,count,imported=false){
   if(!prev||typeof prev!=='object'||!Number.isFinite(prev.value)||prev.value<.17||prev.value>360)return;
   let v={value:prev.value,wins:Int(prev.wins,0,99999),medal:Int(prev.medal,0,3),assist:!!prev.assist};
   let movie=safeReel(prev.ghost,count);
   if(movie&&abs(movie.span-v.value)<.05)v.ghost=movie;
   if(imported&&!v.ghost)return;
   return v
}
export function shelvesFrom(data){
   return Array.from({length:shelves},(_,i)=>{
      let l=data?.[i],line=designOnly(l);
      if(!line||geometry(line))return null;
      let best=scorecard(l.best,line.points.length-1),rival=scorecard(l.rival,line.points.length-1,true);
      if(best)line.best=best;
      if(rival){line.rival=rival;if(l.rival.mirror===true)rival.mirror=true}
      return line
   })
}
export function outTrack(line,withRival=true){
   let l=designOnly(line);
   if(!l||geometry(l))return;
   let result={format:routeFlag,line:l};
   if(withRival&&line.best?.ghost)result.target={value:line.best.value,ghost:line.best.ghost};
   return JSON.stringify(result)
}
export function inTrack(text,near){
   if(!text||text.length>296000)return;
   let data;
   try{data=JSON.parse(text)}catch{return}
   if(data?.format!==routeFlag)return;
   let line=designOnly(data.line);
   if(!line||geometry(line))return;
   if(near)line.points=line.points.map(([x,y,z],i)=>positionAt(near,x,y,z,i===0));
   if(geometry(line))return;
   let rival=scorecard(data.target,line.points.length-1,true);
   if(rival)line.rival=rival;
   return line
}
export function isSame(a,b){
   return !!a&&!!b&&a.fixed===b.fixed&&a.width===b.width&&JSON.stringify(a.points)===JSON.stringify(b.points)
}
export function commitTrack(save,slot,raw,target){
    let prev=save.lines[slot],line=designOnly(raw);
    if(!line||geometry(line))return;
    if(isSame(line,prev)){
       if(prev.best)line.best=prev.best;
       if(prev.rival)line.rival=prev.rival
    }
    if(target&&isSame(line,target)&&target.rival)line.rival=target.rival;
    save.lines[slot]=line;return line
}
export function raceFor(line,slot=0,other=false){
   if(!line||geometry(line))return;
   const [a,b]=line.points;
   let dir=atan2(b[0]-a[0],a[2]-b[2]);
   let r=opening[line.width][1],meters=lineLength(line.points),count=line.points.length-1;
   let gold=min(127,tenth(meters/(line.fixed?32.8:43.8)+count*(line.fixed?.74:.278)+.35));
   let medals=[gold,tenth(gold*1.48+1.9),ceil(min(199,22+gold*2.24))];
   let span=min(206,ceil(16+meters/16.1+count*1.18));
   let [,hour,rain]=skylight[line.sky];
   let j={name:line.name,title:line.name,custom:true,slot,other,id:'local'+slot,group:'wind',metric:'time',r,
      origin:[...a,dir],move:'air',kind:'route',points:line.points.slice(1),openY:!line.fixed,yBand:r*.787,seconds:max(span,medals[2]),
      hour,rain,medals,music:routeMusic[line.track],reward:min(260,round(meters*.19)),xp:min(70,round(meters*.061)),
      hint:line.fixed&&a[1]>135&&a[1]>b[1]?'按 E 展翼，按住 W 滑翔。按 T 辅助转向，必要时按住左键接索提速。':line.fixed?'按住左键起飞。门的高度已固定，试试按住 1 调整仰角。':'按住左键起飞。按住 1 双索蓄力，变金时松开。',
      desc:'自制风线　·　'+count+' 道门　·　'+meters+' 米'};
   j.jobs=[{...j}];return j
}
export function routeFromRun(near,source,sky=0){
   // Preserve a sharp turn or tall crest even if the neighbouring samples
   // have to be thinned. Gate order always follows flight time.
   let a=source.map(p=>[p.x,p.y,p.z]);
   if(a.length<2)return;
   let out=[a[0]],last=0,advance=0,total=0;
   for(let i=1;i<a.length;i++)total+=distance(a[i],a[i-1]);
   let step=clip(total/21,85,177),walked=0;
   for(let i=1;i<a.length;i++){
     let u=a[last],v=a[i],w=a[min(i+9,a.length-1)];
     let len=distance(u,v);walked+=distance(a[i-1],v);
     if(len<38)continue;
     let d=(v[0]-u[0])*(w[0]-v[0])+(v[2]-u[2])*(w[2]-v[2]);
     let turn=d/(len*distance(v,w)||1),finish=i===a.length-1;
     if(!finish&&turn>.67&&walked<step&&len<step*1.13)continue;
     if(len>438||advance+len>4240)break;
     out.push(v);advance+=len;last=i;walked=0;if(out.length>=maxPoints)break
   }
   if(out.length<3&&a.length>2&&total>76){
      let mid=a[Math.floor(a.length*.5)],end=a[a.length-1];
      if(distance(out[0],mid)>=33&&distance(end,mid)>=33)out=[out[0],mid,end]
   }
   if(out.length<3)return;
   let raw={name:'风走过的路',points:out.map((v,i)=>positionAt(near,...v,!i)),fixed:false,sky,width:1,track:0};
   return geometry(raw)?null:raw
}
