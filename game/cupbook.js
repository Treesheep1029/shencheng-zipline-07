import {clockFor} from './rallypace';
import {rallies} from './rallybook';
export const cupList=[
   {title:'沪上新星杯',code:'ROOKIE',lines:[1,3,4],hue:'#6bf3e1',gift:8,album:1,
    quote:'沿着水巷的石板路往西。阿七，别光顾着看桥下的船，记得收油。'},
   {title:'青山越野杯',code:'SUMMIT',lines:[5,6,8],hue:'#c4ef71',gift:9,album:11,
    quote:'上山是机车，下山换一辆电跑。每一个发卡弯，都值得回头再跑一回。'},
   {title:'夜航霓虹杯',code:'AFTERGLOW',lines:[2,7,9,10],hue:'#ff948a',gift:10,album:3,
    quote:'从雨夜开进晨曦。你在路上时，电台会一直为你开着。'},
   {title:'零七锦标赛',code:'GRAND PRIX',lines:[11,12,13],hue:'#ffd663',gift:11,album:8,
    quote:'把车库里最趁手的那一辆开出来吧。最后一站，绕完半个江南。'}
];
export const levels=[
   {name:'新秀',pace:1.151,award:810},
   {name:'公开',pace:1,award:1300},
   {name:'大师',pace:.946,award:2100}
];
export const crew=[
   {id:1,color:0x18e6af,css:'#3af1b9',name:'杉杉',code:'15',livery:2},
   {id:4,color:0xffb51b,css:'#ffbd51',name:'方糖',code:'29',livery:1},
   {id:7,color:0xdb3d81,css:'#ff638c',name:'鹭子',code:'81',livery:2},
   {id:8,color:0x624ce5,css:'#a99aff',name:'晚风',code:'44',livery:1}
];
const tables=new Map();
const points=[12,9,6,4,2];
export function cupData(o){
   let times=levels.map((level,k)=>rallies.map((e,i)=>{
      let v=o?.times?.[k]?.[i];
      return Number.isFinite(v)&&v>e.pace*.33&&v<=e.seconds*1.71?v:0
   }));
   const selected=(x,n,d)=>Number.isInteger(x)&&x>=0&&x<n?x:d;
   return {times,index:selected(o?.index,cupList.length,0),mode:selected(o?.mode,levels.length,1)}
}
export function entry(index,k,stage){
   const c=cupList[index],level=levels[k];
   if(!c||!level||!c.lines[stage])return null;
   let key=index+':'+k+':'+stage;
   if(!tables.has(key)){
       let base=rallies[c.lines[stage]-1];
       let j={...base,cup:{index,k,stage},rivals:4,paceLevel:level.pace};
       delete j.jobs;
       j.title=j.name;j.metric='time';j.xp=j.xp??Math.round(j.reward*.392);
       let event={...j,jobs:[j]};
       tables.set(key,event)
   }
   return tables.get(key)
}
export function tableFor(data,index,k){
   const c=cupList[index],level=levels[k],times=data.times[k];
   const roles=[...crew,{css:'#ffdb69',name:'阿七',code:'07',me:true}];
   const drivers=roles.map((v,i)=>({...v,rank:i,total:0,points:0,first:0,places:[]}));
   let finished=0,stages=[];
   for(let [i,n] of c.lines.entries()){
      let e=entry(index,k,i),human=times[n-1];
      let order=drivers.map(v=>({rank:v.rank,time:v.me?human:clockFor(e,v.rank,level.pace)}));
      let place=0;
      if(human){
         finished++;order.sort((a,b)=>a.time-b.time||a.rank-b.rank);
         for(let [a,w] of order.entries()){
            let item=drivers[w.rank];
            item.total+=w.time;item.points+=points[a];item.places.push(a+1);
            if(a===0)item.first++;
            if(item.me)place=a+1
         }
      }else for(let d of drivers)d.places.push(0);
      stages.push({e,i,human,place,gain:place?points[place-1]:0,best:e.pace*level.pace})
   }
   drivers.sort((a,b)=>b.points-a.points||b.first-a.first||a.total-b.total||a.rank-b.rank);
   let position=finished?drivers.findIndex(v=>v.me)+1:0;
   let over=finished===c.lines.length,champion=over&&position===1;
   const next=stages.find(v=>!v.human)||stages.slice().sort((a,b)=>b.place-a.place||b.human/b.best-a.human/a.best)[0];
   return {c,level,drivers,stages,next,position,over,champion,finished,index,k}
}
export function cupWon(s,index){
   return !!s?.league&&levels.some((a,k)=>tableFor(s.league,index,k).champion)
}
export function scoreCup(s,e,value){
   const {index,k,stage}=e.cup;
   const data=s.league,times=data.times[k];
   const before=tableFor(data,index,k),worn=cupWon(s,index);
   const improved=!times[e.order]||value<times[e.order];
   if(improved)times[e.order]=value;
   const after=tableFor(data,index,k);
   const won=after.champion&&!before.champion;
   return {index,k,stage,improved,won,trophy:after.over,place:after.position,points:after.stages[stage].gain,
      total:after.drivers.find(v=>v.me).points,next:after.next.i,
      award:won?after.level.award:0,livery:won&&!worn?after.c.gift:-1}
}
