import {spotArt} from './shopprint';
import {looks} from './neighbours';
// Each card can be played at any branch of the shop. Save only the best
// run for that design and the address that earned the print.
export const games=[
 {name:'竹匾滚珠',r:'转动竹匾',about:'倾斜竹匾，让团子依次碰亮金圈。按住刹车可以立刻收住。',move:'方向键或拖动',act:'刹车',tag:'竹匾'},
 {name:'引泉开花',r:'接通花枝',about:'转动瓷片，从发光的水源接通每一片。所有水管都要对齐。',move:'点瓷片转向',act:'转动',tag:'花渠'},
 {name:'叮当小车',r:'玩模型车',about:'上中下三轨切换。接住金色包裹，避开红色路障。',move:'上下或点轨道',act:'慢行',tag:'电车'},
 {name:'黑胶落针',r:'操作唱机',about:'光点走进唱针下的金圈时按一下。按得越准，评价越高。',move:'点唱片或按空格',act:'落针',tag:'黑胶'}
];
const series=[[0,1,7,12],[3,4,5,13],[2,8,11,10],[9,6,14,15]];
export const counters=spotArt.map((spot,i)=>{
 const group=series.findIndex(ids=>ids.includes(i)),rank=series[group].indexOf(i);
 return {...spot,group,rank,game:games[group],host:looks[22+i].name}
});
const finite=(v,low,high)=>Number.isInteger(v)&&v>=low&&v<=high;
export function honours(x){
 const raw=i=>Array.isArray(x?.prints)?x.prints[i]:null;
 return {
   prints:counters.map((_,i)=>{
     let run=raw(i);if(!run||!finite(run.score,1,100))return null;
     return {score:run.score,key:finite(run.key,0,905)?run.key:-1,choice:run.choice===1?1:0,
       sec:finite(run.sec,1,999999)?run.sec:1,helper:run.helper===true}
   }),
   chat:counters.map((_,i)=>finite(x?.chat?.[i],1,2)?x.chat[i]:0),
   pins:counters.map((_,i)=>x?.pins?.[i]===true),
   replied:x?.replied===true,
   focus:finite(x?.focus,0,15)?x.focus:0,
   stamps:finite(x?.stamps,0,16)?x.stamps:0
 }
}
const {abs,floor,min,max,hypot,exp,PI}=Math;
const valid=(x,a,b)=>max(a,min(b,x));
const noise=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
// Obstacle dimensions are half extents. The local table plane is x,z.
const courses=[
 {a:[-.791,.369],g:[[-.72,-.366],[.026,-.363],[-.022,.349],[.735,.357],[.811,-.319]],b:[[-.383,.157,.048,.393],[.399,-.172,.048,.37]]},
 {a:[-.823,-.356],g:[[-.68,.34],[-.259,.064],[.061,.354],[.73,.285],[.776,-.362],[.051,-.344]],b:[[-.475,-.146,.049,.431],[.201,-.162,.043,.391],[.808,.04,.216,.051],[.03,-.119,.176,.032]]},
 {a:[.836,.382],g:[[.806,-.411],[.213,-.339],[.161,.198],[-.691,.356],[-.807,-.387],[-.226,-.341]],b:[[.601,.177,.043,.395],[-.311,.038,.302,.049],[.091,-.069,.178,.047],[-.503,-.33,.039,.176]]},
 {a:[-.787,.391],g:[[-.819,-.406],[-.327,-.337],[.661,-.399],[.811,.323],[.137,.359],[.148,-.044],[-.329,.096]],b:[[-.548,.173,.053,.421],[.245,-.218,.462,.044],[.478,.157,.042,.214],[-.246,.29,.222,.048]]}
];
const events=(s,fx)=>({
 note(str,color='good'){s.note=str;s.flash=.578;s.color=color;fx?.(color)},
 start(){s.live=true},
 end(score){if(s.done)return;s.done=true;s.score=valid(Math.round(score)-(s.helper?9:0),40,100);fx?.('end')}
});
function rolling(s,tags){
 const course=courses[s.rank],r=.064;
 const walls=course.b.map(b=>[...b]);
 Object.assign(s,{r,walls,x:course.a[0],z:course.a[1],vx:0,vz:0,gates:course.g,goal:course.g.length,ax:0,az:0,roll:0,bumps:0});
 const {note,end}=tags;
 function touch(b){
    let [u,w,h,d]=b;
    const x=s.x-valid(s.x,u-h,u+h),z=s.z-valid(s.z,w-d,w+d);
    let gap=hypot(x,z);
    if(gap>=r||gap<1e-8)return;
    let nx=x/gap,nz=z/gap;
    s.x+=nx*(r-gap);s.z+=nz*(r-gap);
    let rate=s.vx*nx+s.vz*nz;
    if(rate<0){
       s.vx-=1.32*rate*nx;s.vz-=1.32*rate*nz;
       if(rate<-.67)s.bumps++
    }
 }
 s.step=(dt,input)=>{
    const drag=exp(-(input.hold?24:3.618)*dt),force=input.hold?.7:s.helper?2.34:4.613;
    let length=max(1,hypot(input.x,input.z));
    s.ax+=(input.x/length-s.ax)*(1-exp(-dt*17.2));
    s.az+=(input.z/length-s.az)*(1-exp(-dt*17.2));
    s.vx=(s.vx+force*s.ax*dt)*drag;s.vz=(s.vz+force*s.az*dt)*drag;
    s.x+=s.vx*dt;s.z+=s.vz*dt;
    s.roll+=dt*hypot(s.vx,s.vz)/r;
    if(abs(s.x)>.991){s.x=valid(s.x,-.991,.991);s.vx*=-.481}
    if(abs(s.z)>.524){s.z=valid(s.z,-.524,.524);s.vz*=-.481}
    for(let b of walls)touch(b);
    const [x,z]=s.gates[s.points];
    if(hypot(x-s.x,z-s.z)<(s.helper?.149:.122)){
       note('点亮 '+(++s.points)+' / '+s.goal);
       if(s.points===s.goal)end(100-max(0,s.elapsed-[13,17,21,22][s.rank])*1.26)
    }
 };
 s.gauge=()=>'金圈 '+s.points+' / '+s.goal;
 s.extra=()=>'用时 '+s.elapsed.toFixed(1)+' 秒';
 return s
}
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
function flip(v,delta=1){
 delta=(delta+4)%4;return ((v<<delta)|(v>>(4-delta)))&15
}
function mosaic(s,tags){
 // A single tree. Turning a tile changes its real connections; alternative
 // full solutions are also accepted.
 const rng=noise(13863+s.rank*573);
 const w=4+floor((s.rank+1)/2),h=s.rank>=2?4:3,n=w*h;
 const home=s.rank===0?0:s.rank===1?w:s.rank===2?14:9;
 const connected=Array(n).fill(0),solved=Array(n).fill(0),turns=Array(n).fill(0);
 const found=new Set([home]);
 const neighbor=(a,i)=>{
    const [x,z]=dirs[i];let u=a%w+x,v=floor(a/w)+z;
    return u>=0&&u<w&&v>=0&&v<h?u+v*w:-1
 };
 while(found.size<n){
    const avail=[];
    for(let a of found)for(let i=0;i<4;i++){
       const b=neighbor(a,i);
       if(b>=0&&!found.has(b))avail.push([a,b,i])
    }
    if(!avail.length)break;
    const [a,b,i]=avail[floor(rng()*avail.length)];
    found.add(b);solved[a]|=1<<i;solved[b]|=1<<((i+2)%4)
 }
 let par=0;
 const cells=solved.map((value,i)=>{
    let c=i===home?0:floor(rng()*4),mask=flip(value,c);
    for(let t=0;t<4;t++)if(flip(mask,t)===value){par+=t;break}
    return mask
 });
 Object.assign(s,{cells,connected,turns,w,h,home,solved,goal:n,par,moves:0,cursor:0,guide:false});
 const {note,end}=tags;
 function update(){
    const queue=[home];connected.fill(0);connected[home]=1;
    let leak=0;
    for(let cell of queue){
      for(let i=0;i<4;i++)if(cells[cell]&(1<<i)){
         const b=neighbor(cell,i);
         if(b<0||!(cells[b]&(1<<((i+2)%4))))leak++;
         else if(!connected[b]){
            connected[b]=1+connected[cell];
            queue.push(b)
         }
      }
    }
    s.points=queue.length;
    if(queue.length===n&&!leak)end(100-max(0,s.moves-par-3)*1.13)
 }
 update();
 s.press=k=>{
    if(k===' '||k==='f'||k==='enter'||k==='q'){
       const c=s.cursor,step=k==='q'?-1:1;
       turns[c]+=step;cells[c]=flip(cells[c],step);
       s.moves++;let old=s.points;update();
       if(!s.done){
          if(s.points>old+1)note('接通 '+s.points+' / '+s.goal);
          else s.sound?.('turn')
       }
    }else if(k==='hint'){
       s.helper=true;
       const at=cells.findIndex((v,a)=>v!==solved[a]);
       if(at>=0){
          s.cursor=at;let d=1;
          while(d<4&&flip(cells[at],d)!==solved[at])d++;
          turns[at]+=d;cells[at]=solved[at];s.moves++;update();note('已接好一片')
       }
    }else{
       const d=['w','d','s','a'].indexOf(k);
       if(d<0)return;
       const x=(s.cursor%w+dirs[d][0]+w)%w,z=(floor(s.cursor/w)+dirs[d][1]+h)%h;
       s.cursor=z*w+x
    }
 };
 s.gauge=()=>'接通 '+s.points+' / '+s.goal;
 s.extra=()=>'转动 '+s.moves+' 步';
 return s
}
function railcar(s,tags){
 const {end,note}=tags;
 const rng=noise(10212+s.rank*751);
 Object.assign(s,{track:1,lane:1,yaw:0,goal:8+s.rank*2,miss:0,hits:0,meters:0,next:0,cars:[],rolling:0});
 function spawn(){
    const last=s.cars.length?s.cars[s.cars.length-1]:{gold:1,x:0};
    const a=last.gold,change=rng()<.817;
    let gold=change?(a+1+(rng()*2|0))%3:a;
    if(s.cars.length===0)gold=s.rank%2?2:0;
    const risk=s.rank===0&&s.cars.length%2===0?-1:(gold+1+floor(rng()*2))%3;
    s.cars.push({gold,risk,x:last.x+1.18,k:s.next++,hit:false})
 }
 spawn();spawn();spawn();
 s.press=k=>{
    let track=s.track;
    if(k==='w'||k==='a')track--;
    if(k==='s'||k==='d')track++;
    if(k[0]===':')track=Number(k[1]);
    if(!Number.isInteger(track))return;
    track=valid(track,0,2);if(track!==s.track){s.sound?.('turn');s.track=track}
 };
 s.step=(dt,input)=>{
    let v=(.869+.128*s.rank+.013*s.points)*(input.hold||s.helper?.553:1);
    s.meters+=dt*v;s.rolling+=dt*v/.051;
    s.lane+=valid(s.track-s.lane,-dt*7.151,dt*7.151);
    s.yaw+=(.239*(s.track-s.lane)-s.yaw)*(1-exp(-dt*17));
    for(let o of s.cars){
       o.x-=dt*v;
       if(!o.hit&&o.x<0){
         o.hit=true;
         if(abs(o.gold-s.lane)<.486){
            note('收件 '+(++s.points)+' / '+s.goal);
            if(s.points===s.goal){end(100-3*s.miss-7*s.hits);return}
         }else if(o.risk!==-1&&abs(o.risk-s.lane)<.433){
            s.hits++;note('路障 · 调回正轨','hit')
         }else{s.miss++;note('漏了一件','soft')}
       }
    }
    if(s.cars[0].x<-.484){s.cars.shift();spawn()}
 };
 s.gauge=()=>'包裹 '+s.points+' / '+s.goal;
 s.extra=()=>'路障 '+s.hits+'  漏件 '+s.miss;
 return s
}
function vinyl(s,tags){
 const {note,end}=tags;
 const plan=[0,1,2,1,1,0,2,0,1,2,0,2,1,0,1,2,2,0,1,0];
 Object.assign(s,{goal:8+s.rank*2,streak:0,best:0,good:0,ok:0,miss:0,total:0,notes:[],spin:0,next:.82,interval:1,hit:0});
 function needle(){
    const order=s.total+s.notes.length,t=s.notes.length?s.notes[s.notes.length-1].t:1.19;
    s.notes.push({lane:plan[(order+2*s.rank)%plan.length],t:s.notes.length?t+[.954,.818,.747,.639][s.rank]*(1+.154*Math.sin(order*2.67)):t,k:order})
 }
 while(s.notes.length<4)needle();
 function newNote(){
    s.total++;s.notes.shift();needle();
    if(s.points>=s.goal)end(100-s.ok*1.665-s.miss*3.32)
 }
 s.press=k=>{
    if(![' ','enter','f'].includes(k)||s.hit>.041)return;
    let o=s.notes[0],span=abs(o.t);s.hit=.144;
    if(span<.203){
       s.streak++;s.best=max(s.best,s.streak);
       s.points++;
       if(span<=.091){s.good++;note('正中  × '+s.streak)}
       else{s.ok++;note((o.t>0?'稍早':'稍晚')+'  × '+s.streak)}
       newNote()
    }else{
       s.streak=0;s.miss++;note('等白点落在金圈上','soft')
    }
 };
 s.step=dt=>{
    const d=dt*(s.helper?.577:1);
    for(let a of s.notes)a.t-=d;
    s.hit=max(0,s.hit-dt);s.spin+=d*1.921;
    if(s.notes[0].t<-.23){
       s.miss++;s.streak=0;note('再来一拍','soft');newNote()
    }
 };
 s.gauge=()=>'落针 '+s.points+' / '+s.goal;
 s.extra=()=>'最准 '+s.good+'  连击 '+s.best;
 return s
}
export function newOrder(id,fx){
 const {group,rank}=counters[id];
 const s={id,group,rank,points:0,elapsed:0,done:false,score:0,live:false,note:'',color:'',flash:0,helper:false,sound:fx};
 const tags=events(s,fx);
 [rolling,mosaic,railcar,vinyl][group](s,tags);
 s.input=k=>{if(s.done)return;s.live=true;s.press?.(k)};
 s.advance=(dt,controls={x:0,z:0,hold:false})=>{
    if(!s.live||s.done)return;
    s.flash=max(0,s.flash-dt);
    let n=max(1,Math.ceil(dt*120)),delta=dt/n;
    for(let j=0;j<n&&!s.done;j++){
       s.elapsed+=delta;
       s.step?.(delta,controls)
    }
 };
 return s
}
