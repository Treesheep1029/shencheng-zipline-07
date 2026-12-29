import {cinema,reels,movieRuns,nextCut,takeWins,takeGold} from './cinebook';
import {stampNames,totalStars} from './cinevault';
import {action,one,all,html,cls,set,style,pad,icon,timer} from './design';
const {max,min,floor}=Math;
const click=(name,label,css='',attr='')=>action('slate:'+name,label,css,attr);
const ib=(op,ico,caption,css='')=>click(op,icon(ico),css,'aria-label="'+caption+'" title="'+caption+'"');
const medal=['','铜','银','金'];
const wrap=(i,n)=>(n+i%n)%n;
const meter=(value,label)=>'<b>'+value+'</b><span>'+label+'</span>';
const first=(s,a,b)=>cinema.slice(a,b).find(v=>!s.records[v.id])?.index??a;
const calendar=v=>pad(floor(v.hour))+':'+pad(floor(60*v.hour)%60);
const iconFor=v=>v.rain>.375?'rain':v.hour<5.76||v.hour>=19.57?'moon':'sun';
export const cinemaLabel=v=>(v.second?'返场 ':'第 ')+pad(v.slot+1)+' 场';
export const clapper='<svg class="fcClap" viewBox="0 0 64 60" aria-hidden="true" fill="currentColor">'+
 '<path d="M5 29h54v22a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6ZM3 15 56 2l3 12L6 26Z"/>'+
 '<path fill="#15172b" d="m11 14 7-1 8 8-7 2ZM29 10l7-2 8 9-7 2Zm17-4 7-1 4 7-4 2Z M12 29h7l-6 8H6Zm17 0h7l-6 8h-7Zm17 0h7l-6 8h-7Z"/>'+
 '<g stroke="#15172b" stroke-width="2.5"><path d="M11 42h41m-40 8h13m5 0h23"/></g></svg>';
