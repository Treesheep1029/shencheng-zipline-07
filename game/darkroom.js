import {borrowCity} from './tracking';
import {plates,tones,daylight,paperSuits,stampName,plateCount} from './almanac';
import {clockText} from './sky';
import {paperbird} from './paperbird';
import {stars} from './negatives';
import {prepare,resetShot,birdAt,advanceFrame,steerHint,slide,lens,help,lockFrame} from './finder';
import {$,one,all,set,cls,html,action,btn,ibtn,icon,cap,pad,saveFile} from './design';
const {max,min,abs,exp,round,hypot,PI,ceil}=Math,ar=16/9;
const pct=n=>(n*100).toFixed(3)+'%';
const point=(el,x,y)=>{el.style.left=pct(x);el.style.top=pct(y)};
const glassBtn=(id,ic,label,extra='')=>action('dark:'+id,icon(ic)+'<span>'+label+'</span>','drBtn '+extra);
function scaler(label,id,low,high,shortcut){
   return '<label class="drScale" for="'+id+'"><span>'+label+' <i>'+shortcut+'</i><b id="'+id+'Value"></b></span><input id="'+id+'" type="range" min="'+low+'" max="'+high+'" step=".1"></label>'
}
export function darkroom(g,api,data){
 const {weather,cam,renderer,book}=g,save=book.save,restore=borrowCity(g);
 const {layer}=api,frame=renderer.domElement;
 let plate,s,actor,visible=true,aim,targets,focus,pointers=new Map();
 let filmW=0,filmH=0,dirty=true,mark=0,elapsed=0,preview=null,mode='',stampMode=false;
 let dragSlider=false,resultTime=-1e4,before=0,first=false,rank=0,bonus=0,lastW=0,lastH=0;
 const label=()=>plate.term+' · '+plate.name;
 function ready(id,view=false){
    g.clear();pointers.clear();dragSlider=false;
    actor?.dispose();plate=plates[id];data.id=id;data.book.plate=id;
    actor=paperbird(g.scene,plate);g.reflectors();
    s=prepare(plate);before=save.folio[id];
    weather.season=plate.season;weather.quick(plate.eye[6],plate.eye[7]);weather.live=false;
    g.visual.grade=0;cam.position.set(...plate.eye.slice(0,3));
    elapsed=0;preview=null;dirty=true;stampMode=false;first=false;bonus=0;
    document.body.classList.add('finding');
    layer.style.setProperty('--tint',tones[plate.season]);
    let dots=s.points.map((p,i)=>'<i class="drGoal shape'+i+'" style="left:'+pct(p.u)+';top:'+pct(p.v)+'"></i><b class="drKnot shape'+i+'"></b>').join('');
    layer.innerHTML='<div id="drStage" aria-label="拖动取景">'+
       '<div class="drReticles">'+dots+'</div><div id="drCircle">'+icon('wing')+'<i></i></div>'+
       '<div id="drMsg" class="hide"><b></b></div></div>'+
       '<header class="drBar"><div class="drBrand">'+ibtn('back','left','回到照相馆')+'<strong><b>'+plate.term+'</b>'+plate.name+'</strong></div>'+
       '<span>'+icon('pin')+plate.place+'<i> / </i>'+clockText(plate.eye[6])+'</span>'+
       '<div class="drTools">'+glassBtn('reset','repeat','重来 R')+glassBtn('aid','aim','辅助 T')+'</div></header>'+
       '<footer id="drControl"><div class="drReadout"><b><i id="drPart"></i><span id="drIntent"></span></b><span id="drTip"></span><div class="drLine"><i></i></div></div>'+
       '<div class="drDials">'+(plate.zoom?scaler('焦距','drMm',12,38,'Q / E'):'')+(plate.tilt?scaler('水平','drTilt',-21,21,'Z / X'):'')+'</div>'+
       '<div id="drGauge"><span id="drCall"></span><div class="drTrack"><i></i></div></div>'+
       '<div class="drTrigger">'+action('dark:snap',icon('camera'),'drShot','aria-label="按下快门"')+'<span>空格</span></div></footer>'+
       '<section id="drSheet" hidden></section>';
    aim=$('drStage');targets=all('.drKnot',aim);focus=all('.drGoal',aim);
    for(let r of all('.drScale input')){
       r.oninput=()=>{
          lens(s,+$('drMm').value,+$('drTilt')?.value||0);
          dirty=true;readout()
       };
       r.onpointerdown=()=>dragSlider=true;
       r.onlostpointercapture=r.onpointercancel=r.onpointerup=()=>dragSlider=false;
       r.onchange=()=>dragSlider=false
    }
    aim.onpointerdown=e=>{
       e.preventDefault();if(s.stage!=='focus')return;
       aim.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])
    };
    aim.onpointermove=e=>{
       let xy=pointers.get(e.pointerId);
       if(!xy||s.stage!=='focus')return;
       const dx=e.clientX-xy[0],dy=e.clientY-xy[1];
       if(pointers.size===1)slide(s,dx/filmH,dy/filmH);
       else{
          let other=Array.from(pointers.values()).find(v=>v!==xy);
          let a=xy[0]-other[0],b=xy[1]-other[1];
          lens(s,s.mm*hypot(a+dx,b+dy)/max(1,hypot(a,b)),s.roll)
       }
       xy[0]=e.clientX;xy[1]=e.clientY;dirty=true;readout()
    };
    aim.onpointercancel=aim.onpointerup=aim.onlostpointercapture=e=>pointers.delete(e.pointerId);
    aim.ondblclick=()=>{if(s.stage==='fly')fire()};
    aim.onwheel=e=>{
       e.preventDefault();
       if(s.stage!=='focus')return;
       if(e.shiftKey)lens(s,s.mm,s.roll+.032*e.deltaY);
       else lens(s,s.mm*exp(-.00094*e.deltaY));
       dirty=true;readout()
    };
    one('.drShot').onpointerdown=e=>{if(e.button===0){e.preventDefault();fire();resultTime=performance.now()}};
    resize();readout();tick(0);
    if(view&&before){
       lockFrame(s);
       s.phase=save.exposures[id]/10000;s.assist=false;
       review(before,true)
    }
 }
 function resize(){
    lastW=innerWidth;lastH=innerHeight;
    filmW=min(lastH*ar,lastW);filmH=filmW/ar;
    document.body.style.setProperty('--filmW',filmW+'px');document.body.style.setProperty('--filmH',filmH+'px');
    renderer.setSize(max(192,round(filmW)),max(108,round(filmH)),false);
    cam.aspect=ar;cam.updateProjectionMatrix();dirty=true;
    layer.style.setProperty('--goal',max(13,filmH*s.tolerance*2)+'px')
 }
 function readout(){
    const fly=s.stage==='fly';
    cls(layer,'paperFlying',fly);cls(layer,'steady',s.composed);
    set('drPart',fly?'02':'01');
    set('drIntent',fly?'拍到纸燕':s.composed?'构图就绪':steerHint(s));
    if(!fly){
       let msg=steerHint(s);
       set('drTip',s.composed?'保持不动，正在锁定…':msg==='调平画面'?'拖动水平滑杆，让取景框保持水平。':msg.includes('镜头')?'调节焦距，让三个白点之间的距离和金框一致。':'拖动或 WASD，把白点移入金框。');
       let range=$('drMm'),tilt=$('drTilt');
       if(range){range.value=s.mm;set('drMmValue',s.mm.toFixed(1)+' mm')}
       if(tilt){tilt.value=s.roll;set('drTiltValue',(s.roll>=0?'+':'')+s.roll.toFixed(1)+'°')}
       one('.drLine i').style.width=pct(s.composed?1:cap(1-s.error*2.9,.035,.965));
       for(let [i,p] of s.points.entries()){
          let x=cap(p.x,.015,.985),y=cap(p.y,.142,.832);
          point(targets[i],x,y);
          cls(focus[i],'done',p.d<=s.tolerance);
          cls(targets[i],'done',p.d<=s.tolerance)
       }
    }else{
       one('.drLine i').style.width='100%';
       set('drTip',s.assist?'辅助开启，纸燕会在邮戳里等你。':'金线与刻针重合时按快门。错过可等下一圈。');
       point($('drCircle'),plate.lx,plate.ly)
    }
    one('[data-act="dark:aid"]').disabled=!!s.assist;
    cls(one('.drShot'),'muted',!fly&&!s.composed)
 }


 function ping(title,seconds=.8){
    const msg=$('drMsg');set(one('b',msg),title);mark=seconds;cls(msg,'hide',false)
 }
 function paint(){
    cam.position.set(plate.eye[0],plate.eye[1],plate.eye[2]);
    cam.aspect=ar;cam.fov=s.fov;cam.quaternion.copy(s.rotation);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    if(s.stage==='fly')actor.fly(cam,s,s.phase);
    else actor.root.visible=false;
    g.playback(plate.eye[8]);
    dirty=false
 }
 function tick(dt){
    if(!visible)return true;
    if(lastW!==innerWidth||lastH!==innerHeight)resize();
    if(s.stage==='review')return true;
    if(mark>0&&(mark-=dt)<=0)cls($('drMsg'),'hide',true);
    elapsed+=dt;
    let last=s.stage;
    const hold=k=>g.keys.has(k);
    let editing=!!(pointers.size||dragSlider);
    if(s.stage==='focus'){
       let slow=hold('shift')?.41:1,step=dt*slow;
       let x=+hold('d')- +hold('a'),y=+hold('s')- +hold('w');
       let zoom=+hold('e')+ +hold('plus')- +hold('q')- +hold('minus');
       let r=+hold('x')+ +hold('next')- +hold('z')- +hold('prev');
       if(x||y||zoom||r){
          slide(s,x*step*.398,y*step*.398);
          lens(s,s.mm+zoom*step*11.04,s.roll+r*step*32);
          dirty=editing=true;readout()
       }
    }
    advanceFrame(s,dt,editing);
    if(s.stage!==last){
       g.sound.fx('ding',.436);g.controls()?.vibrate(.102,.12);
       pointers.clear();dragSlider=false;mark=0;cls($('drMsg'),'hide',true);readout()
    }
    if(s.stage==='fly'){
       let p=birdAt(s);
       one('.drTrack i').style.left=pct(cap(.5+p.delta/(s.spread*4.55)));
       set('drCall',p.stars===3?'金印时刻':p.mark?'现在拍！':s.assist?'等纸燕停下':'下一次　'+p.time.toFixed(1)+' s');
       cls(layer,'litMark',p.mark);cls(layer,'goldHit',p.stars===3);
       dirty=true
    }
    if(dirty)paint();
    return true
 }
 function print(){
    const ratio=renderer.getPixelRatio();
    let copy=document.createElement('canvas');
    let w=2048,h=1152;
    copy.width=w;copy.height=h;
    const b=copy.getContext('2d');
    try{
       renderer.setSize(ceil(w/ratio),ceil(h/ratio),false);
       paint();b.drawImage(frame,0,0,w,h)
    }finally{resize()}
    let grad=b.createLinearGradient(0,902,0,h);grad.addColorStop(0,'#09183c00');grad.addColorStop(1,'#0a10369e');
    b.fillStyle=grad;b.fillRect(0,902,w,h-902);
    b.fillStyle='#cc3b39';b.beginPath();b.roundRect(63,977,68,122,5);b.fill();
    b.fillStyle='#fff6e4';b.lineWidth=3;b.strokeStyle='#fff4d1';b.stroke();
    b.font='900 42px "Songti SC",serif';b.textAlign='center';b.textBaseline='middle';
    b.fillText(plate.term[0],97,1013);b.fillText(plate.term[1],97,1066);
    b.textAlign='left';b.font='900 51px "PingFang SC",sans-serif';b.fillText(plate.name,167,1016);
    b.fillStyle='#ffeabc';b.font='800 24px "PingFang SC",sans-serif';b.fillText(plate.place+'   /   '+clockText(plate.eye[6])+'   /   岁时照相馆',168,1077);
    b.textAlign='right';b.fillStyle='#fff1d8';b.font='900 32px "PingFang SC",sans-serif';b.fillText('申城飞索 07',1985,1029);
    b.font='800 23px Arial';b.fillStyle=tones[plate.season];b.fillText('N°  '+pad(plate.id+1)+'    /    24',1983,1076);
    return copy
 }
 function nextCard(){
    for(let k=1;k<24;k++)if(!save.folio[(plate.id+k)%24])return (plate.id+k)%24;
    return (plate.id+1)%24
 }
 function review(points,view=false){
    const id=plate.id;mark=0;
    preview=print();
    rank=points;
    if(!view){
       g.sound.fx('camera',.817);g.controls()?.vibrate(.23,.15);g.clear();
       save.stats.shots++;
       first=!before;
       if(points>=before)save.exposures[id]=round(1e4*s.phase);
       save.folio[id]=max(points,before);
       bonus=first?165:points>before?44:0;
       book.reward(bonus,first?69:points>before?16:0);
       g.d.unlock();book.persist();
    }
    const earned=first&&plateCount(save,plate.season)===6;
    s.stage='review';cls(layer,'developed',true);
    const room=$('drSheet');
    room.innerHTML='<div class="drDetails"><div class="drFilm"><header><b>'+icon('camera')+' 岁时照相馆</b><span>'+pad(id+1)+'　/　24</span></header><div class="drNeg"></div></div>'+
      '<article><div class="drEssay"><small>'+plate.term+'　/　'+plate.place+'</small><h2>'+plate.name+'</h2>'+
       '<div class="drAward">'+stars(points)+'<strong>'+points+' 分</strong><b>'+stampName(points)+'</b>'+(bonus?'<span>+'+bonus+' '+icon('coin')+'</span>':'')+'</div>'+
       '<p>'+plate.memory+'</p><em>'+(earned?'解锁外观　'+paperSuits[plate.season]:view?'最佳底片　·　'+points+' 分':'最佳 '+save.folio[id]+' 分　·　'+daylight[plate.season]+'卷 '+plateCount(save,plate.season)+' / 6')+'</em></div>'+
       '<div class="drReviewBtns">'+action('back','回相册','drBtn')+glassBtn('again','repeat','重拍')+glassBtn('save','download','保存 PNG')+btn('dark:next','下一张 · '+plates[nextCard()].term,'main')+'</div></article></div>';
    room.hidden=false;one('.drNeg').appendChild(preview)
 }
 function fire(){
    if(s.stage==='review')return;
    if(s.stage==='focus'){
       if(s.composed){lockFrame(s);readout();tick(0);return}
       ping('先让三个白点进入金框',1.016);return
    }
    const shot=birdAt(s);
    if(!shot.mark){
       ping(shot.delta<0?'还没飞到，再等一下':'错过了，下一圈再拍');return
    }
    review(shot.score)
 }
 function act(a){
    if(a==='save'&&preview){
       preview.toBlob(blob=>{if(blob)saveFile(blob,'岁时照相馆·'+label()+'.png')});return
    }
    if(a==='next'||a==='again'){
       cls(layer,'developed',false);cls(layer,'litMark',false);cls(layer,'goldHit',false);
       ready(a==='next'?nextCard():plate.id);return
    }
    if(s.stage==='review')return;
    if(a==='snap'&&performance.now()-resultTime>400)fire();
    if(a==='reset'){
       pointers.clear();resetShot(s);cls(layer,'litMark',false);cls(layer,'goldHit',false);
       mark=0;cls($('drMsg'),'hide',true);readout();dirty=true
    }
    if(a==='aid'){
       help(s);pointers.clear();readout();dirty=true;tick(0);
       ping('辅助已开　·　印章最高为铜印',1.69)
    }
 }
 function key(k,repeat){
    if(repeat)return true;
    if(k==='esc'||k==='back'||k==='i'){api.back();return true}
    let snap=k===' '||k==='enter'||k==='f';
    if(s.stage==='review'){
       if(snap||k==='d')act('next');if(k==='p')act('save');if(k==='r')act('again')
    }else{
       if(k==='t')act('aid');if(k==='r')act('reset');if(snap)fire()
    }
    return true
 }
 function hide(){
    if(!visible)return;
    visible=false;preview=null;pointers.clear();
    document.body.classList.remove('finding');document.body.style.removeProperty('--filmW');document.body.style.removeProperty('--filmH');
    actor?.dispose();g.reflectors();restore();g.clear();g.resize();
    layer.style.removeProperty('--tint');layer.style.removeProperty('--goal')
 }
 ready(data.id,data.view);
 return {tick,key,act,hide,get state(){return s},get plate(){return plate}}
}
