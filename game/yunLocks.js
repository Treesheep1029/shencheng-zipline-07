// Each recovered object has a different little mechanical puzzle. The
// simulation is independent of drawing, frame rate and input modality.
const {abs,min,max,floor}=Math;
const wrap=(v,n)=>(v%n+n)%n;
const inked=(a,v)=>a.some(x=>x===v);
const drift=(a,b)=>wrap(a-b+.5,1)-.5;
const route=[1,0,1,2,2,0,1,0,2,1];
const elbow=3,straight=10;
const pipes=[straight,elbow,elbow,elbow,elbow,straight,elbow,straight,elbow,straight,elbow,elbow];
// Bits follow north, east, south and west. The west intake is at cell 4,
// the east outlet at 7. Water can flow through an elbow in both directions.
const rot=(mask,n)=>((mask<<n)|(mask>>(4-n)))&15;
export function linked(angles){
    let tubes=pipes.map((m,i)=>rot(m,wrap(angles[i],4))),seen=new Set(),queue=[],good=false;
    if(tubes[4]&8)queue.push(4);
    while(queue.length){
       let i=queue.shift();if(seen.has(i))continue;seen.add(i);
       let x=i%4,y=floor(i/4),c=tubes[i];
       if(i===7&&c&2)good=true;
       for(let [u,v,side] of [[0,-1,1],[1,0,2],[0,1,4],[-1,0,8]]){
          if(x+u<0||x+u>3||y+v<0||y+v>2)continue;
          let j=i+v*4+u;
          if((c&side)&&(tubes[j]&rot(side,2)))queue.push(j)
       }
    }
    return {tubes,seen,good}
}
export const puzzleInfo=[
   ['钟罩背面写着「零点零七」。逐格转动表盘，按下分针座。','转动','压下分针','从左到右调到 00、0、7，再按下分针。'],
   ['记下手套的花色。每次翻开两枚木夹，找出四对相同图案。','选木夹','翻开','花纹相同的手套是一对。亮起的这两枚可以配在一起。'],
   ['金色缺口转到红色唱针下时落针，接好三圈音轨。','调转速','落针','把转速调慢，等缺口正对十二点时落针。'],
   ['让三颗星都回到正上方。转动外圈会带动内侧相邻的一圈。','转星盘','换一圈','先转最外圈，亮起就换中圈，再转最内圈。'],
   ['按照放映员写的场次顺序，把四格回忆接到胶片上。','选画面','接上','先找到星尖分针，然后是红手套、唱片和纸星。'],
   ['把蓝色入水口接到右侧金色码头。每按一次，水闸顺时针转四分之一圈。','选水闸','转水闸','从左岸先往下走，沿下排向右，来到第三格再往上。'],
   ['用左右方向迎向金色风口。穿过六个就能收回尾带，漏掉可以继续。','换风道','出发','先看下一只金环，从容换道。红色尾带始终跟着纸燕。']
];
export const starSolution=[0,0,0];
export const gateSolution=[0,0,0,0,2,0,1,0,0,0,3,0];
export function winding(id,sound=()=>{},solved=()=>{}){
   const o={id,t:0,tick:0,solve:0,done:false,ok:false,hit:0,slot:0,count:0,fail:0,help:false,age:0,
      message:'',fade:0,window:.078,speed:1,turn:.223,record:0,slide:0,hint:[],peek:1.762,held:-1,
      deck:[0,3,1,0,2,1,2,3],pairs:[],open:[],delta:0,order:[2,0,3,1],jam:0,
      lens:[7,4,9],clock:[11,5,6],sizes:[12,6,10],goal:[0,0,7],target:0,
      tubes:[0,2,1,3,1,0,3,1,2,1,1,0],flight:0,lane:1,ship:1,run:0,loops:0,ready:true,flash:0};
   o.water=linked(o.tubes);
   if(id===5)o.slot=4;
   function tell(q,pass=true){
      o.message=q;o.fade=1.257;o.hit=pass?1:-1;
      sound(pass?'clink':'latch',pass?.63:.41);
      if(!pass)o.fail++
   }
   function finish(){
      if(o.ok)return;
      o.ok=true;o.solve=.681;o.ready=false;tell(['分针归位','配齐了','录音接通','星图重合','试映成功','小船靠岸','收回尾带'][id]);o.hit=1;
      sound('dingring',.67)
   }
   function match(i){
      if(o.delta>0||inked(o.pairs,i)||i===o.held)return;
      o.slot=i;o.peek=0;
      if(o.held<0){o.held=i;sound('foldout',.31);return}
      if(o.deck[i]===o.deck[o.held]){
          o.pairs.push(i,o.held);o.held=-1;o.count++;
          o.hint=[];if(o.count===4)finish();else tell('一对  ·  '+o.count+' / 4')
      }else{
          o.open=[i,o.held];o.delta=.711;o.held=-1;tell('再找找同一对',false)
      }
   }
   function record(){
      let gap=abs(drift(o.turn,0));
      if(gap<=o.window){
         o.count++;o.turn=.236+.117*o.count;
         o.window=max(.057,.081-o.count*.009);o.record=.417;
         if(o.count===3)finish();else tell('接通第 '+o.count+' 圈')
      }else{
         o.window=min(.2,o.window+.011);
         tell('等金色缺口转到红针下',false)
      }
   }
   function stars(){
      if(o.lens.every(v=>v===0))finish();
      else if(o.lens[o.slot]===0)tell('对齐了，换下一圈')
   }
   function splice(i){
      if(inked(o.open,i))return;
      o.slot=i;
      if(o.order[i]===o.count){
         o.open.push(i);o.count++;
         if(o.count===4)finish();else tell('第 '+o.count+' 格已接好')
      }else tell('这一格在后面',false)
   }
   function lock(i){
      o.slot=i;o.tubes[i]=wrap(o.tubes[i]+1,4);sound('ratchet',.271);
      o.water=linked(o.tubes);if(o.water.good)finish()
   }
   function pick(i=o.slot){
      if(o.ok)return;
      if(id===0){
         if(o.clock[i]===o.goal[i]){
            let next=o.clock.findIndex((v,j)=>o.goal[j]!==v);
            if(next<0)return finish();
            o.slot=next;tell('这格对了')
         }else tell('还差一点  ·  看目标刻度',false)
      }
      if(id===1)match(i);
      if(id===2&&o.record<=0)record();
      if(id===3){o.slot=(o.slot+1)%3;sound('ratchet',.324);stars()}
      if(id===4)splice(i);
      if(id===5)lock(i);
      if(id===6){
         if(o.ready){o.run=1;o.ready=false;sound('drawbow',.49)}
         else{o.run=1-o.run;sound('latch',.39)}
      }
   }
   function turn(d,vertical=false){
      if(o.ok)return;
      if(id===0||id===3){
         let j=o.slot;
         if(vertical)o.slot=wrap(j+d,3);
         else if(id===0)o.clock[j]=wrap(o.clock[j]+d,o.sizes[j]);
         else{
            o.lens[j]=wrap(o.lens[j]+d,12);
            if(j<2)o.lens[j+1]=wrap(o.lens[j+1]+d,12);
            stars()
         }
      }
      if(id===1||id===4||id===5){
         let n=[0,8,0,0,4,12][id],old=o.slot;
         do{
            o.slot=wrap(o.slot+d*(vertical&&id!==4?4:1),n);
            if(id===5||id===1&&!inked(o.pairs,o.slot)||id===4&&!inked(o.open,o.slot))break
         }while(old!==o.slot)
      }
      if(id===2)o.speed=min(1.4,max(.4,o.speed+d*.2));
      if(id===6)o.lane=min(2,max(0,o.lane+d));
      sound('ratchet',.222)
   }
   function tip(){
      if(o.ok)return;
      o.help=!o.help;o.fade=0;o.hint=[];
      if(o.help){
         if(id===1){
            let i=o.held>=0?o.held:o.deck.findIndex((v,j)=>!inked(o.pairs,j));
            o.hint=[i,o.deck.findIndex((v,j)=>j!==i&&v===o.deck[i])]
         }
         if(id===2){o.speed=.4;o.window=max(.139,o.window)}
         if(id===4)o.hint=[o.order.indexOf(o.count)]
      }
   }
   function tick(dt){
      if(o.done)return;
      dt=min(.081,max(0,dt));o.t+=dt;o.flash=max(0,o.flash-dt);o.fade=max(0,o.fade-dt);
      if(o.ok){
         o.solve-=dt;if(o.solve<=0){o.done=true;solved()}return
      }
      if(id===1){
         o.peek=max(0,o.peek-dt);o.delta=max(0,o.delta-dt);
         if(o.delta<=0)o.open=[]
      }
      if(id===2){
         o.record=max(0,o.record-dt);
         if(o.record<=0)o.turn=wrap(o.turn+dt*(o.count===1?-1:1)*(.323+.073*o.count)*o.speed,1)
      }
      if(id===6){
         o.ship+=(o.lane-o.ship)*(1-Math.exp(-dt*18.7));
         if(!o.run)return;
         o.flight+=dt*(.651+o.count*.061)*(o.help?.647:1);
         if(o.flight>=1){
            o.flight-=1;
            if(abs(o.ship-route[o.loops%route.length])<.49){
               o.count++;o.flash=.259;
               if(o.count>=6)finish();else tell('穿过风口  ·  '+o.count+' / 6')
            }else tell('下个风口在'+['左边','中间','右边'][route[(o.loops+1)%route.length]],false);
            o.loops++
         }
      }
   }
   function assist(){
      if(o.ok)return;
      if(id===0)o.clock=[0,0,7];
      if(id===1)o.pairs=o.deck.map((v,i)=>i);
      if(id===2)o.count=3;
      if(id===3)o.lens=[0,0,0];
      if(id===4)o.open=[1,3,0,2];
      if(id===5){o.tubes=gateSolution.slice();o.water=linked(o.tubes)}
      if(id===6)o.count=6;
      finish()
   }
   function tap(i){
      if(o.ok||!Number.isInteger(i)||i<0)return;
      if([1,4,5].includes(id)&&i<[0,8,0,0,4,12][id])pick(i);
      else if(id===0&&i<3)o.slot=i;
      else if(id===3&&i<3)o.slot=i;
      else if(id===2)pick();
      else if(id===6&&i<3){
         o.lane=i;if(o.ready)pick()
      }
   }
   return {o,pick,tap,tick,turn,tip,assist,next:n=>route[(o.loops+n)%route.length]}
}
