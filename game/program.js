import {programGrid,channels07,programArt} from './programs';
import {one,all,action,icon,pad,style,cls,face,meter,bars} from './design';

const item=(name,content,css='',attrs='')=>action('radio07:'+name,content,css,attrs);
const fold=(n,w)=>(n%w+w)%w;
const station=(n,v,c='')=>item('tab:'+n,icon(v[1])+'<b>'+v[0]+'</b>','pgTab '+c,'style="--tint:'+v[2]+'"');
const sheet=8;

export function program(g,api,data={}){
   const host=api.layer,save=g.book.save,list=programGrid(save);
   const first=list.tabs[0][0],favs=save.bookmarks,recent=save.tuned;
   let active=data.selection&&list.indexed.get(data.selection),tab=data.tab??active?.cat??0,order=0;
   let ready=false,visible=[],at=0;
   if(!active)active=list.tabs[tab]?.[0]||first;
   const nav=()=>channels07.map((v,i)=>station(i,v,i===tab?'chosen':'')).join('');
   const span=(m,n)=>'<span>'+m+'<b>'+n+'</b></span>';
   const narrow=()=>innerWidth<1056||innerWidth<innerHeight;
   const rect=()=>one('.pgDeck',host);
   const text=(c='')=>'<div class="pgGuide">'+c+'</div>';
   const progress=c=>'<i class="pgPurpose">'+c.label+'　<b>'+c.done+'</b> / '+c.total+'</i>';
   const ribbon=(n)=>n===5?'星标优先，其次是最近打开的节目':n===0?'今夜从哪里出发？':['','', '车钥匙放在老地方。','留一点时间看看风景。','有你的来信，记得查收。'][n]||'听好风声，松手起跳。';
   const header=()=>{
      const h=one('.pgMast',host);
      h.innerHTML='<div class="pgName">'+icon('radio')+'<div><span>FM 107.7</span><b>全城玩法</b></div></div>'+
          '<nav class="pgStation">'+nav()+'</nav>'+
          '<div class="pgHeaderKeys">'+item('random',icon('repeat'),'pgClose pgHeaderPick','aria-label="随机选一个" title="随机选一个"')+
          item('close',icon('close'),'pgClose','aria-label="返回" title="返回"')+'</div>'
   };
   function art(img,src){
      const path=programArt(src);
      if(!path||img.dataset.img===src)return;
      img.dataset.img=src;img.src=path
   }
   function tile(v,i){
      const chosen=active===v,like=favs.includes(v.id),done=v.done===v.total;
      return item('open:'+i,'<img draggable="false" alt=""><i class="pgWash"></i><span class="pgIndex">'+pad(i+1)+'</span>'+
          '<b>'+v.name+'</b><span class="pgFlag">'+(like?icon('star'):done?icon('check'):'')+'</span><i class="pgSignal">'+bars(7)+'</i>',
          'pgChannel'+(like?' saved':'')+(chosen?' current':''),'aria-pressed="'+chosen+'" title="'+v.name+'" aria-label="'+v.name+'，'+v.label+v.done+' / '+v.total+'"')
   }
   function footer(){
      const end=one('.pgTune',host);
      const pad=g.controls().pad,phone=save.settings.touch;
      let l=pad?'左摇杆　选择　·　LB / RB　换台　·　A　打开　·　X　备选　·　按左摇杆　星标':phone?'点选节目，再点一次打开':'方向键　选择　　 Q / E　换台　　 回车　打开　　 F　备选　　 V　星标';
      end.innerHTML=(favs.length?span('已加星 ',padCount(favs.length)):'<span>'+icon('wave')+'　申城电台</span>')+text(l)+
         item('random',icon('repeat')+' 随机选一个','pgSurprise')
   }
   const padCount=n=>String(n).padStart(2,'0');
   const starButton=()=>item('star',icon('star')+'<span>'+(favs.includes(active.id)?'已加星':'加星')+'</span>','pgSave'+(favs.includes(active.id)?' starred':''),'aria-label="收藏'+active.name+'" aria-pressed="'+favs.includes(active.id)+'"');
   function detail(){
      let v=active;
      style(host,'pgInk',channels07[v.cat][2]);
      const frame=one('.pgPoster',host),card=one('.pgText',host);
      const another=one('.pgWide',host);
      art(another,v.cover);art(one('img',frame),v.cover);
      cls(host,'usingStars',tab===5);
      frame.dataset.key=v.id;
      let tag=channels07[v.cat][0];
      card.innerHTML='<div class="pgType"><b>'+icon(v.symbol)+tag+'</b><i>'+v.where+'</i></div>'+
        '<div class="pgTitle"><h1>'+v.name+'</h1>'+starButton()+'</div><p>'+v.about+'</p>'+
        '<div class="pgGoal">'+progress(v)+meter(v.done/v.total)+'</div>'+
        '<div class="pgLaunch">'+item('start','<b>'+v.main+'</b>'+icon('arrow'),'pgPlay')+item('alt',v.sub+icon('right'),'pgExtra')+'</div>';
      if(!save.settings.soften&&ready&&card.animate)card.animate([{opacity:.54,transform:'translateX(-.558em)'},{opacity:1,transform:'translateX(0)'}],{duration:168,easing:'ease-out'});
      data.selection=v.id;data.tab=tab;data.offset=at;data.pos=order
   }
   function highlight(){
      for(let [i,b] of all('.pgChannel',host).entries()){
        const on=visible[i]===active;cls(b,'current',on);b.setAttribute('aria-pressed',String(on))
      }
      detail()
   }
   function rebuild(){
      const now=tab===5?[...new Set([...favs,...recent])].map(id=>list.indexed.get(id)).filter(Boolean):list.tabs[tab];
      const length=now.length;
      const block=Math.max(1,Math.ceil(length/sheet));
      at=fold(at,block);visible=now.slice(at*sheet,(at+1)*sheet);
      let page=length>sheet?item('roll:-1',icon('left'),'pgRoll','aria-label="上一页"')+'<b>'+pad(at+1)+' / '+pad(block)+'</b>'+item('roll:1',icon('right'),'pgRoll','aria-label="下一页"'):('<b>'+pad(length)+' 档</b>');
      if(visible.indexOf(active)<0)active=visible[0]||first;
      order=Math.max(0,visible.indexOf(active));
      style(host,'pgColor',channels07[tab][2]);
      let set=rect();
      set.innerHTML='<div class="pgAnnouncer">'+face(1)+'<h3>'+ribbon(tab)+'</h3><div>'+page+'</div></div>'+
         (length?'<div class="pgChoices">'+visible.map(tile).join('')+'</div>':
            '<section class="pgEmpty"><span>'+icon('star')+'</span><h2>把喜欢的节目留在这里</h2><p>点节目名称旁边的星，或先打开一个节目。<br>以后就能在这里找到它。</p>'+item('tab:0','去看看今夜推荐'+icon('right'),'pgExtra')+'</section>');
      all('.pgChannel img',set).forEach((im,i)=>art(im,visible[i].cover));
      detail();footer()
   }
   function change(n,id){
      tab=fold(n,channels07.length);at=0;
      active=id&&list.indexed.get(id);
      if(active&&tab!==5)at=Math.max(0,list.tabs[tab].indexOf(active))>>3;
      header();rebuild();
      const b=one('.pgTab.chosen',host);
      const strip=b.parentElement;
      if(strip.scrollWidth>strip.clientWidth)strip.scrollLeft=b.offsetLeft-(strip.clientWidth-b.offsetWidth)/2;
   }
   function select(i,key=false){
      if(!visible[i])return;
      if(order===i&&!key){start(false);return}
      active=visible[i];order=i;highlight();
      if(key){
         const node=one('.pgChannel.current',host);
         if(node&&narrow()){
            const box=node.parentElement;
            if(box.scrollHeight>box.clientHeight)box.scrollTop=node.offsetTop-.5*(box.clientHeight-node.offsetHeight)
         }
      }
   }
   function start(alt){
      const id=active.id,go=alt?active.more:active.act;
      if(!go)return;
      const was=recent.indexOf(id);
      if(was>=0)recent.splice(was,1);
      recent.unshift(id);if(recent.length>16)recent.pop();
      g.book.persist();api.action(go)
   }
   function favorite(){
      const id=active.id,was=favs.indexOf(id);
      if(was>=0)favs.splice(was,1);
      else favs.unshift(id);
      g.book.persist();
      if(tab===5)rebuild();
      else{
         one('.pgSave',host).outerHTML=starButton();
         let current=one('.pgChannel.current',host);
         cls(current,'saved',was<0);
         let mark=one('.pgFlag',current);
         mark.innerHTML=was<0?icon('star'):active.done===active.total?icon('check'):'';
         footer()
      }
      g.vibrate(.07,.217)
   }
   function act(a,b){
      if(a==='close'){api.back();return}
      if(a==='tab'){if(+b!==tab)change(+b);return}
      if(a==='open'){select(+b);return}
      if(a==='star'){favorite();return}
      if(a==='roll'){at+=+b;rebuild();return}
      if(a==='start'||a==='alt'){start(a==='alt');return}
      if(a==='random'){
         const pool=list.list.filter(v=>v!==active&&v.done<v.total);
         let v=pool[Math.floor(pool.length*Math.random())]||list.list[(active.ordinal+1)%list.list.length];
         change(v.cat,v.id)
      }
   }
   function key(k,repeat){
      if(k==='esc'||k==='back'||k==='program'){if(!repeat)act('close');return true}
      if(['prev','next','q','e'].includes(k)){
         if(!repeat)change(tab+(['prev','q'].includes(k)?-1:1));return true
      }
      if(['a','d','w','s'].includes(k)){
         const n=visible.length;
         if(!n)return true;
         const columns=getComputedStyle(one('.pgChoices',host)).gridTemplateColumns.split(' ').length;
         let tick=k==='w'?-columns:k==='s'?columns:k==='a'?-1:1;
         const x=order+tick;
         if(x>=n||x<0){
            const sheetCount=Math.ceil((tab===5?new Set([...favs,...recent]).size:list.tabs[tab].length)/sheet);
            if(sheetCount>1){
               at+=x<0?-1:1;rebuild();select(x<0?visible.length-1:0,true);return true
            }
         }
         select(fold(x,n),true);return true
      }
      if(repeat)return true;
      if(k==='enter'||k===' '){
         const bt=document.activeElement;
         if(bt?.matches('button:focus-visible')&&host.contains(bt)&&!bt.classList.contains('pgChannel'))bt.click();
         else start(false);
         return true
      }
      if(k==='v'){favorite();return true}
      if(k==='f'){start(true);return true}
      if(k==='p'){act('random');return true}
      if(+k>=1&&+k<=8){select(+k-1,true);return true}
      return false
   }
   host.innerHTML='<img class="pgWide" alt="" draggable="false"><div class="pgShell"><header class="pgMast"></header>'+
    '<main class="pgBody"><section class="pgShow"><div class="pgPoster"><img alt="" draggable="false"><i></i></div><div class="pgText"></div></section>'+
    '<aside class="pgDeck"></aside></main><footer class="pgTune"></footer></div>';
   header();at=data.offset||0;rebuild();ready=true;
   return {key,act,tick:()=>false,get selected(){return active.id},get tab(){return tab}}
}
