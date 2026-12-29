import {Batch,random} from './scenery';
import {makeBlock} from './city';
import {mat} from './atelier';
import {basis} from './waterside';
import {spinning,courtyard,slate,plaster,pearl,teal,dark,gold,azure,ore,tile} from './spinning';
import {barrel,runway,takeoff} from './barrelroof';
import {beam,tau} from './tillage';
import {avenueTrees,flowerbed,seating,nightFair} from './spindle';
import {barrow,pennants} from './threshing';
import {disk,hoop,post} from './veranda';
import {tablet} from './waymarks';
import {hopper,catwalk} from './farmhouse';
const {PI,round,cos,sin,abs,min,max,floor}=Math;
const orange=0xe75832,cobalt=0x286c9b,cream=0xe4cfa6,iron=0x313e50,copper=0xd38644;
export function localBlock(art,x,z,i,j,seed,c=0x9c968f){
   const base=courtyard(art,x,z,60.72,60.72,c,.229);
   let {group,solids}=makeBlock(i,j,seed,(u,v,s,c,y,w)=>art.plant(x+u,z+v,s,c,base+y,w));
   const panels=new Batch();
   let high=0;
   for(let q of solids){
       let a=x+q.x,b=z+q.z,h=q.h+base,bottom=(q.bottom||0)+base;
       art.solids.push({...q,x:a,z:b,h,bottom:bottom<=.235?.036:bottom,roof:true});
       if(q.w<3||q.d<3||q.h<5||q.detail)continue;
       high=max(high,h);
       panels.box(a,(bottom+h)*.5,b,q.w,h-bottom,q.d,h>46?0x5e8299:h>23?0x94a4b2:0xbfa796);
       if(h-bottom>7.1&&bottom<.348){
          art.growth.occlude(a+.53,b+.61,.515*q.w,.516*q.d,.942,4.753)
       }
   }
   let distant=panels.mesh(mat.glass,false);
   distant.receiveShadow=false;group.position.set(x,base,z);
   art.scene.add(distant,group);group.updateMatrixWorld(true);
   art.dynamic((X,Z,t,level,chart)=>{
       let d=(X-x)**2+(Z-z)**2;
       let fade=[197,271,383,484][level];
       group.visible=d<fade**2||chart>620&&d<678*678;
       distant.visible=!group.visible&&d<max(923,chart+689)**2;
       for(let m of group.children)m.castShadow=group.visible&&level>0&&d<167*167
   })
}
export function crosswalk(art,x,z,w=10,d=60,turn=0){
    let k=art.layer(x,z,'stone',433),s=art.layer(x,z,'stripe',288);
    let {cuboid:box}=basis(x,z,turn*PI*.5);
    box(k,0,.117,0,w,.276,d,0x687080);
    for(let f of [-1,1]){
       box(s,f*(w*.5-.54),.264,0,.141,.014,d,0xc2b486);
       box(k,f*(w*.5-.269),.113,0,.589,.368,d,0xadacb0);
       for(let i=0;i<7;i++)box(s,(i-3)*w*.123,.271,f*(d*.5-2.88),w*.068,.024,3.485,0xcbc6b6)
    }
    for(let i=0,n=round(d/6);i<n;i++){
       box(s,0,.264,(d-11)*((.5+i)/n-.5),.134,.016,(d-11)/n*.621,0xb0a278)
    }
}
export function parkingBay(art,x,z,n,turn=0,ground=.236,length=5.394,width=2.935){
    let k=art.layer(x,z,'stripe',213);
    let o=basis(x,z,turn*PI*.5),{cuboid:box}=o;
    for(let i=0;i<n;i++){
       let u=width*(i+.5-n*.5);
       box(k,u-width*.5,ground+.017,0,.09,.021,length,0xbab8ab);
       for(let j of [-1,1]){
           box(k,u+j*width*.361,ground+.02,length*.5,.881,.023,.088,0xbdbaae);
           box(k,u+j*.632,ground+.063,-length*.394,.632,.136,.144,0xcc9737)
       }
    }
    box(k,width*n*.5,ground+.017,0,.09,.021,length,0xbab8ab);
    box(k,0,ground+.02,-length*.5,n*width,.023,.094,0xbab8ab)
}
export function riverWard(art,{truss,crestBoard,chimney}){
    let r=random(3778);
    // The old streets reach all the way to the river, including a path
    // wide enough for the double-hulled speedster to enter its slip.
    courtyard(art,165,-398.505,302,112.99,0xb39e8a);
    courtyard(art,-14.824,-397.462,12.85,111.419,0x9a8f8b);
    for(let [x,n,w,d,j,f,m,c,id] of [
       [39,372,38,37,3,4,0,1,40],
       [49,431,48,31,2,3,3,3,33],
       [100,374,45,37,0,2,2,0,37],
       [111,432,33,43,1,5,0,5,39],
       [160,361,53,23,0,3,0,4,29],
       [286,388,69,39,3,4,5,2,31],
       [211,427.5,29,35,2,3,0,4,28],
       [229,378.9,46,32,0,5,0,0,26]
    ])spinning(art,x,-n,w,d,j,f,m,c,id,5.147);
    crosswalk(art,136,-403,11,240,1);
    crosswalk(art,181,-398,9,106,0);
    chimney(art,137,-388,72.3,3.932,0x984633,0x6ffff3);
    chimney(art,259,-363,58.4,3.728,0x964331);
    chimney(art,68,-356,47.16,3.764,0x83422e);
    truss(art,89.518,-434,73,-434,11.31,3.586,3.17,0x27706d,0x63ffe6);
    truss(art,210,-394.9,210,-410,10.66,4.126,3.461,orange,0xffc365);
    truss(art,249,-418,266.5,-418,17.386,3.561,3.917,orange,0xffc365);
    crestBoard(art,29,162,15.922,-350.54,21.928,4.825);
    crestBoard(art,28,208,15.899,-444,16.464,4.129,2,1.023,0xff74a7);
    avenueTrees(art,19,-454,300,-454,23,1,1.163);
    avenueTrees(art,17,-349,309,-349,22,[1,0,1,2],1.203);
    avenueTrees(art,313,-354,313,-441,7,2,1.342);
    avenueTrees(art,19,-415,19,-443,3,1,1.231);
    avenueTrees(art,-15,-348,-15,-388,4,[1,2],1.032);
    avenueTrees(art,-15,-419,-15,-448,3,1,1.135);
    avenueTrees(art,137,-415,137,-446,3,0,1.299);
    avenueTrees(art,57,-395,168,-395,11,1,1.157);
    avenueTrees(art,205,-351,205,-393,4,0,1.293);
    avenueTrees(art,73,-362,73,-388,4,1,.943);
    parkingBay(art,285,-434.68,11,2);
    parkingBay(art,145,-430,8,1);
    nightFair(art,192,-417,0,-6.114,5,-PI*.5,0);
    nightFair(art,150,-377,5.717,0,5,0,5);
    for(let j=0;j<4;j++){
       let x=20+j*15.277;
       pennants(art,[x,7.18,-389.56],[x+6.4,8.369,-415.566],12,1.536,j)
    }
    for(let j=0;j<4;j++){
       let z=-418.141-j*7.72;
       flowerbed(art,170,z,1.149,j%2?1:0);
       post(art,167,.223,z,1.091);seating(art,169,z+3.578,-PI*.5)
    }
    for(let j=0;j<7;j++){
       let x=-15.52,z=-353-j*5.784;
       seating(art,x,z,PI*1.5);
       post(art,x-3.652,.182,z,1.275)
    }
    let k=art.layer(162,-431,'stone',383);
    k.box(157,.274,-430,15.687,.184,24.319,0xb6966e);
    let v=art.layer(160,-427,'lamp',361);
    for(let j of [-1,1]){
       k.box(157+j*7.606,.329,-430,.433,.171,24.33,0x7b6349);
       k.box(157,1.369,-430+j*11.536,.152,2.479,.142,slate);
       k.box(157,2.738,-430+j*11.544,1.372,.137,1.142,dark);
       k.rod(157,.401,-430+j*11.543,157,5.073,-430+j*11.526,.136,.136,slate,7);
       v.box(157,4.934,-430+j*11.521,1.964,.428,.426,0xffe0a8)
    }
    for(let m=-4;m<=4;m++){
       k.box(157+m*1.657,1.432,-430,.071,2.091,.12,cream)
    }
    k.box(157,2.43,-430,13.917,.136,.143,cobalt);
    art.bake()
}
