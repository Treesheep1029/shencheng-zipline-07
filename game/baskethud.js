import {setHidden,$,set,html,cls,style,pad,timer,len,cap} from './design';
import {shift07,docks07} from './basketlane';
const {min,max,round,abs,sqrt}=Math;
const tags={a:'向左',d:'向右',w:'上升',s:'下压',' ':'飞索',e:'飞翼',b:'空翻',t:'示范',v:'视角',q:'接线',f:'瞄准',r:'复位',shift:'加速'};
const buttons={a:'←',d:'→',w:'RT',s:'LT',' ':'A',e:'Y',b:'RB',t:'↑',v:'RS',q:'LB',f:'X',r:'↓',shift:'LS'};
const keycap=k=>k===' '?'空格':k==='shift'?'Shift':k.toUpperCase();
const id=k=>'pba'+(k===' '?'space':k);
const pct=x=>(100*cap(x,0,1)).toFixed(2)+'%';
export function basketControls(btn){
    return '<div id="basketPad">'+Object.entries(tags).map(([k,v])=>btn(k,v,id(k).slice(1))).join('')+'</div>'
}
export const creelIcon='<svg class="bag07" viewBox="0 0 52 52" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+
 '<path d="M12 24C16 5 36 5 40 24M11 26L15 40Q26 46 37 40L41 26M8 22Q26 27 44 22L45 26Q26 32 7 26Z"/>'+
 '<path d="M20 29L21 37M26 31V39M32 29L31 37M13 33Q26 38 39 33"/><path stroke-width="2" d="M20 17L26 20L30 16L36 19M3 11H11M6 16H9M39 9H47M42 14H50"/></svg>';
