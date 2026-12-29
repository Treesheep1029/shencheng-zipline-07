import {takeTrip,daytrips} from './daytrip';
import {domePin} from './observatory';
import {clockText} from './sky';
import {hintFor} from './instructions';
import {action,btn,ibtn,icon,key,pad,one} from './design';
// Image indices are stable, even if the selection on the front cover changes.
const picks=[
 [2,'一线穿针','虹汀里','飞索','wing',17.142,'在旧纱厂的两座烟囱之间，找一条从针眼穿过去的路。'],
 [0,'双虹高架','金梭广场','东环上行','car',18.36,'夕阳追着尾灯走。一次连续的爬升，三道越过头顶的弯。'],
 [5,'青衣鱼灯','朱家角','空中巡游','star',18.31,'谁说鱼只能在河里游？翻过七重檐，整座水乡就在脚下。'],
 [1,'机库穿环','长风码头','飞车','car',17.47,'车轮压过旧机库的黄线，接下来几秒，空中只有风声。'],
 [4,'海鸥吊臂','长风码头','弹射','up',17.67,'跟着货箱在岸与水之间起落。找准起飞的一刻。'],
 [12,'银梭塔顶','虹汀里','滑翔','wing',18.99,'夜色落在纺锤上，车流在脚下织出两条发光的丝线。'],
 [3,'双虹高架','银梭大厦','西环回转','car',15.768,'沿着另一侧的引桥向上，看蓝色护栏在眼前一圈圈展开。'],
 [13,'长风夕照','长风桥','街头摄影','camera',18.24,'对岸的钟楼亮了。等一艘船从斜拉索的空隙驶过去吧。'],
 [7,'一河灯影','朱家角','摇橹船','sea',19.45,'坐在乌篷前头，看水底的灯笼，一盏接一盏被船桨拨开。'],
 [6,'浮玉风','淀山湖','帆船','sea',17.46,'没人在催你靠岸。把落日、白帆和岛上的灯塔收进一张照片。'],
 [9,'摘星线','佘山竹海','缆车','pin',18.22,'一趟掠过竹尖的短途旅行。车厢摇摇晃晃，终点是山巅。'],
 [10,'九曲上山','佘山','山路驾驶','car',15.232,'穿过茶山，塔尖又从林子里冒了出来，这次在车窗的另一边。'],
 [11,'风车路','花屿风场','公路驾驶','car',15.82,'绕过稻田和河湾，开进一片漫过车窗的花海。'],
 [14,'追风接力','花屿风场','飞索','wing',18.12,'二十座风机。每一片叶尖都能捎你一程。'],
 [8,'橘子船长','青西稻田','热气球','letter',14.024,'风送来一封没有邮戳的信。要在恰好的高度，才能读到它。'],
 [15,'星河天文台','佘山山顶','观测','star',18.898,'把望远镜对准行星、星云和遥远的星系。今晚的天空，由你来挂。']
];
const stops=[
 ...daytrips,
 {label:'登上风机',guide:'等叶尖转到金色，按 F 借风起飞，接着用飞索追向下一座风机。'},
 {label:'走上观测平台',guide:'在天文台入口按 F 观测星空。拍到喜欢的天体后，可以把它挂在申城的夜空。'}
];
let last=0;
export function brochure(g,api,data){
   const root=api.layer,photos=window.TRIPS,cfg=g.book.save.settings;
   let page=data.id==null?last:Math.max(0,picks.findIndex(k=>k[0]===data.id));
   let asPictured=data.light??!cfg.clock;
   const gallery=picks.map(([id,name,area,mode],i)=>action('roam:pick:'+i,
       '<img alt="" draggable="false" src="'+photos[id]+'"><span>'+pad(i+1)+'</span>',
       'albumSlot','aria-label="'+name+' · '+mode+'" title="'+area+' · '+name+' · '+mode+'"')).join('');
   root.innerHTML='<img class="tourBackdrop" alt=""><main class="travelSlides">'+
     '<header><div class="iconBoard">'+icon('compass')+'</div><div class="brochureName"><h2>江南漫游</h2><small>SHANGHAI　/　FIELD NOTES</small></div>'+
     '<div class="brochureLine"></div><span class="brochureNumber"></span>'+ibtn('back','close','返回')+'</header>'+
     '<article><section class="viewfinder"><img alt="" draggable="false"><span class="fieldPlace"></span></section>'+
     '<section class="tripPaper"><div class="tripCode"></div><h1></h1><p class="tripBlurb"></p><p class="tripTip"></p>'+
     '<div class="tourActions">'+action('roam:light','','pickTime')+btn('roam:go','出发','main')+'</div></section></article>'+
     '<footer>'+ibtn('roam:prev','left','上一站')+'<div class="stripSleeve"><nav class="photoStrip">'+gallery+'</nav></div>'+ibtn('roam:next','right','下一站')+'</footer>'+
     '<div class="tourKeys">'+key('a')+key('d','翻页')+key('t','切换时间')+key('enter','出发')+key('esc','返回')+'</div></main>';
   let select=s=>one(s,root),album=select('.photoStrip'),pic=select('.viewfinder img'),bg=select('.tourBackdrop'),box=select('.viewfinder');
   let time=select('.pickTime'),timer=0,drag=null;
   function thumb(){
       const btn=album.children[page];
       const x=btn.offsetLeft+(btn.clientWidth-album.clientWidth)*.5;
       album.scrollTo({left:x,behavior:cfg.soften?'instant':'smooth'})
   }
   function timeTag(){
       let hr=picks[page][5];
       time.setAttribute('aria-pressed',String(asPictured));
       time.innerHTML=icon('time')+'<span>'+(asPictured?'画面时间　'+clockText(hr):'跟随时间设置')+'</span><b>'+icon('check')+'</b>';
       time.title='本次旅程的出发时刻，切换后不会改动存档设置'
   }
   function change(i,quick=false){
       page=last=(i+picks.length)%picks.length;
       let [id,name,place,mode,glyph,,story]=picks[page],item=stops[id];
       data.id=id;
       pic.src=photos[id];pic.alt=name;bg.src=photos[id];
       if(!quick&&!cfg.soften)pic.animate?.([{opacity:.43,transform:'scale(1.024)'},{opacity:1,transform:'scale(1)'}],{duration:291,easing:'ease-out'});
       select('.fieldPlace').innerHTML=icon('location')+place;
       select('.brochureNumber').innerHTML='<b>'+pad(page+1)+'</b><i>/</i>'+pad(picks.length);
       select('.tripCode').innerHTML=icon(glyph)+mode+'<i></i>';
       select('.tripPaper h1').textContent=name;
       select('.tripBlurb').textContent=story;
       select('.tripTip').textContent=hintFor(g,item.guide,item.mode==='car'?'car':'foot');
       select('.tripPaper .btn span').textContent=item.label;
       for(let [j,b] of Array.from(album.children).entries())b.setAttribute('aria-current',String(j===page));
       timeTag();thumb()
   }
   function begin(){
       let [id,,,,,h]=picks[page];
       api.go(()=>{
          if(id===14)g.d.windView(16);
          else if(id===15)g.d.openWorld('port',domePin);
          else takeTrip(g,id);
          if(asPictured){
             g.weather.quick(h,id===0?.2:id===12?.176:0);g.weather.live=!cfg.clock
          }
          g.snap();g.d.savePoint();g.book.persist()
       })
   }
   function act(a,k){
      if(a==='light'){data.light=asPictured=!asPictured;timeTag()}
      else if(a==='prev')change(page-1);
      else if(a==='next')change(page+1);
      else if(a==='pick'&&picks[k])change(+k);
      else if(a==='go')begin()
   }
   function onkey(k,repeat){
      if(k==='6'){if(!repeat)api.back();return true}
      if(k==='t'){if(!repeat)act('light');return true}
      if(k==='d'||k==='a'){change(page+(k==='a'?-1:1));return true}
      if(k==='enter'||k===' '){
         if(!repeat){
            let target=document.activeElement;
            if(root.contains(target)&&target.matches('button:focus-visible')&&!target.classList.contains('albumSlot'))target.click();
            else begin()
         }
         return true
      }
      return false
   }
   album.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();album.scrollLeft+=e.deltaY}};
   box.onwheel=e=>{if(Math.abs(e.deltaY)>5&&timer<=0){e.preventDefault();act(e.deltaY>0?'next':'prev');timer=.361}};
   box.onpointerdown=e=>{drag=[e.pointerId,e.clientX,e.clientY];box.setPointerCapture(e.pointerId)};
   box.onpointerup=e=>{
       if(!drag||drag[0]!==e.pointerId)return;
       let dx=e.clientX-drag[1],dy=e.clientY-drag[2];drag=null;
       if(Math.abs(dx)>36&&Math.abs(dy)<Math.abs(dx))act(dx<0?'next':'prev')
   };
   box.onpointercancel=()=>drag=null;
   change(page,true);
   window.addEventListener('resize',thumb);
   return {key:onkey,act,tick(dt){timer-=dt;return true},hide(){window.removeEventListener('resize',thumb)}}
}
