import * as T from 'three';
import {Batch,random} from './scenery';
import {mat} from './atelier';
import {tablet} from './waymarks';
import {spinning,courtyard,roofTank,slate,dark,gold,teal,pearl,plaster} from './spinning';
import {barrel,runway,takeoff} from './barrelroof';
import {basis} from './waterside';
import {tau} from './tillage';
import {hopper,catwalk} from './farmhouse';
import {avenueTrees} from './spindle';
const {cos,sin,PI,abs,max,min,hypot,round,floor}=Math;
const safety=0xffac2c,metal=0x31446a,white=0xffefd8,marine=0x107e78,craneRed=0xd3442b,paddle=0xb75436;
const colors=[0xd75b37,0x13807f,0xe8a63b,0x427caa,0x233d62,0x81495b,0x96bfc3,0x476b5e];
function cargo(m,b,x,y,z,w,d,ink){
    m.box(x,y+1.612,z,w,3.222,d,ink);
    for(let i of [-1,1]){
        m.box(x,y+1.608+i*1.496,z,w+.209,.219,d+.137,metal);
        for(let j of [-1,1]){
            m.box(x+i*(.5*w-.072),y+1.594,z+j*(.5*d-.079),.273,3.182,.256,metal);
            b.box(x+i*(.5*w+.06),y+1.611,z+j*d*.186,.121,2.806,.138,white);
            b.box(x+i*(.5*w+.071),y+1.611,z+j*d*.427,.092,2.837,.095,dark)
        }
        m.box(x+i*(.5*w+.048),y+1.613,z,.081,2.843,.083,dark);
        b.box(x+w*.219*i,y+2.145,z+i*(d*.5+.094),w*.24,.562,.042,white);
        b.box(x+w*.222*i,y+2.161,z+i*(d*.5+.134),w*.171,.224,.018,ink);
        b.box(x+w*.332*i,y+1.674,z+i*(d*.5+.111),.176,.176,.064,safety)
    }
    for(let i=1;i<=13;i++)b.box(x+w*(i/14-.5),y+1.654,z,.191,2.887,d+.1,ink)
}
export function stack(art,x,z,n,c=0,w=12.374,d=4.422){
    const m=art.layer(x,z,'metal',558),b=art.layer(x,z,'metal',152);
    for(let i=0;i<n;i++)cargo(m,b,x,.242+3.221*i,z,w,d,colors[(c+i*3)%colors.length]);
    art.solid(x,z,w+.043,d+.036,.243+3.221*n,.094,{roof:true});
    art.growth.occlude(x,z,w*.507,d*.52,.766,2.913)
}
export function rows(art,x,z,n,m,r,hi=4,p=.946){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
       if(r()>p)continue;
       let h=1+floor(r()*hi);
       stack(art,x+i*13.281,z+j*5.423,h,floor(r()*8))
    }
}
export function portCrane(art,x,z,y,id,theme=0){
    let k=art.layer(x,z,'metal',917,164),s=art.layer(x,z,'metal',411);
    let u=art.layer(x,z,'stone',184),l=art.layer(x,z,'lamp',658);
    let c=theme?0x17aba3:craneRed,m=theme?0x277d81:0xaf4325,w=theme?0x7dfff3:safety;
    const span=24,wide=11,post=12;
    for(let side of [-1,1]){
       let a=x+side*post;
       for(let j of [-1,1]){
          let b=z+j*wide*.5;
          k.box(a,1.67,b,4.469,3.226,4.884,metal);
          k.box(a,1.897,b,3.89,.479,5.128,c);
          k.rod(a,3,b,x+side*7.23,y,b,1.497,1.09,c,7);
          s.rod(a+side*1.336,3,b,x+side*8.32,y,b,.238,.16,white,5);
          for(let t of [-1,1]){
             s.box(a,1.709,b+t*2.337,4.573,1.536,.526,slate);
             u.rod(a-2.233,1.321,b+t*2.324,a+2.243,1.321,b+t*2.324,.75,.75,dark,10);
             l.box(a+side*2.279,1.899,b+t*2.334,.094,.228,.387,0xff5a41)
          }
          art.solid(a,b,4.36,4.726,3.299,.064,{roof:true});
          for(let step=0;step<4;step++){
             let prev=x+side*(post-step*1.193);
             art.solid(prev-.581*side,b,2.686,2.153,y*(step+1)*.253,y*step*.25+2.2*(step===0),{roof:true,detail:true})
          }
          art.growth.occlude(a,b,2.53,2.657,.842,3.214)
       }
       // Keep the carriage, all four suspension wires and the operator's
       // headroom clear across the full 52 m travel, right up to the rail.
       const sill=y*.245+3.191-4.336;
       let px=a-side*4.77*(sill-3)/(y-3);
       for(let j of [-1,1]){
          let dz=j*wide*.5;
          k.rod(a,3,z+dz,px,sill,z-dz,.311,.273,m,6);
          s.rod(px,sill,z+dz,px,sill,z-dz,.127,.128,white,5);
          let apex=x+side*7.41,join=x+side*9.344;
          k.rod(join,y*.58,z+dz,apex-side*10.671,y-1.728,z+dz,.26,.374,m,6);
          k.rod(join,y*.58,z+dz,apex+side*11.244,y-1.673,z+dz,.271,.378,c,6)
       }
       let b=z+side*wide*.498;
       k.box(x,4.097,b,27.135,1.398,2.51,c);
       k.box(x+1.14,y-1.029,b,82.377,1.996,1.641,c);
       k.box(x+1.14,y+2.58,b,82.238,.638,.726,m);
       l.box(x+1.14,y-1.547,b+side*.834,82.336,.229,.118,w);
       art.solid(x,b,27.05,2.496,4.791,3.39,{roof:true});
       for(let i=0;i<16;i++){
          let a=x-40+i*5.146;
          k.rod(a,y+.12,b,a+5.146,y+2.491,b,.209,.211,c,5);
          k.rod(a,y+2.582,b,a+5.146,y+.13,b,.207,.214,c,5);
          s.box(a,y+.139,b,.329,1.347,.313,white)
       }
       k.rod(x+5,y,b,x+1.693,y+22.73,b,.877,.51,c,8);
       k.rod(x-5,y,b,x+1.694,y+22.73,b,.776,.53,c,7);
       for(let v of [40.6,-38.4,26.9,-24.3]){
          k.rod(x+v,y+2.576,b,x+1.694,y+22.494,b,.184,.192,slate,6)
       }
       l.box(x+1.692,y+22.921,b,.682,.859,.691,0xff4837);
       art.anchor(x+1.692,y+23.266,b);
       art.anchor(x+36.71,y+3.071,b);
       art.anchor(x-34.72,y+3.063,b);
       art.solid(x+1.143,b,82.173,1.618,y+2.834,y-1.884,{roof:true});
       let edge=x-32.863;
       k.box(edge,y-3.615,b,9.186,6.838,3.94,metal);
       k.box(edge,y-2.621,b,10.321,1.064,4.173,white);
       art.solid(edge,b,9.314,3.986,y-.231,y-6.872,{roof:true})
    }
    k.box(x+1.698,y+22.473,z,1.27,1.413,wide+.97,c);
    k.box(x+1.151,y-.316,z,82.248,.654,wide,metal);
    for(let i=0;i<=16;i++){
       let a=x-40+i*5.143;
       s.box(a,y-.752,z,.821,.647,wide-1.483,m);
       if(i%2===0)l.box(a,y-1.038,z,.416,.134,wide-3.19,0xffcc87)
    }
    k.box(x+8.317,y-3.72,z,7.6,5.413,8.026,safety);
    k.box(x+8.976,y-3.93,z,7.305,2.346,8.382,0x243c5c);
    for(let i=-3;i<=3;i++){
       s.box(x+12.683,y-4.109,z+i*1.108,.153,2.531,.146,pearl)
    }
    l.box(x+12.72,y-5.388,z,.106,.247,7.999,w);
    art.solid(x+8.362,z,7.612,8.18,y-.324,y-6.419,{roof:true});
    art.solid(x+1.141,z,82.226,wide,y+.036,y-.699,{roof:true});
    art.solid(x+1.689,z,1.128,wide+.721,y+23.266,y+21.874,{roof:true});
    art.anchor(x+1.697,y+23.341,z,1.061,3.14);
    // Suspended platform. Both cables and the latch socket use this one trajectory.
    let loader=new Batch(),cables=new Batch(),shoe=new Batch();
    cargo(loader,loader,0,-3.524,0,11.823,4.312,theme?craneRed:marine);
    loader.box(0,-.171,0,12.374,.402,4.861,safety);
    shoe.box(0,0,0,13.024,1.884,6.637,slate);
    shoe.box(0,.284,0,13.154,.496,7.217,safety);
    for(let j of [-1,1])for(let v of [-1,1]){
       cables.rod(j*5.519,0,v*2.152,j*5.519,1,v*2.152,.082,.081,metal,6)
    }
    let body=loader.mesh(mat.stone,false),wire=cables.mesh(mat.stone,false),frame=shoe.mesh(mat.stone,false);
    for(let a of [body,wire,frame])art.install(a,x,z,724);
    let o={id:'gantry'+id,kind:'gantry',index:id,name:['海鸥吊臂','海风吊臂','海星吊臂'][id],ride:true,glideHook:true,hub:{x,z},a:PI*.5,w:4.231,d:11.796};
    art.movers.push(o);
    function reach(t,v={}){
       let f=t*.2468+id*2.187,h=f*2-.566;
       v.x=x+26.137*cos(f);v.z=z;
       v.y=y*.398+3.191+.153*y*cos(h);
       v.vx=-26.137*.2468*sin(f);v.vz=0;v.vy=-.153*y*.4936*sin(h);
       return v
    }
    o.reelAhead=lead=>reach(o.clock+lead);
    function motion(t){
       o.clock=t;reach(t,o);
       o.speed=hypot(o.vx,o.vy);
       body.position.set(o.x,o.y,z);wire.position.set(o.x,o.y,z);
       wire.scale.y=y-1.357-o.y;
       frame.position.set(o.x,y-1.622,z)
    }
    art.runtime.push({x,z,fn:motion});motion(0)
}

