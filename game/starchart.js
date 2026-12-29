// A fictional observing programme. The number after the name is the
// apparent scale at the reference focal length of the in-game instrument.
const notes=[
 ['绛潮环','GOLDEN TIDE','环形行星',4.882,'ec7496','5481e2','两道极细的外环只在暮色里显出来，像有人用金线缝过天空。'],
 ['琉璃海','MARINE GLASS','海洋行星',4.11,'637fff','fc88aa','临海的灯火连成一条细细的岸线。找一找，能不能看见你的窗？'],
 ['桂枝月','CASSIA','岩质卫星',3.539,'68c4ed','966cdc','兔子没来。环形山的背面多了几个新坑，像是谁拿指尖按过的印子。'],
 ['双生灯塔','TWIN BEACONS','双星',5.32,'756ee8','da567a','一颗蓝，一颗橙。交错的光让夜航员想起同一座桥的两端。'],
 ['回形浪','TIDAL SPIRAL','旋涡星系',5.791,'4168eb','ed76d1','从码头望去，连星河也沿着渡轮尾流的方向转动。'],
 ['零号回声','ECHO ZERO','引力透镜',5.963,'865ca3','dd6748','最明亮的光包住一块真正的黑。今晚电台为它留了两秒空白。'],
 ['青羽','BLUE FEATHER','长尾彗星',4.868,'19b6ce','7740df','一枚轻得不会掉下来的羽毛。上一次它经过时，电台还在老纱厂。'],
 ['日冕花','CORONA','星食',4.347,'be4d57','fba24d','留心金色圆环边缘，一闪而过的光斑让值班员忘了按快门。'],
 ['陶火','THE KILN','熔岩行星',3.861,'594a93','da482c','火流淌在刚冷却的陶土下面。外婆说，窑里的碗也是这样慢慢成形的。'],
 ['蝶信','LETTER WINGS','发光星云',5.233,'29b6cb','f055a4','蝴蝶停在冬夜的镜筒里。不必追它，明晚这个时候，它会再来。'],
 ['冬泳者','ICE SWIMMER','冰巨行星',5.361,'29cfd8','5166db','带着一圈淡蓝色的冰晶，它慢悠悠游过城市上方，等江水结冰。'],
 ['最后一班','LAST ORBIT','轨道电台',5.039,'6484cc','bb4689','最早一代的中继站仍然每晚报时。它在等那句熟悉的，午夜好，申城。']
];
export const sectors=['江上月','旋转的城','星火过境','未寄出的信'];
export const starChart=notes.map(([title,sub,kind,span,cold,warm,text],index)=>({
 title,sub,kind,span,cold:'#'+cold,warm:'#'+warm,text,index,code:'SC–'+('0'+(index+1)).slice(-2),group:index/3|0,
 bearing:(218.6+67.42*index)%360,alt:18.31+(index*11.278)%53
}));
