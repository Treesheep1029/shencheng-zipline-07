import {thanks07,cloth07,hasCloth,clothStyle} from './baskettales';
import {action,one,icon,pad,len,swatch} from './design';
import {arc07,basketTrips,basketWins,basketGold,nextBasket,docks07,shift07} from './basketlane';
import {crate07,seal07} from './mornorder';
import {freshHamper} from './basketweave';
import {creelIcon} from './baskethud';
import {photoBooth} from './preview';

const {floor,min,max,abs}=Math;
const wrap=(v,n)=>(v%n+n)%n;
const titleA=['送货单','看竹篮','玩法','回礼'];
const board=new WeakMap();
const act=(id,msg,style='',attrs='')=>action('windbag:'+id,msg,style,attrs);
const iconBtn=(id,pic,label)=>act(id,icon(pic),'bagRound','aria-label="'+label+'" title="'+label+'"');
const hours=v=>pad(floor(v.hour))+':'+pad(floor(v.hour*60)%60);
const star=(s,v)=>s.records[v.id]?.medal||0;
function numbers(save){
   return '<div class="bagTotal"><b>'+icon('check')+' 已送 '+basketWins(save)+'<small> / 48</small></b><b>'+icon('trophy')+' 金牌 '+basketGold(save)+'</b></div>'
}
function head(save){
   return '<header class="bagHeader">'+iconBtn('back','left','返回')+'<div class="bagTitle">'+creelIcon+
       '<h1>一篮江风</h1><span>永安菜场　 /　空中送货队</span></div>'+numbers(save)+
       act('market',icon('bowl')+'逛菜场','bagVisit')+iconBtn('back','close','关闭送货簿')+'</header>'
}
function tabs(page){
   return '<nav class="bagTabs">'+titleA.map((t,i)=>act('page:'+i,icon(['letter','bowl','game','star'][i])+t,i===page?'active':'','aria-pressed="'+(i===page)+'"')).join('')+'</nav>'
}
function shifts(v){
   return '<nav class="bagShifts">'+shift07.map((t,k)=>act('time:'+k,'<b>'+t+'</b><small>'+docks07[k]+'</small>',k===v.tier?'active':'','aria-pressed="'+(k===v.tier)+'"')).join('')+'</nav>'
}
function addresses(s,v){
   const n=v.tier,choices=basketTrips.filter(q=>q.tier===n);
   return '<section class="bagQueue" aria-label="选择摊位">'+choices.map(q=>{
      const sel=v===q,r=star(s,q);
      return act('pick:'+q.index,'<span>'+pad(q.index+1)+(s.early.stubs[q.index]?'<em>已称</em>':'')+'</span><b>'+q.shop.name+'</b>'+
          '<small>'+q.name+'</small>'+(r?'<i class="bagM'+r+'">'+icon('trophy')+'</i>':''),
          'bagChoice'+(sel?' chosen':''),'aria-pressed="'+sel+'"')
   }).join('')+'</section>'
}
function heightProfile(v){
   const N=max(66,v.legs*16);
   const samples=Array.from({length:N+1},(_,j)=>arc07(v,v.stop*j/N));
   const lower=min(...samples.map(p=>p.y),v.y),upper=max(...samples.map(p=>p.y),v.y);
   const sx=x=>3+211*x,sy=y=>37-29*(y-lower)/max(16,upper-lower);
   let path=samples.map((p,i)=>sx(i/N).toFixed(1)+','+sy(p.y).toFixed(1)).join(' ');
   const last=sy(v.y);
   return '<svg viewBox="0 0 247 42" fill="none" class="bagElevation" aria-label="飞索高度和风结">'+
      '<path d="M0 7H247M0 22H247M0 37H247" stroke="#f0f3cc45" stroke-dasharray="2 3"/>'+
      '<polygon points="3,42 '+path+' 214,42" fill="#45e6bc32"/><polyline points="'+path+'" stroke="#78ffe7" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/>'+
      v.rings.map(r=>'<circle cx="'+sx(r.s/v.stop)+'" cy="'+sy(arc07(v,r.s).y)+'" r="2.53" fill="#ffd870" stroke="#713215" stroke-width=".73"/>').join('')+
      '<path d="M214 '+sy(samples.at(-1).y)+' Q229 -3 243 '+last+'" stroke="#fff1a4" stroke-width="1.29" stroke-dasharray="2.25 2.25"/>'+
      '<circle cx="243" cy="'+last+'" r="3" fill="#ff6e42" stroke="#ffead1"/></svg>'
}
function info(s,v){
    let w=v.breeze,rec=s.records[v.id];
    let breeze=!v.tier?'微风':(w>0?'右风':'左风')+' '+abs(w).toFixed(1);
    return '<article class="bagRoute"><div class="bagTo"><div class="bagSender"><b>NO. '+pad(v.index+1)+'</b><span>'+v.shop.name+'</span>'+icon('right')+'</div>'+
      '<h2>'+v.name+'</h2><div class="bagWho">'+v.order.customer+'</div></div>'+
      '<div class="bagFacts"><div>'+icon('time')+' '+hours(v)+'<i></i><span>'+breeze+'</span><i></i><b>'+len(v.length)+'</b></div>'+heightProfile(v)+
      '<div><small>风结 × '+v.legs+'</small><span class="bagBest">'+(rec?'最佳 '+rec.value+' 分'+(rec.assist?' · 示范':''):'金牌 89 分')+'</span></div></div>'+
      '<p>「'+v.order.ask+'」</p></article>'
}
function letter(s,v){
   const done=s.records[v.id],[gift,words]=thanks07[v.index];
   const medals=['未送','铜牌','银牌','金牌'];
   return '<article class="bagLetter"><header><em>NO. '+pad(v.index+1)+'</em><b>'+v.order.customer+
     '</b><span>'+medals[done?.medal||0]+'</span></header>'+
     '<div class="bagNote"><h3>'+(done?gift:'留在篮子里的回礼')+'</h3><p>'+(done?words:'把这一篮送到'+v.name+'。收货人会留下一件小东西，替你把当天的风景记下来。')+'</p>'+
     '<small>'+(done?v.name+'　/　送达 '+done.wins+' 次':'等待签收')+'</small></div>'+
     '<div class="bagTurnPage">'+iconBtn('gift:-1','left','上一封')+act('read',icon('letter')+(basketWins(s)?'下一封已收回礼':'去选单'),'bagFind')+iconBtn('gift:1','right','下一封')+'</div></article>'
}
function fabric(s,detail){
    const a=basketWins(s),b=basketGold(s),chosen=clothStyle(s),c=cloth07[detail],equipped=chosen===detail;
    const available=hasCloth(c,a,b),caption=equipped?'使用中':available?'换上':'试色';
    return '<div class="bagFabric">'+
       '<div class="bagSwatches">'+cloth07.map(([name,hue,shade,hi,price],i)=>act('dye:'+i,'<i style="--light:'+swatch(hi)+';--main:'+swatch(hue)+';--dim:'+swatch(shade)+'"></i>',i===detail?'active':'','aria-label="'+name+' '+price+'" title="'+name+' · '+price+'"')).join('')+'</div>'+
       '<div class="bagPalette"><b>'+c[0]+'</b><small>'+c[4]+'</small>'+act('wear',caption,'bagWear',equipped||!available?'disabled':'')+'</div></div>'
}
function stock(s,v,detail){
   let amounts=crate07(s.early,v.index),yes=s.early.stubs[v.index];
   return '<section class="bagVerify"><div class="bagTurn"><div class="bagModel"></div>'+
     '<i>'+icon('repeat')+' 拖动旋转 · 捏合缩放</i>'+
     '<span class="bagSeal">'+(yes?'亲手装篮':'摊主代装')+'</span></div>'+fabric(s,detail)+
     '<div class="bagTable">'+v.shop.items.map((name,i)=>'<div class="'+(amounts[i]?'':'none')+'"><b>'+name+'</b><span>'+v.order.grams[i]+
     ' g　× '+amounts[i]+'</span><strong>'+amounts[i]*v.order.grams[i]+' g</strong></div>').join('')+
     '<footer><b>合计 '+v.order.amount+' 份</b>'+act('pack',icon('bowl')+(yes?'重称这一单':'去摊上称'),'bagPick')+'<strong>'+v.order.target+' g</strong></footer></div></section>'
}
function lesson(g){
    const pad=g.controls().pad,hand=g.book.save.settings.touch&&!pad;
    const [q,f,a,space,b,t,r,shift]=pad?['LB','X','左摇杆','A','RB','↑','↓','LS']:hand?['接线','瞄准','向左、向右','飞索','空翻','示范','复位','加速']:['Q','F','A D','空格','B','T','R','Shift'];
    const c=w=>'<kbd>'+w+'</kbd>';
    return '<section class="bagLesson">'+[
       ['接线起飞','轻点 '+c(q)+' 自动滑行。按 '+c(a)+' 左右摆，穿过金环里的红结。'+c(shift)+' 加速，'+c(b)+' 翻身。'],
       ['借力摆荡','继续按住起飞键，松手离线，随时按住 '+c(space)+' 摆荡。靠近风线再接，离得远就按 '+c(r)+'。'],
       ['瞄准露台','进入 68 米内，金标亮起按住 '+c(f)+'。时间放慢，用 '+c(a)+' 抵住横风。轻货更容易偏。'],
       ['松手送达','指针到金色就松手。也能轻点两次，第一次瞄准，第二次投篮。投偏会自动收回。']
    ].map(([h,p],i)=>'<div><em>0'+(i+1)+'</em><p><b>'+h+'</b>'+p+'</p></div>').join('')+
    '<small>送达 36 分 ＋ 落点 36 ＋ 速度 12 ＋ 穿结或自由飞行 13 ＋ 首投 3。'+c(t)+' 自动示范最高铜牌。</small></section>'
}
function foot(g,v,page){
   const pad=g.controls().pad,phone=g.book.save.settings.touch&&!pad;
   const mark=t=>phone?'':'<kbd>'+t+'</kbd>';
   const nav=page===0?pad?'方向键选摊　LB RB 换班':'方向键选摊　[ ] 换班':page===1?pad?'左右转　上下试色　LS 换上':'A D 旋转　W S 试色　V 换上':'';
   return '<div class="bagHints"><b>'+docks07[v.tier]+'</b><span>'+(phone?v.shop.name:nav)+'</span></div><footer class="bagBottom">'+
      (page===0?act('jump',icon('right')+'未送','bagNext'):act('page:0','选单','bagNext'))+
      act('demo',mark(pad?'X':'F')+'示范','bagDemo')+
      act('run',mark(pad?'A':'Enter')+'提篮出发'+icon('right'),'bagRun main')+'</footer>'
}
export function basketDesk(g,api,data={}){
   const s=g.book.save,host=api.layer;
   let page=wrap(+data.page||0,4),index=basketTrips[data.index]?.index??nextBasket(s).index,studio,detail=clothStyle(s);
   host.className='basket';
   host.innerHTML='<div class="bagSheet">'+head(s)+'<div class="bagSpace">'+
     '<aside class="bagCover"><div class="bagPhoto"><img alt="阿七带着竹篮飞越浦江"><span class="bagStamp">申城 · 七号飞递</span></div><div id="bagMeta"></div></aside>'+
     '<main class="bagPanel"></main></div></div>';
   one('.bagPhoto img',host).src=window.LANEART[17];
   const panel=one('.bagPanel',host);
   function draw(){
      const v=basketTrips[index];
      studio?.detach();studio=null;
      one('#bagMeta',host).innerHTML=info(s,v);
      Object.assign(data,{page,index});
      panel.dataset.page=page;
      panel.innerHTML=tabs(page)+(page===0?shifts(v)+addresses(s,v):page===1?stock(s,v,detail):page===2?lesson(g):letter(s,v))+foot(g,v,page);
      if(page===1){
         if(!board.has(g))board.set(g,photoBooth(g));
         const list=crate07(s.early,index);studio=board.get(g);
         const ok=studio.mount(one('.bagModel',host),{id:0,spin:true,parcelKey:index+'@'+seal07(list)+'#'+detail,
            parcel:()=>freshHamper(v,list,detail).root,accent:0x23e6b3});
         if(!ok)one('.bagTurn',host).innerHTML='<p>'+v.order.customer+'　/　'+v.shop.name+'</p>'
      }
   }
   function act(k,v){
      if(k==='back'){api.back();return}
      if(k==='market'){api.push('market',{index:floor(index/3),slip:index});return}
      if(k==='pack'){api.action('pack07:'+index);return}
      if(k==='run'||k==='demo'){api.action('send07:'+index+(k==='demo'?':demo':''));return}
      if(k==='dye'&&cloth07[+v])detail=+v;
      if(k==='wear'&&hasCloth(cloth07[detail],basketWins(s),basketGold(s))){
         s.early.weave=detail;g.book.persist();g.sound.fx('latch',.53)
      }
      if(k==='read'){
          if(basketWins(s)){
             for(let j=1;j<=48;j++){
                let pt=wrap(index+j,48);
                if(s.records[basketTrips[pt].id]){index=pt;break}
             }
          }else page=0
      }
      if(k==='gift')index=wrap(index+(+v),48);
      if(k==='jump'){index=nextBasket(s,index).index;page=0}
      if(k==='pick'&&basketTrips[+v])index=+v;
      if(k==='time')index=floor(index/3)*3+wrap(+v,3);
      if(k==='page')page=wrap(+v,4);
      g.sound.fx('paper',.257);draw()
   }
   function key(k,repeat){
      if(k==='tab')return false;
      let focus=document.activeElement;
      if(k==='esc'||k==='back'){if(!repeat)act(page?'page':'back',0);return true}
      if(k==='enter'||k===' '){
         if(!repeat){
            if(focus?.matches('button:focus-visible:enabled')&&host.contains(focus))focus.click();else act('run')
         }
         return true
      }
      if(['a','w','d','s'].includes(k)){
         if(page===1&&['a','d'].includes(k))studio?.rotate(k==='a'?-.298:.298);
         else if(page===1)act('dye',wrap(detail+(k==='w'?-1:1),cloth07.length));
         else if(page===3)act('gift',['w','a'].includes(k)?-1:1);
         else if(page===2){one('.bagLesson',host).scrollBy(0,['w','a'].includes(k)?-103:103)}
         else act('pick',wrap(index+({w:-12,s:12,a:-3,d:3})[k],48))
      }
      if(repeat)return true;
      if(k==='prev'||k==='next')act('time',index+(k==='prev'?-1:1));
      if(k==='q'||k==='e')act('page',page+(k==='q'?-1:1));
      if(k==='f')act('demo');
      if(k==='v')act('wear');
      if(k==='p'||k==='t'&&page===1)act('pack');
      if(k==='t'&&page!==1)act(page===3?'read':'jump');
      if(k==='market'||k==='m')act('market');
      return true
   }
   draw();
   return {act,key,hide(){studio?.detach()},tick(dt){studio?.frame(dt);return true},get index(){return index},get page(){return page}}
}
