import {$,cls,icon,set} from './design';
const {max,min}=Math;
const needle0=1.06,arc=2.12;
function ticks(){
   const line=(a,h,w,t)=>'<path d="M0 -66v'+h+'" stroke="'+t+'" stroke-width="'+w+'" transform="rotate('+a+')"/>';
   let parts='';
   for(let j=-11;j<=11;j++){
      const hot=j>=-1&&j<=6;
      parts+=line(5.5*j,j%5?5:9,hot?3.4:1.8,hot?'#ffce61':j%5?'#75afa9':'#9bfff0')
   }
   return parts
}
const instrument='<svg viewBox="-68 -77 136 58" class="wingDial">'+
    '<path d="M-60 0a60 60 0 0 1 120 0" stroke-width="15" fill="none" stroke="#0b2230"/>'+
     ticks()+'<g id="wtPointer"><path d="M-4 -76H4L0 -64Z M0 -60L-2 -47H2Z" fill="currentColor"/></g>'+
    '<circle r="28" stroke="#ba8559" fill="#081d2d"/><circle r="31" stroke="#ffdc97" stroke-dasharray="1 3" fill="none"/></svg>';
export function towHud(g){
 const holder=document.createElement('aside');
 holder.id='wingTow';holder.hidden=true;
 holder.innerHTML=instrument+'<div><div class="towBird">'+icon('wing')+'</div><label><small id="wtSmall"></small><b id="wtLarge"></b></label><span class="towAmt"><b id="wtNum"></b><small>摆次</small></span></div>';
 const hud=$('hud'),body=document.body;
 hud.append(holder);
 return ()=>{
    const s=g.birds.s,w=s?.tow,touch=g.book.save.settings.touch&&!g.controls().pad;
    const bird=s?.bird.kind==='clockwork';
    cls(hud,'skyCourier',!!bird);
    cls(hud,'wingPull',!!w);cls(body,'wingGold',!!w?.hot);
    if(holder.hidden===!!w)holder.hidden=!w;
    if(!w){cls(holder,'wtGold',false);return}
    const gold=w.hot&&!w.paused;
    const button=touch?'燕返':g.controls().pad?'A':'空格';
    const moving=w.phase==='swing'&&w.omega>0;
    const call=w.paused?'重新按住'+button:w.phase==='catch'?'收索回座':gold?'现在松手':w.phase==='cast'?'挂住铜环':!moving?'回摆 · 继续按住':'金格松手';
    const word=w.paused?'燕返　/　暂停中':w.phase==='catch'?'十七路　·　报时燕':gold?'燕返　/　向前弹射':w.phase==='cast'?'按住'+button:'燕返　/　'+w.l.toFixed(1)+' m';
    cls(holder,'wtGold',gold);
    cls(holder,'wtRewind',!moving);
    set('wtSmall',word);set('wtLarge',call);
    set('wtNum',String(w.loops).padStart(2,'0'));
    const a=110*(min(1,max(0,(w.theta+needle0)/arc))-.5);
    $('wtPointer').setAttribute('transform','rotate('+a.toFixed(1)+')')
 }
}
