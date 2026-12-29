// Wardrobe recipes are plain versioned save data. Both leads can keep their
// own cut, dye, headpiece and bag, even while sharing one glider.
export const collections=[
 ['夜班工装','外滩速递','双层防风夹克，肩带上留着第一天值班时别的号码。',0,0,0xff4536,0xffc144,0x48fff0,0x271d43],
 ['云上邮差','龙华机场','羊羔绒领、黄铜风镜。旧航线的邮戳缝在背上。',1,1,0xb8582e,0xffc75e,0x7eeeff,0x203451],
 ['玉兰行','豫园花朝','斜襟绣玉兰，半幅长衫随风展开，腰侧垂着一枚玉扣。',2,0,0xf8f1e5,0xeeaa46,0x95f6dd,0x086863],
 ['浦江夜雨','陆家嘴','涂层雨披收进高领，袖口亮起潮汐信号。',3,3,0x1279aa,0xed82fa,0x64fff8,0x191638],
 ['北外滩号','吴淞口','白色水兵领，藏青细条纹，水手结系在胸前。',4,0,0xe2f2ff,0xf45242,0x39e2ff,0x173769],
 ['老电影','武康路','格纹风衣、铜扣和软呢帽。藏在相机里的半卷胶片还没冲洗。',5,2,0xce8d57,0xfbc053,0x91e7d9,0x432737],
 ['小武生','大世界','花靠、护肩和一对长翎，把戏台的锣鼓带上天台。',6,0,0xd72839,0xffc13a,0x60f4e8,0x142759],
 ['弄堂联队','虹口球场','棒球外套配高帮球鞋，左胸绣着七号队标。',7,4,0x295acc,0xffae37,0xff607c,0x131f42],
 ['逐星机动','临港新城','陶瓷甲片沿脊柱排列。肩部和小腿的冷却槽透出青光。',8,5,0xdbecff,0xff713c,0x18ffff,0x221c46]
].map(([name,source,desc,hat,bag,...dye],id)=>({id,name,source,desc,hat,bag,dye}));
export const hats=['不佩戴','黄铜风镜','玉兰簪','折光镜','水兵帽','软呢帽','双雉翎','棒球帽','星弧天线','猫耳耳机','竹编笠','小圆镜'];
export const bags=['不佩戴','航空邮包','胶片机','荧光雨袋','街巷球包','双星喷口','橘猫背包','蒲扇','留声机'];
export const hair=[
 ['原发色'],['栗子糖',0x8e321d],['月下银',0xe0dcef],['鸢尾紫',0x8e56d3],
 ['薄荷绿',0x22b898],['晚樱粉',0xff8eaa],['墨蓝',0x163662],['琉璃金',0xf1a234],['炭黑',0x1c1829],['火鹤',0xcf294a]
];
export const clothDyes=[
 ['原配'],['随飞翼'],
 ['薄荷糖',0x15ab97,0xffed87,0xd7ffff,0x102e4c],
 ['黑芝麻',0x171626,0xc5c7eb,0xe42548,0x272943],
 ['红丝绒',0xc61c2b,0xffb935,0xffede5,0x331b3c],
 ['海盐',0xfff6eb,0x2d80ed,0x8dffff,0x16386c],
 ['蓝时刻',0x272496,0xfea95e,0x72f7ff,0x121431],
 ['梅子',0x8f1c54,0x99eee5,0xf4cba6,0x241942],
 ['紫藤',0x966de2,0xffd683,0xeea8ff,0x161949],
 ['雪松',0x286348,0xf8ce76,0xbffe7c,0x0c293c],
 ['小黄鱼',0xffa016,0x96fcff,0xff546c,0x1d2547],
 ['千禧',0xff719e,0xe2fffa,0x55ffe7,0x3a2268],
 ['苏木',0x7f351f,0xe2ad6c,0xf5ffe8,0x262133],
 ['雨燕',0x496994,0x17203c,0xff783a,0xdecbb7]
];
export const dyes=['主色','镶边','亮色','底色'];
export const swatches=[
 0xfff4e1,0xe4f0ff,0x9bb8c2,0x6a6a84,0x43496a,0x201c37,0x141429,0x080916,
 0xffe48a,0xffbc3e,0xfb741c,0xe34723,0xa5341c,0x6b3928,0xc89561,0x954e32,
 0xf88a9b,0xff5682,0xdb2032,0x941c49,0x9c248c,0x6a338d,0x372254,0x5d3a51,
 0xb4fff6,0x29ecf8,0x39b4ef,0x1556bf,0x182483,0x282570,0x6d6bee,0xbc99f4,
 0xe1ffa3,0x86e75f,0x33c993,0x059889,0x166249,0x195558,0x132a34,0x063f74
];
const index=(x,list)=>Number.isInteger(x)&&x>=0&&x<list.length?x:0;
const dye=n=>Number.isInteger(n)&&n>=0&&n<16777216?n:-1;
export const inkCSS=n=>'#'+(n>>>0).toString(16).padStart(6,'0').slice(-6);
export const orange=['夜航主播',0xfb771f,0xffc54a,0x4ffee2,0x202040];
export function outfit(code){
   const c=collections[index(code?.id,collections)];
   return {
      id:c.id,hat:code?.hat==null?c.hat:index(code.hat,hats),
      bag:code?.bag==null?c.bag:index(code.bag,bags),
      tone:index(code?.tone,clothDyes),hair:index(code?.hair,hair),
      scarf:code?.scarf!==false,ink:dyes.map((_,i)=>dye(code?.ink?.[i]))
   }
}
export function dresser(data){
   return {
      worn:[0,1].map(i=>outfit(data?.worn?.[i])),
      saved:[0,1].map(i=>Array.from({length:6},(_,k)=>data?.saved?.[i]?.[k]?outfit(data.saved[i][k]):null)),
      opened:data?.opened===true
   }
}
export function suitKey(c){
   return [c.id,c.hat,c.bag,c.tone,c.hair,+c.scarf,...c.ink].join('.')
}
export function palette(code,lead,base){
   const c=collections[code.id];
   let theme=base||['焰尾燕',...collections[0].dye];
   if(lead&&code.tone===0&&theme[0]==='焰尾燕')theme=orange;
   const block=code.tone>1?clothDyes[code.tone]:code.tone===0&&code.id?[c.name,...c.dye]:theme;
   return [block[0],...code.ink.map((x,j)=>x<0?block[j+1]:x)]
}
