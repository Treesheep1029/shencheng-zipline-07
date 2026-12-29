import {$,pad,html,set,icon,bars,face,action,cost} from './design';
import {sets,volumes,spectrumStars,spectrumWins} from './stereobook';
import {arrows,countBits} from './switchyard';
import {cast} from './story';
const btn=(id,l,c='',a='')=>action('mixer:'+id,l,c,a);
const cssColor=v=>'#'+v.toString(16).padStart(6,'0');
const button=(id,s,n,d='',selected=false)=>btn(id,icon(s)+(d?'<span>'+d+'</span>':''),'dsTool'+(selected?' on':''),'title="'+n+'" aria-label="'+n+'"');
function rank(n){return '<span class="dsStars" aria-label="'+n+' 星">'+[0,1,2].map(i=>icon('star',i<n?'on':'')).join('')+'</span>'}
function meter(n,k){return '<span class="dsGroove">'+Array.from({length:k},(_,i)=>'<i'+(i<n?' class="ready"':'')+'></i>').join('')+'</span>'}
function mast(){return '<div class="dsFM"><i></i> FM 89.6'+bars(13)+'<b> 天台剧场</b></div>'}
const names=['圆桥','菱桥','调频','音箱','滑轨','传送'];
const plans=[
   ['接力','两人都要抵达同色的波形终点。橙色单线专属阿七，青色双线专属白露。灰蓝平台两人都能走。'],
   ['飞索','朝对岸的金色吊环迈步，会自动飞越空隙。走上银蓝斜纹的滑轨，直到滑出轨道或被挡住。'],
   ['踏板','站上凸起的圆环或菱形踏板，带相同图案的桥会升起。音箱也能压住踏板，推着它往前走。'],
   ['换桥','经过一半太阳一半月亮的调频板，两组桥会交换。有人的桥不能收回，音箱也得先运下桥。'],
   ['传送','紫色旋涡成对出现。走进去就从另一端出来，总共只用一步。出口得保持空闲。'],
   ['三星','先到终点得一星，收齐录音星再到终点得两星。在目标步数内收齐并通关得三星。换人免费。']
];
function describe(k){
   if(k.includes('P'))return 0;
   if(k.includes('Q'))return 1;
   if(k.includes('x'))return 2;
   if(k.includes('C'))return 3;
   if(k.includes('~'))return 4;
   return 5
}
const topic=b=>{
 const map=b.map.join('');
 if(b.group===0&&b.index<3)return ['接力','飞索','双色'][b.index];
 return names[[describe(map),map.includes('C')?3:1,2,4,5,describe(map)][b.group]]
};
export function tuningCard(host,s,idx){
   let sel=sets[idx],v=volumes[sel.group],profile=s.stereo,entries=profile.shows;
   let group=sets.filter(e=>e.group===sel.group);
   let clear=group.filter(b=>entries[b.index].rank).length;
   let records=entries[idx],won=spectrumWins(s),stars=spectrumStars(s);
   host.style.setProperty('--dsCol',cssColor(v[4]));
   const pages=volumes.map(([loc],n)=>btn('tab:'+n,'<strong>'+pad(n+1)+'</strong>'+meter(sets.slice(n*4,n*4+4).filter(o=>entries[o.index].rank).length,4),'dsLeaf'+(n===sel.group?' active':''),'title="'+loc+'" aria-label="'+loc+'"')).join('');
   const list=group.map(b=>{
      let q=entries[b.index];
      let best=q.live?'已走 '+q.live.length+' 步':q.rank?'最佳 '+q.best.length+' 步':'三星 '+b.par+' 步';
      return '<div class="dsLine'+(q.best?' recorded':'')+'">'+btn('start:'+b.index,'<small>'+pad(b.index+1)+'</small><strong>'+b.name+'</strong><i>'+topic(b)+'</i><span class="dsBest">'+best+'</span>'+rank(q.rank)+(q.best?'':icon(q.live?'play':'arrow')),'dsLevel'+(b===sel?' current':''),'aria-current="'+(b===sel?'true':'false')+'"')+(q.best?btn('replay:'+b.index,icon('play'),'dsListen','title="回放最佳路线" aria-label="回放'+b.name+'"'):'')+'</div>'
   }).join('');
   html(host,'<section class="dsShelf"><div class="dsCover"><div class="dsSlogan">'+mast()+'<h1>双声道</h1>'+
     '<div>你踩住开关，我去把另一头的灯点亮。</div></div></div>'+
     '<aside class="dsCatalogue"><header><div class="dsTotals">'+icon('star')+'<b>'+pad(stars)+'</b> / 72</div>'+button('help','book','玩法说明','玩法')+button('close','close','返回')+'</header>'+
     '<div class="dsStation"><div><small>第 '+pad(sel.group+1)+' 站　/　'+v[0]+'</small><h2>'+v[1]+'</h2></div><span>'+pad(clear)+'<i> / 04</i></span></div>'+
     '<nav class="dsVols">'+pages+'</nav><div class="dsRows">'+list+'</div>'+
     '<div class="dsAirline">'+(records.best?btn('replay:'+idx,icon('play')+' 回看 '+pad(idx+1)+' 号路线','dsOld'):icon('radio')+' <span>'+v[5]+'</span>')+
     btn('prize',icon(won===24?'wing':'lock')+' '+(won===24?'双声道纪念翼':'天台进度　'+won+' / 24'),'dsTrophy')+'</div>'+
     '<footer><span>← → 换站　↑ ↓ 选关　Enter 出发</span><span>'+icon('check')+' 逐步存档</span></footer>'+
     '</aside><div id="dsFloat"></div></section>');
   host.querySelector('.dsCover').style.backgroundImage='url('+window.DUOART[0]+')'
}
export function guideCard(title='怎么玩'){
   html('dsFloat','<div class="dsBackdrop"><div class="dsExplain"><header><h2>'+title+'</h2>'+button('dismiss','close','收起')+'</header><div>'+
      plans.map(([k,v],i)=>'<section>'+icon(['wave','wing','bolt','sun','location','star'][i])+'<b>'+k+'</b><p>'+v+'</p></section>').join('')+
      '</div><p>方向键或点击移动，E 切换角色，Z 撤销，C 重做。按 T 看下一步，再按空格执行提示。V 旋转视角，Q 跟随人物。</p>'+btn('dismiss','知道了'+icon('right'),'dsReady')+'</div></div>')
}
export function levelShell(host,b,showing){
   const v=volumes[b.group];
   host.style.setProperty('--dsCol',cssColor(v[4]));
   html(host,'<section class="dsGame"><div id="dsTap"></div><div class="dsScreen"><section id="dsHUD">'+
      '<header id="dsTop">'+button('exit','left','返回选关')+'<div class="dsLevelTitle"><small>'+v[0]+'　/　'+pad(b.index+1)+'</small><strong>'+b.name+'</strong></div>'+
      '<section class="dsScore"><span class="dsMoves"><small>'+(showing?'回放':'步数')+'</small><b id="dsCount"></b><em>/ '+b.par+'</em></span><i></i><div id="dsNotes"></div></section>'+
      '<aside>'+button('rotate','repeat','转向 V')+button('focus','aim','跟随 Q')+button('help','book','玩法说明')+'</aside></header>'+
      '<div id="dsCue"></div><div id="dsPin"></div>'+
      '<footer id="dsBottom"><div class="dsCast">'+[0,1].map(i=>btn('pick:'+i,face(i)+'<b>'+cast[i].name+'</b>','dsWho','id="dsHero'+i+'"')).join('')+'<small>E 换人</small></div>'+
      '<article id="dsSpeech"></article><aside id="dsActions">'+(showing?button('pause','pause','暂停或继续回放','暂停')+button('stop','close','退出回放','结束'):
         button('undo','back','撤销 Z','撤销')+button('redo','back','重做 C','重做')+button('hint','bolt','提示 T','提示')+button('again','repeat','重来 R','重来'))+'</aside></footer>'+
      (!showing?'<nav id="dsPad">'+arrows.map((n,i)=>btn('walk:'+i,icon('down'),'dsPadKey','aria-label="'+n+'"')).join('')+'</nav>':'')+
      '</section><div id="dsFloat"></div></div></section>')
}
export function livePanel(b,game,orientation,zoom){
   const n=game.lead,h=game.hint,active=game.screening;
   let hue=cast[n].color;
   $('dsHUD').style.setProperty('--dsHost',hue);
   for(let i of [0,1])$('dsHero'+i).classList.toggle('active',n===i);
   set('dsCount',game.path.length);
   const notes=countBits(game.current.notes);
   html('dsNotes',rankStars(notes,b.spots.length));
   const on=(k,v)=>document.querySelector('[data-act="mixer:'+k+'"]')?.classList.toggle('on',!!v);
   on('focus',zoom);on('hint',h);
   let speech,iconName='wave';
   if(active){
      speech=game.paused?'已暂停　·　按空格继续':'最佳路线　·　还剩 '+game.left+' 步';
      html(document.querySelector('[data-act="mixer:pause"]'),icon(game.paused?'play':'pause')+'<span>'+(game.paused?'继续':'暂停')+'</span>')
   }else{
      for(let [name,enable] of [['undo',game.path.length],['redo',game.redo]])document.querySelector('[data-act="mixer:'+name+'"]').disabled=!enable;
      if(game.notice)speech=game.notice;
      else if(h){
         iconName='bolt';
         speech=(h.full?'全收集':'先抵达')+'还要 '+h.total+' 步。'+(h.gap?'飞向吊环。':h.cargo>=2?'推音箱。':h.portal?'进入传送亭。':'')+'点箭头或按空格走一步。'
      }else if(!game.path.length)speech=document.body.classList.contains('hand')&&b.index===0?'点亮两座同色电台。滑动或点平台移动，点头像换人。':b.tip;
      else if(b.index===0)speech=game.current.pos[n]===b.ends[n]?'完成一条线路。点头像或按 E 换人。':'录音星能提高评价。两人都站在彩色波形上才算通关。';
      else speech=b.tip
   }
   html('dsSpeech',icon(iconName)+'<span>'+speech+'</span>');
   const cue=$('dsCue');
   if(h?.undo){html(cue,btn('go',icon('back')+'撤销一步','dsNudge dsNudgeUndo'));cue.hidden=false}
   else if(game.notice&&!h){html(cue,game.notice);cue.hidden=true}
   else if(h&&!h.undo){
      html(cue,btn('go',face(h.actor)+cast[h.actor].name+' <b>'+arrows[(h.d+orientation)%4]+'</b> '+(h.gap?'飞索':h.cargo>=2?'推箱':'移动'),'dsNudge'));cue.hidden=false
   }else cue.hidden=true;
   $('dsPin').hidden=!h||h.undo||!!game.motion;
}
function rankStars(n,k){
   let table='';
   for(let j=0;j<k;j++)table+=icon('star',j<n?'on':'');
   return table
}
export function placeCue(point){
   const tip=$('dsPin');
   tip.style.left=(point.x*100)+'%';tip.style.top=(point.y*100)+'%'
}
export function reportCard(b,game,s){
   const a=game.finish,last=b.index===sets.length-1,screening=game.screening,first=spectrumWins(s)===24&&!s.stereo.finished;
   const tag=screening?'最佳回放':a.rank===3?'完美同步':a.rank===2?'录音收齐':'信号接通';
   let c=btn('exit','选关','dsOther')+btn('again',screening?'亲自挑战':'再来一次','dsOther');
   let next=first?'prize':last?'exit':'forward';
   if(last&&!first)c=c.replace(btn('exit','选关','dsOther'),'');
   html('dsFloat','<div class="dsReport"><section><div class="dsResult"><div>'+rank(a.rank)+'<h2>'+tag+'</h2></div>'+
      '<div class="dsN"><b>'+a.n+'</b> 步　/　三星 '+b.par+' 步'+(a.ahead?'　<em>新纪录</em>':'')+'</div>'+
      '<p>'+b.quote+'</p></div>'+
      '<footer>'+(a.cash?'<small>'+cost(a.cash)+'　+'+a.xp+' XP</small>':'')+
      '<nav>'+c+btn(next,(first?'最后的广播':last?'回到选关':'下一关')+icon('right'),'dsReady')+'</nav></footer></section></div>')
}
