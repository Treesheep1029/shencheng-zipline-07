// The small project description lives separately from game saves. Large,
// optional voice data is kept in one replaceable IndexedDB row per edition.
import {readEdition,edition,studioKey,newSlot,trial} from './edition';
import {voiceTag} from './dubbing';

let session=null,bank='',ref='',pending=Promise.resolve(true);
const spoolKey=studioKey+'.pending';
// A reload may cancel an IndexedDB transaction, e.g. immediately after
// undoing a cut. A single short recording can be staged synchronously in
// tab storage until the active bank has been committed.
function stage(tracks,token){
   try{
      sessionStorage.removeItem(spoolKey);
      if(token&&Object.values(tracks).reduce((n,v)=>n+v.pcm.length,0)<4200000)
         sessionStorage.setItem(spoolKey,JSON.stringify({ref:token,voices:tracks}))
   }catch{}
}
function staged(token){
   try{
      const data=JSON.parse(sessionStorage.getItem(spoolKey));
      if(data?.ref===token)return data.voices
   }catch{}
}
const voiceList=data=>Object.keys(data).map(i=>i+':'+voiceTag(data[i])).join('/');
export const concise=o=>JSON.stringify({...o,voices:voiceList(o.voices)});
function exchange(operation,value){
   return new Promise((ok,fail)=>{
      const open=indexedDB.open('Shencheng.07.Studio',1);
      open.onupgradeneeded=()=>open.result.createObjectStore('takes');
      open.onerror=open.onblocked=()=>fail(Error('无法读取配音草稿'));
      open.onsuccess=()=>{
         const db=open.result;
         db.onversionchange=()=>db.close();
         try{
            const tx=db.transaction('takes',operation==='get'?'readonly':'readwrite');
            const table=tx.objectStore('takes');
            let query=operation==='get'?table.get(studioKey):operation==='put'?table.put(value,studioKey):table.delete(studioKey);
            tx.oncomplete=()=>{db.close();ok(query.result)};
            tx.onerror=tx.onabort=()=>{db.close();fail(tx.error)}
         }catch(e){db.close();fail(e)}
      }
   })
}
export function drafts(){
   if(session)return {o:readEdition(session)};
   if(!trial)try{
      const src=localStorage.getItem(studioKey);
      if(src&&src.length<=96000){
         const data=JSON.parse(src);
         if(data.embedded)data.voices=edition.voices;
         const o=readEdition(data);
         if(data.bank){
            const temp=staged(data.bank);
            if(temp)return {o:readEdition({...o,voices:temp})};
            const restore=exchange('get').then(value=>{
               if(!value||value.ref!==data.bank)throw Error('本机不含配音草稿');
               let full=readEdition({...o,voices:value.voices});
               ref=value.ref;bank=voiceList(full.voices);
               return full
            });
            return {o,restore}
         }
         return {o}
      }
   }catch{}
   return {o:readEdition(edition)}
}
export function storeCut(o){
   session=readEdition(o);
   if(trial)return Promise.resolve(false);
   const id=voiceList(o.voices),embedded=id===voiceList(edition.voices);
   const separate=!!id&&!embedded,replace=separate?id!==bank:!!ref;
   const next=separate?replace?newSlot():ref:'';
   const meta={...o,voices:{},embedded,bank:next};
   try{localStorage.setItem(studioKey,JSON.stringify(meta))}catch{return Promise.resolve(false)}
   if(replace){
      const tracks=session.voices;
      stage(tracks,next);
      ref=next;bank=separate?id:'';
      pending=pending.then(()=>exchange(separate?'put':'delete',{ref:next,voices:tracks})).then(()=>{
         if(ref===next)stage({},'');
         return true
      },()=>{
         if(ref===next){bank='';ref=''}
         return false
      })
   }
   return separate?pending:Promise.resolve(true)
}
