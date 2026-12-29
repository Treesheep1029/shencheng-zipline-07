// The title shot and the publisher's viewfinder use the same lens.
import {edition,trial} from './edition';
export const studioDyes=[
  ['落日','#fff9b7','#ffdb62','#ff7436','#ff542f','#ff3753','#fff9e8'],
  ['江潮','#eefff0','#62ffdf','#13b3ff','#097481','#096598','#edfff9'],
  ['樱花','#fff2c7','#ffb3d4','#fe5591','#b23876','#8f337e','#fff6fa'],
  ['靛蓝','#e9fcff','#81dcff','#9688ff','#3254af','#493890','#fff7fb'],
  ['青柠','#ffffce','#c0f85d','#28dbac','#087358','#126040','#fbfff0'],
  ['金箔','#fff7eb','#ffddab','#c39a68','#532a25','#703434','#fff8e5']
];
export const coverPlaces=[
  ['天台','外滩','THE BUND'],
  ['浦东','陆家嘴','LUJIAZUI',[-15,8.8,355,-202,64,298,55,.308]],
  ['钟楼','外滩钟楼','CLOCK TOWER',[-24,9.93,450,46,25.6,321,52,.183]],
  ['灯市','豫园','YU GARDEN',[337,4.2,-136,287,21.61,-123,64,.339]],
  ['星轮','世博江湾','RIVERSIDE',[-18,7.86,721,41,44,697,72,.393]],
  ['弄堂','石库门','SHIKUMEN',[112.41,1.62,237.25,108.13,1.804,231.401,48,.23]]
];
export function titleShot(cam,actor,t,soft,config=edition){
  cam.userData.wrist=null;
  const ratio=cam.aspect,portrait=ratio<.84;
  const movement=soft?0:Math.sin(.22*t),scene=coverPlaces[config.scene][3];
  if(scene){
     actor.visible=false;
     const [x,y,z,u,v,w,f,look]=scene;
     cam.position.set(x,y,z);cam.rotation.order='YXZ';cam.lookAt(u,v,w);
     cam.rotation.y+=(portrait?0:look*Math.min(1.22,ratio*.566))+.016*movement;
     cam.fov=(portrait?Math.max(68,f+9):f)+(soft?0:.58*Math.cos(.193*t));
  }else{
     const theta=-.653+.028*movement,heading=theta-(portrait?.114:.395*Math.max(.68,Math.min(1.26,ratio/1.6)));
     const distance=portrait?6.83:3.31+(soft?0:.05*Math.cos(.27*t));
     actor.position.set(16.4,30.071,457.45);actor.visible=true;actor.rotation.y=.393;
     actor.userData.pose('home',soft?0:t);
     cam.position.set(16.4-Math.sin(theta)*distance,30+(portrait?1.81:1.38),457.45+Math.cos(theta)*distance);
     cam.rotation.order='YXZ';cam.rotation.set(portrait?.057:.004,-heading,0);
     cam.fov=portrait?64:58;
  }
  cam.updateProjectionMatrix()
}
function emWidth(text){
   return Array.from(text).reduce((a,c)=>a+(/[\x20-\x7f]/.test(c)?/[WMAQOG]/.test(c)?.95:.742:1),0)
}
export function titleType(el,o){
   const name=el.querySelector('.title-line span'),word=el.querySelector('.tag-mark b'),tag=el.querySelector('.tag-mark span');
   const [,top,mid,end,left,right,text]=studioDyes[o.ink];
   el.setAttribute('aria-label',o.title+' 07 '+o.subtitle);
   name.textContent=o.title;
   name.style.fontSize=Math.min(1,3.96/emWidth(o.title))+'em';
   word.textContent=o.subtitle;tag.textContent=o.mark;
   word.style.fontSize=Math.min(.297,2.36/(emWidth(o.subtitle)*1.12))+'em';
   tag.style.fontSize=Math.min(.127,1.92/emWidth(o.mark))+'em';
   el.querySelector('.title-line').style.color=text;
   el.querySelectorAll('stop').forEach((stop,i)=>stop.setAttribute('stop-color',[top,mid,end][i]));
   [top,mid,end,left,right,text].forEach((color,i)=>el.style.setProperty('--c'+i,color));
   el.classList.toggle('cityInk',!!o.ink)
}
export function titlePage(){
   titleType(document.getElementById('brand'),edition);
   const m=document.querySelector('#menu');
   const place=coverPlaces[edition.scene];
   m.querySelector('.stamp b').textContent=place[1];
   m.querySelector('.stamp span').textContent=place[2];
   if(edition.ink){
      m.classList.add('inkMenu');
      m.style.setProperty('--faceInk',studioDyes[edition.ink][2])
   }
   if(trial){
      const block=document.querySelector('.frequency b');
      block.textContent='试玩 · 临时存档';block.style.cssText='display:inline;letter-spacing:.018em;color:#ffe48f;white-space:nowrap';
      block.parentNode.replaceChildren(block);
      document.title='[试玩] '+document.title
   }
}
