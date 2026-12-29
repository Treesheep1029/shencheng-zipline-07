import {traceWake} from './arctrace';
import * as T from 'three';
import {clamp} from './scenery';
import {setHidden,$} from './design';
const {sin,cos,min,round}=Math,sky='#7cfff5',gold='#ffd156',ink='#11203c';
export function arcMeter(g){
   const dial=document.createElement('canvas');
   dial.id='arcMeter';dial.width=468;dial.height=192;dial.hidden=true;
   $('hud').appendChild(dial);
   const path=traceWake(g);
   const c=dial.getContext('2d'),pt=new T.Vector3();
   c.scale(3,3);c.translate(78,3);c.lineCap='round';
   const point=a=>[88*sin(a*.96),86*cos(a*.96)-63];
   function line(a,b,width,color){
      c.beginPath();
      for(let i=0;i<=23;i++){
         const q=a+(b-a)*i/23;
         let p=point(q);
         if(!i)c.moveTo(...p);else c.lineTo(...p)
      }
      c.strokeStyle=color;c.lineWidth=width;c.stroke()
   }
   const dot=(x,y,r,color)=>{
      c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
   };
   return ()=>{
      let p=g.p,h=p.handTarget;
      const debut=g.firstNote?.fly&&!g.d.run&&!g.d.goal&&!p.zip&&!p.fork&&!p.swivel&&Number.isFinite(h?.meter);
      setHidden(dial,!!g.birds.s||!!g.d.step?.minute||!((h?.long||debut)&&g.onFoot&&g.book.save.settings.guidance&&h.duration>.075));
      path(p,h,!dial.hidden&&!g.d.run&&!debut);
      if(dial.hidden)return;
      pt.set(p.x,p.y+.126,p.z).project(g.cam);
      let x=clamp(.5+.5*pt.x,.16,.84)*innerWidth;
      let y=clamp(.5-.5*pt.y,.42,innerHeight<500?.682:.708)*innerHeight;
      if($('hud').classList.contains('hasCall'))y=min(y,innerHeight*.64);
      dial.style.left=round(x)+'px';dial.style.top=round(y)+'px';
      const club=g.d.step?.swift;
      let k=debut?p.sweet:club?club.window:h.tone,arm=debut||h.passes>0&&h.duration-h.lastLift<1.4||h.swept;
      c.clearRect(-78,-3,156,64);
      line(-.756,.756,5.61,'#141736b9');line(-.756,.756,2.52,'#dcf1ffa4');
      let u=clamp(debut?h.meter:h.angle||0,-.747,.747);
      line(.077,.48,5.7,arm?gold:'#d9ab557d');
      line(-.733,min(u,.029),2.54,k?gold:sky);
      for(let r of [-.699,-.359,0,.284,.684]){
         let [x,y]=point(r);dot(x,y,r?1.343:1.84,'#fff8dceb')
      }
      let [dx,dy]=point(u);dot(dx,dy,k?7.23:5.07,ink);dot(dx,dy,k?5.73:3.73,k?gold:sky);
      if(k||h.kick){
         let text=k?'松 手':'回 摆';
         c.textBaseline='middle';c.textAlign='center';c.font='900 13px "PingFang SC", sans-serif';
         c.fillStyle=k?gold:sky;c.beginPath();c.roundRect(-27,31,54,21,6);c.fill();
         c.fillStyle=ink;c.fillText(text,0,42)
      }
   }
}
