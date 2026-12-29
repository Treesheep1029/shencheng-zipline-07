import {crossSection} from './sectionmap';
import {easel} from './easel';
import {opening,positionAt,lineLength,wash,commitTrack,routeMusic,maxPoints,geometry,designOnly,isSame,skylight} from './tracery';
import {songName} from './windbook';
import {icon,btn,action,ibtn,cls,cap,pad,len,set,one,all,html,$} from './design';
const {sin,cos,round,max,min,hypot}=Math;
const copy=o=>JSON.parse(JSON.stringify(o));
const opt=(key,i,text,c='')=>action('edit:'+key,icon(i)+'<span>'+text+'</span>','airTool '+c);
export function editline(g,api,data){
   let {slot,source,incoming,fromSky}=data,{layer}=api,{save}=g.book,prev=save.lines[slot];
   let fresh=!!source||!prev;
   const echo=!!source?.rival?.mirror&&!!data.rewind;
   let draft=designOnly(source||prev)||{name:'新航线 '+pad(slot+1),width:1,track:0,sky:0,points:[],fixed:false};
   let current=draft.points.length-1,original=JSON.stringify(draft),insert=false;
   let undo=[],redo=[],loaded=false,stage,base=32,first=false,hidden=false;
   const points=()=>draft.points;
   layer.innerHTML='<div id="plotWind"><svg><path id="lineWire"/></svg><div id="pinSheet"></div></div>'+
      '<header class="lineBar"><div class="lnTitle">'+ibtn('edit:exit','back','返回')+'<b>风线工坊</b><input id="trackName" aria-label="航线名称" spellcheck="false" placeholder="航线名称" maxlength="16"></div>'+
        '<div>'+opt('undo','left','撤销')+opt('redo','right','重做')+opt('save','check','保存','lineSave')+opt('fly','play','试飞','lineTest')+'</div></header>'+
      '<div class="windBottom"><div class="compRose"><i id="windLode">'+icon('up')+'<b>N</b></i></div>'+
        '<div class="camTools">'+opt('all','expand','全览')+opt('focus','aim','定位')+opt('turn','repeat','旋转')+
        action('edit:closer','＋','airTool scaleCam','aria-label="拉近"')+action('edit:away','−','airTool scaleCam','aria-label="拉远"')+'</div>'+
        '<span id="lineHint"></span></div>'+
      '<aside class="settingsWind"><div class="roll">'+
        '<div class="courseCount"><div><span>航程</span><b id="totalD">0 m</b></div><div><span>光门</span><b id="totalG">00 / 24</b></div>'+ibtn('edit:more','gear','切换选项')+'</div>'+
        '<div class="gateEditor"><div class="handleRow">'+ibtn('edit:prev','left','上一个')+'<label id="currentDot">起点</label>'+ibtn('edit:next','right','下一个')+'</div>'+
          '<label class="hValue">高度 <b id="altitude">32 m</b></label><div class="rangeGate">'+
          action('edit:lower','−','','aria-label="下降五米"')+'<input type="range" min="1" max="228" id="elevation" aria-label="光门高度">'+action('edit:higher','＋','','aria-label="升高五米"')+'</div>'+
          '<div class="doGate">'+opt('add','pin','插入')+opt('remove','close','删除')+opt('flip','repeat','反向')+'</div>'+
        '</div><div class="draftOpts">'+opt('type','flag','浮动门')+opt('width','aim','标准门')+opt('day','sun','晚霞')+opt('music','radio','午夜不熄灯')+'</div>'+
        '<div class="windNote" id="draftHint"></div></div></aside>';
   const field=k=>one('[data-act="edit:'+k+'"]',layer);
   const name=$('trackName'),height=$('elevation'),sheet=one('.settingsWind',layer);
   name.value=draft.name;
   const remember=()=>{
      undo.push({d:copy(draft),i:current});if(undo.length>53)undo.shift();redo=[]
   };
   function alt(){return points()[current]?.[1]??base}
   function update(){
      let a=points(),n=a.length,o=current>=0?a[current]:null;
      if(document.activeElement!==name)name.value=draft.name;
      field('undo').disabled=!undo.length;field('redo').disabled=!redo.length;
      field('prev').disabled=current<1;field('next').disabled=current>=n-1;
      field('add').disabled=n<2||current===n-1;field('remove').disabled=!n;field('flip').disabled=n<2;
      field('focus').disabled=!n;
      if(!n||current===n-1)insert=false;
      set('totalD',len(lineLength(a)));set('totalG',pad(Math.max(0,n-1))+' / 24');
      set('currentDot',!n?'放置起点':current===0?'起点':n-1===current?'终点  '+pad(current):'光门  '+pad(current));
      height.value=alt();set('altitude',round(alt())+' m');
      const label=(k,t)=>set(one('span',field(k)),t);
      label('type',draft.fixed?'定高门':'浮动门');label('width',opening[draft.width][0]);
      label('day',skylight[draft.sky][0]);label('music',songName(draft));
      const warn=geometry(draft);
      const obstacle=n>1&&current>=0?crossSection(g.world.near,a,current).risk[0]:null;
      const tip=obstacle?'直飞第 '+obstacle.gate+' 道门会经过 '+obstacle.height+' 米高的楼。可以绕过或升高。':'';
      cls($('draftHint'),'climbWind',!warn&&!!obstacle&&!insert);
      set('draftHint',warn||(!insert&&tip)||(insert?'在所选光门后插入新点':draft.fixed?'按指定高度过门，注意高楼和列车。':'高度随飞行调整。拖动光门时会自动避开屋顶。'));
      cls($('draftHint'),'invalid',!!warn);
      cls(field('add'),'on',insert);cls(field('type'),'on',draft.fixed);
      if(echo){
         const aligned=isSame(draft,source);
         set(one('span',field('fly')),aligned?'追自己':'试飞');
         field('fly').title=aligned?'挑战回风纪录':'从新路线开始';
         if(!warn&&!aligned)set('draftHint','光门已经改变。撤销光门调整，可恢复回风纪录。')
      }
      cls(field('save'),'ready',!warn);cls(field('fly'),'ready',!warn);
      stage?.touch()
   }
   function select(i,center=true){
      current=Math.min(points().length-1,Math.max(0,i));insert=false;update();if(center)stage.focus()
   }
   function place(x,z){
      if(points().length>=maxPoints){api.toast('这条航线已经放满 24 道门。');return}
      const at=insert?current+1:points().length;
      let y=at>0?Math.min(86,Math.max(12,alt())):base;
      let q=positionAt(g.world.near,x,y,z,at===0);
      remember();points().splice(at,0,q);current=at;insert=false;update();g.sound.fx('latch',.34)
   }
   function lift(h){
      if(current===-1){base=cap(h,1,228);update();return}
      let [x,_,z]=points()[current];
      let v=positionAt(g.world.near,x,h,z,current===0);
      points()[current]=v;update()
   }
   function undoStep(a,b){
      if(!a.length)return;
      b.push({d:copy(draft),i:current});let old=a.pop();
      draft=old.d;current=old.i;insert=false;update()
   }
   function leave(saved){
      if(hidden)return;
      if(!saved&&(fromSky||JSON.stringify(draft)!==original)){
         api.ask('离开工坊','这次还没保存的调整会丢失。',()=>{api.back()},'放弃更改','继续编辑');return
      }
      if(data.book&&saved){data.book.slot=slot;data.book.pane='mine'}
      if(fromSky&&saved){api.show('lines',{slot,pane:'mine'});return}
      api.back()
   }
   function saveTrack(run=false){
      let reason=geometry(draft);
      if(reason){api.toast(reason,3);return}
      draft.name=wash(name.value)||'新航线 '+pad(slot+1);
      function store(){
         const written=commitTrack(save,slot,draft,source);
         if(!written){api.toast('这条航线还不能保存');return}
         if(fresh)save.stats.crafted++;
         const ok=g.book.persist();original=JSON.stringify(draft);fresh=false;
         if(run)api.go(()=>g.d.playLine(slot,echo&&!!written.rival?.mirror));
         else leave(true);
         if(!ok)api.toast('存储空间不足。已留在本局，可导出备份。',4.4);
         else if(g.book.trimmed)api.toast('空间不足，路线已保存。请导出回放备份。',4)
      }
      if((prev?.best||prev?.rival)&&!isSame(draft,prev)){
          api.ask('更新航线','光门布局或规格改变后，旧成绩和回放将重置。想保留原版，可以先复制一份。',store,'更新并保存');return
      }
      store()
   }
   name.oninput=()=>{draft.name=wash(name.value)};
   name.onblur=()=>{draft.name=wash(name.value)||'新航线 '+pad(slot+1);name.value=draft.name};
   name.onkeydown=e=>{if(e.isComposing)return;if(['Enter','Escape'].includes(e.key)){e.stopPropagation();e.preventDefault();name.blur()}};
   height.onpointerdown=()=>{remember();first=true};
   height.oninput=()=>{if(!first){remember();first=true}lift(+height.value)};
   height.onchange=()=>{first=false};height.onpointerup=()=>{first=false};
   function act(k){
       if(k==='exit'){leave(false);return}
       if(k==='fly'||k==='save'){saveTrack(k==='fly');return}
       if(k==='undo'){undoStep(undo,redo);return}
       if(k==='redo'){undoStep(redo,undo);return}
       if(k==='all'){stage.fit();return}
       if(k==='focus'){stage.focus();return}
       if(k==='closer'||k==='away'){stage.zoom(k==='closer'?.759:1.318);return}
       if(k==='turn'){cls(field('turn'),'on',stage.orbitMode());return}
       if(k==='prev'||k==='next'){select(current+(k==='prev'?-1:1));return}
       if(k==='add'){if(current>=0&&current<points().length-1)insert=!insert;update();return}
       if(k==='more'){sheet.classList.toggle('expanded');stage.touch();return}
       if(k==='remove'&&current>=0){
          remember();points().splice(current,1);select(current,false);return
       }
       if(k==='lower'||k==='higher'){remember();lift(alt()+(k==='lower'?-5:5));return}
       if(k==='flip'&&points().length>1){
         remember();points().reverse();current=points().length-1-current;
         draft.points=points().map((p,i)=>positionAt(g.world.near,...p,i===0));update();return
       }
       let change={day:'sky',type:'fixed',music:'track',width:'width'}[k];
       if(change){
          remember();
          if(k==='type')draft.fixed=!draft.fixed;
          else draft[change]=(draft[change]+1)%({day:skylight.length,width:opening.length,music:routeMusic.length}[k]);
          update()
       }
   }
   function key(k,repeat){
      if(k==='plus'||k==='minus'){stage.zoom(k==='plus'?.932:1.073);return true}
      if(k==='q'||k==='e'){stage.rotate(k==='q'?-.135:.135);return true}
      if(k==='w'||k==='s'){act(k==='w'?'higher':'lower');return true}
      if(repeat)return true;
      if(k===' '){
         let center=stage.anchor();place(center.x,center.z);return true
      }
      const names={esc:'exit',back:'undo',enter:'fly',f:'focus',r:'all',a:'prev',d:'next',z:'undo',y:'redo',prev:'undo',next:'redo'};
      if(names[k])act(names[k]);return true
   }
   update();stage=easel(g,$('plotWind'),api,{value:()=>draft,index:()=>current,remember,select,place,refresh:update,height:alt});stage.draw();
   if(echo)api.toast('已把这段飞行画成风线。选「追自己」挑战刚才的身影。',3.64);
   else if(data.rewind)api.toast('已生成风线。有光门偏离飞行轨迹，这次只保留路线。',3.4);
   if(incoming)api.toast(source?.rival?'来信包含一段飞行记录，保存后可挑战。':'已读入文件，保存后可以试飞。',2.76);
   function hide(){if(!hidden){hidden=true;stage.hide()}}
   return {act,key,tick:stage.tick,hide,get data(){return draft},get current(){return current}}
}
