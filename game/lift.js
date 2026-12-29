import * as T from 'three';
import {Batch} from './scenery';
import {mat} from './atelier';
import {beam} from './tillage';
import {stairRun} from './veranda';
import {basis} from './waterside';
import {hillside} from './estuary';
import {tablet} from './waymarks';
import {liftLines,gradeAt,carAt,trimWoods,wire,track} from './cableway';
const {PI,sin,cos,hypot,atan2,round,floor,abs,min,max}=Math;
const pipe=0xffead0,iron=0x31445c,gun=0x243447,wall=0xddddd7,gold=0xf8b545,red=0xda4225;
function carriage(line,dir){
    let skin=line.color,mesh=new T.Group();
    const k=new Batch(),glass=new Batch(),lamp=new Batch(),hull=new Batch();
    const corners=[[-1.276,-2.279],[1.276,-2.279],[1.927,-1.673],[1.927,1.673],[1.276,2.279],[-1.276,2.279],[-1.927,1.673],[-1.927,-1.673]];
    function band(layer,u,v,lo,hi,c){
       for(let j=0;j<8;j++){
         let [x,z]=corners[j],[a,b]=corners[(j+1)%8];
         let p=[x*u,lo,z*u],q=[a*u,lo,b*u],s=[a*v,hi,b*v],r=[x*v,hi,z*v];
         layer.face(p,r,s,q,c)
       }
    }
    for(let [u,v,a,b,c,p] of [
       [.81,.931,-3.823,-3.597,gun],[.931,1,-3.597,-3.263,skin],[1,1,-3.266,-2.592,skin],
       [1.009,1.009,-3.139,-3.044,pipe],[1.012,1.012,-2.697,-2.519,gun],
       [1,1.043,-2.517,-1.1,0x407396,glass],[1.043,1.043,-1.144,-1.059,gun],
       [1.043,.952,-1.059,-.486,0x467996,glass],[.959,.961,-.504,-.411,gold,lamp],
       [.969,.976,-.416,-.19,skin],[.971,.816,-.19,0,pipe]
    ])band(p||k,u,v,a,b,c);
    for(let [i,[x,z]] of corners.entries()){
       let [u,v]=corners[(i+1)%8];
       hull.face([0,0,0],[u*.816,0,v*.816],[x*.816,0,z*.816],null,iron);
       hull.face([0,-3.816,0],[x*.826,-3.816,z*.826],[u*.826,-3.816,v*.826],null,iron);
       k.rod(x,-2.616,z,x*1.043,-1.059,z*1.043,.087,.094,gun,6);
       k.rod(x*1.043,-1.1,z*1.043,x*.95,-.438,z*.95,.091,.083,gun,6)
    }
    for(let d of [-1,1]){
       k.box(1.971*d,-1.874,0,.159,1.429,.093,wall);
       for(let n of [-1,1]){
          k.box(d*1.957,-2.166,n*1.118,.152,2.159,.074,gun);
          k.box(d*1.968,-3.164,n*1.118,.057,.732,.064,gun);
          k.box(d*1.958,-3.012,.545*n,.049,.269,.628,pipe);
          lamp.box(n*.849,-3.339,2.269*d,.341,.133,.094,d>0?0xff432f:0xfff0ba)
       }
       k.box(d*1.5,.027,0,.078,.086,3.34,gold);
       k.box(0,.027,d*1.711,2.558,.044,.051,pipe);
       k.box(0,-3.569,d*2.185,1.989,.141,.131,iron);
       k.box(0,-.083,d*1.987,1.632,.226,.131,skin)
    }
    for(let i=0;i<=11;i++)k.box(-1.254+.228*i,.022,0,.175,.041,3.396,0x4b5e6e);
    // The suspension yoke curves back over the roof walk.
    for(let s of [-1,1]){
       let x=1.699*dir,z=s*.721;
       k.rod(x,-.173,z,x*1.046,1.496,z*.58,.097,.104,pipe,7);
       k.rod(x*1.046,1.496,z*.58,x*.94,2.757,z*.37,.112,.133,gun,7);
       k.rod(x*.94,2.757,z*.37,.188*dir,3.526,z*.491,.148,.136,gun,7);
       k.box(1.669*dir,.249,z*.817,.413,.696,.249,iron)
    }
    k.box(0,3.477,0,.647,.275,1.162,iron);
    k.rod(-.297,3.577,0,.297,3.577,0,.281,.281,gold,12);
    mesh.add(k.mesh(mat.stone),glass.mesh(mat.glass,false),lamp.mesh(mat.lamp,false),hull.mesh(mat.stone));
    const wheel=new Batch();
    wheel.box(0,-.158,0,.359,.331,1.962,gun);
    for(let s of [-1,1]){
       wheel.rod(-.294,.212,s*.574,.294,.212,s*.574,.237,.237,gun,12);
       wheel.rod(-.314,.212,s*.574,.314,.212,s*.574,.136,.136,gold,12);
       wheel.box(0,.212,s*.574,.641,.206,.206,iron)
    }
    let rocker=wheel.mesh(mat.stone);rocker.position.y=wire;mesh.add(rocker);
    return {mesh,rocker}
}
function pylon(art,line,index){
    const [f]=line.nodes[index];
    let {x,y,z}=gradeAt(line,f,0),end=index===0||index===line.nodes.length-1;
    let high=y+wire;
    let a=-line.angle,o=basis(x,z,a);
    let s=art.layer(x,z,'stone',815),l=art.layer(x,z,'lamp',730),k=art.layer(x,z,'stone',298);
    let ground=hillside(x,z);
    let main=line.color;
    const bar=(k,u,h,v,w,H,d,c)=>o.cuboid(k,u,h,v,w,H,d,c);
    if(end){
       let top=y-3.719,down=index===0?1:-1;
       bar(s,0,top-.573,0,14.44,1.147,9.843,iron);
       bar(s,0,top-.185,0,14.693,.444,9.944,wall);
       bar(s,0,top+.061,0,14.437,.031,9.623,0x80796e);
       // The plateau is a few metres above soil. Its contact is divided into
       // small overlapping tiles to approximate the rotated perimeter.
       for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
          let [u,,v]=o.xyz(i*2.02,0,j*1.922);
          art.solid(u,v,2.244,2.117,top+.079,top-1.24,{detail:true})
       }
       for(let u of [-1,1])for(let v of [-1,1]){
           let [dx,,dz]=o.xyz(u*6.311,top,v*3.944);
           let low=hillside(dx,dz);
           s.rod(dx,low-1.4,dz,dx,top,dz,.742,.574,iron,8);
           s.rod(dx,top,dz,dx,high+1.247,dz,.286,.238,wall,8);
           bar(l,u*6.311,top+2.888,v*3.944,.526,.593,.538,gold);
           art.pole(dx,dz,.32,high+1.516,low);
           bar(s,u*6.311,high+1.242,0,.561,.717,9.702,iron)
       }
       for(let dir of [-1,1]){
          bar(s,0,high+1.484,dir*4.116,14.612,1.086,.761,main);
          bar(l,0,high+1.006,dir*4.112,14.764,.113,.829,0xffd9a3);
          bar(k,dir*6.831,top+.858,0,.093,.181,9.514,main);
          bar(k,dir*6.831,top+.482,0,.068,.083,9.514,iron);
          for(let j=-4;j<=4;j++)bar(k,dir*6.831,top+.427,j*1.066,.121,.861,.121,iron);
          bar(s,dir*5.612,top+.113,0,.216,.052,9.311,gold);
          let [u,,v]=o.xyz(0,0,dir*4.624);
          tablet(art,line.index+(index?1:0),u,high+1.76,v,6.227,1.549,a+(dir<0?PI:0));
          let [p,,q]=o.xyz(0,0,dir*4.993);
          tablet(art,4+line.index,p,top-.569,q,4.447,1.111,a+(dir<0?PI:0))
       }
       bar(s,0,high+2.061,0,14.934,.419,9.479,pipe);
       bar(s,0,high+2.285,-2.861*down,13.896,.158,3.094,0x3e6076);
       for(let i=-5;i<=5;i++)bar(k,i*1.163,high+2.379,-2.861*down,.043,.044,3.019,pipe);
       art.solid(x,z,11.138,9.058,high+2.331,high+1.252,{roof:true});
       art.anchor(x,high+2.667,z);
       const run=6.481+max(0,top-ground-3.23)*.928;
       let start=o.xyz(0,0,(4.919+run)*down),finish=o.xyz(0,0,4.923*down);
       let ao=hillside(start[0],start[2]);
       stairRun(art,start[0],start[2],finish[0],finish[2],ao,top+.065,2.96,0x586b7b,main);
       let gate=2.378;
       for(let j=-1;j<=1;j++)bar(l,j*.562,top+.364,4.816*down,.351,.581,.191,j?gold:0x9df9d9);
       bar(s,0,top+.217,4.692*down,gate,.389,.271,gun)
    }else{
       let h=high-ground;
       s.rod(x,ground-2.483,z,x,high+.414,z,.891,.416,iron,10);
       s.rod(x,ground-2.652,z,x,ground+1.193,z,1.374,1.038,wall,8);
       for(let i=0;i<3;i++){
           let p=high-2.817-i*1.171;
           s.rod(x,p,z,x,p+.533,z,.558,.562,red,9)
       }
       art.pole(x,z,.724,high+.852,ground-2.217);
       bar(s,0,high+1.116,0,10.848,.556,1.521,iron);
       for(let i of [-1,1]){
          let [px,,pz]=o.xyz(i*4.631,0,0);
          s.rod(x,high-2.129,z,px,high+1.176,pz,.163,.198,pipe,6);
          bar(s,i*5.117,high+1.553,0,.811,.754,1.436,main);
          bar(l,i*5.117,high+1.998,0,.523,.221,.894,gold);
          art.anchor(px,high+2.11,pz)
       }
       for(let j=0;j<h;j+=5.241)bar(k,0,ground+j,.768,.597,.189,.321,iron)
    }
    for(let side of [-1,1]){
       bar(k,side*track,high+.717,0,.539,1.266,.532,iron);
       for(let i=-1;i<=1;i++)bar(k,side*track,high+.478,i*.472,.496,.563,.316,gold)
    }
}
export function lift(art){
   for(let line of liftLines){
      let nodes=line.nodes;
      for(let j=0;j<nodes.length;j++)pylon(art,line,j);
      const x=line.x+line.dx*.5,z=line.z+line.dz*.5;
      for(let dir of [-1,1]){
         let i=2*line.index+(dir>0?1:0);
         let o={id:'lift'+i,index:i,kind:'lift',name:line.name+'缆车',line:line.index,across:dir,axis:line.angle,w:3.141,d:3.611,glideHook:true,ride:true,hub:{x,z}};
         art.movers.push(o);
         for(let j=1;j<nodes.length;j++){
            let hi=nodes[j][0],low=nodes[j-1][0],steps=12;
            let last=gradeAt(line,low,track*dir);
            let k=art.layer(last.x,last.z,'stone',771),l=art.layer(last.x,last.z,'lamp',662);
            for(let s=1;s<=steps;s++){
               let p=gradeAt(line,low+(hi-low)*s/steps,track*dir);
               k.rod(last.x,last.y+wire,last.z,p.x,p.y+wire,p.z,.069,.069,gun,4);
               k.rod(last.x,last.y+wire+.766,last.z,p.x,p.y+wire+.766,p.z,.052,.052,iron,3);
               if(s%3===1)l.box(p.x,p.y+wire+.767,p.z,.244,.193,.236,0xffbb61);
               last=p
            }
         }
         let {mesh,rocker}=carriage(line,-dir);
         art.install(mesh,x,z,683);
         const chain={};
         function step(t){
            carAt(line,t,dir,o);
            mesh.position.set(o.x,o.y,o.z);mesh.rotation.y=-line.angle;
            let q=gradeAt(line,o.progress,track*dir,chain,1);
            rocker.rotation.x=atan2(q.vy,line.length)
         }
         step(0);art.runtime.push({x,z,fn:step})
      }
   }
   trimWoods(art.growth.flora)
}
