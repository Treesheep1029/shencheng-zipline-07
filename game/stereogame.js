import {applyMove,ready,solve} from './switchyard';
import {limit,restorePath,closeShow} from './stereobook';
const duration=m=>m.portal?.762:m.gap?.687:m.cargo>=2?.413:m.slide?.429:.272;
// A click may cover multiple floor tiles. Avoid blindly pushing a box,
// activating a switch or advancing through a portal on the player's behalf.
function pathTo(b,origin,actor,to){
   if(to<0||b.grid[to]==='-'||origin.pos[actor]===to)return;
   const waiting=[{s:origin,path:[]}],seen=new Set(origin.pos);
   for(let i=0;i<waiting.length;i++){
      let {s,path}=waiting[i];
      for(let d=0;d<4;d++){
         let c=4*actor+d,m={},next=applyMove(b,s,c,m);
         if(!next||m.cargo>=2||seen.has(m.to))continue;
         let track=path.concat(c);
         if(m.to===to||m.via===to)return track;
         if(m.portal||next.power!==s.power||ready(b,next))continue;
         seen.add(m.to);waiting.push({s:next,path:track})
      }
   }
}
export function playDesk(b,profile,emit,replay=''){
   const v=profile.shows[b.index],screening=!!replay;
   let path=screening?'':v.live,run=restorePath(b,path),lead=screening?+replay[0]>>2:v.lead;
   let reverse=[],buffer=[],motion=null,hint=null,finish=null,timer=0,delay=screening?.624:0;
   let halted=false,solved=b.mask===0,notice='',wait=0;
   const current=()=>run.states[run.states.length-1];
   function record(){
      if(!screening){
         v.lead=lead;
         v.live=ready(b,current())?path.slice(0,-1):path;
         profile.last=b.index
      }
   }
   function say(msg,sec=2.57){notice=msg;wait=sec;emit('say',msg)}
   function switchTo(i){
      if(i===lead)return;
      lead=i;hint=null;notice='';record();emit('switch',i)
   }
   function begin(frame,before,after,backward=false){
      notice='';hint=null;lead=frame.actor;
      motion={frame,before,after,backward,length:duration(frame)*(screening?.91:backward?.68:1),age:0};
      record();emit(backward?'undo':'move',motion)
   }
   function move(code,redo=false){
      if(path.length>=limit)return say('录音装满了。请撤销几步，或重新开始。');
      const before=current(),m={};
      let after=applyMove(b,before,code,m);
      if(!after){buffer.length=0;emit('stop');return say(m.error||'这边没有落脚点。',1.87)}
      run.states.push(after);run.moves.push(m);
      path+=code;
      if(!redo)reverse.length=0;
      begin(m,before,after)
   }
   function undo(){
      if(!path)return say('已经回到起点。');
      const m=run.moves.pop(),after=run.states.pop();
      path=path.slice(0,-1);reverse.push(m.code);begin(m,current(),after,true)
   }
   function suggest(){
      // When the microphones are the only possible destination we still
      // allow a finish. A trapped box can be recovered one move at a time.
      const s=current(),a=solve(b,s,true,52000,lead);
      let best=a?.path;
      let full=!!best;
      if(!full)best=solve(b,s,false,52000,lead)?.path;
      if(!best){
         if(!path)return say('重试一下这段。');
         hint={undo:true};
         emit('hint');return say('路被挡住了。撤销一步，再试试别的方向。',20)
      }
      let c=best[0],m={};
      applyMove(b,s,c,m);
      if(m.actor!==lead)switchTo(m.actor);
      hint={...m,total:best.length,full};
      notice='';emit('hint')
   }
   function action(k,n){
      if(finish)return;
      if(screening){
         if(k==='pause'){halted=!halted;emit('pause',halted)}
         return
      }
      if(k==='clear'){buffer=[];return}
      if(motion){
         if(k==='walk'||k==='pick'||k==='swap'||k==='undo'||k==='redo'||k==='hint'||k==='go')buffer=[{k,n}];
         return
      }
      buffer.length=0;
      if(k==='walk')move(4*lead+n);
      else if(k==='undo')undo();
      else if(k==='redo'){
         if(reverse.length)move(reverse.pop(),true);
         else say('没有待重做的步骤。')
      }
      else if(k==='pick')switchTo(n);
      else if(k==='swap')switchTo(1-lead);
      else if(k==='hint')suggest();
      else if(k==='go'){
         if(hint?.undo)undo();
         else if(hint)move(hint.code);
         else{
            for(let d=0;d<4;d++){
               let c=4*lead+d;
               if(b.jump[current().pos[lead]][d]>=0&&applyMove(b,current(),c))return move(c)
            }
            switchTo(1-lead)
         }
      }else if(k==='target'){
         const plan=pathTo(b,current(),lead,n);
         if(!plan)return say('可点相邻平台。推箱时点紧贴身边的音箱。',2.21);
         buffer=plan.slice(1).map(code=>({code}));move(plan[0])
      }
   }
   function step(dt){
      if(halted)return;
      timer+=dt;
      if(wait>0&&(wait-=dt)<=0&&notice){notice='';emit('say','')}
      if(delay>0){delay-=dt;return}
      if(finish){finish.age+=dt;return}
      if(motion){
         motion.age+=dt;
         if(motion.age<motion.length)return;
         let last=motion;motion=null;
         const s=current();
         if(!last.backward&&last.frame.newNote)emit('note');
         if(last.before.power!==last.after.power)emit('bridge',s.power);
         if(ready(b,s)){
             finish=screening?{screening:true,rank:v.rank,n:path.length}:{...closeShow(b,profile,path),path};
             finish.age=0;buffer.length=0;
             emit('win',finish);
             return
         }
         if(!solved&&s.notes===b.mask){solved=true;emit('records')}
         emit('land',last)
      }
      if(screening){
         if(path.length<replay.length)move(+replay[path.length]);
      }else if(buffer.length){
         const next=buffer.shift();
         if(next.code!=null)move(next.code);
         else action(next.k,next.n)
      }
   }
   return {action,step,say,record,screening,get paused(){return halted},get current(){return current()},get lead(){return lead},
      get motion(){return motion},get path(){return path},get hint(){return hint},get time(){return timer},get finish(){return finish},
      get notice(){return notice},get redo(){return !!reverse.length},get left(){return replay.length-path.length}}
}
