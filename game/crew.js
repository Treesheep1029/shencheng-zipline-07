import * as T from 'three';
import {cast} from './story';
import {borrowCity} from './tracking';
import {person} from './people';
import {themes} from './flightwear';
import {$,action,bars,face,html,ibtn,icon,len,set} from './design';

const {PI,sin,cos,exp,abs}=Math;
const stations=['晚霞','夜色','晴昼'];
const shows=[
 ['A QI','飞燕速递员','“过了钟楼，下一阵风就是我们的。”'],
 ['BAI LU','午夜电台主播','“听得见吗？今天我在云层上直播。”']
];
const cache=new WeakMap();
function stand(g){
 let saved=cache.get(g);
 if(saved)return saved;
 const stage=new T.Group(),people=[person(0),person(0,1)];
 g.scene.add(stage);stage.add(...people);stage.visible=false;
 saved={stage,people};cache.set(g,saved);
 return saved
}

export function crew(g,api,s){
 const {layer}=api,{cam}=g,save=g.book.save,restore=borrowCity(g);
 const {stage,people}=stand(g),still=save.settings.soften,fromTitle=!g.active;
 const fixed=g.duo.inStory(),later=!!g.d.run;
 let sel=s.lead??save.lead,paired=s.paired??save.paired,sky=s.sky??0,zoom=false;
 let now=0,transition=+sel,start=still?1:0,lens=0,phase=0;
 let caret=new T.Vector3(),rotation=0,angle=0,pointer=null;
 const origin=new T.Vector3(16.4,30.064,457.45);
 const here=fromTitle?'开始漫游':'确认换班';
 const who=i=>action('twin:pick:'+i,face(i)+'<div><b>'+cast[i].name+'</b><small>'+shows[i][1]+'</small></div>'+icon('check'),'twCard','id="twC'+i+'"');
 const main=action('twin:'+(fromTitle?'play':'apply'),'<span>'+here+'</span>'+icon('right'),'twGo main');
 html(layer,'<div id="twView"></div><header class="twBar"><div><span>FM 107.7</span>'+bars(15)+'<b>ON LOCATION</b></div>'+
    '<aside>'+action('twin:closet',icon('hanger')+'衣橱','twLight twDress','title="海派衣橱"')+action('twin:light','','twLight','id="twLight" title="更换光线 · G"')+ibtn('twin:zoom','camera','切换景别 · V')+
    ibtn('twin:close','close','返回 · Esc')+'</aside></header>'+
    '<div id="twTarget"><span></span><i></i></div><section class="twMenu"><header><small>07　/　FIELD CREW</small><h1>夜班搭档</h1></header>'+
    '<article><div><h2 id="twName"></h2><small id="twLatin"></small></div><p id="twQuote"></p></article>'+
    '<nav>'+who(0)+who(1)+'</nav>'+
    action('twin:together',icon('wing')+'<span>结伴漫游<small id="twTeam"></small></span><i></i>','twPair','id="twPair"')+
    '<p id="twInfo"></p>'+action('twin:game',icon('radio')+'<b>双声道</b><span>双人协作　/　24 关</span>'+icon('arrow'),'twDuet')+
    '<footer>'+(fromTitle?action('twin:apply','只保存','twStay'):'')+main+'</footer>'+
    '</section><aside class="twCaption">'+icon('location')+'外滩　/　飞燕速递天台</aside>'+
    '<div class="twKeys"><kbd>A</kbd><kbd>D</kbd> 选人　 <kbd>F</kbd> 结伴　 <kbd>T</kbd> 双声道　 <kbd>Enter</kbd> 确定</div>');
 stage.visible=true;
 function lighting(){
    const h=[17.72,21.7,14.32][sky];
    g.weather.quick(h,0);g.weather.live=false;g.weather.damp=sky===1?.51:.16;
    html('twLight',icon(sky===1?'moon':'sun')+stations[sky]);s.sky=sky
 }
 function sync(){
    s.lead=sel;s.paired=paired;
    layer.style.setProperty('--tw',cast[sel].color);
    for(let i=0;i<2;i++){
       const u=people[i].userData,k=sel===i?save.theme:0;
       u.outfit(save.wardrobe.worn[i]);
       if(u.theme!==k){u.paint(themes[k]);u.theme=k}
       $('twC'+i).setAttribute('aria-pressed',String(i===sel))
    }
    set('twName',cast[sel].name);set('twLatin',shows[sel][0]+'　/　'+cast[sel].marker);
    set('twQuote',shows[sel][2]);set('twTeam',paired?'与'+cast[1-sel].name+'同行　·　'+len(save.stats.duetAir)+' 同飞':'单人出发');
    $('twPair').setAttribute('aria-pressed',String(paired));
    set('twInfo',fixed?'这段剧情由阿七出场。选择会在返回漫游后生效。':later?'本场挑战继续使用原角色，返回漫游后换班。':paired?'步行和飞索时搭档会跟随。按逗号键或点头像换人。':'按逗号键可在漫游中随时换人，主线与飞索课由阿七出场。');
    set($('twTarget').firstChild,cast[sel].name)
 }
 function act(k,v){
    if(k==='close')return api.back();
    if(k==='closet')return api.push('closet',{role:sel});
    if(k==='game')return api.push('stereo');
    if(k==='light'){sky=(sky+1)%3;lighting();return}
    if(k==='zoom'){zoom=!zoom;return}
    if(k==='apply'||k==='play'){
       g.duo.sign(sel,paired);
       if(k==='play'){api.close();g.d.openWorld('roof')}
       else {
         api.back();
         api.toast((later?'漫游出场　':'已出场　')+cast[sel].name+(paired?'　·　结伴漫游':''),1.82)
       }
       return
    }
    if(k==='pick'){if(sel===+v){zoom=!zoom;return}sel=+v;phase=.3;angle=0}
    if(k==='together')paired=!paired;
    sync();g.sound.fx('dingring',.29)
 }
 // Pan, small turns and a portrait lens. Keep the entire interaction in the
 // existing WebGL context so the same shaders draw the faces and the skyline.
 const view=$('twView');
 view.onpointerdown=e=>{
    pointer={i:e.pointerId,x:e.clientX,a:angle};view.setPointerCapture(e.pointerId)
 };
 view.onpointermove=e=>{
    if(pointer?.i!==e.pointerId)return;
    angle=pointer.a+(e.clientX-pointer.x)*4/innerWidth
 };
 view.onpointerup=e=>{
    if(pointer?.i!==e.pointerId)return;
    if(abs(e.clientX-pointer.x)<5){
       const dest=innerWidth/(innerHeight||1)<.96?.5:.686;
       const i=e.clientX<innerWidth*dest?0:1;act('pick',i)
    }
    pointer=null
 };
 view.onpointercancel=()=>{pointer=null};
 function key(k,repeat){
    if(!repeat){
       if(k==='esc'||k==='back'||k==='crew')act('close');
       else if(['a','d','swap','prev','next'].includes(k))act('pick',1-sel);
       else if(['f',' ','w','s'].includes(k))act('together');
       else if(k==='t')act('game');
       else if(k==='closet'||k==='m')act('closet');
       else if(k==='e'||k==='v')act('zoom');
       else if(k==='g'||k==='p')act('light');
       else if(k==='enter')act(fromTitle?'play':'apply')
    }
    return true
 }
 function tick(dt){
    now+=dt;start=Math.min(1,start+dt*1.3);
    phase=Math.max(0,phase-dt);
    transition+=(sel-transition)*(still?1:1-exp(-dt*9.76));
    lens+=(+zoom-lens)*(still?1:1-exp(-dt*7.31));
    rotation+=(angle-rotation)*(still?1:1-exp(-dt*15.2));
    const aspect=cam.aspect,portrait=aspect<.96;
    const t=still?41.71:41.71+now;
    const open=(1-start)**3;
    let a=-.676-.178*open+.027*cos(t*.31);
    const c=cos(a),sn=sin(a),k=2*transition-1;
    const span=.572+.033*lens;
    let fy=portrait?Math.max(3.55,2.554/aspect):Math.max(2.73,4.19/aspect);
    fy*=1-.47*lens;
    const center=portrait?.301:.502;
    const height=.965+.32*lens;
    cam.fov=(portrait?46.31:42.43)-lens*6.61;
    const dist=fy/(2*Math.tan(cam.fov*PI/360))+.33*open;
    const tan=Math.tan(cam.fov*PI/360),bias=portrait?.236:.084;
    const x=(portrait?0:-.186)*fy*aspect+k*(.08+.466*lens);
    cam.position.set(origin.x-sn*dist+c*x,origin.y+height+bias+.09*open,origin.z+c*dist+sn*x);
    cam.rotation.set(-Math.atan2(bias,dist)-Math.atan((1-2*center)*tan),-a,0,'YXZ');cam.updateProjectionMatrix();
    for(let i=0;i<2;i++){
       let actor=people[i],side=i?1:-1,lead=i?transition:1-transition;
       let px=side*span,pz=.1-.38*lead;
       actor.position.set(origin.x+c*px+sn*pz,origin.y,origin.z+sn*px-c*pz);
       actor.rotation.y=PI-a+side*.126+rotation*lead;
       actor.userData.pose(i?(sel?'call':'fold'):(sel?'fold':'salute'),t+i*.57)
    }
    g.playback(t,origin);
    caret.copy(people[sel].position);caret.y+=(sel?1.816:1.901)+(save.wardrobe.worn[sel].hat===6?.334:.06);caret.project(cam);
    const tag=$('twTarget');
    tag.hidden=lens>.158||caret.y>.925||phase>.06||caret.x>.51&&caret.y>.708;
    if(!tag.hidden){
      tag.style.left=(caret.x+1)*50+'%';tag.style.top=(1-caret.y)*50+'%'
    }
    return true
 }
 function hide(){stage.visible=false;restore();layer.style.removeProperty('--tw')}
 lighting();sync();tick(0);
 return {act,key,tick,hide,get selected(){return sel},get pair(){return paired}}
}
