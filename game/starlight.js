import * as T from 'three';
import {starChart,sectors} from './starchart';
import {borrowCity} from './tracking';
import {detector,planetarium} from './optics';
import {starscape,cosmicPrint} from './cosmicprint';
import {fixed,advance,shiftBy,center,shutter,coordinates} from './astrolabe';
import {targetScope} from './orrery';
import {$,one,all,set,cls,action,icon,pad} from './design';
const {round,PI,sin,cos,min,max,atan2,exp,hypot}=Math;
const btn=(id,label,ic='',cl='')=>action('astr:'+id,(ic?icon(ic):'')+'<span>'+label+'</span>','scBtn '+cl);
const ret=(id='list')=>action(id==='back'?id:'astr:'+id,icon('left'),'scReturn','aria-label="返回"');
const letter=(k)=>k>=94?'S':k>=81?'A':k>=65?'B':'C';
const pin=(star)=>'<b class="scOrdinal">'+star.code+'</b>';
const cover=star=>'<div class="scTitle"><small>'+pin(star)+'  /  '+star.kind+'</small><h2>'+star.title+'</h2><span>'+star.sub+'</span></div>';
const origin=new T.Vector3(725,146,-1393);
const aperture=(a,b)=>atan2(sin(b-a),cos(b-a));
export function observations(g,api,data){
 const {cam,weather,renderer,book}=g,s=book.save;
 const {layer}=api,restore=borrowCity(g),draw=detector(renderer),scope=targetScope;
 const count=()=>s.stars.filter(Boolean).length;
 const gold=()=>s.stars.filter(k=>k>=94).length;
 const next=(n=-1)=>{
    for(let j=1;j<=12;j++){
       let b=(n+j)%12;
       if(!s.stars[b])return b
    }
    return (n+1)%12
 };
 let t=0,mode='',current=null,index=data.index??next(),paper=false,print=false;
 let score=0,first=false,bonus=0,moment=0,star=null,scale=1,dir=0;
 let cursors=new Map(),sliding=false,sight=null,tray=null,zoom=null,circle=null;
 let pending=null,best=false,clock=0,printed=false,delay=0,previewRoom=false;
 const prepare=(k,v=index)=>{
   pending=null;mode=k;index=v;data.index=index;star=starChart[index];print=false;
   sliding=false;cursors.clear();paper=false;
   g.clear();layer.className='scope sc'+mode;clock=0;delay=0;
   layer.onpointerdown=null;layer.onwheel=null;
   g.visual.grade=0;weather.live=false;
   scope.active=k==='Atlas';current=null
 };
 function catalog(i=index){
   prepare('Atlas',i);
   let region=star.group,hue=s.planet>=0?starChart[s.planet]:null;
   weather.quick(18.936,0);
   let tabs=sectors.map((name,k)=>{
      let num=s.stars.slice(k*3,k*3+3).filter(Boolean).length;
      return action('astr:sector:'+k,'<i>'+(num===3?icon('check'):pad(k+1))+'</i><span>'+name+'</span>',(region===k?'sel ':'')+(num===3?'cleared':''))
   }).join('');
   let rows=starChart.slice(region*3,region*3+3).map((p,j)=>{
     let n=p.index,b=s.stars[n],live=s.planet===n;
     let title='<div class="scRowPic"><img src="'+starscape(renderer,n)+'" alt="">'+(live?icon('moon'):'')+'</div>'+
        '<div><small>'+pin(p)+'  /  '+p.kind+'</small><h3>'+p.title+'</h3><i>'+p.sub+'</i></div>'+
        (b?'<b class="scMark '+(b>=94?'bright':'')+'"><span>'+letter(b)+'</span><i>'+b+' 分</i></b>':'<em>观测 '+icon('arrow')+'</em>');
     return action('astr:choose:'+n,title,'scRow '+(n===i?'sel main':''))
   }).join('');
   layer.innerHTML='<div class="scScene">'+ret('back')+
     '<div class="scBrand"><span>07　 /　 XINGHE OBSERVATORY</span><h1>星河天文台</h1><p>用望远镜收集星光，把喜欢的一颗挂到申城夜空。</p></div>'+
     '<div class="scWatch">'+icon('moon')+'<div><small>今晚的夜空</small><b>'+(hue?.title||'月亮')+'</b></div>'+
     (hue?btn('night','去看看','eye')+btn('moon','还原','','moonOff'):'')+'</div></div>'+
     '<section class="scBook"><header><h2>观测手册</h2><div><b>'+pad(count())+'</b> / 12 <span>'+icon('star')+' '+gold()+'</span></div></header>'+
     '<div class="scSectors">'+tabs+'</div><div class="scCards">'+rows+'</div>'+
     '<footer><span>第 '+(region+1)+' 卷　 /　幻想星图</span><div>'+btn('prev','上卷','left')+btn('next','下卷','right')+'</div></footer></section>';
   let items=all('.scRow',layer);
   items.forEach((el,k)=>{
      const choose=()=>{
         for(let e of items)cls(e,'sel',el===e);
         data.index=index=region*3+k;star=starChart[index]
      };
      el.onfocus=choose;el.onpointerenter=e=>{if(e.pointerType==='mouse')choose()}
   });
   tick(0)
 }
 function observe(i=index){
   prepare('Observe',i);
   current=fixed(i);
   layer.innerHTML='<div id="scSight" aria-label="拖动星体，双指缩放">'+
     '<div id="scGrid"><div class="scOrbit"></div><i class="scX"></i><i class="scY"></i><b class="scTarget"></b></div>'+
     '<div id="scLocator"><i></i><i></i><i></i><i></i></div></div>'+
     '<header class="scTop">'+ret()+cover(star)+'<div class="scResets">'+btn('reset','重置','repeat')+btn('auto','自动跟踪','aim')+'</div></header>'+
     '<div id="scDeck"><section class="scReadout"><small id="scCoord"></small><b id="scNote"></b><div class="scEdge"><i></i><em></em></div></section>'+
       '<div class="scLens"><label for="scMm">倍率 <span id="scZoom"></span> <i>目标 100×</i></label><div>'+btn('minus','缩小','minus')+
       '<input id="scMm" aria-label="倍率" min="42" max="158" step=".2" type="range">'+btn('plus','放大','plus')+'</div></div>'+
       action('astr:shoot',icon('camera')+'<b>快门</b>','scTrigger','aria-label="按快门"')+'</div>'+
     '<div class="scLegend">拖动星体或用 WASD 对准　·　滚轮或 Q / E 调倍率　·　空格拍照　·　T 跟踪</div>';
   sight=$('scSight');zoom=$('scMm');circle=$('scLocator');tray=$('scDeck');
   const reset=()=>{if(current)current.auto=false};
   zoom.onpointerdown=()=>{sliding=true;reset()};
   zoom.onlostpointercapture=zoom.onpointercancel=zoom.onpointerup=()=>sliding=false;
   zoom.oninput=()=>{reset();shiftBy(current,0,0,zoom.value*.01-current.magnify);read()};
   sight.onpointerdown=e=>{
      e.preventDefault();sight.setPointerCapture(e.pointerId);reset();
      cursors.set(e.pointerId,[e.clientX,e.clientY])
   };
   sight.onpointermove=e=>{
      let v=cursors.get(e.pointerId);
      if(!v||mode!=='Observe')return;
      let dx=e.clientX-v[0],dy=e.clientY-v[1];
      if(cursors.size===1)shiftBy(current,dx/scale,-dy/scale,0);
      else{
        let other=Array.from(cursors.values()).find(o=>o!==v);
        let a=v[0]-other[0],b=v[1]-other[1];
        let f=hypot(a+dx,b+dy)/max(1,hypot(a,b));
        shiftBy(current,0,0,current.magnify*(f-1))
      }
      v[0]=e.clientX;v[1]=e.clientY;read()
   };
   sight.onlostpointercapture=sight.onpointercancel=sight.onpointerup=e=>cursors.delete(e.pointerId);
   sight.onwheel=e=>{
      e.preventDefault();reset();shiftBy(current,0,0,-max(-.137,min(.137,e.deltaY*.00119)));read()
   };
   // Sample at press time. Keep the DOM target alive until click so the
   // release cannot start a second exposure on a newly displayed control.
   const trigger=one('.scTrigger',layer);
   trigger.onpointerdown=e=>{if(e.button===0)pending=current.ready?{...current}:null};
   trigger.onpointercancel=()=>pending=null;
   tick(0)
 }
 function read(){
   const r=current,{x,y,d,z}=center(r);
   circle.style.transform='translate(-50%,-50%) translate('+x*scale+'px,'+-y*scale+'px)';
   cls(layer,'tracking',r.auto);cls(layer,'aligned',d<.055);cls(layer,'locked',r.ready);
   set('scCoord',coordinates(r));set('scZoom',round(r.magnify*100)+'×');
   if(!sliding)zoom.value=r.magnify*100;
   const on=r.step==='lock';
   const tip=on?'光针进金区时，按快门'+(r.auto?'  ·  已跟踪':''):r.auto?'正在跟踪，等光针停稳':d>.056?'把四角标记拖到十字中心':z>.09?'调整到 100× 倍率':r.steady>.3?'稳住镜头…':'准备曝光…';
   set('scNote',tip);set(one('[data-act="astr:auto"] span',layer),r.auto?'取消跟踪':'自动跟踪');
   tray.style.setProperty('--position',100*((1-cos(2*PI*(r.phase+.0)))*.5)+'%');
   tray.style.setProperty('--steer',100*r.steady+'%');
   cls(tray,'metering',on);cls(tray,'stellar',on&&r.quality>=94)
 }
 function shoot(sample=current){
   if(mode!=='Observe')return;
   if(!sample.ready){api.toast('居中后调到 100×，也可以开启自动跟踪。',1.6);return}
   let n=shutter(sample);if(!n)return;
   let before=s.stars[index];
   moment=sample.t;first=!before;score=n;bonus=0;best=n>before;
   if(n>=before){
      s.stars[index]=n;s.moments[index]=moment;
      bonus=(first?210:0)+(n>=94&&before<94?95:0);
      if(bonus)book.reward(bonus,first?65:18);
      g.d.unlock();g.d.syncMarkers();book.persist();
      if(s.planet===index)planetarium(renderer,s)
   }
   g.sound.fx('camera',.85);g.controls()?.vibrate(.16,.31);
   review(false)
 }
 function review(fromShelf=true){
   if(fromShelf){score=s.stars[index];moment=s.moments[index];first=false;best=false;bonus=0}
   prepare('Print');printed=fromShelf;
   let status=fromShelf?'馆藏底片':first?'首次记录':best?'刷新记录':'本次观测';
   print=false;
   layer.innerHTML='<div class="scGrade"><header class="scTop">'+ret()+cover(star)+
     '<div class="scResets">'+btn('peek','纯净','eye')+btn('export','保存图片','download')+'</div></header>'+
     '<article class="scPanel"><div class="scLog"><div class="scStamp">'+letter(score)+'</div><div><small>'+status+'　/　'+score+' 分'+(bonus?'　+'+bonus+' 金币':'')+'</small><p>'+star.text+'</p></div></div>'+
       '<div class="scTools">'+btn('again','重拍','repeat')+
       btn('pin',s.planet===index?'已挂上 · 查看':'挂上夜空','moon','main')+btn('up','下一颗','right')+'</div></article>'+
       '<div id="scSave" hidden>'+btn('close','返回','left')+btn('raw',paper?'不加题字':'加题字',paper?'eye':'check')+
       btn('save','横屏  2560 × 1440','download','main')+btn('poster','竖屏  1440 × 2560','download')+'</div></div>'+
       action('astr:peek',icon('eye'),'scPeek','aria-label="显示界面"');
   if(!fromShelf){delay=.318;layer.classList.add('scLit')}
   tick(0)
 }
 function mount(k,preview=true){
   s.planet=k;planetarium(renderer,s);g.d.unlock();g.d.syncMarkers();book.persist();
   if(k<0){g.sound.fx('ding',.51);catalog();api.toast('已还原月亮');return}
   if(preview){g.sound.fx('ding',.65);night(true)}
 }
 function night(fromPrint=false){
   if(s.planet<0)return;
   previewRoom=fromPrint;
   prepare('Night',s.planet);
   weather.quick(20.44,0);
   layer.innerHTML='<div class="scGrade"><header class="scTop">'+ret('return')+cover(star)+'<div class="scResets">'+btn('peek','纯净','eye')+'</div></header>'+
     '<div class="scPreview"><div><h3>'+icon('check')+' 已挂上夜空</h3><p>晴夜，往西北方看。回到天文台可随时还原月亮。</p></div>'+
     '<div class="scTools">'+btn('list','手册','book')+btn('world','回到原处','left')+btn('jump','飞越浦江','wing','main')+'</div></div></div>'+
     action('astr:peek',icon('eye'),'scPeek','aria-label="显示界面"');
   tick(0)
 }
 function depart(){
   api.go(()=>{
      let a=-1.087;
      g.d.openWorld('port',{x:56,y:67,z:543,a,name:'星河夜航 · '+star.title});
      weather.quick(20.44,0);weather.live=false;
      Object.assign(g.p,{air:true,vx:28.91*sin(a),vz:-28.91*cos(a),vy:-2.114,speed:28.91,gliding:true});
      g.snap();g.gaze(.398,3.76);g.sound.fx('wings',.71)
   })
 }
 function exitPreview(){
    if(layer.classList.contains('scClear')){layer.classList.remove('scClear');return}
    if(print){act('close');return}
    if(mode==='Atlas'){api.back();return}
    if(mode==='Night'&&previewRoom){review(printed);return}
    catalog()
 }
 function act(b,c){
    if(b==='list'){catalog();return}
    if(b==='return'){exitPreview();return}
    if(b==='peek'){layer.classList.toggle('scClear');return}
    if(mode==='Atlas'){
       if(b==='sector'||b==='next'||b==='prev'){
          let j=b==='sector'?+c:(star.group+(b==='next'?1:3))%4;
          let base=j*3;
          let unseen=s.stars.slice(base,base+3).findIndex(k=>!k);
          catalog(base+max(0,unseen))
       }
       if(b==='moon')mount(-1);
       if(b==='night')night(false);
       if(b==='choose'){index=+c;if(s.stars[index])review();else observe()}
    }else if(mode==='Observe'){
       if(b==='auto'){current.auto=!current.auto;read()}
       if(b==='plus'||b==='minus'){current.auto=false;shiftBy(current,0,0,b==='plus'?.07:-.07);read()}
       if(b==='reset')observe();
       if(b==='shoot'){shoot(pending||current);pending=null}
    }else if(mode==='Print'){
       if(b==='again')observe();
       if(b==='up')observe(next(index));
       if(b==='pin')mount(index);
       if(b==='export'||b==='close'){
          print=b==='export';$('scSave').hidden=!print;cls(layer,'scSaving',print)
       }
       if(b==='raw'){
          paper=!paper;
          one('[data-act="astr:raw"]').innerHTML=icon(paper?'eye':'check')+'<span>'+(paper?'不加题字':'加题字')+'</span>'
       }
       if(b==='save'||b==='poster'){
          try{cosmicPrint(g,index,moment,paper,b==='poster');api.toast('已生成 PNG，查看浏览器下载记录')}
          catch{api.toast('当前设备无法导出这张照片')}
       }
    }else if(mode==='Night'){
       if(b==='world')api.close();
       if(b==='jump')depart()
    }
 }
 function key(k,repeat){
    if(k==='5'){if(!repeat)api.back();return true}
    if(k==='esc'||k==='back'){if(!repeat)exitPreview();return true}
    if(k==='h'&&(mode==='Night'||mode==='Print')){if(!repeat)act('peek');return true}
    if(layer.classList.contains('scClear')){
       if(!repeat&&['enter',' ','f'].includes(k))exitPreview();return true
    }
    if(mode==='Observe'){
       if(!repeat&&(k==='f'||k==='t'))act('auto');
       if(!repeat&&k==='r')observe();
       if(!repeat&&['enter',' '].includes(k))shoot();
       return true
    }
    if(mode==='Atlas'&&(k==='prev'||k==='next')){if(!repeat)act(k);return true}
    if(mode==='Print'&&!print){
       if(k==='r'){if(!repeat)observe();return true}
       if(k==='p'){if(!repeat)act('export');return true}
       if(delay>0&&[' ','enter'].includes(k))return true
    }
    if(!repeat&&mode==='Atlas'&&(k==='enter'||k===' ')&&!layer.contains(document.activeElement)){act('choose',index);return true}
    return false
 }
 function renderCity(){
    let vertical=cam.aspect<.95,slim=cam.aspect<1.28;
    if(mode==='Atlas'){
       let {bearing,alt}=star;
       scope.open=min(.98,.24+t*.41);
       scope.bearing+=aperture(scope.bearing,(180-bearing)*PI/180)*dir;
       scope.angle+=((alt*PI/180)-scope.angle)*dir;
       let peek=s.settings.soften?0:sin(t*.081);
       cam.position.set(642.1+2.4*peek,155.81,-1367.11+12*peek);
       cam.fov=vertical?66:slim?56:49;
       let ar=vertical?0:Math.min(2.42,cam.aspect)*.187;
       cam.lookAt(740,vertical?110:142.74,-1395+ar*87);
       cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
       g.playback(17.67+t,origin)
    }else{
       cam.position.set(22,53,516);
       cam.lookAt(-191,vertical?111:90,vertical?404:378);
       cam.fov=vertical?78:60;
       cam.updateProjectionMatrix();cam.updateMatrixWorld(true);g.playback(3.81+clock)
    }
 }
 function tick(dt){
    t+=dt;clock+=dt;dir=1-exp(-dt*2.141);scale=min(innerWidth,innerHeight);
    if(mode==='Observe'&&current){
       let move=k=>g.keys.has(k)?1:0,r=current,lock=r.step;
       let dx=move('d')-move('a'),dy=move('w')-move('s');
       let dz=max(move('e'),move('plus'),move('next'))-max(move('q'),move('minus'),move('prev'));
       let speed=move('shift')?.13:.365;
       if(dx||dy||dz){
         r.auto=false;shiftBy(r,dx*dt*speed,dy*dt*speed,dz*dt*speed*1.85)
       }
       if(!api.alert)advance(r,dt,!!(cursors.size||sliding));
       if(lock!=='lock'&&r.step==='lock'){g.sound.fx('ding',.431);g.controls()?.vibrate(.118,.16)}
       let {x,y}=center(r);
       read();draw(index,r.t,star.span/r.magnify,x,y)
    }else if(mode==='Print'){
       draw(index,moment);delay=max(0,delay-dt)
    }else renderCity();
    return true
 }
 function hide(){
   scope.active=false;cursors.clear();layer.onwheel=null;
   if(sight)sight.onwheel=null;
   g.clear();restore();sight=tray=circle=zoom=null
 }
 scope.open=.33;scope.angle=.67;scope.bearing=-.985;
 catalog();
 return {act,key,hide,tick,game:{pause(){cursors.clear();sliding=false;g.clear()}},
    get s(){return current},get mode(){return mode},get score(){return score}}
}
