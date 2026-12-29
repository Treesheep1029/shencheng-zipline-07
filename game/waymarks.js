import * as T from 'three';
import {lit} from './scenery';
import {style} from './look';
import {basis} from './waterside';
const signs=[
 ['绣溪口','XIUXIKOU'],['云茶院','CLOUD TEA'],['望湖竹台','BAMBOO TERRACE'],['星河天文台','STAR RIDGE'],
 ['水巷线','CANAL LINE'],['白塔线','PAGODA LINE'],['摘星线','SUMMIT LINE'],['云间索道','SHESHAN ROPEWAY'],
 ['佘山','S H E S H A N'],['望湖塔','WANGHU PAGODA'],['飞泉亭','FEIQUAN'],['听竹','BAMBOO GROVE'],
 ['沪西观象台','QINGXI OBSERVATORY'],['流星雨预报','METEOR WATCH'],['太阳馆','SOLAR DOME'],['追光者','LIGHT CHASERS'],
 ['浮玉岛','JADE ISLAND'],['白鹭码头','HERON PIER'],['淀山湖','DIANSHAN LAKE'],['苇塘','REED BANK'],
 ['青西小站','QINGXI STATION'],['花屿风场','BLOSSOM WIND FARM'],['海棠湾','BEGONIA BAY'],['稻香驿','RICE TERRACES'],
 ['虹汀纱厂','HONGTING MILL'],['七号机库','HANGAR 07'],['棉纺仓','COTTON WORKS'],['长风桥','CHANGFENG'],
 ['夕阳音乐社','SUNSET RECORDS'],['桥下剧场','BRIDGE THEATRE'],['灯塔码头','LIGHTHOUSE'],['纱厂艺术馆','MILL MUSEUM'],
 ['町口面馆','NOODLE SHOP'],['雨街便利','SWEET RAIN'],['海棠车行','HAITANG AUTO'],['小七邮局','SHEN POST'],
 ['青稞农场','GRAIN FARM'],['童年汽水厂','SODA WORKS'],['小满茶室','TEA HOUSE'],['拾穗餐厅','HARVEST'],
 ['临水书店','LAKE BOOKS'],['月兔航站','MOON BUNNY'],['云雀号','SKYLARK'],['飞燕驿站','SWIFT EXPRESS'],
 ['茶醒钟','FIRST LEAF'],['听竹钟','BAMBOO BELL'],['金泽车站','JINZE DEPOT'],['浮玉钟','JADE ISLAND'],
 ['朱家角','ZHUJIAJIAO'],['徐浦大街','XUPU AVE'],['灯会游园','LANTERN FAIR'],['西峰环线','WEST LOOP'],
 ['绣溪路','XIUXI RD'],['丰收大道','HARVEST AVE'],['星山路','XINGSHAN RD'],['九曲弯道','MOUNTAIN PASS'],
 ['竹海公路','BAMBOO RD'],['云梯道','SKY TRAIL'],['上山','ASCENT'],['下山','DESCENT'],
 ['拾穗钟','GOLDEN GRAIN'],['海棠钟','BEGONIA'],['茶山','TEA HILL'],['七号电台','RADIO SEVEN'],
 ['双虹高架','TWIN HELIX'],['高架东环','EAST SPIRAL'],['高架西环','WEST SPIRAL'],['街道出口','STREET EXIT'],
 ['银梭大厦','SHUTTLE'],['金梭广场','SPINDLE'],['电车博物馆','TRAMWAY'],['星火车库','SPARK GARAGE'],
 ['纺织仓','SPINNERS WHARF'],['高架入口','BRIDGE ENTRY'],['虹汀里','HONGTING'],['长风码头','CHANGFENG'],
 ['七号汽修','GARAGE 07'],['向阳市场','SUNNY MARKET'],['光速车行','LIGHT SPEED'],['南洋公寓','NANYANG']
];
const height=Math.ceil(signs.length/4)*128;
const bg=['#18506a','#ac3e2b','#286450','#1c2c59','#962d24','#714a19','#11486b','#196457'];
let plateMaterial;
export function signPaint(){
   if(plateMaterial)return plateMaterial;
   let canvas=document.createElement('canvas');canvas.width=2048;canvas.height=height;
   const g=canvas.getContext('2d');
   const face='"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
   const song='"STKaiti","Kaiti SC","KaiTi","Noto Serif SC","PingFang SC",serif';
   for(let [i,[title,sub]] of signs.entries()){
      g.save();g.translate(i%4*512,Math.floor(i/4)*128);
      let bell=[44,45,47,60,61].includes(i),retro=i>=8&&i<20||i===38||bell;
      const tint=bell?'#643328':i>=64?(i&1?'#205581':'#b83c29'):i>=48?'#175447':bg[i%bg.length];
      g.fillStyle=i>=4&&i<=6?'#fbefe3':tint;g.fillRect(0,0,512,128);
      const color=i>=4&&i<=6?tint:retro?'#ffd9a2':'#faf8e9';
      g.fillStyle=g.strokeStyle=color;
      g.lineWidth=3;g.strokeRect(8,8,496,112);
      if(retro){
         g.lineWidth=1;g.strokeRect(14,14,484,100);
         for(let j of [18,494])for(let t of [18,110]){g.beginPath();g.arc(j,t,6,0,Math.PI*2);g.fill()}
      }
      let cnt=i<8?68:0;
      g.textAlign='center';g.textBaseline='middle';
      if(i<8){
         g.fillStyle=color;
         g.beginPath();g.arc(67,64,39,0,Math.PI*2);g.fill();
         g.fillStyle=i>=4&&i<=6?'#fbefe3':tint;g.font='italic 900 52px Arial';
         g.fillText(i<4?'0'+(i+1):'ABC7'[i-4],65,66,58)
      }
      g.fillStyle=color;
      g.font='900 '+(retro?72:66)+'px '+(retro?song:face);
      let text=title.length<=3?Array.from(title).join(' '):title;
      g.fillText(text,256+cnt*.6,52,416-cnt);
      g.font='bold 22px Arial';g.fillText(sub.split('').join(' '),256+cnt*.58,99,422-cnt);
      g.restore()
   }
   let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   let mat=lit.clone();mat.map=map;
   plateMaterial=style(mat,'inkboard');return plateMaterial
}
export function plate(k,a,b,c,d,id,tint=0xffffff){
   let u=(id%4*512+3)/2048,v=1-(Math.floor(id/4)*128+125)/height;
   let s=u+506/2048,t=v+122/height;
   (k.uv??=[]).push(u,v,s,v,s,t,u,t);
   k.face(a,b,c,d,tint)
}
export function tablet(art,id,x,y,z,w,h,angle=0,fill=0x33343c){
   const o=basis(x,z,angle),k=art.layer(x,z,'signpost',313);
   if(fill)o.cuboid(art.layer(x,z,'stone',302),0,y,-.082,w+.085,h+.068,.136,fill);
   plate(k,o.xyz(-w/2,y-h/2,0),o.xyz(w/2,y-h/2,0),o.xyz(w/2,y+h/2,0),o.xyz(-w/2,y+h/2,0),id)
}
