import {cues} from './cues';
import {random} from './scenery';

export const broadcasts=[
 {name:'暖场来信',label:'入门',track:'warmglass',lead:2.05,tolerance:.319,good:.157,exact:.083,prize:420},
 {name:'双线对讲',label:'进阶',track:'cloudride',lead:1.67,tolerance:.248,good:.144,exact:.072,prize:619},
 {name:'全城连线',label:'挑战',track:'squall',lead:1.419,tolerance:.198,good:.135,exact:.061,prize:894}
];
export const pads=['a','s','d'];
export function schedule(level){
  let r=random(1923+level*1323),a=cues[level],prev=-1,out=[];
  const dual=level>0,hold=level>0;
  for(let j=0;j<a.length;j++){
     let at=a[j]*.01;
     let id=Math.floor(r()*3);
     if(id===prev&&(level===0||j<6||r()<.771))id=(id+1+(r()<.5?1:0))%3;
     let second=dual&&j>6&&j<a.length-2&&j%(level===1?9:13)===4;
     let len=hold&&j>5&&!second&&j%11===8&&j+1<a.length?Math.min(.844,(a[j+1]-a[j])*.01*(level===1?.59:.64)):0;
     out.push({at,id,len});
     if(second)out.push({at,id:(id+1+(r()<.5?1:0))%3,len:0});
     prev=id
  }
  return out
}
export function hotline(level,feedback=()=>{}){
  let list=schedule(level).map(o=>({...o,mark:0,hold:false}));
  let rule=broadcasts[level],pressed=[false,false,false];
  let last=list.at(-1);
  let s={level,list,rule,pressed,until:last.at+last.len+1.33,time:0,combo:0,high:0,perfect:0,hit:0,good:0,miss:0,points:0,score:0,count:0,ended:false,extra:0};
  function grade(o,mark){
    if(o.mark)return;
    o.mark=mark;o.hold=false;
    s.count++;
    if(mark>0){
       s.combo++;s.high=Math.max(s.combo,s.high);s.hit++;
       if(mark===3)s.perfect++;else if(mark===2)s.good++;
       s.points+=mark===3?100:mark===2?94:72
    }else{s.combo=0;s.miss++}
    s.score=Math.round(s.points*10/list.length);
    feedback(o.id,mark,s)
  }
  const resolve=(o,drop=false)=>grade(o,!drop||s.time>o.at+o.len-.115?o.tier:-1);
  function tick(t){
    if(s.ended)return;
    s.time=Math.max(s.time,t);
    for(let o of list){
      if(o.mark)continue;
      if(o.hold){
        if(s.time>=o.at+o.len-.036)resolve(o);
        continue
      }
      if(o.at>s.time+.04)break;
      if(o.at+rule.tolerance<s.time)grade(o,-1)
    }
    if(s.time>=s.until)s.ended=true
  }
  function input(i,down,time){
    if(s.ended||pressed[i]===down||i<0||i>2)return;
    tick(time);pressed[i]=down;
    if(!down){
       for(let o of list)if(o.id===i&&o.hold)resolve(o,true);
       return
    }
    let aim=null,small=rule.tolerance;
    for(let o of list){
       if(o.at>s.time+rule.tolerance)break;
       if(o.id!==i||o.mark||o.hold)continue;
       let v=Math.abs(o.at-s.time);
       if(v<=small){aim=o;small=v}
    }
    if(!aim){
       if(s.time>2&&s.count<list.length){s.extra++;s.combo=0;feedback(i,0,s)}
       return
    }
    let mark=small<=rule.exact?3:small<=rule.good?2:1;
    if(aim.len>.03&&s.time<aim.at+aim.len-.069){
      aim.hold=true;aim.tier=mark;feedback(i,4,s)
    }else grade(aim,mark)
  }
  return {s,tick,input}
}
export const percent=score=>(score/10).toFixed(score%10!==0?1:0)+'%';
export const rating=score=>score===1000?'全线满分':score>=930?'金牌主播':score>=794?'银牌主播':score>=600?'值班通过':'再试一次';
