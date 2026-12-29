import * as T from 'three';
import {nights,current,headline,fieldList,phase,captured,received} from './afterdark';
import {buildRoom} from './soundstage';
import {logbook} from './nightlist';
import {dialogue} from './studioChat';
import {aircut} from './aircut';
import {orderBreakfast} from './breakfast';
import {kitchen} from './skillet';
import {workbench} from './bench';
import {switchboard} from './showpad';
import {songs} from './audio';
import {photos} from './atlas';
import {$,one,all,cls,html,set,key,bars,style,face,pad,len,cap,number,icon,swatch,timer,meter,ext,cost,action,btn,ibtn,saveFile} from './design';
const {PI,abs,atan2,hypot,min,max,cos,sin,exp}=Math;
const delta=t=>atan2(sin(t),cos(t));
export function lounge(g,api,data){
 const index=data.index||0,n=nights[index],{book,sound}=g,s=book.save,profile=s.evenings[index];
 const art=buildRoom(g,index),{cam,k,hero,host,info,nav}=art;
 const layer=api.layer,step=new T.Vector3(),ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0);
 const player={x:info.spawn[0],z:info.spawn[1],a:info.spawn[2],v:0};
 const view={angle:0,zoom:0,target:new T.Vector3(),from:new T.Vector3(),to:new T.Vector3(),live:false,FOV:48,shot:2,at:0,blur:0};
 let t=0,rest=0,fn=null,mode='floor',currentChat=null,cut=null,game=null,look=null,hover=null,turn=null,gesture=null;
 let path=[],site=null,score=0,approaching=null,inactive=0,pick=null,focus=null,level=0,talkAge=0,currentSlot=0,letter=0,hidden=false;
 let currentSong='',box,walk,controls,tags,menu,keys,nudge=0,footfall=0,tapped=false,playing=true,cameraTick=0,logPreview=null;
 let activeTrack=n.song,manual=s.settings.channel!=='auto',needClear=false;
 const glyph=(a,title,ic)=>action('room:'+a,icon(ic)+'<span>'+title+'</span>','loftAction');
 const spotBy=id=>k.sites.find(o=>o.id===id);
 const aSlot=(profile.story.length+profile.visits)%3;
 function progress(cash=0,xp=0){
    if(cash||xp)book.reward(cash,xp);
    book.mark();g.d.syncMarkers();g.d.unlock();book.persist()
 }
 function init(){
   profile.visits++;progress();
   layer.innerHTML='<div class="roomGlass" id="roomTouch"></div><div id="roomGizmos"></div>'+
   '<div class="roomChrome"><header class="roomName"><i>'+icon(n.icon||'radio')+'</i><div><small>'+n.tag+'</small><b>'+n.name+'</b></div></header>'+
   '<nav>'+glyph('notes','手记','book')+glyph('list','去哪里','location')+ibtn('room:camera','eye','改变视角　V')+ibtn('room:exit','close','离开　Esc')+'</nav></div>'+
   '<div class="roomLine"><section id="loftNews"></section><div id="loftHere"></div></div>'+
   '<div id="roomFilm"></div>';
   menu=one('.roomChrome',layer);box=$('roomFilm');walk=$('roomTouch');tags=$('roomGizmos');controls=one('.roomLine',layer);
   style(layer,'cue',n.tone);
   for(let o of k.sites){
      o.button=document.createElement('button');
      o.button.className='touchSpot';o.button.dataset.act='room:spot:'+o.id;
      o.button.innerHTML='<i>'+icon(o.ic)+'</i><b>'+o.label+'</b>';
      tags.append(o.button)
   }
   walk.onpointerdown=e=>{
      walk.setPointerCapture(e.pointerId);gesture={x:e.clientX,y:e.clientY,angle:view.angle,drag:false}
   };
   walk.onpointermove=e=>{
      if(!gesture)return;
      let dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
      if(hypot(dx,dy)>9)gesture.drag=true;
      if(gesture.drag)view.angle=cap(gesture.angle+dx*3/innerWidth,-.826,.826)
   };
   walk.onpointerup=e=>{
      if(gesture&&!gesture.drag&&mode==='floor'){
        ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
        let p=ray.ray.intersectPlane(floor,step);
        if(p)travel(cap(p.x,-5.39,5.39),cap(p.z,-3.89,3.88))
      }
      gesture=null
   };
   walk.onlostpointercapture=()=>{gesture=null};
   walk.onwheel=e=>{e.preventDefault();view.zoom=cap(view.zoom+e.deltaY*.003,-.799,1.31)};
   scene('floor');
   if(data.spot)moveTo(data.spot);
   focusCamera(0,true)
 }
 function help(){
    const text=headline(n,profile);
    html('loftNews','<b>'+icon('book')+text+'</b><span>'+(s.settings.touch?'点图标互动　·　点地面移动　·　拖动转视角':'WASD 移动　 F 互动　 U 手记　 V 视角　·　也可点选图标')+'</span>')
 }
 function scene(modeName){
    sound.stopVoice('panel');
    if(game){game.hide();game=null}
    if(cut){cut.stop();cut=null}
    currentChat=null;
    g.clear();view.live=false;
    if(logPreview){logPreview.stop();logPreview=null}
    mode=modeName;talkAge=0;
    const show=mode==='floor';
    walk.hidden=menu.hidden=controls.hidden=tags.hidden=!show;box.hidden=show;
    html(box,'');box.className=mode==='window'?'windowSeat':mode;
    if(show){path=[];site=null;look=null;approaching=null;help();player.v=0;view.at=t;hover=null}
 }
 function leave(){scene('floor')}
 function end(){api.close()}
 function moveTo(id){
    if(mode!=='floor')leave();
    let spot=spotBy(id.startsWith('chat')?'talk':id);
    if(!spot)return;
    travel(spot.wx,spot.wz,id)
 }
 function travel(x,z,id){
    const route=nav.path(player.x,player.z,x,z);
    if(!route.length){api.toast('这里有家具挡着');return}
    approaching=id||null;path=route;g.clear();nudge=0;view.angle=0;
    if(!s.settings.soften&&view.zoom<-.3)view.zoom=0
 }
 function face(yaw,dt){
   player.a+=delta(yaw-player.a)*(1-exp(-dt*16))
 }
 function stroll(dt){
    let {x,z}=player,ux=0,uz=0;
    let dx=Number(g.down('d'))-Number(g.down('a')),dz=Number(g.down('s'))-Number(g.down('w'));
    let a=view.angle+cap(-player.x*.083,-.312,.312);
    let fastest=g.down('shift')?4.1:2.551;
    let moving=hypot(dx,dz);
    if(moving){
       path=[];approaching=null;
       ux=(cos(a)*dx+sin(a)*dz)/moving;uz=(-sin(a)*dx+cos(a)*dz)/moving;
       nav.walk(player,ux*dt*fastest,uz*dt*fastest)
    }else if(path.length){
       let remaining=dt*(g.down('shift')?4.1:2.92);
       while(remaining>.00001&&path.length){
          let [x1,z1]=path[0],l=hypot(x1-player.x,z1-player.z);
          if(l<=remaining+.002){
             player.x=x1;player.z=z1;remaining-=l;path.shift()
          }else{
             player.x+=(x1-player.x)*remaining/l;player.z+=(z1-player.z)*remaining/l;
             remaining=0
          }
       }
       if(!path.length&&approaching){
          const route=approaching;approaching=null;
          return use(route)
       }
    }
    const moved=hypot(player.x-x,player.z-z);
    player.v=moved/max(.001,dt);
    if(moved>.0002)face(atan2(x-player.x,z-player.z),dt);
    let best=null,near=1.182;
    for(let o of k.sites){
       let d=hypot(player.x-o.wx,player.z-o.wz);
       if(d<near){best=o;near=d}
    }
    site=best;
    if(!moved&&site&&site.id!=='exit')face(atan2(player.x-site.x,player.z-site.z),dt*.39);
    let label=path.length&&approaching?'to '+approaching:site?.id||'';
    if(hover!==label){
       hover=label;
       html('loftHere',path.length&&approaching?glyph('stop','停止走动','pause'):site?action('room:use',icon(site.ic)+'<span>'+site.desc+'</span>'+key('f'),'hereBtn'):'')
    }
 }
 function alertScene(i){
   if(i===-1)k.callTrain?.(t);
   if(i===view.shot)return;
   view.at=t;view.shot=i;view.live=false
 }
 function startDialogue(i){
    scene('chat');currentChat=dialogue(g,box,n,profile,{progress,close:leave,cut:alertScene},i)
 }
 function use(id){
    player.v=0;
    if(id.startsWith('chat')){startDialogue(Number(id.slice(4)));return}
    if(id==='talk'){startDialogue();return}
    if(id==='list'){scene('list');listing();return}
    if(id==='exit'){end();return}
    if((id==='mix'||id==='dish')&&info.studio){
       scene('mix');game=kitchen(g,box,profile,{close:leave,progress},info.studio,id==='dish');return
    }
    if(id==='mix'){
       scene('mix');
       game=(index===1?workbench:switchboard)(g,box,profile,{close:leave,progress});return
    }
    if(id==='inspect'&&info.machine){scene('inspect');inspect(0);return}
    if(id==='workshop'){api.push('garage',{page:'cars',car:9});return}
    if(id==='playback'&&n.id===0){
       if(profile.story.length<3)return;
       scene('air');cut=aircut(g,box,n,profile,{cut:alertScene,progress,close:leave});return
    }
    if(id==='notes'||id==='memory'){
       scene('notes');html(box,logbook(g,index,true));return
    }
    if(id==='rest'&&info.table){
       scene('rest');game=orderBreakfast(g,box,info.table,{close:leave,progress});return
    }
    if(id==='window'||id==='rest'){
       scene(id);view.angle=0;drawMoment();return
    }
    if(id==='radio'){
       scene('radio');listen();return
    }
    if(id==='album'){
       scene('album');letter=0;album()
    }
 }
 function inspect(i){
    let m=info.machine;
    m.display=(i+info.views.length)%info.views.length;
    let [,,fov,head,body]=info.views[m.display];
    view.live=false;
    if(!(profile.collection&(1<<m.display))){
       profile.collection|=1<<m.display;
       if((profile.collection&63)===63){progress(230,73);api.toast('验车完毕　+230 金币')}
       else progress()
    }
    let opt=s.owned.includes(9)?btn('launch:4','驶向船台','main'):btn('room:mix','检修电路');
    html(box,'<div class="bayCamera">'+action('room:toggle',icon(m.spread?'car':'sea')+(m.spread?'收起浮筒':'展开浮筒'),'btn')+opt+ibtn('room:cancel','close','离开检修架')+'</div>'+
       '<div class="quietRoom vehicleCard"><div><small>'+ext(m.display+1,info.views.length)+'　/　 '+head+'</small><p>'+body+'</p></div>'+ibtn('room:observe:-1','left','上一处')+ibtn('room:observe:1','right','下一处')+btn('room:cancel','看好了','main')+'</div>')
 }
 function listing(){
    let links=k.sites.map(o=>action('room:spot:'+o.id,icon(o.ic)+'<div><b>'+o.label+'</b><small>'+o.desc+'</small></div>'+icon('arrow'),'walkPlace')).join('');
    let play=profile.story.length===3?btn(n.go||'room:playback',n.final||'播放合录节目','main'):'';
    html(box,'<div class="rfCurtain"><section class="nightSheet visits"><header><div><small>'+n.tag+'</small><h2>在'+n.name+'逛逛</h2></div>'+ibtn('room:cancel','close','继续逛逛')+'</header><div class="walkPlaces">'+links+'</div>'+play+'</section></div>')
 }
 function drawMoment(){
    if(logPreview)logPreview.stop();
    logPreview=null;
    if(mode==='window'){
       k.callTrain?.(t);
       logPreview=sound.pickup('lasttram',true);logPreview.set(.447);
       look={x:player.x,y:1.56,z:-9};
       player.a=0
    }
    const windowSeat=mode==='window';
    const letters=windowSeat?
    ['列车驶过第七扇窗的时候，两条亮线在玻璃上接到了一起。','夜里看不见江水，只有被渡船揉碎的一团团灯光。','最后一节车厢的灯亮着。里面的人正对着窗外发呆。']:
    ['靠垫背后藏着一包薄荷糖。白露说，是为了播到下半夜还能睁开眼。','沙发扶手上有一小行铅笔字。\u300c有好梦的话，打电话告诉我。\u300d','坐得久了，会听见秒针、磁带和自己的呼吸。'];
    if(!windowSeat&&info.restText)letters.splice(0,letters.length,...info.restText);
    sound.cue(letters[(aSlot+currentSlot)%letters.length]);
    html(box,'<div class="quietRoom"><div><small>'+icon(windowSeat?'eye':'moon')+'　'+(windowSeat?'窗前  /  末班车':info.restText?'堂吃  /  康乐里':'沙发  /  一点钟的来信')+'</small><p>'+letters[(aSlot+currentSlot)%letters.length]+'</p></div>'+action('room:more','再看一眼','loftAction')+btn('room:cancel',windowSeat?'离开窗边':'起身','main')+'</div>')
 }
 function album(){
    const total=s.photos.length,entry=photos[s.photos[letter]],shot=entry&&book.poster(entry.index);
    const label=entry?entry.name:'等你寄来第一张';
    let prev=total>1?ibtn('room:page:-1','left','上一张'):'',next=total>1?ibtn('room:page:1','right','下一张'):'';
    html(box,'<div class="rfCurtain"><section class="nightSheet postWall"><header><div><small>来自申城　/　'+ext(total,photos.length)+'</small><h2>'+label+'</h2></div>'+ibtn('room:cancel','close','放回原处')+'</header>'+
       '<div class="picturePaper">'+prev+'<figure><img alt="'+label+'"><figcaption>'+(entry?entry.text:'在相机图标附近按 P，对准地标拍摄。拍过的照片会出现在这里。')+'</figcaption></figure>'+next+'</div>'+
       (shot?'<footer><span>'+ext(letter+1,total)+'</span>'+action('room:stamp',icon('download')+' 留一份','loftAction')+'</footer>':'')+'</section></div>');
    one('img',box).src=shot||window.SCENES[n.cover]
 }
 function listen(idx=null){
    if(idx!==null){
       if(idx===-1){s.settings.channel='auto';activeTrack=n.song}
       else{s.settings.channel=songs[idx].id;activeTrack=songs[idx].id}
       sound.select(s.settings.channel);book.persist()
    }
    const track=sound.song;
    currentSong=track?.id||'';
    html(box,'<section class="listenHall"><header><div><small>'+icon('wave')+' 黑胶唱机</small><h2>'+(track?track.title:'选一张唱片')+'</h2></div>'+ibtn('room:cancel','close','离开唱机')+'</header><div class="playList roll">'+
    songs.map((o,i)=>action('room:tune:'+i,'<i style="--cue:'+o.tone+'">'+(currentSong===o.id?icon('play'):pad(i+1))+'</i><b>'+o.title+'</b><small>'+o.station+'</small>','spinTrack '+(o.id===currentSong?'active':''))).join('')+'</div>'+
    '<footer>'+action('room:tune:-1',icon(s.settings.channel==='auto'?'check':'compass')+' 随场景换台','loftAction')+ibtn('room:speaker',sound.enabled?'audio':'mute','静音 / 声音')+'</footer></section>');
    const on=one('.spinTrack.active',box);if(on)on.scrollIntoView({block:'nearest'})
 }
 function act(b,c){
   if(b==='exit'){end();return}
   if(b==='cancel'){leave();return}
   if(b==='stop'){path=[];approaching=null;return}
   if(b==='spot'){moveTo(c);return}
   if(b==='use'){if(site)use(site.id);else use('list');return}
   if(b==='observe'){inspect(info.machine.display+Number(c));return}
   if(b==='toggle'){info.machine.spread=!info.machine.spread;sound.fx('sponson',.57);inspect(info.machine.display);return}
   if(['inspect','mix','dish','playback','list','notes','memory','album','rest','window','radio'].includes(b)){use(b);return}
   if(b==='chat'){startDialogue(Number(c));return}
   if(b==='camera'){
      view.zoom=view.zoom<-.33?0:view.zoom>.24?-.702:1.14;view.angle=0;return
   }
   if(b==='more'){currentSlot++;drawMoment();return}
   if(b==='page'){letter=(letter+Number(c)+s.photos.length)%s.photos.length;album();return}
   if(b==='stamp'){let id=s.photos[letter],src=book.poster(id);if(src)saveFile(src,photos[id].name+'·明信片.jpg');return}
   if(b==='tune'){listen(Number(c));return}
   if(b==='speaker'){api.action('mute');listen();return}
   if(currentChat)currentChat.act(b,c);
   if(game)game.act(b,c);
   if(cut)cut.act(b)
 }
 function keydown(k,repeat){
    if(game?.key(k,repeat)||currentChat?.input(k,repeat)||cut?.key(k,repeat))return true;
    if(repeat)return mode==='floor';
    if(k==='esc'||k==='back'){
       if(mode==='floor'){
          if(path.length)act('stop');else end()
       }else leave();return true
    }
    if(k==='u'&&!game?.board){if(mode==='notes')leave();else use('notes');return true}
    if(mode==='floor'){
       if(k==='f'||k==='enter'||k===' ')act(path.length?'stop':'use');
       if(k==='v')act('camera');
       if(k==='l')use('list');
       if(k==='q'||k==='e')view.angle=cap(view.angle+(k==='e'?1:-1)*.32,-.826,.826);
       if('12345678'.includes(k)){let o=art.k.sites[Number(k)-1];if(o)moveTo(o.id)}
       return true
    }
    if(mode==='inspect'){
       if(k==='a'||k==='d')act('observe',k==='a'?-1:1);
       else if(k==='e'||k===' '||k==='f'||k==='enter')act('toggle');
       return true
    }
    if(mode==='album'&&s.photos.length>1&&['a','d'].includes(k)){act('page',k==='a'?-1:1);return true}
    if(['window','rest'].includes(mode)&&['f','enter',' '].includes(k)){leave();return true}
    return false
 }
 const poses=info.poses||[
    [[.537,1.47,-1.441],[1.016,1.151,-.349],33,.41],
    [[.211,1.285,-1.406],[-.324,1.144,-2.314],33,.466],
    [[-2.112,1.599,-.087],[.169,1.064,-1.337],43,.262],
    [[.177,1.569,-.189],[-.341,1.162,-2.313],39,.383],
    [[1.657,1.481,.607],[.209,1.08,-1.697],49,.144]
 ];
 const hostPoint={x:info.host[1],y:info.hostHeight||1.226,z:info.host[2]};
 function focusCamera(dt,instant=false){
    let aspect=innerWidth/innerHeight;
    let interact=mode==='chat'||mode==='air',full=interact||mode==='window';
    const w=aspect<.89?.86:0;
    let x=player.x,z=player.z,from,to,fov,blur=0;
    if(game?.camera){
       [from,to,fov,blur]=game.camera(aspect);instant=true
    }else if(interact&&view.shot>=0){
       [from,to,fov,blur]=poses[view.shot]||poses[2];
       fov+=min(26,max(0,(1.28-aspect)*26));
       if(aspect<1.01&&view.shot<2)to=[to[0]+(view.shot===0?.047:-.062),to[1]-.04,to[2]]
    }else if(mode==='inspect'){
       [from,to,fov]=info.views[info.machine.display];
       fov+=min(49,max(0,(1.38-aspect)*48));
       to=[to[0],to[1]-(info.machine.display>=4?.046:info.machine.display===1?.27:.319),to[2]]
    }else if(mode==='window'||interact){
       from=[-.613+sin(t*.087)*.053,1.572,-3.843];to=[-4.971,-.21,-23];fov=58+11*w
    }else if(mode==='radio'){
       if(info.radio){[from,to,fov]=info.radio;fov+=9*w}
       else{from=[1.7,2.211,.042];to=[4.733-1.46*w,1.423,-2.249];fov=53+21*w}
    }else if(mode==='rest'){
       [from,to,fov]=info.restView||[[-2.15,1.688,2.616],[-4.758,1.04,1.27],41];fov+=16*w;blur=.19
    }else if(mode==='mix'||mode==='notes'||mode==='album'){
       from=[1.109,2.849,5.453];to=[-.02,1.199,-1.564];fov=48+19*w
    }else{
       let a=view.angle-cap(x*.089,-.33,.33),radius=4.242+view.zoom;
       let dz=z+radius*cos(a);
       from=[cap(x+radius*sin(a),-5.31,5.32),2.894+.326*view.zoom+.29*w,dz];
       if(dz>3.754)from[2]=max(4.707,dz);
       to=[x*(1-.058*(1-w)),1.083+w*.114,z-1.351+.433*w];
       fov=53+7*w
    }
    let blend=instant||!view.live?1:1-exp(-dt*8.436);
    let sway=full&&!s.settings.soften?.019:0;
    view.from.lerp(step.set(...from).addScalar(.2*sway*sin(t*.67)),blend);
    view.to.lerp(step.set(...to),blend);
    view.FOV+=(fov-view.FOV)*blend;view.blur+=(blur-view.blur)*blend;
    view.live=true;
    art.look(view.from.toArray(),[view.to.x+sway*sin(t*.6),view.to.y+sway*.52*cos(t*.846),view.to.z],view.FOV)
 }
 function hotspots(){
    let width=innerWidth,height=innerHeight;
    let drawn=[];
    for(let o of k.sites){
       let btn=o.button,prime=o===site||approaching===o.id;
       step.set(o.x,o.y,o.z).project(cam);
       let x=width*(step.x+1)*.5,y=height*(1-step.y)*.5;
       let hide=step.z>1||step.z<0||x<16||x>width-16||y<(height<480?47:73)||y>height-57;
       if(!hide){
          if(!prime&&drawn.some(q=>hypot(x-q[0],y-q[1])<35))hide=true;
          else drawn.push([x,y]);
          btn.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-50%)';
          cls(btn,'prime',prime);
          cls(btn,'bright',o.id==='talk'||o.id==='mix'&&width>580)
       }
       btn.hidden=hide
    }
 }
 function tick(dt){
    if(hidden)return false;
    t+=dt;talkAge+=dt;
    if(mode==='floor')stroll(dt);
    if(hidden)return false;
    currentChat?.reveal(dt);cut?.tick(dt);game?.tick(dt);
    if(mode==='radio'&&(sound.song?.id||'')!==currentSong)listen();
    let interact=mode==='chat'||mode==='air',reading=currentChat?.reading||mode==='air';
    let [x,z,yaw]=interact?info.visitor:mode==='rest'?info.lounge:[player.x,player.z,player.a];
    hero.root.position.set(x,0,z);hero.root.rotation.y=yaw;hero.root.visible=mode!=='inspect'&&(!game?.camera||mode==='rest');
    const point={x,y:interact&&!info.standing?1.23:1.586,z};
    let looking=look||(!player.v&&site&&site.id!=='exit'?site:null);
    let glance=interact?hostPoint:mode==='rest'?hostPoint:looking;
    let speaking=reading&&view.shot===0,reply=reading&&view.shot===1;
    art.update(t,dt);
    hero.pose(t,mode==='rest'?'listen':info.standing?(speaking?'speak':'idle'):speaking?'chat':interact||mode==='rest'?'listen':'idle',glance,interact?0:player.v,dt,speaking?.79:0);
    game?.pose?.(hero);
    host.pose(t,info.standing?(reply?'speak':'idle'):reply?'chat':interact?'listen':'mix',interact||site?.id==='talk'?point:null,0,dt,reply?.61:0);
    focusCamera(dt);
    if(mode==='floor')hotspots();
    cameraTick+=dt;
    if(!game?.board||cameraTick>.2){
       art.render(view.blur?view.from.distanceTo(view.to):0,view.blur);cameraTick=0
    }
    return true
 }
 function hide(){
    if(hidden)return;
    hidden=true;game?.hide();cut?.stop();logPreview?.stop();art.dispose();book.persist();
    g.clear();g.tweaked()
 }
 init();
 return {act,key:keydown,tick,release:k=>game?.release(k),hide,art,player,view,moveTo,
   get path(){return path},get mode(){return mode},get site(){return site},get currentChat(){return currentChat},get game(){return game},get cut(){return cut},get track(){return activeTrack}}
}
