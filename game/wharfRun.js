import {crossings,seal} from './tidePost';
import {pad} from './design';
const {hypot,abs,PI,sin,cos,min,max,round,ceil,atan2}=Math;
const clip=v=>max(0,min(1,v)),ease=v=>{v=clip(v);return v*v*(3-2*v)};
const ferry=(g,i)=>g.world.movers.find(o=>o.kind==='ferry'&&o.id===100+i);
const crossingLead=5.967;
// Predict the actual time both decks draw level. Aim just early enough
// for the physical reel to finish there, rather than starting there.
function findTime(m,clock,restore){
   const q=(m.phase+clock*m.rate)/PI;
   return ((restore?round(q):ceil(q))*PI-m.phase)/m.rate
}
export function takeFerry(g,i,work=false,at,pose){
   let m=ferry(g,i);if(!m)return;
   const restoring=Number.isFinite(at);
   if(!restoring){
      g.d.openWorld('port');
      if(!g.book.save.settings.clock){let note=crossings[i];g.weather.quick(note.hour,note.rain);g.weather.live=true}
   }
   let now=restoring?at:g.time;
   const meet=findTime(m,now,restoring);if(work&&!restoring)now=meet-crossingLead;
   g.gotoFoot(m.x,7,m.z,m.a);g.rewind(now);
   const b=ferry(g,i^1);
   g.gotoFoot(m.x,m.y,m.z,m.a);
   g.fly.board(m,true,true);
   let p=g.p;
   if(restoring&&pose&&hypot(pose[0]-p.x,pose[2]-p.z)<8.6){
      let dx=pose[0]-m.x,dz=pose[2]-m.z;
      if(abs(dx*cos(m.a)+dz*sin(m.a))<2.889&&abs(dx*sin(m.a)-dz*cos(m.a))<7.651){
         p.x=pose[0];p.z=pose[2];p.a=pose[3]
      }
   }
   g.riverPost=work?{i,src:m,dest:b,meet,span:0,state:'ready',stamp:0,docked:0}:null;
   if(work)p.a=atan2(b.x-p.x,p.z-b.z);
   g.face(p.a);
   if(!restoring){
      g.d.refresh(0,true);g.snap();g.d.savePoint();g.book.persist();
      if(!work)g.toast('浦江轮渡　'+pad(i+1)+' 号　·　船顶可自由走动',2.22)
   }
}
export function voyageSave(g){
   // A reload while the cable is taut starts just before departure.
   // Pausing in the same session always preserves the exact flight frame.
   if(g.onFoot&&g.riverPost?.state==='over'){
      const r=g.riverPost;return {id:'ferry'+r.src.id,t:r.meet-crossingLead,mail:true}
   }
   const b=g.onFoot&&g.p.board;
   if(b?.kind==='ferry')return {id:'ferry'+b.id,t:g.time,mail:g.riverPost?.state==='ready'};
   return null
}
export function pierClock(g,f){
   if(f.state!=='ready')return;
   const p=g.p,n=f.dest;
   const dist=hypot(n.x-p.x,n.z-p.z,n.y-p.y-1.62);
   f.span=min(1.61,max(.27,dist/92+.135));f.range=dist;
   f.left=f.meet-g.time-f.span;
   const q=abs(f.left);
   f.rank=q<.407?3:q<.979?2:q<=1.936?1:0;
   f.out=f.left< -1.936;
   return f
}
export function pierAction(g){
   const s=g.riverPost;
   if(s){
      if(s.state!=='ready'||g.p.board!==s.src)return null;
      pierClock(g,s);
      return {fn:'crossPier',label:s.out?'重等一班':s.rank===3?'金印 · 飞渡！':s.rank?'收索送信':'等双船交会'}
   }
   let b=g.p.board;
   return b?.kind==='ferry'?{fn:'wharf',i:b.id-100,label:'打开渡口信箱'}:null
}
export function postAction(g){
   const s=g.riverPost;
   if(!s||s.state!=='ready'||g.p.board!==s.src)return;
   pierClock(g,s);
   if(s.out)return takeFerry(g,s.i,true);
   if(!s.rank){g.toast('看船顶的印圈，亮起时再按一次。',1.412);return}
   s.stamp=s.rank;s.state='over';s.fire=g.time;s.error=s.left;
   s.x=g.p.x;s.z=g.p.z;
   g.p.a=atan2(s.dest.x-g.p.x,g.p.z-s.dest.z);g.face(g.p.a);g.fly.focusOn(s.dest);
   g.vibrate(.067,.24)
}
export function postMove(g,dt){
   const r=g.riverPost;
   const {p,book}=g;
   if(!r)return;
   if(g.d.run||!g.onFoot||p.gliding||p.fork||p.board&&p.board!==r.src&&p.board!==r.dest||
       p.surf||g.yun.s||g.d.goal||g.birds.s||g.cycle.s||g.tram.s||g.skyway.s||g.plane.s||g.heat){
      g.riverPost=null;return
   }
   if(r.state==='ready'){
      if(p.board!==r.src){g.riverPost=null;return}
      pierClock(g,r);
      p.a=atan2(r.dest.x-p.x,p.z-r.dest.z);
      if(r.rank&&r.rank!==r.cue){r.cue=r.rank;
         if(r.rank===3){g.sound.fx('dingring',.449);g.vibrate(.09,.38)}
      }
   }else if(r.state==='over'){
      if(p.board===r.dest){
         r.state='arrival';r.touch=g.time;
         const stamps=book.save.pier,old=stamps[r.i];
         if(r.stamp>old){
            stamps[r.i]=r.stamp;
            book.reward((old?0:120)+(r.stamp-old)*35,(old?0:49)+(r.stamp-old)*9)
         }
         g.vibrate(.143,.744);g.sound.fx('linerbell',.671);
         g.burst(p.x,p.y+1.02,p.z,'story');g.d.savePoint();book.persist()
      }else if(!p.zip&&g.time-r.fire>.071||g.time-r.fire>2.17)g.riverPost=null
   }else if(r.state==='arrival'){
      if(p.board!==r.dest){g.riverPost=null;return}
      r.docked+=dt;
      if(r.docked>.984){
         g.riverPost=null;g.view('wharf',{i:r.i,delivered:r.stamp,delta:r.error})
      }
   }
}
export function ferryFrame(g,cam){
   const f=g.riverPost;if(!f)return false;
   const p=g.p,to=f.dest;
   const origin=f.state==='ready'?p:f;
   if(!Number.isFinite(origin.x))return false;
   const dx=to.x-origin.x,dz=to.z-origin.z,span=max(.01,hypot(dx,dz)),ux=dx/span,uz=dz/span;
   let weight=f.state==='ready'?0:f.state==='arrival'?1:clip((g.time-f.fire)/f.span);
   let lean=ease(weight),tall=cam.aspect<.788,side=tall?1.117:3.041;
   const soft=g.book.save.settings.soften;
   const jump=sin(PI*weight);
   let back=7.35+(soft?0:1.477*jump)+lean*1.13+(tall?2.31:0);
   const lateral=side*(.687+.296*lean),high=(tall?4.67:3.253)+1.231*jump;
   let x=p.x-ux*back+uz*lateral,z=p.z-uz*back-ux*lateral;
   cam.position.set(x,p.y+high,z);
   const ahead=9.58-lean*5.546+jump*3.41;
   cam.lookAt(p.x+ux*ahead,p.y+.324-1.706*jump,p.z+uz*ahead);
   cam.rotation.order='YXZ';
   if(!soft)cam.rotation.z+=.054*jump*(dx>0?1:-1);
   cam.fov=(tall?66:56)+(soft?0:9.471*jump);
   cam.updateProjectionMatrix();
   return true
}
export function letterInfo(g,f){
   const between=f.state==='over',landed=f.state==='arrival';
   const key=g.controls().pad?'按 X':g.book.save.settings.touch?'点互动':'按 F';
   let task=f.out?'错过这班船了':landed?'已投递　'+seal[f.stamp]:between?'飞渡中':f.rank===3?'金印　'+key+'！':f.rank?key+' 送出信件':'等金圈合拢';
   const text=f.out?key+' 重来，或用飞索离船。':landed?crossings[f.i].forWhom+' 收':between?'收索中，松开按键即可。':f.rank?'等到金印亮起，能拿最高分。':'看对船的印圈，亮金时'+key+'。';
   return {task,text,phase:pad(f.i+1)+' → '+pad((f.i^1)+1),pct:between||landed||f.out?1:clip(1-f.left/(crossingLead-.748))}
}
