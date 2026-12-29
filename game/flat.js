import * as T from 'three';
import {v,interior,metal,paper,ivory} from './setwork';
import {windowSeat} from './windowseat';
import {indoorCamera} from './repose';
import {kitten} from './whiskers';
import {catwalk,navigate,easeAngle,distance,mixFast} from './paws';
import {indoorWalk} from './carpet';
import {walls,bondLevel,palNames,homeLight,previewHour,schemes,floorTitle} from './homedata';
import {tap,item,neighbors,notes,petCard,collarCard,storyCard,catsList,artCard,tuneCard,weatherCard,mothIntro} from './pawbook';
import {trackWings} from './mothnight';
import {arrange} from './floorplan';
import {familyPhoto} from './kinship';
import {songs} from './audio';
import {$,one,all,action,icon,pad,cap,key,set,html,saveFile} from './design';
const {PI,sin,cos,hypot,atan2,min,max,round,exp}=Math;
const places=[
   ['hour','阳台观景','sun',.123,-3.475,'换一段天色，等明珠灯亮。'],
   ['gallery','照片墙','camera',-.07,3.64,'挂上地标留影和节气作品。'],
   ['tune','唱片架','radio',-4.633,.719,'给这间屋子挑一首歌。'],
   ['guests','窗边的猫','cat',3.203,-1.256,'邀请街头遇见的猫来玩。'],
   ['plan','布置公寓','box',2.726,2.342,'挪家具、换颜色、挑墙纸。'],
   ['fly','跃出阳台','wing',.276,-3.843,'跃向江面，接上下一根飞索。']
];
function supper(art){
   let root=new T.Group();art.scene.add(root);
   const k=interior(root),{cyl,egg,ring}=k;
   cyl(0,.071,0,.124,.174,.229,0x3e8991,metal,24);
   cyl(0,.132,0,.014,.2,.195,0x693621,paper,24);ring(0,.135,0,.224,.015,ivory,metal,0,PI/2);
   for(let i=0;i<22;i++){
      let a=i*2.39,r=.036*min(4.2,(i*.83)**.496);
      egg(r*sin(a),.148+.025*cos(i*3.19),r*cos(a),.044,.03,.036,[0xb85d36,0xea8044,0xffc560][i%3],paper)
   }
   k.dark(0,0,.314,.314,.681,.03);k.finish();
   root.visible=false;
   return {root,dispose(){k.dispose();root.removeFromParent()}}
}
export function apartment(g,api,data={}){
 const {book,sound,keys}=g,s=book.save,h=s.home,room={...h},layer=api.layer;
 let art=windowSeat(g,room),{hero}=art,food=supper(art);
 let p={x:.041,z:1.222,a:0,v:0,route:[]},lens=indoorCamera(art,s,p);
 let nav,crew,pals=[],mode='walk',focus='walk',last='walk',selected=null,swapId=null;
 let hand,buttons,tips,tags,msg,bar,plane,plan=null,game=null,gesture=null;
 let slot=1,hidden=false,time=0,marked='',markedId='',rest=0,rub=0,held=0,limit=0,meal=0,emojiTime=0,showHint=false;
 let family=null;
 let previousChime=-22;
 const purr=sound.pickup('purr',true);
 const effect=(text,secs=2.46)=>{if(msg){msg.hidden=false;set(msg,text);rest=secs}};
 function progress(cash=0,xp=0){
    if(cash||xp)book.reward(cash,xp);
    book.mark();g.d.unlock();book.persist()
 }
 function clearPets(){
    for(let cat of pals)cat.rig.dispose();pals=[]
 }
 function layout(){
    clearPets();
    nav=indoorWalk(walls(h.layout),5.334,3.851,.263);crew=catwalk(h.layout);
    if(!nav.open(p.x,p.z)||!nav.path(0,1.327,p.x,p.z).length)Object.assign(p,{x:0,z:1.321});
    p.route=[];
    for(let [j,id] of h.mates.entries()){
       const q=crew.make(id,j,[p,...pals]);q.rig=kitten(id,h.collars[id]);
       art.scene.add(q.rig.root);pals.push(q)
    }
    if(tags)tags.innerHTML=pals.map(q=>tap('pet:'+q.id,neighbors[q.id].name,'cat','flAnchor')).join('');
 }
 function clearInput(){
    g.clear();gesture=null;p.route=[];p.v=0;held=0
 }
 function init(){
    layer.innerHTML='<div id="flHand"></div><div id="flLabels"></div>'+
       '<div id="flChrome"><header class="flTop"><div class="flHouse"><i>'+icon('checkin')+'</i><div><small>07 / 07　·　THE BUND</small><b>江畔公寓</b></div></div>'+
       '<nav>'+tap('guests','猫咪','cat')+tap('plan','布置','box')+tap('menu','逛逛','compass')+
          item('camera','eye','切换视角 V')+item('shoot','camera','室内合影 P')+item('exit','close','离开公寓 Esc')+'</nav></header>'+
       '<footer id="flWalk"><section id="flKicker"></section><div id="flQuick"></div></footer></div>'+
       '<div id="flPane"></div><div id="flAlert" hidden></div>';
    hand=$('flHand');bar=$('flChrome');buttons=$('flQuick');tips=$('flKicker');tags=$('flLabels');
    plane=$('flPane');msg=$('flAlert');
    layout();h.visits++;progress();
    hand.onpointerdown=press;hand.onpointermove=drag;hand.onpointerup=drop;
    hand.onpointercancel=()=>gesture=null;
    hand.onwheel=e=>{if(!['walk','pet','clean','hour','collar','family'].includes(mode))return;
       e.preventDefault();if(family)family.zoom(e.deltaY*.0023);else lens.zoom(e.deltaY*.0023,focus==='walk')};
    if(data.photo!=null&&(s.photos.includes(data.photo)||data.photo>=38&&s.aerialShots.includes(data.photo-38)||data.photo>=50&&s.magnolias.includes(data.photo-50))){slot=1;show('gallery');effect('先选画框，再点第一张照片挂起。')}
    if(data.guests)show('guests');
    if(data.invite!=null&&pals.some(q=>q.id===data.invite))visit(data.invite);
    else if(data.invite!=null&&s.cats.includes(data.invite))invite(data.invite);
    tick(.015)
 }
 function show(next,keepLens=false){
    let old=mode;mode=next;clearInput();plane.replaceChildren();plane.className='flMode-'+mode;
    if(old==='note'&&next!=='note')sound.stopVoice('panel');
    bar.hidden=tags.hidden=mode!=='walk';rest=0;msg.hidden=true;markedId='';
    if(next==='clean'){
        last=old;return
    }
    if(next!=='family'&&family){family.leave();family=null}
    if(!['note','collar','pet','brief','chase'].includes(next)){
       selected=null;meal=rub=0
    }
    const nextFocus=['note','collar','pet','brief'].includes(next)?'cat':['gallery','tune','hour','family'].includes(next)?next:'walk';
    if(nextFocus!==focus&&!keepLens)lens.cut();
    focus=nextFocus;
    if(next==='menu'){
       plane.innerHTML='<div id="flDirectory"><header><h2>今晚，留在家里</h2>'+item('leave','close','继续逛逛')+'</header><div>'+
          [...places,['family','全家福','camera',0,0,'在窗边拍一张全家福。']].map(([id,n,ic,,,line])=>action('nest:'+id,icon(ic)+'<span><b>'+n+'</b><small>'+line+'</small></span>',id==='fly'&&g.d.run?'sealed':'',id==='fly'&&g.d.run?'disabled':'')).join('')+'</div>'+
          '<footer>点击地面走动 · 拖动看四周 · V 切换镜头 · G 互动点</footer></div>'
    }else if(next==='family'){
       if(!family)family=familyPhoto(art,h,pals);
       plane.innerHTML=family.status();food.root.visible=false
    }else if(next==='plan'){
       art.hero.root.visible=false;
       for(let o of pals)o.rig.root.visible=false;
       plan=arrange(g,api,art,room,plane,save=>{
          if(save){h.layout=room.layout;h.wall=room.wall;progress()}
          plan.dispose();plan=null;
          if(h.wall!==room.wall){room.wall=h.wall;art.ceiling()}
          room.layout=h.layout;art.items(room.layout);layout();lens.reset();show('walk');
          if(save)effect('布置已保存  ·  '+schemes[h.wall][0])
       })
    }else if(next==='guests'){
       plane.innerHTML=catsList(s);
    }else if(next==='pet'){
       plane.innerHTML=petCard(s,selected.id);setupPet()
    }else if(next==='note'){
       plane.innerHTML=storyCard(selected.id);
       sound.cue(notes[selected.id][1],'aqi')
    }else if(next==='collar')plane.innerHTML=collarCard(s,selected.id);
    else if(next==='brief')plane.innerHTML=mothIntro(selected.id,h);
    else if(next==='tune')plane.innerHTML=tuneCard(s.settings.channel);
    else if(next==='gallery')plane.innerHTML=artCard(g,slot,data.photo);
    else if(next==='hour')plane.innerHTML=weatherCard(room);
    if(next==='walk'){marked='';lens.cut();if(pals.some(q=>q.isGuest))sendBack()}
 }
 function launch(){
    if(g.d.run){effect('当前任务暂停中，离开公寓即可继续。');return}
    api.close();g.d.openWorld('port',{name:'江畔公寓',x:17.304,y:30.114,z:458.991,a:-.919});
    if(!s.settings.clock)g.weather.quick(previewHour[h.hour],h.hour===7?1:0);
    g.fly.launch(-21.904,17.816,-16.661);g.snap();sound.fx('dash',.824);
    g.toast('迎着江风出发  ·  按住'+(g.controls().pad?' A ':g.book.save.settings.touch?'「飞索」':'左键')+'接索',2.319)
 }
 function locate(i){
    const target=neighbors[i];
    if(i===14||!target)return;
    if(g.d.run){effect('当前任务暂停中，回到自由探索后可以导航。');return}
    api.close();if(!g.active)g.d.openWorld('roof');
    g.d.way(target)
 }
 function setupPet(){
    let el=one('[data-act="nest:rub"]',plane);
    if(el)el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);held=1.221};
 }
 function invite(i){
    if(i!==14&&!s.cats.includes(i))return;
    if(h.mates.includes(i)){visit(i);return}
    if(h.mates.length>=3){
       swapId=i;
       plane.innerHTML='<section class="flNote flLaunch"><small>公寓里已住满三只</small><h2>邀请'+neighbors[i].name+'</h2><p>这次请谁先出去散步？随时可以再请回来。</p><div>'+
          h.mates.map(k=>tap('swap:'+k,neighbors[k].name,'cat')).join('')+
          '<div>'+tap('guests','再想想','left')+'</div></section>';
       plane.className='flMode-swap';mode='swap';return
    }
    h.mates.push(i);if(!h.invited.includes(i))h.invited.push(i);
    progress();layout();visit(i);effect(neighbors[i].name+' 来家里了')
 }
 function remove(i){
    if(!h.mates.includes(i)||h.mates.length<2)return;
    h.mates.splice(h.mates.indexOf(i),1);progress();layout();show('guests')
 }
 function visit(id){
    let q=pals.find(c=>c.id===id);if(!q)return;
    if(q.isGuest&&selected===q){show('pet');return}
    sendBack();
    selected=q;
    let spot=crew.nearest(.043,-2.113,[p,...pals.filter(o=>o!==q)]);
    Object.assign(q,spot,{x:spot.x,z:spot.z,y:0,a:.104,route:[],rest:.978,nap:0,lean:0,run:0,hop:0,swat:0,perch:null,jump:null,
       mood:'sit',turn:0,look:.091,tilt:.035,delay:3.832,isGuest:true});
    rub=0;emojiTime=0;meal=0;
    show('pet');sound.fx('meow',.721)
 }
 function sendBack(){
    for(let q of pals)if(q.isGuest){
       Object.assign(q,{isGuest:false,rest:1,meal:0,y:0,lean:0,hop:0,turn:0,tilt:0,swat:0,run:0,route:[],delay:3.816,perch:null,jump:null,mood:'sit'})
    }
 }
 function greet(text){
    emojiTime=1.431;
    let el=$('flBonds');
    if(el){set(el,text);el.hidden=false;el.style.animation='none';void el.offsetWidth;el.style.animation=''}
 }
 function earn(id,n){
    let before=h.bonds[id],a=bondLevel(before);h.bonds[id]=min(100,before+n);
    let l=bondLevel(h.bonds[id]),bonus=0;
    for(let j=1;j<=l;j++)if(!(h.awards[id]&(1<<(j-1)))){h.awards[id]|=1<<(j-1);bonus+=j*27}
    progress(bonus,round(bonus*.41));
    if(l>a){
       effect(neighbors[id].name+'  ·  '+palNames[l]+(l===3?'　手记已收录':'　解锁新项圈')+'　+'+bonus+' 金币',3.7);
       sound.fx('bell',.612)
    }
    return h.bonds[id]-before
 }
 function updateCard(){
    if(mode!=='pet')return;
    let fresh=document.createElement('div');fresh.innerHTML=petCard(s,selected.id);
    for(let q of ['#flPetTime','.flPetHi','#flPetTip','.flChoices [data-act="nest:note"]']){
       const el=one(q,plane);if(el)el.replaceWith(one(q,fresh))
    }
 }
 function scratch(value){
    if(!selected||mode!=='pet'||meal>0)return;
    const o=selected;
    o.lean=min(1,o.lean+value*3.23);rub+=value;
    if(rub>=1&&limit<time){
       rub=0;limit=time+1.143;
       let gain=earn(o.id,7);
       updateCard();greet(gain?'亲密 +'+gain:'呼噜，呼噜……');
       if(Math.sin(time)>.61)sound.fx('meow',.362)
    }
 }
 function feed(){
    if(!selected||meal>0)return;
    meal=3.331;held=0;rub=0;let gain=earn(selected.id,11);
    updateCard();greet(gain?'加餐  +'+gain:'再来一口');sound.fx('clink',.541)
 }
 function chase(auto){
    game?.dispose();game=null;show('chase');selected.isGuest=true;
    hero.root.visible=false;food.root.visible=false;
    game=trackWings(g,api,art,plane,crew,selected,auto,(score,catches,perfect)=>{
       const i=selected.id;h.chase[i]=max(score,h.chase[i]);
       return earn(i,min(31,catches*3+perfect))
    })
 }
 function leave(){
    if(mode==='walk')api.back();
    else if(mode==='plan')plan.command('discard');
    else if(mode==='clean')show(last,true);
    else if(mode==='note'||mode==='collar'||mode==='brief')show('pet');
    else if(mode==='swap')show('guests');
    else if(mode==='chase'){
       game.dispose();game=null;let n=selected.id;selected.isGuest=false;selected=null;
       visit(n)
    }else show('walk')
 }
 function shoot(){
    if(mode==='plan'||game)return;
    const frame=g.renderer.domElement;
    let px=g.renderer.getPixelRatio(),width=innerWidth,height=innerHeight;
    try{
       let d=min(2352/max(width,height),Math.sqrt(3950000/(width*height)));
       if(d>px){g.renderer.setPixelRatio(d);g.renderer.setSize(width,height,false)}
       art.render(time,0);
       let url=frame.toDataURL('image/png');
       if(url.length>70){
          h.pictures++;
          saveFile(url,'申城飞索07·江畔公寓'+(family?'·'+family.title():selected?'·'+neighbors[selected.id].name:'')+'-'+pad(h.pictures,3)+'.png');
          progress();sound.fx('camera',.631);effect('照片已拍下  ·  '+frame.width+' × '+frame.height,2.22)
       }else throw Error('empty')
    }catch{effect('未能导出画面，试着减小窗口后再拍。')}
    finally{g.resize()}
 }
 function setTime(k,b){
    room[k]=h[k]=b;art.light();progress();sound.fx('fuurin',.171);
    if(mode==='family')plane.innerHTML=family.status();
    else if(mode==='hour')plane.innerHTML=weatherCard(room);
    else effect(k==='season'?floorTitle[b]:homeLight[b])
 }
 function command(a,b,el,e){
    if(plan)return plan.command(a,b);
    if(game&&!['begin','leave'].includes(a)){game.command(a);return}
    let n=Number(b);
    if(a==='exit'){api.back();return}
    if(a==='leave'){leave();return}
    if(a==='walk'){show('walk');return}
    if(a==='marked'){if(marked){let [op,id]=marked.split(':');command(op,id)}return}
    if(a==='pet'){visit(n);return}
    if(a==='invite'){invite(n);return}
    if(a==='remove'){remove(n);return}
    if(a==='swap'){
       let idx=h.mates.indexOf(n);
       if(idx<0||swapId==null)return;
       h.mates.splice(idx,1);invite(swapId);swapId=null;return
    }
    if(a==='locate'){locate(n);return}
    if(a==='camera'){let choice=lens.change();effect(['肩后视角','第一人称','高处俯瞰'][choice]);return}
    if(a==='shoot'){shoot();return}
    if(a==='fly'){launch();return}
    if(a==='family'){show('family');return}
    if(a==='shiftLight'){setTime('hour',(h.hour+1)%8);return}
    if(family&&family.update(a,b)){if(mode==='family')plane.innerHTML=family.status();return}
    if(a==='tune'&&b!==undefined){
       if(!['auto','off'].includes(b)&&!songs.some(song=>song.id===b))return;
       s.settings.channel=b;sound.select(b);book.persist(false);
       let list=one('.flJukebox section',plane),scroll=list?.scrollTop||0;
       plane.innerHTML=tuneCard(b);one('.flJukebox section',plane).scrollTop=scroll;return
    }
    if(a==='hour'&&b!=null){if(previewHour[n]!=null)setTime('hour',n);return}
    if(a==='season'){if(floorTitle[n])setTime('season',n);return}
    if(a==='hang'||a==='frame'){
       let scroll=one('.flGallery section',plane)?.scrollTop||0;
       if(a==='frame')slot=n;
       else{
          if(!(n<0&&n>=-8||s.photos.includes(n)&&book.poster(n)||n>=14&&n<38&&s.folio[n-14]||n>=38&&s.aerialShots.includes(n-38)&&book.poster(n-24)||n>=50&&s.magnolias.includes(n-50)&&book.poster(n-14)))return;
          h.prints[slot]=n;art.ceiling();progress();sound.fx('camera',.416)
       }
       plane.innerHTML=artCard(g,slot,data.photo);one('.flGallery section',plane).scrollTop=scroll;return
    }
    if(a==='rub'){held=1.378;scratch(.223);return}
    if(a==='feed'){feed();return}
    if(a==='dye'&&selected&&h.bonds[selected.id]>=[0,0,12,12,30,30,60,60,100,100][n]){
       h.collars[selected.id]=n;selected.rig.dye(n);sound.fx('ding',.396);progress();plane.innerHTML=collarCard(s,selected.id);return
    }
    if(a==='begin'&&selected){chase(!!n);return}
    if(a==='moth'&&selected){show('brief');return}
    if(a==='note'&&(!selected||h.bonds[selected.id]<60))return;
    if(a==='door'){show('menu');return}
    if(a==='crew'){if(!selected)visit(h.mates[0]);return}
    if(['plan','menu','hour','gallery','clean','collar','note','tune','guests'].includes(a))show(a)
 }
 function press(e){
   if(e.button>0||!['walk','pet','collar','clean','hour','family'].includes(mode))return;
   hand.setPointerCapture(e.pointerId);
   gesture={id:e.pointerId,x:e.clientX,y:e.clientY,u:e.clientX,v:e.clientY,drag:false,
      pet:mode==='pet'&&e.clientX<innerWidth*(innerWidth<719?.954:.649)};
 }
 function drag(e){
   if(!gesture||e.pointerId!==gesture.id)return;
   let r=gesture,x=e.clientX,y=e.clientY;
   if(hypot(r.x-x,r.y-y)>6)r.drag=true;
   if(r.drag){
      if(r.pet)scratch(min(.168,hypot(x-r.u,y-r.v)*.00556));
      else if(family)family.rotate((x-r.u)*3.466/innerWidth,(y-r.v)*1.867/innerHeight);
      else lens.rotate((x-r.u)*3.466/innerWidth,(y-r.v)*1.867/innerHeight,focus==='walk')
   }
   r.u=x;r.v=y
 }
 function drop(e){
   if(!gesture||gesture.id!==e.pointerId)return;
   let moved=gesture.drag;gesture=null;if(moved)return;
   if(mode==='clean'){leave();return}
   if(mode==='pet'){held=.549;scratch(.526);return}
   if(mode!=='walk')return;
   let x=e.clientX,y=e.clientY;
   for(let q of pals){
      const pt=lens.map(q.x,q.y+.521,q.z);
      if(pt.inside&&hypot(x-pt.x,y-pt.y)<max(42,innerHeight*.091)){visit(q.id);return}
   }
   let o=lens.floor(x,y);
   if(o){
      let tx=cap(o.x,-5.051,5.083),tz=cap(o.z,-3.769,3.711);
      p.route=nav.path(p.x,p.z,tx,tz);
      if(!p.route.length)effect('这里被挡住了，换一个落脚点。')
   }
 }
 function input(k,repeat){
   if(plan)return plan.input(k,repeat);
   if(game){game.key(k,repeat);return true}
   if(['note','swap','menu','guests','brief'].includes(mode)){
      if(!repeat&&['esc','back'].includes(k)){leave();return true}
      if(mode==='brief'&&!repeat&&['f','enter',' '].includes(k)){chase(false);return true}
      return false
   }
   if(repeat)return ['walk','clean','pet'].includes(mode);
   if(k==='esc'||k==='back'||k==='3'){leave();return true}
   if(k==='p'){shoot();return true}
   if(k==='h'){if(mode==='clean')leave();else show('clean');return true}
   if(family){
      if(k==='f')command('rotate');
      if(k==='d'||k==='a')command('take',k==='d'?1:-1);
      if(k==='b')command('smile');
      if(k==='r')command('resetPhoto');
      if(k==='t')command('shiftLight');
      if(k==='y')setTime('season',(h.season+1)%5);
      if(k===' '||k==='enter')shoot();
      if(k==='plus'||k==='minus')family.zoom(k==='plus'?-.334:.334);
      return true
   }
   if(k==='plus'||k==='minus'){lens.zoom(k==='plus'?-.354:.354,focus==='walk');return true}
   if(mode==='pet'){
      if(k===' '||k==='enter'){scratch(.371);held=.348}
      if(k==='f')feed();if(k==='e')show('brief');if(k==='q')show('collar');
      if(k==='l'&&h.bonds[selected.id]>=60)show('note');
      if(k==='a'||k==='d'){
         let ix=(h.mates.indexOf(selected.id)+(k==='a'?-1:1)+h.mates.length)%h.mates.length;
         visit(h.mates[ix])
      }
      return true
   }
   if(mode==='hour'||mode==='clean'&&focus==='hour'){
      if(k==='y'){setTime('season',(h.season+1)%5);return true}
      if(k==='t'||k==='a'||k==='d'){setTime('hour',(h.hour+(k==='a'?7:1))%8);return true}
   }
   if(mode==='walk'||mode==='clean'&&focus==='walk'){
      if(k==='v')command('camera');
      if(k==='c')show('guests');
      if(k==='e')show('plan');
      if(k==='l'||k==='u')show('menu');
      if(k==='4')show('family');
      if(k==='g'){showHint=!showHint;markedId='';effect(showHint?'已显示互动位置':'已隐藏互动位置')}
      if(k==='t')setTime('hour',(h.hour+1)%8);
      if(k==='y')setTime('season',(h.season+1)%5);
      if(k==='r'){lens.reset();p.x=.041;p.z=1.32;p.a=0;p.route=[]}
      if(['enter','f',' '].includes(k))command('marked');
      return true
   }
   return false
 }
 function stride(dt){
   let ax=+keys.has('d')-+keys.has('a'),az=+keys.has('s')-+keys.has('w'),r=max(1,hypot(ax,az)),a=lens.yaw;
   if(keys.has('q'))lens.rotate(1.493*dt,0,true);
   if(keys.has('b'))lens.rotate(-1.493*dt,0,true);
   let x=(cos(a)*ax-sin(a)*az)/r,z=(sin(a)*ax+cos(a)*az)/r,bx=p.x,bz=p.z;
   let d=navigate(p,nav,dt,keys.has('shift')?4.39:2.316,x,z);
   p.v=mixFast(p.v,d/max(.0001,dt),dt*21);
   if(d>.0001)p.a=easeAngle(p.a,atan2(p.x-bx,bz-p.z),1-exp(-dt*18))
 }
 function labels(){
    let hint=places[3],near=distance(p,{x:hint[3],z:hint[4]}),where='客厅',k='menu',title='互动清单',ic='compass';
    for(let [a,l,j,x,z] of places){
       let r=hypot(p.x-x,p.z-z);
       if(r<1.631&&r<near+.063){near=r;k=a;title=l;ic=j}
    }
    let elements=tags.querySelectorAll('.flAnchor');
    for(let [j,q] of pals.entries()){
       let r=distance(p,q),dot=lens.map(q.x,q.y+1.1,q.z),el=elements[j];
       if(r<min(near,2.31)&&q.y<1.729){near=r;k='pet:'+q.id;title='陪陪'+neighbors[q.id].name;ic='cat'}
       if(!el)continue;
       el.hidden=!dot.inside||dot.y<67||dot.y>innerHeight-70||(!showHint&&r>2.96);
       if(!el.hidden){el.style.left=dot.x+'px';el.style.top=dot.y+'px'}
    }
    if(!markedId||marked!==k){
       html(buttons,tap('marked',title+' '+key('f'),ic,'flGo'));
       marked=k;markedId=k
    }
    if(p.z<-2.541)where='江景阳台';else if(p.x< -2.51)where=p.z>1.55?'起居室':'听音角';
    else if(p.x>3.39)where='茶水间';else if(p.z>2.87)where='相片墙';
    let name=where+'　·　'+homeLight[h.hour];
    html(tips,'<b>'+icon(h.hour===7?'rain':h.hour===1?'moon':'sun')+name+'</b><small>'+
       (s.settings.touch?'点地面走动 · 拖动视角 · 点猫咪互动':'WASD 走动　拖动视角　E 布置　C 猫咪　4 合影　H 净屏')+'</small>');
    if(showHint){
       if(!one('.flPlaces',tags)){
          const a=document.createElement('div');a.className='flPlaces';
          a.innerHTML=places.slice(0,5).map(([id,t,ic])=>tap(id,t,ic)).join('');tags.append(a)
       }
       let a=all('.flPlaces button',tags);
       for(let [j,el] of a.entries()){
          let q=places[j],o=lens.map(q[3],1.27,q[4]);
          el.hidden=!o.inside||o.y<74||o.y>innerHeight-70;
          el.style.left=o.x+'px';el.style.top=o.y+'px'
       }
    }else one('.flPlaces',tags)?.remove()
 }
 function subjects(dt){
    let look=null,mn=2.32,pur=0;
    if(selected&&focus==='cat'){
       if(held>0||mode==='pet'&&keys.has(' ')){held-=dt;scratch(dt*1.476)}
       if(emojiTime>0){emojiTime-=dt;if(emojiTime<=0&&$('flBonds'))$('flBonds').hidden=true}
    }
    food.root.visible=false;
    for(let q of pals){
       let rig=q.rig;
       rig.root.visible=game?selected===q:focus==='cat'?selected===q:true;
       if(!game){
          let dir=selected===q?'visit':'stroll';
          crew.update(q,dt,time,p,pals,dir)
       }
       if(!rig.root.visible)continue;
       if(meal>0&&q===selected&&!game){
          meal=max(0,meal-dt);q.look=-.432+.077*sin(12.413*time);q.rest=.19;
          food.root.visible=true;food.root.position.set(q.x+.016,.026,q.z+.569)
       }
       const dist=distance(q,p);
       if(dist<mn){
          mn=dist;look=v(q.x,.65+q.y,q.z)
       }
       if(!game&&q===selected)pur=.022+.519*q.lean+.131*q.nap;
       else if(!game)pur=max(pur,.176*q.nap*cap(1-dist/2.834));
       rig.root.position.set(q.x,.007+q.y,q.z);rig.root.rotation.y=q.a;
       rig.pose(time,{...q,lift:q.jump||game?q.y:0,stretch:meal>0&&q===selected?.91:0})
    }
    purr.set(pur);
    if(!game){
       hero.root.position.set(p.x,.009,p.z);hero.root.rotation.y=-p.a;
       hero.pose(time,'idle',look,p.v,dt)
    }
 }
 function tick(dt){
    if(hidden)return false;
    time+=dt;
    if(rest>0&&(rest-=dt)<=0)msg.hidden=true;
    if(plan){plan.frame();purr.set(0)}
    else if(family){family.frame(time,dt);purr.set(.032)}
    else{
       if((mode==='walk'||mode==='clean')&&focus==='walk')stride(dt);
       if(game)game.tick(dt);
       subjects(dt);
       if(!game)lens.frame(dt,focus,selected,slot);
       if(mode==='walk')labels();
       if(!game&&time-previousChime>25.7&&(p.z<-1.787||focus==='hour'||time<4.6)){sound.fx('fuurin',.316);previousChime=time}
    }
    art.render(time,dt);return true
 }
 function hide(){
    hidden=true;plan?.dispose();game?.dispose();purr.stop();clearPets();food.dispose();art.dispose();
    book.persist()
 }
 init();
 return {act:command,key:input,tick,hide,art,lens,get mode(){return mode},get player(){return p},get cats(){return pals},get selected(){return selected},
     get game(){return game},get plan(){return plan},get track(){return 'warmglass'},get crew(){return crew}}
}
