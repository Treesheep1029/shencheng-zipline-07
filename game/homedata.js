import {indoorWalk} from './carpet.js';
const {abs}=Math;
const grade=(n,high,def=0)=>Number.isInteger(n)&&n>=0&&n<=high?n:def;
// All layouts are saved in quarter metres, with a right-angle rotation and a finish.
export const schemes=[
 ['杏仁拿铁',0xffdaaa,0x824a3a,0xd99962,0x35656a,0xffaf6a,0xe17250],
 ['青瓷雨巷',0xb7d7cb,0x463844,0xad725b,0x154c5d,0x65ded1,0x2c7490],
 ['樱桃汽水',0xffbfd3,0x783f55,0xc5785f,0x89365a,0xff7f9b,0xe4555a],
 ['深海放映',0x4d637d,0x352e4a,0x754156,0x213454,0x69b9ff,0x465090],
 ['半山松影',0xe7eeb7,0x61453a,0xb8895a,0x3c6246,0xffc773,0x94ad47],
 ['梧桐金秋',0xeeb779,0x4a2931,0xb75540,0x802e38,0xff8256,0xffb540]
];
export const swatches=[0x3a898c,0xf6d2a6,0xf08454,0x90506c,0x4a6cb2,0x637544,0xd95157,0x372f56,0xddac56,0xf6a5ad];
export const gift=[
 ['在地毯上打滚','免费入住'],['窗边的纸箱','和任意一只猫交朋友'],['骑士的靠枕','邀请两只街猫来家里'],['日落观测员','在江边收录三张地标照片'],
 ['听风的耳朵','收集五盘磁带'],['纸鸢的秘密','完成三幅节气作品'],['夜里也开花','三只猫达到知心'],['阁楼的灯火','逗猫挑战达到 1500 分']
];
export const palNames=['初见','熟悉','信赖','知心','家人'];
export const bondSteps=[0,12,30,60,100];
export const bondLevel=v=>bondSteps.reduce((a,n)=>a+(v>=n),-1);
export const warm=s=>s.home.bonds.filter(x=>x>=60).length;
export const readyItem=(s,k)=>!k||[true,s.home.bonds.some(x=>x>=12),s.home.invited.filter(i=>i!==14).length>=2,
  s.photos.length>=3,s.tapes.length>=5,s.folio.filter(Boolean).length>=3,warm(s)>=3,s.home.chase.some(x=>x>=1500)][k];
