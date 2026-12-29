// 双声道 · The same legal move function powers previews, live play, saved
// continuations and shortest-route hints. An inactive teammate is physical:
// they can hold a pad, but cannot be walked through or left on a dropped deck.
export const steps=[[0,-1],[1,0],[0,1],[-1,0]];
export const arrows=['↑','→','↓','←'];
export const antenna=k=>k==='O'||k==='J'||k==='K';
export const channel=k=>k==='R'||k==='J'?0:k==='T'||k==='K'?1:-1;
export const bridge=k=>k==='P'||k==='Q'||k==='X'||k==='Y';
export const lit=(k,power)=>k==='P'?power&1:k==='Q'?power&2:k==='X'?power&4:k==='Y'?!(power&4):true;
export const countBits=n=>(n&1)+(n>>1&1)+(n>>2&1)+(n>>3&1);
export const ready=(b,s)=>s.pos[0]===b.ends[0]&&s.pos[1]===b.ends[1];
export const complete=(b,s)=>ready(b,s)&&s.notes===b.mask;
export const nextDir=k=>['w','d','s','a'].indexOf(k);
const cable='-.ABabJOKRTpqPQxXYC*~w';
export function readBoard(map){
  const h=map.length,w=map[0].length,tiles=map.join('').split(''),cells=w*h;
  const ids=c=>tiles.reduce((a,v,i)=>{if(c===v)a.push(i);return a},[]);
  const spots=ids('*'),box=ids('C'),port=ids('w');
  if(cells>90||map.some(row=>row.length!==w)||[...'ABab'].some(k=>ids(k).length!==1)||tiles.some(k=>!cable.includes(k))||
      spots.length>4||box.length>2||(port.length!==2&&port.length))throw Error('Invalid rooftop '+map.join('/'));
  const ends=[...ids('a'),...ids('b')],pos=[...ids('A'),...ids('B'),...box];
  const sound=new Uint8Array(cells);
  spots.forEach((i,j)=>sound[i]=1<<j);
  const grid=tiles.map(k=>'ABC*'.includes(k)?'.':k);
  const start={pos,notes:0,power:0};
  const mask=(1<<spots.length)-1;
  const index=(x,z)=>x<0||z<0||x>=w||z>=h?-1:x+z*w;
  const adj=grid.map((c,i)=>steps.map(([x,z])=>index(i%w+x,(i/w|0)+z)));
  const jump=grid.map((c,i)=>adj[i].map((n,d)=>{
     if(grid[n]!=='-')return -1;
     while(grid[n]==='-')n=adj[n][d];
     return antenna(grid[n])?n:-1
  }));
  const links=port.length?{[port[0]]:port[1],[port[1]]:port[0]}:{};
  return {grid,h,w,cells,spots,sound,port,links,box,start,ends,mask,adj,jump}
}
const who=['阿七','白露'];
const full=(p,id)=>p.indexOf(id);
function reject(m,why){
  if(m)m.error=why;
  return null
}
// Direction indices follow compass order starting north. A move takes one
// step on the counter whether walking, hooking, sliding or pushing a speaker.
export function moveOne(b,s,actor,d,m=null){
  const {grid,adj,jump,sound,links}=b;
  let from=s.pos[actor],n=adj[from][d],gap=grid[n]==='-',cargo=-1,drop=-1,slide=false;
  if(m){m.actor=actor;m.from=from;m.d=d;m.error=''}
  if(gap)n=jump[from][d];
  if(n<0)return reject(m,gap?'对岸需要有吊环才能飞索过去。':'已经到达天台边缘。');
  let k=grid[n];
  if(!lit(k,s.power))return reject(m,k==='P'?'要有人或音箱压住圆形开关。':k==='Q'?'先压住菱形开关。':'经过调频板，交换两座桥。');
  let role=channel(k);
  if(role>=0&&role!==actor)return reject(m,m&&'这里只有'+who[role]+'能通过。');
  let occ=full(s.pos,n);
  if(occ===1-actor)return reject(m,m&&'让'+who[occ]+'先走开一步。');
  if(occ>=2){
     if(gap)return reject(m,'吊环下有音箱，暂时不能落脚。');
     cargo=occ;drop=adj[n][d];
     let kd=grid[drop];
     if(drop<0||kd==='-'||kd==='w'||kd==='~'||channel(kd)>=0||!lit(kd,s.power)||full(s.pos,drop)>=0)return reject(m,'音箱需要另一侧有可用的平台。')
  }
  if(k==='~'){
     let turn=0;
     while(grid[n]==='~'&&turn++<b.cells){
        let u=adj[n][d],ku=grid[u],ch=channel(ku);
        if(u<0||ku==='-'||!lit(ku,s.power)||full(s.pos,u)>=0||ch>=0&&ch!==actor)break;
        slide=true;n=u
     }
  }
  const via=n,portal=grid[n]==='w';
  if(portal){
     n=links[n];
     if(full(s.pos,n)>=0)return reject(m,'另一座传送台有人。')
  }
  const pos=s.pos.slice();pos[actor]=n;
  if(cargo>=2)pos[cargo]=drop;
  let power=s.power&4;
  if(grid[n]==='x'||grid[drop]==='x')power^=4;
  for(let j=0;j<pos.length;j++){
     let cell=grid[pos[j]];
     if(cell==='p')power|=1;
     if(cell==='q')power|=2
  }
  if(power!==s.power){
     for(let i=0;i<pos.length;i++){
        if(!lit(grid[pos[i]],power))return reject(m,'桥上还有人或音箱，暂时不能收桥。')
     }
  }
  const notes=s.notes|sound[n];
  if(m)Object.assign(m,{to:n,via,slide,gap,cargo,drop,portal,newNote:notes!==s.notes,power,code:actor*4+d});
  return {pos,power,notes}
}
export function stampState(s){
  const p=s.pos;
  let c=p.length===2?-1:p[2],d=p.length===4?p[3]:-1;
  if(d>c){let t=d;d=c;c=t}
  return (((((s.power<<4)|s.notes)*91+p[0])*91+p[1])*91+c+1)*91+d+1
}
export const applyMove=(b,state,code,trace)=>moveOne(b,state,code>>2,code&3,trace);
// Unit-cost breadth-first search, carrying the most recently used character
// first. Identical speaker boxes have a single state independent of order.
export function solve(b,state=b.start,all=true,limit=52000,lead=0){
   const target=all?complete:ready;
   if(target(b,state))return {path:[],count:1};
   if(ready(b,state))return null;
   const seen=new Set([stampState(state)]);
   let data=[state],prev=[-1],cmd=[lead<<2];
   for(let i=0;i<data.length;i++){
      for(let j=0;j<8;j++){
         const c=j^(cmd[i]&4),s=applyMove(b,data[i],c);
         if(!s)continue;
         let k=stampState(s);
         if(seen.has(k))continue;
         if(target(b,s)){
            const path=[c];
            for(let q=i;q>0;q=prev[q])path.push(cmd[q]);
            return {path:path.reverse(),count:seen.size+1}
         }
         if(ready(b,s))continue;
         prev.push(i);cmd.push(c);data.push(s);seen.add(k);
         if(seen.size>limit)return {limit:true,count:seen.size}
      }
   }
   return null
}
