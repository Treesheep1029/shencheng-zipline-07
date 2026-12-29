// Each launch is an official event. The same road can be opened as an
// independent editable draft, without consuming a slot until the player saves.
import {postroads} from './postroads';
import {postfilms} from './postfilms';
import {lineLength,raceFor,skylight} from './tracery';
import {district} from './topo';
const notes=[
 ['片场 · 小祁','白幕被阵风掀到了江对岸。师父没追，先让我把机器打开。快去看看，今晚的电影放在哪儿了？',
  '检票口来电话了。摩天轮上每一格都亮着白光，有人看见一双球鞋飞过了月亮。','今晚，电影院丢了银幕。','我追着它，一脚踩进了天光里。',
  '按住左键起步，经过金色弧线时松手。过江后连摆。',8,'L',2,.16,1,3],
 ['弄堂 · 小满','一只红球鞋挂在晾衣绳上，鞋底印着个小小的「放」字。往货场飞，留意夜里的第三声哨响。',
  '听到啦。搬运工吹了一声，球场上回了两声。穿一只球鞋的小姑娘，正追着光往弄堂里跑。','一声口哨吹进弄堂。','等它出来，已经学会了二重唱。',
  '过第三道门就看左侧，别等到货场的楼顶才转身。',4,'T',10,.65,2,4],
 ['钟楼 · 老郁','屋顶上有个小姑娘借了我的伞。她说银幕太重，钟楼只好打个喷嚏，把它吹到江那边。',
  '钟楼敲响时，满街的雨伞都开了。小姑娘数了三次，说蓝伞底下还缺一个人。','钟楼打了个喷嚏。','一街的伞，开成一街的花。',
  '从石库门斜切到江岸。穿过雨幕，沿明珠外侧向北转弯。',2,'L',4,.32,3,2],
 ['灯市 · 岑音','我在隔壁的窗玻璃上看见了她。她往我这儿跑了好久，始终没穿过那个十字路口。',
  '原来她住在一段八毫米的胶片里。玻璃一暗，白裙子就消失了。快追那条开往水乡的船。','有个女孩一直在跑。','一扇窗，就是她的整条街。',
  '留意标着下一道门的细线。过灯市后沿外圈摆一个大弯。',12,'L',7,.46,1,6],
 ['水乡 · 船娘','她坐过我家的船。码头有棵老香樟，那年她站在树下，让爸爸拍她跑过一条条街。',
  '船一摇，月亮就碎了。她爸蹲在船头换胶卷，蓝伞一直举在女儿头顶。那人我认得。','船把月亮摇碎。','举伞的人，只露出半截袖子。',
  '从高空按 E 展翼，按住 W 滑过整片湖。第 4 道门前向左转。',7,'T',8,.47,5,3],
 ['山顶 · 白露','山顶接到一段很轻的录音，像有人在镜头后面教她看路。我把声音调大，你仔细听。',
  '「再跑两步，阿囡，爸爸在这里。」放映员把这句话放了四十年，没发现自己的声音也被录下了。','风把一段老录音送上山。','“再跑两步，阿囡，爸爸在这里。”',
  '过稻田后按住左键加冲刺爬升，看到圆顶再转向竹海。',15,'T',8,.52,4,2],
 ['片场 · 阿七','天亮了。检票口站着一位举蓝伞的阿姨，手里拎了双小红鞋。她想看一场有爸爸的电影。',
  '最后一格底片里，父女俩在橱窗上挨得很近。灯亮了，她朝放映室挥了挥手。小祁把这次挥手也拍了进去。','银幕回到片场时，她也回来了。','这一次，换她朝镜头后面挥手。', 
  '窄门要早转向。越过山脊后顺江南下，过外滩再折回片场。',9,'L',15,.56,3,1]
];
const at=([x,y,z])=>district({x,z});
export const postbag=postroads.map((line,index)=>{
  const [from,letter,reply,one,two,hint,image,bank,gate,cut,a,b]=notes[index];
  const clip=postfilms[index],id='letter07x'+(index+1),time=clip.span;
  const start=at(line.points[0]),end=at(line.points.at(-1));
  const info={id,start,end,meters:lineLength(line.points),sky:skylight[line.sky][0],gates:line.points.length-1};
  return {id,index,line,clip,name:line.name,info,from,letter,reply,one,two,hint,image,bank,gate,cut,views:[a,b],time,
          art:()=>window[bank==='L'?'LANEART':'TRIPS'][image]}
});
export const windPosts=postbag.map(({line,id,index,info,hint,from,letter})=>{
   let event=raceFor(line);
   const desc='七封风线来信　'+(index+1)+' / 7　·　'+info.start+' → '+info.end+'　'+letter;
   // Keep the floating gates on the job. Only the record belongs on the official board.
   delete event.custom;delete event.slot;
   Object.assign(event,{id,packet:index,other:true,desc,hint});
   event.jobs=[{...event,custom:true}];
   return event
});
export const posted=s=>postbag.filter(e=>s.records[e.id]).length;
export const nextPost=s=>(postbag.find(e=>!s.records[e.id])||postbag[0]).index;
export const beatPost=(t,ref)=>Math.round(t*100)<Math.round(ref*100);
export const received=(s,p)=>{let best=s.records[p.id];return best&&!best.assist&&beatPost(best.value,p.time)};
export const distancePost=postbag.reduce((n,p)=>n+p.info.meters,0);
export const ringsPost=postbag.reduce((n,p)=>n+p.info.gates,0);
export function comparePost(t,r){
   let delta=Math.round(t*100)-Math.round(r*100);
   return !delta?'同时抵达':(delta<0?'领先 ':'落后 ')+(Math.abs(delta)/100).toFixed(2)+' 秒'
}