export const contents=[
 ['懒人沙发',2.32,1.04,1.08,[-13,0,1,0]],
 ['云朵床',1.93,2.21,1.14,[-13,11,2,1]],
 ['圆几与烤茶',1.04,1.04,.66,[-7,0,1,2]],
 ['猫咪的城堡',1.04,1.12,1.84,[15,-7,3,8]],
 ['躺椅',1.04,1.1,1.05,[14,1,3,2]],
 ['留声机',.94,.7,1.45,[11,14,2,6]],
 ['落日长灯',.64,.64,1.94,[-18,-7,0,8]],
 ['龟背竹',.82,.82,1.57,[20,-7,0,0]],
 ['瓦松矮柜',1.48,.62,1.09,[7,7,0,7]],
 ['小鱼地毯',3.46,3.32,.016,[-9,0,0,6],0,true],
 ['水波地毯',2.37,2.47,.016,[12,-3,0,4],0,true],
 ['坐垫',.73,.71,.27,null],
 ['橘子盆栽',.86,.86,1.36,null],
 ['布偶兔',.71,.71,.96,null],
 ['晨读书桌',1.52,.81,1.18,null],
 ['纸箱屋',.89,.74,.91,null,1],
 ['猫爪软椅',1.09,.99,1.16,null,2],
 ['小小明珠塔',.81,.81,2.14,null,3],
 ['电吉他',.86,.55,1.38,null,4],
 ['纸鸢灯',1.18,.74,1.93,null,5],
 ['花灯树',1.41,1.26,2.23,null,6],
 ['月亮秋千',1.47,1.35,2.16,null,7]
].map(([name,w,d,h,init,gate=0,mat=false],id)=>({name,w,d,h,init,gate,mat,id}));
const dims=(w,d,x,z,h=2,id=-1)=>({x0:x-w*.5,x1:x+w*.5,z0:z-d*.5,z1:z+d*.5,h,id});
export const fixedWalls=[
   dims(.78,6.89,-5.38,.71,2.67),dims(.73,4.43,5.41,1.195,2.62),
   dims(.74,.8,-5.26,-3.54,1.44),dims(.74,.8,5.26,-3.54,1.44),
   dims(4.07,.23,-3.77,-2.83,3.6),dims(4.07,.23,3.77,-2.83,3.6),
   dims(4.29,.38,-.08,4.06,1)
];
export const bounds=(id,row)=>{
   let {w,d,h}=contents[id],[a,b,r]=row;
   return dims(r%2?d:w,r%2?w:d,a*.25,b*.25,h,id)
};
export const walls=rows=>fixedWalls.concat(rows.flatMap((row,i)=>row&&!contents[i].mat?[bounds(i,row)]:[]));
function overlap(b,t,gap=.022){return b.x0<t.x1+gap&&b.x1>t.x0-gap&&b.z0<t.z1+gap&&b.z1>t.z0-gap}
export function roomOK(rows,id,row,access=true){
   if(!row)return '';
   let b=bounds(id,row),mat=contents[id].mat;
   if(b.x0< -5.57||b.x1>5.57||b.z0< -2.669||b.z1>4.03)return '请放在室内';
   if(fixedWalls.some(q=>overlap(b,q)))return '碰到墙柜了';
   if(!mat&&[dims(1.18,1.2,0,1.32),dims(2,1.04,0,-2.35),dims(1.1,.89,4.07,3.66)].some(q=>overlap(b,q)))return '给过道留一点空间';
   for(let j=0;j<rows.length;j++)if(rows[j]&&j!==id&&contents[j].mat===mat&&overlap(b,bounds(j,rows[j])))return '和「'+contents[j].name+'」叠在一起';
   if(!mat&&access){
      const use=rows.slice();use[id]=row;
      let nav=indoorWalk(walls(use));
      if([[0,-3.4],[0,3.41],[4.07,3.63]].some(([x,z])=>!nav.path(0,1.32,x,z).length))return '请留一条路通向门口和阳台'
   }
   return ''
}
export const defaultRoom=()=>contents.map(v=>v.init?.slice()||null);
export function homeSave(s,q){
   let source=q&&typeof q==='object'?q:{};
   const array=(key,n,m,f=0)=>Array.from({length:n},(_,i)=>grade(source[key]?.[i],m,f));
   const accept=i=>Number.isInteger(i)&&(i===14||s?.cats?.includes(i));
   const getIds=k=>Array.isArray(source[k])?[...new Set(source[k].slice(0,20).filter(accept))]:[];
   let h={visits:grade(source.visits,1e7),wall:grade(source.wall,schemes.length-1),
        bonds:array('bonds',15,100),chase:array('chase',15,1e6),collars:array('collars',15,9),awards:array('awards',15,15),
        invited:getIds('invited'),mates:getIds('mates').slice(0,3),
        prints:[-2,-3,-4],layout:defaultRoom(),hour:grade(source.hour,7),season:grade(source.season,4),pictures:grade(source.pictures,1e7)};
   if(!h.mates.length)h.mates=[14];
   h.invited=[...new Set([...h.invited,...h.mates])];
   for(let i=0;i<3;i++){
      let a=source.prints?.[i];
      if(Number.isInteger(a)&&(a<=-1&&a>=-8||a>=0&&a<14&&s?.photos?.includes(a)||a>=14&&a<38&&s?.folio?.[a-14]||a>=38&&a<50&&s?.aerialShots?.includes(a-38)||a>=50&&a<59&&s?.magnolias?.includes(a-50)))h.prints[i]=a
   }
   if(Array.isArray(source.layout)){
       let layout=contents.map(()=>null);
       for(let {id,gate} of contents){
          let row=source.layout[id];
          if(row===undefined)row=contents[id].init;
          if(!Array.isArray(row)||row.length!==4||!row.every(Number.isInteger)||abs(row[0])>23||abs(row[1])>17||row[2]<0||row[2]>3||row[3]<0||row[3]>=swatches.length)continue;
          if(gate&&(!s||!readyItem({...s,home:h},gate)))continue;
          if(!roomOK(layout,id,row))layout[id]=row.slice()
       }
       h.layout=layout
   }
   return h
}
export const previewHour=[18.43,21.4,5.97,10.5,14.76,17.8,19.6,23.64];
export const homeLight=['燃橙晚霞','明月江面','天色将晓','窗前日光','午后晴空','梧桐金影','蓝调时分','夜半听雨'];
export const floorTitle=['跟随城市','春 · 落樱','夏 · 青风','秋 · 金穗','冬 · 飘雪'];
