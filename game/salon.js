import * as T from 'three';
import {mix,tau} from './tailor';
import {complexion} from './faces';

const {sin,cos,PI,abs,pow,max}=Math;
export const tone=(c,d,k)=>new T.Color(c).lerp(new T.Color(d),k).getHex();
export const ivory=0xfff4d9,graphite=0x1c1931,gold=0xffc144;
export function salon(b,o,hi){
 const {orb,form,bar,tri,quad,feel,lattice,line,cloth,seam}=b;
 const {hair,extra,style,skin}=o;
 const dark=tone(hair,0x120e24,.51),top=tone(hair,0xb7c1fa,o.i===18?.164:.088),gleam=tone(hair,0xa9cef8,.302);
 const bob=style==='bob'||style==='radio',crop=style==='crop',long=style==='long',part=style==='part',curl=style==='curl',tie=style==='bun'||style==='tail';
 const N=hi?20:9;
 // Encode only a blink phase here. The renderer reserves 1.90–2.10 for faces.
 feel(2+(o.i%29)*.0034);
 const rings=hi?
  [[1535,10,13,-91],[1543,32,44,-64],[1559,56,73,-46],[1589,85,97,-32],[1612,96,109,-25],
    [1626,99,110,-21],[1650,102,112,-19],[1696,103,114,-16],[1733,94,108,-12],[1767,52,69,-4],[1774,13,19,-7]]:
  [[1535,20,32,-75],[1585,83,97,-28],[1630,101,110,-22],[1707,103,115,-16],[1765,30,50,-7]];
 const face=seam(rings,0,.814,hi?([x,y,z],a)=>[x,y,z-15*Math.exp(-pow(x/12,2)-pow((y-1617)/14,2))*max(0,cos(a))]:null);
 const faceColor=tone(0xffffff,skin,Math.min(.69,(255-(skin>>16))*.013));
 cloth(face,faceColor,hi?32:12,false,complexion(o));
 feel(1);
 if(hi)for(let s of [-1,1]){
   orb(s*103,1616,-19,16,26,17,skin,8,5);
   orb(s*110,1618,-31,7,16,8,0xd67d62,6,4);
   if(o.f){
      feel(4);bar([s*108,1600,-32],[s*108,1574,-33],3,4,gold,5);
      orb(s*108,1572,-33,6,9,6,o.tone,6,3);feel(1)
   }
 }
 feel(3);
 // Fringe height varies with azimuth, leaving the cheeks open while the nape comes down over the collar.
 const hf=bob?1.07:curl?1.114:1.017,low=bob?1512:long?1500:1563;
 const cap=([x,y,z],a)=>{
    let blend=1-T.MathUtils.smoothstep(cos(a),-.14,.578),f=T.MathUtils.clamp((1752-y)/54,0,1)*blend;
    let l=(1698-low)*f;
    return [x*(1+.037*f),y-l,z+.015*l]
 };
 const crown=form(0,hair,hi?[[1698,113*hf,127,-13],[1737,106*hf,121,-11],[1776,78*hf,93,-14],[1790,41,59,-12],[1797,4,7,-16]]:[[1698,113*hf,127,-12],[1761,91*hf,109,-10],[1797,17,29,-8]],.895,N,cap,false);
 const strip=(points,ws,ds,c,depth=hi?6:4,up=[0,0,1])=>line(points,ws,c,up,depth,ds);
 // Spun strips of hair. The silhouette and the long side locks are visible on the distant model too.
 for(let s of [-1,1]){
   let longSide=bob?(s>0?1522:1506):long?1416:tie?1541:crop?1632:1592;
   const px=(x,y,z)=>[x*s,y,z];
   strip([px(65,1761,-70),px(97,1691,-84),px(104,1630,-78),px(98+(long?17:0),longSide,-74+(s<0?11:-14))],
      [27,24,17,1],[26,38,21,1],s===1?hair:top);
   if(hi)strip([px(87,1731,-88),px(103,1694,-97),px(105,1655,-99)],[.7,6,.3],[2,3,1],gleam,4);
   if(bob||long||!crop&&hi){
     let out=bob?116:long?129:113;
     strip([px(91,1753,-11),px(out,1676,-38),px(out,1604,-22),px(out+9,longSide+6,-37)],
      [11,21,bob?19:12,.3],[35,56,44,1],hair);
     if(hi)strip([px(110,1699,-21),px(out+12,1627,-6),px(out+8,longSide-9,-24)],
        [11,16,.6],[41,31,1],top);
   }
 }
 if(!crop||hi){
   let jn=(hi?7:4),root=part?33:style==='radio'?-18:crop?19:0;
   for(let i=0;i<jn;i++){
     let u=i/(jn-1),x=(u-.5)*169,sw=part?(x<root?-43:17):style==='radio'?(x<root?-9:19):tie?x*.411:13*cos(i*2.37),tip=abs(x)>70?1649:1666;
     tip+=(i*11%23)+(crop?39:part||tie?6:0)-(style==='radio'&&i===3?15:0);
     const bend=pow(abs(x)/90,2)*34,sz=hi?24:33;
     let path=[[root+x*.31,1789,-46+.4*bend],[x*.688,1750,-123+.64*bend],[x,1711,-145+bend],[x+sw,tip,-149+bend+4]];
     strip(path,[9,sz,sz*.81,.31],[11,14,14,.6],i%2?hair:top);
     if(hi){
       let p=path.map((q,j)=>[q[0]-sz*(j===3?0:.443),q[1]-1,q[2]-12]);
       strip(p,[.2,1.6,1.7,.28],[.1,1.4,1.6,.2],dark,4);
       let a=mix(path[1],path[2],.42),c=mix(path[2],path[3],.211);
       a[2]-=15;c[2]-=14;
       strip([a,[path[2][0],1722,path[2][2]-16],c],[.3,4.7,.3],[.4,2,.4],gleam,4)
     }
   }
 }
 if(long||bob||hi){
   let jn=hi?(long?14:10):5;
   for(let i=0;i<jn;i++){
     let a=(i+.48)*PI/jn-PI*.5,dx=sin(a),dz=cos(a);
     let end=long?1139+(i*43%124):low-17+(i*47%35);
     let rate=hi?1:1.83;
     strip([[82*dx,1759,84*dz],[113*hf*dx,1649,111*dz],[123*dx,low,93*dz+(long?64:8)],[143*dx,end,long?183+57*dz:92*dz+21]],
       [16,29*rate,30*rate,.3],[18,27,14,.3],i%3===0?top:hair,hi?6:4,[dx,0,dz])
   }
 }
 if(tie){
   orb(11,1758,99,66,65,66,hair,hi?12:6,hi?8:4);
   if(style==='tail'){
     strip([[9,1751,113],[9,1716,166],[5,1547,205],[41,1397,228],[17,1314,222]],
       [27,61,49,36,.6],[27,61,48,33,1],hair,hi?12:6);
     if(hi)strip([[23,1748,151],[51,1677,180],[47,1539,217],[63,1410,218],[54,1335,199]],[11,17,21,19,1],[18,35,19,12,2],top)
   }
   bar([-1,1735,71],[16,1763,110],68,65,o.tone,hi?12:6)
 }
 if(curl){
    for(let i=0;i<(hi?18:7);i++){
      let a=i*2.401,w=i%2===0?107:88;
      orb(sin(a)*w,1758-(i*13%56),w*cos(a)-15,39,43,38,i%3?hair:top,hi?7:5,hi?5:3)
    }
 }
 const service=extra==='inspector'||extra==='motorwoman';
 if(hi&&!service&&extra!=='cap'&&!crop){
   strip([[0,1775,-17],[-16,1802,-9],[-27,1826,17],[-6,1853,29]],[12,11,5,.4],[11,9,4,1],top);
 }
 feel(4);
 if(extra==='knot'){
   // Folded red cotton kerchief. A gold steamed bun pin catches the light.
   const orange=0xff934c;
   line([[-113,1658,-34],[-117,1712,-67],[-90,1778,-68],[-38,1807,-42],[29,1809,-42],[76,1791,-53],[114,1732,-41],[117,1671,-23]],13.3,o.tone,[0,0,1],7);
   for(let i=-1;i<2;i++){
      orb(-64+i*21,1797+i*4,-84,17,14,17,i?o.tone:orange);
      if(i)strip([[-61,1798,-72],[-60+i*25,1817,-67],[-61+i*43,1833,-79],[-63+i*57,1831,-74]],[6,19,22,.1],[8,15,14,.5],o.tone);
   }
   orb(-107,1714,-86,14.5,11,9,0xffe496,9,5);
   for(let s of [-1,1])bar([s*107,1605,-6],[s*108,1580,-12],4.2,3.3,gold);
   for(let s of [-1,1])orb(s*108,1578,-12,7,8,7,o.tone,7,5)
 }
 if(extra==='phones'){
   for(let s of [-1,1]){
      let at=x=>[s*x,1631,-24];
      bar(at(99),at(151),61,59,graphite,hi?16:8);
      bar(at(143),at(162),52,51,o.i===18?o.coat:o.tone,hi?16:8);
      if(hi){
        bar(at(162),at(166),35,36,graphite,16);
        for(let j=-1;j<2;j++)bar([s*166,1631-j*9,-36],[s*167,1631-j*9,-12+j*4],2,3,gold,5);
      }
   }
   let arch=Array.from({length:hi?15:7},(_,i)=>i*PI/(hi?14:6)).map(a=>[138*cos(a),1652+171*sin(a),-21]);
   strip(arch,10,18,graphite,hi?8:4);
   if(hi){
     strip(arch.map(([x,y,z])=>[x*1.074,y+(y-1652)*.062,z]),4,11,o.tone);
     if(o.i===18){
        line([[-152,1611,-41],[-151,1564,-131],[-80,1574,-164],[-43,1587,-171]],4,graphite);
        orb(-48,1586,-172,20,12,12,graphite,10,5);orb(-37,1586,-182,5,4,4,o.coat,7,4)
     }
   }
 }
 if(service){
   const {coat:c,base:k,tone:t}=o;
   const crown=form(0,c,[[1706,133,158,-11],[1745,138,155,-14],[1783,161,181,-19],[1795,156,179,-18],[1810,109,139,-16],[1818,5,12,-13]],.883,N,([x,y,z])=>[x,y-z*.061,z]);
   orb(0,1718,-122,132,12,104,graphite,N,6,([x,y,z])=>[x,y+z*.058,z]);
   b.band(crown,k,1707,1745,2,N);
   for(let y of [1712,1738,1784])b.band(crown,t,y,y+5,5,N);
   if(hi){
      const center=[0,1764,-202];
      for(let s of [-1,1]){
         orb(s*139,1731,-18,8,9,9,gold,9,6);
         for(let j=0;j<3;j++){
            let tip=[s*(.995-j*.12)*68,1771-j*10,-191];
            bar([0,1756-j*4,-201],tip,[7,3],3,gold,5);
            orb(...tip,4,4,4,ivory,7,4)
         }
      }
      orb(...center,23,22,8,gold,15,7);
      orb(0,1764,-209,14,14,5,0xbf3b25,9,5);
      for(let j=-1;j<=1;j++)b.box(j*6,1764,-214,1.6,7-j*2,1,ivory)
   }
 }
 if(extra==='cap'){
   form(0,o.coat,[[1712,135,160,-14],[1760,129,135,-16],[1814,81,97,-9],[1824,8,10,-17]],.974,hi?18:9);
   orb(0,1719,-134,124,9,102,o.base,hi?15:7,hi?5:3);
   if(hi){
      bar([0,1757,-166],[0,1758,-176],23,22,o.tone,6);
      orb(1,1825,-16,9,7,8,o.base,7,5)
   }
 }
 if((extra==='glass'||extra==='inspector'||o.i===19)&&hi){
    let g=o.i===19;
    for(let s of [-1,1]){
       let x=s*(g?58:43),y=g?1740:1646,z=g?-138:-148;
       let ring=Array.from({length:17},(_,i)=>[x+(g?51:39)*sin(tau*i/16),y+(g?43:28)*cos(tau*i/16),z]);
       line(ring,g?8:2.83,g?0xc98834:graphite,[0,0,1],5,g?19:3);
       if(g){
          bar([x,y,z+34],[x,y,z-19],41,36,0x232742,16);
          bar([x-24,y+4,z-20],[x-5,y+23,z-20],4,3,0x628bc6,4)
       }
       bar([x,y+8,z],[s*122,y+8,-42],g?12:2.7,g?9:2,graphite,4);
       bar([0,y+5,z],[s*9,y+5,z],g?7:3,g?15:2,g?0xe09a54:graphite,5)
    }
 }
 if(hi&&(extra==='clip'||extra==='flower'||o.i===18)){
   let flower=extra==='flower',s=o.i===18?-1:1,x=s*108,y=flower?1691:1698,z=flower?-86:-132;
   let petals=flower?9:5;
   for(let i=0;i<petals;i++){
     let a=i*tau/petals,pt=(r,v)=>[x+r*sin(v),y+r*cos(v),z+(flower?-5:1)];
     if(flower)orb(...pt(23,a),13,14,13,o.i===20?0xffafdb:o.tone,6,4);
     else quad([x,y,z-8],pt(14,a-.65),pt(30,a),pt(14,a+.65),o.tone)
   }
   orb(x,y,z-14,10,10,7,flower?gold:ivory,8,4)
 }
 feel(0)
}
