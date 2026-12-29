import * as T from 'three';
import {$,one,style,cap,cls,set,html,key,pad,len,swatch,timer} from './design';
import {angles} from './aerocam';
import {span,delta} from './aerodynamics';
import {gameButtons} from './controls';
const {cos,sin,PI,abs,round,min,max,atan2,hypot}=Math;
const north=['北','东北','东','东南','南','西南','西','西北'];
const v3=new T.Vector3();
export function aviaHud(g){
 const root=document.createElement('section');
 root.id='avian';root.hidden=true;
 root.innerHTML='<button id="apManifest" data-act="hangar"><header><b id="apFlag"></b><small id="apRoute"></small><strong id="apAuto"></strong></header>'+
 '<div class="apDest"><span id="apName"></span><i id="apRange"></i></div><div class="apBar"><i></i></div>'+
 '<div id="apLeg"></div></button><div id="apCourse"><div><b id="apBearing"></b><span id="apCommand"></span></div><svg viewBox="0 0 220 20"><path id="apTick" d="'+
 Array.from({length:31},(_,i)=>'M'+(i*11-55)+' 1v'+(i%5===0?12:i%5===2?8:6)).join(' ')+'"/><path id="apPointer" d="M105 19L110 10L115 19Z"/></svg></div>'+
 '<div id="apGauges"><header><span id="apMode"></span><i id="apSlope"></i></header><div id="apDisplay"><div><strong id="apKph"></strong><small>KM/H</small></div><div><b id="apMetres"></b><small>ALT · M</small></div></div>'+
 '<div id="apBooster"><i></i></div><footer><span id="apClear"></span><b id="apFuel"></b></footer></div>'+
 '<div id="apAim"><i></i><b id="apPoint"></b></div><div id="apWait"><span></span><strong></strong></div>'+
 '<div id="apDuty"><strong></strong><b></b><small></small></div><div id="apStreak"><b></b></div>'+
 '<section id="apLens"><div><span class="apBlip"></span> YF 07　/　云上摄影社 <b></b></div><i></i><em></em><strong></strong></section>'+
 '<div id="apKeys"></div>';
 $('hud').appendChild(root);
 let lock='',avoid=[];
 function nudge(x,y,w,h,hand){
    const layout=[w,h,hand,g.book.save.settings.large].join('/');
    if(layout!==lock){
       lock=layout;
       avoid=['apGauges','apManifest'].map(id=>$(id).getBoundingClientRect())
    }
    // Keep the distance label clear of the altimeter and the route card.
    // Cache the layout so we only read bounds again after a resize.
    let moved=false;
    for(const r of avoid){
       if(r.width>0&&x>r.left-64&&x<r.right+64&&y>r.top-41&&y<r.bottom+41){
          y=r.top<h*.47?r.bottom+41:r.top-41;moved=true
       }
    }
    return [y,moved]
 }
 let old=null,head=$('apManifest'),aim=$('apAim'),wait=$('apWait');
 function project(v,q){
   const w=innerWidth,h=innerHeight;
   let x=.5*w,y=.5*h;
   const has=q&&g.book.save.settings.guidance,dx=q?.x-v.x,dz=q?.z-v.z,d=has?span(v,q):0;
   aim.hidden=!has||d<9&&abs(v.y-q.y)<11;
   if(aim.hidden)return;
   const base=q.y+(q.type?0:2.1);
   v3.set(q.x,base,q.z).applyMatrix4(g.cam.matrixWorldInverse);
   let front=v3.z<0,sign=v3.x<0?-1:1;
   v3.applyMatrix4(g.cam.projectionMatrix);
   if(!front){x=sign===-1?0:w;y=h*.474}
   else{x*=v3.x+1;y*=1-v3.y}
   let pad=h<470?37:w<560?38:w>749?78:48;
   let hand=g.book.save.settings.touch;
   let low=hand?(w<570?h*.683:h*.617):h*.748;
   let lowX=x<pad,highX=x>w-pad,edge=lowX||highX,upper=y<h*.269;
   let near=!edge&&front&&y>h*.262&&y<low;
   x=cap(x,pad,w-pad);y=cap(y,edge?.423*h:.278*h,edge?.614*h:low);
   if(!front)y=.459*h;
   if(hand&&w>h&&h<544&&(x<194||x>w-246)&&y>h-211){
      y=cap(h*.384,135,190);x=cap(x,51,w-51)
   }
   const [adjusted,moved]=nudge(x,y,w,h,hand);
   if(moved){near=false;upper=adjusted>y;y=adjusted}
   aim.style.transform='translate(-50%,-50%) translate('+round(x)+'px,'+round(y)+'px)';
   let diff=q.y-v.y;
   let alt=abs(diff)>6.571?(diff>0?'↑':'↓')+round(abs(diff))+' m':'同高';
   set('apPoint',q.type&&d<18?alt:d<36?len(d):len(d)+(abs(diff)>17&&w>749&&!edge?'  '+alt:''));
   cls(aim,'off',!near);style(aim,'yaw',(lowX?-90:highX?90:upper?0:180)+'deg');
   cls(aim,'land',d<95);
   cls(aim,'inside',!!q.type&&terminal(q)&&d<19)
 }
 function terminal(q){return !['gate','roll'].includes(q.type)}
 return ()=>{
    const v=g.plane.s;
    if(!v&&!old)return;
    if(v!==old){
       lock='';
       if(!v)cls(document.body,'apShooting',false);
       cls(document.body,'inPlane',v);old=v;root.hidden=!v
    }
    if(!v)return;
    const touch=g.book.save.settings.touch,padOn=g.controls().pad,small=innerWidth<611||innerHeight<480;
    const name=(k,t)=>touch?t:padOn?gameButtons[k]||t:k===' '?'空格':k.toUpperCase();
    const kq=name('q','悬停'),hand=name('t','领航'),interact=name('f','互动'),rotate=name('b','翻滚');
    let q=v.target,station=v.pad,course=v.log;
    const deck=v.wow&&v.first.marine,chasing=v.plan?.q?.marine,soon=!v.wow&&!v.plan&&g.plane.atSea();
    let fw=v.wow,mode=angles[v.angle],r=q?span(v,q):0,dist=station?span(v,station):1000;
    let climb=v.vy>1.749?1:v.vy< -1.749?-1:0;
    let power=round(v.charge*100),yaw=(round(v.a*180/PI)%360+360)%360;
    let cue=v.cast>0?'垂直起飞':deck?'机轮锁定':chasing?'追船进场':v.warning>0?'注意拉升':v.rollLife>0?'轴向翻滚':v.auto?'自动驾驶':v.plan?'辅助进场':v.cargo?'吊运中':fw?v.speed>4?'滑跑':'停机':v.brake?'悬停':v.boost?'加力':'手动飞行';
    let auto=!!v.auto;
    let code=course?course.e.no:q?.code||v.first.code;
    let hue=course?course.tone:q?.color??0xff825d;
    style(root,'ap-Hue',swatch(hue));style(root,'ap-power',v.charge*100+'%');
    set('apFlag',code);set('apAuto',cue);set('apRoute',course?course.e.name:'云帆飞行队');
    set('apName',q?.name||(fw?v.first.name:'自由飞行'));set('apRange',q?len(r):'07');
    style(head,'route',course?course.k/course.e.legs.length*100+'%':q?100*(1-cap(r/max(42,span(v.first,q))))+'%':'100%');
    let doc=$('apDuty'),streak=$('apStreak'),lens=$('apLens');
    doc.hidden=!course;streak.hidden=!v.tagTime;lens.hidden=!v.cameraPass;
    cls(document.body,'apShooting',v.cameraPass);
    if(v.cameraPass){
       let im=v.cameraPass;
       set(lens.querySelector('strong'),im.q.name);
       set(lens.querySelector('b'),im.time<1.66?'取景中':'快门');
       style(lens,'apflash',g.book.save.settings.soften?0:cap(1-abs(im.time-1.699)*9.67));
       style(lens,'apsize',1.58-.58*cap(im.time/1.625))
    }
    if(course){
       set(doc.children[0],timer(course.t,false));
       set(doc.children[1],course.score+' 分');
       set(doc.children[2],(course.k+1)+' / '+course.e.legs.length);
       if(v.tagTime){
          set(streak.children[0],v.tagText);
          streak.style.opacity=cap(3.8*v.tagTime)
       }
    }
    let move=fw?(v.first.i===13?name('w','前进')+' 滑跑　'+name('e','上升')+' 垂直起飞':name('e','上升')+' 起飞　'+interact+' 下机'):v.plan&&!auto?'靠近平台  ·  '+interact+' 取消进场':auto?hand+' 接管  ·  '+mode:dist<95?interact+' 进场  ·  '+kq+' 悬停':touch?'转向找航标  ·  '+hand+' 自动驾驶':name('g','换点')+' 换站　'+hand+' 自动　'+name('v','视角')+' 切换视角';
    if(deck)move=interact+' 下机逛夜市　'+name('e','上升')+' 起飞';
    else if(v.cast>0)move='正在离开甲板　·　'+name('v','视角')+' 切换视角';
    else if(chasing)move='保持航向　·　'+interact+' 取消进场';
    else if(soon)move=interact+' 降落海棠号　·　'+kq+' 悬停';
    if(course)move=auto?'辅助飞行中　·　'+hand+' 接管':v.advice||move;
    set('apLeg',move);
    let compass=north[round(yaw/45)%8]+' '+pad(yaw,3)+'°';
    set('apBearing',compass);
    let br=q?delta(v.a,atan2(q.x-v.x,v.z-q.z)):0;
    let tag=!q?'巡航':abs(br)<.083?'正前':(br<0?'◀ 左 ':'右 ▶ ')+round(abs(br)*180/PI)+'°';
    set('apCommand',tag);
    $('apTick').setAttribute('transform','translate('+(-yaw%25*2.2)+' 0)');
    set('apKph',round(3.6*v.speed));set('apMetres',round(v.y));set('apMode',v.warning>0?'近地警告':v.gear>.731?'起落架放下':mode);
    set('apClear','净空 '+round(v.agl)+' m');
    set('apSlope',(climb>0?'▲ +':climb<0?'▼ −':'━ ')+round(abs(v.vy))+' m/s');set('apFuel',v.hot?'冷却':power+'%');
    cls(root,'highVel',v.boost||v.rollLife>0);cls(root,'apDanger',v.warning>0||v.dead>.327);
    project(v,q);
    wait.hidden=!v.toastWait;
    if(v.toastWait){
       set(wait.querySelector('strong'),v.toastWait);
       style(wait,'hold',cap(v.hold||0)*100+'%')
    }
    if(touch){
       for(let e of ['pc','pe','pq','pb','pg','pt','pf','pspace'])$(e).hidden=false;
       set('pw','前进');set('ps','后退');set('pe','上升');set('pc','下降');set('pq','悬停');set('pb','翻滚');
       set('pspace',v.mission?'提示':fw?'起飞':'离机');set('pshift','加力');
       set('pf',v.mission?v.hintBtn||'互动':fw?'下机':v.plan?'取消':soon?'追船':'进场');
       set(one('#pt span'),auto?'手动':'领航');set(one('#pg span'),v.mission?'机库':'换站');
       set(one('#pr span'),v.mission?'重试':'归位');$('pbow').hidden=!(!v.mission&&!fw);
       if(!$('pbow').hidden)set('pbow','展翼');
       cls($('pt'),'selected',auto)
    }else{
       let labels=fw?[['w','前进'],['e','起飞'],['t','领航'],['f','下机'],['v','视角']]:[['w','加速'],['e','爬升'],['c','下降'],['q','悬停'],['b','翻滚'],['shift','加力']];
       if(v.mission)labels.push(['f',v.hintBtn||'互动'],['t',auto?'手动':'领航']);
       else if(!fw)labels.push([' ','接飞索'],['x','展翼']);
       html('apKeys',labels.slice(0,small?5:innerWidth<887?6:8).map(([k,l])=>key(padOn?(gameButtons[k]||k):k,l)).join(''));
       $('apKeys').hidden=!g.book.save.settings.captions
    }
 }
}
