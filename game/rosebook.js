import {booths} from './skydeck';
import {looks} from './neighbours';
const stalls=[
  ['温室水道','铜花托','海棠老开在钟声后面。今年钟哑了，水管又拧成了麻花。来，让第一枝喝口水。','我在玻璃房里找到这只花托。上头的名字我认得，我外婆。她给钟楼种过第一株海棠。','转动接头，让泉眼连通整座花圃。',['第一朵','一架春藤','十里花街'],'bloom','#fa4263'],
  ['底片修复','银光镜','这卷片子在船舱里放了四十年。昨晚我刚冲洗出来，风就把裁好的样片吹了一地。','是那面小镜子！以前船越过江面，就朝岸上打三道光，给等船的人报个信。','点两块照片互换位置，拼回当年的天际线。',['钟声初起','旧城的灯','潮头相见'],'camera','#008d8f'],
  ['活字排诗','铅字盘','每到半夜，就有人从信箱往里投一张小诗。这两年收到的全是白纸，一张上面有个凹痕。','把字盘垫到纸底下一描，字就出来了。你看这句，写的就是我们这条船。','从红字起，依次取出相邻的活字。只能横走或竖走。',['游鱼帖','风筝线','夜航长诗'],'book','#4155a5'],
  ['云上分茶','白瓷锤','听见风声了吗？船上最后一位调钟师，光听水落进杯里的声音，就知道这口钟准不准。','我的手艺是他教的。他最后烧的一批瓷器里，藏着这只小锤。带去试试音吧。','按住注茶，水面进入金色刻度时松开。',['桂花乌龙','茉莉雪芽','晴雨三巡'],'bowl','#e57222'],
  ['灯球弹台','发条簧','我小时候个子矮，就拿两只汽水箱垫脚，站在这台机器前等我爸收工。他在楼上修钟。','老爸把备用发条做成了弹台。瞧，藏了这么多年，它还是会把球往天上送。','控制左右挡板，把球打上去，撞亮灯笼。',['飞燕过门','三桥接力','小满灯会'],'game','#b72969'],
  ['唱片寻声','黄铜唱针','没标签的唱片有两份。以前甲板放一张，码头放一张，一起转，一起停。帮我配配对。','找到了，两边的唱针还装在同一个匣子里。把这枚装回船上，另一枚我送去码头。','翻开唱片，找出同一首歌的两张唱片。静音也能凭封面辨认。',['船与岸','一江两岸','午夜联播'],'radio','#126b97']
];
export const shops=stalls.map(([game,part,offer,letter,instruction,acts,icon,color],i)=>({
   ...booths[i],game,part,offer,letter,instruction,acts,icon,color,host:looks[booths[i].vendor].name
}));
export const mementos=[
 ['借一声晚钟','楼上的修钟人曾有一条小规矩。每天收摊后，让最后离船的人去敲一下钟。那晚他一去不返，摊主们把六样零件各自留了下来。'],
 ['六件东西','老照片背面有半行字。铜花托，银光镜，铅字盘，白瓷锤，发条簧，黄铜唱针。每样后面，都画了一笔小小的「借」字。'],
 ['最后一位乘客','六封回信拼在一起，露出压在纸下的印子。旧钟从来没坏过。修钟的人只想知道，等到大家各自忙起来，还会不会有人记得一起收摊。'],
 ['风里有回音','钟声过去，江上起了风。码头的窗子亮起来，隔着整条江，传来迟了四十年的那半句。今天辛苦了，一道回家吧。']
];
export const boardingLog=[
 ['报时的楼','十点，还有十秒。那个推小车的阿姨正在收最后一把伞。'],
 ['临江窗口','每个傍晚，守塔人打开一扇小窗。灯亮之前先让风进来。'],
 ['码头吊臂','吊钩一松，一箱玻璃瓶齐齐跳起来。隔着云也像听得见。'],
 ['风筝比船高','有一只风筝的线越过云层。是谁站在岸上慢慢收线？'],
 ['湖心小字','从这里看，船的尾迹像一句没写完的话。'],
 ['过桥以后','青瓦上停着一只白鸟。我们过桥，它就过河。'],
 ['花灯赴约','九曲桥上，提着兔子灯的小孩正和宝塔比身高。'],
 ['晾衣绳','白衬衫掠过窗外。大家都弯下腰，怕蹭到刚洗好的领子。'],
 ['红屋檐','好大的红屋檐。小时候我画的太阳，总是正好落在屋顶上。'],
 ['最后一圈','最高处那个座舱里，有人把一盏小灯举得更高。']
];
export const poemSheets=[
 ['长桥卧晚霞','潮来灯下开'],
 ['纸燕衔春去','飞过石库门','风牵一线云'],
 ['夜航听小雨','万户点星灯','借问风何往','随潮到外滩']
];
export const pieces=s=>shops.reduce((n,v)=>n+Number(s.rose.scores[3*v.i]>0),0);
export const craftCount=(s,rank=1)=>s.rose.scores.filter(x=>x>=rank).length;
export function roseData(old){
   const v=(n,top=1e9)=>Number.isFinite(n)?Math.max(0,Math.min(top,n)):0;
   const arr=(xs,n,top=100)=>Array.from({length:n},(_,k)=>Math.floor(v(xs?.[k],top)));
   const scores=arr(old?.scores,18);
   return {scores,finale:!!old?.finale&&shops.every(({i})=>scores[i*3]>0),slots:arr(old?.slots,10,999999),
       dispatches:arr(old?.dispatches,10,999999),rides:Math.floor(v(old?.rides)),miles:v(old?.miles),rescues:Math.floor(v(old?.rescues)),
       pins:Math.floor(v(old?.pins)),landings:Math.floor(v(old?.landings)),rings:Math.floor(v(old?.rings)),laps:Math.floor(v(old?.laps)),
       style:Math.floor(v(old?.style,2)),introduced:!!old?.introduced}
}
