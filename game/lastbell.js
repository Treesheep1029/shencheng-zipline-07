// 海棠号 · 晚市收摊. The playhead, mechanism, fireworks and camera
// share a clock so pausing a photograph never loses the deck underfoot.
import * as T from 'three';
import {burstCloud} from './skyburst';
import {Batch,random} from './scenery';
import {action,ibtn,one,icon,saveFile,set,cap} from './design';
import {shops} from './rosebook';
const {sin,cos,PI,max,min,abs}=Math;
const duration=21.94;
const ease=k=>k*k*(3-2*k);
const wave=(t,a,b)=>ease(cap((t-a)/(b-a)));
const color=[0xff617e,0xffd899,0x5affcf,0xff7cce];
function festival(root){
   const group=new T.Group();root.add(group);
   const sparks=burstCloud(group,fire=>{
      fire(6.54,0,10.32,-.64,15.91,0xff5773,142,3);
      fire(6.75,0,10.35,-.2,16.31,0xffdf66,94,3);
      for(let j=0;j<7;j++)fire(7.15+j*.536,j%2?-14:16,14,7.69-j*2,12.2,color[j%4],64);
      for(let j=0;j<14;j++){
         let k=j%2?-1:1;
         fire(14.533+j*.532,-31.6+k*(j%3)*9,18+j%4*5,4+k*(22+j%4*12),j%3?28.6:32.82,color[j%4],87,j%4===1?3:0)
      }
   });
   // Folded paper petals. A corona of gold fragments drifts
   // backwards in the slipstream, then brushes past the passenger.
   const b=new Batch();
   for(let side of [1,-1]){
      const q=(x,y,z)=>[x*side,y,z];
      b.face(q(0,-1,0),q(.51,.067,.06),q(.36,.644,.315),q(0,.53,.083),side<0?0xff5474:0xffb294);
      b.face(q(0,-1,.01),q(.049,.064,.04),q(0,.53,.099),null,0xffebbf)
   }
   const base=b.mesh(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
   const count=392,node=new T.Object3D(),mesh=new T.InstancedMesh(base.geometry,base.material,count);
   mesh.frustumCulled=false;group.add(mesh);
   const rng=random(34021),pts=Array.from({length:count},(_,i)=>[rng(),rng(),rng(),rng(),rng()]);
   function draw(t,calm,h){
      group.visible=t>6.154;
      if(!group.visible)return;
      sparks.draw(t,h*.623,calm);
      mesh.count=0;
      for(let i=0;i<(calm?80:count);i++){
         let [u,v,w,p,q]=pts[i];
         let age=t-6.27-u*(i<104?.436:11.49);
         if(age<=0||age>7.16)continue;
         let a=v*PI*2,R=(3+6*w)*(1-Math.exp(-age*2.01));
         let x=R*cos(a)+.36*sin(w*7+age*1.8);
         let y=10.32+R*sin(a)+age*(1.24+q)-.836*age*age;
         let z=age*(2.4+p*2.76)+1.63;
         if(y<.116&&abs(x)<10)continue;
         node.position.set(x,y,z);
         node.rotation.set(age*(.68+q*3),p*5+age*(q+.7),a+p*age*2.82);
         node.scale.setScalar((.081+q*.161)*min(1,age*4,7.16-age));node.updateMatrix();
         mesh.setMatrixAt(mesh.count++,node.matrix)
      }
      mesh.instanceMatrix.needsUpdate=true
   }
   function end(){
      root.remove(group);
      mesh.dispose();group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
   }
   return {draw,end}
}
function lens(t,aspect,calm){
   let narrow=cap((1.125-aspect)*1.641),eye,look,zoom,roll=0;
   if(t<9.569){
      const p=calm?.53:wave(t,0,5.18),q=calm?.62:wave(t,5.231,9.799);
      let z=20.112-p*8.098+q*8.63;
      eye=[(1-p)*2.708-q*3.48,z*(1+narrow*.486),6.851+p*3.593-q*4.736];
      look=[0,.92,9.47+p*.721-q*1.395];zoom=49.3+q*6.2+narrow*16.9;
      roll=calm?0:.0189*sin(t*1.31)
   }else if(t<14.951){
      let p=calm?.36:wave(t,9.081,15.543);
      eye=[-.887+p*1.589,13.539+.421*p-.574*narrow,1.435+.178*p];
      look=[-.277+p*.514,15.721,1.266+.092*p];zoom=40.52+narrow*7.58;
      roll=calm?0:-.037+.069*p
   }else{
      let p=calm?.841:wave(t,14.16,22.38),ratio=1+narrow*.527;
      eye=[(44.536+p*25.57)*ratio,(-49.06-p*13.49)*ratio,9.588+p*12.36];
      look=[1.531,-2.363,3.61];zoom=48.356-p*4.187+narrow*19.731;
      roll=calm?0:.032-.078*p
   }
   return {eye,look,zoom,roll}
}
function subtitle(t){
   if(t<.635)return '';
   if(t<3.526)return '四十年前，最后一班船离岸。';
   if(t<6.487)return '六件小东西，六个人替你保管。';
   if(t<9.255)return '';
   if(t<12.143)return '喂，码头。听得到吗？';
   if(t<14.781)return '收摊啦。';
   if(t<15.662)return '';
   if(t<18.016)return '……听到了。';
   if(t<21.741)return '今天辛苦了，一道回家吧。';
   return ''
}
const btn=(id,txt,cls='')=>action('ringht:'+id,txt,cls);
const small=(id,symbol,title)=>ibtn('ringht:'+id,symbol,title,'bellSmall');

export function ringFilm(g,api){
   const {cam,weather,sound,book,rose:cr,ped}=g,save=book.save,host=api.layer;
   const calm=save.settings.soften,first=!save.rose.finale;
   const start=g.time,prior={...weather},px=g.p;
   const hide=[...g.fly.effects.trails,g.fly.effects.group,g.fly.effects.socket,g.art.layer,g.art.life];
   const visual=hide.map(o=>o.visible),festivalLights=festival(cr.root);
   let t=0,paused=false,ended=false,mute=false,closed=false;
   hide.forEach(o=>o.visible=false);
   weather.live=false;weather.quick(19.364,0);
   sound.startShow('rosebay');
   host.innerHTML='<div class="bellShade"></div><div class="bellCinema"><div class="bellIdentity">'+icon('bloom')+'海棠号 <b>晚市收摊</b></div><div class="bellCtl">'+small('print','camera','保存画面  P')+small('pause','pause','暂停  空格')+btn('skip','跳过 '+icon('next'))+'</div><div class="bellRoll"><p></p><i></i></div><div class="bellPin"></div></div><div class="bellEncore" hidden></div>';
   const cinema=one('.bellCinema',host),end=one('.bellEncore',host),shade=one('.bellShade',host),words=one('.bellRoll p',host),line=one('.bellRoll i',host),part=one('.bellPin',host);
   function picture(){
      g.rewind(start+t);
      cr.stamp(t);
      const v=cr.pose(0,15.71);
      Object.assign(px,{x:v.x,y:v.y+.032,z:v.z,a:v.a});
      g.fly.board(cr.boat,false);
      ped.position.set(px.x,px.y,px.z);ped.rotation.y=-v.a;ped.userData.pose('lastBell',t);
      const {eye,look,zoom,roll}=lens(t,cam.aspect,calm),a=cr.pose(...eye),b=cr.pose(...look);
      cam.position.set(a.x,a.y,a.z);cam.lookAt(b.x,b.y,b.z);cam.rotateZ(roll);
      cam.fov=zoom;cam.updateProjectionMatrix();
      festivalLights.draw(t,calm,g.renderer.domElement.height);
      g.renderPhoto();
      let shadeLevel=max(1-t/.517,calm?0:1-abs(t-9.569)/.241,calm?0:1-abs(t-14.951)/.258,0);
      shade.style.opacity=shadeLevel.toFixed(3);
      set(words,subtitle(t));line.style.transform='scaleX('+cap(t/duration)+')';
      let n=Math.floor((t-1.46)/.649);
      set(part,n>=0&&n<6?shops[n].part:'')
   }
   function chimes(old){
      const note=(sec,id,gain,side=0)=>{if(old<sec&&t>=sec)sound.fx(id,gain,side)};
      for(let i=0;i<6;i++)note(1.88+i*.649,'latch',.52,shops[i].side*.421);
      note(5.268,'wings',.69);note(6.58,'linerbell',1.031);note(7.032,'bell',.77);note(8.025,'fireworks',.38);
      note(15.131,'fireworks',.509,-.326);note(16.8,'linerbell',.729,.369);note(19.173,'fireworks',.461,.521)
   }
   function award(){
      if(!save.rose.finale){save.rose.finale=true;book.reward(1680,760);g.d.unlock()}
   }
   function curtain(){
      if(ended||closed)return;
      let fresh=first&&!save.rose.finale;
      ended=true;t=duration;paused=false;picture();award();sound.pauseShow(false);
      cinema.hidden=true;end.hidden=false;
      end.innerHTML='<article><div class="bellCoin">'+icon('bloom')+'</div><small>海 棠 号　 /　 晚 市 收 摊</small><h1>风里有回音</h1><p>码头的窗子亮起来。<br>一把新伞靠在了船头，伞柄上刻着你的名字。</p><div class="bellReward">'+icon('wing')+'<span><small>'+(fresh?'获赠新飞翼':'珍藏飞翼')+'</small><b>海棠花雨</b></span>'+(fresh?'<strong>＋1,680 '+icon('coin')+'</strong>':'')+'</div><footer>'+btn('fly','撑伞起飞 '+icon('right'),'primary')+btn('leave','回甲板')+btn('repeat','再听一次')+'</footer></article>';
      g.d.savePoint();book.persist()
   }
   function tick(dt){
      if(document.hidden)return true;
      if(!ended&&!paused){
         let last=t;t+=dt;chimes(last);
         if(t>=duration){curtain();return true}
      }
      if(!paused&&!ended||cam.aspect!==prev||g.renderer.domElement.width!==width){
         picture();prev=cam.aspect;width=g.renderer.domElement.width
      }
      return true
   }
   function freeze(value){
      paused=value;sound.pauseShow(paused);
      let b=one('[data-act="ringht:pause"]',cinema);
      b.innerHTML=icon(paused?'play':'pause');b.title=paused?'继续  空格':'暂停  空格';b.setAttribute('aria-label',b.title)
   }
   function act(cmd){
      if(closed)return;
      if(cmd==='print'){
         picture();sound.fx('camera',.619);
         g.renderer.domElement.toBlob(file=>{if(file)saveFile(file,'海棠号·风里有回音.png')});
         return
      }
      if(!ended){
         if(cmd==='skip')curtain();
         else if(cmd==='pause')freeze(!paused);
         return
      }
      if(cmd==='repeat'){
         ended=mute=false;cinema.hidden=false;end.hidden=true;t=0;sound.startShow('rosebay');freeze(false);picture();return
      }
      if(cmd==='fly'){
         api.close();save.theme=20;g.fly.pickTheme(20);
         cr.arrive({x:0,z:-33.28},-.481);
         const a=g.p.a;
         g.fly.boost(sin(a),8.528,-cos(a),38.518);g.fly.input('e');
         g.snap();g.d.savePoint();book.persist();g.toast('海棠花雨　·　按住'+(g.controls().pad?' A ':g.book.save.settings.touch?'「飞索」':'左键')+'接续摆荡',3.146)
      }else if(cmd==='leave')api.close()
   }
   function key(k,repeat){
      if(repeat)return true;
      if(k==='p'){act('print');return true}
      if(ended){
         if(k==='esc'||k==='back'||k==='f'){act('leave');return true}
         if(k==='r'){act('repeat');return true}
         return ['j','m','i','k'].includes(k)
      }
      if(k==='h'){mute=!mute;cinema.hidden=mute}
      if(k===' '||k==='f')act('pause');
      if(['esc','back','enter'].includes(k))act('skip');
      return true
   }
   function close(){
      if(closed)return;
      closed=true;festivalLights.end();cr.stamp(-1);sound.endShow();
      hide.forEach((o,i)=>o.visible=visual[i]);
      Object.assign(weather,prior);ped.userData.walk(0,0,g.time);g.face(px.a);g.snap();
      g.d.savePoint();book.persist()
   }
   let prev=cam.aspect,width=g.renderer.domElement.width;
   picture();
   return {act,key,tick,hide:close,seek(value){if(!ended){freeze(true);t=cap(value,0,duration);picture()}},get time(){return t}}
}
