import {$,set,style,pad,cls,html,icon} from './design';
import {minuteWindow,goldBand,minuteScore,maxLoan} from './minuteflight';
const phone={' ':'挂索',b:'摘星',q:'收索',shift:'借时',a:'左',d:'右',r:'重来',f:'选线',t:'领航',v:'视角'};
const id=k=>'pmtime'+(k===' '?'space':k);
export function minuteControls(btn){
   return '<div id="minutePad">'+Object.entries(phone).map(([k,v])=>btn(k,v,id(k).slice(1))).join('')+'</div>'
}

const gamepad={' ':'A',q:'LB',shift:'LT',b:'RB',v:'RS',a:'←',d:'→',t:'↑',f:'X',r:'Y'};
const tools=['v','r','f','t'],playbackTools=['v','r','f','q'];
const {min,max,abs,ceil,floor}=Math;
const cap=x=>min(1,max(0,x));
const ratio=x=>(cap(x)*100).toFixed(2)+'%';
const art='<svg viewBox="-36 -40 72 80" fill="none" id="mnWatch">'+
   '<circle cy="-32" r="5" stroke="#ffe198" stroke-width="2.8"/><rect x="-6" y="-30" width="12" height="6" fill="#c47534"/>'+
   '<circle cy="4" r="31" fill="#6f3e28" stroke="#f3bf65" stroke-width="2"/><circle cy="4" r="27" fill="#072634" stroke="#dec798"/>'+
   '<g transform="translate(0,4)">'+Array.from({length:12},(_,i)=>'<path d="M0-22V-18" stroke="#ffedc2" stroke-width="2" transform="rotate('+i*30+')"/>').join('')+
   '<circle r="25" pathLength="100" stroke="#5efceb" stroke-width="3" transform="rotate(-90)" id="mnArc"/>'+
   '<path d="M-11 -6 L0 0" stroke="#f7cf7a" stroke-width="3.4" stroke-linecap="round"/><path d="M0-19V5" stroke="#ffefc6" stroke-width="2.2" stroke-linecap="round" id="mnTick"/>'+
   '<circle r="3" fill="#ff713e" stroke="#ffe58f"/></g></svg>';
