import {slot as editionSlot,trial} from './edition';
import {$,one,all,icon,pad,number,action,btn,meter,html,set,ext,secTime,cost,saveFile} from './design';
import {ranks,rankOf} from './atlas';
import {events} from './events';
import {stages} from './story';
import {lineLabel} from './drawer';
const date=v=>!v?'此轮尚未保存':new Date(v).toLocaleString('zh-CN',{hour12:false});
const brief=s=>'第 '+(s.chapter+1)+' 章　'+stages[s.chapter].name+'　 /　 已过 '+s.clear.length+' 章　 /　 里程 '+secTime(s.stats.seconds);
const stamp=v=>[v.getFullYear(),pad(v.getMonth()+1),pad(v.getDate()),'-',pad(v.getHours()),pad(v.getMinutes()),pad(v.getSeconds())].join('');
const sampleSlots=new Map();
function open(){
   return new Promise((yes,no)=>{
     try{
        const r=indexedDB.open('Shencheng.07.Midnight'+editionSlot,1);
        r.onupgradeneeded=()=>{let db=r.result;if(!db.objectStoreNames.contains('slots'))db.createObjectStore('slots')};
        r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>db.close();yes(db)};
        r.onerror=r.onblocked=()=>no(r.error)
     }catch(e){no(e)}
   })
}
async function transfer(slot,record){
  if(trial){if(record)sampleSlots.set(slot,record);return sampleSlots.get(slot)}
  let db=await open();
  return new Promise((yes,no)=>{
     const tx=db.transaction('slots',record?'readwrite':'readonly'),store=tx.objectStore('slots');
     let query=record?store.put(record,slot):store.get(slot);
     tx.oncomplete=()=>{db.close();yes(query.result)};
     tx.onabort=tx.onerror=()=>{db.close();no(tx.error)}
  })
}
export function vault(g,api){
 const {book,d}=g,s=book.save,input=$('loadFile');
 let busy=false,serial=0;
 const chip=(ic,n)=>'<span>'+icon(ic)+n+'</span>';
 function view(pack,k){
    if(!pack)return '<section class="slot"><div><strong>手动存档 '+pad(k)+'</strong><p>空白栏</p></div>'+action('copy:'+k,icon('download')+'存入','btn soft')+'</section>';
    const a=pack.profile,n=rankOf(a.xp);
    const heading=k?'手动存档 '+pad(k):'当前进度';
    return '<section class="slot '+(k?'':'current')+'"><div><div><strong>'+heading+'</strong><em>LV. '+pad(n)+'　'+ranks[n-1]+'</em></div><p>'+brief(a)+'</p><div class="statMini">'+chip('flag',ext(Object.keys(a.records).length,events.length))+chip('tape',a.tapes.length)+chip('cat',a.cats.length)+chip('camera',a.photos.length)+chip('coin',number(a.cash))+'</div><small>'+date(a.saved)+'</small></div><div class="slotBtns">'+(k?action('restore:'+k,'读取','btn soft')+action('copy:'+k,'覆盖','btn'):action('saveNow','立即保存','btn main'))+'</div></section>'
 }
 function backup(){
    d.savePoint();book.persist();return book.dump()
 }
 function draw(){
    return '<div class="roll saveScreen"><div class="profiles">'+view({profile:s},0)+'<div id="copies"><p>读取存档栏…</p></div></div><aside class="saveAside"><div>'+icon('checkin')+'<strong>本地存档</strong></div><p>'+(book.blocked?'浏览器限制了自动保存，请导出文件留存进度。':'自由探索时会自动保存位置，主线会保留到当前小节。挑战计时和未结算的分数会在离开任务时清空。')+'</p><p>更换浏览器、移动游戏文件或清理缓存前，先导出一份备份。导入后可继续主线，也可以回到上次存下的自由探索地点。</p>'+action('export',icon('download')+'导出存档','btn main')+action('import',icon('up')+'导入存档','btn')+'<small>JSON　/　含相册缩略图、设置和赛道回放</small></aside></div>'
 }
 function askLoad(pack){
    if(!pack){api.toast('无法读取。请选择从《午夜电台》导出的 JSON 文件。',5);return}
    api.ask('读取这份进度？',brief(pack.profile)+'。读取会替换当前自动存档并返回标题，手动存档仍保留。',()=>{
       api.close();g.menu();
       let ok=book.load(pack);
       g.refresh();g.menu();
       api.toast(ok?'已读取存档':'进度已载入本次游戏，浏览器未能写入本地存档。',4)
    },'读取进度')
 }
 async function slots(){
    let root=$('copies');if(!root)return;
    const generation=++serial;
    try{
       let records=await Promise.all([1,2,3].map(k=>transfer(k)));
       if(generation!==serial||!root.isConnected)return;
       root.innerHTML=records.map((a,i)=>view(a?book.read(a):null,i+1)).join('')
    }catch{
       if(root.isConnected)root.innerHTML='<div class="notice">此浏览器无法使用手动存档栏。你还可以导出进度文件。</div>'
    }
 }
 input.onchange=async()=>{
   let file=input.files?.[0];input.value='';if(!file)return;
   const view=api.state;
   if(file.size>13700000){api.toast('这份文件太大，请使用游戏内导出的 JSON 存档。');return}
   let text='';try{text=await file.text()}catch{}
   if(api.state!==view||g.panel!=='settings')return;
   askLoad(book.read(text))
 };
 async function write(k){
    if(busy)return;busy=true;
    const view=api.state;
    try{await transfer(k,backup());if(api.state===view){api.refresh();api.toast('已保存到栏位 '+pad(k))}}
    catch{if(api.state===view)api.toast('当前无法写入存档栏，请导出文件。')}
    finally{busy=false}
 }
 async function act(a,b){
    let k=Number(b);
    if(a==='export'){
       saveFile(new Blob([backup()],{type:'application/json'}),'申城飞索·午夜电台-'+stamp(new Date())+'.json');
       api.toast('已请求导出，请在下载列表查看文件。',3)
    }
    if(a==='import')input.click();
    if(a==='saveNow'){
      d.savePoint();let ok=book.persist();api.refresh();
      api.toast(ok?'已保存到本机':'无法写入，请导出进度文件。')
    }
    if(a==='copy'||a==='restore'){
       if(![1,2,3].includes(k)||busy)return;
       let data,view=api.state;
       try{data=await transfer(k)}catch{api.toast('存档栏无法访问');return}
       if(view!==api.state)return;
       if(a==='restore')askLoad(data?book.read(data):null);
       else if(data)api.ask('覆盖手动存档 '+pad(k)+'？','将用当前进度替换这一栏的旧进度。其他栏位不受影响。',()=>write(k),'覆盖');
       else write(k)
    }
 }
 return {draw,slots,act}
}
