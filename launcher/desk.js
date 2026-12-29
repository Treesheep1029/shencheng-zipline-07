import {postbag} from '../game/windletters.js';
import {safeReel,playFlight} from '../game/silver.js';
import sample from './demo.json';
import summer from './summer.json';
import {chart} from './chart.js';
import {profile,actionAt} from './profile.js';

const q=s=>document.querySelector(s),by=id=>document.getElementById(id);
const pad=v=>String(v).padStart(2,'0'),fixed=v=>(Math.round(v*100)/100).toFixed(2);
const labels='一二三四五六七';
const head=by('verdict'),msg=by('msg'),seek=by('timeline'),run=by('run'),pos=by('elapsed');
const file=by('file'),drop=by('clear'),tabHost=q('.choose'),gateHost=q('.splits');
const title=head.textContent,intro=msg.textContent,player=chart(by('map'));
const tracks=postbag.map(p=>playFlight(p.clip)),own=new Map();
let demo=false,idx=0,t=0,f=tracks[0],g=null,span=f.span,running=false,last=0,rate=1,lastGate=-2,tickId=0;
let chips=[],loadId=0,focus=null,segment=1,previousRate=1;
const graph=profile(by('profile'),scrub),loop=by('loop');
function scrub(t){play(false);cancelFocus();change(t)}
function cancelFocus(){
   if(!focus)return;
   focus=null;rate=previousRate;by('rate').textContent=rate+'×';graph.focus(null);
   loop.setAttribute('aria-pressed','false');loop.textContent='慢放这段'
}
loop.onclick=()=>{
   if(!g)return;
   if(focus){cancelFocus();play(false);return}
   const from=segment-2,to=segment-1;
   focus=[Math.max(0,Math.min(f.marks[from]||0,g.marks[from]||0)-.52),Math.min(span,Math.max(f.marks[to],g.marks[to])+.38)];
   previousRate=rate;rate=.5;by('rate').textContent='0.5×';
   loop.setAttribute('aria-pressed','true');loop.textContent='结束慢放';
   graph.focus(focus);change(focus[0]);play(true);
   q('.board').scrollIntoView({block:'start',behavior:'instant'})
};
function status(track,time){
   const state=track.read(time);
   return (time>=track.span?'抵达':actionAt(state))+' '+Math.round(state.y)+' m'
}
function control(tag,host,text,desc,fn){
   const el=document.createElement(tag);
   el.textContent=text;el.title=desc;el.setAttribute('aria-label',desc);el.addEventListener('click',fn);
   host.append(el);return el
}
const tabs=postbag.map((p,i)=>control('button',tabHost,pad(i+1),'第'+labels[i]+'封 · '+p.name,()=>choose(i)));
tabHost.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();
   const next=e.key==='Home'?0:e.key==='End'?6:(idx+(e.key==='ArrowRight'?1:6))%7;
   tabs[next].focus();choose(next)
});
function change(time){
   t=Math.max(0,Math.min(time,span));
   seek.value=t;seek.style.setProperty('--v',t/span*100+'%');
   pos.textContent=fixed(t);
   const phase=f.read(t);
   by('meters').textContent=Math.round(phase.y);
   by('motion').textContent=t>=f.span?'已抵达':'来信 · '+actionAt(phase);
   by('statusRef').textContent='来信　'+status(f,t);
   if(g)by('statusMe').textContent=(demo?'示范　':'我的　')+status(g,t);
   player.draw(t);graph.paint(t);
   let n=-1;
   for(let i=0;i<f.marks.length;i++)if(t+.00001>=f.marks[i])n=i;
   if(n!==lastGate){
      chips.forEach((p,i)=>p.setAttribute('aria-current',String(i===n)));
      lastGate=n;by('gateTitle').textContent='已过 '+pad(n+1)+' / '+pad(f.marks.length)+' 道门';
   }
}
function frame(now){
   if(!running)return;
   const dt=Math.max(0,Math.min(.16,(now-last)/1000));last=now;
   const next=t+dt*rate;
   change(focus&&next>=focus[1]?focus[0]:next);
   if(t>=span)play(false);else tickId=requestAnimationFrame(frame);
}
function play(want){
   running=want;
   cancelAnimationFrame(tickId);
   run.querySelector('use').setAttribute('href',want?'#stop':'#play');
   run.setAttribute('aria-label',want?'暂停航线':'播放航线');
   if(want){
      if(t>=span-.004)change(focus?focus[0]:0);
      last=performance.now();tickId=requestAnimationFrame(frame)
   }
}
run.onclick=()=>play(!running);
seek.addEventListener('input',()=>scrub(Number(seek.value)));
by('rate').onclick=()=>{
   if(focus){cancelFocus();rate=.5}
   rate=rate===1?2:rate===2?.5:1;
   by('rate').textContent=rate+'×'
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)play(false)});
new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)play(false)}).observe(by('mail'));
const tick=t=>Math.round(t*100);
function signed(cents){
   return (cents===0?'':cents>0?'+':'−')+fixed(Math.abs(cents)/100)
}
function compare(){
   drop.hidden=!own.size;
   by('demo').hidden=!!own.size;
   q('.legend .self').textContent=demo?'示范飞行':'我的最佳';
   q('.legend .self').hidden=!g;loop.hidden=by('statusMe').hidden=!g;
   tabs.forEach((b,i)=>{
      b.classList.toggle('owned',own.has(i));b.setAttribute('aria-pressed',i===idx?'true':'false');
      b.setAttribute('aria-label',b.title+(own.has(i)?(demo?' · 有示范回放':' · 有个人回放'):''))
   });
   if(!own.size){head.textContent=title;msg.textContent=intro;return}
   if(!g){
      head.textContent='找到了 '+own.size+' 段个人回放';
      msg.textContent='这封信还没有匹配的回放。选择带青色圆点的幕号查看其他航线。';return
   }
   const diff=tick(g.span)-tick(f.span);
   head.textContent=(demo?'示范飞行 ':'我的最佳 ')+fixed(g.span)+' 秒　'+(diff===0?'同时抵达':(diff<0?'领先 ':'落后 ')+fixed(Math.abs(diff)/100)+' 秒');
   const times=g.marks.map((v,i)=>tick(v)-tick(g.marks[i-1]||0)-tick(f.marks[i])+tick(f.marks[i-1]||0));
   const biggest=Math.max(...times),best=Math.min(...times);
   const deficit=biggest>0,gate=1+times.indexOf(deficit?biggest:best);
   segment=gate;
   loop.hidden=best===0&&biggest===0;
   const stretch=(gate>1?'从第 '+(gate-1)+' 道到第 '+gate+' 道门':'从起点到第一道门');
   msg.textContent=best===0&&biggest===0?'每一段都与来信同时抵达。':stretch+'，'+(demo?'示范飞行':'你')+'比来信'+(deficit?'多用 ':'少用 ')+fixed(Math.abs(deficit?biggest:best)/100)+' 秒。点「慢放这段」循环对照两次飞行。'
}
function choose(i){
   const keep=running&&!focus;play(false);cancelFocus();idx=i;
   let p=postbag[i];f=tracks[i];g=own.get(i);span=Math.max(f.span,g?.span||0);
   by('where').textContent=p.info.start+'　→　'+p.info.end;
   by('sky').textContent=p.info.sky+'　/　'+(p.clip.lead?'白露':'阿七');
   by('name').textContent=p.name;
   by('clue').textContent=p.hint;
   by('len').textContent=p.info.meters+' m';by('rings').textContent=p.info.gates;
   by('time').textContent=fixed(f.span)+' s';
   const race=by('race');
   race.href='申城飞索07·午夜电台.html#letter'+(idx+1);
   race.firstChild.nodeValue='打开第'+labels[idx]+'封来信 ';
   seek.max=span;by('duration').textContent=fixed(span);
   by('gateHint').textContent=g?'累计时间差（秒） · 负值领先，正值落后。选门跳至来信过门时刻。':'来信过门用时（秒） · 选一道门，回看抵达的瞬间。';
   gateHost.replaceChildren();lastGate=-2;
   chips=f.marks.map((m,k)=>{
      const diff=g?tick(g.marks[k])-tick(m):0;
      const label='第 '+(k+1)+' 道门，来信 '+fixed(m)+' 秒'+(g?(demo?'，示范飞行 ':'，我的最佳 ')+fixed(g.marks[k])+' 秒':'');
      let chip=control('button',gateHost,g?signed(diff):fixed(m),label,()=>scrub(m));
      const num=document.createElement('span');num.textContent=pad(k+1);chip.prepend(num);
      chip.className=diff===0?'':diff>0?'down':'up';
      return chip
   });
   compare();player.set(p.line,f,g);graph.update(f,g,span);change(0);if(keep)play(true)
}
// Only native, bounded flight records are retained. Nothing is written back
// to the game, network, IndexedDB or localStorage.
function check(input,p){
   const clip=safeReel(input,p.info.gates);
   if(!clip||Math.abs(clip.marks.at(-1)-clip.span)>.04)return null;
   const tape=playFlight(clip);
   if(!tape)return null;
   for(let j=0;j<p.line.points.length;j++){
      const [x,y,z]=p.line.points[j],a=tape.read(j?clip.marks[j-1]:0);
      if(Math.hypot(a.x-x,a.z-z)>(j?46:8)||p.line.fixed&&Math.abs(a.y-y)>44)return null;
   }
   return tape
}
async function load(){
   const f=file.files[0];file.value='';if(!f)return;
   const nonce=++loadId;
   try{
      if(f.size>13700000)throw Error('文件过大。请读取从这款游戏导出的 JSON 存档。');
      const body=await f.text();
      if(nonce!==loadId)return;
      let data;try{data=JSON.parse(body.replace(/^\uFEFF/,''))}catch{}
      if(data?.format!=='ShenchengFM.2'||!data.profile)throw Error('请用「设置与存档」导出的存档 JSON。创作台工程和单条航线有各自的导入口。');
      const flights=new Map();
      for(let p of postbag){
         let tape=check(data.profile.ghosts?.[p.id],p);
         if(tape)flights.set(p.index,tape)
      }
      if(!flights.size)throw Error('存档里没有能与这七封来信匹配的个人回放。先飞完一封再从游戏里导出存档。');
      demo=false;own.clear();for(let [k,v] of flights)own.set(k,v);
      play(false);choose(own.has(idx)?idx:own.keys().next().value)
   }catch(error){msg.textContent=(error.message||'文件无法读取。')+(own.size?' 原来的对照已保留。':'')}
}
by('demo').onclick=()=>{
    loadId++;play(false);own.clear();
    for(let p of postbag){
       const view=check(sample[p.id],p);
       if(view)own.set(p.index,view)
    }
    demo=!!own.size;choose(idx);
    if(!demo){msg.textContent='示范与当前航线不匹配。请载入自己的存档。';return}
    if(!loop.hidden)loop.click();
    else{q('.board').scrollIntoView({block:'start',behavior:'instant'});play(true)}
    run.focus({preventScroll:true})
};
// Some browsers treat sibling file: URLs as cross-origin and ignore the
// download attribute. Use a local Blob instead, retaining the link fallback.
q('a[download]').addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   const data=JSON.stringify(summer,null,2);
   const link=document.createElement('a');
   const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));
   link.href=url;link.download=e.currentTarget.download;document.body.append(link);
   link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),20000)
});
by('import').onclick=()=>file.click();
file.onchange=load;drop.onclick=()=>{loadId++;own.clear();demo=false;play(false);choose(idx);by('import').focus()};
choose(0);
