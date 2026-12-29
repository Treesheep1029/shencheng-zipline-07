import {one,all,html,icon,set,action,pad,cls,style} from './design';
import {playFlight} from './silver';
import {tracking,cams} from './tracking';
import {firstTip} from './swifthud';
import {ribbons,nextSwift,flyingClub,featherCount,swiftGold} from './swiftbook';
import tapes from './assets/swift.json';

const {max,min,abs}=Math;
const press=(k,title,c='',a='')=>action('plume:'+k,title,c,a);
const ib=(k,symbol,title,c='')=>press(k,icon(symbol),c,'aria-label="'+title+'" title="'+title+'"');
const wreath='<svg viewBox="0 0 144 98" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="72" cy="52" r="38" stroke-width="3.2"/><circle cx="72" cy="52" r="33" stroke-dasharray="2.3 4.5"/></g><path fill="currentColor" d="M4 14 57 37 72 13 87 37 140 14 121 35 88 47 127 39 111 53 84 56 110 58 98 67 80 61 91 94 72 73 53 94 64 61 46 67 34 58 60 56 33 53 17 39 56 47 23 35Z"/><path fill="#101935" d="M57 41 70 46 72 63 74 46 87 41 77 52 72 70 67 52Z"/><path fill="#ff7641" d="M72 23 78 36 72 41 66 36Z"/></svg>';
const tabName=['起摆','穿桥','花式','接力'];
const firstCam=[2,3,1,2,2,1,3,2,3,2,1,3,3,1,2,1];
const angles=[2,1,3,5,6,4];
const medal=['','铜','银','金'];
const moveNames=['金色松手','挂索时收短','低空松手','第二次亮金','贴水放长','贴水放长','放长并冲刺','出桥翻滚','松手后翻滚','起步向右','冲刺后松手','蹬墙后松手'];
const approach={porpoise:'放长穿桥',flip:'亮金松手'};
const fold=(n,cap)=>(n%cap+cap)%cap;
export function flightClub(g,api,data){
   const host=api.layer,save=g.book.save,cam=g.cam;
   const prev=cam.view?.enabled?{...cam.view}:null,zoom=cam.zoom;
   const count=featherCount(save),gold=swiftGold(save),padMode=g.controls().pad;
   const tip=save.settings.touch?'轻点站名选线　·　滑动预览换视角':
     padMode?'方向键 选线　　RB 切组　　Y 换镜头　　A 出发':'↑ ↓ 选线　　← → 切组　　V 镜头　　T 示范';
   let at=fold(data.i??g.d.step?.swift?.v.index??nextSwift(save).index,16),shot=null;
   let time=0,tape,paused=save.settings.soften,refresh=true,perspective=firstCam[at],last='',changed=false;
   let start=null,box,viewW=0,viewH=0,offsetX=0,offsetY=0,weight=1,lastPct=0;
   const get=()=>flyingClub[at];
   const q=sel=>one(sel,host);
   const toggle=()=>press('slow','<i></i><span>时机慢放</span>','fcSlow','role="switch"');
   const slots=ribbons.map((v,j)=>press('tab:'+j,icon(v[2])+'<span>'+tabName[j]+'</span>','fcTab')).join('');
   const close=ib('exit','close','返回','fcExit');
   host.innerHTML='<header class="fcHead"><div class="fcLogo">'+wreath+'</div><div class="fcBrand"><b>金燕飞行社</b><small>SWIFT　FLIGHT　CLUB</small></div>'+
     '<aside class="fcTally">'+icon('wing')+'<strong>'+pad(count)+'</strong><span>/ 16</span>'+icon('trophy')+'<strong>'+pad(gold)+'</strong></aside>'+
     press('help',icon('book')+'<span>飞行指南</span>','fcHelp')+close+'</header>'+
     '<main class="fcLayout"><section class="fcLive"><div class="fcTools"><b>实机示范</b>'+
       press('cam','','fcCamera')+ib('pause','pause','播放或暂停','fcPause')+'</div>'+
       '<div id="fcStage" aria-label="实机飞行回放，拖动改变视角"></div>'+
       '<article class="fcCaption"><div class="fcTag"></div><h1></h1><p></p></article>'+
       '<div class="fcTimeline"><div class="fcLine"><i></i></div><div class="fcCue"></div></div></section>'+
       '<section class="fcDocket"><nav>'+slots+'</nav><div class="fcPaper"><div class="fcSection"><small></small><h2></h2><b></b></div>'+
       '<div class="fcList"></div><div class="fcSettings">'+toggle()+press('watch',icon('play')+'我的最佳','fcRecord')+'</div>'+
       '<footer>'+press('demo',icon('play')+'整段示范','fcDemo')+press('start','开始试飞'+icon('arrow'),'fcStart primary')+'</footer></div></section></main>'+
       '<footer class="fcFoot"><span>'+tip+'</span>'+press('fly',icon('wing')+'长索漫游 '+icon('right'),'fcFly')+
       (count>=8?press('wear',icon('check')+(save.theme===25?'归燕已穿戴':'穿上归燕'),'fcWear'):'<b>'+icon('trophy')+'飞过 8 站，解锁「归燕」</b>')+'</footer>';
   box=q('#fcStage');
   function clearLens(){
      cam.clearViewOffset();cam.zoom=zoom;
      if(prev)cam.setViewOffset(prev.fullWidth,prev.fullHeight,prev.offsetX,prev.offsetY,prev.width,prev.height);
      cam.updateProjectionMatrix()
   }
   function clear(){
      if(!shot)return;
      clearLens();shot.hide();shot=null
   }
   function showAngle(){
      html(q('.fcCamera'),icon('camera')+cams[perspective]);
      shot.view(perspective);refresh=true
   }
   function togglePlay(){
      html(q('.fcPause'),icon(paused?'play':'pause'));
      q('.fcPause').setAttribute('aria-label',paused?'播放':'暂停')
   }
   function slow(){
      const el=q('.fcSlow');
      cls(el,'chosen',save.guideSlow);el.setAttribute('aria-checked',String(save.guideSlow))
   }
   function select(index,reset=true){
      clear();
      data.i=at=fold(index,16);
      const v=get(),j=v.set,setInfo=ribbons[j];
      host.dataset.volume=j;style(host,'fcTint',setInfo[3]);
      let list=flyingClub.slice(4*j,4*j+4),cleared=list.filter(k=>save.records[k.id]).length;
      all('.fcTab',host).forEach((b,i)=>{
         cls(b,'chosen',i===j);b.setAttribute('aria-pressed',String(i===j))
      });
      set(q('.fcSection small'),'VOL. '+pad(j+1));set(q('.fcSection h2'),setInfo[0]);set(q('.fcSection b'),cleared+' / 4');
      html(q('.fcList'),list.map(n=>{
         const r=save.records[n.id],here=at===n.index;
         return press('at:'+n.index,'<em>'+pad(n.index+1)+'</em><div><strong>'+n.name+'</strong><small>'+n.goal+'</small></div>'+
         (r?'<b class="fcRank tier'+r.medal+'">'+icon('trophy')+medal[r.medal]+' '+r.value+'</b>':'<i>'+icon(here?'wing':'right')+'</i>'),
         'fcRow'+(here?' chosen':''),'aria-pressed="'+here+'"')
      }).join(''));
      html(q('.fcTag'),'<small>'+pad(at+1)+'</small>'+icon('pin')+v.place);
      set(q('.fcCaption h1'),v.name);
      set(q('.fcCaption p'),v.desc);
      const record=q('.fcRecord');record.disabled=!save.ghosts[v.id];
      html(record,record.disabled?'金牌目标　90 分':icon('play')+'我的最佳');
      slow();togglePlay();
      q('.fcCue').classList.toggle('twoHands',v.style==='porpoise');
      tape=tapes[at];
      shot=tracking(g,playFlight(tape),tape,{kind:'swift',index:at});
      if(reset)perspective=firstCam[at];
      showAngle();
      time=paused?tape.marks[0]*.819:at===3?.544:at===11?1.146:min(tape.span*.249,.56);
      html(q('.fcLine'),'<i></i>'+tape.marks.map(t=>'<b style="left:'+t/tape.span*100+'%"></b>').join(''));
      refresh=changed=true;
      tick(0)
   }
   function startFlight(demo){
      const v=get();
      api.go(()=>{g.d.play(v.id);if(demo)g.d.retry(true)})
   }
   function act(k,val){
      if(k==='exit'){api.back();return}
      if(k==='help'){api.action('help:swift');return}
      if(k==='at')select(+val);
      if(k==='tab'){
         const base=+val*4;
         select(flyingClub.slice(base,base+4).find(v=>!save.records[v.id])?.index??base)
      }
      if(k==='slow'){save.guideSlow=!save.guideSlow;g.book.persist();slow()}
      if(k==='start')startFlight(false);
      if(k==='demo')startFlight(true);
      if(k==='fly')api.action('swiftFree');
      if(k==='watch'&&save.ghosts[get().id])api.action('replay:'+get().id);
      if(k==='cam'){perspective=angles[(angles.indexOf(perspective)+1)%angles.length];showAngle()}
      if(k==='pause'){paused=!paused;togglePlay()}
      if(k==='wear'&&save.themes.includes(25)){
         save.theme=25;g.fly.pickTheme(25);g.tweaked();g.book.persist();g.sound.fx('wings',.875);
         html(q('.fcWear'),icon('check')+'归燕已穿戴')
      }
   }
   function key(k,repeat){
      if(k==='esc'||k==='back')return false;
      if(k==='w'||k==='s')select(at+(k==='w'?-1:1),false);
      if(['d','a','q','e','prev','next'].includes(k)&&!(padMode&&k==='e')){
         const j=fold(get().set+(['d','e','next'].includes(k)?1:-1),4);
         act('tab',j)
      }
      if(!repeat){
         if(k==='enter'||k===' ')act('start');
         if(k==='t'||padMode&&k==='f')act('demo');
         if(k==='v'||k==='e'&&padMode)act('cam');
         if(k==='p')act('watch');
         if(k==='g')act('slow');
         if(k==='r')act('pause')
      }
      return true
   }
   function tick(dt){
      if(!shot)return true;
      const w=innerWidth,h=innerHeight;
      if(changed||w!==viewW||h!==viewH){
         let r=box.getBoundingClientRect();
         if(r.width<1||r.height<1)return true;
         viewW=w;viewH=h;
         offsetX=w*.5-r.left-r.width*.5;offsetY=h*.5-r.top-r.height*.5;
         weight=min(.977,r.height/h*1.25,r.width/h*1.246);
         cam.zoom=max(.21,weight)*min(1.908,max(1,h/w*.966));
         cam.setViewOffset(w,h,offsetX,offsetY,w,h);
         changed=false;refresh=true
      }
      if(paused&&!refresh)return true;
      const v=get(),n=tape.marks.length,j=tape.marks.findIndex(t=>t>=time),a=tape.marks[j]??tape.span;
      const stop=abs(time-a)<.147;
      const rate=n>1?.707:1;
      const base=min(rate,tape.span/(v.index===2?5.31:4.92));
      if(!paused)time+=min(.058,dt)*base*(stop?.64:1);
      if(time>tape.span+.462*base)time=0;
      shot.frame(min(time,tape.span));
      let pct=min(1,time/tape.span);
      if(pct!==lastPct||refresh){style(q('.fcLine'),'pct',(pct*100).toFixed(3)+'%');lastPct=pct}
      const roll=j<0&&(v.style==='flip'||v.style==='porpoise');
      const label=stop&&j>=0?'松 手':j<0?(n>1?'完 成':roll?moveNames[at]:'穿 环'):n>1?'第 '+(j+1)+' 根':approach[v.style]||moveNames[at];
      const start=firstTip(g,v,roll);
      const show=label+' '+start;
      if(last!==show){
         html(q('.fcCue'),'<b>'+start+'</b><strong>'+label+'</strong>');
         last=show
      }
      cls(q('.fcCue'),'accent',stop&&j>=0);
      refresh=false;return true
   }
   box.onpointerdown=e=>{
      e.preventDefault();start={x:e.clientX,y:e.clientY,id:e.pointerId};box.setPointerCapture(e.pointerId)
   };
   box.onpointermove=e=>{
      if(e.pointerId!==start?.id)return;
      const x=e.clientX-start.x,y=e.clientY-start.y;
      start.x=e.clientX;start.y=e.clientY;
      shot.drag(x*.0068,-y*.005);
      refresh=true
   };
   box.onpointercancel=box.onpointerup=()=>{start=null};
   function hide(){clear();host.style.removeProperty('--fcTint');delete host.dataset.volume}
   select(at);
   return {tick,key,hide,act,get index(){return at}}
}
