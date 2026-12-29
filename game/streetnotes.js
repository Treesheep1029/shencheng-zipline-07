import {coverCount,readyView} from './pressview';
import {plazas,freeCrossing,walkClock,walkBegin,walkEnd,period} from './walkclock';

// Each reader's note has a time of day, a curb and a second assignment for
// the front page. Photographing the walk signal itself is always optional.
const notes=[
 ['四面八方','小凌','今天轮到我跑外勤。电梯口贴着一张纸条，写着“抬头，今天的晚霞会很好看”。我走到广场才发现，四栋楼里的人都收到了。',18.413,.043,12,-13.5,0,5,55.31,65.02],
 ['云的背面','周工','楼上画图的同事问我，江对面是不是也在下雨。我说这边已经收伞了，刚过去的十几个人，手上全提着半边天。',17.83,.35,13.5,-13.5,2,10,55.87,64.53],
 ['第一笼','黎师傅','我开店二十年，起先只看蒸汽辨时间。后来只要见街对面的邮差迈下台阶，就知道该掀笼盖了。',7.26,.02,-12,13.5,1,3,52.76,58.15],
 ['纸风车','唐果','我给外婆带了个纸风车。她嫌我走得慢，抢过风车就往前赶。风没追上她，我也没追上。',16.773,.078,13.5,-13.5,0,7,59.85,66.04],
 ['夜班的月亮','颜姐','末班车开走以后，今天才算到我了。夜里开工的人有个好处，整条街的灯同时在脚下亮两遍。',21.313,.74,-13,13.5,1,4,56.518,63.05],
 ['灯市谜面','阿淼','爷爷出了道灯谜，九瓣花，八条路，谁都能走，谁都带不走。我用镜头把谜底带回去了。',18.967,.103,-13.5,13.5,2,12,57.35,62.32],
 ['十七秒的假期','许一','产品要上线，组里让我出去透透气。过马路的时候我数了十七秒，回来大家都在问，花开了吗？',11.618,.022,-13.25,13.5,2,9,53.811,59.82],
 ['空港来客','田蓝','我爸头回来上海，舍不得从靠窗的座位上下来。出了航站楼，他又停在路边看了三回绿灯。',6.129,.039,-13.5,13.5,0,6,60.28,65.74],
 ['最后一个镜头','林导','导演喊停以后，群众演员各自回家。天慢慢暗下来，他们混进下班的人群。摄影师说，这一条别剪。',18.51,.37,-13.5,13.5,1,5,57.93,62.411]
];
export const streetNotes=notes.map(([title,from,body,hour,rain,x,z,shot,count,first,last],i)=>{
   const p=plazas[i],name=p.name+' · '+title;
   const curb={x:p.x+x,y:.146,z:p.z+z,a:Math.atan2(-x,z)};
   return {p,title,from,body,name,hour,rain,shot,count,first,last,curb,index:i,kind:'magnolia',
           x:p.x,y:.153,z:p.z,subject:{x:p.x,y:.104,z:p.z}}
});
export const lensNames=['街景','低机位','俯拍'];
export const streetSlots=36;
export const frameSlots=50;
export const nextIssue=s=>streetNotes.find(o=>!s.magnolias.includes(o.index))||streetNotes.find(o=>!s.frontPage.includes(o.index))||streetNotes[0];
export const pinOffset=14;
export const notePins=streetNotes.map(o=>({
   id:'day'+(pinOffset+o.index),index:pinOffset+o.index,kind:'day',name:'玉兰 · '+o.p.name,
   detail:true,mode:'foot',tone:'#64ebcf',corner:o.index,label:'去拍照',...o.curb,
   guide:'行人灯变绿时按 P 定格，拍下路中央的玉兰花。点「换角度」切换机位。'+o.from+'想看一张'+lensNames[o.shot]+'照。'
}));
export {coverCount};
export const shutterHint=o=>o.shot===0?'离地 3～12 米':o.shot===1?'机位低于 3 米':'机位高于 12 米';
export function windowNote(g){
   if(!g.active||g.d.run||!g.onFoot||g.p.board||g.heat||g.y>86)return null;
   let o=streetNotes.find(k=>Math.abs(k.x-g.p.x)<40&&Math.abs(k.z-g.p.z)<40&&Math.hypot(k.x-g.p.x,k.z-g.p.z)<41);
   return o||null
}
export function light(o,t,g){
   const k=walkClock(o.p,t);
   if(k<walkBegin||k>=walkEnd)return [false,Math.ceil((walkBegin+period-k)%period),false];
   const n=Math.ceil(walkEnd-k);
   const onTime=n<=Math.ceil(walkEnd-o.first)&&n>=Math.ceil(walkEnd-o.last);
   return [true,n,onTime&&(!g||readyView(o,g))]
}
export function cornerAction(g){
   let o=windowNote(g);
   if(!o||g.p.air||Math.abs(g.p.speed)>5.86||g.y>1.076)return null;
   const active=g.streetVisit===o;
   if(!active&&(g.book.save.magnolias.includes(o.index)||!freeCrossing(o.p,g.time)))return null;
   const [ready,n,gold]=light(o,g.time,g);
   return {fn:'photo',key:'p',label:'玉兰街拍 · '+(ready?(gold?'头版 ':'绿灯 ')+n+' 秒':'绿灯还有 '+n+' 秒')}
}
export function visitCorner(g,i){
   const o=streetNotes[i];if(!o)return;
   g.d.openWorld('port',{...o.curb,name:o.p.name,quiet:true});
   g.streetVisit=o;
   g.arriveSquare(o);
   g.gaze(.031,4.3)
}
