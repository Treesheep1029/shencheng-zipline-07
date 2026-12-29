import {action,ibtn,icon,pad,one,all,set,cls,cap,saveFile} from './design';
import {postbag,posted} from './windletters';
import {wash} from './tracery';
import {songs} from './playlist';
import {movieSupport,recordPost} from './postrecord';
import {projection,clipAt,styles,grades} from './postroll';

const music=['sunrise','paper','moon','catwalk','off'];
const format=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
const key=(op,k,t,extra='')=>action('cutpost:'+op,icon(k)+'<span>'+t+'</span>','postTool '+extra);
const label=(name,k)=>'<label>'+name+'</label>'+k;
const selection=(id,left,name,right)=>'<div class="postSelect">'+ibtn('cutpost:'+id+'Back','left',left)+'<b id="pc'+id+'">'+name+'</b>'+ibtn('cutpost:'+id,'right',right)+'</div>';
const part=i=>action('cutpost:part:'+i,'<i>'+pad(i+1)+'</i><span>'+postbag[i].info.start+'</span>','postPart','aria-label="第 '+(i+1)+' 幕 '+postbag[i].name+'"');

export function postshow(g,api,data){
   const {layer}=api,{save}=g.book,done=posted(save)===7;
   const edit=data.draft??(data.draft={});
   if(!edit.eye)Object.assign(edit,{eye:Array(7).fill(0),trim:Array(7).fill(0),name:'',music:0,tall:innerWidth<innerHeight,grade:0,words:true,badge:true});
   const q=s=>one(s,layer),qa=s=>all(s,layer);
   const soundtrack=()=>music[edit.music]==='off'?'无声':songs.find(s=>s.id===music[edit.music])?.title||'';
   const header='<header>'+ibtn('cutpost:exit','back','退出放映')+'<h2>银幕那头</h2><span>'+(done?'片尾剪辑':'预告片')+'</span><small>七封风线来信　·　'+posted(save)+' / 7</small><aside>'+
      (done?key('png','camera','存画面'):'')+key('capture','download','导出短片','postExport')+key('download','download','下载短片','postExport')+'</aside></header>';
   const timeline='<div class="postFooter"><div id="pcTimeline">'+key('play','pause','暂停')+'<input type="range" aria-label="影片时间" min="0" max="'+(done?42:16)+'" value="0" step="0.01"><b id="pcClock"></b></div>'+
      '<div class="postParts">'+postbag.map((_,i)=>part(i)).join('')+'</div></div>';
   const tools='<aside class="postControl"><div class="pcScene"><small id="pcTake"></small><h3 id="pcName"></h3></div>'+
      (done?label('当前镜头',selection('eye','上个机位','','下个机位'))+
         '<div class="postSelect pcSteps">'+ibtn('cutpost:earlier','left','起点提前半秒')+'<b id="pcOffset"></b>'+ibtn('cutpost:later','right','起点推后半秒')+'</div>'+
         label('全片调色',selection('grade','上一种调色','','下一种调色')):'<p>飞完七封来信，把整部电影换成自己的飞行。重飞刷新最佳后，对应的镜头也会更新。</p>')+
         label('片中音乐',selection('music','上一首','','下一首'))+
         (done?'<div class="postSwitches">'+key('words','check','字幕')+key('badge','check','片框')+'</div>':'')+
         '<div class="postSwitches">'+key('tall','repeat','画幅')+(done?key('reset','repeat','重置本幕'):'')+'</div>'+
         (done?'<label for="pcSign">片尾署名 · 可选昵称</label><div class="pcSign"><input type="text" id="pcSign" placeholder="七号放映员" maxlength="12" autocomplete="off" spellcheck="false">'+ibtn('cutpost:credits','play','预览片尾')+'</div>':
         key('exit','letter','继续收信','morePost'))+
         '<div id="pcNote" aria-live="polite"></div></aside>';
   layer.innerHTML='<section class="postRoom">'+header+'<div class="postStage"><canvas aria-label="短片预览"></canvas></div>'+timeline+tools+'<div id="pcRecord" hidden></div></section>';
   const canvas=q('canvas'),seek=q('input[type=range]'),stage=q('.postStage'),sign=q('#pcSign');
   const cmd=k=>q('[data-act="cutpost:'+k+'"]');
   const supported=done&&movieSupport(canvas);
   let enabled=g.sound.enabled;
   let t=0,paused=false,open=true,record=null,finalizing=false,output=null,dirty=true,lastFrame=-1,focus=-1,cut=-1,heard=false,change=0;
   const rig=projection(g,canvas,done,edit,soundtrack),{intro,scene,span,outro}=rig.clock;
   const cur=()=>clipAt(rig.clock,t);
   function playTrack(){
      if(heard)g.sound.endShow();
      heard=music[edit.music]!=='off'&&g.sound.startShow(music[edit.music]);
      if(heard){g.sound.seekShow(t);g.sound.pauseShow(paused)}
   }
   function hint(){
      let text='';
      if(done&&!supported)text='这个浏览器可以播放和抓拍，不能录制短片。';
      else if(!heard&&music[edit.music]!=='off')text='当前无声。按 N 开声音，并确认电台和音乐音量已开启。';
      else if(done&&rig.borrowed)text=rig.borrowed+' 幕缺少个人回放，放映时会借用来信镜头。';
      else if(done)text=save.settings.touch?'点画面暂停，点幕号选段。编辑仅供本次放映。':'空格暂停，点幕号选段。编辑仅供本次放映。';
      else text='每一幕都来自游戏里的真实试飞。';
      set(q('#pcNote'),text)
   }
   function update(){
      const i=cur(),item=postbag[i],busy=record||finalizing;
      set(q('#pcName'),item.name);
      set(q('#pcTake'),'第 '+pad(i+1)+' 幕   /   '+(rig.reels[i].best?'我的飞行':'来信镜头'));
      set(q('#pcmusic'),soundtrack());
      if(done){
         set(q('#pceye'),styles[edit.eye[i]]);
         set(q('#pcgrade'),grades[edit.grade]);
         set(q('#pcOffset'),'起点 '+rig.center(i).toFixed(1)+' 秒');
         for(let id of ['words','badge']){
            const b=cmd(id);cls(b,'ticked',edit[id]);b.setAttribute('aria-pressed',String(edit[id]))
         }
      }
      set(one('span',cmd('tall')),edit.tall?'竖屏 9∶16':'横屏 16∶9');
      cls(stage,'tall',edit.tall);cls(q('.postRoom'),'postLive',!!busy);
      const hold=paused&&t>=span;
      const play=cmd('play');play.innerHTML=icon(hold?'repeat':paused?'play':'pause')+'<span>'+(hold?'重播':paused?'继续':'暂停')+'</span>';
      cmd('capture').hidden=!supported||!!output||!!finalizing;
      cmd('download').hidden=!output||!!busy;
      set(one('span',cmd('capture')),busy?'取消录制':'导出短片');
      for(let b of qa('.postControl button,.postControl input,.postFooter button,.postFooter input,header [data-act="cutpost:png"]'))b.disabled=!!busy;
      qa('.postPart').forEach((b,n)=>{cls(b,'on',i===n);b.setAttribute('aria-current',i===n?'true':'false')});
      q('#pcRecord').hidden=!busy;
      if(sign&&document.activeElement!==sign)sign.value=edit.name;
      focus=i;hint()
   }
   function render(){
      const meta=rig.draw(t);lastFrame=t;dirty=false;
      seek.value=t;seek.style.setProperty('--progress',(t/span*100)+'%');
      set(q('#pcClock'),format(t)+' / '+format(span));
      if(focus!==meta.i||cut!==meta.view){update();cut=meta.view}
      if(record){
         const remain=span-t;
         record.mix(Math.min(1,t/.39,remain/1.24));
         set(q('#pcRecord'),finalizing?'正在整理短片…':'●  录制中　'+Math.floor(t/span*100)+'%　·　'+(record.audio?'含游戏配乐':'无声')+'　·　请保持前台')
      }
   }
   function pause(v){
      if(!open)return;
      paused=v;if(heard)g.sound.pauseShow(v);
      update()
   }
   function seekAt(sec,v=true){
      t=cap(sec,0,span);pause(v);
      if(heard)g.sound.seekShow(t);
      dirty=true
   }
   function partAt(i){return intro+cap(i,0,6)*scene+scene*.284}
   function changed(){
      change++;output=null;dirty=true;update()
   }
   function finished(file,ext,audio){
      if(!open)return;
      record=null;finalizing=false;
      if(file){
         output={file,ext};api.toast('已录好'+(audio?'带配乐的':'无声')+'短片，点「下载短片」保存。',4.46)
      }else api.toast('录制未完成，可以继续预览或保存单帧。',3.8);
      pause(true);rig.dimensions();dirty=true
   }
   function cancel(msg){
      if(!record)return;
      record.end(false);record=null;finalizing=false;
      if(!open)return;
      pause(true);rig.dimensions();dirty=true;
      if(msg)api.toast(msg,2.9)
   }
   function start(){
      if(!supported||record)return;
      try{
         t=0;paused=false;rig.dimensions(true);render();playTrack();
         record=recordPost(canvas,heard?g.sound:null,finished);
         update();dirty=true
      }catch{finished()}
   }
   function act(k,n){
      if(k==='exit'){if(record)cancel('已取消录制');else api.back();return}
      if(k==='capture'){if(record)cancel('已取消录制');else start();return}
      if(record||!open)return;
      let i=cur();
      if(k==='play'){
         if(t>=span){seekAt(0,false);if(!heard&&music[edit.music]!=='off')playTrack()}
         else pause(!paused);
         return
      }
      if(k==='part'){seekAt(partAt(+n));return}
      if(k==='credits'){seekAt(span-outro*.87);return}
      if(k==='png'&&done){
         render();canvas.toBlob(b=>{if(b)saveFile(b,'银幕那头·第'+pad(i+1)+'幕.png')},'image/png');return
      }
      if(k==='download'&&output){saveFile(output.file,'申城飞索07·银幕那头.'+output.ext);return}
      const dir=k.endsWith('Back')?-1:1;
      if(k.startsWith('music')){
         edit.music=(edit.music+dir+music.length)%music.length;
         playTrack();changed();return
      }
      if(k==='tall'){edit.tall=!edit.tall;rig.dimensions();changed();return}
      if(!done)return;
      if(k==='words'||k==='badge')edit[k]=!edit[k];
      else if(k.startsWith('grade'))edit.grade=(edit.grade+dir+grades.length)%grades.length;
      else{
         if(k==='reset'){edit.eye[i]=0;edit.trim[i]=0}
         if(k.startsWith('eye'))edit.eye[i]=(edit.eye[i]+dir+styles.length)%styles.length;
         if(k==='earlier'||k==='later')rig.move(i,k==='earlier'?-.5:.5);
         if(t<intro||t>=span-outro)seekAt(partAt(i));else pause(true)
      }
      changed()
   }
   function keypress(k,repeat){
      if(repeat)return k!=='tab';
      if(k==='esc'||k==='back'){act('exit');return true}
      if(record)return true;
      if(k==='enter'&&document.activeElement?.tagName==='BUTTON'&&layer.contains(document.activeElement))return false;
      if(k===' '||k==='enter'){act('play');return true}
      if(/^[1-7]$/.test(k)){act('part',+k-1);return true}
      if(k==='prev'||k==='next'){act('part',cap(cur()+(k==='prev'?-1:1),0,6));return true}
      if(['v','p','b','f','e','q'].includes(k)){act(({v:'eye',p:'png',b:'badge',f:'capture',q:'earlier',e:'later'})[k]);return true}
      return false
   }
   seek.oninput=()=>{if(!record)seekAt(+seek.value)};
   if(sign){
      sign.oninput=()=>{edit.name=wash(sign.value);if(t<span-outro)seekAt(span-outro*.77);changed()};
      sign.onblur=()=>{sign.value=edit.name};
      sign.onkeydown=e=>{if(!e.isComposing&&(e.key==='Enter'||e.key==='Escape')){e.stopPropagation();e.preventDefault();sign.blur()}}
   }
   canvas.onclick=()=>act('play');
   function tick(dt){
      if(!open||finalizing)return true;
      if(enabled!==g.sound.enabled&&!record){
         enabled=g.sound.enabled;playTrack();update()
      }
      if(!paused){
         t=Math.min(t+dt,span);
         if(heard)g.sound.paceShow(t,1);
         if(t>=span){
            render();pause(true);
            if(record){finalizing=true;update();record.end(true)}
            return true
         }
      }
      if(dirty||Math.abs(t-lastFrame)>=.0301)render();
      return true
   }
   function away(){
      if(record)cancel('切换窗口已中止录制。');
      else if(open)pause(true)
   }
   function hide(){
      if(!open)return;open=false;
      if(record)cancel();
      if(heard)g.sound.endShow();
      rig.hide();output=null;canvas.width=canvas.height=1
   }
   function resize(){dirty=true}
   window.addEventListener('resize',resize);
   rig.dimensions();playTrack();update();render();
   return {act,key:keypress,tick,hide(){window.removeEventListener('resize',resize);hide()},game:{pause:away},
      get capturing(){return !!record},get playing(){return !paused},get time(){return t},get revision(){return change},get output(){return output?.file},seek:seekAt}
}