function badge(k,msg=''){return '<kbd>'+k+'</kbd>'+msg}
function signs(s,key,touch){
   const mode=s.mode,v=s.v;
   let a=(k,caption,more='',tone='')=>({k,caption,more,tone});
   const use=(k,msg='')=>badge(key(k),msg);
   if(mode==='return')return a('',s.plan.obstacle?'碰到屋檐':'偏了 '+s.plan.error.toFixed(1)+' 米','回收中 · 还可以再投','baLate');
   if(mode==='arrive')return a('',v.order.customer+'已签收',s.casts===1?'一投送达':'收货成功','baSun');
   if(mode==='throw')return a('','竹篮飞行中',s.plan.hot?'正中红心':s.plan.good?'稳稳接住':'准备回收',s.plan.hot?'baSun':'');
   if(mode==='aim'){
      const q=s.aim,drift=q.side+q.lean;
      let n=drift<0?'d':'a';
      const cue=s.assist?'示范投篮':s.sticky?'再按一次':'松手投篮';
      const tip=abs(drift)>.557?use(n,' 修正 ')+abs(drift).toFixed(1)+' m':'横向已对准';
      return a('f',s.plan.hot?cue+'！':s.plan.good?cue:'等指针进绿区',tip,s.plan.hot?'baSun':s.plan.good?'baHit':'')
   }
   if(s.assist)return a('t','示范中 · 随时接手',mode==='ready'?'最高可得铜牌':docks07[v.tier]);
   if(mode==='ready')return a('q','轻点接入追风线',use(' ',' 自由飞索')+'　'+use('t',' 看示范'));
   if(mode==='gather')return a('','重新挂接','回到追风线');
   if(s.canAim)return a('f','按住瞄准',s.casts?'等绿区亮起松手，再试一次':touch?'绿区松手 · 点一下再点也能投':'进绿区松手 · 金色正中','baSun');
   if(mode==='free')return a(' ','按住飞索',use('q',' 接线')+'　'+use('r',' 回上段'));
   const ring=v.rings.find(m=>s.meters<m.s);
   if(ring){
      let dx=ring.goal-s.lane,ok=abs(dx)<ring.w,dir=dx<0?'a':'d';
      let text=ok?ring.goal===0?'保持在中央':'对准红结':dx<0?'往左摆':'往右摆';
      let more=(touch?'':use('a')+use('d')+' 左右摆　')+use('q',s.qPress?' 松手脱索':' 脱索');
      return a(ok?'':dir,text+'　'+round(ring.s-s.meters)+' m',more,ok?'baHit':'')
   }
   return a('','接近收货台',use('f',' 金标亮起时按住'))
}
function meter(s){
    const {power,side,lean,radius,center,rate}=s.aim;
    let offset=side+lean;
    const delta=u=>sqrt(max(0,u*u-offset*offset))/rate;
    let green=delta(radius),amber=delta(min(1.174,radius*.39));
    const bar=$('baAim');
    style(bar,'hot',pct(amber));style(bar,'good',pct(green));style(bar,'ideal',pct(center));style(bar,'needle',pct(power));
    style(bar,'lateral',pct(.5+offset*.089));
    set('baDrift',offset>.454?'偏右':offset<-.454?'偏左':'已对准');
    cls(bar,'out',green<=.0001);
    const q=s.sticky?'再按':'松手';
    set('baPower',green<.001?'先修正横风':s.plan.good?s.plan.hot?'正中　'+q:'可投　'+q:power>center?'偏远':'偏近')
}
function fingers(s,cue){
    const mode=s.mode,free=mode==='free',aim=mode==='aim',line=mode==='line',hold=mode==='hover';
    const active=free||line||aim||hold||mode==='ready';
    for(const k of Object.keys(tags)){
       const btn=$(id(k));if(!btn)continue;
       const dir=k==='a'||k==='d',pitch=k==='w'||k==='s';
       btn.hidden=k==='t'||k==='r'||k==='v'?false:!active||s.assist?true:dir?!aim&&!line:pitch?!line:k==='f'?!aim&&!s.canAim:k==='b'?!free&&!line:k==='e'?!free:k==='shift'?!free&&!line:k===' '?aim:!['q'].includes(k);
       if(btn.hidden)continue;
       const best=cue.k===k;
       cls(btn,'baBest',best);
       cls(btn,'baWarm',best&&cue.tone==='baSun');
       cls(btn,'baGo',best&&cue.tone==='baHit');
       set(btn,k==='q'?aim?'取消':hold?'定格':line?'脱索':'接线':k==='f'&&aim?s.plan.good?s.sticky?'投篮':'松手':s.sticky?'等候':'按住':k==='t'&&s.assist?'接手':tags[k])
    }
}
function progress(s){
   const v=s.v,free=s.mode==='free'||s.aim?.from==='free';
   const far=s.mode==='arrive'?1:free?1-s.goalGap/v.length:s.meters/v.stop;
   const marks=free?[]:v.rings;
   style($('baTrack'),'flow',pct(far));
   html('baKnots',marks.map((ring,j)=>'<i class="'+(s.hits[j]===1?'ok':s.hits[j]===-1?'miss':'')+'" style="left:'+pct(ring.s/v.stop)+'"></i>').join(''));
   set('baMeters',len(s.mode==='ready'?v.length:free?s.goalGap:max(0,v.length-s.meters)));
   set('baTime',timer(s.total)+' s');
   set('baHits',free?'飞行 '+len(s.freeMiles):'风结 '+s.count+' / '+v.legs)
}
export function basketHUD(g){
   const el=$('basketHud'),doc=document.body;
   el.innerHTML='<div id="baTicket"><div class="baRound">'+creelIcon+'<b id="baNos"></b></div>'+
      '<div class="baName"><span id="baService"></span><b id="baName"></b><small id="baHome"></small></div>'+
      '<div id="baTrack"><div id="baKnots"></div></div>'+
      '<div id="baStats"><em id="baMeters"></em><b id="baHits"></b><span id="baTime"></span></div></div>'+
      '<div id="baManifest"><div><b id="baWho"></b><span id="baShop"></span></div><p id="baDesc"></p><div class="baSmall" id="baGoods"></div></div>'+
      '<div id="baMark"></div><div id="baSignal"><div id="baCommand"></div>'+
      '<div id="baAim"><div class="baAimLabels"><span>投篮力度</span><b id="baPower"></b><em>远</em></div>'+
      '<div id="baGauge"><i></i><b></b><span></span></div>'+
      '<div class="baBias"><small>左</small><i></i><small>右</small><span id="baDrift"></span></div></div>'+
      '<div id="baExplain"></div></div><div id="baHint"></div>';
   let last=null;
   return ()=>{
      const s=g.d.step?.basket;
      cls(doc,'baOn',!!s);cls(doc,'baFree',s?.mode==='free');
      setHidden(el,!s);
      if(!s){last=null;return}
      const {v,mode}=s,gamepad=g.controls().pad,phone=g.book.save.settings.touch&&!gamepad;
      const label=k=>gamepad?buttons[k]:phone?tags[k]:keycap(k);
      if(s!==last){
         last=s;
         set('baNos',pad(v.index+1));
         set('baName',v.name);
         set('baHome',v.order.customer);
         set('baShop',v.shop.name);
         set('baWho',v.order.customer);
         set('baDesc','「'+v.order.ask+'」');
         set('baGoods',(s.load||v.order.answer).map((u,j)=>u?v.shop.items[j]+' ×'+u:'').filter(Boolean).join('　')+'　·　'+v.order.target+' g')
      }
      set('baService',(s.assist?'自动示范':shift07[v.tier])+'　/　'+docks07[v.tier]);
      if(el.dataset.s!==mode)el.dataset.s=mode;
      $('baManifest').hidden=mode!=='ready';
      progress(s);
      const cue=signs(s,label,phone);
      if(g.book.save.settings.touch)fingers(s,cue);
      const aim=mode==='aim',line=mode==='line',ready=mode==='ready';
      const cmd=$('baSignal');
      if(cmd.className!==cue.tone)cmd.className=cue.tone;
      html('baCommand',(cue.k?badge(label(cue.k)):'')+'<b>'+cue.caption+'</b>');
      html('baExplain',cue.more);
      $('baAim').hidden=!aim;if(aim)meter(s);
      const notice=s.notice,show=notice&&notice.until>s.t&&mode!=='arrive';
      const pulse=s.pulse>0&&line;
      const q=$('baMark');q.hidden=!show&&!pulse;
      if(!q.hidden){
         set(q,show?notice.line:s.ringState===1?'◆　穿结 +1':'错过风结');
         cls(q,'baMiss',show?notice.grade<0:s.ringState<0);
         style(q,'phase',1-cap(s.pulse/.742))
      }
      const tag=(k,word)=>badge(label(k),word);
      const optional=aim?tag('q','取消'):line?tag('b','空翻')+tag('shift','加速'):!ready&&mode!=='throw'&&mode!=='return'?tag('r','复位'):'';
      html('baHint',optional+tag('v','视角')+(ready?'':tag('t',s.assist?'接手':'示范')))
   }
}
