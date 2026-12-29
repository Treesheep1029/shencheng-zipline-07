const {PI,sin,cos}=Math;
// Stages, dialogue, enemy silhouettes and loadouts share a stable id. Flight
// coordinates stay in the same metre grid as the rest of the city.
export const units={
  swift:{name:'雨燕',code:'S1',hp:44,reach:1.69,tone:0xff7450,interval:4.34,power:11,move:'shot'},
  ray:{name:'折光',code:'S2',hp:69,reach:1.96,tone:0x86cfff,interval:4.98,power:14,move:'lock'},
  vault:{name:'铁匣',code:'S3',hp:85,reach:2.04,tone:0xff9d48,interval:4.56,power:16,move:'shot',shell:47},
  chime:{name:'风铃',code:'S4',hp:57,reach:1.83,tone:0x55ffd8,interval:5.37,power:9,move:'mend'},
  pin:{name:'屏障节点',code:'SH',hp:51,reach:1.43,tone:0xffcb5f,interval:6.23,power:9,move:'shot'},
  falcon:{name:'赤翎',code:'A-01',label:'报时鸟',hp:271,reach:3.43,tone:0xff6447,interval:3.22,power:15,move:'wing',large:1},
  manta:{name:'潜夜',code:'A-02',label:'夜航摆渡人',hp:391,reach:3.72,tone:0x4ef6ea,interval:3.7,power:19,move:'tide',large:2},
  drum:{name:'狮鼓',code:'A-03',label:'铜铃守卫',hp:492,reach:4.27,tone:0xffae26,interval:3.35,power:21,move:'quake',large:3},
  astra:{name:'月蚀',code:'A-04',label:'旧天文钟',hp:610,reach:4.51,tone:0xc78cff,interval:3.04,power:21,move:'nova',large:4},
  dawn:{name:'黎明零号',code:'A-00',label:'最后的守夜者',hp:828,reach:5.22,tone:0xff4269,interval:2.84,power:22,move:'storm',large:5}
};
export const augments=[
 ['flash','电光石火','飞索打击强度提高 32%。','bolt',0xff805c],
 ['counter','借力归还','反击伤害提高 65%，判定提早 0.12 秒。','back',0x64fff3],
 ['drain','回收电池','每修复一个目标，恢复 13 点护甲。','repeat',0x6dffba],
 ['link','连锁磁场','飞索命中会向第二个目标传导 44% 伤害。','wave',0x6cbcff],
 ['flux','余震','脉冲范围覆盖全场，强度提高 45%。','radio',0xdb87ff],
 ['battery','瞬时充电','每次命中额外积蓄 8 点能量。','up',0xffcf51],
 ['dash','风筝线','闪避冷却减半，闪避时自动反击。','wing',0x55ddff],
 ['armor','金属外衣','护甲上限提高 30，立即修复 45 点。','garage',0xffbe6a],
 ['rush','多重反射','第三次连续命中的强度额外提高 90%。','star',0xff87cd],
 ['mercy','缓冲网','受击损耗降低 30%，连击宽限再加 1.2 秒。','time',0x78f7ac],
 ['focus','定频器','金色时机的加成翻倍，精准打击再生 4 点护甲。','aim',0xffda62],
 ['ice','停摆','脉冲会使所有目标的发射延迟 2.3 秒。','scan',0x82c7ff]
].map(([id,name,desc,icon,tone],i)=>({id,name,desc,icon,tone,i}));
const call=(face,msg)=>[face,msg];
const baseHint='按住空格连击，A / D 环绕。红色警报收紧时按 F 反击，能量充满按 B 释放脉冲。';
const book=[
 {
   name:'收不到的整点',hour:18.62,arena:[-82,40,353,-1.87],rain:0,
   desc:'第一回 · 报时鸟提前了整整一小时。顺着外滩钟声飞上江面，找回它的时间。',
   intro:[call(1,'刚刚整点报时的机械鸟撞上了分针。它已经围着钟楼转了二十圈。'),call(2,'那是我年轻时装的。用飞索碰一下发亮的电芯，把它的时钟拨回来。'),call(0,'腕表对准，工具到位。谁也别催我打卡。')],
   end:[call(2,'整点了。听，多一声都没有。'),call(1,'阿七，我把它收到的第一条指令找到了。“风暴警戒，立刻回港。”')],
   waves:[['swift','swift'],['swift','ray','swift'],['falcon']],
   lessons:['按住空格连续挂索。A / D 可绕着目标飞行。','警报圈合拢时按 F，把电波弹回去。','赤翎准备俯冲。看到红色提示就反击，也可以按 Shift 闪避。']
 },
 {
   name:'一公里的黑水',hour:21.28,arena:[656,42,679,-.76],rain:.36,
   desc:'第二回 · 港区引航机熄灭了所有浮标。穿过临港的雾，抢在夜渡前重启航标。',
   intro:[call(1,'渡轮上的人说，海面有一块黑影在往岸上游。'),call(0,'找到它了。是引航机，机翼下面全是刚捞上来的浮标。'),call(2,'它把灯都吞进去避风了。打出脉冲，叫它吐出来。')],
   end:[call(0,'浮标从它背上飞了出去。白露，打开窗看看。'),call(1,'一公里的灯……十八年前台风那晚，也有人把它们这样一盏盏地捞起来。')],
   waves:[['vault','ray'],['swift','chime','swift','ray'],['manta','pin','pin']],
   lessons:['铁匣带护盾。精准反击或 B 脉冲可以破盾。','风铃会给同伴充电，按 Q 切换锁定。','金色小节点保护主机。先拆掉它们，再反击横扫。']
 },
 {
   name:'红纸裹住的铃铛',hour:19.98,arena:[324,42,-207,2.79],rain:.06,
   desc:'第三回 · 庙会的舞狮突然跃过屋檐。压制鼓点引起的共振，恢复园林夜市。',
   intro:[call(2,'舞狮的铜铃响起来，戏台下的机器就该收摊了。现在全都不听指挥。'),call(0,'它的铃铛怎么包着红纸？'),call(1,'老习惯了。孩子睡着以后，巡夜的师傅都会把铃铛包起来。')],
   end:[call(0,'我把纸重新裹好了。'),call(2,'纸上有个呼号。云帆空港，零号塔。那儿早就没人值班了。')],
   waves:[['swift','vault','swift'],['chime','vault','vault'],['drum','pin','pin']],
   lessons:['提前看准金色节拍，再点空格打出精准一击。','用 B 释放脉冲，一次打中整队。','狮鼓会震出冲击波。按 E 上升、C 下降，或用 F 反击。']
 },
 {
   name:'雨落在跑道尽头',hour:17.69,arena:[-355,54,-176,-2.54],rain:.86,
   desc:'第四回 · 空港最后一班巡检机接到返航指令。在雨幕中追踪成对飞行的机械鸟。',
   intro:[call(1,'塔台没人接电话。能把收音机接到飞机的黑匣子上吗？'),call(0,'两架巡检机拦住我了，跟钟楼上那只长得一模一样。'),call(2,'它们轮流值班，一只累了，另一只会挡在前面。记得一点，要快。')],
   end:[call(3,'这里是临时气象台。风到之前，天文钟必须停下。'),call(1,'是妈妈的声音。这个警告怎么现在才到？')],
   waves:[['ray','ray','swift'],['swift','chime','vault','ray'],['falcon','falcon']],
   lessons:['蓝色的追踪电波会转弯。等它接近再反击。','先解决风铃，留一点能量反击。','双机轮流掠过，Q 可主动把攻击集中在一只身上。']
 },
 {
   name:'月亮少了一分钟',hour:22.71,arena:[757,89,-95,-2.3],rain:0,
   desc:'第五回 · 天文馆的星图停在旧日风暴抵达的前一分钟。绕开引力环，唤醒天文钟。',
   intro:[call(1,'日志里每一天都有一千四百三十九分钟。少的那一分钟去了哪里？'),call(2,'那台钟收到警告，就把最后一分钟塞进了缓存。十八年来，每天都少走一步。'),call(0,'那它现在恐怕有点忙了。')],
   end:[call(2,'时间追回来了。所有发错年代的指令，都来自塔顶那台守夜机。'),call(1,'它还在十八年前的风暴里。')],
   waves:[['ray','vault','chime'],['manta','swift'],['chime','vault','ray','ray'],['astra','pin','pin','pin']],
   lessons:['攒满能量再释放 B，护盾在脉冲面前非常脆弱。','用 Shift 快速变向，穿过浪墙。','连击没断，分数就会一直涨。','天文钟左右双环交替放电。大范围电波也能反击。']
 },
 {
   name:'台风眼里的花',hour:23.01,arena:[-228,218,274,-2.16],rain:.74,
   desc:'第六回 · 攀上金融城的云端，逐层穿透风眼。拆掉三重屏障，找出旧台风的源头。',
   intro:[call(0,'云里有一片红光。修叔，零号还在跑！'),call(2,'守夜机没有收到解除警报。它的记忆满了，就把十八年前那一夜从头再来。'),call(1,'我来找解除警报的带子。阿七，再帮我争取一点时间。')],
   end:[call(1,'我找到了磁带。最后一段声音是用手指在话筒上敲出来的。'),call(2,'三短一长，老电台约好的平安信号。当年我们用它告诉大家，船都回来了。')],
   waves:[['vault','vault','ray','swift'],['drum','pin','ray'],['falcon','chime','falcon'],['astra','vault','pin','pin']],
   lessons:['机群会交替发射，注意屏幕下方的红色警报。','节点重启后，主机才会露出核心。','飞索不中断时也能闪避和反击。','别让追踪电波打断连击。先靠近，再弹回去。']
 },
 {
   name:'直到风停以后',hour:5.6,arena:[-82,71,241,-1.99],rain:.26,
   desc:'终回 · 守夜机回到起飞的江面。在日出以前把迟到的平安信号送回去。',
   intro:[call(1,'午夜电台呼叫黎明零号。你护送的船都已经靠岸，请求解除警报。'),call(0,'它听不见岸上的人声。把磁带接过来吧。'),call(1,'已接通。最后一段路，交给你。')],
   end:[call(0,'三短，一长。收到了吗？'),call(3,'风停了。辛苦你了，零号。回家吧。'),call(1,'听众朋友，早上好。刚刚飞过江面的，是申城第一位值夜班的信使。')],
   waves:[['ray','chime','vault','ray'],['manta','pin','pin','swift'],['drum','falcon'],['astra','chime','pin'],['dawn','pin','pin','pin']],
   lessons:['每轮结束可改装一次。试试能连锁传导的飞索。','尽早拆掉潜夜的两侧节点。','留意同时出现的两道警报。','在天文钟的星环关闭前，先处理风铃。','零号会重建屏障。拆掉节点，把最后的信号送进去。']
 },
 {
   name:'永不熄灯的塔',hour:0.17,arena:[573,109,256,1.84],rain:.14,
   desc:'持久战 · 每三轮迎战一台主机，每轮都能选择强化。坚持三轮就可结算，也可以挑战更高纪录。',
   survival:true,waves:[],lessons:['按住空格连击。每三轮有大型主机到来。']
 }
];
const goals=[[2870,2540,1],[4510,3950,1],[5110,4540,1],[5270,4740,1],[9130,8440,1],[12400,11500,1],[18000,16700,1],[22100,8700,1]];
export const sorties=book.map((q,i)=>{
    const [x,y,z,a]=q.arena;
    const id='storm'+(i+1);
    return {...q,id,origin:[x-40*sin(a),y+.16,z+40*cos(a),a],kind:'storm',move:'storm',group:'storm',index:i,
       metric:'points',medals:goals[i],target:goals[i][2],reward:542+142*i,xp:286+69*i,face:1,music:'squall',hint:baseHint}
});
export function waveFor(e,i){
   if(!e.survival)return e.waves[i];
   const rot=[['swift','ray','swift'],['vault','swift','ray'],['vault','vault','chime'],['ray','chime','swift','swift'],['ray','vault','swift','chime'],['vault','ray','vault','swift']];
   if(i%3===2){
      let n=floor(i/3),boss=['falcon','manta','drum','astra','dawn'][n%5];
      return n===0?[boss,'pin']:[boss,'pin','pin',n%2?'chime':'ray']
   }
   let set=rot[(i+floor(i/3)*3)%rot.length].slice();
   if(i>7)set.push(i%2?'vault':'ray');if(i>12)set.push('swift');return set
}
const floor=Math.floor;
export function cardsFor(s){
   let i=s.e.index,round=s.round;
   let ids=[(i*3+round*7+3)%12,(i*5+round*9+7)%12,(i+round*6)%12];
   if(round===0)ids=[3,7,0];
   if(round===1)ids=[4,2,1];
   if(round===2)ids=[6,8,5];
   if(round===3)ids=[10,11,9];
   let used=[],out=[];
   for(let id of ids){
     for(let j=0;j<12;j++){
       if(!used.includes(id)&&(!s.mods[augments[id].id]||s.mods[augments[id].id]<2))break;
       id=(id+1)%12
     }
     if(used.includes(id)||s.mods[augments[id].id]>=2)id=[7,0,2].find(n=>!used.includes(n))??0;
     used.push(id);out.push(augments[id])
   }
   return out
}
