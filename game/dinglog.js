import {loop17,wrap17} from './dingline';
const finite=(n,hi)=>Number.isFinite(n)?Math.min(hi,Math.max(0,n)):0;
const int=(n,hi)=>Math.floor(finite(n,hi));
const set=(list,count=17)=>[...new Set(Array.isArray(list)?list.slice(0,48).filter(i=>Number.isInteger(i)&&i>=0&&i<count):[])];
export function ticketBook(o={}){
   o=o||{};
   return {
      stops:set(o.stops),heard:set(o.heard,19),bells:set(o.bells),kind:set(o.kind,19),
      pages:set(o.pages,19),first:o.first===true,
      hops:int(o.hops,1e6),metres:finite(o.metres,1e9),caught:int(o.caught,1e6),number:int(o.number,16),
      seat:[5,6,9,10,11,12,13].includes(o.seat)?o.seat:12,angle:int(o.angle,5),
      full:!!o.full,story:!!o.story
   }
}
export function journey(o){
   if(!o||!Number.isFinite(o.time)||!['cab','roof'].includes(o.mode))return null;
   return {mode:o.mode,time:wrap17(o.time,loop17),exit:Number.isInteger(o.exit)&&o.exit>=0&&o.exit<17?o.exit:-1,
      seat:[5,6,9,10,11,12,13].includes(o.seat)?o.seat:12,angle:int(o.angle,5),ring:!!o.ring}
}
