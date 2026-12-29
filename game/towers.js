// World coordinates of actual spires. Distances in metres. A lit runner
// travels along the outside of the antenna, rim or parapet.
import {fit} from './county';
const raw=[
 ['明珠上球',-202,298,106.6,11.848,29,18.28,44,18.42,'别急着向前。转到江这一面，看见对岸的钟楼了吗？'],
 ['云顶旋楼',-209,204,190,18.6,34,26,41,5.63,'这里的日出，比弄堂里的第一缕光早一点。'],
 ['竹节大厦',-201,123,139.65,5.77,27,18,40,8.28,'楼身一节比一节细，像一根长到云里的春笋。'],
 ['天门大厦',-272,195,154.56,17.4,27,22,34,21.63,'穿过楼顶的风，会在夜里哼一小段歌。'],
 ['七号电台',697,205,104.25,3.56,28,17,42,23.08,'每一次经过天线，耳机里就多一声微弱的心跳。'],
 ['九曲花塔',287,-123,47.1,5.51,26,20,38,19.85,'飞过第九檐，园子里的灯像漂在茶水里。'],
 ['海角灯塔',36.3,-284.3,41.28,3.76,27,17,42,18.83,'当心灯扫过来。此刻你也是海上的一颗星。'],
 ['江湾星轮',41,697,46.77,4.52,48,44,54,18.62,'座舱里有人在招手。这一圈，我们比他们先到。'],
 ['双塔桥柱',-119.2,820,45.24,8.99,26,17,43,17.31,'驶过桥面的尾灯，从这里看像一条长长的红线。'],
 ['虹汀烟囱',240,-531,84.41,2.473,27,17,41,16.98,'红砖的缝里还有棉线。“七号”，曾经是一台织机的编号。'],
 ['金梭塔',551,-399,105.22,8.21,27,21,44,18.32,'从上面看，高架像一个没系紧的结。'],
 ['银梭塔',414,-542,88.79,8.23,27,21,42,6.061,'薄雾把塔楼拆成了两段。记得看一眼下面的车流。'],
 ['淀山湖心塔',-164.1,-1021.6,70.28,3.87,28,19,44,17.84,'每多转一圈，远处的船就换了一个位置。'],
 ['水巷白塔',302,-869,44.38,4.13,24,16,36,19.16,'台上唱到归家，台下的船灯齐齐转向码头。'],
 ['佘山塔尖',734,-888,149.63,4.82,31,20,42,6.72,'竹叶在山脚下晃动。飞得越高，越能看清山风的去向。'],
 ['花屿风轮',-409,-1492,72.63,3.17,36,32,42,18.316,'给风车也系上发带，从远方看，就知道是哪一座了。']
];
export const towers=raw.map(([name,x,z,y,rail,radius,low,high,hour,line],i)=>({
   name,x,z,y,rail,radius,low,high,hour,line,i,w:0,d:0,id:'spire'+i,
   tint:[0xff5863,0x5dfcea,0xffc442,0xaaa1ff][i%4],css:['#ff8a93','#72fce4','#ffd364','#c3b4ff'][i%4]
}));
export const tower=(k)=>towers[k];
// Keep the visible magnetic streak, the moving roller and the physical
// hook in the same place, including the four corners of flat roofs.
export function rimDistance(m,nx,nz,d){
   let r=m.rail+.24;
   if(m.w>0)r=Math.min(m.w*.5/Math.max(.0001,Math.abs(nx)),m.d*.5/Math.max(.0001,Math.abs(nz)))+.21;
   return Math.min((d||m.radius)*.78,r)
}
export function carrier(p,m,y=p.y){
   let dx=p.x-m.x,dz=p.z-m.z,d=Math.max(.003,Math.hypot(dx,dz));
   let nx=dx/d,nz=dz/d;
   const r=rimDistance(m,nx,nz,d);
   return {x:m.x+nx*r,z:m.z+nz*r,y:fit(y+35,m.y-112,m.y),nx,nz,d,r}
}
