import {nights,addressPins,current,headline,fieldList,captured,received,phase} from './afterdark';
import {percent} from './hotline';
import {icon,pad,action,ibtn,btn,face,key,meter,ext} from './design';

export function logbook(g,id,inside=false){
   const s=g.book.save;
   const n=nights[id],p=s.evenings[id],done=phase(p),chapter=current(p);
   const task=(head,body,sub,complete=false,index=0)=>'<section class="nightPage '+(complete?'stamped':'')+'"><header><i>'+(complete?icon('check'):pad(index+1))+'</i><h3>'+head+'</h3><small>'+sub+'</small></header>'+body+'</section>';
   let row='',where=inside?'room:cancel':'back';
   for(let [i,c] of n.scripts.entries()){
      let seen=p.story.length>i,next=chapter===i,unlock=seen||next;
      let name=seen?icon('repeat')+' 回看':next?icon('letter')+' 聊聊':icon('lock');
      let jump=inside?'room:chat:'+i:'visit:'+id+':chat'+i;
      let hint=next?'可以交谈':seen?'已收录':'等待前篇';
      if(i===1){
         let high=Math.max(...p.best);
         row+=task(n.game,'<div class="nightBrief"><span>'+n.instruction+'</span>'+action(inside?'room:mix':'visit:'+id+':mix',icon('game')+' '+(n.button||'值班'),'nightLink')+'</div>',high?'最佳　'+(n.id===1?high+' 分':percent(high)):'随时可玩',high>=600,1);
         if(chapter===-1&&p.story.length===1)hint=n.ask||'需要值班'
      }
      if(i===2){
         let open=p.story.length>=2;
         row+=task(n.stepName||'外景采风',!open?'<div class="nightBrief"><span>'+(n.locked||'播出第二段对谈后，带上录音器去街上收集声音。')+'</span></div>':n.missions?n.missions.map(([id,name,guide],j)=>{
            const got=received(p,j);
            return '<div class="takeRow"><i>'+(got?icon('check'):icon(n.missionIcon||'sea'))+'</i><span><b>'+name+'</b><em>'+guide+'</em></span>'+action('event:'+id,icon(got?'repeat':'flag')+(got?'重试':n.missionText||'试航'),'nightLink')+'</div>'
         }).join(''):fieldList(n).map((o,j)=>{
            let got=received(p,j);
            return '<div class="takeRow"><i>'+(got?icon('check'):icon('location'))+'</i><span><b>'+o.name+'</b><em>'+o.guide+'</em></span>'+action(got?'hear:'+id+':'+j:'fetchSound:'+id+':'+j,icon(got?'play':'compass')+(got?'回放':'寻声'),'nightLink')+'</div>'
         }).join(''),captured(p)+' / 3',captured(p)===3,3);
         if(done===3)hint=n.need||'需要采风'
      }
      let choice=seen?c.lines.find(x=>x.ask)?.options[p.story[i]][0]:'';
      row+=task(c.name,'<div class="nightBrief"><span>'+(seen?'「'+choice+'」':c.lines[0][1])+'</span>'+action(jump,name,'nightLink '+(next?'new':'') ,unlock?'':'disabled')+'</div>',hint,seen,i*2)
   }
   let nav=nights.length>1&&!inside?'<nav class="nightPlaces">'+nights.map((m,j)=>action('guest:'+j,m.name,j===id?'chosen':'')).join('')+action('home07',icon('cat')+' 阿七的家','toFlat')+'</nav>':'';
   return '<div class="nightLog" style="--cue:'+n.tone+'">'+
      '<header><b>'+icon('book')+' 夜班手记</b><span>'+ext(done,5)+'　进度</span>'+ibtn(where,'close','返回')+'</header>'+nav+
      '<div class="nightSpread"><section class="nightCard">'+'<div class="bigFace">'+(n.portrait?'<img class="portrait lit" src="'+window.SCENES[n.portrait]+'" alt="'+n.host+'">':face(n.face??1))+'<b>'+n.host+'</b><span>'+n.role+'</span></div>'+
      '<div class="nightNow"><small>'+n.tag+'　·　'+n.sub+'</small><h2>'+n.name+'</h2><p>'+n.text+'</p></div>'+
      '<div class="nightTask"><span>'+(chapter===-2?n.done||'节目存档':'下一步')+'</span>'+headline(n,p)+'</div>'+
      '<div class="nightGift">'+icon(chapter===-2?'check':'star')+' 全篇纪念　'+n.gift+'</div>'+(chapter===-2&&n.go?'<div class="nightGo">'+btn(n.go,n.final,'soft')+'</div>':'')+
      (!inside?'<div class="nightFoot">'+btn('visit:'+id,'直接到访','main')+action('showDoor:'+id,icon('map')+' 地图','btn')+'</div>':btn('room:cancel','继续逛逛','soft'))+
      '</section><section class="nightRows roll">'+row+'</section></div></div>'
}
export function nightActions(g,api){
   let preview=null;
   function reset(){preview?.stop();preview=null}
   function open(i,spot,walked=false){
      const m=addressPins[i];
      if(!m)return;
      const enter=()=>{
         if(!walked)g.d.openWorld('port',m);
         if(!g.active)return;
         g.d.savePoint();g.book.persist();g.view('lounge',{index:i,spot})
      };
      if(g.d.run&&!g.d.run.pending)api.ask('前往'+m.name,'故事会保存到当前小节。正在进行的挑战会结束。',()=>{api.close();enter()},'前往');
      else{api.close();enter()}
   }
   function act(a,b,c,el){
      const index=Number(b);
      if(a==='after'){if(g.panel==='address')api.back();else api.push('address',{index:index||0});return true}
      if(a==='guest'){api.data.index=index;reset();api.refresh();return true}
      if(a==='pedal'){
         if(!g.cycle.ready)return true;
         const start=()=>{
            api.close();g.d.openWorld('port',{...addressPins[2],a:1.781,z:235});
            g.cycle.summon();g.d.savePoint();g.snap();g.book.persist()
         };
         if(g.d.run&&!g.d.run.pending)api.ask('骑车出门','故事会保存到当前小节。正在进行的挑战会结束。',start,'出发');
         else start();return true
      }
      if(a==='visit'){open(index,c);return true}
      if(a==='showDoor'){api.push('map',{pin:addressPins[index].id,at:true});return true}
      if(a==='hear'||a==='fetchSound'){
         let n=nights[index],p=g.book.save.evenings[index],o=fieldList(n)[Number(c)];
         if(!o||p.story.length<2)return true;
         if(a==='hear'){
           reset();
           preview=g.sound.pickup(o.sound,false);
           preview.set(1.22);
           api.toast(o.name+'　·　'+(g.sound.enabled?'正在回放':'静音已开启'),2.2);
         }else{
           const start=()=>{
              api.close();
              if(!g.active||g.d.run)g.d.openWorld(g.active?'keep':'resume');
              if(g.d.mark?.kind==='record')g.d.way(null);
              g.d.way(o);g.d.savePoint();g.book.persist()
           };
           if(g.d.run&&!g.d.run.pending)api.ask('去街头采风','故事会保存到当前小节。正在进行的挑战会结束。',start,'出发');else start()
         }
         return true
      }
      return false
   }
   return {open,act,reset}
}
