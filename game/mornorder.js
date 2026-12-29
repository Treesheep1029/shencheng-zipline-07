import {morningStalls} from './mornbook';
import {earlyOrders} from './mornnotes';
export const mass07=(order,amount)=>amount[0]*order.grams[0]+amount[1]*order.grams[1]+amount[2]*order.grams[2];
const grams=[
 [150,50,100],[90,160,210],[135,220,165],[20,45,65],
 [250,85,180],[110,155,90],[70,95,125],[45,65,35],
 [245,90,165],[220,85,125],[60,75,35],[165,210,85],
 [180,135,65],[95,130,75],[145,110,185],[245,85,430]
];
const combos=[
 [[1,1,1],[3,2,0],[2,1,3]],[[1,1,0],[3,0,2],[1,3,2]],
 [[0,1,2],[1,2,1],[4,1,2]],[[1,0,2],[2,1,2],[1,2,4]],
 [[1,2,0],[3,2,1],[2,4,1]],[[2,1,0],[3,2,0],[2,3,2]],
 [[1,1,1],[3,1,2],[4,3,1]],[[2,1,1],[3,3,0],[2,3,4]],
 [[1,1,0],[2,1,2],[2,3,1]],[[1,1,1],[1,4,0],[3,1,2]],
 [[2,1,0],[4,2,1],[3,3,3]],[[1,1,2],[2,1,2],[1,3,4]],
 [[1,0,2],[2,1,1],[3,2,2]],[[1,1,1],[1,2,3],[4,1,3]],
 [[1,2,0],[2,2,1],[3,4,1]],[[1,0,1],[1,3,0],[1,3,2]]
];
const total=a=>a[0]+a[1]+a[2];
const maxPer=6;
function compile(shop,j){
    const id=shop.id*3+j,[customer,ask,note]=earlyOrders[id];
    const answer=combos[shop.id][j],amount=total(answer);
    let record={id,shop,j,customer,ask,note,answer,amount,grams:grams[shop.id]};
    record.target=mass07(record,answer);
    // A second clue on each slip is written in terms the player can verify.
    const zero=answer.indexOf(0),large=answer.indexOf(Math.max(...answer));
    const mode=zero>=0?'hold':j===0?'each':j===1?'some':'all';
    record.test=a=>mode==='hold'?!a[zero]:mode==='each'||mode==='all'?a.every(x=>x>0):a[large]===answer[large];
    record.rule=mode==='hold'?'不放'+shop.items[zero]:mode==='some'?shop.items[large]+'要 '+answer[large]+' 份':'三样都要';
    record.cases=[];
    for(let a=0;a<=Math.min(amount,maxPer);a++)for(let b=0;b<=Math.min(amount-a,maxPer);b++){
        const c=amount-a-b,s=[a,b,c];
        if(c<=maxPer&&mass07(record,s)===record.target&&record.test(s))record.cases.push(s)
    }
    return record
}
export const orders07=morningStalls.flatMap(v=>[0,1,2].map(j=>compile(v,j)));
export const seal07=stock=>100*stock[0]+10*stock[1]+stock[2];
export const crate07=(book,i)=>{
    const q=orders07[i];
    return book?.stubs?.[i]&&q.cases.find(a=>seal07(a)===book.loads?.[i])||q.answer
};
export function ticketBasket(src){
    let slot=Math.min(47,Math.max(0,Number.isInteger(src?.last)?src.last:0));
    const stubs=Array.from({length:48},(_,i)=>[1,2].includes(src?.stubs?.[i])?src.stubs[i]:0);
    const loads=orders07.map((q,i)=>stubs[i]?seal07(crate07(src,i)):0);
    const weave=Number.isInteger(src?.weave)&&src.weave>0&&src.weave<=7?src.weave:0;
    return {last:slot,stubs,loads,weave}
}
export const sold07=(v,i)=>v.stubs[i*3]+v.stubs[i*3+1]+v.stubs[i*3+2]>0;
export const earlyCount=v=>v.stubs.filter(Boolean).length;
export const sellers07=v=>morningStalls.filter(q=>sold07(v,q.id)).length;
export const rare07=v=>v.stubs.filter(n=>n===2).length;
export function nextOrder(v,shop){
   const q=shop*3;
   for(let i=0;i<3;i++)if(!v.stubs[q+i])return q+i;
   for(let i=0;i<3;i++)if(v.stubs[q+i]!==2)return q+i;
   return q
}
export function weigh07(index){
    const order=orders07[index],stock=[0,0,0],stack=[];
    const mass=()=>mass07(order,stock);
    const ready=()=>mass()===order.target&&total(stock)===order.amount&&order.test(stock);
    let hints=0,moves=0;
    function clear(){stock.fill(0);stack.length=0}
    function take(i){
       if(!(i>=0&&i<3)||!Number.isInteger(i)||stack.length>=order.amount||stock[i]>=maxPer)return false;
       stack.push(i);stock[i]++;moves++;
       return true
    }
    function remove(i){
       let slot=i==null?stack.length-1:stack.lastIndexOf(i);
       if(slot<0)return false;
       stock[stack[slot]]--;stack.splice(slot,1);moves++;
       return true
    }
    function help(){
       if(ready())return null;
       let best=Infinity,want;
       for(const a of order.cases){
          let dif=a.reduce((n,v,i)=>n+Math.abs(v-stock[i]),0);
          if(dif<best){best=dif;want=a}
       }
       hints++;
       let i=want.findIndex((v,k)=>v<stock[k]);
       if(i>=0)return {i,plus:false};
       i=want.findIndex((v,k)=>v>stock[k]);
       return {i,plus:true}
    }
    return {order,stock,stack,mass,ready,clear,take,remove,help,get hints(){return hints},get moves(){return moves}}
}
export function verifyShop(s,i){
    return Number.isInteger(i)&&i>=0&&i<16?nextOrder(s,i):s.last
}
export function counterAt(p,mark){
    if(p.y>1.719||Math.abs(p.x-123)>29||Math.abs(p.z-532.64)>31.8)return;
    let reach=Infinity,want;
    for(let v of morningStalls){
       const dx=p.x-v.x,dz=p.z-v.z;
       const side=v.c*dx-v.s*dz,front=v.s*dx+v.c*dz;
       if(front<1.475||front>6.126||Math.abs(side)>4.146)continue;
       const yaw=-v.a-p.a,d=Math.cos(yaw);
       let aim=front+.367*Math.abs(side)-1.264*d-(mark?.kind==='market'&&v.id===mark.index?.714:0);
       if(d<-.56&&front>3.947)continue;
       if(aim<reach){want=v;reach=aim}
    }
    if(want)return {fn:'scale07',label:want.name+' · 过秤',o:want};
    if((p.z<507.198&&p.z>500&&Math.abs(p.x-122)<4.891)||Math.hypot(p.x-122.384,p.z-531.777)<6.034)
      return {fn:'fair07',label:'永安菜场 · 看摊位'}
}
