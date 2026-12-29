import {storyTake} from './castAudio.js';
import {recording} from './dubbing.js';
// Numeric limits and the only external values that may reach a playable cut.
// Values are data. Never execute a project file or import a saved game here.
import {readings} from './actorcuts.js';
export const signature='Shencheng07.Studio.1';
export const baseEdition=()=>({
   format:signature,title:'申城飞索',subtitle:'午夜电台',mark:'MIDNIGHT RADIO',ink:0,
   minute:1286,weather:0,season:0,scene:0,inherit:false,
   lead:0,car:0,paint:-1,fund:380,reach:100,pull:100,glide:100,motor:100,
   words:{},tickets:{},voices:{}
});
export const studioLines=Object.entries(readings).map(([text,[chapter,,duration,id,role]])=>({text,chapter,duration:storyTake(id,text)?.duration||duration,id,role})).sort((a,b)=>a.id-b.id);
export const cleanType=(v,size,fallback='')=>{
   if(typeof v!=='string')return fallback;
   const s=v.normalize('NFC')
     .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\ud800-\udfff]/gu,' ')
     .replace(/[<>"'&]/g,m=>({'<':'＜','>':'＞','"':'＂',"'":'＇','&':'＆'})[m]).replace(/\s+/g,' ').trim();
   return Array.from(s).slice(0,size).join('').trim()||fallback
};
export const range07={
  ink:[0,5],minute:[0,1439],weather:[0,100],season:[0,3],scene:[0,5],
  lead:[0,1],car:[0,11],paint:[-1,11],fund:[0,5000],
  reach:[80,120],pull:[75,135],glide:[80,122],motor:[80,125]
};
export const lengths07={title:6,subtitle:8,mark:18,speech:48,stamp:8,letter:78};
export function readEdition(o){
   if(o?.format!==signature)throw Error('不是创作台工程');
   const tmp=baseEdition();
   for(const [key,[lo,hi]] of Object.entries(range07)){
      const x=o[key];
      if(Number.isFinite(x))tmp[key]=Math.min(hi,Math.max(lo,Math.round(x)))
   }
   if(tmp.car===3)tmp.car=0;
   tmp.inherit=o.inherit===true;
   for(const k of ['title','subtitle','mark'])tmp[k]=cleanType(o[k],lengths07[k],tmp[k]);
   for(const {id,text} of studioLines){
      if(o.voices?.[id])tmp.voices[id]=recording(o.voices[id]);
      const line=cleanType(o.words?.[id],lengths07.speech);
      if(line&&line!==text)tmp.words[id]=line
   }
   for(let i=0;i<10;i++){
      const t=o.tickets?.[i];
      const title=cleanType(t?.title,lengths07.stamp);
      const story=cleanType(t?.story,lengths07.letter);
      if(title||story)tmp.tickets[i]={...title&&{title},...story&&{story}}
   }
   return tmp
}
function embedded(){
   if(typeof document!=='undefined')try{
      const o=JSON.parse(document.getElementById('edition07')?.textContent||'{}');
      if(typeof o.slot==='string'&&/^[a-z0-9]{12,32}$/.test(o.slot))
         return {slot:'.cut.'+o.slot,draft:readEdition(o.config),trial:o.trial===true}
   }catch{}
   return {slot:'',draft:baseEdition(),trial:false}
}
export const {slot,draft:edition,trial}=embedded();
export const studioKey='shencheng.07.studio.1'+slot;
export const newSlot=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,12).padEnd(10,'0');
export const changesTo=t=>edition.words[readings[t]?.[3]];
export const hasDub=t=>!!edition.voices[readings[t]?.[3]];
export const dialogueOf=t=>changesTo(t)||t;
export const menuHour=o=>o.minute===1286?21.43:o.minute/60;
export function newProfile(s){
   s.cash=edition.fund;
   s.car=edition.car;
   if(s.car&&!s.owned.includes(s.car))s.owned.push(s.car);
   s.paints[s.car]=edition.paint;
   s.settings.season=edition.season;
   s.lead=edition.lead;
   return s
}
// Trial windows have a volatile profile, even in browsers that share storage
// between a game and the blob: URL used to run a preview.
export function transientStore(){
   const data=new Map();
   return {getItem:key=>data.get(key)??null,setItem:(key,v)=>data.set(key,String(v)),removeItem:key=>data.delete(key)}
}
