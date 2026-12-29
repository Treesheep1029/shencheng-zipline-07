import {songs} from './playlist';
import {poemSheets} from './rosebook';
const {max,min,abs,floor,ceil,sin,PI,round}=Math;
const range=n=>Array.from({length:n},(_,i)=>i);
function deckShuffle(seed){
   let x=seed|0;
   function rand(){x=Math.imul(x,1664525)+1013904223|0;return (x>>>0)/4294967296}
   const roll=n=>floor(rand()*n);
   function mix(a){
     for(let j=a.length-1;j>0;j--){let k=roll(j+1);[a[j],a[k]]=[a[k],a[j]]}
     return a
   }
   return {roll,mix,rand}
}
export const arms=[1,2,4,8];
export const spin=(mask,t=1)=>((mask<<t)|(mask>>(4-t)))&15;
export function links(i,w,h){
   const x=i%w,y=floor(i/w);
   return [y?i-w:-1,x<w-1?i+1:-1,y<h-1?i+w:-1,x?i-1:-1]
}
export function irrigate(w,h,tiles,center){
   let reached=new Set([center]),q=[center];
   while(q.length){
      let a=q.pop(),mask=tiles[a];
      links(a,w,h).forEach((b,j)=>{
         if(b<0||reached.has(b)||!(mask&arms[j])||!(tiles[b]&arms[j^2]))return;
         reached.add(b);q.push(b)
      })
   }
   return reached
}
// Grow a branching network, then turn the tiles. Each plant has a single
// valid route back to the blue tap before the scramble.
function garden(s,r){
   const {w,h,total:n}=s,origin=w*floor(h/2)+floor(w/2);
   s.source=origin;
   let pool=[origin],open=new Set(pool),final=range(n).map(()=>0);
   while(pool.length){
     let a=r.roll(pool.length),k=pool[a];
     const cand=links(k,w,h).map((b,i)=>[b,i]).filter(([b])=>b>=0&&!open.has(b));
     if(!cand.length){pool.splice(a,1);continue}
     let [b,i]=cand[r.roll(cand.length)];
     final[k]|=arms[i];final[b]|=arms[i^2];pool.push(b);open.add(b)
   }
   s.answer=final;
   do{
      s.tiles=final.map((m,i)=>spin(m,i===origin?0:r.roll(4)));
      s.wet=irrigate(w,h,s.tiles,origin)
   }while(s.wet.size>n*.625);
   s.count=s.wet.size;
   s.best=final.reduce((sum,m,i)=>sum+arms.findIndex((_,t)=>spin(s.tiles[i],t)===m),0);
   s.hue=final.map(()=>r.roll(4));s.at=0;
   s.rot=range(n).map(()=>0)
}
function photographs(s,r){
   s.answer=range(s.total);
   do{s.tiles=r.mix(s.answer.slice())}while(s.tiles.some((k,j)=>k===j));
   const temp=s.tiles.slice();
   s.best=0;
   for(let i=0;i<temp.length;i++)if(temp[i]!==i){
      let j=temp.indexOf(i);
      [temp[i],temp[j]]=[temp[j],temp[i]];s.best++
   }
}
function printshop(s,r){
   let lines=poemSheets[s.level],text=lines.join('');
   let choose=q=>{
      if(q.length===text.length)return q;
      const linksNow=r.mix(links(q[q.length-1],s.w,s.h).filter(k=>k>=0&&!q.includes(k)));
      for(let k of linksNow){let p=choose(q.concat(k));if(p)return p}
   };
   let route=choose([r.roll(s.total)]);
   if(!route)throw Error('typesetting');
   const filler=Array.from('木客月色楼船桥晚烟渡帆舟遥日南霞落共字山水朝台初河楼岸空海风照城回归人处春泊小声猫').filter(x=>!text.includes(x));
   r.mix(filler);s.tiles=range(s.total).map(()=>filler.pop());
   route.forEach((j,k)=>s.tiles[j]=text[k]);
   s.lines=lines;s.chars=text;s.answer=route;s.at=route[0];s.chosen=[];s.total=text.length;
   s.best=text.length
}
function records(s,r){
   let ids=r.mix(range(songs.length)).slice(0,s.total/2);
   s.tiles=r.mix([...ids,...ids]);
   s.duo=[];s.saved=new Set();s.preview=-1;s.active=-1;s.clip=0;s.best=s.total/2;
   s.seen=new Set()
}
const phases=[
   [[.50,0,.126,.48],[.71,0,.115,.53],[.413,0,.112,.494]],
   [[.624,.034,.10,.504],[.386,.051,.092,.571],[.699,.067,.094,.523],[.513,.068,.079,.663],[.721,.053,.08,.563]],
   [[.411,.077,.084,.624],[.682,.084,.084,.659],[.363,.069,.081,.531],[.551,.098,.076,.636],[.359,.073,.069,.697],[.71,.091,.067,.704],[.558,.109,.066,.633]]
];
function service(s){
   s.orders=phases[s.level];s.flow=0;s.total=s.orders.length;s.grades=[];s.hold=false;s.excess=0;
   s.height=0;s.target=s.orders[0][0];s.width=s.orders[0][2];s.wait=0
}
function teaTick(s,dt,done,judge,play){
   if(s.wait>0){
      s.wait=max(0,s.wait-dt);
      if(s.wait)return;
      s.height=s.flow=0;
      if(s.count>=s.total){
         done(round(100*s.grades.reduce((a,b)=>a+b,0)/s.total)-3*s.errors);
         return
      }
   }
   const [base,osc,width,rate]=s.orders[s.count];
   s.target=base+osc*sin(s.age*(1.63+.528*s.level)+s.count*.92);
   s.width=width*(s.help?1.7:1);
   if(s.hold||s.flow>0){
      const k=rate*(s.help?.681:1);
      s.flow=s.hold?min(k,s.flow+dt*3.852):max(0,s.flow-dt*5.81);
      s.height+=dt*s.flow;
      if(s.height>1.04){s.height=1.04;s.hold=false;s.flow=0}
      if(!s.hold&&s.flow<=0){
         let gap=abs(s.target-s.height)/s.width;
         if(gap<1.00001){
            s.grades.push(1-.184*max(0,gap-.25));s.count++;
            judge(gap<.29?'正好一盏':'已上茶',true);play('clink',.84);
            s.wait=.572
         }else{
            s.errors++;s.wait=.659;
            judge(s.height<s.target?'差一点，下一杯多倒一些':'满出来了，早点松手',false);play('shortout',.248)
         }
      }
   }
}
export function marketGame(id,level=0,seed=71,play=()=>{}){
   let r=deckShuffle((seed+level*281+id*731)*16317);
   let [w,h]=[ [[3,3],[4,4],[5,5]],[[3,2],[4,3],[5,3]],[[4,3],[5,4],[5,5]],[[1,1],[1,1],[1,1]],null,[[3,2],[4,3],[4,4]] ][id][level];
   let s={id,level,age:0,total:w*h,count:0,moves:0,errors:0,at:0,w,h,held:-1,hints:0,help:false,lit:-1,wrong:-1,last:'',good:true,flash:0,points:0,finished:false,solved:false,dirty:true,revision:0};
   [garden,photographs,printshop,service,null,records][id](s,r);
   let judge=(msg,ok=true)=>{s.good=ok;s.last=msg;s.flash=1.221;s.dirty=true};
   function done(score){
      s.points=max(50,min(100,round(score)-s.hints*5-(s.help?17:0)));
      s.finished=true;s.dirty=true;s.solved=true;s.hold=false;s.preview=-1;s.time=s.age
   }
   function pair(){
      if(s.duo.length<2)return;
      const [a,b]=s.duo;
      if(s.tiles[a]===s.tiles[b]){
         s.saved.add(a);s.saved.add(b);s.count+=2;
         judge('一对原版唱片');play('ding',.58)
      }else{s.errors++;judge('听听下一张',false)}
      s.duo=[];s.wait=0;s.dirty=true;
      if(s.count===s.total)done(100-max(0,s.errors-ceil(s.best*.55))*3.7)
   }
   function tap(i=s.at){
      if(s.finished||i<0||i>=w*h)return;
      s.at=i;s.dirty=true;s.revision++;s.lit=-1;s.wrong=-1;
      if(id===0){
         if(i===s.source){judge('蓝色泉眼固定，试试旋转旁边的花枝');return}
         const k=s.tiles[i];if(k===15){judge('十字接头四面都通');return}
         s.rot[i]++;s.tiles[i]=spin(k);s.moves++;s.wet=irrigate(w,h,s.tiles,s.source);
         if(s.wet.size>s.count)play('clink',.42);else play('ratchet',.408);
         s.count=s.wet.size;if(s.count===s.total)done(100-max(0,s.moves-s.best-1)*1.78)
      }else if(id===1){
         if(s.held===i){s.held=-1;return}
         if(s.held===-1){s.held=i;play('latch',.431);return}
         let a=s.held;s.held=-1;
         [s.tiles[i],s.tiles[a]]=[s.tiles[a],s.tiles[i]];s.moves++;
         s.count=s.tiles.filter((x,k)=>x===k).length;
         play('camera',.366);if(s.count===s.total)done(100-max(0,s.moves-s.best)*3.75)
      }else if(id===2){
         let j=s.chosen[s.chosen.length-1];
         if(i===j){s.chosen.pop();s.count--;play('spatula',.213);return}
         if(i!==s.answer[s.count]){
            s.errors++;judge(s.count===0?'从朱印字开始':links(j,w,h).includes(i)?'下一字是「'+s.chars[s.count]+'」':'找上下左右紧邻的字',false);
            play('shortout',.324);s.wrong=i;return
         }
         s.moves++;s.chosen.push(i);s.count++;
         play('inksmack',.321);
         if(s.count===s.total)done(100-s.errors*4)
      }else if(id===3){
         if(s.wait>0||s.hold||s.flow>0)return;
         s.hold=true;s.moves++;play('hiss',.371)
      }else if(id===5){
         if(s.duo.length===2)pair();
         if(s.finished)return;
         if(s.saved.has(i)||s.duo.includes(i)){s.preview=s.tiles[i];s.active=i;s.clip++;return}
         s.moves++;s.duo.push(i);s.seen.add(i);s.preview=s.tiles[i];s.active=i;s.clip=(s.clip||0)+1;
         if(s.duo.length===2)s.wait=s.tiles[s.duo[0]]===s.tiles[i]?.567:1.345;
      }
   }
   function assist(){
      if(s.finished)return;
      if(id===0){
         const j=s.answer.findIndex((k,i)=>k!==s.tiles[i]&&(s.wet.has(i)||links(i,w,h).some(x=>s.wet.has(x))));
         s.lit=j<0?s.answer.findIndex((k,i)=>k!==s.tiles[i]):j;
         s.hints++;
         if(s.lit>=0){
            let x=arms.findIndex((k,n)=>spin(s.tiles[s.lit],n)===s.answer[s.lit]);s.at=s.lit;
            judge('发光的接头顺时针转 '+x+' 次')
         }
      }else if(id===1){
         const j=s.held<0?s.answer.findIndex((k,i)=>s.tiles[i]!==k):s.held;
         if(j>=0){s.lit=s.tiles.indexOf(j);s.held=j;s.at=s.lit;s.hints++;judge('把发光的照片和选中块互换')}
      }else if(id===2){
         s.lit=s.answer[s.count];s.hints++;s.at=s.lit;judge('下一字在这里')
      }else if(id===3){s.help=true;judge('慢注已开，刻度加宽')}
      else if(id===5){
         if(s.duo.length>1)pair();if(s.finished)return;
         let i=s.duo[0]??s.tiles.findIndex((k,i)=>!s.saved.has(i));
         if(!s.duo.length)tap(i);
         s.lit=s.tiles.findIndex((k,j)=>j!==i&&k===s.tiles[i]);s.at=s.lit;s.hints++;
         judge('这两张来自同一张母带')
      }
      s.dirty=true
   }
   function step(dt){
      if(s.finished)return;s.age+=dt;
      if(s.flash>0&&(s.flash-=dt)<=0){s.dirty=true;s.wrong=-1}
      if(id===3)teaTick(s,dt,done,judge,play);
      if(id===5&&s.duo.length===2&&(s.wait-=dt)<=0)pair()
   }
   return {s,tap,assist,step,up(){s.hold=false},move(i){
      let at=links(s.at,w,h)[i];if(at!==undefined&&at>=0){s.at=at;s.dirty=true}
   }}
}
