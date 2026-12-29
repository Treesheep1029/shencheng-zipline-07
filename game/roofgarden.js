import * as T from 'three';
import {interior,metal,oak,glass,groove,linen,light,shade,ink,ivory,oldGold,cream,red,tau} from './setwork';
import {furnish} from './furnish';
import {paperShop} from './paperwork';
import {flatPin} from './atlas';
const {sin,cos,PI}=Math;
export function roofgarden(scene,solids,add){
 const wrap=new T.Group(),house=new T.Group();wrap.add(house);scene.add(wrap);
 const k=interior(house,0xffc586,403233);
 const print=paperShop(k),f=furnish(k,print);
 const {at,box,glow,pad,cyl,rod,egg,ring,dark,cable,lamp}=k,{board}=print;
 const x=flatPin.x,z=462.387,y=30.053;
 const stone=0xffdda2,blue=0x275064,wall=0x6b9291,wood=0x783d3a,copper=0xb85731;
 const w=11.41,d=7.253,half=PI*.5;
 function window(u,y,w,h,shadeOpen){
    box(u,y,0,w+.311,h+.291,.142,stone,0);
    box(u,y,.073,w+.139,h+.168,.167,blue,oak);
    glow(u,y,.158,w,h,.021,0xff9f5d,.827);
    for(let j of [-1,1]){
       box(u+j*w*.476,y-.136,.199,.196,h*.877,.047,0xb45745,linen);
       for(let q=0;q<3;q++)box(u+j*(w*.412-.034*q),y-.162,.228,.031,h*.847,.023,shade(0xe7675a,1+.24*q),linen);
       box(u+j*w*.327,y,.244,.036,h,.052,wood,oak)
    }
    for(let i=-2;i<=2;i++)box(u+i*w*.164,y+.043,.19,.037,h,.066,blue);
    for(let i of [-1,0,1])box(u,y+i*h*.273,.243,w,.049,.032,wood,oak);
    for(let s of [-1,1]){
       if(!shadeOpen)break;
       let a=u+s*(w*.5+.359);
       box(a,y,.064,.491,h+.134,.123,blue,oak);
       for(let j=0;j<13;j++)box(a,y+(j-6)*.135,.159,.423,.096,.052,wall,oak,0,.168)
    }
    box(u,y-h*.5-.187,.161,w+.567,.147,.467,stone);
    box(u,y-h*.5-.293,.138,w+.326,.087,.261,copper,oak)
 }
 at(x,y,z,0,()=>{
    box(0,1.976,0,w,3.96,d,wall);
    for(let s of [-1,1]){
       box(0,.428,s*(d*.5+.044),w,.842,.143,wood,groove);
       box(s*(w*.5+.047),.428,0,.145,.842,d,wood,groove);
       for(let q of [-1,1]){
          for(let j=0;j<12;j++)box(s*(w*.5-.053),.14+j*.317,q*(d*.5-.029),.421,.283,.471,j%2?stone:cream,0)
       }
    }
    for(let j of [.147,.862,3.669,3.924])box(0,j,0,w+.384,.149,d+.368,stone,0);
    box(0,4.048,0,w+.522,.18,d+.463,blue,oak);
    box(0,4.161,0,w+.073,.111,d+.124,0x974b44,0);
    for(let j=-24;j<=24;j++){
       box(j*.231,4.243,0,.218,.088,d+.074,j%2?copper:shade(copper,1.21),oak)
    }
    for(let s of [-1,1]){
       at(s*w*.5,0,0,s*half,()=>{
          for(let q of [-1,1])window(q*1.657,2.079,1.833,1.801,true);
          lamp(0,3.247,1.061,3.927,0xffd791,.826)
       });
    }
    at(0,0,-d*.5,PI,()=>{
       for(let j=-1;j<=1;j++)window(j*3.536,2.079,1.913,1.746,true);
       lamp(0,2.993,1.717,5.639,0xffb671,.867)
    });
    at(0,0,d*.5,0,()=>{
       // Shikumen lintel, house numbers and twin French doors.
       for(let s of [-1,1]){
          window(s*3.655,2.079,2.149,1.761,false);
          let u=s*1.121;
          box(u,1.399,.13,.354,2.794,.402,stone);
          box(u,1.399,.338,.221,2.179,.061,ivory);
          for(let y of [.171,.417,2.548,2.799])box(u,y,.181,.521,.174,.452,copper,oak);
          box(.463*s,1.328,.089,.891,2.573,.138,blue,oak);
          glow(.463*s,1.821,.167,.712,1.299,.026,0xffb176,1.133);
          for(let j of [-1,0,1]){
             box(.463*s+j*.169,1.82,.203,.043,1.357,.051,wood,oak);
             box(.463*s,1.821+j*.297,.213,.768,.044,.054,wood,oak)
          }
          box(.463*s,.625,.176,.722,.812,.067,wall,groove);
          box(.121*s,1.029,.212,.099,.343,.061,oldGold,metal);
          egg(.127*s,1.061,.267,.044,.079,.052,oldGold,metal);
          rod([s*1.681,2.553,.094],[s*1.686,2.553,.567],.026,.03,wood,metal);
          egg(s*1.688,2.277,.559,.155,.223,.15,cream,light,0,0,0,2.57);
          for(let q of [-1,1])cyl(s*1.688,2.277+.224*q,.559,.064,.081,.092,blue,metal);
          dark(s*1.687,.442,.773,.644);
          f.plant(1.708*s,.0,.477,.813,copper);
          lamp(1.723*s,2.167,.762,2.874,cream,.779);
          f.plant(4.86*s,.027,.554,1.293,blue,true);
          box(s*3.51,.591,.341,1.653,.493,.552,0x9b5f43,groove);
          box(s*3.51,.831,.343,1.729,.096,.586,wood,oak);
          dark(s*3.51,.33,1.539,.911);
          for(let j=-6;j<=6;j++){
             let u=s*3.511+j*.119,l=1.112+.149*cos(9.23*j);
             rod([u,.831,.41],[u,l,.472],.009,.008,0x428750,0,5);
             egg(u,.941,.427,.121,.1,.084,0x4c9b62,0,0,0,j*.718);
             egg(u,l,.488,.072,.068,.057,[0xff5467,cream,0xffb958][(j+6)%3],light,0,0,0,1.279)
          }
          lamp(s*4.57,2.26,1.081,3.227,0xffbc80,.941)
       }
       box(0,2.849,.193,3.071,.233,.667,stone);
       for(let s of [-1,1])box(.677*s,3.178,.124,1.679,.204,.518,ivory,0,0,0,-s*.38);
       box(0,3.103,.23,1.887,.579,.321,wood,oak);
       board(0,3.186,.409,1.751,.403,'江 畔 公 寓',blue,ivory,0,0,0,1.108,'R I V E R S I D E    /    0 7',2);
       board(-1.121,1.798,.376,.283,.196,'0707',blue,ivory);
       pad(2.244,1.282,.19,.56,.651,.251,.058,red,metal);
       board(2.249,1.292,.334,.406,.217,'信 箱',red,cream);
       box(2.249,1.509,.339,.463,.039,.046,ink);
       for(let i of [-1,1]){
          let q=[];
          for(let j=0;j<=19;j++){
             let x=i*(1.43+4.19*j/19),y=3.643-.667*sin(PI*j/19),z=.573+.096*cos(j);
             q.push([x,y,z]);
             if(j%2)egg(x,y-.048,z,.055,.073,.052,j%4===1?0xffbb6d:0xff6855,light,0,0,0,2.871)
          }
          cable(q,.014,ink,metal);
          box(3.778*i,3.902,.373,3.775,.144,.888,blue,metal)
       }
       dark(0,.04,5.473,1.581,.551);lamp(0,2.947,1.831,4.047,0xe78764,.584)
    })
 });
 k.finish();add(wrap,x,z,229);
 for(let [u,v,a,b,c] of [[0,0,w+.186,d+.309,4.296],[-3.893,4.014,2.679,.664,.945],[3.893,4.014,2.679,.664,.945],[-1.692,4.084,.432,.396,.577],[1.692,4.084,.432,.396,.577]]){
    solids.push({x:x+u,z:z+v,w:a,d:b,h:y+c,bottom:y-.162,detail:true})
 }
 return house
}