const sideGlyph=n=>n.dir<0?'←':n.dir>0?'→':'●';
const caption=k=>k===' '?'空格':k==='shift'?'Shift':k.toUpperCase();
const replayTags={' ':'暂停',q:'本站',b:'纯景',shift:'慢放',a:'上张',d:'下张',t:'纯景'};
const replayWord=(s,k)=>k===' '?s.done?'重播':s.paused?'播放':'暂停':k==='shift'&&s.rhythm<1?'原速':k==='b'&&s.cinema?'提示':replayTags[k]||phone[k];
function leftTime(v){return pad(floor(v/60))+':'+pad(floor(v%60))}
function strip(s){
   return s.leg.notes.map(n=>{
      const seen=s.marks.find(m=>m.type==='stamp'&&m.n===n.number);
      const state=seen?seen.result===2?'good':seen.result?'ok':'x':s.note===n?'hot':'';
      return '<b class="'+state+(n.dir?'':' mid')+'">'+sideGlyph(n)+(n.spin?'<sup>★</sup>':'')+'</b>'
   }).join('')+'<i>›</i><b class="'+(!s.note?'hot':'')+'">'+icon('bus')+'</b>'
}
function cues(s,ready,key,touch,padMode){
   const n=s.note,t=minuteWindow(s),band=goldBand(s);
   const off=s.waitUp&&s.held&1,hot=abs(t)<=band;
   const dir=n?.dir,side=dir===-1?'a':'d',hand=s.hold?s.side:s.planned;
   const bits=(k,message,title='',sub='')=>({k,message,title,sub});
   const tip=(k,m)=>key(k)+' '+m;
   if(s.replay){
      return bits(' ',s.done?'看完了　重新播放':s.paused?'继续放映':'暂停放映',s.rhythm<1?'慢放':'回放',
          touch?'上张、下张跳转　·　本站从头放':tip('a','上一票')+'　'+tip('d','下一票')+'　'+tip('b',s.cinema?'提示':'纯景'))
   }
   if(ready)return s.assist?bits('t','领航演示','即将发车','随时接手　·　辅助场最高铜牌'):
      bits(' ',touch?'按住起飞':'按住挂索','准备发车',touch?'金格亮时松手　·　再等一次金格收索':'指针进入金色时松手　·　'+tip('q','回到车顶'));
   if(s.suspended)return bits(' ','按住继续','暂停中','重新握住飞索，计时才会继续');
   if(s.done)return bits('','终点到站','收车','十七路感谢你的乘坐');
   if(s.reel||s.landed)return bits('',s.landed?'已到站':'收索回车',s.leg.j.next.name,
     s.k+1<s.v.legs.length?'下一站　'+s.v.legs[s.k+1].j.next.name+'　·　'+tip(' ','再次挂索'):'末站　·　准备收车');
   if(s.star)return bits('b',touch?'立即空翻':'空翻摘星','星票','翻身后'+(n?'按住'+key(' ')+'接下一张':'看金格按'+key('q')+'回车'));
   if(n){
      const name=n.dir===-1?'左票':n.dir===1?'右票':'中票';
      const more=n.spin?'松手后按'+key('b')+'空翻':n.k+1<s.leg.notes.length?'松手后再次按住，飞向下一张':'松手后等金格，再按'+key('q')+'回车';
      const hint=dir&&hand!==dir?'挂索后按'+key(side)+'换到'+(dir<0?'左边':'右边'):n.spin?'星票　·　放索后按'+key('b')+'空翻':'看准金格再松手';
      if(off)return bits(' ','先松手',name,'松开后再按住飞索');
      if(!s.hold)return bits(' ',s.t<n.open-.261||touch?'按住接力':'按住挂索',name,hint);
      if(hand!==dir){
         if(!dir)return bits('a','两边一起按','回正','同时按住'+key('a')+'和'+key('d')+'回到正中');
         return bits(side,dir<0?'切到左边':'切到右边',name,'按住飞索不放　·　换边只要按一次')
      }
      if(hot||t<0)return bits(' ',hot?'现在松手':'快松手',name,more);
      return bits(' ','继续按住',name,n.spin?'进金格松手，再按'+key('b')+'摘星':'等指针进入金格再松手')
   }
   if(!s.air)return bits('',s.leg.j.next.name,'即将到站','在下一站重新挂索');
   return bits('q',hot?'回到车顶':t<0?'赶快回车顶':touch?'等金格亮':'等金格收索','车顶',hot?'按一次'+key('q')+'回到玉兰号':touch?'下一次金格亮时，轻点收索':'等指针进金格，按一次'+key('q'))
}
export function minuteHUD(g){
   const el=$('minuteHud');
   el.innerHTML='<div class="mnMist"></div>'+
   '<header class="mnPlaque"><b class="mnPlate">17</b><div><div id="mnLine"></div><b id="mnStop"></b></div><strong id="mnNum"></strong>'+
   '<footer><em id="mnStops"></em><span id="mnTickets"></span><span id="mnStars"></span><span id="mnTotal"></span></footer></header>'+
   '<div class="mnTrip"><span id="mnTime"></span><div id="mnStrip"></div><i id="mnPath"></i></div>'+
   '<div class="mnReserve">'+art+'<div><b id="mnFuel"></b><small id="mnBorrow"></small></div></div>'+
   '<div id="mnRiff"><b id="mnFlare"></b><div id="mnLag"></div></div>'+
   '<div class="mnBottom"><div class="mnScore"><b id="mnTitle"></b><strong id="mnCue"></strong><i id="mnSec"></i></div>'+
      '<div id="mnZoom"><span class="mnTicks"></span><i id="mnFill"></i><i id="mnZone"></i><i id="mnNeedle"></i></div>'+
      '<div id="mnFoot"></div></div>'+
   '<div class="mnTools" id="mnTools"></div><div id="mnAngle"></div>';
   const doc=document.body;
   const name=(s,k)=>s.replay?replayWord(s,k):k==='t'&&s.assist?'接手':phone[k];
   function fingers(s,want,hot,ready){
      for(const k of Object.keys(phone)){
         const b=$(id(k));if(!b)continue;
         const dir=k==='a'||k==='d';
         b.hidden=s.replay?k==='t':dir?!s.note||!s.note.dir&&!s.side&&!s.planned:k==='b'?!s.star&&!s.note?.spin:false;
         cls(b,'now',want===k);cls(b,'on',want===k&&hot);
         cls(b,'chip',dir&&(s.hold?s.side:s.planned)===(k==='a'?-1:1));
         set(b,s.replay?name(s,k):k===' '?ready?'挂索':s.hold?hot?'松手':'按住':'挂索':name(s,k))
      }
   }
   return ()=>{
      const o=g.d.step,s=o?.minute;
      cls(doc,'mnFilm',!!s?.cinema&&!s.paused);
      if(el.hidden===!!s){el.hidden=!s;cls(doc,'mnOn',s)}
      if(!s)return;
      const {v,note:n,leg}=s,padMode=g.controls().pad,touch=g.book.save.settings.touch&&!padMode;
      const key=k=>padMode?gamepad[k]:touch?s.replay?replayWord(s,k):k===' '?'挂索':phone[k]:caption(k);
      const ready=o.ready,delta=minuteWindow(s),gold=goldBand(s);
      const hot=!ready&&!s.done&&!s.reel&&!s.landed&&abs(delta)<=gold;
      const left=max(0,v.duration-s.t),action=cues(s,ready,key,touch,padMode);
      const t=n?min(n.beat-n.open,2.714):min(leg.dock-s.lastRelease,2.91);
      const span=max(t+gold+.16,gold*2+.3);
      const phase=cap((t-delta)/span);
      const mask=(s.assist&&!s.replay?'领航 · ':s.replay?'回放 · ':'快车 · ');
      cls(el,'mnBorrow',s.lit);cls(el,'mnGold',hot);cls(el,'mnPre',ready);cls(el,'mnAuto',s.assist);
      cls(el,'mnReel',s.replay);cls(el,'mnQuiet',s.cinema&&!s.paused);
      style(el,'shade',v.tone);
      set('mnLine',mask+pad(v.index+1)+'　'+v.name);
      set('mnStop',(s.landed?'到站　':'开往　')+leg.j.next.name);
      set('mnNum',minuteScore(s));
      set('mnStops','站 '+pad(s.k+1)+' / '+pad(v.legs.length));
      set('mnTickets','票 '+s.stamps+' / '+v.stamps);
      $('mnStars').hidden=!v.flips;if(v.flips)set('mnStars','★ '+s.stars+' / '+v.flips);
      set('mnTotal','连印 '+s.streak);
      set('mnTime',leftTime(ceil(left)));
      html('mnStrip',strip(s));
      style(el,'run',ratio(s.t/v.duration));style(el,'easing',ratio(phase));
      style(el,'right',ratio((t-gold)/span));style(el,'width',ratio(gold*2/span));
      $('mnArc').setAttribute('stroke-dasharray',(100*s.loan/maxLoan).toFixed(1)+' 101');
      $('mnTick').setAttribute('transform','rotate('+s.t*54+')');
      set('mnFuel',s.loan.toFixed(1)+' s');set('mnBorrow',s.replay?s.rhythm<1?'慢放':'原速':(touch?'':key('shift')+' ')+(s.lit?'借时中':'借时'));
      const last=[...s.marks].reverse().find(q=>q.type==='stamp'||q.type==='return');
      const flash=s.until>s.t&&!ready;
      $('mnRiff').hidden=!flash;
      if(flash){
         $('mnRiff').className=s.grade===2?'mnPerfect':s.grade?'':'mnFail';
         set('mnFlare',s.word);
         set('mnLag',s.grade&&last&&last.result?' '+(last.lag<0?'早 ':'晚 ')+Math.abs(last.lag*1000).toFixed()+' ms':'');
         style(el,'fade',cap((s.until-s.t)/.103).toFixed(3))
      }
      set('mnTitle',action.title);
      html('mnCue',(action.k&&!(touch&&s.replay)?'<kbd>'+key(action.k)+'</kbd>':'')+action.message);
      set('mnSec',s.replay?s.rhythm<1?'0.58×':'1×':s.reel||s.landed?'✓':ready?'GO':hot?'正点':s.done?'到站':abs(delta).toFixed(2));
      set('mnFoot',action.sub);cls(el,'mnIn',!!s.hold);
      $('mnAngle').hidden=!(s.peek>0);set('mnAngle',s.viewName||'追随');
      html('mnTools',(s.replay?playbackTools:tools).map(k=>'<span><kbd>'+key(k)+'</kbd>'+name(s,k)+'</span>').join(''));
      if(g.book.save.settings.touch)fingers(s,action.k,hot,ready)
   }
}
