import {nights} from './afterdark';
import {hintFor} from './instructions';
import {mapState as m,fromMap,icons} from './navigation';
import {byId,categories,medalNames} from './events';
import {ports,stores,tapes,cats,photos,thermals} from './atlas';
import {districtNo,districtTable} from './topo';
import {$,one,all,cls,html,set,key,pad,len,cap,number,icon,btn,action,ibtn,ext} from './design';
import {chips,scrollState,count} from './drawer';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const list=[['all','总览','map'],['day','漫游','wing'],['liner','海棠号','bloom'],['metro','传送','compass'],['hangar','机场','plane'],['show','夜巡','fan'],['bus','公交','bus'],['tram','十七路','bus'],['guest','会客','checkin'],['slip','船台','sea'],['play','挑战','flag'],['tape','磁带','tape'],['cat','猫咪','cat'],['photo','取景','camera'],['mill','风机','bolt'],['chime','铜钟','wave'],['jump','气流','wing']];
const labelFor={liner:'海棠号',hangar:'云帆飞行队',show:'街头巡演',bus:'申城公交',tram:'十七路电车',day:'自由漫游',mill:'花屿风场',scope:'星光观测',chime:'听山五记',home07:'阿七的家',slip:'两栖船台',guest:'夜班手记',record:'外景采风',metro:'快速旅行',garage:'修车铺',tape:'城市磁带',cat:'猫咪朋友',photo:'取景地',jump:'上升气流',target:'自定义导航',goal:'当前目标'};
const imageFor={liner:'bloom',hangar:'plane',show:'fan',bus:'bus',tram:'bus',day:'wing',mill:'bolt',scope:'star',chime:'wave',home07:'checkin',slip:'sea',guest:'checkin',record:'radio',metro:'compass',garage:'gear',tape:'tape',cat:'cat',photo:'camera',jump:'wing',target:'location',goal:'flag',race:'flag',glide:'wing',activity:'delivery',mission:'letter'};
export function mapPanel(g,api){
  const d=g.d,save=g.book.save;
  let canvas=null,points=new Map(),moved=false,oldGap=0,page=null,sel=null,lastTap=0,baseZoom=1;
  const me=()=>g.active?g.p:{x:16.6,z:456.9};
  const find=id=>d.pins.find(o=>o.id===id);
  function items(){
     let result=m.filter==='all'?[...ports]:d.pins.filter(o=>m.filter==='play'?o.activity:m.filter==='jump'?!o.activity&&o.kind==='jump':o.kind===m.filter||o.category===m.filter);
     if(m.filter!=='liner'&&m.z< -341&&m.zoom>1.05)result.sort((a,b)=>(a.z>=-341)-(b.z>=-341));
     return m.hideDone&&m.filter!=='metro'&&m.filter!=='all'?result.filter(v=>!v.done):result
  }
  function draw(type,data,root){
     d.syncMarkers();page=data;points.clear();
     let initial=data.pin&&find(data.pin);
     if(!initial&&!data.view&&g.tram.aboard)initial=g.tram.pins[g.tram.s?.exit>=0?g.tram.s.exit:g.tram.p.next.i];
     if(data.view)Object.assign(m,data.view);
     else{
        let far=me().z< -341;
        m.reset(205,far?-1004:287,1.91);m.hideDone=false;m.labels=true;
        if(initial){
           m.filter=initial.activity?'play':['home07','scope'].includes(initial.kind)?'guest':initial.kind;m.zoom=data.at?4.51:2.77;m.x=initial.x;m.z=initial.z;m.focus=initial.id
        }
     }
     m.hot=null;sel=initial||page.custom||null;
     root.innerHTML='<div class="cartogram"><div class="mapGrid"><div class="mapFilters"></div><div class="mapView"><canvas id="big" aria-label="申城地图，单击图标或道路选择目的地"></canvas><div class="north">N'+icon('up')+'</div><div class="mapRange">'+action('area:city','城区')+action('area:lake','江南')+action('area:entire','全图')+'</div><div class="mapTools">'+ibtn('zoom:me','aim','定位自己')+ibtn('zoom:in','plus','放大地图')+ibtn('zoom:out','minus','缩小地图')+ibtn('zoom:home','expand','查看全城')+'</div><div class="mapTip" hidden></div><div class="mapSwitch"></div></div><div class="mapKeys"><span>'+icon('pin')+' 选中地点或道路</span><span>拖动平移　滚轮或双指缩放</span><b id="mag"></b></div></div><aside class="mapSide"><div class="mapTitle"></div><div class="spotDetail"></div><div class="mapList"></div></aside></div>';
     canvas=$('big');touch();filters();showInfo();resize()
  }
  function filters(){
     const root=one('.mapFilters');
     root.innerHTML=chips(list,m.filter,'filter');
     one('.chosen',root)?.scrollIntoView({block:'nearest',inline:'nearest'});
     one('.mapSwitch').innerHTML=action('labels',icon('map')+'区名',m.labels?'on':'')+action('hidden',icon('check')+(m.hideDone?'仅未完成':'显示全部'),m.hideDone?'on':'')
  }
  function paint(){
     if(!canvas||!canvas.isConnected)return;
     m.custom=page.custom;g.map(true);
     for(let o of all('.mapRange button'))cls(o,'chosen',o.dataset.act===(m.zoom<1.1?'area:entire':m.z<-341?'area:lake':'area:city'));
     set('mag',m.zoom.toFixed(1)+' ×');
     for(let b of all('.mapTools button'))b.disabled=b.dataset.act==='zoom:in'&&m.zoom>=8.849||b.dataset.act==='zoom:out'&&m.zoom<=1
  }
  function resize(){
     if(!canvas||!canvas.isConnected)return;
     let {width:w,height:h}=canvas.getBoundingClientRect();
     const ratio=Math.min(2.3,Math.max(1.55,Math.min(1.92,1360/Math.max(w,h))));
     canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio));
     paint();m.center();paint()
  }
  function duplicate(t){
     let others=items().filter(a=>a!==t&&distance(a,t)<10.8);
     if(!others.length)return '';
     return '<div class="collocated">'+others.map(o=>action('point:'+o.id,icon('flag')+o.name)).join('')+'</div>'
  }
  function showInfo(scroll=false){
     const o=sel;
     let header=one('.mapTitle'),spot=one('.spotDetail'),ls=one('.mapList');
     header.innerHTML='<h2>申城地图</h2>'+count(save.places.length,ports.length,'足迹');
     const travel=m.filter==='metro'||m.filter==='all',custom=o?.kind==='target',current=d.run&&d.goal,active=o?.kind==='goal',listings=items();
     let info='';
     if(o){
        const e=o.activity&&byId(o.activity),kind=o.kind,dist=distance(o,me());
        let color=o.tone||icons[kind]?.[1]||'#fbe545',tag=e?categories[e.group]:labelFor[kind];
        const liner=kind==='liner',ht=liner&&o.ship;
        let desc=kind==='tram'?o.quote+'　·　'+(save.coach17.bells.includes(o.index)?'已收录铃票':'到站前听铃声提示拉铃') :liner?(ht?'海拔 '+Math.round(o.y)+' 米　·　乘船逛夜市，听钟声，拍摄沿途十景。':'第 '+pad(o.i+1)+' 景　·　'+(o.done?'已留影，可印成明信片。':'从这里登船，等相机提示出现后留影。')):kind==='hangar'?o.code+'　·　'+o.copy+' 起降高度 '+Math.round(o.y)+' 米。':kind==='show'?'《'+g.calls.at(o.index).name+'》　'+(o.y>9?'约 '+Math.floor(o.y)+' 米高空':'地面戏台')+'。每次巡演后更换剧目。已演出 '+save.watchSites.length+' / 20 处。':kind==='bus'?o.tag+'　·　'+(o.done?'票根已收藏，可在票夹读故事。':'开车或乘车抵达本站，收藏纪念票。'):e?.desc||(kind==='day'?hintFor(g,o.guide,o.mode==='car'?'car':'foot'):kind==='guest'?nights[o.index].text:kind==='record'?o.guide:'')||({mill:'风场印记 '+save.mills.length+'/20　·　到机舱顶按互动键借风。用飞索追随叶尖，金色时松手飞得更远。',scope:'借用山顶望远镜，拍下十二颗星。挑一颗挂上夜空，再飞越江面去看看它。',chime:o.done?o.text:o.place+' · 走进钟亭按互动键敲钟，集齐五篇手记，解锁「鹤归」飞翼。',home07:'外滩楼顶的江景小屋。邀请猫咪、布置家具、挂上照片，在日落时从阳台起飞。',slip:save.owned.includes(9)?'海燕 77 可沿青色坡道下水和靠岸。选择导航后，按 T 开启水上领航。':'拜访七号车库的修叔，一起修好海燕 77，就能从这里开车下水。',tape:o.done?o.text:(o.y>5?'在离地约 '+Math.round(o.y)+' 米的屋顶上。':'在街面附近。')+'靠近即可拾取。',cat:o.done?o.text:'靠近轻轻按一下互动键，认识这位新朋友。',metro:'在这里下车，步行探索附近街区。',garage:'升级飞索和车辆，解锁新的涂装。',jump:'进入风柱，可以升到约 '+Math.round(o.h||0)+' 米高。',photo:o.done?o.text:'到达附近后打开相机，拍摄一张明信片。',goal:hintFor(g,d.job?.hint,d.job?.move),target:'已吸附到最近的道路。'})[kind]||'';
        let modify=kind==='tram'?btn('tram:'+o.index,g.tram.s?'选择下车站':'搭乘十七路','main')+(o.index===2?btn('market','逛菜场'):''):liner?(ht?btn('deckNow','登上甲板','main')+btn('bazaar','夜市客票'):btn('bazaar:0:2:'+o.i,'甲板留影','main')+btn('bazaar:0:4:'+o.i,'风铃追航')):kind==='hangar'?btn('hangar:'+o.i,g.plane.s?.free?'飞往这里':'从这里起飞','main'):kind==='show'?btn('flashplay:'+o.index,'直接开演','main'):kind==='bus'?btn('station:'+o.index,'搭乘公交','main'):kind==='day'?btn('daytrip:'+o.index,o.label,'main'):kind==='mill'?btn('windView:'+o.index,'登上风机','main'):kind==='scope'?btn('scope','进天文台','main'):kind==='home07'?btn('home07','回家','main'):kind==='slip'?(save.owned.includes(9)?btn('launch:'+o.index,'驾驶海燕 77','main'):btn('after:1','去七号车库','main')):kind==='guest'?btn('visit:'+o.index,'直接到访','main'):kind==='metro'?btn('warp:'+o.id,'快速旅行','main'):e?btn('event:'+o.id,'查看挑战','main'):kind==='garage'?btn('garage','进入工坊','main'):active?btn('continue','返回任务','main'):'';
        if(!active&&!liner)modify+=(d.mark&&(d.mark.id===o.id&&o.id||distance(d.mark,o)<.5))?action('clearPin','取消导航','btn'):action('navigate',icon('pin')+'导航','btn'+(!modify?' main':''));
        info='<div class="pick" style="--pin:'+color+'"><small>'+icon(imageFor[kind]||'location')+tag+'　 /　'+districtTable[districtNo(o)][1]+(o.done?'　已完成':'')+'</small><div><strong>'+o.name+'</strong><i>'+len(dist)+'</i></div><p>'+desc+'</p><div class="spotBtns">'+modify+'</div>'+(e?duplicate(o):'')+'</div>';
     }else{
       let goal=current||d.mark;
       let bottom=goal?action('toGoal',icon('pin')+'定位'+(d.run?'任务':'导航'), 'btn main')+(d.mark?action('clearPin','取消导航','btn'):''):action('zoom:me',icon('aim')+'定位自己','btn soft');
       info='<div class="you"><div>'+icon('compass')+'<span>所在街区</span><b>'+districtTable[districtNo(me())][1]+'</b></div><p>'+(goal?(current?d.job.title:d.mark.name)+'　'+len(distance(me(),goal)):'选择车站快速旅行，或点击道路设置导航。')+'</p><div class="spotBtns">'+bottom+'</div></div>'
     }
     spot.innerHTML=info;
     const title=travel?'快速旅行':list.find(x=>x[0]===m.filter)?.[1]||'目的地';
     ls.innerHTML='<div class="rollHead">'+title+'<i>'+listings.length+'</i>'+(m.filter==='day'?action(o?.corner!=null?'streetAlbum:'+o.corner:'journeys'+(o?.kind==='day'?':'+o.index:''),icon('camera')+(o?.corner!=null?'玉兰街拍':'实景相册'),'albumFromMap'):'')+'</div><div class="geoList">'+(listings.map(v=>{
        let is=v===o,activity=v.activity&&byId(v.id);
        let line=m.filter==='tram'&&g.tram.active&&g.tram.p.dock?.i===v.index?v.name+' · 停靠':m.filter==='liner'?(v.ship?'海棠号 · 实时位置':pad(v.i+1)+' · '+v.name):m.filter==='hangar'?v.code+' · '+v.name:m.filter==='jump'?'气流 '+pad(v.index+1)+' · '+districtTable[districtNo(v)][1]:v.name;
        return action('point:'+v.id,'<i style="color:'+(v.tone||icons[v.kind]?.[1]||'')+'">'+icon(v.done?'check':imageFor[v.kind]||'location')+'</i><div><b>'+line+'</b>'+(travel?'<small>'+districtTable[districtNo(v)][1]+'</small>':'')+'</div><em>'+len(distance(me(),v))+'</em>',is?'active':'')
     }).join('')||'<div class="emptyList">已全部完成</div>')+'</div>';
     scrollState(one('.geoList'),page);
     if(scroll)one('.geoList .active')?.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  function focus(o,center=false,keepZoom=false){
     if(!o)return;
     sel=o;
     page.pin=o.id;page.custom=o.id?null:o;
     m.focus=o.id||'custom';m.hot=null;one('.mapTip').hidden=true;
     if(center){
        m.x=o.x;m.z=o.z;
        if(!keepZoom)m.zoom=Math.max(4.116,m.zoom);
        paint();m.center()
     }
     showInfo(!center);one('.mapSide').scrollTop=0;paint()
  }
  function zoom(f,x,z){
     m.zoomAt(f,x,z);paint();m.center();paint()
  }
  function act(a,b){
     if(a==='filter'){
        m.filter=b;m.focus='';m.hot=null;sel=null;page.pin=null;page.custom=null;page.pos=0;
        if(b==='show'||b==='hangar'||b==='liner'){m.x=205;m.z=-341;m.zoom=1;m.center()}
        else if(b==='tram'){m.x=41;m.z=164;m.zoom=2.685;paint();m.center()}
        else if(b==='day'){m.x=205;m.z=-972;m.zoom=1.791;m.center()}
        else if(b==='mill'){m.x=-226;m.z=-1139;m.zoom=2.137;m.center()}
        else if(b==='chime'){m.x=178;m.z=-1179;m.zoom=1.963;m.center()}
        else if(m.zoom>2.731){m.zoom=1.91;m.center()}
        filters();showInfo();paint()
     }else if(a==='area'){
        m.zoom=b==='entire'?1:1.918;m.x=205;m.z=b==='lake'?-1006:287;
        page.pos=0;paint();m.center();paint();showInfo()
     }else if(a==='point')focus(find(b),true);
     else if(a==='zoom'){
        if(b==='me'){
          m.x=me().x;m.z=me().z;
          zoom(4.71/m.zoom)
        }else zoom(b==='home'?1/m.zoom:b==='in'?1.41:1/1.41);
     }else if(a==='labels'||a==='hidden'){
        if(a==='labels')m.labels=!m.labels;
        else {m.hideDone=!m.hideDone;showInfo()}
        filters();paint()
     }else if(a==='toGoal'){
        let p=d.mark||d.goal;
        if(p)focus(find(p.id)||{...p,kind:d.run?'goal':'target',name:d.run?d.job.title:d.mark.name},true)
     }else if(a==='warp'){
        let o=find(b);if(o)api.go(()=>d.usePort(o))
     }else if(a==='clearPin'){
        d.way(null);showInfo();paint();api.toast('已清除导航')
     }else if(a==='navigate'&&sel){
        let point={...sel};
        api.go(()=>{
           if(!g.active||d.run)d.openWorld(g.active?'keep':save.started?'resume':'roof');
           d.way(point)
        })
     }
  }
  function touch(){
    let tip=one('.mapTip');
    const scale=()=>canvas.width/canvas.getBoundingClientRect().width/m.scale;
    const gap=()=>{let [a,b]=[...points.values()];return b?Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)):0};
    const tap=e=>{
      const p=fromMap(e);
      if(p?.item)focus(p.item);
      else if(p)focus({x:p.x,z:p.z,y:.13,name:'自定义标记',kind:'target'})
    };
    const hover=e=>{
      if(e.pointerType==='touch')return;
      let o=fromMap(e)?.item;
      if(o!==m.hot){m.hot=o;paint()}
      tip.hidden=!o;canvas.style.cursor=o?'pointer':m.zoom>1?'grab':'crosshair';
      if(o){
         set(tip,o.name+(o.done?'　✓':''));
         let b=canvas.getBoundingClientRect();
         tip.style.left=cap(e.clientX-b.x+14,6,b.width-tip.offsetWidth-5)+'px';tip.style.top=cap(e.clientY-b.y-39,2,b.height-tip.offsetHeight-5)+'px'
      }
    };
    canvas.onwheel=e=>{
       e.preventDefault();const q=fromMap(e,false);
       zoom(Math.exp(cap(-e.deltaY*(e.deltaMode?.1:.0038),-.49,.49)),q.x,q.z);
       hover(e)
    };
    canvas.onpointerdown=e=>{
       e.preventDefault();canvas.setPointerCapture(e.pointerId);
       points.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY});
       moved=points.size>1;oldGap=gap();tip.hidden=true
    };
    canvas.onpointermove=e=>{
       const pt=points.get(e.pointerId);
       if(!pt){hover(e);return}
       if(!moved&&Math.hypot(e.clientX-pt.ox,e.clientY-pt.oy)<5)return;
       moved=true;m.hot=null;
       const k=scale()/points.size;
       m.x-=(e.clientX-pt.x)*k;m.z-=(e.clientY-pt.y)*k;
       pt.x=e.clientX;pt.y=e.clientY;
       if(points.size>=2){
          const [a,b]=[...points.values()];
          const q=fromMap({clientX:(a.x+b.x)*.5,clientY:(a.y+b.y)*.5},false),h=gap();
          if(oldGap>0)m.zoomAt(h/oldGap,q.x,q.z);
          oldGap=h
       }else canvas.style.cursor='grabbing';
       m.center();paint()
    };
    canvas.onpointerleave=()=>{m.hot=null;tip.hidden=true;paint()};
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
       if(!points.delete(e.pointerId))return;
       if(e.type==='pointerup'&&!points.size&&!moved)tap(e);
       oldGap=gap();
       if(!points.size)canvas.style.cursor=m.zoom>1?'grab':'crosshair'
    }
  }
  function key(k,repeat){
     if(['plus','minus','0'].includes(k)){
        act('zoom',k==='plus'?'in':k==='minus'?'out':'home');return true
     }
     if(k==='f'&&sel){if(!repeat)one('.spotBtns .main')?.click();return true}
     return false
  }
  function dispose(data){
     if(!canvas)return;
     let {zoom,x,z,filter,labels,focus,hideDone}=m;
     if(data)data.view={zoom,x,z,filter,labels,focus,hideDone};
     points.clear();canvas=null;m.hot=null;m.focus='';m.hideDone=false;m.filter='all';m.custom=null
  }
  return {draw,act,key,resize,dispose}
}
