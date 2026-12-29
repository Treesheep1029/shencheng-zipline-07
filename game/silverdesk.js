import {screens,claps,styles07,sourceOf,publicSlot,cleanLine} from './silverbook';
import {makeBoard,readStill,printStill,silverCopy} from './silverprint';
import {action,icon,pad,saveFile,one,all,set,cls} from './design';

export function premiereTrip(g,i){
   const v=screens[i]||screens[0];
   const [x,z,a]=v.view;
   g.d.openWorld('port',{x,z,y:.152,a,quiet:true});
   g.p.marquee={v,time:g.time};g.snap()
}
const names=['沪上影业','星海剧场','露天左幕','露天右幕'];
function photos(book){
   let s=book.save,items=[];
   for(let i=0;i<4;i++)if(s.silver[i].local){
      const src=book.poster(publicSlot(i));if(src)items.push({label:s.silver[i].title,key:'wall'+i,src,author:s.silver[i].author})
   }
   for(const [ids,offset,tag] of [[s.magnolias,36,'玉兰街拍'],[s.photos,0,'城市明信片'],[s.aerialShots,14,'空中写真'],[s.deckShots,26,'海棠号']]){
      for(let j of [...ids].reverse()){
         let id=offset+j,src=book.poster(id);
         if(src)items.push({label:tag+' '+pad(j+1),key:'p'+id,src})
      }
   }
   return items
}
const button=(cmd,label,extra='',hint='')=>action('silver07:'+cmd,label,extra,hint?'aria-label="'+hint+'" title="'+hint+'"':'');
export function silverDesk(g,api,opts={}){
   const book=g.book,save=book.save,using=!!opts.image,host=document.createElement('section');
   host.className='silverSheet';host.setAttribute('aria-label','银幕画社');
   const pick=(q)=>one(q,host),list=(q)=>all(q,host);
   const fresh=new Map(),previous=new Map();
   const initial=opts.i??save.silver.findIndex(e=>!e.printed);
   let i=initial>=0&&screens[initial]?initial:0,selected='',gallery=false;
   let entry=null,master=null,latest=null,live=true,dirty=false,loading=false,n=0;
   const original=claps.map(([label,id],j)=>({label,key:'s'+j,src:window.LANEART[id]}));
   const personal=photos(book);
   let capture=null;
   if(save.silver[i].local)gallery=true;
   if(using){
      capture={label:'刚拍的照片',src:opts.image,key:'new'};personal.unshift(capture);gallery=true
   }
   const cv=makeBoard(1440);
   host.innerHTML='<div class="silverShell">'+
      '<header class="svTop"><h1><span>银幕画社</span><small>浦江片场</small></h1>'+
      '<nav class="svPlaces" aria-label="选择放映地点">'+screens.map((v,j)=>button('place:'+j,'<b>'+pad(j+1)+'</b><span>'+names[j]+'</span><i></i>','',v.area+' · '+v.name+' '+v.side)).join('')+'</nav>'+
      button('exit',icon('close'),'svClose',using?'返回照片':'返回')+'</header>'+
      '<div class="svBody"><main class="svCanvas"><div class="svFrame" aria-label="海报预览"></div>'+
      '<div class="svCaption"><span class="svName"></span>'+button('download',icon('download')+'存为 PNG','svDownload','导出 2560 × 1440 海报')+'</div></main>'+
      '<aside class="svType"><header><b>排版</b>'+button('undo',icon('undo')+'撤销上次放映','svUndo')+'</header>'+
      '<nav class="svStyles">'+styles07.map((name,i)=>button('style:'+i,'<i></i>'+name,'svStyle tone'+i)).join('')+'</nav>'+
      '<div class="svFields"><label>片名<input id="svTitle" type="text" maxlength="14" placeholder="输入片名" autocomplete="off" spellcheck="false"></label>'+
      '<label>署名<input id="svAuthor" type="text" maxlength="12" placeholder="可留空" autocomplete="off" spellcheck="false"></label></div>'+
      '<p class="svNote" aria-live="polite"></p><div class="svActions">'+button('print',icon('star')+'放上银幕','svPost main')+
      button(using?'exit':'visit',using?'返回照片':icon('pin')+'去现场','svVisit')+'</div></aside>'+
      '<section class="svReel"><header>'+button('group:0','剧照','svStock')+button('group:1','我的照片','svOwn')+
      '<span class="svCount"></span>'+button('prior',icon('left'),'svPrior','上一张')+button('next',icon('right'),'svNext','下一张')+'</header><div class="svStrip"></div></section></div></div>';
   api.layer.appendChild(host);pick('.svFrame').appendChild(cv);
   const title=pick('#svTitle'),author=pick('#svAuthor'),strip=pick('.svStrip');
   const note=(msg,good=false)=>{set(pick('.svNote'),msg);cls(pick('.svNote'),'ok',good)};
   function buttons(){
      list('.svPlaces button').forEach((el,j)=>{
         el.setAttribute('aria-pressed',i===j?'true':'false');cls(el,'hasPrint',save.silver[j].printed)
      });
      list('.svStyle').forEach((el,j)=>el.setAttribute('aria-pressed',j===entry.style?'true':'false'));
      for(let el of list('.svThumb'))el.setAttribute('aria-pressed',selected===el.dataset.asset?'true':'false');
      pick('.svUndo').hidden=!previous.has(i);
      pick('.svPost').disabled=loading||!master;
      pick('.svDownload').disabled=loading||!master;
      pick('.svVisit').disabled=!using&&dirty;
      title.disabled=author.disabled=entry.style===3;
      cls(host,'matte',entry.style===3);
      set(pick('.svName'),screens[i].area+'　·　'+screens[i].name+'　'+screens[i].side)
   }
   function preview(){
      if(master&&!loading)printStill(cv,master,entry,i);
      buttons()
   }
   function mark(){
      dirty=true;
      note('预览中，放映后只在本机游戏里显示。')
   }
   for(let el of [title,author]){
      el.addEventListener('input',()=>{
          entry.title=cleanLine(title.value)||'未命名';entry.author=cleanLine(author.value,12);
          mark();preview()
      });
      el.addEventListener('keydown',ev=>{
         if(!ev.isComposing&&(ev.key==='Enter'||ev.key==='Escape')){el.blur();ev.preventDefault()}
      })
   }
   async function image(src){
      const seq=++n;loading=true;latest=src;buttons();
      try{
         let input=await readStill(src);
         if(!live||seq!==n)return;
         master=input;loading=false;preview()
      }catch{
         if(!live||seq!==n)return;
         loading=false;master=null;note('这张照片无法读取，可以选择其他底片。');buttons()
      }
   }
   function choose(asset){
      if(!asset)return;
      selected=asset.key;entry.local=selected[0]!=='s';
      if(!entry.local){
         let index=+selected.slice(1);entry.stock=index;
         entry.title=claps[index][0];entry.author=claps[index][2]
      }else{
         entry.title=selected==='new'?cleanLine(opts.title)||'申城瞬间':asset.label;
         entry.author=asset.author??(save.lead?'白露':'阿七')
      }
      title.value=entry.title;author.value=entry.author;
      mark();image(asset.src);refreshFocus()
   }
   function assets(){return gallery?personal:original}
   function refreshFocus(){
      const here=list('.svThumb').find(t=>t.dataset.asset===selected);
      if(here)here.scrollIntoView({inline:'nearest',block:'nearest'})
   }
   function film(){
      const items=assets();
      for(let c of ['.svStock','.svOwn'])pick(c).setAttribute('aria-pressed',String((c==='.svOwn')===gallery));
      set(pick('.svCount'),items.length?items.length+' 张':'');
      pick('.svNext').disabled=pick('.svPrior').disabled=!items.length;
      strip.replaceChildren();
      if(!items.length){
         let tip=document.createElement('p');tip.textContent='漫游时按 P 拍照，在预览里点「上银幕」。明信片、街拍和航拍也会出现在这里。';strip.append(tip)
      }
      for(const item of items){
         const b=document.createElement('button'),img=document.createElement('img'),tag=document.createElement('span');
         b.type='button';b.dataset.act='silver07:asset:'+item.key;b.className='svThumb';b.dataset.asset=item.key;
         img.alt='';
         if(item.key==='new'){
            let tiny=makeBoard(224),w=item.src.width,h=item.src.height;
            const scale=Math.min(tiny.width/w,tiny.height/h);
            tiny.getContext('2d').drawImage(item.src,(tiny.width-w*scale)/2,(tiny.height-h*scale)/2,w*scale,h*scale);b.append(tiny)
         }else{img.loading='lazy';img.src=item.src;b.append(img)}
         tag.textContent=item.label;b.append(tag);strip.append(b)
      }
      buttons();refreshFocus()
   }
   function place(j){
      if(entry)fresh.set(i,{entry,selected,latest,dirty});
      i=j;
      let p=fresh.get(i);
      if(p){
         entry=p.entry;dirty=p.dirty;selected=p.selected;latest=p.latest
      }else{
         entry={...save.silver[i]};dirty=false;
         latest=sourceOf(book,i,entry);
         selected=entry.local?'wall'+i:'s'+entry.stock
      }
      title.value=entry.title;author.value=entry.author;
      if(!p&&capture)choose(capture);
      else{
         if(dirty)mark();else note(entry.printed?'海报已上墙。可继续编辑，或直接前往现场。':'选择一张照片，写上片名和署名。');
         image(latest)
      }
      film()
   }
   function commit(){
      if(loading||!master)return;
      const slot=publicSlot(i);
      const copy=entry.local?typeof latest==='string'?latest:silverCopy(master):null;
      if(entry.local&&!copy){note('这张照片过大，请换一张再试。');return}
      const before=save.silver[i];
      previous.set(i,{sheet:{...before},file:before.local?book.poster(slot):null});
      let stored=book.poster(slot,copy);
      save.silver[i]={...entry,printed:true};entry={...save.silver[i]};
      let persist=book.persist();
      g.sound.fx('camera',.644);dirty=false;fresh.delete(i);
      if(stored&&persist)note('已放映到'+names[i]+'。'+(using?'返回后还可以收录原照片。':'可去现场看效果，按 F 再编辑。'),true);
      else note('海报仅保留到退出游戏。可导出存档，连同照片一起带走。');
      buttons()
   }
   function undo(){
      const old=previous.get(i);if(!old)return;
      let ok=book.poster(publicSlot(i),old.file);save.silver[i]=old.sheet;
      previous.delete(i);fresh.delete(i);
      const keepCapture=capture;capture=null;entry=null;place(i);capture=keepCapture;
      const wrote=book.persist();
      note(wrote&&ok?'已恢复上一张海报。':'已恢复。请导出存档保留本次改动。',true)
   }
   function download(){
      if(!master||loading)return;
      const canvas=printStill(makeBoard(2560),master,entry,i);
      const name='申城飞索·'+names[i]+'·'+entry.title.replace(/[\\/:*?"|]/g,'')+'.png';
      canvas.toBlob(blob=>{if(blob)saveFile(blob,name)})
   }
   function scroll(dir){
      const v=assets();if(!v.length)return;
      let pos=v.findIndex(e=>e.key===selected);
      choose(v[pos<0?dir<0?v.length-1:0:(pos+v.length+dir)%v.length])
   }
   function act(cmd,key){
      if(!live)return;
      switch(cmd){
         case 'exit':if(using)opts.exit();else api.back();break;
         case 'place':if(screens[+key]&&i!==+key)place(+key);break;
         case 'style':if(styles07[+key]){entry.style=+key;mark();preview()}break;
         case 'print':commit();break;
         case 'group':gallery=key==='1';film();break;
         case 'asset':choose(assets().find(card=>card.key===key));break;
         case 'prior':scroll(-1);break;
         case 'next':scroll(1);break;
         case 'visit':if(!dirty&&!using)api.go(()=>premiereTrip(g,i));break;
         case 'undo':undo();break;
         case 'download':download();break
      }
   }
   function key(k,repeat){
      if(repeat)return true;
      if(k==='esc'||k==='back'||k==='p')act('exit');
      else if(k==='enter'||k===' ')act('print');
      else if(k==='a'||k==='d')scroll(k==='a'?-1:1);
      else if(k==='w'||k==='s')act('style',(entry.style+(k==='s'?1:3))%4);
      else if(k==='prev'||k==='next'||k==='q'||k==='e')place((i+(['q','prev'].includes(k)?3:1))%4);
      else if(k==='f')act('visit');
      else if(k==='r')act('undo');
      else if(k==='g'||k==='v')act('group',gallery?'0':'1');
      else if(k==='b')act('download');
      return true
   }
   place(i);
   return {act,key,hide(){live=false;host.remove();master=capture=latest=null;fresh.clear();previous.clear()},tick:()=>true}
}
