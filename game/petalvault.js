import {petals,petalWins} from './petalbook';
const bound=(v,max)=>Number.isFinite(v)?Math.max(0,Math.min(v,max)):0;
export function restoreBouquet(value){
    return petals.map((v,i)=>{
       const r=value?.[i];
       const count=v.count,mask=(1<<v.branches.length)-1;
       return {
          bits:Math.trunc(bound(r?.bits,mask)),firsts:Math.trunc(bound(r?.firsts,9999)),
          combo:Math.floor(bound(r?.combo,count)),hits:Math.floor(bound(r?.hits,count)),
          gold:Math.floor(bound(r?.gold,count)),best:bound(r?.best,count*6.43+35),
          sweep:!!r?.sweep,perfect:!!r?.perfect,lead:r?.lead===1?1:0
       }
    })
}
export const countBits=n=>{let i=0;for(let p=n;p>0;p>>>=1)i+=p&1;return i};
export const lettersAll=petals.reduce((n,v)=>n+v.branches.length,0);
export const postCount=s=>s.bouquet?.reduce((n,r)=>n+countBits(r.bits),0)||0;
export const seasonsDone=(s,i)=>petals.slice(i*6,i*6+6).filter(v=>s.records?.[v.id]).length;
export const inBloom=s=>postCount(s)===lettersAll&&petalWins(s)===petals.length;
export const sweepCount=s=>s.bouquet?.filter(v=>v.sweep).length||0;
export const petalCrowns=s=>s.bouquet?.filter(v=>v.firsts).length||0;
// Milliseconds for latch, crossing, and finish, plus the actual branch and
// score flags. An older replay can still be watched without this annotation.
export function recoverCues(clip,beats){
   const n=clip.marks.length;
   if(!Array.isArray(beats)||beats.length!==n+1)return;
   let last=0;
   for(let i=0;i<=n;i++){
       const b=beats[i];
       if(!Array.isArray(b)||b.length!==3||!b.every(Number.isInteger))return;
       const [start,end,f]=b;
       if(start<last||end<start||end>clip.span*1000+1||f<0||f>127)return;
       if(i<n&&(start>clip.marks[i]*1000+1||end<clip.marks[i]*1000-1))return;
       last=end
   }
   clip.beats=beats.map(b=>b.slice())
}
const ms=t=>Math.round(1000*t);
export function finishPetal(g,step,book,first){
    const o=step.petal,{v}=o,s=book.save,r=s.bouquet[v.index];
    const manual=!g.d.run.assist,newBits=o.stamps&~r.bits;
    const lap=o.arrival;
    if(step.film){
       step.film.beats=o.marks.map((m,i)=>[ms(o.casts[i]),ms(m.time??m.t),
          (m.other?1:0)|(m.hit?2:0)|(m.hot?4:0)|(m.low?8:0)|(m.flipped?16:0)|(m.cut?32:0)|(m.late?64:0)]);
       step.film.beats.push([ms(o.casts[v.count]),ms(lap),0])
    }
    r.bits|=o.stamps;
    const logged=!r.best||lap<r.best-.0001;
    const sweep=manual&&o.hits===v.count,perfect=sweep&&o.wins&&o.gold===v.count;
    const lastRecord=r.best;
    const earned=first&&seasonsDone(s,v.chapter)===6;
    const winner=manual&&o.wins;
    const update=winner&&!r.firsts;
    const bonus=(newBits?countBits(newBits)*94:0)+(update?180:0)+(earned?477:0)+
       (sweep&&!r.sweep?211:0)+(perfect&&!r.perfect?300:0);
    if(manual){
       r.hits=Math.max(r.hits,o.hits);r.gold=Math.max(r.gold,o.gold);
       r.combo=Math.max(r.combo,o.best);
       if(o.wins)r.firsts++;
       if(logged){r.best=lap;r.lead=o.role}
       if(sweep)r.sweep=true;
       if(perfect)r.perfect=true;
       const a=s.stats;
       a.flowerWins+=Number(o.wins);a.flowerHits+=o.hits;a.quickLines+=o.cuts;
       a.flowerStreak=Math.max(a.flowerStreak,o.best)
    }
    const complete=inBloom(s)&&(first||!!newBits),gift=complete?1707:0;
    step.plaque={newBits,earned,update,winner,sweep,perfect,first,complete,bonus:bonus+gift,
       launched:manual&&logged,lastRecord,extra:postCount(s),wings:[
         petalWins(s)>=6&&!s.themes.includes(27)?27:0,
         inBloom(s)&&!s.themes.includes(28)?28:0
       ].filter(Boolean)};
    return bonus+gift
}
