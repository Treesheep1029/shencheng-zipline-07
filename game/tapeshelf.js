import {stages} from './story';
import {serialCut} from './serialscore';
import {jawSamples} from './expressions';

// Use the same order as play, including calls made in the middle of a run.
// No unlocked take is inferred from the most recently played reply.
export function tapeshelf(save,run,reply){
 const complete=i=>save.clear.includes(i);
 const routes=[0,1,2].filter(i=>save.endings.includes(i));
 const end=routes.includes(reply)?reply:routes.includes(save.lastEnd)?save.lastEnd:routes[0];
 const cuts=stages.map((stage,i)=>{
   if(i>0&&!complete(i-1)&&!complete(i))return [];
   const v=serialCut(i,end);
   if(complete(i))return i===6&&end==null?v.filter(c=>c.id<42):v;
   const at=run?.story&&run.i===i?run.k:save.chapter===i?save.job:-1;
   const spoken=stage.jobs.filter((j,k)=>j.say&&k<=at).length;
   return v.slice(0,stage.intro.length+spoken)
 });
 return {cuts,routes,end}
}
export function sequence(cuts,index,all=false){
 let seconds=0;
 const list=(all?cuts.flat():cuts[index]).map((v,k,rows)=>{
   const start=seconds,rest=k===rows.length-1?.576:v.chapter!==rows[k+1].chapter?1.067:.362;
   seconds+=v.duration+rest;
   return {v,start,stop:seconds,k}
 });
 function at(t){
    let k=list.findIndex(line=>t<line.stop);
    return list[k<0?list.length-1:k]
 }
 return {list,seconds,at}
}
export function envelope(target,seq,colors){
 const {width,height}=target,dc=target.getContext('2d'),s=width/seq.seconds,mid=height/2;
 dc.clearRect(0,0,width,height);
 for(const {v,start} of seq.list){
    const data=jawSamples(v.id),w=v.duration*s;
    dc.fillStyle=colors[v.role].color;
    for(let x=0;x<w;x+=6){
       let j=Math.floor(x/w*data.length),m=0;
       do{m=Math.max(m,data.charCodeAt(j)>>4);j++}while(j<data.length&&j*w/data.length<x+6);
       let h=mid*(.123+.849*m/15);
       dc.fillRect(Math.round(s*start+x),mid-h,3.8,h*2)
    }
 }
}
