import {action,icon,ibtn,key,pad,one,number,style} from './design';
import {lines,ahead} from './coachline';
import {shifts,serviceID} from './conductor';
import {snippets} from './busbook';
import {clockText} from './sky';
import {souvenir} from './routepass';
import {medalNames} from './events';
export function depot(g,api,data={}){
  const root=api.layer,s=g.book.save;
  let on=g.transit.s,at=lines[data.i]?data.i:on?.line.index??0;
  let stop=data.stop??(on&&!on.manual?on.next:0),dest=data.dest??-1,tier=data.tier??0;
  let mode=data.mode??(on&&!on.manual?1:0),sky=data.local?false:data.sky??true;
  let swipe=null;
  const button=(k,t,cl='',other='')=>action('fare:'+k,t,cl,other);
  const val=(x,t)=>button('mode:'+x,t+(mode===x?icon('check'):''),mode===x?'active':'');
  const cover=()=>window.COACHES[at];
  function strip(line){
    let d=g.transit.fleet[at];
    const road=lines[at],q=road.stops[stop];
    const dist=ahead(d.s,q.s,line.length);
    let time=dist<5||line.length-dist<5?'本站停靠':Math.ceil(dist/11.8)+' 秒后';
    if(!g.active||g.d?.run&&d!==on)time='随时发车';
    return '<div class="signFace"><b>'+line.number+'</b>'+line.name+'</div><span>'+icon('time')+' '+time+'</span>'
  }
  function stations(line){
     let car=on&&!on.manual&&on.line===line;
     return '<div class="fareLegend"><b>'+(mode===1?'点站名看车票':mode===2?'班次停靠站':car?'选择下车站':'选择上车站')+'</b><span>'+line.stops.filter(q=>s.tickets.includes(q.key)).length+' / 6 枚票根</span></div><div class="stopList">'+
      line.stops.map((q,k)=>{
          let active=k===(mode===2?shifts[at*3+tier].start:stop),win=s.tickets.includes(q.key);
          let state=win?'checked':'';
          if(active)state+=' active';
          return button('stop:'+k,'<i>'+(win?icon('check'):pad(k+1))+'</i><span>'+q.name+'</span>',state,'aria-pressed="'+active+'"')
      }).join('')+'</div>'
  }
  function passenger(line){
    let here=on&&!on.manual&&on.line===line;
    let t=here?on.last:stop;
    let name=line.stops[t].name;
    let destIndex=here?stop:dest;
    let to=destIndex<0?'沿线自由乘坐':line.stops[destIndex].name;
    const depart=here?'预约下车':data.local&&at===data.i?'下一班上车':'上车看风景';
    return '<article class="fareBody"><div class="tripGrid"><div><small>'+(here?'车上 · 最近经停':'上车')+'</small><b>'+name+'</b></div>'+icon('right')+
     button('to','<small>到站 '+icon('repeat')+'</small><b>'+to+'</b>','fareEnd')+'</div>'+
     '<p>'+line.tag+'</p><div class="fareOptions">'+
     (here?button('cancel','取消预约','dayToggle'):button('day',icon(sky?'sun':'time')+(sky?clockText(line.hour)+' 线路光照':'当前城市时刻'),'dayToggle'))+
     button('walk',icon('location')+' 去站台','dayToggle')+'</div></article>'+
     '<footer>'+button('ride',icon('bus')+depart+icon('right'),'fareGo')+'</footer>'
  }
  function section(line){
    const q=line.stops[stop],got=s.tickets.includes(q.key);
    let [title,voice,slices]=snippets[at];
    return '<article class="fareBody ticketHalf"><small><b>'+pad(stop+1)+'　'+q.name+'</b><span>'+voice+'</span></small><h2>'+title+'</h2>'+
      '<p>'+(got?slices[stop]:'搭车或驾驶公交抵达这一站，领取票根，解锁这段车窗故事。')+'</p></article>'+
      '<footer>'+button('prev',icon('left'),'farePage','aria-label="上张"')+
      button(got?'print':'collect',got?icon('download')+' 保存纪念票':'从前一站出发 '+icon('right'),'fareGo')+
      button('next',icon('right'),'farePage','aria-label="下张"')+'</footer>'
  }
  function job(line){
    let opts=shifts.slice(at*3,at*3+3);
    const e=opts[tier],rec=s.records[e.id],last=line.stops[(e.start+e.count)%6];
    return '<article class="fareBody"><div class="shiftOptions">'+opts.map((o,k)=>{
      let win=s.records[o.id];
      return button('tier:'+k,'<b>'+['见习','雨班','全程'][k]+' '+o.count+' 站</b><small>'+(win?icon('trophy')+medalNames[win.medal]:'＋'+o.reward+' 金币')+'</small>',k===tier?'active':'')
    }).join('')+'</div>'+
    '<div class="shiftHeading"><b>'+line.stops[e.start].name+(tier===2?' · 环行一圈':' → '+last.name)+'</b><strong>'+(rec?'最佳 '+number(rec.value)+' 分':'金牌 '+number(e.medals[0])+' 分')+'</strong></div>'+
    '<p>自动转向。距站 20～75 米报站，减速停在黄线旁，停稳开门。等红灯不扣时。辅助驾驶最高铜牌。</p></article>'+
    '<footer>'+button('details','规则与奖励','dayToggle')+button('shift',icon('bus')+' 开始驾驶'+icon('right'),'fareGo')+'</footer>'
  }
  function print(){
     const line=lines[at],q=line.stops[stop];
     Object.assign(data,{i:at,stop,dest,tier,mode,sky});
     style(root,'route',line.color);
     const bar=lines.map(r=>{
        let got=r.stops.filter(t=>s.tickets.includes(t.key)).length;
        return action('fare:line:'+r.index,'<b>'+r.number+'</b><span>'+r.name+'</span>'+(got===6?icon('check'):''),
          'fareLine'+(at===r.index?' active':''),'style="--id:'+r.color+'" aria-pressed="'+(at===r.index)+'"')
     }).join('');
     const count=shifts.filter(e=>s.records[e.id]).length;
     const foot=s.settings.touch?'乘车时点左上角，选择下车站或翻看车票。':g.controls()?.pad?'肩键换线　·　方向键选站　·　Y 切换栏目　·　A 确认':key('a','')+key('d','切换线路')+key('w','')+key('s','选站')+key('e','切换栏目')+key('enter','确认');
     root.innerHTML='<div class="depotScroll"><main class="depotSign">'+
       '<header><div class="depotIcon">'+icon('bus')+'</div><div><h1>申城公交</h1><small>SHEN CITY  /  BUS LINES</small></div>'+
       '<aside>'+icon('letter')+' 车票 <b>'+pad(s.tickets.length)+'/42</b>'+icon('trophy')+' 班次 <b>'+pad(count)+'/21</b></aside>'+
       ibtn('back','close','返回','fareBack')+'</header><nav class="colorBar">'+bar+'</nav>'+
       '<section class="fareMain"><figure><img alt="'+line.name+'" src="'+cover()+'"><figcaption><strong>'+line.model+'</strong><b>环线　'+(line.length/1000).toFixed(2)+' km</b></figcaption></figure>'+
       '<header>'+strip(line)+'</header>'+stations(line)+'</section>'+
       '<aside class="fareChoices"><nav>'+val(0,'搭乘')+val(2,'驾驶')+val(1,'票夹')+'</nav>'+
       (mode===1?section(line):mode===2?job(line):passenger(line))+'</aside>'+
       '<div class="depotBottom"><div>'+foot+'</div><span>申城飞索　·　'+(mode===1?'窗外连载　'+pad(q.key+1):'随车电台　FM 107.7')+'</span></div></main></div>';
     let view=one('figure',root);
     view.onpointerdown=e=>{swipe=[e.clientX,e.clientY];view.setPointerCapture(e.pointerId)};
     view.onpointerup=e=>{if(!swipe)return;let x=e.clientX-swipe[0],y=e.clientY-swipe[1];swipe=null;if(Math.abs(x)>28&&Math.abs(x)>Math.abs(y))act('line',(at+(x>0?6:1))%7)};
     view.onpointercancel=()=>{swipe=null}
  }
  function act(k,a){
     const n=+a,here=on&&!on.manual&&on.line.index===at;
     if(k==='line'&&lines[n]){
        if(n!==at){dest=-1;at=n;stop=0;
           if(mode===1)stop=Math.max(0,lines[n].stops.findIndex(o=>s.tickets.includes(o.key)))
        }
     }
     if(k==='mode'){mode=n;if(mode===1&&on?.ticket?.line===at)stop=on.ticket.id}
     if(k==='stop'&&lines[at].stops[n]){
        stop=n;if(dest===stop)dest=-1;
        if(mode===2)mode=0
     }
     if(k==='prev'||k==='next')stop=(stop+(k==='prev'?5:1))%6;
     if(k==='to'){
        if(here)stop=(stop+1)%6;
        else {dest=(dest+2)%7-1;if(dest===stop)dest=(dest+2)%7-1}
     }
     if(k==='tier')tier=n;
     if(k==='details'){api.push('event',{id:serviceID(at,tier)});return}
     if(k==='shift'){api.go(()=>g.d.play(serviceID(at,tier)));return}
     if(k==='day')sky=!sky;
     if(k==='walk'){api.go(()=>g.transit.visit(at,stop));return}
     if(k==='cancel'){on.exit=-1;api.close();g.toast('已取消下车预约');return}
     if(k==='ride'){
        if(here){
           api.close();
           if(on.dock?.id===stop&&!on.closing){g.transit.stepOff();return}
           on.exit=stop;g.sound.fx('farebox',1);g.toast('将在 '+lines[at].stops[stop].name+' 下车');
           g.d.savePoint();g.book.persist()
        }else api.go(()=>g.transit.ride(at,stop,sky,dest));
        return
     }
     if(k==='collect'){api.go(()=>g.transit.ride(at,(stop+5)%6,true,stop));return}
     if(k==='print'){
        const image=one('.fareMain img',root);
        if(!image?.complete||!image.naturalWidth){api.toast('图像正在装入');return}
        if(s.tickets.includes(lines[at].stops[stop].key))souvenir(lines[at],stop,s.tickets,image);
        return
     }
     let scroll=one('.depotScroll',root).scrollTop;
     g.sound.fx('farebox',.371);print();one('.depotScroll',root).scrollTop=scroll
  }
  function choose(k,repeat){
    if(['9','back','esc'].includes(k)){if(!repeat)api.back();return true}
    if(['a','d','prev','next'].includes(k)){act('line',(at+(['a','prev'].includes(k)?6:1))%7);return true}
    if(['w','s'].includes(k)){if(mode===2)act('tier',(tier+(k==='w'?2:1))%3);else act(k==='w'?'prev':'next');return true}
    if(k==='e'){if(!repeat)act('mode',mode===2?1:mode===1?0:2);return true}
    if(k==='f'){if(!repeat)act(mode===0?'to':mode===2?'details':'next');return true}
    if(['enter',' '].includes(k)){
        if(!repeat)act(mode===0?'ride':mode===2?'shift':s.tickets.includes(lines[at].stops[stop].key)?'print':'collect');
        return true
    }
    return false
  }
  print();return {act,key:choose,tick(){return true},hide(){root.style.removeProperty('--route')}}
}
