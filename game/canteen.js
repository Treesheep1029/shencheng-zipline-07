import * as T from 'three';
import {ink,cream,oldGold,ivory,red,oak,linen,light,reed,metal,glass,tile,groove,tau,shade} from './setwork';
import {eats,steam,baoLogo} from './savory';
import {porchLamp} from './stoop';
import {playerOnSet} from './onset';
import {teaTable} from './breakfast';
import {panStudio} from './griddle';
const {sin,cos,PI,max,min,floor}=Math;
const tomato=0xb73129,ginger=0xf59743,maroon=0x541d24,amber=0xffbb56,cedar=0xb56537,smoke=0x251d21,jade=0x276255,azur=0x1f6375,cool=0x8db8a3,wood=0x743521;
function courtyard(k,print){
  let {box,at,cyl,glow,lamp,r,egg,rod,cable,ring,addMesh}=k,{board}=print;
  // A little service lane seen through the open kitchen window.
  at(-2.214,0,-4.27,0,()=>{
    const W=5.531,H=2.312;
    box(0,4.03,-13.857,45,24,.171,0x7e6bb7,light);
    box(0,-.09,-4.973,31,.1,13,0x715361,tile);
    for(let i=-4;i<=4;i++){
       let x=3.46*i+.025,z=-6.34-.697*(i%3);
       box(x,3.416,z-.521,3.41,9,.932,i%3?0x553442:0x394759,groove);
       for(let j=0;j<3;j++){
          let y=j*2.967+.14;
          box(x,y+.34,z+.067,3.51,.111,.618,0x925a4c,oak);
          for(let s of [-1,1]){
             let xx=x+s*.714;
             box(xx,y+1.441,z,1.087,1.776,.201,smoke,oak);
             let lamp=i%2===j%2&&s===1;
             glow(xx,y+1.37,z+.134,1,1.516,.014,lamp?0x555db0:j===1?0xffc85d:0xf08147,lamp?.47:1.29);
             for(let m=-1;m<=1;m++)box(xx+m*.276,y+1.375,z+.149,.023,1.548,.035,0x342632);
             box(xx,y+1.572,z+.154,.994,.036,.043,0x342632)
          }
       }
       if(i%3===0)porchLamp(k,x,.5+2.064,z+.724,.832)
    }
    cable([[-5,4.31,-2.001],[-2,3.273,-1.937],[.66,2.676,-1.878],[3.36,2.975,-1.667],[5.76,3.62,-1.444]],.012,ink);
    for(let j=-4;j<=5;j++){
        const x=j*.731;
        glow(x,2.683+(x-.795)**2*.103,-1.82,.127,.166,.143,0xffb675,3.418)
    }
    for(let j=-1;j<2;j++){
       let x=1.724+j*2.95;
       rod([x,0,-3.566],[x-.074,2.347,-3.512],.081,.047,ink);
       for(let i=0;i<28;i++){
         let a=i*2.39,y=1.337+r()*2.782,d=r()*.899;
         egg(x+d*sin(a),y,-3.566+d*cos(a),.366,.219,.286,[0x375777,0xd25152,0xac3e40,0xf18258,0xd9964d][i%5],0,a)
       }
    }
    box(0,.931,.063,W+.517,.131,.303,0x753527,oak);
    for(let i=-3;i<=3;i++)box(i*W/6,2.103,.031,i%3?.062:.115,2.417,.118,0x763624,oak);
    for(let i of [1,2.698,3.213])box(0,i,.056,W,.097,.11,0x5b3534,oak);
    for(let j=0;j<13;j++)box((j-6)*.418,2.956,.072,.048,.502,.1,0x733926,oak);
    for(let s of [-1,1]){
       box(s*W*.521,2.085,.08,.198,2.636,.316,wood,oak);
       box(s*W*.52,2.028,.264,.139,2.264,.078,tomato,oak)
    }
    lamp(-1.16,1.999,-.363,3.336,0x5da3ff,.924)
  })
}
function kitchenWall(k,f,print,food){
   const {r,at,cyl,box,rod,egg,glow,pad,lamp,ring,dark,cable}=k,{board,sign,poster}=print;
   box(3.072,2.279,-4.162,5.402,3.571,.088,cool,tile);
   box(2.982,2.955,-4.083,5.326,.113,.114,maroon,oak);
   box(.041,.44,-3.81,11.344,.873,.716,jade,reed);
   box(.07,.921,-3.81,11.344,.108,.832,0xdab67e,oak);
   box(.087,.751,-3.411,11.235,.042,.153,oldGold,metal);
   for(let i=0;i<18;i++){
       let x=(i-8.5)*.611;
       box(x,.431,-3.434,.576,.64,.048,0x396e5a,oak);
       box(x,.64,-3.374,.174,.036,.056,0xe2bf82,metal)
   }
   for(let n=0;n<2;n++){
     let y=1.709+n*.616;
     box(3.006,y,-3.942,4.991,.088,.411,0x713e23,oak);
     box(3.005,y+.03,-3.724,4.995,.037,.039,0xdf9c50,oak);
     for(let j=0;j<3;j++){
        let x=1+j*2.013;
        box(x,y-.123,-3.979,.066,.267,.277,smoke,metal)
     }
     for(let j=0;j<17;j++){
        let x=.837+j*.263;
        if(j<5||j>11){
           const count=2+(j*5+n*3)%4;
           for(let i=0;i<count;i++){
              const yo=y+.116+i*.072;
              cyl(x,yo,-3.862,.129,.061,.118,j%3?0xfff3c9:azur,0,15);
              cyl(x,yo+.047,-3.862,.018,.113,.115,j%3?azur:ivory,0,15);
              if(i===count-1)cyl(x,yo+.064,-3.862,.005,.108,.108,0xb5997c,0,15)
           }
        }else{
           const h=(j*41%7)*.026+.167;
           let col=[0x932835,0xffb658,0x6e4549,0x177862][j%4];
           cyl(x,y+.044+h/2,-3.871,h,.096,.099,col,0,18);
           cyl(x,y+.052+h,-3.871,.048,.094,.117,0x864125,oak,18);
           box(x,y+h*.52+.043,-3.768,.097,.137,.01,ivory)
        }
     }
   }
   // Hand painted wood tags over the serving pass.
   let prices=[['鲜肉生煎','一 两'],['虾  仁','现 煎'],['荠菜馅','时 令'],['咸豆浆','一 碗'],['双  档','热 汤'],['小馄饨','一 客'],['桂花糕','两 块'],['油墩子','一 只']];
   for(let [i,[name,amount]] of prices.entries()){
      let x=1.033+.564*i;
      box(x,3.442,-3.896,.493,.926,.13,smoke,oak);
      box(x,3.443,-3.804,.476,.905,.062,i%2?ginger:0xffdfa1,oak);
      sign(x,3.431,-3.769,.397,.769,(p,w,h)=>{
         p.fillStyle=i%2?'#ffa958':'#ffdea6';p.fillRect(0,0,w,h);
         let letters=name.replaceAll(' ','').split('');
         p.font='800 '+Math.min(136,202*3/letters.length)+'px "Songti SC",serif';p.textAlign='center';p.textBaseline='middle';
         p.fillStyle='#643027';letters.forEach((s,j)=>p.fillText(s,w*.5,h*.82*(j+.5)/letters.length));
         p.fillStyle='#9b2717';p.font='bold 63px sans-serif';p.fillText(amount,w*.5,h*.914)
      },0,0,0,1.081,292)
   }
   for(let j=0;j<8;j++){
      let x=-3.99+j*.54;
      for(let q=0;q<(j*5%3)+1;q++)food.bamboo(x,.976+q*.092,-3.767,.219,q!==2,0)
   }
   for(let j=0;j<5;j++){
      let x=.47+j*.937;
      if(j===0||j===4)food.teapot(x,.972,-3.874,.131,j?jade:tomato);
      else{
         pad(x,1.022,-3.78,.762,.114,.474,.047,0x5b6d6f,metal);
         box(x,1.082,-3.78,.717,.016,.436,ink);
         for(let q=0;q<52;q++){
            let u=x+r()*.599-.301,w=-3.78+r()*.359-.179;
            const color=[red,0x52a44a,0xdd7c23,0xffecb5][j];
            egg(u,1.11+r()*.059,w,.046,j===1?.088:.061,.045,shade(color,.71+r()*.471),0,r()*tau)
         }
      }
   }
   let y=1.15;
   f.plant(-5.027,.96,-3.613,.72,azur,true);
   steam(k,-2.452,1.259,-3.697,.566,.929,.744,3.132);
   steam(k,-.769,1.249,-3.732,.396,.654,.782,1.131);
   lamp(2.464,2.662,-3.295,2.231,0xffc085,.811);
   lamp(-3.641,2.781,-2.254,2.639,0xff7937,.92)
}
function serviceDesk(k,f,print,g,food){
   const {r,at,box,cyl,egg,rod,ring,pad,glow,lamp,wall,spot,dark,smudge}=k,{board,sign}=print;
   const z=-1.166,y=.932;
   wall(-.449,-2.42,10.766,3.614,1.042);
   dark(-.491,z,5.28,.972,.751);
   box(-.394,.421,z,9.764,.864,1.05,0x154845,groove);
   for(let j=-7;j<=7;j++){
      let x=-.392+j*.639;
      box(x,.444,z+.538,.609,.697,.075,j%2?0x215846:0x306655,reed);
      box(x,.443,z+.583,.461,.521,.041,0x174c41,oak);
   }
   for(let y of [.077,.754])box(-.395,y,z+.611,9.786,.057,.107,oldGold,metal);
   box(-.4,.82,z,9.936,.086,1.146,0x61261b,oak);
   box(-.4,.892,z,9.953,.091,1.143,0xb96938,oak);
   box(-.4,.926,z+.592,9.953,.017,.057,amber,metal);
   for(let s of [-1,1]){
      let x=-.38+s*4.711;
      box(x,1.821,z,.166,3.623,.212,0x722424,oak);
      for(let yy of [.296,1.113,2.54]){
          box(x,yy,z,.191,.122,.236,oldGold,metal)
      }
      dark(x,z,.356,.361,.748)
   }
   for(let j=0;j<4;j++){
      let x=-3.909+j*.446;
      for(let q=0;q<5-j;q++)food.bamboo(x,y+.092*q,-1.21,.221,q<4-j,j%3)
   }
   steam(k,-3.441,1.385,-1.207,.423,.8,.864,2.44);
   steam(k,-2.606,1.218,-1.26,.326,.656,.711,.428);
   food.teapot(-1.437,y,-1.07,.122,0x21694f);
   food.plate(-.446,y,-1.005,.183);
   for(let j=0;j<3;j++)food.bao(-.446+.087*sin(j*2.094),y+.029,-1.005+.086*cos(j*2.094),.071,j,2+13*j);
   food.sauce(-.68,y,-1.047,.064);
   food.sticks(-.512,y,-.78);
   steam(k,-.515,1.054,-1.031,.221,.409,.478);
   // Folded takeaway bags stamped with the neighbourhood emblem.
   for(let i=0;i<3;i++){
     let x=3.102+i*.357;
     at(x,y,-1.295+.1*sin(i*4.23),sin(51*i)*.16,()=>{
        box(0,.216,0,.313,.434,.17,i===1?ivory:0xc5844c,paperBag);
        box(0,.403,.059,.301,.055,.077,0xe4b270,paperBag,0,.077);
        ring(0,.431,0,.078,.009,wood,reed,0,0,PI);
        for(let j of [-1,1])box(.147*j,.197,.072,.021,.36,.033,0xcd904d,reed);
        board(0,.222,.089,.198,.213,'满',tomato,cream,0,0,0,1.085,'',2,128)
     })
   }
   for(let i=0;i<2;i++){
      let x=i?4.011:-1.852;
      cyl(x,y+.133,-1.032,.265,.084,.091,azur,0,14);
      ring(x,y+.264,-1.032,.09,.009,ivory,0,PI*.5);
      for(let j=0;j<18;j++){
          let a=j*2.4,u=cos(a),v=sin(a);
          rod([x,y+.084,-1.032],[x+u*(.072+r()*.068),y+.396+r()*.102,-1.032+v*.111],.006,.007,j%4?maroon:ivory,oak,6)
      }
   }
   box(-.239,2.869,-1.157,9.714,.216,.284,smoke,oak);
   box(-.239,2.886,-.983,9.72,.091,.125,0xc47631,oak);
   for(let j=0;j<16;j++){
       let x=(j-7.5)*.566-.306;
       box(x,2.531,-1.276,.556,.578,.056,j%4<2?0x8a201d:0x923127,linen);
       box(x,2.281,-1.232,.546,.033,.043,0xe4a453,linen);
       box(x,2.342,-1.229,.546,.013,.038,0xe4a453,linen);
       if(j>=6&&j<10){
           board(x,2.575,-1.236,.324,.335,'小满生煎'[j-6],0x912820,0xffdc8a,0,0,0,1.16,'',2,140)
       }else{
           ring(x,2.582,-1.239,.105,.009,oldGold,0);
           for(let v=-1;v<2;v++)box(x+.031*v,2.589,-1.23,.009,.082-.011*v*v,.011,oldGold,0,0,0,.131*v)
       }
   }
   glow(-.291,2.797,-1.393,8.894,.052,.048,0xffdda4,2.841);
   for(let n=0;n<3;n++){
      let x=[-3.581,-.391,2.51][n];
      porchLamp(k,x,2.36,-.727,n===1?.678:.859,n!==1);
      lamp(x,2.093,-.774,n===1?2.238:2.384,n===1?0xffb970:0xffac63,n===1?1.019:.841)
   }
   // Three numbered tickets pinned above the cast iron ranges.
   for(let m=0;m<3;m++){
      let x=1.49+(m-1)*.789;
      box(x,1.163,-1.678,.361,.451,.032,cream);
      board(x,1.204,-1.658,.266,.264,'0'+(m+1),ivory,0x8b2522,0,0,0,.966,'',0,126);
      box(x,1.391,-1.646,.059,.122,.057,smoke,metal)
   }
   lamp(1.492,2.172,-1.796,1.733,0xffedcc,.664);
   spot('talk',-.847,2.187,-2.22,-.83,.086,'小满','听小满讲弄堂的事','letter');
   spot('mix',1.516,1.657,-1.043,1.461,.052,'开锅咯','到灶台做生煎','bowl');
   spot('notes',3.672,1.588,-1.126,3.702,.064,'送餐单','翻开手记和骑行单','bike');
   spot('dish',-3.516,1.896,-1.085,-3.259,.171,'九味谱','看食谱和老主顾留言','book');
   return panStudio(k,1.49,y,z)
}
const paperBag=4;
function supper(k,f,print,food,g){
   const {at,box,egg,rod,ring,cable,lamp,glow,spot,wall,cyl,dark,pad,animate,r}=k,{poster,board,sign,snapshot}=print;
   function stool(x,z,c){
      dark(x,z,.464,.489,.517);
      for(let j=0;j<4;j++){
         let dx=sin(PI*.25+.5*PI*j),dz=cos(PI*.25+.5*PI*j);
         rod([x+.239*dx,0,z+.239*dz],[x+.15*dx,.426,z+.15*dz],.031,.027,wood,oak,7)
      }
      ring(x,.144,z,.209,.016,wood,oak,0,PI*.5);
      cyl(x,.461,z,.1,.231,.217,c,oak,22);
      cyl(x,.504,z,.025,.218,.207,shade(c,1.4),oak,24);
      wall(x,z,.406,.406)
   }
   const table=teaTable(k);
   for(let side of [-1,1]){
      let x=side*3.926;
      f.table(x,1.931,.772,1.818,.962);
      if(side===1)food.dinner(3.487,.772,2.124,0,0,false,true);
      else food.dinner(x-.379,.772,1.897,.03,0);
      food.dinner(x+.363,.772,1.976,PI+.073,side===1?2:1,true);
      food.teapot(x+.012,.772,1.621,.099,0x265e4a);
      for(let a of [-1,1]){
         for(let s of [-1,1])stool(x+s*.482,1.991+a*.834,a*s<0?tomato:jade)
      }
      f.plant(5.166*side,.016,3.289,1.153,tomato,true);wall(5.16*side,3.289,.68,.689);
      steam(k,x-.41,.877,side===1?2.115:1.86,.295,.548,.73,side+2.228);
      lamp(x,2.762,1.84,2.514,0xffb970,1.161);
      at(x,2.998,1.924,0,()=>{
        cyl(0,.381,0,.782,.01,.013,ink);
        cyl(0,.088,0,.204,.288,.091,shade(jade,1.044),metal,24);
        cyl(0,-.015,0,.027,.294,.294,oldGold,metal,24);
        egg(0,-.031,0,.241,.071,.261,0xffd17f,light,0,0,0,2.869)
      })
   }
   // Regulars come back at different meal times.
   const n=g.book.save.evenings[2].visits;
   const people=[];
   for(let [slot,x,z,a] of [[0,-4.41,1.157,PI],[1,-3.442,2.825,0],[2,4.405,1.157,PI]]){
      let id=[11,15,8,13,6,18,3,4,17,9][(slot*3+n)%10];
      let actor=playerOnSet(k,id,x,z,a);
      people.push(actor);
      animate((t,dt)=>{
         let chatting=sin(.968*t+slot*PI)+cos(.396*t+slot)>.24;
         actor.pose(t+.61*slot,chatting?'chat':'listen',{x:x+(slot===0?.54:slot===2?-.38:-.69),y:chatting?1.14:.841,z:1.946},0,dt,.43)
      })
   }
   at(-5.634,1.409,1.112,PI*.5,()=>{
     box(0,0,0,3.473,1.647,.12,smoke,oak);
     box(0,0,.081,3.291,1.497,.104,0xc88d5d,oak);
     poster(-.962,0,.189,.82,1.176,0,'城厢旧影','一条老街的样子',0x663324,0xffad57,-.063);
     poster(.003,.06,.164,.82,1.173,1,'早班车','往返　04:30',0x233339,0xef7958,.048);
     poster(.952,-.046,.171,.829,1.176,3,'谷雨','桃花开的时候',0x19544e,0xf1805b,-.028)
   });
   at(5.561,1.674,1.639,-PI*.5,()=>{
      box(0,.021,0,2.619,1.421,.147,wood,oak);
      box(0,.021,.087,2.51,1.35,.062,0xeac179,paperBag);
      for(let j=0;j<3;j++)for(let s of [-1,1]){
          let x=(j-1)*.743,y=s*.284;
          const name=(s>0?['夜班车','老周','修师傅']:['小白露','阿七','小顾'])[j];
          board(x,y,.143,.596,.399,name,j===1&&s<0?tomato:ivory,j===1&&s<0?ivory:wood,0,0,.043*sin(j*4),1.021,'',2,178);
          egg(x,y+.184,.161,.032,.032,.019,red)
      }
   });
   board(5.492,2.602,1.605,1.873,.38,'今 日 有 人 请 客',0x692926,cream,-PI*.5,0,0,1.061);
   spot('album',4.973,1.478,1.701,5.101,1.126,'相片夹','翻看申城的照片','camera');
   spot('rest',3.468,1.019,2.361,2.762,2.786,'堂吃','坐下尝一口新味道','moon');
   // The radio is small, with a live dial and a cassette slot.
   at(-4.602,1.137,-.868,.404,()=>{
      box(0,-.142,.08,.982,.276,.453,0xb7753c,oak);
      pad(.047,.204,.091,.681,.407,.282,.037,0xe58f41,metal);
      for(let j=0;j<14;j++)box(-.221+j*.019,.178,.234,.009,.23,.019,wood);
      box(.177,.246,.247,.247,.099,.013,ink,glass);
      glow(.18,.244,.259,.226,.038,.019,0xff693a,1.641);
      for(let j=0;j<2;j++)rod([.126+j*.128,.117,.231],[.126+j*.128,.117,.282],.039,.035,ivory,metal);
      rod([-.193,.38,.052],[.173,.933,.096],.009,.005,0xdfe5e2,metal)
   });
   spot('radio',-4.709,1.66,-.442,-4.738,.147,'小电台','听一首歌','radio');
   wall(-4.934,-.076,.702,.159);
   return {diners:people,table}
}
export function canteen(k,f,print,g){
   const {box,at,wall,spot,pad,egg,glow,lamp,r,ring,cyl,rod,cable}=k;
   const {board,sign,poster}=print,food=eats(k);
   f.shell(0x843232,0xcd8458,0x994727,0x60332b,[-2.214,5.533,.91,3.231]);
   box(0,.002,0,11.42,.012,8.315,0x926747,tile);
   for(let j=-3;j<4;j++){
      box(j*.349,.012,1.849,.329,.007,4.157,j%2?0x91463b:0xc47546,oak);
   }
   for(let j of [-1,1])box(1.264*j,.016,1.852,.058,.014,4.157,0xdd9f4f,metal);
   for(let j=0;j<3;j++)box(0,3.945,-2.95+j*2.948,11.351,.244,.213,wood,oak);
   courtyard(k,print);kitchenWall(k,f,print,food);
   const studio=serviceDesk(k,f,print,g,food);
   let {diners,table}=supper(k,f,print,food,g);
   for(let s of [-1,1]){
      box(3.799*s,2.518,-.526,.039,2.471,.079,maroon,oak);
      porchLamp(k,s*3.904,2.641,-.331,.668)
   }
   box(-1.815,3.458,-3.848,3.162,.786,.11,wood,oak);
   sign(-1.817,3.464,-3.772,3.079,.714,(p,w,h)=>baoLogo(p,w,h,'#ffd78f','#7c241e'),0,0,0,1.23,826);
   k.finish();
   at(0,0,4.44,PI,()=>{
      box(0,2.619,0,12.031,5.441,.164,wood,groove);
      for(let j=-2;j<3;j++){
         let x=j*2.179;
         box(x,1.658,.122,2.111,3.148,.117,maroon,oak);
         box(x,1.746,.199,1.968,2.137,.058,0x7256a4,light);
         for(let i=-3;i<=3;i++)box(x+i*.271,1.756,.239,.041,2.099,.062,wood,oak);
         for(let i=-2;i<=2;i++)box(x,1.733+i*.416,.239,1.994,.041,.062,wood,oak);
         board(x,2.756,.283,1.944,.357,'康 乐 里　27 号',0x225555,cream,0,0,0,1.437)
      }
      box(0,.513,.276,11.851,.96,.197,jade,groove);
      box(0,3.211,.286,11.845,.214,.214,smoke,oak);
      glow(0,3.066,.339,11.236,.052,.048,0xffb55b,3.151);
      box(0,1.254,.304,1.712,2.589,.178,0x7b321e,oak);
      for(let s of [-1,1]){
         box(s*.427,1.742,.396,.704,1.226,.061,0xe19e56,light);
         box(s*.11,1.069,.461,.042,.392,.061,oldGold,metal);
         porchLamp(k,s*1.527,2.38,.583,.748)
      }
      board(.03,2.757,.461,1.776,.397,'出　口',0x105042,ivory,0,0,0,1.354,'EXIT')
   });
   spot('exit',0,.771,3.746,.004,3.064,'回到街头','离开小满生煎','arrow');
   return {standing:true,reverse:true,host:[22,-.914,-2.237,PI-.114],hostHeight:1.507,
      visitor:[-.709,-.121,.106],spawn:[.232,1.738,-.084],
      poses:[
       [[-.313,1.697,-1.716],[-.691,1.474,-.116],33.5,.34],
       [[-1.312,1.681,-.607],[-.849,1.39,-2.222],31,.39],
       [[-3.074,1.853,.096],[-.568,1.274,-1.207],46,.27],
       [[-.079,1.911,.014],[-.773,1.415,-2.179],41,.25],
       [[1.724,2.106,.511],[-.771,1.413,-1.923],51,.168]
      ],lounge:[3.443,2.822,.055],restView:[[1.793,1.52,1.582],[3.701,.997,2.464],43],
      restText:['酥底在齿间碎开，满是葱香。对面的老主顾给你推来一碟醋。','小满端来一杯热豆浆，叮嘱回去路上别骑太快。','上一位客人把单车钥匙落在桌角。小满冲窗外晃了晃钥匙，车铃响了两声。'],
      radio:[[-3.512,1.968,.113],[-4.647,1.47,-.795],44],studio,diners,table
   }
}
