// 永安菜场 sits in the four slots inside the shikumen block. The street
// outside belongs to line 17. Distances here are metres in its world.
const {PI,sin,cos}=Math;
export const bazaar07={x:122.26,z:531.723,y:.118};
export const lanes07=[
  ['向阳弄','青菜鲜果','从永安菜场站下车，往红砖弄堂里走。',122,507.47,PI,9.6,0x086d5c],
  ['早饭弄','早点出笼','闻着芝麻香，往钟楼的方向。',97.51,531.5,-PI/2,10.6,0xbd4229],
  ['水巷','江鲜小菜','摊边的竹筐还带着江水。',148.43,532.5,PI/2,12.6,0x1d5275],
  ['南后门','日用杂货','从酱园往外走就是高架桥。',122.5,558.46,0,12.6,0x893331]
].map(([label,topic,tip,x,z,a,w,color],i)=>({i,label,topic,tip,x,z,a,w,color}));
export const cane=0xffd485,milk=0xffecc5;
const list=[
 // shop, proprietor, calls, display and cloth, position and orientation, style of canopy
 ['小田菜摊','小田','青菜带露水，今早刚摘的！','鸡毛菜　小葱　青椒',0x007e61,0xffda83,117.21,511.74,1,0],
 ['阿珠水果行','阿珠','蜜橘剥一瓣，小心汁水呀。','蜜橘　苹果　香梨',0xd44928,0xffe4a9,126.79,511.73,-1,1],
 ['三鲜蔬菜','春伯','番茄红透了，炒蛋最灵。','番茄　萝卜　茄子',0x346e85,0xffd771,117.21,521.09,1,1],
 ['玉兰花室','玉兰姐','侬来啦，今天栀子开得正好。','白兰花　栀子　玫瑰',0xa53e55,0xffcab2,126.79,521.14,-1,2],
 ['四季豆浆','小金','甜的盛小碗，咸的大碗多放虾皮。','豆浆　油条　豆花',0xc65328,0xffcb51,111.21,526.21,0,1],
 ['大饼粢饭','小贺','大饼刚贴好，粢饭还烫手。','大饼　粢饭　粢饭糕',0x80343a,0xffd091,111.46,536.79,2,0],
 ['桂香斋','阿琴','条头糕撒点桂花糖，拿稳了。','条头糕　双酿团　松糕',0x15726e,0xffb897,102.13,526.21,0,2],
 ['一笼春','笙哥','这笼就好，先拿碟醋。','小笼　烧卖　蒸饺',0xbb382b,0xffe295,102.09,536.79,2,3],
 ['小东水产','阿东','黄鱼看眼睛，虾看它跳不跳。','黄鱼　河虾　带鱼',0x154d6d,0x89d5d5,133.36,526.21,0,3],
 ['福记豆制品','小福','豆腐轻一点，放在最上头。','豆腐　百叶　油面筋',0x327372,0xffd292,133.38,538.79,2,0],
 ['顺风禽蛋行','小六','鸡蛋我拿草垫好，不怕磕。','鸡蛋　鸭蛋　鹌鹑蛋',0xd98025,0xffefb5,143.17,526.21,0,1],
 ['水乡八鲜','阿莲','菱角是早上划着小船摘的。','茭白　莲藕　菱角',0x156258,0xf8d89c,143.49,538.79,2,2],
 ['南货铺','桂姨','糯米晒得干，煮出来又香又软。','糯米　赤豆　桂花糖',0x963632,0xffc447,116.21,543.39,1,0],
 ['万家酱园','老殷','一筷子甜酱瓜，能下两碗粥。','甜酱瓜　榨菜　葱油',0x283965,0xdb9e62,128.79,543.5,-1,3],
 ['兰兰面铺','兰兰','银丝细面，撩起来就能吃。','阳春面　馄饨皮　年糕',0xbd372b,0xffefa8,116.21,553.62,1,1],
 ['竹里间','朱师傅','新编的篮子，塞得下一整个春天。','菜篮　蒲扇　小竹椅',0x0c685d,0xf9c06a,128.79,553.61,-1,2]
];
export const pos07=(v,u,d,h=.131)=>({x:v.x+v.c*u+v.s*d,z:v.z-v.s*u+v.c*d,y:h,a:-v.a});
export const morningStalls=list.map(([name,host,call,sale,color,trim,x,z,r,style],id)=>{
   const a=r*PI*.5,c=Math.round(cos(a)),s=Math.round(sin(a));
   let stall={x,z,a,c,s,name,host,call,sale,color,trim,style,id,lane:id>>2,items:sale.split('　'),left:id%3===2?-1:1};
   stall.person=pos07(stall,-stall.left*1.047,1.155);
   stall.spot=pos07(stall,-.428*stall.left,3.528);
   return stall
});
export const marketEntrance={x:121.985,z:501.109,y:.149,a:PI,name:'永安菜场 · 向阳弄'};
export const nearMarket=(x,z,margin=0)=>Math.abs(x-123)<26.52+margin&&Math.abs(z-533)<26.4+margin;
export const tag07=id=>(id<9?'0':'')+(id+1);

// A line through the four arcade entrances. Guides below the hanging
// lanterns should not point straight through the surrounding apartments.
export function aisle07(p){
   const {x,z}=p;
   if(x>=117.3&&x<=126.69&&z>=526.23&&z<536.811)return 4;
   if(z<526.26&&z>496.9&&x>117.11&&x<126.931)return 0;
   if(z>=536.71&&z<566.97&&x>=116.141&&x<=128.85)return 3;
   if(x<117.36&&x>=86.9&&z>=526.2&&z<=536.859)return 1;
   if(x>=126.669&&x<158&&z>=526.2&&z<=538.868)return 2;
   return -1
}
export function aisleRoute(p,q){
    let from=aisle07(p),to=q.index>>2;
    if(from===4||from===to||p.y>2.1||from===0&&to===3||from===3&&to===0||from===1&&to===2||from===2&&to===1)return [p,q];
    if(from<0)return [p,marketEntrance,bazaar07,q];
    const target={x:to===0||to===3?q.x:bazaar07.x,z:to===1||to===2?q.z:bazaar07.z};
    return [p,target,q]
}
