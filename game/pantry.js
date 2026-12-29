// Slots progress independently. Crossing a target region can never require
// tapping within a single render frame. Every action uses the same clock.
export const flavors=['鲜肉','鲜虾','荠菜'];
export const finishes=['香醋','葱花','芝麻'];
export const clients=['晴子','小顾','青梅','修叔','乔乔','韩叔','小叶','白露','阿坚','大周','简桥','秋姐','陆林','晓帆'];
export const shifts=[
  {name:'第一锅',line:'自己掌握节奏，不会煎焦',label:'练习',pan:1,count:3,delay:0,speed:.83,rate:1},
  {name:'车站早班',line:'两口锅同时开张，留意火候',label:'日常',pan:2,count:6,delay:71,speed:1,rate:1.6},
  {name:'雨天客满',line:'三口锅抢单，别放凉了',label:'挑战',pan:3,count:9,delay:54,speed:1.33,rate:2.32},
  {name:'通宵营业',line:'连做下去，能守住几单？',label:'无尽',pan:3,count:0,delay:0,speed:1.07,rate:1.42}
];
export const books=[
  ['最早的四只','酱色的小碟压在纸袋旁边。晴子每次来都说赶时间，每次都在窗边吃完。'],
  ['加一把春天','青梅坚信，小满切葱时用的那把窄刀能留住春天。她说，一开盖就知道了。'],
  ['洒落的星座','修叔吃完了最后一只，拿筷子尖把盘里的黑芝麻拨成了北斗七星。'],
  ['海风过桥','小顾把窗推开。七点的风里有点咸味，和一小碟香醋刚好。'],
  ['青白相间','乔乔喜欢把这份叫作葱油虾。她从来不看墙上的菜单，小满听得懂。'],
  ['小小月亮','收摊时分，金色的脆底像月亮。星星散在盘子里，等韩叔带回家。'],
  ['一起去踏青','小叶把剩下的一只包起来，说要带给守桥的爷爷。小满悄悄又添了三只。'],
  ['两种绿','白露把这道点心写进春天的节目单。她说，荠菜和葱花是不同的两种绿。'],
  ['收好这一页','最后一枚印章总是最难盖齐的。正巧，今天还有位客人喜欢这一口。']
];
const {sin,cos,max,min,round,floor,abs}=Math;
const clamp=n=>max(0,min(1,n));
export const heatRange=[.656,.904],bestRange=[.728,.848];
export function panService(tier=0,roundNo=0,emit=()=>{}){
   const shift=shifts[tier]||shifts[0],roll=roundNo%37;
   const forever=!shift.count;
   const s={tier,shift,age:0,time:shift.delay,started:false,live:true,done:false,issued:0,finished:0,burnt:0,served:0,fussy:0,perfect:0,
      streak:0,best:0,total:0,earned:0,combo:0,pans:[],focus:0,cards:0,top:[],heart:3,elapsed:0,reason:'',mistakes:0};
   function order(i){
     let seq=s.issued++;
     let id=tier===0?(seq*4+3*(roll%3))%9:(seq*5+roll*2+floor(seq/9)*4+tier-1)%9;
     return {id,number:seq+1,slot:i,customer:(seq*3+roll+i*2)%clients.length,food:floor(id/3),side:id%3,
       mode:'wait',elapsed:0,value:0,heat:0,quality:0,late:false,perfect:true,delay:0,toast:'',mistake:0,touches:0,feedback:0,seen:false,
       patient:0,cooling:0,settled:false,action:0}
   }
   const inService=()=>s.pans.some(p=>p?.mode==='side');
   const target=()=>s.pans[s.focus]?.mode==='side'?s.pans[s.focus]:s.pans.filter(p=>p?.mode==='side').sort((a,b)=>b.elapsed-a.elapsed)[0];
   function update(){
       s.finished=s.served+s.burnt;
       s.combo=max(s.combo,s.streak);
       s.total=round(s.earned/(shift.count||max(1,s.finished)));
       if(forever&&s.heart<=0)end('满座');
       if(!forever&&s.finished>=shift.count)end('收摊')
   }
   function finalize(p,points,perfect){
      const previous=p.mode;
      p.quality=points;p.perfect=perfect;p.settled=true;p.mode='done';p.value=0;p.elapsed=0;
      if(points){
        s.served++;if(perfect)s.perfect++;
        if(points>=710){s.streak++;s.cards|=1<<p.id}
        else{s.streak=0;s.fussy++;if(forever)s.heart--}
        p.toast=perfect?'火候正好':points>=710?'出锅咯':'下次少煎一会';
        s.earned+=points;s.top.push([p.id,points]);if(s.top.length>9)s.top.shift();
        emit('plate',p)
      }else{
        s.streak=0;s.burnt++;p.toast=previous==='wait'?'客人走了':previous==='side'?'已经凉了':'煎焦了';if(forever)s.heart--;
        emit('burn',p)
      }
      update()
   }
   function enter(p,mode){
      p.mode=mode;p.elapsed=0;p.value=0;p.mistake=0;p.feedback=0;p.seen=false;p.late=false;
      p.action=s.age;s.started=true;
      emit(mode,p)
   }
   function heat(p){
      if(p.mistake>0)return;
      const q=p.value;
      if(q<heatRange[0]){
          p.mistake=.29;p.feedback=.63;p.toast='再等一下';emit('early',p);return
      }
      if(q>heatRange[1]){
         p.quality-=tier?235:110;p.perfect=false
      }else if(q<bestRange[0]||q>bestRange[1]){
         p.quality-=77;p.perfect=false
      }
      p.touches++;
      if(p.mode==='sear')enter(p,'lid');
      else{enter(p,'side');s.focus=p.slot}
   }
   function tap(i){
     if(s.done||!s.live)return;
     const p=s.pans[i];if(!p)return;
     if(p.mode==='wait'){p.quality=1000;enter(p,'sear');return}
     if(p.mode==='sear'||p.mode==='lid'){heat(p);return}
     if(p.mode==='side'){s.focus=i;return}
   }
   function serve(side){
     if(s.done||!s.live)return;
     const p=target();if(!p||p.mistake>0)return;
     if(side!==p.side){
        if(!p.wrong){p.quality-=135;p.perfect=false;p.wrong=true;s.mistakes++}
        p.mistake=.29;p.feedback=.96;p.toast='客人要'+finishes[p.side];emit('wrong',p);return
     }
     finalize(p,max(100,p.quality),p.perfect)
   }
   function end(reason){
     if(s.done)return;
     s.live=false;s.done=true;s.reason=reason;emit('end',s)
   }
   function step(dt){
     if(!s.live||s.done||dt<=0)return;
     if(!s.started)return;
     dt=min(.1,dt);s.age+=dt;
     if(shift.delay){s.time=max(0,s.time-dt);if(s.time<=0){end('打烊');return}}
     let faster=shift.speed*(forever?1+min(.81,s.finished*.027):1);
     for(let p of s.pans){
        if(!p||s.done)continue;
        p.feedback=max(0,p.feedback-dt);p.mistake=max(0,p.mistake-dt);p.elapsed+=dt;
        if(p.mode==='sear'||p.mode==='lid'){
          let len=(p.mode==='sear'?[3.9,3.27,4.27]:[4.153,4.826,3.433])[p.food];
          if(!tier)len*=.89;
          p.value+=dt*faster/len;
          if(!tier)p.value=min(.79,p.value);
          if(!p.seen&&p.value>=heatRange[0]){
             p.seen=true;p.feedback=0;p.mistake=0;emit('gold',p)
          }
          if(!p.late&&p.value>heatRange[1]){p.late=true;emit('late',p)}
          if(p.value>1.142)finalize(p,0,false)
        }else if(p.mode==='side'&&tier>0){
          p.cooling=clamp((p.elapsed-1.33)*faster/6.2);
          if(p.cooling>=1&&!p.late){p.quality-=126;p.perfect=false;p.late=true;emit('cold',p)}
          if(forever&&p.elapsed*faster>13)finalize(p,0,false)
        }else if(p.mode==='wait'&&forever){
          p.patient=clamp(p.elapsed*faster/16);
          if(p.patient===1)finalize(p,0,false)
        }else if(p.mode==='done'&&p.elapsed>=1.12){
           s.pans[p.slot]=forever||s.issued<shift.count?order(p.slot):null;
           emit('next',p)
        }
     }
   }
   for(let n=0;n<shift.pan;n++)s.pans.push(order(n));
   return {s,tap,serve,step,end,target}
}
export function finishService(p,s,st){
   let score=s.total,playing=s.tier,slot=min(2,playing),first=!p.rounds;
   if(!s.done||s.paid)return;
   s.paid=true;
   let extra=s.cards&~p.collection;
   p.rounds++;p.collection|=s.cards;
   if(playing<3){
      p.played[slot]++;p.best[slot]=max(score,p.best[slot])
   }else{
      st.serviceHigh=max(s.served,st.serviceHigh);
   }
   st.served+=s.served;st.skillet=max(st.skillet,s.combo);st.favorites+=s.perfect;
   let bonus=0;
   for(let i=0;i<9;i++)if((1<<i)&extra)bonus++;
   let cash=round(s.earned*.052*(playing===3?1:s.shift.rate))+bonus*88;
   let xp=round(s.earned*.017)+bonus*28;
   return {score,cash,xp,first,bonus}
}
