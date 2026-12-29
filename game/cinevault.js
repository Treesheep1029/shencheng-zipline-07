import {cinema,needed,takeWins} from './cinebook';
const {max,min,floor}=Math;
const statFields=['miss','tokens','goalTokens','blocks','entered','kept','frames','perfect','caught','chain','bestChain','swaps','retries','bonus','bends','flips','quickCount'];
const natural=(x,n=20000)=>Number.isFinite(x)?min(n,max(0,floor(x))):0;
const stable=(x,n=3e5)=>Number.isFinite(x)?min(n,max(0,x)):0;
function check(v,p){
    if(!p||p.id!==v.id||!Number.isInteger(p.k)||p.k<1||p.k>=v.size||!Array.isArray(p.stock)||p.stock.length!==p.k)return null;
    let stock=[];
    for(let i=0;i<p.k;i++){
        const part=p.stock[i],n=v.script[i].length;
        if(!part||part.frames!==n||!Number.isFinite(part.quality)||part.quality<0||part.quality>1.00001||!Number.isInteger(part.shots)||part.shots<needed(v,n)||part.shots>n)return null;
        stock.push({frames:n,quality:min(1,part.quality),shots:part.shots,quick:!!part.quick})
    }
    const assist=p.assist===true;
    const left=v.limit*(assist?1.71:1);
    if(!Number.isFinite(p.t)||p.t<0||p.t>=left||!Number.isFinite(p.u)||p.u<0||p.u>32000)return null;
    const out={id:v.id,k:p.k,u:p.u,stock,t:p.t,clock:max(p.t+.042,stable(p.clock,left)),road:stable(p.road),assist};
    for(let k of statFields)out[k]=natural(p[k],k==='tokens'?130:k==='bonus'||k==='flips'?88:1e4);
    out.quickCount=stock.filter(f=>f.quick).length;
    return out
}
function report(v,r){
    if(!r||!Number.isInteger(r.score)||r.score<0||r.score>100||!Number.isFinite(r.clock))return null;
    const data={score:r.score,clock:stable(r.clock,690),meters:stable(r.meters),assist:!!r.assist,clean:!!r.clean,straight:!!r.straight};
    for(let k of ['boxes','kept','entered','chain','bonus','swaps','flips','perfect','tokens','splices','stars'])data[k]=natural(r[k]);
    return data
}
export function restoreMovie(o){
    return {marker:natural(o?.marker,31),credits:natural(o?.credits,3),
        saved:cinema.map((v,j)=>check(v,o?.saved?.[j])),
        reel:cinema.map((v,j)=>report(v,o?.reel?.[j]))}
}
export function writeCut(g,s){
    const save=g.book.save;
    const c={id:s.v.id,k:s.k,u:s.seat.u,t:s.t,clock:s.clock,stock:s.stock.map(a=>({...a})),road:s.road,assist:!!g.d.run.assist};
    for(let k of statFields)c[k]=s[k];
    save.movie.saved[s.v.index]=check(s.v,c);
    save.movie.marker=s.v.index;
    g.book.mark()
}
export function readCut(g,s,o){
    const c=check(s.v,g.book.save.movie.saved[s.v.index]);
    if(!c)return null;
    for(let k of statFields)s[k]=c[k];
    s.stock=c.stock;s.box=s.k=c.k;s.t=c.t;s.clock=c.clock;s.road=c.road;
    s.gold-=c.bonus;s.turns-=c.bends;s.resumed=true;
    if(c.assist)g.d.run.assist=1;
    o.t=g.d.run.total=c.t;
    return c
}
export function sealCut(g,o,s){
    const save=g.book.save,v=s.v;
    save.movie.saved[v.index]=null;
    if(takeWins(save)>=4)o.keyAcquired=g.book.add('owned',11);
    const best=save.movie.reel[v.index];
    const assist=!!g.d.run.assist;
    const clean=!s.miss&&!s.retries&&!s.blocks;
    const straight=!s.resumed&&!s.retries&&!s.miss&&!assist;
    const stars=(straight?1:0)|(!assist&&s.perfect>=v.maxCues*.8?2:0)|(!assist&&s.quickCount===v.size?4:0);
    o.takeSummary={...o.takeSummary,assist,clean,straight,stars};
    const better=!best||!assist&&best.assist||best.assist===assist&&(s.score>best.score||s.score===best.score&&s.t<best.clock);
    const prev=best?.stars||0;
    save.movie.reel[v.index]={...(better?o.takeSummary:best),stars:stars|prev};
    const count=k=>[1,2,4].filter(i=>k&i).length;
    o.extraStars=count(stars&~prev);o.gotStars=count(stars);
    let marks=totalStars(save);
    o.artAcquired=marks>=12&&marks-o.extraStars<12;
    return o.extraStars*175
}
export const totalStars=save=>save.movie.reel.reduce((x,o)=>x+[1,2,4].filter(bit=>bit&o?.stars).length,0);
export const stampNames=['一镜到底','精准入画','快手接索'];
