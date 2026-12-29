import {action,icon,cls,$,set,pad,html,style,cap} from './design';
import {gameButtons} from './controls';
import {routeStops} from './dingline';
const {max,ceil,round}=Math;
export const bellIcon='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16q2-2 2-6a6 6 0 0 1 12 0q0 4 2 6v1H4ZM11 4V2h2v2M10 20q2 4 4 0M2 11q0-4 2-6m18 6q0-4-2-6"/></svg>';
const foot=(k,title,iconName,controller,touch)=>{
   const key=touch?'':'<kbd>'+(controller?gameButtons[k]:k.toUpperCase())+'</kbd>';
   return action('t17:'+k,key+icon(iconName)+'<span>'+title+'</span>','td-'+k)
};
export function dingHUD(g){
 const root=document.createElement('section'),t=g.tram;
 root.id='street17';root.hidden=true;
 root.innerHTML='<button class="tc17" data-act="tram"><div class="tcTop"><div class="tcNo">17</div><div class="tcText"><div><small id="tcType"></small><span id="tcIndex"></span><i></i><span id="tcDist"></span></div><b id="tcName"></b><span>'+icon('right')+'</span></div></div>'+
    '<footer><b id="tcSpeed"></b><span id="tcStamps"></span><span id="tcBells"></span></footer><u id="tcProgress"></u></button>'+
    '<article id="tcHelp"><label id="tcTip"></label>'+
    '<button data-act="t17:b" class="tcBell">'+bellIcon+'<span><b id="tcBellText"></b><span class="tcBar"><i></i><b id="tcNeedle"></b></span></span><strong id="tcTime"></strong><kbd id="tcKey"></kbd></button>'+
    '<div id="tcRow"></div></article>';
 $('hud').appendChild(root);
 let past='',hush=false;
 return ()=>{
    const s=t.s,roof=t.roof;
    const on=s||roof;
    if(!on){
       if(past){past='';root.hidden=true;document.body.classList.remove('inTram','tramDeck')}
       return
    }
    const v=g.book.save.coach17,p=t.p,ctrl=g.controls().pad,touch=g.book.save.settings.touch;
    const wait=p.dock,q=wait||p.next,opening=t.gold,earned=v.bells.includes(p.next.i);
    const layout=[+roof,+ctrl,+touch,!!wait,s?.exit===p.next.i].join('-');
    if(past!==layout){
       past=layout;root.hidden=false;
       cls(document.body,'inTram',s);cls(document.body,'tramDeck',roof);
       cls(root,'ride',s);cls(root,'top',roof);
       set('tcKey',ctrl?'RB':'B');
       const keys=s?[
          ['v','视角','orbitcam'],['w','换座','pair'],['g','交谈','story'],['t','选站','map'],
          ['q','上车顶','grip'],['e','弹射','wing'],['f',wait?'下车':s.exit===p.next.i?'取消预约':'下站下车','bus']
       ]:[['f','进车厢','bus'],['e','弹射','wing'],['t','选站','map']];
       html('tcRow',keys.map(r=>foot(...r,ctrl,touch)).join(''))
    }
    set('tcType',wait?'停靠':'下一站');
    set('tcIndex',pad(q.i+1));
    set('tcName',q.name);
    set('tcDist',wait?ceil(p.depart)+' s':round(p.left)+' m');
    set('tcSpeed',round(p.speed*3.6)+' km/h');
    set('tcStamps','站章 '+v.stops.length+'/17');
    set('tcBells','铃票 '+v.bells.length+'/17');
    style($('tcProgress'),'v',wait?1-p.depart/q.dwell:p.progress);
    if(roof)return;
    const tip=$('tcTip');
    let note=s.hint>0?s.tag:s.exit>=0?'预约下车　·　'+routeStops[s.exit].name:
         wait&&p.at<3.087?q.quote:'';
    tip.hidden=!note;
    if(note)set(tip,note);
    const show=!wait&&p.arrival<8.18;
    if(show!==hush){hush=show;cls(root,'reveal',show)}
    cls(root,'gold',opening&&!earned);
    cls(root,'got',earned);cls(root,'docked',wait);
    set('tcBellText',wait?'停站中　·　可从后门下车':earned?'已盖铃票，尽情看风景':opening?'现在拉铃　·　收下铃票':p.arrival<1.45?'准备进站':'指针进入金色区域时拉铃');
    style($('tcNeedle'),'q',cap(1-p.arrival/8.18));
    set('tcTime',wait?ceil(p.depart)+' s':p.arrival<8.18?max(0,p.arrival).toFixed(1)+' s':ceil(p.arrival)+' s')
 }
}
