import {$,all,action,icon,ext,pad} from './design';
export function strip(title,meta='',tools='',small=''){
  return '<div class="strip"><div class="stripTitle">'+(small?'<small>'+small+'</small>':'')+'<h2>'+title+'</h2></div>'+meta+tools+'</div>'
}
export function chips(list,current,what='page',cl=''){
   return '<div class="chips '+cl+'">'+list.map(([id,label,ic,count])=>action(what+':'+id,(ic?icon(ic):'')+label+(count!=null?'<em>'+count+'</em>':''),id===current?'chosen':'','aria-pressed="'+(id===current)+'"')).join('')+'</div>'
}
export function scrollState(el,v,key='pos'){
   if(!el)return;
   el.scrollTop=v[key]||0;
   el.onscroll=()=>{if(document.contains(el))v[key]=el.scrollTop}
}
export function lineLabel(text){return '<div class="lineLabel">'+text+'</div>'}
export const columns=(a,b,cls='')=>'<div class="columns '+cls+'"><div class="half">'+a+'</div><div class="half">'+b+'</div></div>';
export const count=(n,total,label)=>'<div class="counter"><span>'+label+'</span>'+ext(n,total)+'</div>';
export const notice=(txt,ic='pin')=>'<div class="notice">'+icon(ic)+txt+'</div>';
export const blank=(txt='尚无记录')=>'<div class="emptyList">'+icon('radio')+'<p>'+txt+'</p></div>';
export const shot=(i,cl='')=>'<img alt="" draggable="false" class="scenePic '+cl+'" src="'+window.SCENES[i]+'">';
