// The flight book, helisurface, winch, chart and arrival solver share this
// reference point. Heights are wheel contact heights in metres.
export const fields=[
 ['云帆空港','三号坪',-205,5.531,-41,1.982,0xff7954,'晚班的机务总会把第一盏灯留给归航的人。'],
 ['陆家嘴','云端之门',-272,155.896,195,1.195,0x62d8fe,'一扇悬在天空的门。往东看，江面正托着半座城。'],
 ['外滩','报时台',56,30.127,302,-1.27,0xffc046,'海关钟声越过黄浦江，吹散顶楼一排白衬衫。'],
 ['浦江片场','银幕背面',-217.7,6.915,769,.482,0xf080ea,'电影散场，屋顶的风还在一格一格放着。'],
 ['世博江湾','红馆西翼',189.41,39.676,681.41,-.419,0xff5658,'水上游船在转弯，像红包里露出的银色鱼尾。'],
 ['临港赛道','白线终点',520,13.19,764,.142,0xff903b,'收车铃响后，最后一台车的灯光会停在这里。'],
 ['虹口夜街','七号天台',615,13.19,354,-1.31,0xee64c8,'过午夜还有一扇亮着的窗，里头是一整架模型。'],
 ['北外滩','灯塔北堤',25.82,.268,-307.66,-2.856,0x62efd1,'最后一班渡轮经过时，这里会飘来咸柠檬汽水的香气。'],
 ['虹汀里','集装箱广场',-269.6,.364,-535.71,1.099,0xf79648,'每一排风化的箱号，都是另一座城市的门牌。'],
 ['花屿风场','彩虹岸',-387.2,.819,-1175.6,1.05,0xff7a91,'第一阵花香越过风塔，旋翼的影子在脚下画圈。'],
 ['淀山湖','芦苇北岸',-5.6,.399,-1305.2,2.993,0x5ceabe,'降低转速，听风从一排芦苇上面轻轻掠过去。'],
 ['佘山竹海','林道入口',616.61,.427,-570.8,.462,0xa6e568,'竹林尽头有条盘山小路。傍晚，骑车的人会来找晚霞。'],
 ['星河天文台','松林观测站',764.8,122.77,-1366.4,-2.804,0xbfb0fd,'贴着云层的观测站，今夜的灯亮给所有看星星的人。'],
 ['云帆空港','零七跑道',-287,.19,-119.08,0,0x77eaff,'从这里加速升空。机轮离地后，俯瞰整条机场灯带。']
].map(([district,name,x,y,z,a,color,copy],i)=>({x,y,z,a,i,color,name,district,copy,code:i===13?'RW07':'H'+String(i+1).padStart(2,'0'),ground:i>6,r:i===0?12.6:i===13?8.85:8.04}));
export const runway=fields[13];
export const flightPins=fields.map(f=>({
    ...f,id:'hangar'+f.i,kind:'hangar',hangar:true,onlyMap:true,detail:true,tag:'飞行',label:f.name,sub:f.code+' · '+f.district,title:f.code+' · '+f.name,
    desc:f.copy,tone:'#'+f.color.toString(16).padStart(6,'0')
}));
export const nearPort=(p,r=Infinity,maxHeight=Infinity)=>{
 let best=null,m=r;
 for(let q of fields){
    let d=Math.hypot(q.x-p.x,q.z-p.z);
    if(d<m&&Math.abs((p.y||0)-q.y)<maxHeight){best=q;m=d}
 }
 return best
};
export function strip(x,z){
 return Math.abs(x+287)<15.95&&z>=-271&&z<=-56
}
