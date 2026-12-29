// A spanning tree on the four cardinal ports means a connected board has no
// dangling conductors. Loops in a player's layout are allowed while solving.
export const dirs=[1,2,4,8],opposite=[4,8,1,2];
const {min,max,floor,abs}=Math;
export const rotate=(mask,step=1)=>{let n=((step%4)+4)%4;return ((mask<<n)|(mask>>(4-n)))&15};
const rng=seed=>()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
const path=(i,n)=>[i<n?-1:i-n,i%n===n-1?-1:i+1,i>=n*n-n?-1:i+n,i%n===0?-1:i-1];
function steps(m,w){
 for(let i=0;i<4;i++)if(rotate(m,i)===w)return i;
 return 4
}
export function energize(o){
  let active=Array(o.total).fill(-1),chain=[o.source],available=0;
  active[o.source]=0;
  const cuts=new Array(o.total).fill(0);
  for(let t=0;t<chain.length;t++){
      let k=chain[t],cell=o.cells[k],dest=path(k,o.n);
      for(let j=0;j<4;j++)if(cell.mask&dirs[j]){
         let index=dest[j];
         if(index<0||!(o.cells[index].mask&opposite[j])){cuts[k]|=dirs[j];continue}
         if(active[index]!==-1)continue;
         active[index]=active[k]+1;chain.push(index)
      }
  }
  for(let [i,c] of o.cells.entries()){
     c.distance=active[i];c.open=cuts[i];c.live=active[i]>=0;
     if(c.live&&c.tip)available++
  }
  o.power=chain.length;o.lit=available;
  o.solved=o.power===o.total;
  return o.solved
}
function scramble(n,seed,tier){
 let rnd=rng(seed),total=n*n,source=n*floor(n/2)+floor((n-1)/2);
 let answer=Array(total).fill(0),open=[source],joined=new Set(open);
 while(open.length){
    let k=floor(rnd()*open.length),i=open[k],options=path(i,n);
    let good=[0,1,2,3].filter(j=>options[j]!==-1&&!joined.has(options[j]));
    if(!good.length){open.splice(k,1);continue}
    let j=good[floor(good.length*rnd())],v=options[j];
    answer[i]|=dirs[j];answer[v]|=opposite[j];open.push(v);joined.add(v)
 }
 let cells=answer.map((solution,i)=>{
    let tilt=floor(4*rnd()),fixed=i===source||solution===15;
    if(fixed||tier===0&&rnd()<.172)tilt=0;
    let mask=rotate(solution,tilt);
    return {mask,initial:mask,tilt:0,solution,tip:dirs.includes(solution)&&i!==source,fixed}
 });
 let par=cells.reduce((sum,c)=>sum+steps(c.mask,c.solution),0);
 let o={n,tier,cells,source,par,round:seed,total,moves:0,help:0,elapsed:0,marked:-1,focus:0,tips:cells.filter(c=>c.tip).length};
 energize(o);return o
}
export function circuitBoard(tier,stage){
 let n=tier+3,p;
 for(let i=0;i<30;i++){
    p=scramble(n,(stage*577+tier*77491+i*3351+9771)>>>0,tier);
    if(p.par>=((n*n)*.713)&&p.power<=p.total*.57&&p.power>=min(3,tier+1)&&!p.solved&&p.tips>=3)return p
 }
 return p
}
export function twist(o,index,dir=1){
 let c=o.cells[index];if(!c||c.fixed||o.solved)return;
 c.mask=rotate(c.mask,dir);c.tilt+=dir;o.moves++;
 const complete=energize(o);
 return complete
}
export function resetCircuit(o){
 for(let c of o.cells)Object.assign(c,{mask:c.initial,tilt:0});
 o.marked=-1;o.moves=0;
 return energize(o)
}
export function helper(o){
 if(o.solved)return;
 const at=i=>o.cells[i];
 let best=-1,worst=1e5;
 for(let [i,c] of o.cells.entries()){
    if(c.mask===c.solution||c.fixed)continue;
    let rank=c.live?c.distance:48;
    for(let j of path(i,o.n))if(j>=0&&at(j).live)rank=min(rank,at(j).distance+.51);
    if(rank<worst){worst=rank;best=i}
 }
 if(best<0)return;
 o.focus=o.marked=best;o.help++;
 let u=at(best),n=steps(u.mask,u.solution);
 return twist(o,best,n===3?-1:n)
}
export function circuitScore(o){
 return max(600,1000-floor(max(0,o.elapsed-o.total*4.1)*.526)-max(0,o.moves-o.par)*(11-2*o.tier)-o.help*42)
}
