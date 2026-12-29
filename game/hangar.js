import {action,icon,one,all,pad,len,key,number,swatch} from './design';
import {runway} from './vertiport';
import {ibisColors} from './ibis';
import {jobsAir,shelves,lessonWins,liveryRule,canPaint} from './airlog';
import {clockText} from './sky';
import {angles} from './aerocam';
import {strips,develop} from './filmstrip';
const nav=['自由飞行','出勤委托','机身涂装','航拍胶片'];
const tabs=['航线选择','飞行记录','涂装车间','云上摄影社'];
const paintNotes=['把第一点晚霞刷在翼尖，飞远了也认得出家里的那架飞机。','湖上的雾、老弄堂的青砖，还有奶奶藏在碗柜里的瓷碟。','气泡挨着气泡，冰块浮在最上面。这是飞行队的夏天。','深蓝色的信封，玫红色的邮票。午夜电台要向星星寄信了。','春天来了，朱鹮在江面掠过。它身上沾着一场樱花雨。','放映结束，银幕一片漆黑。一对闪着蓝光的机翼驶出画面。'];
const order=[13,14,...Array.from({length:13},(_,i)=>i)];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const tab=(a,t,v,cls='')=>action('yf:'+a,t,cls+(v?' isHere':''),'aria-pressed="'+!!v+'"');
const button=(a,t,cls='',disable=false)=>action('yf:'+a,t,cls,disable?'disabled':'');
const leg=(a,b,sel)=>tab('leg:'+a,b,sel,'legPick');
const setting=i=>i===0?'始发地':'目的地';
const meta=(ic,str)=>'<span>'+icon(ic)+str+'</span>';
export function hangar(g,api,data={}){
  const fields=g.plane.fields;
  let root=api.layer,book=g.book,s=book.save;
  let fly=g.plane.s,active=!!fly?.free;
  let mode=data.mode??(fly?.mission&&data.i==null?1:0),first=jobsAir.findIndex(v=>!s.records[v.id]),job=jobsAir.indexOf(g.d.run?.e);
  let at=data.at??(mode===1&&jobsAir[data.i]?data.i:job>=0?job:first>=0?first:0);
  let from=data.from??(active?fly.first.i:mode===0&&fields[data.i]?data.i:runway.i);
  let auto=[2,4,1,4,6,3,5,8,9,10,12,12,11,2,2];
  let to=data.to??(active&&mode===0&&fields[data.i]&&data.i!==fly.first.i?data.i:active&&fly.target?fly.target.i:auto[from]);
  let focus=data.focus??(active?1:0),angle=data.angle??fly?.angle??0;
  let paint=data.paint??(mode===2&&ibisColors[data.i]?data.i:s.livery);
  let roll=strips.findIndex(o=>s.aerialShots.includes(o.i));
  let frame=data.frame??(mode===3&&strips[data.i]?strips.findIndex(o=>o.i===data.i):Math.max(roll,0));
  let photos=strips.map(o=>s.aerialShots.includes(o.i)&&book.poster(14+o.i)),busy=false;
  const saved=photos.filter(Boolean).length;
  let sel=()=>[focus?to:from,at,paint,frame][mode];
  const head=()=>'<header class="yfHeader"><div class="yfSign">'+icon('plane')+'</div><div class="yfBrand"><small>YUNFAN   /   SQUADRON</small><h1>云帆飞行队</h1></div><nav>'+
     nav.map((n,i)=>tab('mode:'+i,n,i===mode)).join('')+'</nav>'+action('back',icon('close')+'<span>返回</span>','yfReturn','aria-label="返回"')+'</header>';
  function picture(i,name,note,id='',isFilm=false){
     let empty=isFilm&&!photos[i];
     return '<figure class="jetPic'+(isFilm?' photoYF':'')+(empty?' waiting':'')+'">'+
        (empty?'<div class="needPic">'+icon('camera')+'<span>等待曝光</span></div>':'<img alt="" draggable="false" data-engine="'+(isFilm?'f':'j')+i+'">')+
        '<i class="yfStamp">'+id+'</i><figcaption><small>'+note+'</small><h2>'+name+'</h2></figcaption></figure>'
  }
  function row(i,code,name,detail,tail='',cl=''){
     return tab('item:'+i,'<b>'+code+'</b><div><strong>'+name+'</strong><small>'+detail+'</small></div>'+tail,i===sel(),'yfRow '+cl)
  }
  function list(){
     let ok=[(s.airports.length+Number(s.rose.landings>0))+' / 15 着陆',lessonWins(s)+' / 14 完成',ibisColors.filter((_,i)=>canPaint(s,i)).length+' / 6 解锁',saved+' / 12 已冲印'][mode];
     let body='';
     if(mode===0)body=order.map(i=>{
         let f=fields[i],lock=active&&fly.wow&&i===from&&focus===1,other=(focus?from:to)===i;
         return row(i,f.code,f.name,f.district+'　·　'+Math.round(f.y)+' m',other?'<em>'+(lock?'当前':focus?'始发':'目的')+'</em>':(s.airports.includes(i)||i===14&&s.rose.landings)?icon('check'):'')
     }).join('');
     if(mode===1)body=jobsAir.map((e,i)=>{
        let best=s.records[e.id],t=shelves[e.chapter];
        let split=jobsAir[i-1]?.chapter!==e.chapter?'<div class="yfShelf"><b>'+t[1]+'</b>'+t[0]+'</div>':'';
        return split+row(i,e.no,e.name,clockText(e.hour)+'　·　'+fields[e.home].name,best?'<em class="yfWon m'+best.medal+'">'+icon('trophy')+number(best.value)+'</em>':'')
     }).join('');
     if(mode===2)body=ibisColors.map(([n,a,b,c,t],i)=>{
        let ok=canPaint(s,i);
        let tag='<i class="yfSwatches">'+[a,b,t].map(c=>'<i style="background:'+swatch(c)+'"></i>').join('')+'</i>';
        return row(i,tag,n,liveryRule[i],s.livery===i?'<em>已上漆</em>':ok?icon('check'):icon('lock'),'coatYF')
     }).join('');
     if(mode===3)body=strips.map(({frame:q,job:e},i)=>{
        return tab('item:'+i,'<div>'+(photos[i]?'<img draggable="false" data-engine="f'+i+'" alt="">':icon('camera'))+'<i>'+pad(i+1)+'</i></div><span>'+q.name+'</span>',frame===i,'yfThumb')
     }).join('');
     return '<aside class="yfList"><h2>'+(mode===0?'选择'+setting(focus):tabs[mode])+'<span>'+ok+'</span></h2><div class="yfSlots">'+body+'</div></aside>'
  }
  function free(){
    const a=fields[from],b=fields[to],f=focus?b:a,here=active&&focus===1;
    let distStr=len(dist(here?fly:a,b));
    let info=here&&fly.wow?'停机中':here?'飞行中':a.district;
    let segment=leg(0,'<small>'+info+' / '+a.code+'</small><strong>'+a.name+'</strong>',focus===0)+
       button('swap',icon('plane')+'<span>'+distStr+'</span>','yfSwap')+
       leg(1,'<small>'+b.district+' / '+b.code+'</small><strong>'+b.name+'</strong>',focus===1);
    let flyNow=active&&focus===1;
    let primary=flyNow?'确认航向':'上机驾驶',legend=flyNow?'自动飞往':'观光起飞';
    return picture(s.livery,ibisColors[s.livery][0],'IBIS   07     /     朱鹮双旋翼','YF · 07')+
        '<div class="yfStub"><div class="yfRoute">'+segment+'</div>'+
        '<p>'+f.copy+'</p><div class="yfBtns">'+button('camera',icon('eye')+angles[angle],'yfAngle')+button('tour',legend,'altYF')+
        button('play',primary+icon('right'),'main launchYF')+'</div></div>'
  }
  function duty(){
    let e=jobsAir[at],best=s.records[e.id],line=e.legs.map(p=>p.type);
    let badges=[['gate','航门'],['roll','翻滚门'],['shot','航拍'],['load','吊运'],['land','着陆']].filter(([k])=>line.includes(k)).map(([k,t])=>line.filter(x=>x===k).length+' '+t).join(' ／ ');
    let msg=shelves[e.chapter][0]+'　·　'+e.no;
    if(badges.length>15)badges=e.legs.length+' 航点 · 综合任务';
    return picture(6+e.chapter,e.name,msg,clockText(e.hour))+
       '<div class="yfStub"><div class="yfStats">'+meta('time',e.par+' 秒')+meta('plane',badges)+meta('trophy',best?number(best.value)+' 分':'金牌 885')+'</div><p>'+e.desc+'</p>'+
       '<div class="yfBtns">'+button('details',icon('book')+'任务详情','altYF')+button('play',(best?'再次出勤':'开始出勤')+icon('right'),'main launchYF')+'</div></div>'
  }
  function studio(){
     let avail=canPaint(s,paint),own=paint===s.livery;
     return picture(paint,ibisColors[paint][0],'IBIS   07     /     SPECIAL   LIVERY','L · '+pad(paint+1))+
       '<div class="yfStub"><div class="yfStats">'+meta(avail?'check':'lock',avail?'已解锁':liveryRule[paint])+
       '<span>'+ibisColors[paint].slice(1).map(c=>'<i style="background:'+swatch(c)+'"></i>').join('')+'</span></div>'+
       '<p>'+paintNotes[paint]+'</p><div class="yfBtns">'+button('mode:1','查看委托','altYF')+button('play',(own?'已装备':avail?'使用涂装':'查看解锁任务')+icon(avail?'check':'right'),'main launchYF',own)+'</div></div>'
  }
  function gallery(){
     let {job:e,frame:q}=strips[frame],ok=photos[frame];
     let msg=ok?e.ending:'在「'+e.name+'」里飞至紫色标记，靠近后按 F 悬停拍照。';
     if(!ok&&s.aerialShots.includes(q.i))msg='来过这里，底片不在当前存档中。可重飞这次委托补拍。';
     let controls=(ok?button('exhibit',icon('checkin')+'挂画','yfAngle'):'')+button('contact',icon('download')+'整版印样','yfAngle',!saved)+button('retake',ok?'重拍':'前往拍摄','altYF');
     return picture(frame,q.name,e.no+'　/　'+e.name,pad(frame+1)+'  /  12',true)+
        '<div class="yfStub"><div class="yfStats">'+meta('time',clockText(e.hour))+meta('plane','高度 '+q.y+' m')+meta('camera',ok?'航拍现场':'未收录')+'</div>'+
        '<p>'+msg+'</p><div class="yfBtns">'+controls+button('print','冲印单张'+icon('download'),'main launchYF',!ok)+'</div></div>'
  }
  function foot(){
    let h=s.settings.touch?'点选起降点或任务　·　飞行中可切换视角':g.controls().pad?'肩键切页　·　十字键选择　·　A 确认':key('w')+key('s','选择')+key('e','切页')+(mode===0?key('f','切换起降点')+key('t','观光'):mode===3?key('f','印样'):'')+key('enter','确认');
    let info=mode===3&&book.unsavedPhotos?'有底片仅在本次会话中，请导出存档':'航程　'+(s.stats.airMiles*.001).toFixed(1)+' km   /   '+s.stats.touchdowns+' 次着陆';
    return '<footer class="yfFooter"><div>'+h+'</div><span>'+info+'</span>'+button('help',icon('book')+'飞行手册')+'</footer>'
  }
  function draw(reset=false){
    Object.assign(data,{mode,from,to,angle,at,paint,frame,focus});
    let p=one('.yfSlots',root)?.scrollTop||0,y=one('.yfWrap',root)?.scrollTop||0;
    root.innerHTML='<div class="yfWrap"><main class="yfDeck yfPage'+mode+'">'+head()+'<div class="yfBody"><article class="yfPass">'+[free,duty,studio,gallery][mode]()+'</article>'+list()+'</div>'+foot()+'</main></div>';
    for(let image of all('.yfDeck img',root)){
        let src=image.dataset.engine,ix=+src.slice(1);
        image.src=src[0]==='f'?photos[ix]:window.IBIS[ix]
    }
    let sheet=one('.yfSlots',root);sheet.scrollTop=reset?0:p;
    let item=one('.isHere',sheet);
    if(item){
       let t=item.offsetTop,b=item.offsetHeight+t;
       if(t<sheet.scrollTop)sheet.scrollTop=Math.max(t-.066*sheet.clientHeight,0);
       if(b>sheet.scrollTop+sheet.clientHeight)sheet.scrollTop=b-sheet.clientHeight+.06*sheet.clientHeight
    }
    one('.yfWrap',root).scrollTop=reset?0:y;
    if(mode===1)g.sound.cue(jobsAir[at].desc,'narrator');
    else if(mode===3&&photos[frame])g.sound.cue(strips[frame].job.ending,'aqi');
    else g.sound.stopVoice('panel')
  }
  async function savePrint(type){
    if(busy)return;
    busy=true;
    try{
       let ok=await develop(book,type==='print'?frame:-1);
       if(api.state.type==='hangar')api.toast(ok?'已冲印　·　请查看浏览器下载':'暂无可冲印的底片')
    }catch{api.toast('未能冲印，试试单独保存一张照片')}
    finally{busy=false}
  }
  function play(tour=false){
    if(mode===0){
       if(active&&focus){
          if(fly.wow&&from===to){api.toast('请选择不同的目的地');return}
          api.close();
          if(fly.angle!==angle){
            fly.angle=angle;fly.reframe=fly.justAngle=true;fly.up=fly.look=fly.focus=0;fly.cabin=angle===1
          }
          if(!tour&&fly.auto)g.plane.pilot(false);
          g.plane.aim(fields[to],tour);
          if(!tour)api.toast('目的地　'+fields[to].name+'　·　按 T 自动驾驶');
          g.d.savePoint();g.book.persist();return
       }
       api.go(()=>g.plane.start(from,to,angle,tour));return
    }
    if(mode===1){api.go(()=>g.d.play(jobsAir[at].id));return}
    if(mode===2){
       if(!canPaint(s,paint)){
          if(paint===4){
             mode=0;focus=1;
             let goal=fields.find(f=>!f.marine&&!s.airports.includes(f.i)&&f.i!==from);
             if(goal)to=goal.i
          }else{mode=1;at=first>=0?first:0}
          draw(true);return
       }
       if(paint===s.livery){mode=0;draw(true);return}
       s.livery=paint;
       if(fly){fly.newTrail=true;fly.reframe=true}
       g.sound.fx('ding',.78);book.persist();draw();
       api.toast('已上漆　·　'+ibisColors[paint][0]);return
    }
    if(photos[frame])savePrint('print');
    else act('retake')
  }
  function act(k,v){
     let i=+v;
     switch(k){
        case 'mode':mode=i;draw(true);return;
        case 'camera':angle=(angle+1)%angles.length;break;
        case 'leg':focus=i;break;
        case 'swap':
           if(active){focus=1;break}
           [to,from]=[from,to];break;
        case 'item':
           if(mode===0){
              if(focus){
                 if(i===from&&active&&fly.wow){api.toast('飞机已在这里');return}
                 if(i===from&&!active)from=to;
                 to=i
              }else{
                 if(i===to)to=from;
                 from=i
              }
           }
           if(mode===1)at=i;
           if(mode===2)paint=i;
           if(mode===3)frame=i;
           break;
        case 'details':api.push('event',{id:jobsAir[at].id});return;
        case 'tour':play(true);return;
        case 'play':play();return;
        case 'print':case 'contact':savePrint(k);return;
        case 'help':api.push('help',{page:'airways'});return;
        case 'exhibit':api.push('flat',{photo:38+strips[frame].i});return;
        case 'retake':at=strips[frame].job.index;mode=1;draw(true);return
     }
     draw()
  }
  function choose(k,repeat){
     if(['minus','o'].includes(k)){if(!repeat)api.back();return true}
     if(k==='enter'||k===' '){if(!repeat)play();return true}
     if(['w','s','a','d'].includes(k)){
        let dir=k==='w'||k==='a'?-1:1,n=[14,14,6,12][mode];
        if(mode===3&&(k==='w'||k==='s'))dir*=3;
        let slots=mode===0?order.filter(i=>!(active&&fly.wow&&focus&&i===from)):Array.from({length:n},(_,i)=>i);
        act('item',slots[(slots.indexOf(sel())+dir+slots.length)%slots.length]);return true
     }
     if(['prev','next','e'].includes(k)){
        if(!repeat)act('mode',(mode+(k==='prev'?3:1))%4);
        return true
     }
     if(k==='f'){if(!repeat){if(mode===0)act('leg',1-focus);if(mode===1)act('details');if(mode===3)act('contact')}return true}
     if(k==='v'&&mode===0){if(!repeat)act('camera');return true}
     if(k==='t'&&mode===0){if(!repeat)play(true);return true}
     return false
  }
  draw(true);
  return {act,key:choose,tick(){return false}}
}
