import {$,one,set,pad,cap,saveFile} from './design';
import {showroom} from './proprietor';
import {storeWalk} from './storewalk';
import {tabletop} from './countertop';
import {newOrder,counters} from './countergames';
import {discover,letters,paintCards,keepPrint} from './postcard';
import {album,palette,intro,summary,chitChat,atTable,stroll,bp} from './lettercase';
import {dawnShow} from './looseleaf';

const {max,min,abs}=Math;
const wrap=(x,n)=>(x+n)%n;
const accept=k=>k===' '||k==='enter'||k==='f';
const dirs=['w','a','s','d'];
export function retail(g,api,data){
 const {layer}=api,book=g.book,ledger=book.save.shops;
 const shop=data.s||null,list=discover(g),id=shop?.id??data.i??ledger.focus;
 let i=counters[id]?id:0;
 const home=shop?list[i].findIndex(v=>v.s===shop):0;
 let branch=max(0,home),m=shop?counters[shop.id]:null;
 const art=shop?showroom(g,shop):null,walk=shop?storeWalk(g,art,arrive):null;
 let page=shop?'walk':data.dawn?'dawn':'album';
 let score,game,toy,dawn,t=g.time||880,choice=0,focus=0;
 let pointer=null,held=-1,delay=0,clean=false,shot=false;
 let instant=!!data.instant,alive=true;
 function sfx(name,amount=.62){g.sound.fx(name,amount)}
 function save(immediate=false){book.mark();if(immediate)book.persist()}
 function restart(){
    toy?.dispose();
    game=newOrder(shop.id,key=>{
       const names={turn:'latch',good:'ding',soft:'tune',hit:'hit',end:'dingring'};
       if(names[key])sfx(names[key],key==='soft'?.28:key==='turn'?.35:.73);
       if(key==='good'||key==='hit')g.vibrate(.081,key==='good'?.34:.67)
    });
    toy=tabletop(art,game);score=null;delay=0
 }
 function arrive(id){
    if(id==='door'){act('exit');return}
    if(id==='guide')restartIfNeeded();
    if(id==='talk'){focus=ledger.chat[shop.id]===2?1:0;sfx('clink',.41)}
    open(id)
 }
 function restartIfNeeded(){
    if(game.live||game.done)restart()
 }
 function award(){
    if(!game.done||score)return;
    const k=shop.id,prev=ledger.prints[k];
    const run={score:game.score,key:shop.key,choice:ledger.chat[k]===2?1:0,sec:max(1,Math.round(game.elapsed*100)),helper:!!game.helper};
    const newest=!prev,best=newest||run.score>prev.score||(run.score===prev.score&&run.sec<prev.sec);
    if(best)ledger.prints[k]=run;
    const n=ledger.prints.filter(Boolean).length;
    const reward=newest?96:best?14:0;
    const perk=newest&&(n===16?'十六枚印章齐了！打开画片册，去赴约。':n===8?'收齐八张画片 · 解锁飞翼「花窗」':'');
    ledger.focus=k;ledger.stamps=n;
    if(reward)book.reward(reward,newest?42:4);
    score={newest,best,reward,perk};delay=.541;
    g.d.unlock();save(true);g.vibrate(.247,.68)
 }
 function show(){
    if(!alive)return;
    let content='';
    switch(page){
      case 'walk':content=clean?bp('hide','显示操作','soUnhide'):stroll(m,shop,walk.eye);break;
      case 'talk':case 'reply':content=chitChat(m,letters[shop.id],choice,page==='reply',focus);break;
      case 'guide':case 'pause':content=intro(m,ledger.prints[shop.id],game.helper,page==='pause');break;
      case 'play':content=atTable(m,game);break;
      case 'result':content=summary(m,game,score.newest,score.best,score.reward,score.perk,ledger);break;
      case 'album':content=album(ledger,list,i,branch,shop,!!g.d.run);break;
      case 'dawn':content=dawn.html();break
    }
    const y=one('.soBookBack',layer)?.scrollTop||0;
    layer.innerHTML='<section class="soCase soMode-'+page+'" style="'+palette(m||counters[i])+'">'+content+'</section>';
    if(y&&page==='album')one('.soBookBack',layer).scrollTop=y;
    paintCards(layer)
 }
 function open(next){
    if(next===page)return;
    if(next==='album'){i=shop?.id??i;branch=shop?home:0}
    if(next!=='walk')clean=false;
    page=next;pointer=null;held=-1;walk?.stop();g.clear();show()
 }
 function select(n){
    i=wrap(n,16);ledger.focus=i;save();
    branch=shop?.id===i?home:0;
    sfx('paper',.32);show()
 }
 function visit(pinned){
    const s=list[i][branch].s,title=counters[i].title;
    if(!pinned&&s===shop){open('walk');walk.go('guide');return}
    ledger.focus=i;save();
    api.go(()=>{
       if(pinned){
          if(!g.active||g.d.run)g.d.openWorld('roof');
          g.d.way({...s.door,kind:'shop',name:title,shop:s.key});g.snap();g.tweaked()
       }else{
          g.d.openWorld('port',{...s.door,name:title});
          g.view('retail',{s})
       }
    })
 }
 function storeImage(){
    const k=page==='result'?shop.id:i,run=ledger.prints[k];
    if(!run){api.toast('完成桌上游戏，就能带走这幅画片。',2.4);return}
    const addr=list[k].find(v=>v.s.key===run.key)?.s||list[k][0].s;
    keepPrint(addr,run,()=>{sfx('camera');api.toast('画片已保存　·　'+counters[k].title)})
 }
 function sunrise(){
    if(ledger.prints.some(o=>!o))return;
    api.go(()=>{g.d.openWorld('port',dawnShow.arrival);g.view('retail',{dawn:true})})
 }
 function doShot(){
    shot=false;
    const src=g.renderer.domElement,cv=document.createElement('canvas');
    cv.width=src.width;cv.height=src.height;cv.getContext('2d').drawImage(src,0,0);
    const filename='申城飞索·'+(shop?m.title:'十六封信')+'-'+pad(new Date().getSeconds())+'.png';
    cv.toBlob(b=>{if(b)saveFile(b,filename)},'image/png');
    const sent=dawn?.taken();
    sfx('camera',.86);api.toast(sent?'合影已寄回　·　+166 金币':'照片已存　·　'+(shop?m.title:'十六封信'),2.17)
 }
 function act(a,b,el,event){
    if(!alive||api.alert)return;
    if(a==='back'){
       if(page==='play'){if(!score)open('pause');return}
       if(page==='walk'&&clean){clean=false;show();return}
       if(page==='walk'||page==='dawn'||!shop){act('exit');return}
       if(page==='pause')open('play');else open('walk');
       return
    }
    if(a==='exit'){if(shop)sfx('latch');api.back();return}
    if(a==='save'&&(page==='album'||page==='result')){storeImage();return}
    if(page==='dawn'){
       if(a==='photo'){shot=true;return}
       if(a==='again')dawn.again();
       if(a==='skip')dawn.skip();
       if(a==='hide')dawn.toggle();
       if(a==='album')api.show('retail');
       return
    }
    if(page==='album'){
       if(a==='select'&&counters[+b])select(+b);
       if(a==='branch'){branch=wrap(branch+Number(b),list[i].length);sfx('latch');show()}
       if(a==='pin'||a==='visit')visit(a==='pin');
       if(a==='sunrise')sunrise();
       return
    }
    if(a==='album'&&['walk','result'].includes(page)){sfx('paper');open('album');return}
    if(page==='walk'){
       if(a==='hide'){clean=!clean;show();return}
       if(a==='photo'){shot=true;return}
       if(a==='view'){walk.flip();show();return}
       if(a==='chat')walk.go('talk');
       if(a==='desk')walk.go('guide');
       return
    }
    if(a==='walk'){open('walk');return}
    if(page==='talk'&&a==='reply'&&(+b===0||+b===1)){
       choice=+b;ledger.chat[shop.id]=choice+1;sfx('latch');g.d.unlock();save(true);open('reply');return
    }
    if(page==='reply'&&a==='talk'){open('talk');return}
    if(page==='reply'&&a==='guide'){open('walk');walk.go('guide');return}
    if((page==='pause'||page==='result')&&a==='reset'){restart();open('guide');return}
    if((page==='guide'||page==='pause')&&a==='start'){
       game.input('go');if(game.group===1&&game.helper&&!game.moves)game.input('hint');
       sfx('latch');open('play');return
    }
    if(a==='help'&&(page==='guide'||page==='play')&&!game.done){
       if(game.group===1&&page==='play'){game.input('hint');award()}
       else if(page==='guide'||!game.helper){game.helper=!game.helper;sfx('tune',.57)}
       else{api.toast('慢速辅助本局生效，重新开局可关闭。');return}
       show();return
    }
    if(page==='play'&&!score){
       if(a==='pause'){open('pause');return}
       if(a==='strike')game.input(' ');
       if(a==='reverse')game.input('q');
       award()
    }
 }
 function key(k,repeat=false){
    if(repeat&&!(dirs.includes(k)&&(page==='album'||(page==='play'&&game.group===1))))return true;
    if(['esc','back','tab'].includes(k)){act('back');return true}
    if(page==='album'){
       if(k==='i'||k==='shops'){act('back');return true}
       if(dirs.includes(k))select(i+[-4,-1,4,1][dirs.indexOf(k)]);
       if(accept(k))act('visit');
       if(k==='m')act('pin');
       if(k==='q'||k==='e')act('branch',k==='q'?-1:1);
       if(k==='p')act('save');
       if(k==='r'||k==='g')act('sunrise');
    }else if(page==='walk'){
       if(k==='i'||k==='m'||k==='shops')act('album');
       if(k==='p')act('photo');
       if(k==='v')act('view');
       if(k==='h')act('hide');
       if(k==='g')act('desk');
       if(accept(k))act('chat')
    }else if(page==='talk'){
       if(dirs.includes(k)){focus=1-focus;show()}
       if(accept(k)||k==='1'||k==='2')act('reply',k==='1'?0:k==='2'?1:focus)
    }else if(page==='reply'){
       if(k==='r'||k==='g')act('talk');
       if(accept(k))act('guide')
    }else if(page==='guide'||page==='pause'){
       if(accept(k))act('start');
       if(k==='g')act('help');
       if(k==='r'||k==='v')act('reset')
    }else if(page==='play'&&!score){
       if(k==='g')act('help');
       else if(k==='p')act('pause');
       else{game.input(k);award()}
    }else if(page==='result'){
       if(k==='i'||k==='m'||k==='shops')act('album');
       if(k==='p')act('save');
       if(k==='r'||k==='v')act('reset');
       if(accept(k))act('walk')
    }else if(page==='dawn'){
       if(k==='p')act('photo');
       if(k==='i'||k==='shops')act('album');
       if(k==='h')act('hide');
       if(k==='r')act('again');
       if(accept(k))dawn.skip()
    }
    return true
 }
 function start(e){
    if(!alive||api.alert)return;
    const {clientX:x,clientY:y,pointerId:id}=e;
    if(page==='play'&&e.target.closest('#soHold')){
       held=id;e.preventDefault();layer.setPointerCapture(id);e.target.closest('#soHold').classList.add('down');return
    }
    if(e.target.closest('button')||!['walk','play'].includes(page)||pointer)return;
    pointer={x,y,id,u:x,w:y};
    layer.setPointerCapture(id);
    if(page==='play'&&!score){
       const hit=toy.pick(x,y);
       if(!hit)return;
       if(Number.isInteger(hit.tile)){game.cursor=hit.tile;game.input(e.button===2?'q':' ')}
       if(Number.isInteger(hit.lane))game.input(':'+hit.lane);
       if(hit.strike)game.input(' ');
       award()
    }
 }
 function move(e){
    if(pointer?.id!==e.pointerId)return;
    const x=e.clientX,y=e.clientY;
    if(page==='walk'){
       let rate=3.584/max(620,innerWidth);
       walk.moveView((pointer.x-x)*rate,(pointer.y-y)*rate*.719)
    }
    pointer.x=x;pointer.y=y
 }
 function end(e){
    if(e.pointerId===held){held=-1;$('soHold')?.classList.remove('down')}
    if(pointer?.id!==e.pointerId)return;
    const old=pointer;pointer=null;
    if(e.type==='pointerup'&&page==='walk'&&abs(e.clientX-old.u)+abs(e.clientY-old.w)<9){
       if(clean&&e.pointerType==='touch'){clean=false;show()}
       else walk.pick(e.clientX,e.clientY)
    }
 }
 function suppress(e){e.preventDefault()}
 const listeners={pointerdown:start,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end,contextmenu:suppress};
 for(const [ev,fn] of Object.entries(listeners))layer.addEventListener(ev,fn);
 function updateGame(dt){
    if(!score){
       const d=k=>Number(g.down(k));
       let x=d('d')-d('a'),z=d('s')-d('w');
       if(pointer&&game.group===0){
          const aim=toy.pick(pointer.x,pointer.y);if(aim){x=aim.x;z=aim.z}
       }
       game.advance(dt,{x,z,hold:held!==-1||g.down(' ')||g.down('f')||g.down('enter')});
       award()
    }
    else if((delay-=dt)<=0){open('result');return}
    set('soScore',game.gauge());set('soMore',game.extra());
    $('soFill').style.width=(game.points/game.goal*100)+'%';
    const note=$('soNote');
    set(note,score?'完成！':game.note);note.dataset.tone=game.color;note.style.opacity=score?1:cap(game.flash*7)
 }
 function hide(){
    alive=false;
    for(const [ev,fn] of Object.entries(listeners))layer.removeEventListener(ev,fn);
    art?.dispose();dawn?.dispose()
 }
 function onAway(){
    pointer=null;held=-1;
    if(page==='play'&&!score)open('pause')
 }
 function tick(dt){
    if(!alive)return false;
    if(instant){
        instant=false;
        const j=ledger.prints.findIndex(o=>!o);
        i=j>=0?j:i;branch=0;visit(false);return true
    }
    if(page==='album')return !!shop;
    dt=api.alert?0:min(dt,.069);t+=dt;
    if(page==='dawn'){dawn.draw(dt);if(shot)doShot();return true}
    if(page==='walk')walk.move(dt);
    if(!alive)return false;
    const sub=page==='talk'||page==='reply',field=page==='walk';
    if(page==='play')updateGame(dt);
    if(sub)walk.talk(t);
    else if(!field)toy.camera();
    const person=field&&walk.aim(dt);
    art.tick(t,dt,walk.p,sub?'talk':'walk',person);
    toy.draw(t,dt,page==='play');
    art.draw(t,field);
    if(shot)doShot();
    return true
 }
 if(shop){
    restart();ledger.focus=i;save();
    sfx('bell',.73)
 }
 if(page==='dawn')dawn=dawnShow(g,api,show);
 show();
 return {act,key,tick,onAway,hide,get table(){return game},get page(){return page},get index(){return i},walk,art,
   get toy(){return toy},get branch(){return branch},get dawn(){return dawn}}
}
