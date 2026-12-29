// After-hours stories use the same stable IDs in the address book, city map,
// player profile and room. Format of a story beat: speaker (0 hero, 1 host),
// string, or a fork with its own reply. Replies are stored on the first play.
import {diner} from './xiaoman';
import {mechanic} from './mechanic';
export const nights=[
 {id:0,name:'午夜电台',title:'没说完的晚安',host:'白露',role:'深夜主播',theme:7,tone:'#6af4da',cover:8,
  tag:'FM 107.7',sub:'虹口夜街 · 直播间',song:'warmglass',place:[686,39.924,212,.06],
  game:'夜航热线',instruction:'在调音台完成任意一场值班，接通率达到 60%。',gift:'琥珀电波',
  text:'白露在台里多放了一把椅子。今晚的节目缺一位出外景的搭档。',
  quests:[
   ['末班环线',235,94,.145,.617,'lasttram','到高架站南侧，朝铁轨举起麦克风。','轨道轻轻一响。仔细听，列车的低鸣从很远的地方传过来。'],
   ['打烊的弄堂',152,192,.156,-1.79,'nightlock','在弄堂东口，找卷帘门落下的声音。','拉下门帘，拧两圈钥匙，习惯性地再推一下。店门落锁了，巷子口的小灯却还亮着。'],
   ['最后一班渡轮',-17,327,.166,-1.137,'lateboat','沿外滩走到栏杆旁，找渡轮经过时的水声。','马达的声音慢慢远去。尾浪拍着石岸，像合上了一本很厚的书。']
  ],
  scripts:[
    {name:'挪一把椅子',lines:[
      [1,'坐这儿。耳机左边有点坏，要往里拧一下。'],
      [0,'怎么把我叫进直播间了？我可没背稿。'],
      [1,'上周我问听众，大家睡前听见的最后一个声音是什么。'],
      [1,'有人说是轮船。有人说，楼下小店拉卷帘门，哐当一声，比什么催眠曲都好使。'],
      [0,'还有人说，老电台里会传来两声敲玻璃。'],
      {ask:'那你呢，阿七？',options:[
        ['车钥匙搁进碗里的声音。','我家也有一只那样的碗。屋里的人一听，就知道可以多下一把面了。'],
        ['楼上把最后一扇窗关上。','你在屋顶飞的时候，一定见过这座城挨家挨户地睡着。']
      ]},
      [1,'下次你来接热线吧。要是手忙脚乱，就轻敲两下玻璃，我来帮你。']
    ]},
    {name:'把夜色装进口袋',lines:[
      [1,'今天有个小听众打电话来。他问，开末班车的人，回家坐哪班车？'],
      [0,'我也想知道。'],
      [1,'我想给他做个答案。帮我录下最后一班车、弄堂打烊和渡轮的尾浪。'],
      {ask:'采访本上还缺一个节目名。',options:[
        ['《晚安，慢慢走》','那我们从弄堂开始吧。关好门，再一起走到车站。'],
        ['《有人等你回来》','我会给江上的尾浪留足时间，让对岸的回声也录进来。']
      ]},
      [1,'录音器在你手里了。从手记选地点，站稳以后对准声源，等指示灯亮起来。']
    ]},
    {name:'零点前的三分钟',lines:[
      [1,'录音我听完了。你还在最后留了五秒空白。'],
      [0,'没关麦。那五秒，船头有人朝岸上挥了挥手。'],
      [1,'刚才接到一个电话，自称是开末班车的司机。'],
      [1,'他说，调度室的灯一直亮着。值班同事凑一车人，大家轮流开，挨个送回家。'],
      {ask:'片尾你来念吧。想对谁说句晚安？',options:[
        ['给刚刚下班的人。','那就让灯多亮一会儿，等他们平平安安到家。'],
        ['给还醒着的那扇窗。','我把窗户开一条缝。有人在等的时候，脚步声特别好认。']
      ]},
      [1,'录好了。琥珀色这件外套送给你，跟直播灯一个颜色。以后车从楼下过，我就认得你了。']
    ]}
  ],
  codas:['路上慢些。把钥匙放进碗里，汤还热着。','夜风小了，留半扇窗就好。楼下的脚步在拐弯。'],
  letters:['有些声音不能急。试试把车停在外滩，等一趟船过去。','我把坏掉的左耳机修好了。坐下试试？','听众来信里有张照片，拍的是你穿过天桥的背影。']
 },mechanic,diner
];
export const addressPins=nights.map((n,index)=>{
  const [x,y,z,a]=n.place;
  return {x,y,z,a,name:n.name,kind:'guest',index,id:'room'+index,category:'travel',detail:true}
});
export const fieldList=(n)=>n.quests.map(([name,x,z,y,a,sound,guide,desc],i)=>({name,x,z,y,a,sound,guide,desc,kind:'record',id:'take'+n.id+'-'+i,index:i,room:n.id}));
export const received=(p,index)=>!!(p.field&(1<<index));
export const captured=p=>[0,1,2].reduce((a,i)=>a+Number(received(p,i)),0);
export const phase=p=>p.story.length===0?0:p.story.length===3?5:p.story.length===1?(Math.max(...p.best)>=600?2:1):captured(p)===3?4:3;
export const current=p=>[0,-1,1,-1,2,-2][phase(p)];
export function headline(n,p){
   const a=current(p);
   return a>=0?'与'+n.host+'聊聊「'+n.scripts[a].name+'」':a===-2?n.caption||'已播出「'+n.scripts[2].name+'」':p.story.length===1?n.instruction:(n.stepName||'收集三处现场录音')+'　'+captured(p)+' / 3'
}
const num=(v,max=999999)=>Number.isFinite(v)?Math.floor(Math.max(0,Math.min(max,v))):0;
export const restoreEvening=data=>Array.from({length:6},(_,i)=>{
  let a=data?.[i]||{},story=[];
  if(Array.isArray(a.story))for(let b of a.story.slice(0,3)){if(b===0||b===1)story.push(b);else break}
  const triple=(a,k=1000)=>[0,1,2].map(i=>num(a?.[i],k));
  return {visits:num(a.visits),rounds:num(a.rounds),best:triple(a.best),played:triple(a.played,999999),story,field:num(a.field,7),replay:num(a.replay),idle:num(a.idle),collection:num(a.collection,511)}
})
