import {stems,roofMap} from './petalmap';
export const chapters=[
  ['春','花落屋檐','点跃 · 高低花 · 翻身','#ffb3c6',0xff6793,0xffe3dc],
  ['夏','江风吹满帆','抢索 · 岔路 · 过江','#74f7e1',0x15dfd4,0xe9ffb2],
  ['秋','街巷起金浪','穿花 · 连跳 · 争先','#ffc56c',0xff822b,0xfff189],
  ['冬','最后一场花事','逆追 · 高楼 · 全能','#a1d2ff',0x738aff,0xcbf9ff]
];
// A crown can want a low pass (l), a high pass (h), an open arc (o)
// or an extra spinning catch (b). The route keeps the same rhythm at forks.
const stages=[
 ['开往春天的钟声','外滩 → 北外滩',8.57,.06,'oooooo',
  '第一声钟响，跳上外滩的屋檐。按 Q 出发，收索时光圈变金，点一下空格。下一个屋顶会自动挂上钩索。'],
 ['追风上学路','石库门 → 虹口',16.3,.03,'oollloo',
  '早樱开在窄巷。看到向下的花，按住 W 再点跃，低低掠过花心。'],
 ['一高一低','虹口夜街 → 人民广场',7.81,.17,'hhllhlhl',
  '斜阳照进花篮。高花只按空格，低花按 W 和空格。起跳后就可以松开 W。'],
 ['桃花弯道','石库门 → 科创城',18.226,.11,'ohbolbhob',
  '桃花瓣在空中翻面。带星号的花需要起跳后按 B，翻个跟头再收索。'],
 ['电车铃响','世博江湾 → 广场北街',10.25,0,'ohlhblhlob',
  '早班车快进站了。飞起来就点 Q，穿过花心后会提前接下一根索。翻身和抢索要二选一。'],
 ['紫藤巷的岔口','虹汀里 → 外滩',17.27,.08,'hlbolhhlhol',
  '紫藤架下分成两条路。看到岔路，起跳前用 A 或 D 选边。粉色那边藏着花笺。'],
 ['入夏的第一阵风','人民广场 → 世博滨江',13.46,.219,'hllobhol',
  '路过三条有花店的马路。迎面的栀子花比往年开得早，别漏掉藏在岔道上的花笺。'],
 ['河埠头的清早','朱家角 → 虹汀里',5.363,.09,'ohlhllbho',
  '小桥还没醒。沿着屋脊飞过白墙黑瓦，轻些，别惊动河上的摇橹船。'],
 ['石榴红了两次','虹口 → 星穹科创城',19.42,0,'llhhbhlblh',
  '球场旁的第二棵石榴树亮了。高低切换后等花心变金，借一道弧线超过对手。'],
 ['白花藏在霓虹里','浦江片场 → 陆家嘴',22.04,.47,'hllhbolbh',
  '晚班散场时，茉莉的气味从银幕背后飘来。转过最后一道街角，闻一闻江风。'],
 ['江心开出一朵莲','十六铺 → 陆家嘴',18.884,.024,'llhbhlohlb',
  '花灯今天升到了江心。先踩它的金边，再追对岸的花。脚下有艘渡船在调头。'],
 ['热浪追着我','世博江湾 → 科创城',15.62,.08,'oholblhllbhhl',
  '夏天的最后一道上升气流。走过三处分岔，看看你能不能把三张花笺一起带回来。'],
 ['桂花落在弄堂口','虹汀里 → 朱家角',7.115,.24,'hhlblhlhll',
  '纱厂围墙边排着长队，第一锅糖桂花刚刚出炉。在河边左转，把香气送进古镇。'],
 ['玻璃幕墙上的彩霞','虹口 → 江南货场',17.74,0,'llhhlbhllhb',
  '芙蓉花早白晚红，玻璃里映得最清楚。穿过货场再飞回玻璃楼，和刚才的自己比一比。'],
 ['斜穿科创园','虹汀里 → 北外滩',12.45,.12,'hlhloblbhhl',
  '屋顶花圃旁的纸鸢收起了线。趁午休还没结束，走一条斜穿花海的路。'],
 ['光圈里的海棠','浦江片场 → 云帆空港',20.677,.14,'lhhblhlhlbo',
  '低空越过摄影棚，沿着放映机的光柱往上飞。江对岸有人举着相机。'],
 ['把晚风打个结','虹口 → 人民广场',16.898,.022,'lhblhlbhhllbh',
  '桔梗花结别在背包带上。绕一大圈，把长街的风拉成一条绸带，回到起点附近。'],
 ['北上，追枫','世博江湾 → 虹汀里',18.19,.23,'hlhblobhhllhbl',
  '沿着上一班电车的影子向北。江边的风很直，可以多用抢索追上前面的人。'],
 ['桥边的第一场霜','朱家角 → 石库门',6.36,.26,'llbhhlhlblhh',
  '初霜落下来，水仙开了。从青瓦到红砖，有三条带信的岔道。'],
 ['银幕外的旧车站','云帆空港 → 片场',9.37,.16,'hlhblhlhllbh',
  '旧车站的牌子红得像山茶。飞过两个片场，把冬天第一束光带给晚班的人。'],
 ['腊梅绕城','石库门 → 广场环线',16.933,.04,'hlbllhlhhblhl',
  '沿轨道划一圈。记住起点那扇黄色的窗，绕回来时，那里会有人向你招手。'],
 ['旧厂房的冬夜','虹汀里 → 外滩',22.89,.35,'blhlhlbhlblhhlb',
  '四条岔路，四盏窗灯。翻身时多留半拍，再把钩锁甩向玻璃楼。'],
 ['摘一颗星下来','虹汀里 → 陆家嘴之巅',5.735,.012,'lhbhllhblhlhlbhh',
  '越江后接连攀上三座高楼。最后一跃急转回身，收住最后那朵冲着晨光开的花。'],
 ['最后一封花信','陆家嘴 → 外滩公寓',18.58,.035,'hlhlblhblhlhblhh',
  '夕阳把两岸缝成了一座城。跨过江心的花灯，用最后一朵梅花，为整整一年的接力画个句号。']
];
export const petals=stages.map(([name,place,hour,rain,pattern,desc],index)=>{
   const {ids,branches,name:flower}=stems[index];
   const group=Math.floor(index/6);
   const points=ids.map(i=>roofMap[i]);
   const a=points[0],b=points[1],yaw=Math.atan2(b[0]-a[0],a[2]-b[2]);
   const total=points.reduce((v,p,k)=>k?v+Math.hypot(p[0]-points[k-1][0],p[2]-points[k-1][2]):0,0);
   return {name,place,hour,rain,pattern,desc,index,flower,id:'bloom'+(index+1),ids,branches,
      chapter:group,points,total,count:ids.length-2,origin:[...a,yaw],tone:chapters[group][3]}
});
export const petalRuns=petals.map(o=>({
   kind:'petal',move:'air',group:'petal',id:o.id,index:o.index,count:o.count,place:o.place,name:o.name,desc:o.desc,hint:o.desc,
   origin:o.origin,hour:o.hour,rain:o.rain,music:'blossoms',metric:'points',medals:[90,70,30],
   reward:230+o.count*29,xp:167+o.count*14
}));
export const nextPetal=(s,after=-1)=>[...petals.slice(after+1),...petals.slice(0,after+1)]
    .find(e=>!s.records[e.id])||petals[(after+1)%petals.length];
export const petalWins=s=>petals.filter(e=>s.records?.[e.id]).length;
export const petalGold=s=>petals.filter(e=>s.records?.[e.id]?.medal===3).length;
export const blossomName=c=>({o:'穿花',l:'低花',h:'高花',b:'翻花'})[c]||'终点';

