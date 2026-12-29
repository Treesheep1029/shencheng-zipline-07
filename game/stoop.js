import * as T from 'three';
import {bicycle} from './roadster';
import {interior,metal,oak,paper,glass,reed,light,shade,ink,ivory,rust,oldGold,tau} from './setwork';
import {paperShop} from './paperwork';
import {steam,eats,baoLogo} from './savory';
const {PI,sin,cos}=Math;
export function porchLamp(k,x,y,z,s=1,bright=true){
    const {box,at,cyl,rod,egg,ring,lamp,glow}=k;
    at(x,y,z,0,()=>{
       let r=.202*s;
       const col=bright?0xff4c27:0xffb146;
       cyl(0,.476*s,0,.422*s,.015*s,.013*s,ink);
       for(let h of [-1,1]){
          cyl(0,h*.299*s,0,.062*s,r*.623,r*.623,ink,oak,16);
          cyl(0,h*.266*s,0,.015*s,r*.758,r*.758,oldGold,light,16)
       }
       egg(0,0,0,r,.329*s,r,col,light,0,0,0,1.91);
       for(let i=-4;i<=4;i++){
          let a=i*.199;
          cyl(0,.327*s*sin(a),0,.022*s,r*cos(a),r*cos(a),bright?0xbc2319:0xad5034,light,16,1.35)
       }
       cyl(0,-.347*s,0,.133*s,.019*s,.008*s,ink);
       cyl(0,-.456*s,0,.157*s,.037*s,.014*s,0xff7539,light)
    })
}
export function shopfront(scene,solids,add,runtime){
 const out=new T.Group();scene.add(out);
 const k=interior(out,0xfda05e),print=paperShop(k),food=eats(k);
 const {at,box,cyl,ring,egg,glow,rod,lamp,dark,r}=k,{board,sign}=print;
 const x=108.7,z=230.8;
 const lacquer=0x742722,wood=0xa95a38,jade=0x165456;
 at(x,.094,z,0,()=>{
    // A deep counter punching through the facade of Kang Le Lane.
    box(0,1.71,.56,4.816,3.426,.121,0x4e2829);
    box(0,1.691,.711,4.55,1.876,.174,0x994b31,oak);
    box(0,1.75,.821,4.09,1.268,.10,0xff9c37,light);
    for(let i=0;i<14;i++)box((i-6.5)*.316,1.81,.905,.034,1.361,.061,0x4b231a,oak);
    for(let i=0;i<6;i++)box(0,1.219+i*.243,.91,4.218,.034,.045,0x612315,oak);
    for(let s of [-1,1]){
       box(s*2.306,1.536,.922,.162,3.05,.561,lacquer,oak);
       box(s*2.306,.291,.917,.237,.591,.61,ink);
       box(s*2.306,.541,.92,.248,.043,.617,oldGold,metal);
       box(s*1.761,1.657,.938,.565,1.337,.11,jade,oak);
       for(let j=0;j<3;j++)board(s*1.761,2.04-j*.397,1.001,.351,.358,(s>0?'鲜虾煎':'鲜肉煎')[j],jade,ivory,0,0,0,1.21,'',2,128);
       box(s*4.394,1.56,.651,1.97,2.92,.121,0x6d3323,oak);
       for(let n=-1;n<=1;n+=2){
          const u=s*4.394+n*.461;
          box(u,1.817,.751,.818,1.962,.05,0xff9a50,light);
          for(let j=0;j<4;j++)box(u+(j-1.5)*.179,1.821,.784,.031,1.99,.07,0x702e23,oak);
          for(let j=0;j<7;j++)box(u,1.003+j*.296,.784,.859,.034,.072,0x702e23,oak);
          box(u-n*.296,1.211,.851,.041,.34,.048,oldGold,metal);
          board(u,2.601,.845,.884,.656,n===-1?'小':'满',0xc73426,ivory,0,0,.015,1.1,'',2,158)
       }
       porchLamp(k,2.393*s,2.197,1.715,1.02);
       lamp(1.709*s,2.263,1.477,2.96,0xff8856,1.32)
    }
    box(0,3.523,.723,4.718,1.157,.361,0x3c1919,oak);
    box(0,3.522,.873,4.593,1.119,.073,0xe9b053,metal);
    sign(0,3.553,.926,4.474,1.032,(p,w,h)=>baoLogo(p,w,h),0,0,0,1.41,1024);
    for(let i=0;i<19;i++){
        let u=(i-9)*.296;
        const hue=i%2?0xffd491:0xc54929;
        box(u,2.928,1.157,.297,.074,1.672,hue,0,0,.229);
        box(u,2.617,1.979,.297,.228,.063,hue);
        egg(u,2.505,1.979,.148,.068,.039,hue)
    }
    glow(0,2.759,1.726,4.739,.057,.079,0xffd575,3.57);
    box(0,.477,1.179,4.62,.958,.869,jade,reed);
    box(0,.949,1.251,4.973,.156,1.079,wood,oak);
    box(0,.817,1.615,4.594,.043,.036,0xb5a469,metal);
    board(0,.485,1.627,2.842,.409,'康 乐 里  ·  取 餐 窗',0x124043,ivory,0,0,0,1);
    for(let i=0;i<3;i++)for(let j=0;j<3-i;j++)food.bamboo(-1.79+i*.444,1.028+j*.089,1.354,.211,i!==1,0);
    for(let j=0;j<2;j++)food.bamboo(.37+j*.444,1.028,1.344,.206,false,j);
    steam(k,-1.38,1.294,1.409,.44,.764,.78);
    steam(k,.428,1.149,1.43,.45,.721,.522,2.89);
    food.teapot(1.75,1.031,1.345,.177,0x8c2027);
    board(-.27,1.283,1.427,.457,.397,'营业中',0xa32826,ivory,0,-.2,0,1.24,'',2,178);
    box(-.27,1.164,1.382,.434,.264,.055,lacquer,oak,0,-.2);
    for(let s of [-1,1]){
       let u=s*2.723;
       dark(u,1.325,.535,.474,.734,.029);
       cyl(u,.241,1.325,.482,.183,.251,jade,0,14);
       ring(u,.452,1.325,.245,.027,oldGold,metal,0,PI*.5);
       for(let i=0;i<19;i++){
          let a=i*2.413,xx=u+.175*sin(a),zz=1.338+.165*cos(a);
          egg(xx,.52+r()*.31,zz,.117,.253,.098,i%2?0x72ad4a:0x18804a,0,a,.69)
       }
    }
    lamp(.024,1.722,1.789,3.3,0xffdf97,1.32)
 });
 const waiting=bicycle(out);
 waiting.root.position.set(x+4.312,.104,z+1.89);
 waiting.root.rotation.set(0,-1.595,-.142,'YXZ');
 k.finish();add(out,x,z,191);runtime.push({x,z,fn:t=>{if(out.visible)k.frame(t,0)}});
 for(let [u,v,w,d,h,bottom] of [[0,1.08,4.98,1.59,1.23,0],[0,.65,4.78,.85,3.82,0],[0,1.2,5.74,1.634,3.298,2.628],[-4.4,.41,2.11,.9,3.244,0],[4.4,.41,2.1,.9,3.244,0],[-2.72,1.32,.48,.48,.596,0],[2.72,1.32,.48,.48,.596,0]])solids.push({x:x+u,z:z+v,w,d,h,bottom,detail:true})
}
