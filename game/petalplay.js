import {petals} from './petalbook';
import {coursePoints,petalSocket,heading,atBloom,angleBetween,ease,addLetter} from './petalpath';
import {pacePlan} from './petalopponent';
import {petalStage} from './petalscene';
const {sin,cos,min,max,abs,hypot,round}=Math;
function tell(s,words,span=.696,gold=false){
   s.note=words;s.flash=span;s.flashSpan=span;s.tint=gold
}
function choose(s,sign){
   const n=s.path[s.k+1];
   if(!n?.extra||s.phase!=='zip'||s.locked)return false;
   const q=n.extra.dir===sign?n.extra:n;
   if(s.next!==q){
      s.next=q;s.gate=atBloom(s);s.nextYaw=heading(s.here,q);
      s.choice=sign;s.signal=.294;
      return true
   }
   return false
}
function resolve(s,k,point){
   s.k=k;s.here=point;s.phase='zip';s.next=s.path[k+1];
   s.ticket=s.here.other;s.type=s.v.pattern[k-1];s.endpoint=!s.next;
   s.nextYaw=s.endpoint?s.incoming:heading(point,s.next);
   s.gate=atBloom(s);s.air=0;
   s.alternate=!!s.next?.extra;s.choice=s.next?.dir||0;
   s.flipped=s.late=s.cut=s.roll=false;
   s.press=0;s.wantLow=false;s.button=false;s.locked=false;
   s.collected=s.checked=false;s.hitTime=0;
   if(s.assist&&s.alternate)choose(s,s.next.extra.dir)
}
export function beginPetal(g,j,step,assist){
   const v=petals[j.index],path=coursePoints(v),rival=pacePlan(v,path,g);
   const s=step.petal={
      v,path,rival,assist:!!assist,hands:new Set(),guide:0,pressed:false,
      k:0,here:path[0],next:path[1],phase:'ready',incoming:heading(path[0],path[1]),
      hits:0,gold:0,row:0,best:0,fault:0,cuts:0,flips:0,letters:0,stamps:0,arrival:0,
      wins:false,marks:[],splits:[],casts:[],role:g.ped.userData.role,flash:0,signal:0,delta:0,
      note:'',t:0,mark:0,rank:1,view:0,wait:0
   };
   g.fly.courier.clear();g.fly.hint.hands=s.hands;g.fly.hint.petal=s;
   g.timeScale=1;g.face(g.p.a);
   g.p.air=false;g.p.mesh.userData.walk(0,0,g.time);
   s.art=petalStage(g,s)
}
export function endPetal(g,s){
   s.art?.stop();s.art=null;
   g.fly.hint.hands=null;g.fly.hint.petal=null;
   g.fly.settle();g.fly.courier.clear();g.timeScale=1
}
export function petalKeys(g,k,src){
   const step=g.d.step,s=step.petal;
   if(k==='r')return g.d.retry();
   if(k==='f'||k==='enter')return g.view('petal',{index:s.v.index});
   if(k==='t'){g.d.toggleGuide();return}
   if(k==='v'){s.view=(s.view+1)%3;s.peek=1.177;g.sound.fx('ratchet',.197);return}
   if(s.phase==='end'||s.assist)return;
   if(s.phase==='ready'){
      if(k==='q'||k===' '||k==='b')s.pressed=true;
      return
   }
   if(s.phase==='zip'&&!s.endpoint){
      if(k==='a'||k==='d'){
         if(choose(s,k==='a'?-1:1))g.sound.fx('ratchet',.281);
         return
      }
      const direct=typeof src==='number';
      if(k===' '||k==='w'&&direct){
         const q=g.p.pounce;
         s.press=.123;s.wantLow=k==='w'||!direct&&g.down('w');s.button=direct;
         if(q&&!q.loaded&&q.remaining>q.window+.123)tell(s,'再等一下',.27);
      }
      if(g.p.pounce?.loaded){
         if(k==='q'&&!s.roll)s.cut=true;
         if(k==='b'&&!s.cut)s.roll=true
      }
   }
   if(s.phase==='fly'){
      if(k==='q'&&!s.flipped&&!s.roll)s.cut=true;
      if(k==='b'&&!s.cut&&!s.flipped&&s.air<=.393)s.roll=true
   }
}
export function petalAssist(g,s){
   if(s.phase==='end')return;
   s.assist=!s.assist;
   if(s.assist){
      g.d.run.assist=1;s.pressed=false;
      if(s.alternate&&s.next?.extra)choose(s,s.next.extra.dir)
   }
   s.press=0;g.fly.courier.clear();
   g.toast(s.assist?'自动点跃已接手　·　辅助场最高铜牌':'由你接手，重开可再争金牌',1.82)
}
export const petalReady=s=>s.pressed||s.assist&&s.guide>.617;
function cast(g,s){
   const target=s.next;
   s.casts.push(s.t);
   s.incoming=heading(g.p,target);
   resolve(s,s.k+1,target);
   g.p.a=s.incoming;
   g.fly.focusOn(petalSocket(g,target))
}
export function petalFrame(g,o,dt){
   const p=g.p,s=o.petal,h=s.hands;
   h.clear();s.guide+=dt;
   const soft=g.book.save.settings.soften;
   s.peek=max(0,(s.peek||0)-dt);s.signal=max(0,s.signal-dt);s.flash=max(0,s.flash-dt);
   if(o.ready||s.phase==='end'){
      p.mesh.userData.walk(0,0,g.time);
      g.fly.courier.clear();g.timeScale=1;return false
   }
   if(s.phase==='ready'||s.phase==='next'){
      cast(g,s);g.timeScale=1;return true
   }
   const pad=p.pounce;
   if(s.phase==='zip'&&pad){
      if(s.endpoint){g.timeScale=1;return true}
      const norm=1-pad.remaining/pad.span;
      const lean=ease((norm-.458)/.546);
      if(!pad.state){
          p.a=s.incoming+angleBetween(s.incoming,s.nextYaw)*lean;
      }
      pad.routeYaw=s.nextYaw;
      const calm=soft||!g.book.save.guideSlow;
      g.timeScale=calm||s.assist?1:
           pad.state===1&&!pad.loaded?.65:!pad.state&&pad.ready&&!pad.loaded?(s.v.index<5?.647:.827):1;
      const low=s.assist?s.type==='l':s.wantLow||!s.button&&s.press>0&&g.down('w');
      if(low)h.add('w');
      if(!pad.loaded){
         const hit=s.assist?pad.remaining<=.127:s.press>0&&pad.remaining<=pad.window;
         if(hit){g.fly.input(' ');s.press=0}
         else if(pad.state===1&&pad.remaining<=-.124){
            if(!s.late){s.late=true;s.row=0;s.fault++;g.sound.fx('foldout',.292)}
            s.wait+=dt;g.timeScale=1;
            p.mesh.userData.walk(0,0,g.time);
            return false
         }
      }
      s.press=max(0,s.press-dt);
      return true
   }
   if(s.phase==='fly'){
      const star=s.type==='b';
      if(s.assist){
         if(star)s.roll=true;else s.cut=true
      }
      if(s.air>=.034&&s.roll&&!s.flipped){
         g.fly.input('b');s.flipped=true;s.roll=false
      }
      g.timeScale=star&&!s.flipped&&!s.cut&&s.air<.37&&!soft&&!s.assist?.615:1;
      return true
   }
   return true
}
function launched(g,s,pad){
   s.phase='fly';s.air=0;s.lift=pad;
   if(pad.perfect){s.gold++;s.row++;s.best=max(s.best,s.row)}else s.row=0;
   if(s.ticket){
      let k=addLetter(s,s.k);s.letters++;s.stamps|=1<<k;
      if(!s.assist)g.sound.fx('ding',.489)
   }
   s.marks.push({k:s.k,hot:pad.perfect,low:pad.brisk,other:!!s.here.other,late:s.late,t:s.t});
   
   s.hitTime=0
}
export function petalEvent(g,o,kind,data){
   const s=o.petal;
   if(kind==='coil')s.locked=true;
   if(kind==='pointLaunch'){
      o.camera.pass(o.t);launched(g,s,data)
   }
   if(kind==='trick')s.flips++;
   if(kind==='zip'){
      s.splits.push(o.t);s.delta=o.t-s.rival.list[s.k-1].arrive;
      s.rank=s.delta<=0?1:2;
      if(s.endpoint){
          g.p.pounce=null;s.phase='end';s.wait=0;s.arrival=o.t;
          s.wins=s.delta<=.0001;
          g.burst(g.p.x,g.p.y+1.066,g.p.z,'story');g.sound.fx('ding',.881)
      }
   }
}
function check(g,s){
   const {p}=g,pad=s.lift,r=s.gate;
   const along=(p.x-r.x)*sin(r.a)-(p.z-r.z)*cos(r.a);
   if(along<0&&s.air<.743)return;
   s.checked=true;s.hitTime=s.t;
   const off=(p.x-r.x)*cos(r.a)+(p.z-r.z)*sin(r.a);
   const gap=hypot(off,(p.y+.966-r.y)*.81);
   const match=r.low?pad.brisk:r.high?!pad.brisk:r.need==='b'?s.flipped:true;
   s.collected=!s.late&&match&&gap<(r.need==='b'?4.223:r.need==='o'?3.19:2.416)&&abs(along)<1.06;
   if(s.collected){
       s.hits++;g.sound.fx('pass',.547);g.vibrate(.062,.211);
       tell(s,s.ticket?'花笺入袋':s.flipped?'翻花成功':pad.perfect?s.row>1?s.row+' 连金弧':'金弧穿花':'穿花',.485,pad.perfect)
   }else tell(s,s.late?'踩晚了':r.need==='b'?'起跳后翻身':r.high?'松开前进键':r.low?'低飞摘花':'错过花心',.741);
   const v=s.marks.at(-1);
   if(v){v.flipped=s.flipped;v.hit=s.collected;v.gap=gap;v.time=s.t}
}
export function petalTick(g,o,dt){
   const s=o.petal;s.t=o.t;
   o.camera.tick(s.t,g.p);
   if(s.phase==='end'){
      const n=s.v.count;
      const bonus=s.v.branches.length?s.letters/s.v.branches.length:s.hits/n;
      const rank=s.wins?1:max(0,1-s.delta/(n*.26));
      o.score=round(30+27*s.hits/n+22*s.gold/n+9*bonus+12*rank);
      o.hit=n-s.hits;
      s.wait+=dt;
      return s.wait>.857?'done':''
   }
   if(o.t>s.v.count*6.43+35)return 'lost';
   if(s.phase==='fly'){
      s.air+=dt;
      if(!s.checked)check(g,s);
      const latch=s.checked&&(s.cut&&s.air>.415||s.flipped&&s.air>.709&&!g.p.trick||s.air>.743&&!g.p.trick||s.air>.919);
      if(latch){
         if(s.cut){
            s.cuts++;g.sound.fx('ratchet',.331);
            if(s.collected&&s.type!=='b')tell(s,'抢索  ↗',.323,true);
            s.marks.at(-1).cut=true
         }
         s.phase='next'
      }
   }
   const q=s.rival.list[s.k-1];
   if(q&&s.phase!=='ready'){
      const u=s.phase==='next'?1:s.phase==='fly'?.68+.32*min(1,s.air/.697):
           .682*(1-(g.p.pounce?.remaining||0)/(g.p.pounce?.span||1));
      s.mark=max(s.mark,s.k-1+u);
      s.rank=s.t<=q.start+u*(q.finish-q.start)?1:2
   }
   return ''
}