function road(v){
   const dots=v.loop.v;
   const low=Math.min(...dots.map(p=>p.x)),left=Math.min(...dots.map(p=>p.z));
   const w=max(...dots.map(p=>p.x))-low,h=max(...dots.map(p=>p.z))-left;
   const s=62/max(w,h),polygon=dots.map(p=>[40+s*(p.x-low-w*.5),40+s*(p.z-left-h*.5)]);
   const line=polygon.map(a=>a.join(',')).join(' ');
   const [x,y]=polygon[0],c=polygon[1];
   const px=(c[0]-x),py=(c[1]-y),d=Math.hypot(px,py)||1;
   const ix=x+px/d*7,iy=y+py/d*7;
   return '<svg class="mvMap" viewBox="0 0 80 80" fill="none" aria-hidden="true"><polygon points="'+line+'" stroke="#121429" stroke-width="7" stroke-linejoin="round"/><polygon points="'+line+'" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/><path d="M'+ix+' '+iy+'h0" stroke-linecap="round" stroke="#121429" stroke-width="14"/><path d="M1 -5 5 0 1 5 -5 5 -1 0 -5 -5Z" fill="#fff5d9" transform="translate('+ix+' '+iy+') rotate('+Math.atan2(py,px)*180/Math.PI+')"/></svg>'
}
function dial(v,s){
   const rec=s.records[v.id],best=s.movie.reel[v.index];
   const gold=movieRuns[v.index].medals[0];
   const total=best?best.perfect+'/'+best.entered:'—';
   return '<div class="mvDetails"><h3>场记簿　'+(rec?rec.value+' 分':'等待开机')+'</h3><p>'+
     (best?'最佳一场　'+timer(best.clock)+'　连击 × '+best.chain+'　精准 '+total+(best.assist?'　示范':''):'手动完成可以集印。每枚首获加 175 金币，可分次完成。')+'</p>'+
     '<div class="mvSeals">'+stampNames.map((str,i)=>'<div class="'+(best?.stars&(1<<i)?'sealed':'')+'">'+icon('star')+'<b>'+str+'</b><small>'+['一趟拍完，不漏格、不复位','精准格数达到全片的八成','每镜亮环后迅速弹射挂索'][i]+'</small></div>').join('')+'</div>'+
     '<p>金牌 '+gold+' 分　·　蓝片、翻滚和弯道金弧都计分</p></div>'
}
function ribbon(v,s,slot){
   const prev=s.records[v.id],resume=s.movie.saved[v.index];
   const text=resume?'已收 '+resume.k+'/'+v.size:prev?medal[prev.medal]+'牌  '+prev.value:v.place;
   return click('select:'+v.index,
     '<figure><img src="'+window.CAMERA07[v.slot]+'" alt="" draggable="false"/><span>'+pad(v.slot+1)+'</span>'+
     (prev?'<u class="tier'+prev.medal+'">'+icon('trophy')+'</u>':'')+'</figure><div><b>'+v.name+'</b><small>'+text+'</small></div>',
     'mvCard'+(slot===v.index?' chosen':''),'aria-pressed="'+(v.index===slot)+'" title="'+v.name+' · '+v.place+'"')
}
function tip(g,v){
   let ctl=g.controls().pad,phone=g.book.save.settings.touch&&!ctl;
   if(phone)return '按住油门，亮环时点弹射，再点钩索上车。';
   return ctl?'按住 RT，亮环时按 Y 弹射，再按 LB 挂索。':'按住 W，亮环时按 E 弹射，再按 Q 挂索。'
}
function highlights(v){
   const keys=[...new Set(v.script.join('').replace(/[lrm]/g,'a'))];
   return keys.map(c=>'<span>'+({a:'左右换位',d:'俯身',j:'跳杆',q:'抓拍',h:'吊索',x:'双车换索',b:'反光'})[c]+'</span>').join('')
}
export const finishedBook=(s,n=0)=>cinema.slice(16*n,16*n+16).every(v=>s.records[v.id]);
export function cineClub(g,api,data={}){
   const s=g.book.save,host=api.layer,d=g.d;
   const q=sel=>one(sel,host);
   const touch=s.settings.touch&&!g.controls().pad;
   const nextSlot=s.movie.saved[s.movie.marker]?s.movie.marker:nextCut(s).index;
   let at=Number.isInteger(data.i)?max(0,min(31,data.i)):d.step?.take?.v.index??nextSlot;
   let alt=data.pic??false,info=!!data.info,last=-1;
   host.innerHTML='<div class="mvStudio">'+
      '<header class="mvMast"><div class="mvBrand">'+clapper+'<div><h1>追光片场</h1><small>浦江电影制片厂　/　特技组</small></div></div>'+
      '<nav class="mvSwitch">'+[0,1].map(k=>click('mode:'+k,'<b>'+['正片','导演剪辑'][k]+'</b><small>'+pad(cinema.slice(16*k,16*k+16).filter(v=>s.records[v.id]).length)+' / 16</small>')).join('')+'</nav>'+
      '<aside>'+click('info',icon('star')+'<span>'+totalStars(s)+' / 96</span>','mvScore','title="场记簿 G"')+
      ib('help','book','片场指南','mvSquare')+ib('leave','close','返回','mvSquare')+'</aside></header>'+
      '<section class="mvBody"><button class="mvHero" data-act="slate:poster" aria-label="切换海报与实机剧照"><img alt="" draggable="false"><span class="mvSlate"><b></b><small></small></span><div class="mvTopCap"></div><div class="mvStat"></div><div class="mvFlip"></div></button>'+
      '<article class="mvPage"><div class="mvPane"></div><div class="mvButtons"></div></article></section>'+
      '<section class="mvRail"><nav class="mvReels">'+ib('prev','right','上一卷','mvLeft')+
      reels.map(([name],i)=>click('tab:'+i,'<span>'+pad(i+1)+'</span><b>'+name+'</b>','mvTab')).join('')+ib('next','right','下一卷')+'</nav>'+
      '<div class="mvStrip"></div></section><footer class="mvBottom"><p></p><div></div></footer>'+
      '</div>';
   const view=()=>cinema[at];
   // A pointer click selects a tile. Retain native button activation only
   // for explicit keyboard focus, so a later Enter starts the selected shot.
   let navigating=false;
   const studio=q('.mvStudio');
   studio.addEventListener('focusin',e=>{navigating=e.target.matches('button:focus-visible')});
   studio.addEventListener('pointerdown',()=>{navigating=false});
   const progressed=takeWins(s),gold=takeGold(s);
   function panel(){
      const v=view(),prev=s.records[v.id],res=s.movie.saved[at];
      cls(q('.mvScore'),'active',info);
      html(q('.mvPane'),info?dial(v,s):
        '<div class="mvAbove"><span>'+cinemaLabel(v)+'</span> <i></i> '+icon(iconFor(v))+calendar(v)+'　'+v.place+
        (prev?'<em>'+icon('trophy')+medal[prev.medal]+'牌　'+prev.value+' 分</em>':'')+'</div>'+
        '<h2>'+v.name+'</h2><p>'+v.desc+'</p>'+
        '<div class="mvData">'+meter(v.size,'个片盒')+meter(v.maxCues,'格动作')+meter(timer(v.limit,false),'限时')+'</div>'+
        '<div class="mvSpots">'+highlights(v)+'</div>'+
        '<div class="mvAdvice">'+icon('bolt')+'<p>'+(at===0?tip(g,v):v.advice)+'</p></div>');
      let resume=res?'续拍第 '+(res.k+1)+' 镜':'';
      html(q('.mvButtons'),
        click('start',(resume||'开始拍摄')+icon('right'),'mvStart')+
        (resume?ib('fresh','repeat','重新开拍','mvAgain'):'')+
        click('demo',icon('eye')+'示范','mvAuto')+
        click('info',icon(info?'back':'tape')+(info?'简介':'场记'),'mvLog'));
      if(res&&res.assist)q('.mvStart').title='续拍 | 已用过示范，最高铜牌'
   }
   function poster(){
      const v=view(),part=reels[v.part];
      cls(q('.mvHero'),'frame',alt);
      q('.mvHero img').src=alt?window.CAMERA07[v.slot]:window.LANEART[8];
      set(q('.mvSlate b'),part[0]);set(q('.mvSlate small'),part[1]);
      html(q('.mvTopCap'),'<i></i>'+(alt?'实机剧照':'主视觉')+'　'+(v.second?'返场':'正片')+'　/　'+pad(v.slot+1));
      html(q('.mvStat'),road(v));
      html(q('.mvFlip'),icon('camera')+(alt?'看海报':'看剧照'))
   }
   function signs(){
      const bottom=q('.mvBottom'),sum=progressed>=4;
      const allDone=[0,1].filter(n=>finishedBook(s,n));
      const words=g.controls().pad?'方向键选场　LB / RB 换卷　A 开拍　X 切换版本':touch?'轻触选场，点海报切换剧照':'← → 选场　Q E 换卷　F 切换版本　T 示范　回车开拍';
      html(one('p',bottom),words);
      html(one('div',bottom),'<span>'+icon('trophy')+gold+' / 32</span>'+
        (allDone.length?click('credits',icon('tape')+'片尾','mvEnds'):'')+
        click('reward',icon('car')+(sum?'追光 84':'追光 84　'+progressed+' / 4'),'mvCar'));
   }
   function select(n,fresh=false){
      const i=wrap(n,32);
      if(last===i&&!fresh)return;
      const v=cinema[i];
      if(last>=0&&!fresh)g.sound.fx('paper',.296);
      at=data.i=i;last=i;
      style(host,'reel',reels[v.part][2]);
      cls(host,'mvReverse',v.second);cls(host,'mvQuiet',s.settings.soften);
      for(let [j,el] of all('.mvSwitch button',host).entries())cls(el,'on',j===+v.second);
      for(let [j,el] of all('.mvTab',host).entries())cls(el,'on',j===v.part);
      const page=at-at%4;
      html(q('.mvStrip'),cinema.slice(page,page+4).map(v=>ribbon(v,s,i)).join(''));
      panel();poster();signs();
   }
   function jump(p){
      const n=(view().second?16:0)+4*wrap(p,4);
      select(first(s,n,n+4))
   }
   function start(kind){
      const v=view();
      const mode=kind==='demo'?'demo':kind==='start'&&s.movie.saved[v.index]?'resume':'';
      api.go(()=>d.play(v.id,mode))
   }
   function act(k,val){
      if(k==='leave'){api.back();return}
      if(k==='mode'){select(view().slot+Number(val)*16);return}
      if(k==='prev'||k==='next'){jump(view().part+(k==='next'?1:-1));return}
      if(k==='tab'){jump(+val);return}
      if(k==='select'){if(at===+val){alt=data.pic=!alt;poster()}else select(+val);return}
      if(k==='poster'){alt=data.pic=!alt;poster();return}
      if(k==='info'){info=data.info=!info;panel();return}
      if(k==='credits'){api.action('screenCredits:'+Number(finishedBook(s,1)&&(view().second||!finishedBook(s,0))));return}
      if(k==='reward'){
          if(s.owned.includes(11))api.push('garage',{page:'cars',car:11});
          else api.toast('完成四场，领取追光 84。集齐十二枚印章，解锁猫眼胶片涂装。',3.23);
          return
      }
      if(k==='help'){api.action('help:movies');return}
      if(['start','demo','fresh'].includes(k))start(k)
   }
   function key(k,repeat){
      const isPad=g.controls().pad;
      if(k!=='enter'&&k!==' ')navigating=false;
      if(k==='esc'||k==='back'||k==='movies'){if(!repeat)act('leave');return true}
      if(k==='a'||k==='d'){select(wrap(view().slot+(k==='a'?-1:1),16)+16*Number(view().second));return true}
      if(k==='w'||k==='s'||k==='prev'||k==='next'||k==='q'||k==='e'&&!isPad){
          act(k==='w'||k==='prev'||k==='q'?'prev':'next');return true
      }
      if(repeat)return true;
      if(k==='enter'||k===' '){
         const focus=document.activeElement;
         if(!isPad&&navigating&&focus?.matches('button:focus-visible')&&host.contains(focus))focus.click();else act('start')
      }else if(k==='f')act('mode',+!view().second);
      else if(k==='g'||isPad&&k==='e')act('info');
      else if(k==='t'||isPad&&k==='plus')act('demo');
      else if(k==='p')act('poster');
      else if(k==='r')act('fresh');
      else if(k==='v')act('help');
      else if(+k>0&&+k<5)select(at-at%4+(+k-1));
      return true
   }
   select(at,true);
   return {act,key,tick:()=>false,get index(){return at},hide(){host.style.removeProperty('--reel')}}
}
