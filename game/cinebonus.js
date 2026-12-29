// The reverse programme is photographed on the other carriageway.
// Each entry has its own light, second-unit choreography and outtake.
export const secondUnit=[
 [21.64,.084,'lhmrj rqhdm','开机前一分钟，猫导叼走了车钥匙。阿七追出去三条街，才想起自己会开遥控锁。','收音师说，这三条街的脚步声后来用在了正片里。'],
 [5.86,0,'mjhrq lrxhd','那根红围巾是道具组借来的。收工时它又短了一截，几个小孩蹲在弄堂口等着分线头。','一共织出了七只小毛球，猫只挑走最旧的那一只。'],
 [20.48,.34,'jbhjr lqmdjh','矮凳总往镜头外跑。老周在地上画了一条粉笔线，说这边是今天，那边是二十年前。','翻过横杆的一瞬，影子越过了那条线。'],
 [7.23,.158,'dhjqb bhldjr qrdxb','下雨前，白露请整栋楼把窗户开一条缝。她想录下第一滴雨从四十楼落到底楼的声音。','她录到了三十九台空调和一只打瞌睡的鸽子。'],
 [19.017,.012,'qmbhrq bhlrjj','码头的钟快了四分钟。正片里每声汽笛都对着表，只有猫导的耳朵先动了一下。','原来那才是它听见船开过来的时间。'],
 [6.54,.089,'brhxl dhqbld blqhx','石狮眼睛里的那点光来自一面圆镜。场务蹲在街对面，一手举镜，一手吃早饭。','片尾把他的名字写成了「太阳」。'],
 [17.51,.152,'jhqld rxblhm qdbhjr','箱子没装满，道具师塞了一把旧报纸。阿七翻到一张电影广告，回头看见同一座楼。','镜头摇回来时，楼下多了一块崭新的招牌。'],
 [11.48,.032,'xrjqhb dlbhmx brdhqx','两边的灯得同时亮，彩排却总差半拍。白露把对讲机塞到猫导爪子底下。','一声喵，整条江亮了。'],
 [6.437,.09,'mxhxl rxhbqd jxdhbx','双机位第一次对焦时，两只镜头拍到了对面的自己。监视器里排出一条看不到头的街。','第七层倒影里，猫导扭头挠了下耳朵。'],
 [22.41,.546,'bxhxlq jqxmhb dbhrxq','空港有一架始终没飞出画面的飞机。它倒着飞了几次，最后停在一扇玻璃窗里。','那是小孩贴在候机楼里的剪纸。'],
 [17.677,.03,'brqhxb qxhjdm dxhxbq','灯光师把三秒拆成七十二格。第七十一格，白露从人群最后一排探出了半个脑袋。','第七十二格，她正好闭眼。'],
 [19.214,.115,'bhjdxl rxbhjx mdqhlx jxbrhq','第一百零八级是临时搭的。扛灯的人总要先迈左脚，猫导趴在最上面听鞋底落下的声音。','木头响一声，水泥回了半声。'],
 [0.637,.268,'xjbhld qdhxbq jrlhxj bxhdmr','放映室的暗门只能从里面开。那天摄制组在门口等了十分钟，门缝底下滑出来一张纸。','「别急，猫睡了。」'],
 [5.218,.045,'rqbhxd bhlxjr mxhjbq rxqdhl','司机们每人带来一张字条，车灯在车窗玻璃上一扫，字就落到江面上。','桥下划过一艘小船，正好给最后一句添了个句号。'],
 [18.823,.222,'jlhxdq bxxhjr qqhmrb rhdxlj bqxjhb','猫导跳上了最后一台摄影车。车头的金环晃了晃，负责收声的姑娘忍着没喊停。','片子洗出来才知道，那几秒里人人都在屏住呼吸。'],
 [18.496,.001,'lmxrhqb bhjdxlr qxhbqbx ldhxrjq xbrhjqx','返场拍在黄昏。白露把字幕从尾往前念，这一次，第一声就念到了老周。','所有人都到了。可以散场了。']
];
export function reverseTakes(takes){
   return secondUnit.map(([hour,rain,lines,desc,closing],i)=>{
      const [name,place,model,,,music,path]=takes[i];
      const anchor=(i*3+2)%path.length;
      const loop=path.map((p,j)=>path[(anchor+path.length-j)%path.length]);
      const script=lines.split(' ');
      const runs=script.map((_,j)=>184+13*(i>>2)+(47*j+19*i+40)%106);
      return [name,place,[0,3,6,8,10,12,15].includes(i)?11:model,hour,rain,music,loop,script,runs,desc,closing,
         '遇到高墙，提前按住吊索升空，越过墙顶再松手。每镜至少命中四分之三。']
   })
}
