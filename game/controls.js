import {basketPress,basketUp} from './basketplay';
import {minuteKeys} from './minuteplay';
import {basketControls} from './baskethud';
import {minuteControls} from './minutehud';
import {petalControls} from './petalhud';
import {filmControls} from './cinehud';
import {takeKey} from './cineplay';
import {petalKeys} from './petalplay';
import {swiftKeys} from './swiftplay';
import {paintKeys} from './muralmove';
import {bellKeys} from './bellrace';
import {$,all,one,cap,icon} from './design';
import {songs} from './audio';
import {worldCursor} from './worldCursor';
const codes={Delete:'market',NumpadDecimal:'market',Insert:'minute',PageDown:'tram',PageUp:'petal',End:'movies',Home:'shops',Quote:'closet',Semicolon:'cab',Backslash:'folks',Backquote:'crew',Comma:'swap',Period:'school',Slash:'program',NumpadDivide:'program',ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d',ShiftLeft:'shift',ShiftRight:'shift',Space:' ',Escape:'esc',Enter:'enter',NumpadEnter:'enter',Backspace:'back',Tab:'tab',Equal:'plus',Minus:'minus',BracketLeft:'prev',BracketRight:'next'};
for(let c of 'abcdefghijklmnopqrstuvwxyz')codes['Key'+c.toUpperCase()]=c;
for(let c of '1234567890')codes['Digit'+c]=c;
const buttons=[' ','c','f','e','q','b','s','w','m','esc','shift','v','g','p','t','z'];
const panelButtons=['enter','esc','f','e','prev','next','minus','plus','m','esc','v','p','w','s','a','d'];
const yunPad=[' ','c','f','e','q','b','s','w','m','esc','shift','v','g','p','t','x'];
const yunRacePad=yunPad.slice(0,15).concat('r');
const polarPad=[' ','c','f','e','q','b','s','w','m','esc','r','v','g','t','a','d'];
const basketPad=[' ','c','f','e','q','b','s','w','m','esc','shift','v','t','r','a','d'];
const minutePad=[' ','b','f','r','q','b','shift',' ','m','esc','shift','v','t','p','a','d'];
const petalPad=[' ','c','f','r','q','b','s','w','m','esc','shift','v','t','p','a','d'];
const basketMenuPad=['enter','esc','f','t','prev','next','q','e','m','esc','v','p','w','s','a','d'];
const marketMenuPad=['enter','esc','f','t','prev','next','q','r','m','esc','v','p','w','s','a','d'];
const retailMenuPad=['enter','esc','f','g','q','e','minus','plus','m','esc','v','p','w','s','a','d'];
const closetMenuPad=['enter','esc','f',' ','prev','next','minus','plus','m','esc','v','p','w','s','a','d'];
const stereoPad={
  book:['enter','esc','v','g','prev','next','w','s','m','esc','plus','p','w','s','a','d'],
  field:['enter','esc','f','t','prev','next','z','c','g','esc','r','q','w','s','a','d'],
  report:['enter','esc','r','esc','prev','next','minus','plus','m','esc','v','p','w','s','a','d'],
  coda:[' ','esc','p','enter','prev','next','minus','plus','m','esc','v','v','w','s','a','d']
};
const streetsPad=['enter','esc','f','e','prev','next','q','g','m','esc','r','p','w','s','a','d'];
const shuttlePad=[' ','esc','q','e','a','d','a','d','t','esc','r','v','w','s','a','d'];
const crewPad=['enter','esc','f','t','prev','next','minus','plus','m','esc','v','p','w','s','a','d'];
export const gameButtons={' ':'A','1':'LB+RB','4':'按住 RS',x:'←',c:'B',f:'X',e:'Y',q:'LB',b:'RB',s:'LT',w:'RT',m:'查看',esc:'菜单',shift:'LS',v:'RS',g:'↑',p:'↓',z:'→',t:'←',a:'左摇杆',d:'左摇杆',enter:'A'};
const hot=['1','4','a','d','w','s',' ','shift','c','b','q','e'];
// Ordinary desktop movement has independent parkour and cable actions.
// Scripted events, touch, gamepad and special modes keep their own bindings.
export function freeFoot(g,observe=false){
 const s=g.d.step,p=g.p;
 return g.onFoot&&!p.board&&!p.surf&&(observe||!(g.d.pilot&&(g.d.run||g.d.goal)))&&!g.d.lift&&!g.spring?.active&&
   !g.plane.s&&!g.transit.s&&!g.tram.s&&!g.cycle.s&&!g.birds.s&&!g.storm.s&&
   !g.skyway.s&&!g.theatre.s&&!g.pageant.s&&!g.yun?.s?.tide&&!g.yun?.s?.challenge&&
   !s?.drill&&!s?.basket&&!s?.minute&&!s?.petal&&!s?.take&&!s?.swift&&!s?.paint&&!s?.bell&&!s?.cloud&&!s?.orbit
}
export function jumpMode(g){
 const p=g.p;
 return freeFoot(g,true)&&!p.aim&&!p.zip&&!p.fork&&!p.swivel&&!g.keys.has('q')
}
export function controls(g,ui){
 let desktopKeys=false;
 let pressed=new Map(),gesture=null,finger=null,stick=null,prevState=new Uint8Array(20),padConnected=false,device=-1,held=new Map(),pausePad=false,lastPad='',nextPad=0;
 let tabDown=false,justTouch=false,now=0,caps=false;
 const stickPad=$('phone');
 let orbitPress=null;
 const canTurn=()=>g.active&&!g.panel&&g.onFoot&&!g.p.surf&&!g.plane.s&&!g.transit.s&&!g.tram.s&&!g.cycle.s&&!g.birds.s&&!g.storm.s&&!g.skyway.s&&!g.pageant.deck;
 let cfg=()=>g.book.save.settings;
 const down=(k,source)=>{
    let set=pressed.get(k);if(!set)pressed.set(k,set=new Set());
    set.add(source);g.keys.add(k)
 };
 const up=(k,source='key')=>{
    if(k==='v'&&orbitPress?.source===source){
       let wasHeld=orbitPress.long;orbitPress=null;
       if(wasHeld)up('4',source);else if(canTurn())g.changeView();
       return
    }
    let keys=pressed.get(k);
    if(keys){keys.delete(source);if(keys.size)return;pressed.delete(k)}
    g.keys.delete(k);
    if(g.d?.step?.basket&&['f','enter','q'].includes(k))basketUp(g,g.d.step.basket,k);
    ui.release?.(k)
 };
 function reset(){
    g.fly?.cancelInput?.();
    if(g.wheelie?.s.touch&&g.panel!=='debug')g.wheelie.clear();
    if(gesture)g.drag(null);
    cursor.end(gesture?.id);cursor.sync();
    orbitPress=null;pressed.clear();gesture=null;stick=null;g.keys.clear();held.clear();
    for(let el of all('#phone .held'))el.classList.remove('held');
    let s=$('stickCap');if(s)s.style.transform='';
    g.analog(0)
 }
 function cycle(){
    const c=['auto',...songs.map(s=>s.id),'off'],v=c[(c.indexOf(cfg().channel)+1)%c.length];
    g.sound.select(v);cfg().channel=v;g.book.persist(false);
    let song=g.sound.song;
    ui.toast(v==='auto'?'电台  ·  自动换台':!song?'已关闭车载电台':song.station+'   '+song.title,2.36)
 }
 function press(k,src='key',repeat=false,e){
    if(!k)return;
    g.sound.unlock();
    if(k==='n'&&!repeat){ui.action('mute');return}
    if(k==='back'&&g.active&&!g.d.run&&(!g.panel||g.panel==='pause')){if(!repeat)ui.action('rewindFilm');return}
    if(k==='k'&&e?.shiftKey&&!repeat&&(!g.panel||g.panel==='pause')){ui.action('editor07');return}
    if(k==='o'&&e?.shiftKey&&!repeat&&(!g.panel||g.panel==='pause')){ui.action('windpost');return}
    if(k==='i'&&e?.shiftKey&&!repeat&&!g.panel){ui.action('wharf');return}
    if(k==='p'&&e?.shiftKey&&!repeat&&!g.panel){ui.action('silver');return}
    if(k==='j'&&e?.shiftKey&&!repeat&&!g.panel){ui.action('yun:tide');return}
    if(k==='l'&&e?.shiftKey&&!repeat&&!g.panel){ui.action('yun');return}
    if(!g.active||g.panel){
       if(['ear','flat','lounge','photo','dial','finder','scope','seagame','folks','retail'].includes(g.panel))down(k,src);
       ui.key(k,repeat,e);return
    }
    if(repeat)return;
    if(g.yun?.s&&g.yun.key(k)){
       if(g.yun.s?.tide&&[' ','a','d'].includes(k))down(k,src);
       return
    }
    if(g.polar?.key(k)){
       if(src==='stick'&&(k==='a'||k==='d'))down(k,src);
       return
    }
    if(g.vanCast?.key(k)||g.skyroll?.key(k))return;
    if(g.onFoot&&g.p.surf){
       const r=g.p.surf;
       if(k==='t'){
          r.assist=!r.assist;
          g.sound.fx('latch',.412);
          ui.toast(r.assist?'白浪鸥帮你换道，亮金时松手':'换回手动选道',1.59);return
       }
       if(k==='r'){
          g.fly.surfStart(r.way).assist=r.assist;
          g.d.savePoint();g.snap();return
       }
       if(['f','enter','y','g','2','x','prev'].includes(k)){
          ui.toast(src==='key'?'先按 E 离开滑水板':src?.toString().startsWith('pad')?'按 Y 离开滑水板':'点「离开」展开飞翼',1.08);return
       }
       if(k==='1'||k==='4')return
    }
    if(k==='market'){ui.action('market');return}
    if(k==='minute'){ui.action('minute');return}
    if(k==='tram'){ui.action('tram');return}
    if(k==='petal'){ui.action('petal');return}
    if(k==='movies'){ui.action('movies');return}
    if(k==='next'){ui.action('flightclub');return}
    if(k==='cab'){ui.action('cab');return}
    if(k==='folks'){ui.action('folks');return}
    if(k==='shops'){ui.action('shops');return}
    if(k==='closet'){ui.action('closet');return}
    if(k==='crew'){ui.action('crew');return}
    if(k==='swap'){ui.action('changehost');return}
    if(k==='program'){ui.action('program');return}
    const practice=g.d.step?.drill;
    if(k==='school'){ui.action('school');return}
    if(practice){
       if(k==='f'||k==='enter'){ui.action('school');return}
       if(k==='r'||k==='t'){g.d.retry(k==='t'&&!practice.demo);return}
       if(['g','x','o','y','2'].includes(k))return;
       if(practice.demo&&(hot.includes(k)||k==='v'))return
    }
    if(k==='plus'){ui.action('bazaar');return}
    if(k==='minus'){g.plane.hangar();return}
    if(g.d.step?.basket&&(hot.includes(k)||['t','g','o','f','enter','v','r','x','y','2'].includes(k))){
       if(hot.includes(k)||k==='f'||k==='enter')down(k,src);
       basketPress(g,g.d.step.basket,k);return
    }
    if(g.d.step?.minute&&(hot.includes(k)||['t','g','o','f','enter','v','r','x','y','2'].includes(k))){
       if(hot.includes(k))down(k,src);
       minuteKeys(g,k);return
    }
    if(g.d.step?.petal&&(hot.includes(k)||['t','g','o','f','enter','v','r','x','y','2'].includes(k))){
       if(hot.includes(k))down(k,src);
       petalKeys(g,k,src);return
    }
    if(g.d.step?.take&&(hot.includes(k)||['t','g','o','f','enter','v','r','x','y','2'].includes(k))){
       if(hot.includes(k))down(k,src);
       takeKey(g,g.d.step.take,k);return
    }
    if(g.d.step?.swift&&(hot.includes(k)||['t','g','o','f','enter','v','r','x','y','2'].includes(k))){
       if(hot.includes(k)){
          down(k,src);
          if(k===' '&&g.d.step.ready&&!g.d.pilot)g.fly.input(k)
       }
       swiftKeys(g,k);return
    }
    if(g.d.step?.paint&&(hot.includes(k)||['t','g','f','enter','v','r','x','y','2'].includes(k))){
       if(k==='w'||k==='s'||k===' '){down(k,src);if(k===' ')g.fly.input(k)}
       if(k==='f'||k==='enter')g.fly.input(k);
       paintKeys(g,k);return
    }
    if(g.d.step?.bell&&(hot.includes(k)||['t','g','f','enter','v','r','x','y','2'].includes(k))){
       if(k===' '||k==='q'||k==='b'||k==='f'||['w','s','a','d'].includes(k)){
           down(k,src);
           if(k===' ')g.fly.input(k)
       }
       bellKeys(g,k);return
    }
    if(g.plane.s&&(hot.includes(k)||['t','g','f','enter','v','r','x','y','o','2'].includes(k))){
       if(hot.includes(k)||k==='f'||k==='enter')down(k,src);
       g.plane.key(k);
       if(!g.plane.s&&k===' ')down(k,src);
       return
    }
    if(g.theatre.s&&(hot.includes(k)||['t','g','f','enter','v','r','x','y','o','2'].includes(k))){
       if(hot.includes(k)||k==='f'||k==='enter')down(k,src);
       g.theatre.key(k);return
    }
    if(k==='0'){ui.action('bill');return}
    if(k==='9'){ui.action('depot');return}
    if(g.tram.s&&(hot.includes(k)||['v','t','f','g','r','x','enter','2','o','y'].includes(k))){
       if(hot.includes(k))down(k,src);
       g.tram.key(k);
       if(!g.tram.s&&k===' ')down(k,src);
       return
    }
    if(g.tram.roof&&k==='e'){g.tram.spring();return}
    if(g.transit.s&&(hot.includes(k)||['v','t','f','g','r','x','enter','2','o','y'].includes(k))){
       if(hot.includes(k)||k==='f'||k==='enter')down(k,src);
       g.transit.key(k);
       if(!g.transit.s&&!g.tram.s&&k===' ')down(k,src);
       return
    }
    if(k==='8'){ui.action('airdesk');return}
    if(k==='7'){ui.action('rings');return}
    if(k==='6'){ui.action('journeys');return}
    if(k==='5'){ui.action('scope');return}
    if(k==='3'){ui.action('home07');return}
    if(g.tram.roof&&k==='t'){ui.action('tram');return}
    if(g.p.board?.liner){
       if(k==='g'){g.rose.film.take();return}
       if(k==='t'||k==='2'){ui.action('bazaar');return}
    }
    if(k==='2'){if(!g.d.step?.cloud&&!g.d.step?.orbit)g.cycle.toggle();return}
    if(k==='1'&&(!g.onFoot||g.cycle.s||g.skyway.s||g.birds.s||g.storm.s))return;
    if(k==='tab'||k==='esc'){ui.show('pause');return}
    if(k==='m'){ui.show('map');return}
    if(k==='u'){ui.action('after');return}
    if(k==='p'){ui.photo();return}
    if(k==='h'){ui.visibility();return}
    if(g.pageant.s&&(hot.includes(k)||['x','t','r','f','g','enter','v'].includes(k))){
       let chase=g.pageant.s.phase==='chase';
       if(hot.includes(k)||k==='f'||k==='enter')down(k,src);
       if(chase&&hot.includes(k))g.fly.input(k);
       g.pageant.key(k);return
    }
    if(g.storm.s&&(hot.includes(k)||['x','t','r','f','g','enter','v'].includes(k))){
       if(hot.includes(k)||k==='f'||k==='g')down(k,src);
       g.storm.key(k);return
    }
    if(g.cycle.s&&(hot.includes(k)||['f','enter','t','r'].includes(k))){
       if(k==='r'){g.cycle.rewind();return}
       if(k==='t'){g.d.toggleGuide();return}
       if(hot.includes(k))down(k,src);
       g.cycle.input(k);return
    }
    if(!g.onFoot&&(k==='q'||k==='c'&&typeof src==='number')&&g.spring.can()){
       g.turns.press(typeof src==='number'?k==='q'?-1:1:0);return
    }
    if(k==='e'&&!g.onFoot){
       if(g.p.foil){g.foilJump();return}
       if(g.spring.can()){g.spring.launch();return}
    }
    if(g.d.step?.cloud&&['y','x','f','enter','g','o','4','e',' ','v','shift','2'].includes(k))return;
    if(k==='b'&&typeof src==='number'&&g.wheelie.can()){
       g.wheelie.tap();return
    }
    if(k==='b'&&!g.onFoot&&g.p.style===11&&g.p.mesh.userData.flick){
       g.sound.fx('ratchet',.31);ui.toast(g.p.mesh.userData.flick()?'追光 84　·　升起翻灯':'追光 84　·　收起翻灯',1.26);return
    }
    if(k==='v'){
       if(src!=='key'&&canTurn())orbitPress={source:src,age:0,long:false};else g.changeView();return
    }
    if(k==='4'&&!canTurn())return;
    if(g.d.step?.orbit&&['y','x','f','enter','g','o','c','1','e','q',' ','b'].includes(k))return;
    if(k==='y'){g.birds.toggle();return}
    if(g.birds.s&&(hot.includes(k)||['f','enter','t'].includes(k))){
       if(hot.includes(k))down(k,src);
       g.birds.input(k);return
    }
    if(k==='prev'&&g.onFoot&&!g.d.run&&!g.cycle.s&&!g.skyway.s&&!g.birds.s&&!g.plane.s){
       const o=cfg();o.longCable=!o.longCable;g.book.persist(false);
       g.sound.fx('latch',.37);
       if(o.touch)ui.toast(o.longCable?'长索　·　按住长索，金色松手。摇杆上下调绳长':'连荡　·　按住飞索连续换索',2.45);
       else ui.toast(o.longCable?'长索　·　按住左键，金色松手。W 收短，S 放长':'连荡　·　按住左键摆荡，松手腾空',2.67);return
    }
    if(k==='o'){g.lineTrace.toggle();return}
    if(k==='j'){ui.show('events');return}
    if(k==='i'){ui.show('archive');return}
    if(k==='k'){ui.show('garage');return}
    if(k==='l'){ui.show('quests');return}
    if(k==='z'){cycle();return}
    if(k==='x'||k==='t'&&!g.d.run&&g.onFoot&&!g.d.goal&&!g.skyway.s||k==='e'&&g.skyway.s&&!g.skyway.s.race&&src!=='key'){g.skyway.toggle();return}
    if(k==='t'){g.d.toggleGuide();return}
    if(k==='g'){if(!g.cam.userData.wrist?.dial.choose())g.d.emitScan();return}
    if(k==='enter'){if(!g.d.cashout())g.d.interact();return}
    if(k==='f'){g.d.interact();return}
    if(k==='r'){g.d.back();return}
    if(k===' '&&src==='key'&&freeFoot(g,true)){
       if(g.p.pounce?.state<2||jumpMode(g))g.fly.input('jump');
       return
    }
    if(k==='line'){
       g.fly.input(k);down(k,src);return
    }
    if(hot.includes(k)){
       if(k==='shift'&&g.d.job?.rally&&g.race.s.charge>=1)g.race.s.request=.174;
       if(g.skyway.s)g.skyway.input(k);else if(g.onFoot)g.fly.input(k);
       down(k,src)
    }
 }
 const clearTyping=()=>{if(document.activeElement instanceof HTMLElement&&!document.activeElement.matches('input,select'))document.activeElement.blur()};
 function thumb(){
    const cv=$('joystick');
    if(!cv)return;
    function point(e){
       const b=cv.getBoundingClientRect();
       let x=(e.clientX-b.x-b.width/2)/(b.width*.39),y=(e.clientY-b.y-b.height/2)/(b.height*.39);
       let l=Math.max(1,Math.hypot(x,y));x/=l;y/=l;
       $('stickCap').style.transform='translate('+(x*b.width*.31*(cfg().southpaw?-1:1))+'px,'+(y*b.height*.31)+'px)';
       for(let [k,on] of [['a',x<-.235],['d',x>.235],['w',y<-.36],['s',y>.51]]){
          const active=pressed.get(k)?.has('stick');
          if(on&&!active)press(k,'stick');else if(!on&&active)up(k,'stick')
       }
       g.analog(Math.abs(x)>.19?x:0)
    }
    cv.onpointerdown=e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);stick=e.pointerId;point(e)};
    cv.onpointermove=e=>{if(stick===e.pointerId)point(e)};
    cv.onpointerup=cv.onlostpointercapture=cv.onpointercancel=e=>{
       if(stick!==e.pointerId)return;
       stick=null;for(let k of 'adws')up(k,'stick');g.analog(0);$('stickCap').style.transform=''
    }
 }
 // A pad command fires on pointerdown, and it may open a menu directly
 // under that finger. Suppress the touch compatibility click, which would
 // otherwise activate a second button on pointerup. Real menu taps are
 // outside this subtree, and pointer events still support multiple fingers.
 stickPad.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 function createPad(){
    const btn=(k,label,id,cl='')=>'<button class="'+cl+'" id="p'+id+'" data-key="'+k+'">'+label+'</button>';
    stickPad.innerHTML='<div id="joystick"><i></i><b id="stickCap"></b></div>'+
     btn('trim','放长','wingtrim','wingtrim')+btn('s','减速','s')+btn('shift','冲刺','shift')+btn('w','前进','w')+btn(' ','飞索','space','strong')+btn('e','跳跃','e','flight')+
     btn('q','收索','q','flight')+btn('1','双索','bow','flight')+btn('c','俯冲','c','flight')+btn('b','翻滚','b','flight')+
     btn('f','互动','f')+btn('g',icon('scan')+'<span>扫描</span>','g')+btn('r',icon('repeat')+'<span>复位</span>','r')+btn('v',icon('eye')+'<span>视角</span>','v')+btn('t',icon('compass')+'<span>领航</span>','t')+filmControls(btn)+petalControls(btn)+minuteControls(btn)+basketControls(btn);
    for(let b of all('[data-key]',stickPad)){
       let key=b.dataset.key,move,touchKey;
       if(key==='trim'){
          // A two-thumb layout for rope trials. The second control sends the
          // same events as the full buttons, with independent pointer capture.
          const pointers=new Map();
          b.onpointerdown=e=>{
             const pair=b.dataset.trim;
             if(!pair||!g.d.step?.swift)return;
             e.preventDefault();b.setPointerCapture(e.pointerId);
             const a=pair.split('+');pointers.set(e.pointerId,a);
             b.classList.add('held');
             for(const k of a)press(k,e.pointerId)
          };
          b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
             const list=pointers.get(e.pointerId);
             if(!list)return;
             for(const k of list)up(k,e.pointerId);
             pointers.delete(e.pointerId);
             if(!pointers.size)b.classList.remove('held')
          };
          continue
       }
       b.onpointerdown=e=>{
          if(['g','r','v','t','f'].includes(key))g.sound.fx('ui',.61);
          touchKey=g.plane.s&&key==='1'?'x':g.skyway.s?(key==='q'?'a':key==='e'?'d':key):key;
          if(touchKey==='q'||touchKey==='1')move={x:e.clientX,y:e.clientY,id:e.pointerId};
          e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('held');press(touchKey,e.pointerId)
       };
       if(key==='q'||key==='1')b.onpointermove=e=>{
          if(move?.id!==e.pointerId||g.d.step?.take||g.d.step?.petal||g.d.step?.minute||g.d.step?.basket)return;
          g.glance(e.clientX-move.x,e.clientY-move.y,true);move.x=e.clientX;move.y=e.clientY
       };
       b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(e.pointerId===move?.id)move=null;up(touchKey||key,e.pointerId);b.classList.remove('held')}
    }
    thumb()
 }
 createPad();
 document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing||e.target?.matches?.('textarea,input:not([type=range])'))return;
    let k=codes[e.code];
    if(!k)return;
    if(g.panel==='editor07'&&e.target?.matches?.('select,input[type=range]')&&e.code!=='Escape')return;
    if(e.target?.matches?.('input[type=range]')){
       if(['Home','End','PageUp','PageDown'].includes(e.code))return;
       if(['a','d','w','s'].includes(k)&&!['dial','finder','photo','scope'].includes(g.panel))return
    }
    if(k==='tab'&&(g.panel||!g.active)&&g.panel!=='photo')return;
    if(['enter',' '].includes(k)&&e.target?.matches?.('button:focus-visible')&&e.target.getClientRects().length&&!g.active&& !g.panel)return;
    e.preventDefault();padConnected=false;
    if(['w','a','s','d'].includes(k))desktopKeys=true;
    press(k,'key',e.repeat,e)
 });
 document.addEventListener('keyup',e=>{
    let k=codes[e.code];if(k)up(k,'key')
 });
 const play=$('world');
 const playable=()=>g.active&&!g.panel&&!g.d?.step?.paint;
 const cursor=worldCursor(play,playable,pause,(x,y,edge)=>{
    if(edge&&padConnected||!cursor.enabled)return;
    padConnected=false;desktopKeys=true;g.glance(x,y,true)
 },
    ()=>!padConnected&&!g.d?.step?.drill?.demo&&!document.getElementById('hud')?.hidden,
    ()=>g.active&&g.panel==='dialog');
 play.addEventListener('contextmenu',e=>e.preventDefault());
 play.onpointerdown=e=>{
    if(!playable()||gesture)return;
    e.preventDefault();
    let mouse=e.pointerType==='mouse'||e.type==='mousedown';
    desktopKeys=mouse;padConnected=false;
    clearTyping();g.sound.unlock();
    cursor.begin(e);
    let k=null;
    if(mouse&&g.onFoot&&!g.birds.s&&!g.cycle.s){
       if(e.button===2)k=g.storm.s&&!g.plane.s?'f':'q';
       else if(!g.plane.s&&e.button===0)k=g.theatre.s?'b':freeFoot(g,true)?'line':' ';
       else if(!g.plane.s&&e.button===1)k='1'
    }
    gesture={x:e.clientX,y:e.clientY,id:e.pointerId,k,mouse,button:e.button};
    g.drag(gesture);if(k)press(k,'mouse')
 };
 play.onpointermove=e=>{
    if(cursor.move(e))return;
    if(gesture&&e.pointerId===gesture.id&&playable()){
       g.glance(e.clientX-gesture.x,e.clientY-gesture.y,true);
       gesture.x=e.clientX;gesture.y=e.clientY
    }
 };
 function endDrag(){
    if(!gesture)return;
    const {id,k}=gesture;gesture=null;g.drag(null);
    cursor.release(id);if(k)up(k,'mouse')
 }
 play.onpointerup=play.onpointercancel=play.onlostpointercapture=e=>{
    if(e.type==='lostpointercapture'&&cursor.owns())return;
    if(gesture?.id===e.pointerId)endDrag()
 };
 // Mouse capture would hide HUD buttons. A release outside the canvas
 // or a MouseEvent-only release during pointer lock must still end a cast.
 document.addEventListener('pointerup',e=>{if(gesture?.id===e.pointerId)endDrag()},true);
 document.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId)endDrag()},true);
 // Chromium can report a second mouse button as a chord with no
 // pointerdown. Right-click while swinging still works like Q.
 play.addEventListener('mousedown',e=>{
    if(e.button===2&&gesture?.k==='line'&&playable()&&g.onFoot)press('q','chord')
 });
 document.addEventListener('mouseup',e=>{
    if(pressed.get('q')?.has('chord')&&!(e.buttons&2))up('q','chord');
    if(gesture?.mouse&&(!e.buttons||gesture.button===e.button))endDrag()
 },true);
 play.addEventListener('pointerenter',e=>{
    if(!cursor.owns()&&gesture?.mouse&&e.pointerType==='mouse'&&!e.buttons)endDrag()
 });
 document.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')desktopKeys=false
 },true);
 function pause(){
    reset();
    if(g.active&&!g.panel){ui.show('pause');g.d.savePoint();g.book.flush()}
 }
 window.addEventListener('blur',pause);
 window.addEventListener('gamepadconnected',e=>{device=e.gamepad.index;ui.toast('手柄已连接')});
 window.addEventListener('gamepaddisconnected',e=>{if(device===e.gamepad.index){padConnected=false;device=-1;prevState.fill(0);pause()}});
 // Only probe occasionally when no controller is present. The connection
 // event sets device synchronously, bypassing the idle interval.
 let probeAt=0;
 const dead=v=>Math.abs(v||0)<.155?0:Math.sign(v)*(Math.abs(v)-.155)/.845;
 const directions=['a','d','w','s'];
 function poll(dt){
   cursor.sync(dt);now+=dt;
   if(orbitPress&&!orbitPress.long&&canTurn()&&(orbitPress.age+=dt)>.167){
       orbitPress.long=true;press('4',orbitPress.source)
   }
   if(!navigator.getGamepads||device<0&&now<probeAt)return;
   let pads;
   try{pads=navigator.getGamepads()}catch{return}
   let pad=pads[device];
   if(!pad)for(let p of pads)if(p){device=p.index;pad=p;break}
   if(!pad||!pad.connected){probeAt=now+.25;return}
   let meta=!g.active||!!g.panel,keys=meta?panelButtons:buttons,a=pad.axes,l=pad.buttons;
   if(!meta&&g.yun?.s)keys=g.yun.s.challenge||g.yun.s.tide?yunRacePad:yunPad;
   if(!meta&&g.polar?.s.active)keys=polarPad;
   if(!meta&&g.d.step?.basket)keys=basketPad;
   if(!meta&&g.d.step?.minute)keys=minutePad;
   if(!meta&&g.d.step?.petal)keys=petalPad;
   if(g.panel==='stereo')keys=stereoPad[ui.room?.page]||panelButtons;
   if(g.panel==='crew')keys=crewPad;
   if(g.panel==='basket')keys=basketMenuPad;
   if(g.panel==='market')keys=marketMenuPad;
   if(g.panel==='retail')keys=retailMenuPad;
   if(g.panel==='closet')keys=closetMenuPad;
   if(g.panel==='folks')keys=ui.room?.page==='match'?shuttlePad:streetsPad;
   const x=dead(a[0]),y=dead(a[1]);
   for(let i=0;i<20;i++){
      const active=i<16?!!l[i]?.pressed||l[i]?.value>(i===6||i===7?.18:.5):
         i===16?x<-.18:i===17?x>.18:i===18?y<-.36:y>.4;
      const key=i<16?keys[i]:directions[i-16];
      if(active&&!prevState[i]){
         padConnected=true;
         lastPad=key;nextPad=now+.36;
         held.set(i,key);
         press(key,'pad'+i)
      }else if(!active&&prevState[i]){up(held.get(i)||key,'pad'+i);held.delete(i)}
      else if(active&&meta&&key===lastPad&&now>nextPad&&directions.includes(key)){
         ui.key(key,true);nextPad=now+.115
      }
      prevState[i]=+active;
   }
   if(meta)return;
   if(!stick&&padConnected)g.analog(x);
   let dx=dead(a[2]),dy=dead(a[3]);
   if(dx||dy)g.glance(dx*dt*493,dy*dt*347)
 }
 function vibrate(len,power){
   if(!padConnected||!cfg().rumble||cfg().soften)return;
   try{navigator.getGamepads()[device]?.vibrationActuator?.playEffect('dual-rumble',{duration:len*1000,strongMagnitude:power,weakMagnitude:power*.5})?.catch(()=>{})}catch{}
 }
 return {press,release:up,reset,poll,vibrate,syncCursor:cursor.sync,get locked(){return cursor.owns()},
    get desktop(){return !padConnected&&(desktopKeys||cursor.owns())},
    get pad(){return padConnected},get connected(){return device!==-1},cycle}
}
