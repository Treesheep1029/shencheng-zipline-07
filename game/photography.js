import {unmarked,keepNegative} from './silverprint';
import {silverDesk} from './silverdesk';
import {byCorner,arrange,seeStreet,saveCut} from './streetlens';
import {panorama,layouts} from './panorama';
import {studio} from './studio';
import * as T from 'three';
import {$,one,all,cls,html,set,key,bars,style,face,pad,len,cap,number,icon,swatch,timer,meter,ext,cost,action,btn,ibtn,saveFile} from './design';
import {district,districtTable,intersect,MINX,MAXX,RIM as MINZ,MAXZ} from './topo';
import {weather,clockText,seasons} from './sky';
export const filmNames=['原色','蜂蜜','银盐','霓虹','青瓷'];
const {sin,cos,PI,max,min,abs,hypot}=Math;
const framePoint=new T.Vector3(),ori=new T.Vector3(),start=new T.Vector3();
function stamp(input,title,roll,label,full=true){
  let w=input.width,h=input.height;
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  let b=c.getContext('2d');
  b.drawImage(input,0,0,w,h);
  if(!full)return c;
  keepNegative(c);
  const unit=min(w,h)*.024;
  let v=b.createLinearGradient(0,h*.76,0,h);v.addColorStop(0,'#05082100');v.addColorStop(1,'#0e0e38a1');b.fillStyle=v;b.fillRect(0,h*.76,w,.24*h);
  b.save();b.translate(unit*1.72,h-unit*2.02);b.transform(1,0,-.081,1,0,0);
  b.fillStyle='#ffcd52';b.fillRect(0,-1.23*unit,unit*.17,unit*1.94);
  b.textAlign='left';b.textBaseline='middle';
  b.font='900 '+unit*1.28+'px "PingFang SC",sans-serif';b.fillStyle='#fff9ee';
  b.fillText(title,unit*.72,-unit*.685);
  b.font='bold '+unit*.54+'px Helvetica, sans-serif';b.fillStyle='#f5df9f';b.fillText('SHANGHAI   /   '+seasons[weather.season]+'   /   '+clockText(weather.hour)+'     /     NO. '+pad(roll,3),unit*.72,unit*.408);
  b.restore();
  b.save();b.translate(w-unit*1.64,h-unit*1.44);b.transform(1,0,-.126,1,0,0);b.textAlign='right';
  b.font='900 '+unit*1.19+'px "PingFang SC",sans-serif';b.fillStyle='#fffbe9';b.fillText('申城飞索',-unit*2.22,0);b.fillStyle='#ffda52';b.font='1000 '+unit*1.54+'px "Arial Black",sans-serif';b.fillText('07',0,0);
  b.restore();return c
}
export function photography(g,api){
 let x=0,y=0,z=0,yaw=0,pitch=0,roll=0,f=62,exp=0,grade=0,stampOn=true,grid=false,subject=null,previous=null,drag=null,valid=false,first=true,dirty=false,hidden=false,hide=false,popup=null,snap=null,ready=false,padPulse=0;
 let pointer=new Map(),position=new T.Vector3(),origin=new T.Vector3();
 let axis=new T.Vector3(),cam=g.cam;
 let print=null,silver=null;
 const rig=studio(g);
 const markDirty=()=>{dirty=true};
 const buttons=()=>rig.top()+action('homeShot',icon('aim')+(subject?.kind==='magnolia'?' 换角度':subject?' 地标':' 复位'),'camBtn')+action('self',icon('eye')+(hide?' 显示':' 隐藏'),'camBtn')+action('grid',icon('scan')+' 网格','camBtn')+action('stamp',icon('pin')+(stampOn?' 去印':' 加印'),'camBtn');
 function compose(){
    const layer=api.layer;
    layer.innerHTML='<div id="spaceCam" aria-label="拖动调整构图"></div><div id="gridLines"></div><div class="corners"><i></i><i></i></div>'+
    '<section class="photoTop"><b>'+icon('camera')+'  申城相机</b><span>'+district(g.p)+'　'+seasons[weather.season]+'　'+clockText(weather.hour)+(rig.layout?'　'+layouts[rig.layout]:'')+'</span>'+(g.book.save.settings.touch?'<small class="pinch">双指平移 · 缩放</small>':'')+'</section>'+
    rig.html()+'<section class="camOpt">'+buttons()+'</section><div id="shotSubject"></div>'+
    '<button data-act="back" class="round exitPhoto" aria-label="退出相机">'+icon('close')+'</button>'+
    '<section class="shooter">'+
    '<div class="camSliders"><label>视角<input id="lens" type="range" min="18" max="94" value="'+f+'"></label><label>曝光<input id="exposure" type="range" min="-50" max="60" value="'+exp+'"></label><label>倾角<input id="roll" type="range" min="-35" max="35" value="'+roll+'"></label></div>'+
    '<div class="shotMain"><button data-act="capture" id="capture" aria-label="拍照"><i></i></button><span>空格　拍摄</span></div>'+
    '<aside><nav class="filters">'+filmNames.map((v,i)=>action('film:'+i,v,i===grade?'sel':'')).join('')+'</nav><p>WASD 移动　Q / E 升降　V 写真　Tab 棚拍</p></aside></section><div id="photoReview" hidden></div>';
    cls($('gridLines'),'on',grid);rig.refresh(markDirty);
    const p=$('spaceCam');
    const sliders=()=>{
       f=+$('lens').value;exp=+$('exposure').value;roll=+$('roll').value;dirty=true
    };
    all('.camSliders input').forEach(o=>o.oninput=sliders);
    p.onpointerdown=e=>{
      if(ready)return;e.preventDefault();p.setPointerCapture(e.pointerId);
      pointer.set(e.pointerId,{x:e.clientX,y:e.clientY})
    };
    p.onpointermove=e=>{
       const t=pointer.get(e.pointerId);if(!t||ready)return;
       let dx=e.clientX-t.x,dy=e.clientY-t.y;
       if(pointer.size===1){
         let scene={position,yaw,pitch};
         if(rig.drag(scene,dx,dy,f)){
            yaw=scene.yaw;pitch=scene.pitch
         }else{
            yaw+=dx*.00323*(f/54)*g.book.save.settings.sensitivity;
            pitch=cap(pitch-dy*.0035*(f/54),-1.542,1.542)
         }
       }else if(pointer.size>1){
         let u=Array.from(pointer.values()).find(v=>v!==t);
         let before=hypot(u.x-t.x,u.y-t.y),after=hypot(u.x-e.clientX,u.y-e.clientY);
         const pan=f*(rig.mode?.000059:.00058);
         if(rig.mode&&(abs(dx)+abs(dy)>2)){rig.leaveOrbit();sync()}
         position.x-=cos(yaw)*dx*pan;position.z-=sin(yaw)*dx*pan;position.y+=dy*pan;constrain();
         f=cap(f+(before-after)*.19,18,94);$('lens').value=f
       }
       t.x=e.clientX;t.y=e.clientY;dirty=true
    };
    p.onpointerup=p.onlostpointercapture=p.onpointercancel=e=>pointer.delete(e.pointerId);
    p.onwheel=e=>{e.preventDefault();f=cap(f+e.deltaY*.051,18,94);$('lens').value=f;dirty=true};
    p.oncontextmenu=e=>e.preventDefault()
 }
 function align(invoked=true){
   rig.normal();position.copy(previous.pos);hide=false;
   pitch=previous.angles.x;yaw=-previous.angles.y;roll=previous.angles.z*180/PI;f=previous.fov;
   if(print){
      const {group,pose,width}=print;
      let k=group.position,d=width*(cam.aspect<.8?1.242:1.041),m=-width*.132;
      position.set(k.x+d*pose.nx+m*pose.tx,k.y+.072*width,k.z+d*pose.nz+m*pose.tz);
      const dx=k.x-position.x,dz=k.z-position.z;
      yaw=Math.atan2(dx,-dz);pitch=Math.atan2(k.y-position.y,hypot(dx,dz));
      f=cap(Math.atan(width*.561/(d*Math.min(1,cam.aspect)))*360/PI,22,94);roll=0
   }else if(subject?.kind==='magnolia'){
      if(invoked){
         const view=arrange(subject,cam,position,g);
         yaw=view.yaw;pitch=view.pitch;f=view.f;roll=0;hide=true
      }
   }else if(subject&&invoked){
      let q=subject.subject;
      const alt=[11,16,4.6,3.11,11,9.6,6.7,3.34,3.19,5.1,4.52,4.6,5.1,5.53][subject.index]||3.3;
      position.set(subject.x,alt,subject.z);
      let dx=q.x-position.x,dz=q.z-position.z;
      yaw=Math.atan2(dx,-dz);pitch=Math.atan2(q.y-position.y,hypot(dx,dz));
      f=[58,78,62,59,74,70,66,68,62,64,57,64,67,63][subject.index]||59;
      f=cap(f+(cam.aspect<1?17:0),20,94);roll=0;
      hide=true
   }
   origin.copy(position);
   if($('lens')){$('lens').value=f;$('roll').value=roll}
   dirty=true
 }
 function draw(){
   document.body.classList.add('inPhoto');
   print=g.gallery.items[api.data?.print]||null;
   if(print)g.gallery.show({i:print.v.i,progress:1});
   if(g.d.step?.paint)g.d.step.paint.art.root.visible=false;
   subject=print||g.yun?.s?null:byCorner(g,g.d.closestPhoto());
   valid=false;
   previous={pos:cam.position.clone(),angles:cam.rotation.clone(),fov:cam.fov,filter:g.visual.grade,exposure:g.visual.compensate,
      trails:g.fly.effects.trails.map(o=>o.visible),marker:g.fly.effects.socket.visible,group:g.fly.effects.group.visible,
      energy:g.U.fEnergy.value,scan:g.U.fScan.value.clone(),wrist:g.onFoot&&g.angleMode===4&&cam.userData.wrist};
   const speech=g.d.visitors.marker;
   if(speech){previous.chat=speech.visible;speech.visible=false}
   exp=0;grade=previous.filter;ready=false;snap=null;hide=false;pointer.clear();dirty=true;
   g.U.fScan.value.w=-1;g.U.fEnergy.value=0;
   rig.start();align(!subject?.manual);compose();update(0,true)
 }
 function refresh(){
   const el=$('shotSubject');
   if(!subject){el.hidden=true;return}
   let q=subject.subject;
   framePoint.set(q.x,q.y,q.z).project(cam);
   let dx=q.x-cam.position.x,dy=q.y-cam.position.y,dz=q.z-cam.position.z;
   valid=abs(framePoint.x)<.75&&abs(framePoint.y)<.61&&framePoint.z>0&&framePoint.z<1;
   if(valid&&g.world.solids.some(o=>!o.pole&&!o.anchorOnly&&intersect(o,cam.position,dx,dy,dz,-.08)<.525))valid=false;
   if(subject.kind==='magnolia'){
      cls(el,'streetProof',true);
      valid=seeStreet(g,subject,cam,el,valid,rig.layout);return
   }
   cls(el,'ok',valid);
   html(el,icon(valid?'check':'aim')+subject.name+'　'+(valid?'构图就绪':'让地标进入取景框'))
 }
 function picture(){
   if(ready)return;
   if(subject&&!valid&&g.d.job?.kind==='photo'){api.toast('没有拍到指定地标，点「地标」试试。');return}
   update(0,true);
   const take=valid?subject:null,w=take?.name||(print?'飞檐绘卷 · '+print.v.name:district(g.p));
   const cv=g.renderer.domElement;
   let image,output=rig.pixels,scaled=false;
   const priorSize=g.renderer.getSize(new T.Vector2()),priorRatio=g.renderer.getPixelRatio();
   try{
      if(output&&max(cv.width,cv.height)<output){
         // Capture at the requested physical resolution, independent of
         // the current device scale and frame-rate compensation.
         let scale=output/max(priorSize.x,priorSize.y);
         g.renderer.setDrawingBufferSize(Math.round(priorSize.x*scale),Math.round(priorSize.y*scale),1);
         scaled=true;g.renderPhoto()
      }
      image=rig.layout?panorama(g,rig.layout,stampOn,g.book.save.stats.shots+1):stamp(cv,w,g.book.save.stats.shots+1,'07',stampOn)
   }finally{if(scaled)g.renderer.setDrawingBufferSize(priorSize.x,priorSize.y,priorRatio)}
   snap={image,name:w+(rig.layout?'·'+layouts[rig.layout]:''),spot:take,valid:!!take};ready=true;
   g.sound.fx('camera',.92);g.controls().vibrate(.18,.2);
   const review=$('photoReview');review.hidden=false;
   review.innerHTML='<header><span>'+icon('camera')+'　'+w+'</span><em>'+(take?.kind==='magnolia'?take.gold?'头版照片':'玉兰街拍':take?'收藏为明信片':rig.label+'拍摄')+'　'+image.width+' × '+image.height+'</em></header><div class="preview"></div><nav>'+
    action('retake','重拍','btn')+action('wallStill',icon('star')+'上银幕','btn printToWall')+action('savePhoto',icon('download')+' 保存 PNG','btn')+btn('accept',take?.kind==='magnolia'?'收进影集':take?'收录并返回':'返回游戏','main')+'</nav>';
   one('.preview',review).appendChild(image);
   g.keys.clear()
 }
 function accept(){
   if(!snap)return;
   let file=snap;
   if(file.spot?.kind==='magnolia'){
      const o=file.spot,s=g.book.save,held=s.magnolias.includes(o.index),gold=s.frontPage.includes(o.index);
      const ok=saveCut(g,file);
      api.close();g.d.shot(o,true);g.book.persist();
      api.show('streetAlbum',{index:o.index,received:(held?0:168)+(o.gold&&!gold?107:0),local:!ok});
      return
   }
   if(file.spot){
      let c=document.createElement('canvas'),ratio=file.image.width/file.image.height;
      c.width=Math.min(533,Math.round(474*ratio));c.height=Math.round(c.width/ratio);
      let b=c.getContext('2d');b.imageSmoothingQuality='high';b.drawImage(file.image,0,0,c.width,c.height);
      let ok=g.book.poster(file.spot.index,c.toDataURL('image/jpeg',.78));
      if(!ok)g.toast('照片暂存于本次游戏，可导出存档保留。')
   }
   api.close();g.d.shot(file.spot,file.valid);g.book.persist()
 }
 function constrain(){
   axis.copy(position).sub(origin).clampLength(0,72);position.copy(origin).add(axis);
   position.y=cap(position.y,.55,g.yun?.s?564:262);position.x=cap(position.x,MINX-18,MAXX+18);position.z=cap(position.z,MINZ-18,MAXZ+18)
 }
 function update(dt,force=false){
   if(ready)return true;
   let px=+g.down('d')- +g.down('a'),py=+g.down('e')- +g.down('q'),pz=+g.down('w')- +g.down('s');
   if(px||py||pz){
      if(rig.mode){rig.leaveOrbit();sync()}
      let amount=dt*(g.down('shift')?23:f<40?1.6:6.14);
      position.x+=amount*(cos(yaw)*px+sin(yaw)*pz);position.z+=amount*(sin(yaw)*px-cos(yaw)*pz);position.y+=amount*py;
      constrain();dirty=true
   }
   if(!force&&!dirty)return true;
   dirty=false;
   const inside=!g.onFoot&&g.angleMode===1&&position.distanceTo(previous.pos)<.38;
   g.visual.seatPhoto=inside&&!hide;
   const atEye=!!previous.wrist&&position.distanceToSquared(previous.pos)<.0001&&!rig.mode;
   g.visual.wristPhoto=atEye&&!hide&&rig.host!==2;
   g.hidePeople(hide||inside);
   // The camera starts at eye level. Once it leaves the helmet, hide the
   // nearby face until the lens clears it, without hiding a companion.
   const nearHead=previous.wrist&&!atEye&&Math.hypot(position.x-g.p.x,position.z-g.p.z)<.59&&
      position.y-g.p.y<2.18&&position.y-g.p.y>-.28;
   if(nearHead)g.ped.visible=false;
   if(rig.host===1)g.duo.root.visible=false;
   if(rig.host===2)g.ped.visible=false;
   g.fly.effects.socket.visible=false;g.fly.effects.group.visible=!hide&&!nearHead&&rig.host!==2&&previous.group;
   g.fly.effects.trails.forEach((o,i)=>o.visible=!hide&&!nearHead&&rig.host!==2&&previous.trails[i]);
   cam.position.copy(position);cam.rotation.set(pitch,-yaw,roll*PI/180,'YXZ');
   cam.fov=f;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   g.visual.grade=grade;g.visual.compensate=exp/100;
   if(previous.wrist)g.fly.effects.redraw(cam,g.visual.wristPhoto?previous.wrist:null);
   rig.apply();g.renderPhoto();refresh();return true
 }
 function sync(){
    if(!$('spaceCam'))return;
    one('.camOpt').innerHTML=buttons();
    one('.photoTop span').textContent=district(g.p)+'　'+seasons[weather.season]+'　'+clockText(weather.hour)+(rig.layout?'　'+layouts[rig.layout]:'');
    $('lens').value=f;$('roll').value=roll;
    rig.refresh(markDirty)
 }
 function act(a,b,c){
    if(silver){if(a==='silver07')silver.act(b,c);return}
    switch(a){
       case 'wallStill':if(snap)silver=silverDesk(g,api,{image:unmarked(snap.image),title:snap.name,exit:()=>{
          silver?.hide();silver=null
       }});return;
       case 'capture':picture();break;
       case 'retake':$('photoReview').hidden=true;ready=false;dirty=true;snap=null;g.keys.clear();return;
       case 'accept':accept();return;
       case 'savePhoto':if(snap)snap.image.toBlob(blob=>{if(blob)saveFile(blob,'申城飞索·'+(snap?.name||'明信片')+'.png')});return;
       case 'grid':grid=!grid;cls($('gridLines'),'on',grid);break;
       case 'self':hide=!hide;break;
       case 'homeShot':align(!!subject);break;
       case 'stamp':stampOn=!stampOn;break;
       case 'film':grade=+b;all('.filters button').forEach((el,i)=>cls(el,'sel',grade===i));break;
       default:{
          let v={position,yaw,pitch,f,roll};
          if(rig.act(a,b,v)){
              yaw=v.yaw;pitch=v.pitch;f=v.f;roll=v.roll;
              if(v.visible)hide=false
          }
       }
    }
    sync();
    dirty=true
 }
 function keyboard(k,repeat){
   if(silver){silver.key(k,repeat);return}
   if(repeat)return;
   if(k==='esc'||k==='p'||k==='back')return ready?act('retake'):rig.panel&&k!=='p'?act('studio'):api.close();
   if(k===' '||k==='enter')return ready?accept():picture();
   if(ready)return;
   if(k==='v')act('orbitCam');
   if(k==='j')act('camHost',rig.host+1);
   if(k==='b')act('camPose',rig.pose+1);
   if(k==='g')act('camLayout',rig.layout+1);
   if(k==='t')act('camLight',rig.clock+1);
   if(k==='y')act('camSeason',weather.season+1);
   if(k==='tab')act('studio');
   if(k==='r')act('homeShot');
   if(k==='f')act('film',(grade+1)%filmNames.length);
   if(k==='plus'||k==='minus'){f=cap(f+(k==='plus'?-4:4),18,94);$('lens').value=f;dirty=true}
 }
 function release(){
   silver?.hide();silver=null;
   if(!previous)return;
   if(print){print=null;g.gallery.show(null)}
   if(g.d.step?.paint)g.d.step.paint.art.draw(cam);
   if(g.d.visitors.marker)g.d.visitors.marker.visible=!!previous.chat;
   g.hidePeople(false);rig.reset();g.visual.seatPhoto=g.visual.wristPhoto=false;
   let p=previous;cam.position.copy(p.pos);cam.rotation.copy(p.angles);cam.fov=p.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   g.visual.grade=p.filter;g.visual.compensate=p.exposure;
   if(p.wrist)g.fly.effects.redraw(cam,p.wrist);
   g.fly.effects.socket.visible=p.marker;g.fly.effects.group.visible=p.group;
   g.fly.effects.trails.forEach((o,i)=>o.visible=p.trails[i]);
   g.U.fEnergy.value=p.energy;g.U.fScan.value.copy(p.scan);g.art.layer.visible=true;
   ready=false;snap=null;previous=null;g.clear()
 }
 return {draw,act,key:keyboard,update,release,get spot(){return subject},get valid(){return valid}}
}
