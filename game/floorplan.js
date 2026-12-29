import * as T from 'three';
import {contents,defaultRoom,roomOK,bounds,readyItem,schemes,swatches,gift} from './homedata';
import {v} from './setwork';
import {$,one,action,icon,pad,swatch,cls,set} from './design';
const {PI,tan,max,round}=Math;
const act=(what,label,extra='',cond=true)=>action('nest:'+what,label,extra,cond?'':'disabled');
const symbol=(what,ic,label,extra='',on=true)=>act(what,icon(ic)+'<span>'+label+'</span>',extra,on);
const undoList=o=>o.map(q=>q?.slice()||null);
export function floorCamera(art,el,scale=1,pitch=.115){
   let {cam}=art,box=el.getBoundingClientRect();
   let w=innerWidth,h=innerHeight;
   let depth=max(13*w/max(48,box.width)/cam.aspect,9.86*h/max(48,box.height));
   if(!Number.isFinite(depth))depth=15;
   const fov=32,y=(depth/(2*tan(fov*PI/360))+1.83)*scale;
   art.point(v(0,y,y*pitch),v(0,.631,0),fov,true);
   cam.setViewOffset(w,h,(w-box.width)*.5-box.left,(h-box.height)*.5-box.top,w,h);
   cam.updateMatrixWorld()
}
function outline(scene){
   let m=new T.MeshBasicMaterial({color:0x96ffff,depthTest:false,depthWrite:false,transparent:true,opacity:.224});
   const geo=new T.PlaneGeometry(1,1);geo.rotateX(-PI/2);
   const edge=new T.EdgesGeometry(geo);
   const b=new T.LineBasicMaterial({color:0x96ffff,depthTest:false,depthWrite:false,transparent:true,opacity:1});
   const a=new T.Mesh(geo,m),l=new T.LineSegments(edge,b);
   scene.add(a,l);a.renderOrder=991;l.renderOrder=992;
   function draw(id,row,warn){
      if(!row){a.visible=l.visible=false;return}
      const q=bounds(id,row);
      a.visible=l.visible=true;
      a.position.set(row[0]*.25,.061,row[1]*.25);a.scale.set(q.x1-q.x0+.038,1,q.z1-q.z0+.038);
      l.position.copy(a.position);l.scale.copy(a.scale);
      m.color.set(warn?0xfb1f49:0x38e7dc);b.color.set(warn?0xfe4578:0x9bffde)
   }
   return {draw,dispose(){scene.remove(a,l);geo.dispose();edge.dispose();m.dispose();b.dispose()}}
}
// Dragging creates a temporary row. The working copy, undo list and persisted layout
// are deliberately independent, so a failed drop can't evict an existing item.
export function arrange(g,api,art,room,plane,finish){
   const s=g.book.save,mark=outline(art.scene);
   const ray=new T.Raycaster(),ground=new T.Plane(v(0,1,0),0),cursor=v(),pointer=new T.Vector2();
   let rows=undoList(room.layout),sel=0,preview=null,hint='',down=null,locked=false,tab='body',scroll=0,notice='';
   let entries=[],pos=-1;
   plane.innerHTML='<div id="flWork"></div><div id="flPlan"></div>';
   const work=$('flWork'),panel=$('flPlan');
   function push(){
      entries.length=pos+1;entries.push({rows:undoList(rows),wall:room.wall,sel});
      if(entries.length>72)entries.shift();
      pos=entries.length-1
   }
   function project(x,y){
      pointer.set(x/innerWidth*2-1,1-y/innerHeight*2);
      ray.setFromCamera(pointer,art.cam);
      return ray.ray.intersectPlane(ground,cursor)
   }
   function hit(){
      const pool=Array.from(art.furniture.values());
      let hits=ray.intersectObjects(pool.map(k=>k.mesh),false);
      if(!hits.length)return -1;
      return pool.find(k=>k.mesh===hits[0].object)?.id??-1
   }
   function abort(){
      if(preview)art.item(sel,rows[sel]);
      preview=null;hint='';notice='';locked=false;down=null
   }
   function undo(d){
      if(preview){abort();draw();return}
      let to=pos+d;if(!entries[to])return;
      pos=to;let e=entries[pos];rows=undoList(e.rows);sel=e.sel;
      if(e.wall!==room.wall){room.wall=e.wall;art.ceiling()}
      art.items(rows);draw();g.sound.fx('tune',.391)
   }
   function status(){
      let row=preview||rows[sel];
      mark.draw(sel,row,hint);
      let el=$('flWarn');
      cls(el,'error',!!hint);set(el,notice||hint||(tab==='color'?'换色会保留原来的家具摆放。':preview?'点地面挪动，确认落位。':'拖动家具摆放，或点一下选中。'));
      const bar=$('flDrop');if(bar){bar.hidden=!preview;one('[data-act="nest:put"]',bar).disabled=!!hint}
      if($('flXY'))set('flXY',row?(row[0]*.25).toFixed(2)+' / '+(row[1]*.25).toFixed(2)+' m':'在仓库')
   }
   function draw(scrollTo=false){
      let active=contents[sel],row=preview||rows[sel],can=readyItem(s,active.gate),own=!!rows[sel];
      let list=one('.flScroll',panel);if(list)scroll=list.scrollTop;
      let card=tab==='color'?schemes.map(([name,w,wood,beam,deep],i)=>
         act('wall:'+i,'<i class="flTone" style="--a:'+swatch(w)+';--b:'+swatch(wood)+';--c:'+swatch(deep)+'"></i><b>'+name+'</b>'+icon(room.wall===i?'check':'right'),'flPick '+(room.wall===i?'sel':''))).join(''):
         contents.map(({name,id,init,gate,mat})=>{
            let unlocked=readyItem(s,gate),tone=rows[id]?rows[id][3]:init?.[3]??id%10;
            return act('chair:'+id,'<i style="--p:'+swatch(swatches[tone])+'">'+pad(id+1)+'</i><b>'+name+'</b>'+
            (!unlocked?icon('lock'):rows[id]?'<small>'+(mat?'地毯':'室内')+'</small>':icon('plus')),'flPick '+(id===sel?'sel ':'')+(unlocked?'':'sealed'))
         }).join('');
      panel.innerHTML='<header class="flTop"><div>'+symbol('discard','left','返回')+'<b>布置公寓</b></div><div>'+
          symbol('undo','back','撤销','',pos>0||!!preview)+symbol('redo','repeat','重做','',pos<entries.length-1)+
          symbol('settle','check','保存布置','flGo')+'</div></header>'+
         '<aside id="flSide"><div class="flTabs">'+act('kinds:body','家具 '+rows.filter(Boolean).length+'/'+contents.length,tab==='body'?'sel':'')+
          act('kinds:color','装潢 '+schemes.length,tab==='color'?'sel':'')+'</div>'+
         '<div class="flScroll">'+card+'</div>'+
         '<div class="flInspect">'+(tab==='body'?
            '<div><b>'+active.name+'</b><small id="flXY"></small></div>'+
            (can?'<section class="flPaints">'+swatches.map((c,i)=>action('nest:paint:'+i,'','flPaint'+(row?.[3]===i?' sel':''),'style="--chip:'+swatch(c)+'" aria-label="颜色 '+(i+1)+'"')).join('')+'</section>':
            '<p>'+icon('lock')+gift[active.gate][1]+'</p>'):'<p>'+icon('sun')+' 墙纸、帘布、木饰面和灯光一起切换。</p>')+'</div></aside>'+
         '<footer id="flEdits"><span id="flWarn"></span><div>'+
            (tab==='body'&&can?symbol('turn','repeat','转向 R','',!!row)+(own?symbol('store','box','收起 B'):symbol('fetch','plus','摆出','',!preview)):'')+
             symbol('reset','back','初始布局')+'</div></footer>'+
         '<section id="flDrop">'+act('revert','取消')+act('put','确认落位','flGo')+'</section>';
      list=one('.flScroll',panel);if(list){list.scrollTop=scroll;if(scrollTo)one('.flPick.sel',panel)?.scrollIntoView({block:'nearest',inline:'nearest'})}
      status()
   }
   function ghost(row,detail=false){
      if(!readyItem(s,contents[sel].gate))return;
      notice='';hint=roomOK(rows,sel,row,detail);
      preview=row;art.item(sel,row);status()
   }
   function put(){
      if(!preview)return true;
      hint=roomOK(rows,sel,preview);
      if(hint){g.sound.fx('tune',.411);status();return false}
      rows[sel]=preview;preview=null;locked=false;
      push();g.sound.fx('clink',.377);draw();
      return true
   }
   function pick(id,auto=false){
      if(!contents[id])return;
      abort();sel=id;tab='body';draw(auto);
      if(!rows[id]&&readyItem(s,contents[id].gate))fetch()
   }
   function fetch(){
      if(!readyItem(s,contents[sel].gate)||rows[sel])return;
      let t=contents[sel].init?.[3]??sel%10,site=[0,0,0,t],best=1e7;
      for(let z=-10;z<=16;z++)for(let x=-22;x<=22;x++){
         let v=x*x+z*z;
         if(v>=best)continue;
         let q=[x,z,0,t];
         if(!roomOK(rows,sel,q,false)){best=v;site=q}
      }
      ghost(site,true);locked=true;draw()
   }
   function adjust(fn){
      let row=preview||rows[sel];if(!row)return;
      let q=row.slice();fn(q);ghost(q,true);
      if(!locked&&rows[sel]&&!hint)put();else{locked=true;draw()}
   }
   function leave(){
      if(preview||pos>0)api.ask('先不布置了？','退出后保留上一次保存的家。',()=>finish(false),'放弃修改','继续布置');
      else finish(false)
   }
   function command(a,b){
      switch(a){
         case 'chair':pick(+b);break;
         case 'put':put();break;
         case 'revert':abort();draw();break;
         case 'wall':abort();if(room.wall!==+b){room.wall=+b;art.ceiling();push();draw();g.sound.fx('tune',.36)}break;
         case 'kinds':abort();tab=b;scroll=0;panel.replaceChildren();draw();break;
         case 'turn':adjust(q=>q[2]=(q[2]+1)%4);break;
         case 'paint':adjust(q=>q[3]=+b);break;
         case 'undo':undo(-1);break;
         case 'redo':undo(1);break;
         case 'store':
            abort();if(rows[sel]){rows[sel]=null;art.item(sel,null);push();g.sound.fx('clink',.33)}draw();break;
         case 'fetch':fetch();break;
         case 'reset':
            api.ask('恢复最初的布置？','替换家具和墙面，保留照片墙与已解锁的收藏。保存前仍可撤销。',()=>{
               abort();rows=defaultRoom();room.wall=0;sel=0;art.ceiling();art.items(rows);push();draw(true)
            },'恢复布置');break;
         case 'settle':
            if(put()){room.layout=undoList(rows);finish(true)}
            break;
         case 'discard':leave();break
      }
   }
   function input(k,repeat){
      if(k==='esc'||k==='back'){if(preview){abort();draw()}else leave();return true}
      if(['w','s','a','d'].includes(k)){
         locked=true;
         adjust(q=>{q[0]+=+(k==='d')-+(k==='a');q[1]+=+(k==='s')-+(k==='w')});return true
      }
      if(repeat)return true;
      let a={r:'turn',b:'store',f:rows[sel]?'store':'fetch',z:'undo',y:'redo',enter:preview?'put':'settle',' ':preview?'put':'turn',q:'chair',e:'chair',prev:'chair',next:'chair',tab:'kinds'}[k];
      if(a==='chair')pick((sel+contents.length+(['prev','q'].includes(k)?-1:1))%contents.length,true);
      else if(a==='kinds')command(a,tab==='body'?'color':'body');
      else if(a)command(a);return true
   }
   work.onpointerdown=e=>{
      if(tab!=='body'||down||!project(e.clientX,e.clientY))return;
      let i=hit(),free=locked&&preview;
      if(!free&&i>=0&&sel!==i)pick(i,true);
      let row=preview||rows[sel];
      if(!row||!readyItem(s,contents[sel].gate))return;
      let direct=i===sel;
      down={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,direct,
         dx:direct?row[0]-4*cursor.x:0,dz:direct?row[1]-4*cursor.z:0};
      work.setPointerCapture(e.pointerId)
   };
   function track(e){
      if(!down||down.id!==e.pointerId||!project(e.clientX,e.clientY))return;
      if(!down.moved&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<5)return;
      down.moved=true;
      let row=preview||rows[sel],x=round(4*cursor.x+down.dx),z=round(4*cursor.z+down.dz);
      if(row&&(row[0]!==x||row[1]!==z))ghost([x,z,row[2],row[3]])
   }
   work.onpointermove=track;
   work.onpointerup=e=>{
      if(down?.id!==e.pointerId)return;
      track(e);
      if(!down.moved&&!down.direct&&project(e.clientX,e.clientY)){
         let row=preview||rows[sel];if(row)ghost([round(cursor.x*4),round(cursor.z*4),row[2],row[3]],true)
      }
      let was=down;down=null;
      if(preview&&was.moved&&!locked)put();
      if(preview)locked=true;draw()
   };
   work.onpointercancel=()=>{down=null};
   push();draw();
   const frame=()=>floorCamera(art,work);
   frame();
   return {frame,command,input,get rows(){return rows},get sel(){return sel},get preview(){return preview},get hint(){return hint},get work(){return work},
     dispose(){art.cam.clearViewOffset();mark.dispose();plane.replaceChildren()}}
}
