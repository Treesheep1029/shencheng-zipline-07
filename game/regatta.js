import {landings} from './quays';
import {MID,minmax} from './topo';
const {abs,max,min,cos,sin,hypot,atan2}=Math;
// Each buoy's third argument is an optional signal bonus, never a compulsory
// input. Children of a track are data only, shared by HUD, buoys and pilot.
function race(i,name,desc,dock,nodes,medals,hour=18.35,rain=0,extra={}){
 let origin=landings[dock];
 let points=nodes.map(([x,z,type=0],j)=>({
    x:MID+x,z,mark:type,buoy:true,y:.254,order:j,r:10.8,
    name:type===1?'金羽门':type===2?'回声门':j===nodes.length-1?'终点':'航标'
 }));
 let stations=[{x:origin.x,z:origin.z},...points],length=0;
 for(let j=0;j<points.length;j++){
    let s=stations[j],p=points[j];
    p.length=hypot(p.x-s.x,p.z-s.z);
    p.a=atan2(p.x-s.x,s.z-p.z);length+=p.length;p.at=length
 }
 const hint=i===0?'按 W 驶下船台，沿水面箭头穿过所有浮标。按 T 可辅助领航。':i===1?'贴近金羽门前按 E 跃浪，成功可抵扣 1.5 秒。按 T 可辅助领航。':i===2?'靠近粉色回声门时按 F 鸣笛，回应江岸的灯光。按 T 可辅助领航。':'金羽门前按 E 跃浪，回声门前按 F 鸣笛。按 R 回上一道门。';
 return {id:'tide'+(i+1),index:i,kind:'regatta',move:'car',marine:true,model:9,group:'tide',music:'bluewake',
         origin:[origin.x,.143,origin.z,origin.a],points,name,desc,length,hour,rain,medals,hint,seconds:medals[2],reward:495+i*72,...extra}
}
export const trials=[
 race(0,'海燕试水','从邮局船台出发。试试自动收轮、喷水加速和穿桥。',4,
    [[22,246],[0,286],[-14,362],[-3,452],[7,530],[-13,608],[3,688],[9,773]],
    [19,26,57],18.57),
 race(1,'江鸥伴飞','三只金色纸鸥停在江心。让浮筒离开水面，和它们一起飞几秒。',11,
    [[-20,738],[4,696],[-5,625,1],[12,551],[-2,456],[-19,373,1],[0,279],[12,221],[4,131],[-4,52,1],[8,-32]],
    [22.3,32,76],6.1),
 race(2,'对岸的汽笛','替修叔找出深夜渡船的回声。过粉色浮标前鸣笛，江岸会亮起焰火。',0,
    [[20,-246],[2,-210],[-4,-122],[-21,-37,2],[8,46],[-4,119,2],[-9,213],[14,296,2],[-12,383],[0,450,2]],
    [19.8,29,69],21.26,.16),
 race(3,'双燕齐飞','两台领航艇在黄昏展开竞速。最快抵达最后一道门，有额外奖励。',7,
    [[-21,410],[14,379],[-10,306,1],[21,242],[-8,185],[9,103,2],[-23,36],[14,-44,1],[-4,-112],[9,-205],[-8,-299]],
    [23.8,32.5,79],17.26,0,{racers:[31.31,28.44]}),
 race(4,'雨巷灯环','桥下折返。紧贴浮标绕出两个长弯，雨会把江上的灯都揉开。',2,
    [[22,0],[-8,29,2],[-24,104],[-9,201],[-19,287,1],[-18,397],[1,444],[24,406,2],[16,329],[-5,273,1],[17,204],[8,135],[-12,61,2],[-19,-24],[-1,-106],[21,-56,1],[17,11]],
    [34.5,47.5,114],20.15,.76,{racers:[29.48,25.37]}),
 race(5,'黄浦潮汐杯','横贯四座大桥，乘着两岸的晨光冲线。收集金羽和回声能扭转计时赛的名次。',1,
    [[-22,-246],[7,-201],[-4,-122],[17,-41,2],[-15,46,1],[9,116],[0,195],[-14,269,2],[17,351],[-11,432,1],[7,524],[15,601,2],[-2,687,1],[8,764],[-4,847],[-9,893]],
    [31.2,41,86],5.7,.052,{racers:[35.28,32.54,29.44]})
];
export function initTrial(o,j){
  o.credits=0;o.chime=0;o.chimed=-1;o.feather=0;o.toot=0;o.place=1;o.finished=false;
  o.ghostUnits=(j.racers||[]).map((v,i)=>({v,index:i,at:0,tag:0,finish:Infinity}));
  o.since=0
}
const dist=(p,q)=>hypot(p.x-q.x,p.z-q.z);
export function horn(o,p,sound,note){
  if(o.chime>0)return;
  let q=o.points[o.index];o.chime=.757;
  sound.fx('toot',.68);
  if(!q||q.mark!==2||o.chimed===q.order)return;
  if(dist(p,q)<=38.2){o.chimed=q.order;note('收到回声',.629)}
  else note('离粉色航标 38 米以内再鸣笛',1.06)
}
export function unitAt(j,d,index=0){
  let i=j.points.findIndex(s=>s.at>=d);
  if(i<0)i=j.points.length-1;
  const q=j.points[i],prev=j.points[i-1]||{x:j.origin[0],z:j.origin[2]};
  const f=minmax((d-q.at)/q.length+1,0,1.19);
  let x=prev.x+(q.x-prev.x)*f,z=prev.z+(q.z-prev.z)*f;
  // The outside competitors trace rounded arcs through slalom stations.
  let a=q.a,start=i===0?d:q.length*f,end=q.length*(1-f);
  if(i>0&&start<13){
     let s=(1-start/13),pa=prev.a;
     x+=3.25*s*s*(sin(a)-sin(pa));z-=3.25*s*s*(cos(a)-cos(pa));
     a+=atan2(sin(pa-a),cos(pa-a))*s*.5
  }else if(i+1<j.points.length&&end<13){
     let s=1-end/13,na=j.points[i+1].a;
     x+=3.25*s*s*(sin(na)-sin(a));z-=3.25*s*s*(cos(na)-cos(a));
     a+=atan2(sin(na-a),cos(na-a))*s*.5
  }
  let offset=[-5.47,5.46,9.874][index]*minmax((d-11)/25,0,1);
  let leap=0;
  for(let s of j.points)if(s.mark===1&&abs(d-s.at)<14.6)leap=2.538*(1-((d-s.at)/14.6)**2);
  return {x:x+cos(a)*offset,z:z+sin(a)*offset,a,leap}
}
export function trialTick(j,o,p,dt,assist,pass,win,note){
   o.chime=max(0,o.chime-dt);
   const q=o.points[o.index];if(!q)return;
   let distTo=dist(p,q);
   let run=q.at-min(q.length,distTo);
   o.place=1;
   for(let unit of o.ghostUnits){
      const age=max(0,o.t-.536*unit.index-.13);
      unit.at=min(j.length,unit.v*(age-(1-Math.exp(-age*.857))/.857));
      if(unit.at>=j.length-.005&&unit.finish===Infinity)unit.finish=o.t;
      if(unit.at>run+1)o.place++
   }
   if(distTo<q.r*(assist?1.49:1)&&p.foil){
      let hit=q.mark===2&&o.chimed===o.index||q.mark===1&&p.foil.leap>.294;
      if(hit){
         if(q.mark===1)o.feather++;else o.toot++;
         o.credits+=1.5;
         if(o.index<j.points.length-1)note((q.mark===1?'金羽腾跃':'江上应答')+'  −1.5 秒',.976)
      }else if(q.mark&&o.index<j.points.length-1)note(q.mark===1?'已过门  ·  腾空通过有额外奖励':'已过门  ·  鸣笛有额外奖励',1.146);
      o.centers+=hit?1:0;
      o.index++;pass(q,hit);
      if(o.index>=o.points.length){
         o.finished=true;
         o.place=1+o.ghostUnits.filter(v=>v.finish<o.t-o.credits).length;
         win()
      }
   }
}
