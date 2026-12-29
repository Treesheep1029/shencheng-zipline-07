import {soundcard} from './soundcard';
import {$,one,action,ibtn,icon,pad,cls,style,saveFile} from './design';
import {cast} from './story';
import {clockText} from './sky';
import {serial} from './serial';
import {serialByText} from './serialscore';

export function filmBar(){
   return '<div class="filmEdge" aria-hidden="true"></div>'+
   '<div class="oldGlow" aria-hidden="true"></div>'+
   '<div class="captionSlate" id="filmLocation"></div>'+
   '<div class="matteActions">'+ibtn('filmAngle','eye','切换机位　V')+ibtn('filmSnap','camera','保存剧照　P')+
      ibtn('filmBlank','hide','隐藏界面　H')+action('skip','跳过对话　'+icon('next'),'cutAway')+'</div>'+
   action('filmBlank','<span>'+icon('eye')+'</span>','filmOver','hidden title="恢复界面　H" aria-label="恢复界面"')
}
export function location(v){
   let antique=v.role===3;
   return '<i>'+icon(antique?'tape':'radio')+'</i><strong>'+(antique?'A 面':clockText(v.id>=42?0:v.stage.hour))+'</strong><span>'+v.label+'</span>'
}
export function still(g,film,id,t,age,print=false){
   const {renderer}=g,cv=renderer.domElement,v=film.byId(id);
   const title='申城飞索 07 · '+v.stage.name+' · '+cast[v.role].name+' · '+pad(v.id+1)+(print?' · 对白笺':'')+'.png';
   const aim=(g.book.save.settings.touch||navigator.maxTouchPoints?1920:2560);
   const up=Math.min(aim/Math.max(cv.width,cv.height),Math.sqrt(3980000/(cv.width*cv.height)));
   const draw=()=>{
      film.draw(id,t,age);
      const paper=print?soundcard(cv,v,t):cv;
      paper.toBlob(b=>{if(b)saveFile(b,title)},'image/png')
   };
   let scaled=false,ok=false;
   try{
      if(up>1.02){
         const r=up/renderer.getPixelRatio();
         renderer.setSize(Math.round(cv.width*r),Math.round(cv.height*r),false);scaled=true
      }
      draw();ok=true
   }finally{
      if(scaled){g.resize();film.draw(id,t,age)}
      if(ok)g.sound.fx('camera',.713)
   }
}
export function cinematics(g,api){
   const layer=api.layer,film=serial(g);
   let v=null,bare=false,life=0,secs=0,last=-1;
   layer.classList.add('serialShot');
   function reset(text){
      const shot=serialByText(text);if(!shot)return;
      v=shot;life=secs=0;last=-1;
      cls(layer,'fromTape',v.role===3);
      style(layer,'filmHue',cast[v.role].color);
      $('filmLocation').innerHTML=location(v);
      const curtain=one('.filmEdge',layer);
      if(curtain&&!g.book.save.settings.soften)curtain.animate([{opacity:.38},{opacity:.04},{opacity:0}],{duration:263,easing:'ease-out'});
      if(bare)show(false);
      // Prepare the first frame before starting the reel. A slow shader
      // compilation must never consume half of the first line.
      film.draw(v.id,0)
   }
   function show(q){
      bare=q;cls(layer,'blankFilm',q);
      one('.filmOver',layer).hidden=!q
   }
   function act(a){
      if(a==='filmBlank')show(!bare);
      else if(a==='filmAngle'){
         film.angle=1-film.angle;
         cls(one('[data-act=filmAngle]',layer),'on',film.angle);
         film.draw(v.id,secs,life)
      }else if(a==='filmSnap')still(g,film,v.id,secs,life);
      else return false;
      return true
   }
   function update(dt,elapsed,voiced,time){
      if(!v)return false;
      if(voiced)secs=g.sound.voiceProgress*v.duration;
      else secs=Math.min(1,elapsed/Math.max(.3,time))*v.duration;
      if(secs>=v.duration)life=Math.max(secs,life)+dt;
      else life=secs;
      const calm=g.book.save.settings.soften,rate=calm?24:life>=v.duration?23:44;
      if(last<0||Math.abs(life-last)>.965/rate||film.changed){
         film.draw(v.id,secs,life);last=life
      }
      return true
   }
   function key(k){
      if(k==='h')return act('filmBlank');
      if(k==='p')return act('filmSnap');
      if(k==='v')return act('filmAngle');
      if(bare){show(false);return true}
      return false
   }
   function end(){
      film.close();layer.classList.remove('serialShot','blankFilm','fromTape');
      layer.style.removeProperty('--filmHue')
   }
   return {reset,act,update,end,key,get frame(){return film.frame},get id(){return v?.id}}
}
