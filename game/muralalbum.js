import {borrowCity} from './tracking';
import {muralPrints,muralShelves,printCount,inkNames} from './muralbook';
import {$,all,cls,pad,set,icon,action,ibtn,html,style} from './design';
import {medalNames} from './events';

const {atan,sin,PI,min,max}=Math;
const fold=i=>(i+12)%12;
const pick=(v,content,k='',props='')=>action('leaf:'+v,content,k,props);
const cap=(k,msg)=>'<span>'+icon(k)+msg+'</span>';
const label=(s,v)=>s.records[v.id]?'已点亮':'等你画完';
const tile=v=>'--sheet:var(--brush'+v.zone+');--px:'+(v.i%2)*100+'%;--py:'+(v.i%4>>1)*100+'%';
const levels=[.33,.667,1];
const cover=(v,s)=>{
   const r=s.records[v.id];
   const note=v.name+'　'+label(s,v);
   return pick('open:'+v.i,'<i></i><span>'+pad(v.i+1)+'</span>'+(r?'<b>'+icon(r.medal===3?'trophy':'check')+'</b>':''),
   'inkTile'+(r?' hung':''),'title="'+note+'" aria-label="'+note+'" style="'+tile(v)+'"')
};
export function muralAlbum(g,api,data={}){
   const host=api.layer,s=g.book.save,cam=g.cam;
   const restore=borrowCity(g);
   const oldView=cam.view?.enabled?{...cam.view}:null;
   let selected=data.i??muralPrints.find(v=>!s.records[v.id])?.i??0;
   const calm=s.settings.soften,padMode=g.controls().pad,done=printCount(s);
   const keys=padMode?'左摇杆选画　·　Y 试色　·　X 实景　·　A 出发':'← → 选画　　V 试色　　P 实景　　回车出发';
   const q=()=>g.gallery.items[selected];
   const clock=()=>Math.floor(q().v.hour*60);
   let ink=data.ink??2,progress=0,age=0,turn=0,waiting=true,changed=true,lastWidth=0,lastHeight=0;
   let viewW=0,viewH=0,fit=0;
   function render(){
      host.innerHTML='<header class="iaMast"><b>'+icon('bloom')+' 飞檐绘卷</b><span>申城壁画社</span>'+
        '<strong>'+icon('star')+' 已点亮　'+done+' / 12</strong>'+ibtn('back','close','返回','inkClose')+'</header>'+
        '<section class="iaBody">'+
         '<div class="iaScene"><div id="iaFrame"></div><div class="iaExposure">'+inkNames.map((s,i)=>pick('ink:'+i,pad(i+1)+' '+s,'inkPlate')).join('')+'</div></div>'+
         '<article class="iaTicket"><div class="iaPrint"><div id="iaBase"><strong id="iaChapter"></strong><b id="iaNumber"></b></div>'+
         '<h2 id="iaName"></h2><div id="iaLocation"></div>'+
         '<p id="iaLetter"></p>'+
         '<div id="iaPattern"></div><div id="iaNotes"></div></div>'+
         '<div class="iaOptions">'+pick('fly',icon('camera')+' 实景','iaPhoto','id="iaCamera"')+pick('play','<span id="iaGo"></span>'+icon('right'),'iaPlay')+'</div></article>'+
        '</section>'+
        '<nav class="iaIndex">'+muralShelves.map((label,i)=>'<div><b>'+pad(i+1)+'　'+label+'</b><div class="iaTiles">'+muralPrints.slice(4*i,4*i+4).map(v=>cover(v,s)).join('')+'</div></div>').join('')+'</nav>'+
        '<footer class="iaFoot"><b>全城点亮四幅，领取「一笔江山」飞翼</b><span>'+(s.settings.touch?'轻点小图选画，点试色查看不同阶段':keys)+'</span></footer>';
      for(let i=0;i<3;i++)style(host,'brush'+i,'url("'+window.PRINTS[i]+'")');
      const frame=$('iaFrame');
      let start=null;
      frame.onpointerdown=e=>{start=e.clientX;frame.setPointerCapture(e.pointerId)};
      frame.onpointercancel=()=>{start=null};
      frame.onpointerup=e=>{
         if(start==null)return;
         const dx=e.clientX-start;start=null;
         if(Math.abs(dx)>31)select(selected+(dx<0?1:-1));else act('ink',(ink+1)%3)
      }
   }
   function shading(){
      data.ink=ink;
      all('.inkPlate',host).forEach((el,k)=>{
         cls(el,'chosen',k===ink);el.setAttribute('aria-pressed',String(k===ink))
      });
      changed=true
   }
   function select(i){
      data.i=selected=fold(i);
      const {v}=q(),r=s.records[v.id];
      turn=0;
      const on=!!r;
      progress=levels[ink];
      shading();
      g.weather.quick(v.hour,0);
      host.dataset.set=v.zone;
      set('iaChapter','第 '+['一','二','三'][v.zone]+' 册　'+muralShelves[v.zone]);
      set('iaNumber',pad(v.i+1)+' / 12');
      set('iaName',v.name);
      html('iaLocation',cap('pin',v.place)+cap('time',pad(clock()/60|0)+':'+pad(clock()%60))+cap('wing',v.y+' m'));
      set('iaLetter',r?'“'+v.quote+'”':v.brief);
      html('iaNotes',on?icon('trophy')+' '+medalNames[r.medal]+'　'+r.value+' 分　·　点亮 '+r.wins+' 次'+(r.assist?'　辅助':''):icon('bolt')+' 升降接颜料　·　转角甩索　·　53 分点亮');
      html('iaPattern',inkNames.map((name,j)=>'<div><em>'+name+'</em>'+Array.from(v.pattern.slice(j*4,4+j*4),c=>'<b class="ia'+c+'">'+(c==='0'?'●':c==='U'?'↑':'↓')+'</b>').join('')+'</div>').join(''));
      set('iaGo',r?'再画一次':'出发作画');
      let camera=$('iaCamera');
      camera.innerHTML=on?icon('camera')+' 实景拍照':icon('book')+' 玩法';
      camera.title=on?'回到这座楼前，进入申城相机':'看飞檐和作画说明';
      all('.inkTile',host).forEach((el,k)=>{
         cls(el,'chosen',k===i||k===selected);
         el.setAttribute('aria-pressed',String(k===selected))
      });
      waiting=true
   }
   function photograph(){
      const {v,group,pose:q}=g.gallery.items[selected];
      if(!s.records[v.id]){api.action('help:paint');return}
      api.go(()=>{
         const center=group.position;
         let p={x:center.x+4.57*q.nx-4.19*q.tx,y:center.y-3.4,z:center.z+4.57*q.nz-4.19*q.tz,
            a:Math.atan2(q.tx+.15*q.nx,-q.tz-.15*q.nz),name:v.name};
         g.d.openWorld('port',p);g.weather.quick(v.hour,0);
         g.fly.boost(Math.sin(p.a),5.2,-Math.cos(p.a),18);
         g.p.gliding=true;g.snap();
         api.show('photo',{print:selected})
      })
   }
   function act(k,val){
      if(k==='open')select(+val);
      if(k==='ink'){ink=+val;shading()}
      if(k==='play')api.action('play:'+q().v.id);
      if(k==='fly')photograph()
   }
   function key(k,repeat){
      if(k==='esc'||k==='back')return false;
      if(k==='d'||k==='a')select(selected+(k==='d'?1:-1));
      else if(['w','s','prev','next','q','e'].includes(k)&&!(k==='e'&&g.controls().pad))select(selected+(['w','prev','q'].includes(k)?-4:4));
      else if(!repeat){
         if(k==='enter'||k===' ')act('play');
         if(k==='v'||k==='e'&&g.controls().pad)act('ink',(ink+1)%3);
         if(k==='p'||k==='f')act('fly');
         if(k==='j')api.action('events:paint')
      }
      return true
   }
   function lens(){
      const rect=$('iaFrame').getBoundingClientRect();
      const w=innerWidth,h=innerHeight;
      viewW=w*.5-rect.left-rect.width*.5;
      viewH=h*.5-rect.top-rect.height*.5;
      fit=max(.22,min(rect.width,rect.height)/h);
      lastWidth=w;lastHeight=h;waiting=false
   }
   let lastProgress=-1;
   function tick(dt){
      const resize=lastWidth!==innerWidth||lastHeight!==innerHeight;
      if(calm&&!changed&&!resize&&!waiting&&turn>1.7)return true;
      if(waiting||resize)lens();
      age+=dt;turn+=dt;
      if(!calm){
         let k=levels[ink]-progress;
         progress+=max(-1.572*dt,min(1.572*dt,k))
      }else progress=levels[ink];
      const {group,pose:q,width}=g.gallery.items[selected];
      const h=group.position;
      const anim=calm?0:sin(turn*.598);
      const dx=(-.132+.068*anim)*width;
      const d=width*(1.021+.037*anim),dy=width*(.067+.057*anim);
      cam.position.set(h.x+d*q.nx+dx*q.tx,h.y+dy,h.z+d*q.nz+dx*q.tz);
      cam.lookAt(h);
      cam.fov=atan(width*.573/(d*fit))*360/PI;
      cam.setViewOffset(lastWidth,lastHeight,viewW,viewH,lastWidth,lastHeight);
      if(changed||lastProgress!==progress){
         g.gallery.show({i:selected,progress});lastProgress=progress;changed=false
      }
      g.playback(74.6+(calm?0:age),h);return true
   }
   function hide(){
      g.gallery.show(null);cam.clearViewOffset();
      if(oldView){
         const a=oldView;
         cam.setViewOffset(a.fullWidth,a.fullHeight,a.offsetX,a.offsetY,a.width,a.height)
      }
      restore();
      for(let i=0;i<3;i++)host.style.removeProperty('--brush'+i);
      delete host.dataset.set
   }
   render();select(selected);tick(0);
   return {act,key,tick,hide,get selected(){return selected},get ink(){return ink}}
}
