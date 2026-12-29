import {rankOf,nextXP,ranks} from './atlas';
import {$,all,icon,cap,number,pad,action,ibtn,meter,cost,html,set} from './design';
import {mapPanel} from './mapui';
import {journal} from './journal';
import {workshop} from './workshop';
import {tuning} from './tuning';
const tabs=[
  ['quests','story','故事','L'],['events','flag','挑战','J'],['map','map','地图','M'],['archive','book','收藏','I'],
  ['garage','garage','工坊','K'],['radio','radio','电台','Z'],['settings','gear','设置'],['help','game','指南']
];
export function consoleUI(g,api){
 const s=g.book.save;
 const city=mapPanel(g,api),pages=journal(g,api),shop=workshop(g,api),mix=tuning(g,api);
 const applications={quests:pages,events:pages,map:city,archive:pages,garage:shop,radio:mix,settings:mix,help:mix};
 let app=null,prevData=null;
 function status(){
   let n=rankOf(s.xp),v=nextXP(n-1);
   html('badgeLvl','<em>LV.</em>'+pad(n)+meter(n===10?1:(s.xp-v)/(nextXP(n)-v)));
   html('credits',cost(s.cash));
   $('badgeLvl').title=ranks[n-1]+'　'+number(s.xp)+' XP'
 }
 function draw(type,data){
    const before=api.layer,first=!$('deskBody');
    let focus=document.activeElement;
    let query=focus?.dataset.act,keyboard=focus?.matches(':focus-visible');
    if(first){
       before.innerHTML='<div id="deskBar"><div id="badgeLvl"></div><nav id="tabs">'+tabs.map(([id,ic,label,k])=>action(id,icon(ic)+label,id===type?'current':'','aria-current="'+(id===type?'page':'false')+'"'+(k?' title="'+label+'　'+k+'"':''))).join('')+'</nav><div id="credits"></div>'+ibtn('back','close','返回  Esc','exitDesk')+'</div><main id="deskBody"></main>'
    }
    status();
    if(first)$('tabs').querySelector('.current').scrollIntoView({block:'nearest',inline:'center'});
    const body=$('deskBody');
    let last=body.scrollTop;
    if(!first&&data.sheet===data.page)data.offset=last;
    else if(!first)data.offset=0;
    data.sheet=data.page;
    const sheet=body.querySelector('.preferences,.guideGrid');
    if(sheet&&!first&&sheet.dataset.storage===(data.page||''))data.sheetY=sheet.scrollTop;
    else if(!first)data.sheetY=0;
    app=applications[type];prevData=data;
    app.draw(type,data,$('deskBody'));
    const after=body.querySelector('.preferences,.guideGrid');
    if(after){after.dataset.storage=data.page||'';after.scrollTop=data.sheetY||0}
    const scroller=body.querySelector('.episodes,.locker,.specimens');
    if(scroller&&scroller.scrollWidth>scroller.clientWidth+1){
       const chosen=scroller.querySelector('.chosen');
       if(chosen)scroller.scrollLeft=chosen.offsetLeft-scroller.offsetLeft+(chosen.offsetWidth-scroller.clientWidth)*.5
    }
    if(body.scrollHeight>body.clientHeight+1)body.scrollTop=data.offset||0;
    if(query&&keyboard&&!document.contains(focus)){
      const b=all('button',before).find(b=>b.dataset.act===query);
      if(b){b.focus({preventScroll:true});b.scrollIntoView({block:'nearest',inline:'nearest'})}
    }
 }
 function act(a,b,c,el,event){
   if(a==='locate'){
     api.push('map',{pin:b,at:true});
     return
   }
   if(a==='page'){
     api.data.page=b;api.data.pos=0;api.data.choice=null;api.refresh();
     return
   }
   app?.act?.(a,b,c,el,event)
 }
 function key(k,repeat){
   if(k==='prev'||k==='next'){
      if(!repeat)api.action(tabs[(tabs.findIndex(([t])=>t===g.panel)+(k==='prev'?tabs.length-1:1))%tabs.length][0]);
      return true
   }
   if(!repeat&&k==='l'&&g.active){api.action('quests');return true}
   return !!app?.key?.(k,repeat)
 }
 return {draw,act,key,status,update(t,dt,dirty){return app?.update?.(t,dt,dirty)},resize(){app?.resize?.()},
   dispose(){app?.dispose?.(prevData);app=null;prevData=null}}
}
