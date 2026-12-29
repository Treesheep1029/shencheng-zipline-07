// The day-shift sign painter left one stencil at each address.
// Surface normals, dimensions and the arc length model match wallride.js.
import {acceptsWall,circumference,wallFace,wallSample} from './wallride';
const catalogue=[
 ['白鹭过江','陆家嘴南岸',-190.68,518.54,41,0,1,18.52,'bluewake','0000 0U0D U0D0','第一只白鹭落脚的地方，后来就叫做渡口。','把鸟翼画在向着江的那面。早班船出发，就能看见它。'],
 ['鲤跃月门','外滩北段',26,302,16,2,-1,19.77,'paper','0UU0 00DD U0D0','水面倒悬一扇月亮门。','脚下是月门的圆弧。到楼角记得甩出飞索，捞起一点金粉。'],
 ['十里渡船','十六铺对岸',-219.32,436.54,27,2,1,6.58,'bluewake','0U0D 0D0U D0U0','码头又亮了一盏灯。','渡轮靠岸前，将白色轮廓填上水绿和鹅黄。留一圈给朝霞。'],
 ['鲸的天线','浦东天台',-301.32,354.54,46,3,-1,21.46,'duocast','0U0D 0UD0 DU0U','天台的旧收音机收到一声鲸歌。','鲸身上有座夜间发报站。顺着鲸背起伏，把灯都接通。'],
 ['弄堂夜猫','康乐里',137.3,384.8,18,0,1,19.44,'paper','00UD 0UUD D0U0','猫的脚步，只有屋顶听得见。','最喜欢玉兰花的那只猫，把最后一笔藏进了夜里。'],
 ['第一笼','石库门北',220.8,221.3,32,2,-1,7.67,'claypot','0D0U 0DUU D00U','第一锅还没开盖，楼下已经排起了队。','跟着热气升上去，再压低身子，给小满的招牌收个金边。'],
 ['有轨旧梦','人民广场南',383.3,383.3,29,3,-1,17.62,'radio','0U0U D0DU DU0D','左右晃两下，就到了给奶奶送报的巷子。','老电车转弯的声音像两声短铃。听到第一声，就打出飞索。'],
 ['借狮点睛','江南货场',547.5,466,31,3,1,20.32,'redwheel','0UD0 DUUD DU0U','仓库里歇了一年的狮子，今晚有戏。','舞狮师傅给狮眼留了一点白。转角处借道光，让它活起来。'],
 ['春来银燕','星穹科创城',711.32,-190.54,31,0,-1,18.23,'aeroplay','0UUD DU0D UDUD','厂里生产的第一对机翼，是给一只燕子的。','银燕试飞一圈要转四道弯。小心第三圈，它飞得特别快。'],
 ['星际调频','虹口演播室',600.68,190.54,38,2,1,21.69,'duocast','0DU0 UDDU 0UDU','第七颗行星也有了本地电台。','拨动收音机的旋钮。信号一会儿钻到云顶，一会儿又落回地面。'],
 ['流光纸鸢','人民广场东',271.2,271.7,49,0,-1,19.24,'cloudride','0UDU D0DU UDDU','牵住一缕烟花，就能把风筝送到星星旁边。','红绸穿过塔楼，画出蝴蝶。最后几笔的上下落差会很大。'],
 ['月下末班车','陆家嘴云窗',-272,195,70,3,1,22.26,'speed','0U0D UDUD DUUD','灯一亮，列车就开去明天。','云窗是最后一块画布。顺着亮线踏遍四面，把这座城市收入一张票。']
];
export const inkNames=['描线','上色','点灯'];
export const muralShelves=['江的另一边','里弄烟火','云上夜行'];
export const muralJobID=i=>'paint'+i;
export const printCount=s=>catalogue.reduce((n,_,i)=>n+(s?.records?.[muralJobID(i)]?1:0),0);
export const muralPrints=catalogue.map(([name,place,x,z,y,side,dir,hour,song,pattern,quote,brief],i)=>{
   let color=[0x70efea,0xff8c4c,0xffef8a][i>>2];
   return {i,name,place,x,z,y,side,dir,hour,song,pattern:pattern.replace(/ /g,''),quote,brief,color,
     pace:10.25+.34*i,band:2.65+(i>>2)*.37,zone:Math.floor(i/4),id:muralJobID(i)}
});
export function locatePrint(near,record){
   const {x,y,z}=record;
   const block=near(x,z).find(v=>Math.abs(v.x-x)<.032&&Math.abs(v.z-z)<.032&&
      acceptsWall(v)&&(v.bottom||0)<=y-5&&v.h>=y+5);
   if(!block)throw Error('Cannot locate wall '+record.name);
   return block
}
export function sizeOf(record,b){
   const width=record.side%2?b.w:b.d;
   return Math.min(24.65,width-1.28,2*(b.h-record.y)-1.56,2*(record.y-(b.bottom||0))-1.36)
}
export const printRuns=muralPrints.map(v=>{
   const {name,place,x,y,z,dir,song}=v;
   const d=13.72,axis=[[1,0],[0,-1],[-1,0],[0,1]][v.side];
   return {id:v.id,name,place,index:v.i,hour:v.hour,music:song,kind:'mural',group:'paint',move:'air',origin:[x+axis[0]*d,y,z+axis[1]*d,Math.atan2(dir*axis[1],dir*axis[0])],
      desc:v.brief,hint:'按空格出发，按住 W / S 升降，松开回中。转角金星放大时再点空格。按 T 看示范。',brief:'上下移动接颜料，过楼角按飞索撒金粉。完成三圈，点亮整幅画。',metric:'points',
      medals:[90,74,53],reward:497+v.i*29,xp:172+v.i*13}
});
const laneOf=k=>k==='U'?1:k==='D'?-1:0;
export function printTrack(record,b){
   let {dir,side,pattern,y,band}=record;
   const length=i=>i%2?b.w:b.d;
   const perimeter=circumference(b);
   let from=wallFace(b,side,-dir*(length(side)/2-1.464));
   const offset=s=>((s-from)*dir%perimeter+perimeter)%perimeter;
   const anchor=(pos,h,d=.72)=>{
      const m=wallSample(b,from+dir*pos,dir);
      return {x:m.cx+m.nx*d,y:h,z:m.cz+m.nz*d,nx:m.nx,nz:m.nz,tx:m.tx,tz:m.tz}
   };
   let paint=[],bends=[];
   for(let i=0;i<12;i++){
      const f=(side+dir*i+16)%4,k=Math.floor(i/4),lane=laneOf(pattern[i]),height=y+lane*band;
      const pos=offset(wallFace(b,f))+k*perimeter;
      const end=pos+length(f)*.5+1.628;
      const gate={i,f,k,pos,lane,height,hit:0,at:anchor(pos,height+.916)};
      paint.push(gate);
      bends.push({i,k,pos:end,start:end-4.778,finish:end+2.97,at:anchor(end,y+3.947+lane*.827,1.34),hit:0})
   }
   return {record,b,dir,from,perimeter,paint,bends,anchor,length:perimeter*3}
}

