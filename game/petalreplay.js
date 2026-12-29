import {petals,blossomName} from './petalbook';
import {atBloom,heading,coursePoints,flatDist} from './petalpath';
import {petalStage} from './petalscene';
import {pacePlan} from './petalopponent';
import {pad} from './design';
const {max}=Math;
// Rebuild the run from recorded times, not the current keyboard state.
// A stage can be scrubbed forwards or backwards without replaying its physics.
export function petalReplay(g,film,clip,event){
    const v=petals[event.index],path=coursePoints(v);
    const s={v,path,player:null,role:clip.lead,replay:true,rival:pacePlan(v,path,g)};
    const end=clip.beats?.at(-1)?.[1]*.001;
    let arrival=Number.isFinite(end)?end:max(0,clip.span-.873);
    const seq=clip.marks.map((t,i)=>{
       const k=i+1,here=path[k],p=film.read(t);
       const b=clip.beats?.[i],flags=b?.[2]??0;
       const other=here.extra&&(b?flags&1:flatDist(p,here.extra)<flatDist(p,here));
       return {k,t,here:other?here.extra:here,flags,
          start:b?b[0]*.001:i?clip.marks[i-1]+.667:0,
          cross:b?b[1]*.001:t+.443}
    });
    seq.push({k:v.count+1,t:arrival,here:path.at(-1),start:clip.beats?clip.beats.at(-1)[0]*.001:clip.marks.at(-1)+.64,flags:0,cross:arrival});
    for(let i=0;i<v.count;i++){
        const q=seq[i];
        q.next=seq[i+1].here;q.angle=heading(q.here,q.next);
        q.gate=atBloom({v,path,here:q.here,next:q.next,k:q.k})
    }
    const view=petalStage(g,s);
    let ix=0;
    function locate(t,p){
       while(ix>0&&seq[ix].start>t)ix--;
       while(ix<seq.length-1&&seq[ix+1].start<=t)ix++;
       const q=seq[ix];
       s.t=t;s.k=q.k;s.here=q.here;s.gate=q.gate;s.next=q.next;s.player=p;
       s.nextYaw=q.angle??p.a;s.endpoint=!q.next;s.alternate=!!path[q.k+1]?.extra;
       s.phase=t>=arrival?'end':t<q.t?'zip':'fly';
       s.checked=!s.endpoint&&t>=q.cross;s.hitTime=q.cross;s.collected=!!(q.flags&2);
       s.wait=max(0,t-arrival);s.locked=t>=q.t-.126;
       const a=s.rival.pose(t);
       const b=ix>=v.count?'终点':blossomName(v.pattern[ix]);
       const c=q.flags;
       const grade=!clip.beats?'':s.checked?c&2?c&4?'金色穿花':'穿过花心':c&64?'起跳晚了':'错过花心':
          s.phase==='zip'?'收索':c&16?'翻身':c&8?'低跃':'高跃';
       // Keep a result legible after an early re-latch. With instant input
       // the new hook can engage on the same frame as the flower opens.
       const prev=seq[ix-1];
       if(prev&&clip.beats&&s.phase==='zip'&&t-prev.cross<.372&&t<q.t-.154){
          return {a,line:pad(ix)+'　'+blossomName(v.pattern[ix-1])+' · '+
              (prev.flags&2?prev.flags&4?'金色穿花':'穿过花心':prev.flags&64?'起跳晚了':'错过花心')}
       }
       const line=s.phase==='end'?'冲线':(ix<v.count?pad(ix+1)+'　':'')+b+(grade?' · '+grade:'');
       return {a,line,gate:q.gate}
    }
    return {locate,draw:view.draw,hide:view.stop}
}
