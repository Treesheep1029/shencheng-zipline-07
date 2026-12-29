import {setHidden,$,set,cls,icon} from './design';
import {ticketNumber} from './nightshift';
const {round,max,floor,min}=Math;
export const faceSpot=i=>i%6*20+'% '+floor(i/6)*50+'%';
export function comfortLine(r){
   let a=r.trip;
   if(r.happy)return '心愿达成　＋20';
   if(r.skipped)return '心愿已跳过';
   if(a.wish==='beat')return a.extra[0]+'–'+a.extra[1]+' km/h　'+min(a.extra[2],r.nudge).toFixed(1)+' / '+a.extra[2]+' 秒';
   if(a.wish==='time')return r.duration>a.extra?'已经过点，慢慢开':'还剩 '+Math.ceil(a.extra-r.duration)+' 秒';
   if(r.still)return '停稳看景　'+r.still.toFixed(1)+' / 2 秒';
   return a.summary
}
export function cabHUD(g){
 const body=document.body;
 const box=document.createElement('section');box.id='cabHud';box.hidden=true;
 $('hud').appendChild(box);
 box.innerHTML='<article><header><strong>梧桐夜班车</strong><b id="cabSeq"></b><i></i><small id="cabPace"></small></header>'+
    '<div class="ctHead"><i id="cabFace"></i><div><em id="cabName"></em><b id="cabWhere"></b></div><aside id="cabNum"></aside></div>'+
    '<div class="ctLine"><i></i></div><p>'+icon('star')+'<span id="cabWish"></span></p></article>'+
    '<div id="cabSay"><b id="cabWho"></b><span id="cabText"></span></div>';
 const face=$('cabFace'),words=$('cabSay');let last=null;
 return ()=>{
    const d=g.d,r=d.step?.taxi;
    setHidden(box,!r);
    cls(body,'hirer',r);cls(body,'cabCut',r?.turning);
    cls(body,'cabSeat',r&&g.angleMode===1);
    if(!r){last=null;return}
    const a=r.trip,who=a.rider,waiting=r.phase==='stop';
    if(r!==last){
       last=r;
       face.style.backgroundImage='url("'+window.LANEART[1]+'")';face.style.backgroundPosition=faceSpot(who.i);
       set('cabSeq',ticketNumber(a.index)+' / 18');
       set('cabWho',who.name)
    }
    const on=d.pilot,typed=g.book.save.settings.touch,pad=g.controls().pad;
    let W=typed?'油门':pad?'RT':'W',T=typed?'领航':pad?'←':'T',F=typed?'互动':pad?'X':'F';
    let status=r.still?'停留':waiting?'接客':r.sight?'途经':'送至';
    set('cabPace',on?r.yielding&&r.guiding?'跟车中':'领航中':'手动');
    set('cabName',who.name+'   /   '+status+(waiting?' · '+a.to:''));
    set('cabWhere',waiting?a.from:r.sight?a.spot:a.to);
    const full=waiting||r.turning;
    set('cabNum',full?max(0,round(r.course.remaining)):round(r.comfort));
    box.dataset.meter=full?'米':'舒适度';
    cls(box,'cabLow',!full&&r.comfort<70);cls(box,'cabOn',on);
    cls(box,'warn',!!(r.warnTime&&!r.happy));
    box.style.setProperty('--ct',min(100,max(0,full?100-100*r.course.remaining/r.course.total:r.comfort))+'%');
    let hint=r.warnTime?r.warning:waiting?on?'按住 '+W+'，到站自动接客':W+' 出发，'+F+' 接客，'+T+' 领航':
       r.course.remaining<26&&!r.sight?(on?'领航将自动停车':'靠近灯框，减速按 '+F+' 下车'):comfortLine(r);
    set('cabWish',hint);
    cls(box,'cabMet',r.happy);
    words.hidden=r.sayTime<=0||waiting&&!r.turning||!g.book.save.settings.captions;
    set('cabText',r.speech)
 }
}