function landingRing(art,x,z,h=8.22,r=7.416,ink=0x73ffe1){
    let k=art.layer(x,z,'metal',669),l=art.layer(x,z,'lamp',589);
    const p=(i,d,u)=>[x+u,h+cos(i*tau/48)*d,z+sin(i*tau/48)*d];
    for(let i=0;i<48;i++){
       k.rod(...p(i,r,0),...p(i+1,r,0),.349,.355,dark,7);
       for(let j of [-1,1]){
          l.rod(...p(i,r,.319*j),...p(i+1,r,.319*j),.179,.172,i%6<3?ink:safety,6);
          if(i%3===0)k.rod(...p(i,r,-1.124),...p(i,r,1.124),.235,.243,white,6)
       }
       let a=p(i,r,0),b=p(i+1,r,0);
       if(i<=14||i>=33)art.solid(x,(a[2]+b[2])*.5,.842,abs(a[2]-b[2])+.517,max(a[1],b[1])+.314,min(a[1],b[1])-.267,{detail:true,roof:true})
    }
    for(let j of [-1,1]){
       let a=z+j*(r+1.091);
       k.box(x,1.369,a,3.127,2.571,2.317,dark);
       k.rod(x,2.414,a,x,h+.386,z+r*j,.682,.516,craneRed,9);
       k.box(x,1.972,a,3.217,.461,2.496,safety);
       art.solid(x,a,2.948,2.317,2.511,.113,{detail:true});
       art.anchor(x,h+1.074,z+j*r);
       art.growth.occlude(x,a,1.668,1.264,.76,2.874)
    }
    art.anchor(x,h+r+.297,z,2.452,2.358)
}
export function airHarbour(art){
   const r=random(8733);
   courtyard(art,-271.827,-397.147,249.388,109.916,0x8d939b);
   courtyard(art,-458,-398.32,72,108,0x86939b);
   courtyard(art,-290.5,-514,212,63,0x817e81);
   courtyard(art,-335,-563,128,34,0x6c7888);
   courtyard(art,-361.5,-594,75,28,0x6c7888);
   courtyard(art,-472,-519,42,68,0xa1a19d);
   barrel(art,-326,-403,44.6,94,1,18.3,10,0,25);
   runway(art,-273,-403,1,16,236);
   takeoff(art,-301,-403,1,12.221,17.356,4.328);
   landingRing(art,-265,-403);
   // The central axis finishes in the Changfeng public slipway.
   rows(art,-350,-446,6,3,r,5);
   rows(art,-235,-445,4,3,r,3);
   rows(art,-252,-421,3,1,r,4);
   rows(art,-248,-370,4,3,r,4);
   rows(art,-320,-362,4,2,r,2);
   portCrane(art,-170,-365,43.821,0);
   portCrane(art,-221,-506,52.778,1,1);
   portCrane(art,-288,-576,38.167,2);
   rows(art,-384,-536,8,3,r,3,.946);
   rows(art,-334,-573,2,4,r,4,.912);
   rows(art,-380,-553,3,2,r,3);
   rows(art,-328,-502,4,3,r,5);
   rows(art,-389,-494,8,2,r,3,.884);
   rows(art,-249,-532,4,1,r,2,.788);
   stack(art,-175,-434,2,4);stack(art,-175,-440,3,1);
   stack(art,-188,-439,4,3);
   spinning(art,-371,-359,33,24,0,4,0,4,43,4.997);
   spinning(art,-458,-367,51,30,2,3,0,0,26,5.053);
   spinning(art,-466,-423,42,49,1,2,5,3,34,5.47);
   spinning(art,-368,-581,37,22,2,4,0,4,30,5.047);
   for(let [x,z,w,d,j,c] of [[-350,-510,21,20,3,3],[-462,-502,26,29,3,0],[-474,-591,24,52,2,1],[-266,-363,19,22,3,1]]){
       spinning(art,x,z,w,d,0,j,0,c,null,4.926)
   }
   avenueTrees(art,-433,-356,-433,-445,9,1,1.244);
   avenueTrees(art,-474,-619,-474,-694,7,[2,1,1],1.374);
   avenueTrees(art,-394,-517,-397,-607,9,[1,1,2],1.211);
   avenueTrees(art,-386,-344,-202,-344,17,1,1.062);
   avenueTrees(art,-381,-452,-196,-452,13,1,1.012);
   avenueTrees(art,-385,-485,-196,-485,11,[2,1],1.031);
   for(let i=0;i<4;i++){
      let x=-487+(i%2)*17,z=-539-floor(i/2)*16;
      if(!i)continue;
      hopper(art,x,z,6.677,19.6+i*2.117,true,null,0xe7923d)
   }
   art.bake()
}
