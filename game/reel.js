import {chaseWind} from './retake';
import {playFlight} from './silver';
import {printMovie,movieCameras} from './cinereview';
import {tracking,cams as flightCameras} from './tracking';
import {$,one,all,set,cls,action,ibtn,icon,html,cap,style,pad,saveFile} from './design';
const {min,round,floor}=Math;
const fog=[['原时刻'],['黄昏',18.53,0],['晴昼',11.91,0],['雨夜',21.37,.892],['破晓',5.77,.086],['薄暮',19.24,0]];
const tempo=[.25,.5,1,1.5,2];
const clock=t=>pad(floor(t/60))+':'+pad(floor(t%60))+'.'+pad(floor((t*100+.0001)%100));
const codec=()=>{
  if(typeof MediaRecorder==='undefined')return;
  for(let mime of ['video/mp4;codecs=avc1.42E01F','video/webm;codecs=vp9','video/webm;codecs=vp8','video/mp4','video/webm']){
     if(MediaRecorder.isTypeSupported(mime))return mime
  }
};
export function reel(g,api,data){
   const {name,tape,quick=false,event,movie=false,instant,opponent}=data;
   const recent=event?.kind==='rewind';
   const flower=event?.kind==='petal';
   const cams=movie?movieCameras:flower?[...flightCameras,'双人追拍']:recent?[...flightCameras,'仰角擦肩']:flightCameras;
   let film=movie?tape:playFlight(tape);
   if(!film){api.toast('未找到可用的飞行记录');return {tick(){return true}}}
   const {layer}=api,span=film.span,rig=movie?printMovie(g,tape):tracking(g,film,tape,event),speed=tempo;
   let pos=0,lastDraw=-1,lock=false,open=true,hidden=false,dirty=true,cloud=0,rate=2,current=0;
   let start=null,record=null,out=null,filename='';
   let edit=false,loop=false,begin=0,end=span;
   const selected=()=>begin>0||end<span;
   const minCut=min(.434,span);
   const limit=()=>record||loop?end:span;
   const cue=()=>loop?begin:0;
   const canvas=g.renderer.domElement;
   const mime=canvas.captureStream&&codec(),stem='申城飞索·'+name.replace(/[^a-zA-Z0-9\u3400-\u9fff·]/g,'').slice(0,20);
   const btns=(n,k,t,c)=>action('take:'+n,icon(k)+'<span>'+t+'</span>','clipBtn '+(c||''));
   const trim=(kind,word,tag)=>action('take:'+kind,'<label>'+word+'</label><b>'+tag+'</b>','cutKey');
   const cuts='<div id="trimBox" hidden>'+ibtn('take:before','left','前一帧 Z')+
          trim('in','设起点','I')+trim('out','设终点','O')+trim('loop','循环','L')+
          ibtn('take:reset','repeat','全片 R')+ibtn('take:after','right','后一帧 X')+'</div>';
   layer.innerHTML='<div id="reelStage"></div><div id="splice"><header><div class="reelStamp"><label>'+icon(movie?'camera':'wing')+(opponent||(movie?'追光片场':recent?'回风镜':quick?'本次飞行':'个人最佳'))+'</label><strong id="takeName"></strong></div><div class="cutTools">'+
     (recent?btns('wind','flag','变成风线','cutRace'):'')+btns('sun','sun','原时刻')+btns('hide','eye','隐藏')+btns('still','camera','抓拍')+
     (mime?btns('movie','download','导出影片','getMovie'):'')+ibtn('take:exit','close','返回')+'</div></header>'+
     '<div class="recordMemo" hidden></div><footer>'+cuts+'<div class="takeV"><div><small>SHANGHAI &nbsp; / &nbsp; 07</small><b id="takeCam"></b></div>'+btns('trim','tape','剪辑','trimOp')+'<div><span id="takeVel"></span> km/h <small id="takeCount"></small></div></div>'+
     '<div id="cuts"><div id="trimLeft"></div><div id="trimRight"></div><div id="gMarks">'+film.marks.slice(0,flower?undefined:-1).map((x,i)=>'<i style="left:'+x/span*100+'%" title="第 '+(i+1)+' 道门"></i>').join('')+'</div><input type="range" id="reelTime" min="0" max="'+span+'" step=".001" value="0" aria-label="飞行时间"></div>'+
     '<div class="scrub"><div>'+ibtn('take:play','pause','播放或暂停')+ibtn('take:last','left','上一道门')+ibtn('take:next','right','下一道门')+'<b id="headAt"></b><span> / '+clock(span)+'</span></div>'+
     '<div>'+action('take:tempo','1×','clipBtn')+btns('cam','repeat',cams[0])+'</div></div>'+
     '<small id="hintFilm">拖动画面环顾　·　滚轮变焦　·　方向键跳到光门　·　空格暂停　·　V 运镜　·　H 隐藏　·　P 抓拍</small></footer></div>';
   if(recent){
      set('hintFilm','左右选动作　·　V 运镜　·　Q 速度　·　E 光线　·　B 剪辑　·　I 起点　·　O 终点　·　F 变成风线');
      for(const [key,word] of [['last','上个动作'],['next','下个动作'],['wind','变成风线 F']]){
         const el=one('[data-act="take:'+key+'"]');el.title=word;el.setAttribute('aria-label',word)
      }
      all('#gMarks i').forEach((el,i)=>{
         const cue=tape.cuts[i];el.title=cue.name;
         el.style.background=cue.level>=4?'#ffe275':cue.level>1?'#5affdf':'#f6fbff'
      })
   }
   if(movie){
      set('hintFilm','拖动画面环顾　·　滚轮变焦　·　方向键跳到动作　·　空格暂停　·　V 运镜　·　Q 速度　·　P 抓拍');
      $('reelTime').setAttribute('aria-label','回放进度');
      for(let [a,k] of [['last','上一个动作'],['next','下一个动作']]){
         const el=one('[data-act="take:'+a+'"]');el.title=k;el.setAttribute('aria-label',k)
      }
      all('#gMarks i').forEach((el,i)=>el.title='动作 '+(i+1))
   }
   if(flower){
      set('hintFilm','拖动环顾　·　左右选跳　·　空格暂停　·　V 运镜　·　8 双人追拍　·　Q 速度　·　P 抓拍');
      for(let [a,k] of [['last','上一跳'],['next','下一跳']]){
         const el=one('[data-act="take:'+a+'"]');el.title=k;el.setAttribute('aria-label',k)
      }
      all('#gMarks i').forEach((el,i)=>{
         el.title='第 '+(i+1)+' 跃';
         if(tape.beats)el.style.background=tape.beats[i][2]&2?'#fff89b':'#ff6473'
      })
   }
   set('takeName',name);
   const panel=$('splice'),stage=$('reelStage'),input=$('reelTime'),memo=one('.recordMemo',panel);
   const field=k=>one('[data-act="take:'+k+'"]');
   const clockAt=$('headAt');
   function sync(){
      html(field('play'),icon(lock?pos>=limit()?'repeat':'play':'pause'));
      $('trimBox').hidden=!edit||!!record;
      cls(panel,'trimming',edit||selected());cls(field('trim'),'chosen',edit);
      cls(field('loop'),'chosen',loop);
      set(one('b',field('in')),clock(begin));set(one('b',field('out')),clock(end));
      set(one('b',field('loop')),loop?'开':'关');
      set(one('span',field('trim')),selected()?((end-begin)/speed[rate]).toFixed(1)+' 秒':edit?'收起':'剪辑');
      style($('cuts'),'intro',begin/span*100+'%');style($('cuts'),'outro',(1-end/span)*100+'%');
      set(field('tempo'),speed[rate]+'×');
      set(one('span',field('sun')),fog[cloud][0]);
      set(one('span',field('cam')),cams[current]);
      panel.hidden=hidden;
      if(mime){
         set(one('span',field('movie')),record?'结束录制':out?'下载影片':selected()?'导出片段':'导出影片');
         cls(panel,'capturing',!!record);
         memo.hidden=!record;
         if(record)set(memo,'● 正在录制无声画面，请保持窗口在前台')
      }
      dirty=true
   }
   function pause(v){lock=!!v;sync()}
   function jump(t){
      if(record)return;
      pos=cap(t,0,span);pause(true);paint(true)
   }
   function step(dir){
      if(dir>0)jump(film.marks.find(x=>x>pos+.054)??span);
      else jump(film.marks.filter(x=>x<pos-.078).pop()||0)
   }
   function snapshot(){
      paint(true);const label=stem+'·'+round(pos*1000)+'ms.png';
      canvas.toBlob(b=>{if(b)saveFile(b,label);else api.toast('画面保存失败，请重试')},'image/png');
      g.sound.fx('camera',.76)
   }
   function endRecording(save){
      if(!record)return;
      let take=record;record=null;take.save=save;
      if(take.device.state!=='inactive')take.device.stop();
      for(let t of take.stream.getTracks())t.stop();
      sync()
   }
   function exportMovie(){
      if(record){endRecording(true);return}
      if(out){saveFile(out,filename+(mime.includes('mp4')?'.mp4':'.webm'));out=null;sync();return}
      if(!mime)return;
      let stream;
      try{
        stream=canvas.captureStream(30);
        let device=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:11200000});
        let pieces=[],take=record={device,stream,pieces,save:false};
        device.ondataavailable=e=>{if(e.data?.size>0)pieces.push(e.data)};
        device.onstop=()=>{
            if(!take.save||!open)return;
            if(pieces.length){
               out=new Blob(pieces,{type:mime.split(';')[0]});
               api.toast('录制完成，点「下载影片」保存',4.4)
            }else api.toast('浏览器无法录制。仍可使用抓拍保存图片。');
            sync()
        };
        device.onerror=()=>{if(open){endRecording(false);api.toast('浏览器中断了录制，请用抓拍保存画面。')}};
        filename=stem+(selected()?'·'+round(begin*1000)+'-'+round(end*1000)+'ms':'');
        pos=begin;pause(false);paint(true);device.start(700);
      }catch{
        if(stream)for(let t of stream.getTracks())t.stop();record=null;sync();
        api.toast('当前浏览器不支持录制，仍可抓拍。')
      }
   }
   function switchCam(k){
      current=k%cams.length;
      rig.view(current);sync()
   }
   function act(k){
      if(k==='exit'){if(record){endRecording(false);api.toast('已取消录制');return}api.back();return}
      if(k==='movie'){exportMovie();return}
      if(k==='hide'){hidden=!hidden;sync();return}
      if(k==='still'){snapshot();return}
      if(k==='cam'){switchCam(current+1);return}
      if(k==='sun'){
        cloud=(cloud+1)%fog.length;
        let [,h,r]=fog[cloud];
        g.weather.quick(h??tape.hour,r??tape.rain);sync();return
      }
      if(record)return;
      if(k==='wind'&&recent){
         if(g.lineTrace.active){api.toast('按 O 完成正在录制的航线，再来回风镜。');return}
         const slot=g.book.save.lines.indexOf(null);
         if(slot<0){api.toast('已存满 12 条航线，请先在风线工坊腾出一格。');return}
         pause(true);
         const source=chaseWind(g.world.near,film,tape,begin,end,g.weather);
         if(!source){api.toast('请选长一点的片段。两条街以上，才放得下两道光门。',3.7);return}
         data.lastClip={pos,begin,end,current,rate,cloud,edit,loop};
         api.push('editline',{slot,source,fromSky:true,rewind:true});return
      }
      if(k==='trim'){edit=!edit;pause(true);return}
      if(k==='in'||k==='out'){
         edit=true;
         if(k==='in'){begin=cap(pos,0,span-minCut);if(end<begin+minCut)end=span}
         else{end=cap(pos,minCut,span);if(begin>end-minCut)begin=0}
         pause(true);return
      }
      if(k==='loop'){loop=!loop;edit=true;if(loop&&(pos>=end||pos<begin))pos=begin;pause(false);return}
      if(k==='reset'){begin=0;end=span;loop=false;sync();return}
      if(k==='before'||k==='after'){edit=true;jump(pos+(k==='after'?1:-1)/30);return}
      if(k==='tempo'){rate=(rate+1)%speed.length;sync()}
      if(k==='last')step(-1);
      if(k==='next')step(1);
      if(k==='play'){
         if(pos>=limit()||pos<cue()){pos=cue();pause(false)}else pause(!lock)
      }
   }
   function key(k,repeat){
      if(k==='esc'||k==='back'){
         if(hidden)act('hide');else act('exit');return true
      }
      if(k==='minus'||k==='plus'){rig.zoom(k==='minus'?1.09:.918);dirty=true;return true}
      if(k==='z'||k==='x'){act(k==='x'?'after':'before');return true}
      if(repeat)return true;
      if(['1','2','3','4','5','6','7','8'].includes(k)&&+k<=cams.length)switchCam(+k-1);
      const map={b:'trim',l:'loop',i:'in',o:'out',r:'reset',' ':'play',enter:'play',a:'last',d:'next',h:'hide',p:'still',v:'cam',q:'tempo',e:'sun',prev:'last',next:'next'};
      if(k==='f'&&recent)act('wind');
      if(map[k])act(map[k]);
      return true
   }
   function paint(force=false){
      if(!force&&!dirty&&pos===lastDraw)return;
      const {p,k,bloom}=rig.frame(pos);dirty=false;lastDraw=pos;
      if(!hidden){
        input.value=pos;style($('cuts'),'played',pos/span*100+'%');
        set(clockAt,clock(pos));set('takeCam',bloom?(innerWidth>915?cams[k]+'　/　':'')+bloom.line:cams[k]);set('takeVel',round(Math.abs(p.speed)*3.6));
        if(recent){
           let index=film.marks.filter(t=>t<=pos+.001).length-1,hit=tape.cuts[index];
           const show=hit&&pos-film.marks[index]<1.63;
           set('takeCount',tape.cuts.length?pad(Math.min(index+1,tape.cuts.length))+' / '+pad(tape.cuts.length):'自由飞行');
           set('takeName',show?hit.name:name)
        }else set('takeCount',pad(film.marks.filter(m=>m<=pos+.0003).length)+' / '+pad(film.marks.length))
      }
   }
   function tick(dt){
      if(!open)return true;
      if(!lock){
         const until=limit();
         pos=min(until,pos+dt*speed[rate]);
         if(pos>=until){
            if(loop&&!record){pos=begin;paint(true)}
            else{pause(true);paint(true);if(record)endRecording(true)}
            return true
         }
      }
      if(lastW!==innerWidth||lastH!==innerHeight){lastW=innerWidth;lastH=innerHeight;dirty=true}
      paint();return true
   }
   let lastW=0,lastH=0;
   input.oninput=()=>jump(+input.value);
   stage.onpointerdown=e=>{
      e.preventDefault();start={id:e.pointerId,x:e.clientX,y:e.clientY,path:0};stage.setPointerCapture(start.id)
   };
   stage.onpointermove=e=>{
      if(start?.id!==e.pointerId)return;
      let dx=e.clientX-start.x,dy=e.clientY-start.y;
      start.path+=Math.abs(dx)+Math.abs(dy);
      if(dx||dy){rig.drag(dx*5.24/innerWidth,dy*2.41/innerHeight);dirty=true}
      start.x=e.clientX;start.y=e.clientY
   };
   stage.onpointerup=e=>{
      if(start?.id!==e.pointerId)return;
      if(start.path<4)act(hidden?'hide':'play');
      start=null
   };
   stage.onpointercancel=()=>{start=null};
   stage.onwheel=e=>{e.preventDefault();rig.zoom(Math.exp(e.deltaY*.00137));dirty=true};
   stage.ondblclick=()=>switchCam(current);
   function hide(){
      if(!open)return;open=false;out=null;
      if(record)endRecording(false);
      rig.hide()
   }
   function chill(){
      if(record){endRecording(false);api.toast('离开窗口，录制已中止')}
      pause(true)
   }
   if(Number.isFinite(instant)&&event?.kind==='petal'){
      current=3;rig.view(current);rate=1;pos=begin=cap(instant-.713,0,span-minCut);
      end=cap(instant+1.01,begin+minCut,span);
      loop=true;edit=true
   }
   if(recent&&data.lastClip){
      ({pos,begin,end,current,rate,cloud,edit,loop}=data.lastClip);
      rig.view(current);lock=true;
      if(cloud)g.weather.quick(fog[cloud][1],fog[cloud][2])
   }
   sync();paint(true);
   return {act,key,tick,hide,game:{pause:chill},seek:jump,get trim(){return [begin,end,loop]},get time(){return pos},get playing(){return !lock},get capturing(){return !!record},get bytes(){return out?.size||0}}
}
