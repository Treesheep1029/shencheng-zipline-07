export const $=id=>document.getElementById(id);
export const one=(s,parent=document)=>parent.querySelector(s);
export const all=(s,parent=document)=>Array.from(parent.querySelectorAll(s));
export const cls=(n,b,v)=>n.classList.toggle(b,!!v);
export function set(el,text){
   if(typeof el==='string')el=$(el);
   if(!el)return;
   const str=String(text);if(el.textContent!==str)el.textContent=str
}
export function html(el,text){
   if(typeof el==='string')el=$(el);
   if(el&&el._s!==text){el.innerHTML=text;el._s=text}
}
export const pad=(v,l=2)=>String(v).padStart(l,'0');
export const number=v=>Math.floor(v).toLocaleString('zh-CN');
export const len=v=>Math.abs(v)>=1000?(v*.001).toFixed(2)+' km':Math.round(v)+' m';
export const cap=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
// Read inline values only. These checks never ask the browser for geometry
// or computed styles, and remain valid when a different panel changes a node.
export function setHidden(el,flag){
   const hidden=!!flag;
   if(el.hidden!==hidden)el.hidden=hidden;
   return hidden
}
export function style(o,key,value){
   const prop='--'+key,text=String(value);
   if(o.style.getPropertyValue(prop)!==text)o.style.setProperty(prop,text)
}
export const timer=(t,fine=true)=>{
 t=Math.max(0,t||0);
 let sec=Math.floor(t)%60,min=Math.floor(t/60);
 return (min?min+':':'')+pad(sec)+(fine?'.'+Math.floor(t*10)%10:'')
};
export const swatch=n=>'#'+n.toString(16).padStart(6,'0');
export const secTime=t=>t>3600?Math.floor(t/3600)+' 小时 '+Math.floor(t/60%60)+' 分钟':Math.floor(t/60)+' 分钟';
export const icon=(name,cl='')=>'<svg aria-hidden="true" class="ic '+cl+'" viewBox="0 0 24 24"><use href="#i-'+name+'"/></svg>';
export const face=(i,cl='')=>'<div class="portrait f'+i+' '+cl+'"></div>';
export const key=(k,txt='',cl='')=>'<span class="pair '+cl+'"><kbd data-k="'+k+'">'+(k===' '?'空格':k==='shift'?'Shift':k==='esc'?'Esc':k==='enter'?'Enter':k.toUpperCase())+'</kbd>'+txt+'</span>';
export const action=(what,label,extra='',attrs='')=>'<button data-act="'+what+'" class="'+extra+'" '+attrs+'>'+label+'</button>';
export const btn=(what,label,extra='')=>action(what,'<span>'+label+'</span>'+icon('right'),'btn '+extra);
export const ibtn=(what,name,title,cl='')=>action(what,icon(name),'round '+cl,'title="'+title+'" aria-label="'+title+'"');
export const meter=(p,cl='')=>'<span class="meter '+cl+'"><i style="width:'+cap(p)*100+'%"></i></span>';
export const ext=(n,max)=>pad(n)+'<em> / '+pad(max)+'</em>';
export const cost=n=>icon('coin')+number(n);
export function saveFile(file,name){
  const url=typeof file==='string'?file:URL.createObjectURL(file),a=document.createElement('a');
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  if(typeof file!=='string')setTimeout(()=>URL.revokeObjectURL(url),2400)
}
export function bars(n=18){
  return '<span class="wave">'+Array.from({length:n},(_,i)=>'<i style="--i:'+i+';--h:'+(10+Math.floor(43*(1+Math.sin(3*i))))+'%"></i>').join('')+'</span>'
}
export const iconSet={
 pen:'M4 16L16 4Q17.5 2.5 19 4L20 5Q21.5 6.5 20 8L8 20L3 21ZM14 6L18 10M4 16L8 20M13 20H21',
 folder:'M2 7V5H10L12 7H20V10M2 7L4 20H20L22 10H7L4 20',
 redo:'M15 4L21 10L15 16M21 10H9A6 5 0 1 0 9 20H12',
 pair:'M8 5a3 3 0 1 0 0 6a3 3 0 1 0 0-6M2 20V17C2 12 14 12 14 17V20ZM15 5a3 3 0 1 1 0 6M17 14Q22 14 22 18V20H18',
 hanger:'M9 6A3 3 0 1 1 12 9V11L2 17L3 19H21L22 17L12 11',
 fedora:'M5 13L7 5L12 7L17 5L19 13M6 10L12 12L18 10 M2 13Q12 17 22 13L21 17Q12 21 3 17Z',
 satchel:'M5 9Q4 4 12 4Q20 4 19 9V20H5ZM9 4V2H15V4M5 11H19M9 14H15V17H9Z',
 pins:'M4 21V10C4 1 19 1 19 10L20 21H16V12L11 8L8 12V21ZM11 8L14 3M10 16Q12 18 14 16',
 swatch:'M6 3H11V17A3 3 0 1 1 5 17V3ZM11 10L16 5L20 9L11 18M6 20H22V14H16M5 9H11M8 17H8.1',
 pivot:'M8 7L4 11L8 15M4 11H15Q20 11 20 15Q20 19 15 19H11M16 8L19 5L16 2M19 5H11',
 orbitcam:'M5 8Q0 10 3 14T16 17M13 14L17 17L14 21M19 16Q24 14 21 10T8 7L11 3M8 7L11 10',
 dice:'M6 3L18 5L21 8L19 19L16 21L5 19L3 16L5 5ZM8 8H8.2M12 12H12.2M16 16H16.2',
 undo:'M9 4L3 10L9 16M3 10H15A6 5 0 1 1 15 20H12',
 bloom:'M12 9C7 -1 17 -1 12 9C21 -2 26 12 15 11C26 12 19 24 13 14C18 25 6 25 11 14C5 24 -2 12 9 11C-2 12 3 -2 12 9ZM9 11A3 3 0 1 0 15 11A3 3 0 1 0 9 11',
 fan:'M2 8 Q12 -1 22 8L12 19 Z M12 19L7 5M12 19V4M12 19L17 5M5 11Q12 6 19 11M12 19L10 22M12 19L14 22',
 plane:'M2 14L2 12L10 8V4Q10 2 12 2Q14 2 14 4V8L22 12V14L14 12V17L17 20V22L12 20.5L7 22V20L10 17V12Z',
 bus:'M5 19Q4 19 4 17V6Q4 3 7 3H17Q20 3 20 6V17Q20 19 19 19ZM6 19V21M18 19V21M4 7H20M4 13H20M12 7V13M7 16H9M15 16H17M9 5H15',
 audio:'M2 9H6L12 4V20L6 15H2ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
 mute:'M2 9H6L12 4V20L6 15H2ZM16 9L22 15M16 15L22 9',
 pause:'M8 5V19M16 5V19',play:'M6 4L20 12 6 20Z',next:'M4 5L15 12 4 19ZM19 5V19',
 right:'M3 12H21M14 5L21 12 14 19',left:'M21 12H3M10 5L3 12 10 19',up:'M12 21V3M5 10L12 3 19 10',
 down:'M12 3V21M5 14L12 21 19 14',arrow:'M8 5L15 12 8 19',close:'M5 5L19 19M5 19L19 5',plus:'M12 4V20M4 12H20',minus:'M4 12H20',
 map:'M2 5L9 2 15 5 22 2V19L15 22 9 19 2 22ZM9 2V19M15 5V22',
 full:'M8 3H3V8M16 3H21V8M3 16V21H8M21 16V21H16',
 expand:'M3 9H9V3M15 3V9H21M9 21V15H3M15 21V15H21',
 lock:'M5 10H19V21H5ZM8 10V7a4 4 0 0 1 8 0V10M12 14v3',
 radio:'M12 10a2 2 0 1 1 0 4a2 2 0 1 1 0-4M8 7Q3 12 8 17M16 7Q21 12 16 17M5 4Q-2 12 5 20M19 4Q26 12 19 20',
 wave:'M2 11V13M6 8V16M10 3V21M14 6V18M18 10V14M22 8V16',
 bowl:'M2.5 12H21.5A9.5 9.5 0 0 1 2.5 12ZM8 21H16M6 9C9 7 4 6 7 3M11.5 9C15 7 9 5 12 2M17 9C20 7 15 6 18 3',
 bike:'M9.2 16a3.6 3.6 0 1 1-7.2 0a3.6 3.6 0 1 1 7.2 0ZM22 16a3.6 3.6 0 1 1-7.2 0a3.6 3.6 0 1 1 7.2 0ZM15.6 5H18L16.2 8L18.4 16M16 8L11.6 16H5.6L9.3 9L16 8ZM11.6 16L8.7 6.7H6.7M8.7 6.7H11',
 gear:'M3 7H12M16 7H21M3 17H7M11 17H21M15 4.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5M9 14.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5',
 tape:'M2 5H22V19H2ZM5 19L7 15H17L19 19M6 9H18V12H6ZM9 9V12M15 9V12',
 car:'M3 11L6 5H18L21 11M2 13L4 10H20L22 13V18H2ZM4 18V20H7V18M17 18V20H20V18M5 14H8M16 14H19',
 sea:'M12 3V15M8 5H16L18 10M6 10L8 5M2 13L12 9L22 13L19 18M5 18L2 13M2 20Q4 22 7 20T12 20T17 20T22 20',
 wing:'M12 19L2 5L9 7L12 12L15 7L22 5L12 19ZM2 11L8 19M22 11L16 19',
 aim:'M12 3A9 9 0 1 1 11.999 3M12 1V6M12 18V23M1 12H6M18 12H23M12 11V13',
 flag:'M5 22V3L19 4 16 10 19 15 5 14M9 4V14M13 5V14M5 9H16',
 book:'M3 4Q9 3 12 6Q15 3 21 4V19Q15 18 12 21Q9 18 3 19ZM12 6V21',
 story:'M4 4H17L20 7V20H4ZM8 9H15M8 13H16M8 17H12',
 location:'M12 22Q4 14 4 9A8 8 0 1 1 20 9Q20 14 12 22ZM12 6a3 3 0 1 1 0 6a3 3 0 1 1 0-6',
 compass:'M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20M16 8L13.5 13.5 8 16 10.5 10.5Z',
 delivery:'M3 6L12 2 21 6V18L12 22 3 18ZM3 6L12 11 21 6M12 11V22M7 4L16 9V13',
 camera:'M2 7H7L9 4H15L17 7H22V20H2ZM12 9a4 4 0 1 1 0 8a4 4 0 1 1 0-8',
 check:'M4 12L10 18 21 6',repeat:'M3 10A9 9 0 1 1 4 17M3 4V10H9',back:'M20 20V14Q20 9 15 9H3M9 3L3 9 9 15',
 game:'M8 6H16Q20 6 21 11L22 17Q22 21 18 19L15 16H9L6 19Q2 21 2 17L3 11Q4 6 8 6ZM6 11H10M8 9V13M15 11h.5M18 9h.5',
 trophy:'M6 3H18V9Q18 14 12 16Q6 14 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 16V21M7 21H17',
 coin:'M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20M7 9H16L11 16',
 box:'M2 6L12 2L22 6L12 11ZM2 6V17L12 22L22 17V6M12 11V22M7 4L17 9',
 checkin:'M12 2L21 8V20H3V8ZM8 20V14H16V20M10 10H14',
 star:'M12 2L15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z',
 time:'M12 4a9 9 0 1 1 0 18a9 9 0 1 1 0-18M9 1H15M12 8V13L16 15',
 bolt:'M14 2L4 14H11L10 22 20 10H13Z',
 cat:'M4 11L5 4 10 8Q12 7 14 8L19 4 20 11Q24 21 12 21Q0 21 4 11M8 13V14M16 13V14M11 16H13',
 garage:'M2 10L12 3 22 10M5 9V21H19V9M8 21V12H16V21M9 15H15M9 18H15',
 letter:'M2 5H22V19H2ZM2 6L12 14 22 6',
 sun:'M12 7A5 5 0 1 1 11.999 7M12 1V4M12 20V23M1 12H4M20 12H23M5 5L7 7M19 5L17 7M5 19L7 17M19 19L17 17',
 moon:'M21 14A9 9 0 0 1 10 3A9 9 0 1 0 21 14Z',
 snow:'M12 1V23M3 6L21 18M3 18L21 6M9 3L12 6L15 3M3 10L7 9L6 5M3 14L7 15L6 19M9 21L12 18L15 21M18 19L17 15L21 14M21 10L17 9L18 5',
 rain:'M6 16Q2 15 2 12Q2 8 6 8Q8 1 15 5Q18 6 18 9Q22 9 22 13Q22 16 18 16M11 14L8 20M16 14L13 20',
 download:'M12 3V16M6 10L12 16 18 10M3 16V21H21V16',
 scan:'M3 8V3H8M16 3H21V8M21 16V21H16M8 21H3V16M2 12H22M7 8H17M7 16H17',
 pin:'M12 2L22 12 12 22 2 12ZM12 8L16 12 12 16 8 12Z',
 hide:'M3 3L21 21M4 7Q3 8 2 12Q10 21 16 17M21 14L22 12Q17 3 9 6M10 10Q9 16 14 14',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM12 9a3 3 0 1 1 0 6a3 3 0 1 1 0-6',
 grip:'M3 7Q4 4 8 4H16Q20 4 21 7L22 16Q21 22 17 18L15 15H9L7 18Q3 22 2 16ZM6 10H10M8 8V12M15 11h.5M18 9h.5'
};
export function defs(){
   $('icons').innerHTML=Object.entries(iconSet).map(([id,d])=>'<symbol id="i-'+id+'" viewBox="0 0 24 24"><path d="'+d+'"/></symbol>').join('');
   document.documentElement.style.setProperty('--art','url("'+PORTRAITS+'")')
}
