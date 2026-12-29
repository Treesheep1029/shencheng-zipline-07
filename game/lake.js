import {piers} from './jetty';
import {hillside} from './estuary';
import {basin} from './county';
import {beacon} from './beacon';
import {teahouse,basis} from './waterside';
import {gardenGate,laneSlabs,disk,post,hoop} from './veranda';
import {gardenHall,pagoda} from './kiln';
import {tau} from './tillage';
import {tablet} from './waymarks';
import {random} from './scenery';
const {max,min,floor,abs,PI,sin,cos,hypot}=Math;
const cedar=0x623825,bow=0xc16937,mast=0x28465d,rust=0xe73d29,day=0xffdd61,wash=0xf7edda,rope=0xc59f68;
function station(art,p){
   let {x,z,h,a,id,i}=p,r=random(1431+i);
   let o=basis(x,z,a),{cuboid:block,xyz}=o;
   let k=art.layer(x,z,'stone',416),l=art.layer(x,z,'lamp',519),g=art.layer(x,z,'stone',156,112);
   const y=.642;
   block(k,0,y-.177,-h*.5,4.189,.322,h,cedar);
   block(k,0,y-.2,-1.489,7.47,.29,3.51,cedar);
   o.solid(art,0,y+.034,-h*.5,4.163,h,.21,{detail:true});
   o.solid(art,0,y+.034,-1.49,7.45,3.51,.21,{detail:true});
   let n=Math.ceil(h/.471);
   for(let j=-1;j<n;j++){
      let w=j<7?7.52:4.18,b=-h*(j+.5)/n;
      block(k,0,y,b,w,.061,h/n-.013,[0xb67847,0xa46b46,0x926444,0xad7044][floor(r()*4)]);
      for(let s of [-1,1])block(g,s*(w*.5-.192),y+.041,b,.038,.03,.041,mast)
   }
   for(let s of [-1,1]){
      for(let j=0;j<6;j++){
         let end=j<2,u=s*(end?3.633:2.011),v=j===0?.321:j===1?-3.203:-3.466-(h-3.518)*(j-2)/3;
         let top=y+(j===0?1.508:j===5?1.17:.715);
         let [a,,d]=xyz(u,0,v);
         k.rod(a,-1.592,d,a,top,d,.225,.191,cedar,9);
         k.rod(a,top-.162,d,a,top+.039,d,.236,.241,mast,10);
         k.rod(a,top+.039,d,a,top+.201,d,.252,.02,mast,9);
         if(j===0){
            l.rod(a,top+.15,d,a,top+.747,d,.165,.227,i%2?0xffbe3d:0x96fcea,8);
            k.rod(a,top+.741,d,a,top+.972,d,.237,.032,mast,9)
         }
         if(j>=2&&j<5){
            for(let level of [.28,.62]){
               let q=(f)=>xyz(u,y+level-.148*4*f*(1-f),v-(h-3.518)/3*f);
               for(let t=0;t<5;t++)k.rod(...q(t*.2),...q((t+1)*.2),.031,.032,rope,4)
            }
         }
      }
      for(let j=0;j<5;j++){
         block(k,s*1.659,y+.03,-1.44-j*.813,.484,.036,.173,day)
      }
   }
   block(k,-1.845,y+2.062,-3.781,.141,4.223,.183,mast);
   tablet(art,id,...xyz(-.809,y+3.631,-3.62),2.71,.744,a);
   let [cx,,cz]=xyz(2.028,0,-4.92),q=t=>[cx+.516*cos(t)*cos(a),1.526+.516*sin(t),cz-.516*cos(t)*sin(a)];
   for(let t=0;t<28;t++)k.rod(...q(t*tau/28),...q((t+1)*tau/28),.132,.143,(t+1)%7<2?wash:rust,6);
   block(k,2.047,1.475,-5.176,.126,1.802,.142,inkblue);
   block(k,2.047,2.174,-5.176,.552,.093,.244,bow);
   for(let u of [-3.36,3.36]){
      block(g,u,.873,-.71,.494,.11,.326,mast);
      block(k,u,.739,-.71,.138,.226,.178,inkblue)
   }
   let b=xyz(-1.842,y+4.193,-3.781);
   art.anchor(...b,.621,.718)
}
const inkblue=0x233d50;
function base(art,x,z,w,d,y,col=0x8c837d,shallow=1.22){
   let o=art.layer(x,z,'stone',597);
   for(let i of [-.51,0,.51])for(let j of [-.51,0,.51])shallow=max(shallow,y-hillside(x+w*i,z+d*j)+.312);
   if(shallow>2.66){
      let p=art.layer(x,z,'stone',233);
      for(let j=.761;j<shallow;j+=1.447)p.box(x,y-j,z,w+.081,.101,d+.091,0x544c4b);
      for(let i of [-1,1])for(let j of [-1,1]){
           let a=x+i*(w*.5-.159),b=z+j*(d*.5-.154);
           o.box(a,y-shallow*.491,b,.636,shallow,.64,0x70574a);
           p.box(a,y-.271,b,.792,.503,.779,0xb48655)
      }
   }
   o.box(x,y-shallow*.5-.104,z,w,shallow,d,col);
   o.box(x,y-.108,z,w+.21,.215,d+.21,0xd6c3a8);
   art.solid(x,z,w,d,y,y-shallow-.18,{detail:true})
}
function palms(art,r,out){
   const {add}=art.growth;
   const dense=(x,z)=>.886*sin(x*.072-z*.031)+.584*cos(x*.148-z*.113)+.329*sin(x*.042+z*.268);
   for(let x=-324;x<2;x+=4.57){
      for(let n=697;n<1236;n+=4.76){
         let a=x+(r()-.5)*4.32,b=n+(r()-.5)*4.25;
         let beach=basin(a,b);
         if(beach> -2.391||out(a,-b,2.21))continue;
         let body=dense(a,b);
         if(r()>.56+body*.342+(beach>-7?.24:0))continue;
         let willow=beach>-9.74&&r()<.79;
         let tall=b<975&&a< -221||b<1015&&a>-121;
         let type=willow?2:r()<(tall?.55:.17)?1:3;
         let size=(.428+.783*r())*(type===1?.811:1);
         let y=hillside(a,-b);
         if(!willow&&r()<.284){
            art.plant(a,-b,size*1.26,r()<.672?0:2,y-.175,1.13)
         }else add(a,-b,y-.111,size,type,1.099)
      }
   }
}
function islands(art){
   let roads=[],used=[];
   let r=random(2213991);
   let reserve=(x,z,w=10,d=w)=>used.push({x,z,w,d});
   const out=(x,z,pad=0)=>{
     if(used.some(k=>abs(k.x-x)<k.w+pad&&abs(k.z-z)<k.d+pad))return true;
     for(let k of roads){
        let dx=x-k.x,dz=z-k.z;
        let t=max(0,min(1,(dx*k.a+dz*k.b)*k.f));
        if(hypot(dx-k.a*t,dz-k.b*t)<k.w+pad)return true
     }
     return piers.some(p=>abs(x-p.x+p.s*p.h*.5)<pad+3.42+abs(p.s)*p.h*.5&&abs(z-p.z+p.c*p.h*.5)<pad+3.42+abs(p.c)*p.h*.5)
   };
   function walk(path,w=3.98,lanterns=0,offset=.053){
      for(let i=1;i<path.length;i++){
         let [x,n]=path[i-1],[u,m]=path[i],z=-n,v=-m;
         laneSlabs(art,x,z,u,v,w,0xb5957a,0x836859,offset);
         let a=u-x,b=v-z,len=hypot(a,b);
         roads.push({x,z,a,b,f:1/len**2,w:w*.5});
         if(!lanterns)continue;
         let cnt=Math.max(1,Math.round(len/13.246));
         for(let j=0;j<cnt;j++){
            let t=(.41+j)/cnt;
            for(let s of [-1,1]){
               if(lanterns===1&&s!==(i+j&1?1:-1))continue;
               let h=s*(w*.5+.568),cx=x+t*a+b*h/len,cz=z+t*b-a*h/len;
               if(basin(cx,-cz)<-3.412)post(art,cx,hillside(cx,cz),cz,.835)
            }
         }
      }
   }
   function pavilion(x,n,y,window=false,a=0,banner=0){
      reserve(x,-n,6.672,5.586);
      base(art,x,-n,12.34,10.089,y+.034,0x857b69,2.528);
      gardenHall(art,x,-n,y+.024,false,window,a,!banner);
      if(banner){
         let o=basis(x,-n,a);
         tablet(art,banner,...o.xyz(0,y+4.127,4.639),4.811,1.217,a)
      }
   }
   function cottage(x,n,w,d,a,id,h,y,front=false){
      reserve(x,-n,w*.5+1.755,d*.5+1.938);
      base(art,x,-n,w+.843,d+.776,y,0x787674,3.11);
      teahouse(art,x,-n,w,d,a,h,front,id,r,y+.017)
   }
   reserve(-154,-1019,21.59,14.165);
   reserve(-157,-1035,7.98,5.261);
   const cap=art.layer(-152,-1021,'pavers',579);
   disk(cap,-151,28.673,-1021,18.158,0xc7b190,48);
   hoop(cap,-151,28.676,-1021,18.026,.087,.22,0xa37b5a,48);
   hoop(cap,-151,28.687,-1021,14.156,0,.21,0x967057,48);
   walk([[-164,1014],[-164,1001],[-161,989],[-163,970],[-159,959],[-148,947],[-149,929],[-149,913]],4.368,2,.102);
   walk([[-168,997],[-186,974],[-192,955],[-186,937],[-167,925],[-167,907]],3.577,1,.115);
   walk([[-153,1003],[-147,979],[-134,968],[-133,954],[-148,947]],3.61,1,.116);
   walk([[-148,1007],[-148,992],[-120,993],[-104,1011],[-87,1029],[-81,1028]],3.74,1,.082);
   walk([[-170,1025],[-179,1031],[-195,1038],[-211,1030],[-227,1030]],3.641,2,.089);
   walk([[-154,1026],[-154,1041],[-138,1062],[-138,1086],[-130,1108],[-121,1129],[-101,1141],[-73,1155],[-61,1155]],4.58,2,.092);
   walk([[-138,1062],[-120,1048],[-104,1011]],3.83,1);
   gardenGate(art,-164,28.132,-1002.91,0,16,6.812);
   gardenGate(art,-149,hillside(-149,-939),-939,0,30,7.01);
   pavilion(-127,979,22.668,true,0,17);
   pavilion(-177,935,10.18,true,0,18);
   pavilion(-124,1042,27.51);
   cottage(-140,1039,10.68,7.969,PI,22,1,28.704);
   cottage(-185,1013,9.131,8.211,PI*.5,7,2,26.25);
   cottage(-181,1050,10.12,8.326,0,24,1,25.01,true);
   walk([[-186,1051],[-181,1033]],3.69,1);
   for(let q of [[-131,1028],[-134,1034],[-138,1004],[-129,1017],[-147,1049],[-172,1039],[-179,1036],[-160,1037],[-177,1018],[-180,1024],[-136,1013]]){
      let [x,n]=q;
      art.plant(x,-n,1.154+(r()-.5)*.313,r()<.86?0:2,hillside(x,-n)-.22,1.149)
   }
   // Four island hamlets. The library and the book stalls share a courtyard.
   cottage(-98,1164,21.486,11.615,0,4,2,.473,true);
   cottage(-81,1137,12.811,9.873,PI*.5,26,1,.437,true);
   cottage(-114,1154,9.923,9.631,PI*.5,19,2,.532);
   cottage(-83,1172,7.478,8.386,0,10,1,.317);
   pavilion(-97,1117,.377);
   walk([[-103,1138],[-98,1154],[-72,1155]],4.19,2);
   walk([[-97,1121],[-97,1144]],3.6,1);
   gardenGate(art,-70,.21,-1155,PI*.5,40,6.33);
   base(art,-265.7,-783,17.77,18.326,13.197,0x544438,1.66);
   pagoda(art,-265.7,-783,13.254,5,.967,true);reserve(-265.7,-783,9.824);
   walk([[-262,712],[-262,736],[-259,756],[-262,774]],4.23,2,.093);
   walk([[-258,778],[-246,775],[-228,778],[-208,780]],3.876,2,.088);
   walk([[-275,782],[-293,779],[-292,761],[-269,754],[-259,756]],3.213,1,.09);
   gardenGate(art,-262,.32,-724,0,17,7.414);
   pavilion(-268,752,7.647);
   cottage(-281,791,10.216,8.019,0,23,1,12.771);
   cottage(-248,790,10.216,8.019,0,11,2,12.74,true);
   // Reedy archipelago.
   pavilion(-272,1199,.351,true,0,19);
   cottage(-288,1195,9.81,8.13,0,5,2,.366);
   cottage(-255,1194,10.61,8.181,0,0,1,.365,true);
   walk([[-273,1167],[-273,1194]],4.073,2);
   walk([[-294,1187],[-248,1187]],3.711,1);
   pavilion(-39,757,.417,true,PI,18);
   cottage(-53,767,9.916,8.281,PI,23,1,.367,true);
   walk([[-39,761],[-39,779]],4.817,2);
   walk([[-56,774],[-19,774]],3.171,1);
   for(let p of piers)station(art,p);
   palms(art,r,out);
   art.growth.mow(-163,-960,175,276,(x,z)=>out(x,z,1.24));
   return out
}
export function lake(art){
    beacon(art);
    islands(art)
}
