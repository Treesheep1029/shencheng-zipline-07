import * as T from 'three';
import {setHidden,$,cls,one,set,pad} from './design';
export function wharfHUD(g){
   const point=new T.Vector3(),el=document.createElement('div');
   el.id='sideBell';el.hidden=true;
   el.innerHTML='<i></i><b></b><span></span>';
   const circle=one('i',el),label=one('b',el),under=one('span',el);
   $('hud').appendChild(el);
   return ()=>{
      let s=g.riverPost;
      cls($('hud'),'posting07',s);
      const show=s&&s.state==='ready'&&!s.out&&g.book.save.settings.guidance;
      if(show){
         const b=s.dest;
         point.set(b.x,b.y+1.47,b.z).project(g.cam)
      }
      if(setHidden(el,!show||point.z>1||Math.abs(point.x)>1||Math.abs(point.y)>1))return;
      el.style.left=((1+point.x)*50).toFixed(2)+'%';
      el.style.top=((1-point.y)*50).toFixed(2)+'%';
      const scale=1+Math.min(1.52,.316*Math.abs(s.left));
      circle.style.transform='scale('+scale.toFixed(3)+')';
      el.className='bellQ'+s.rank;
      set(label,pad((s.i^1)+1));
      set(under,s.rank===3?'金印':s.left>0?(Math.ceil(s.left*10)/10).toFixed(1)+' s':'送信')
   }
}
