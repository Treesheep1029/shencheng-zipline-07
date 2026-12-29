import {skyNodes,skyMiles,skySample,northWidth,aerialEdge,turns,aerialBoost,flyover} from './twinloop';
import {beam,tau} from './tillage';
import {tablet} from './waymarks';
import {laneAt} from './backroad';
import {hillside} from './estuary';
import {disk,hoop} from './veranda';
import {slate,plaster,pearl,dark,gold,azure,teal,ore} from './spinning';
const {sin,cos,atan2,abs,PI,min,max,floor,round,hypot}=Math;
const crete=0x93929a,steel=0x414959,ink=0x273344,white=0xffeedb,tangerine=0xf65830,shade=0x883533,aqua=0x29e8ff,blue=0x187f93,accent=0xffb435;
const top=northWidth,orange=0xff6b32,light=0x63f2ff;
const lit=(p,side=1)=>p.s>608===(side===1)?light:orange;
const paint=(p,side=1)=>p.s>608===(side===1)?blue:tangerine;
const axis=(s,u=0,h=0)=>aerialEdge(skySample(s),u,h);
function slab(art,p,q,i){
   let x=p.x,z=p.z,b=art.layer(x,z,'metal',911,164),t=art.layer(x,z,'overpass',1027,164);
   let lamp=art.layer(x,z,'lamp',874,164),m=art.layer(x,z,'stone',844,164),trim=art.layer(x,z,'metal',214);
   let a=(d,h)=>aerialEdge(p,d,h),c=(d,h)=>aerialEdge(q,d,h);
   let wrap=(k,d,e,r,j,col)=>k.face(a(d,r),a(e,j),c(e,j),c(d,r),col);
   wrap(t,-top,top,0,0,0x525772);
   (t.uv??=[]).push(-top,p.s,top,p.s,top,q.s,-top,q.s);
   wrap(m,-top+.192,top-.192,-.923,-.923,0x656474);
   const low=min(p.s,skyMiles-p.s);
   for(let f of [-1,1]){
       let u=top*f,e=lit(p,f),color=paint(p,f);
       wrap(m,u*.974,u,-.923,-.472,steel);
       wrap(m,u,u,-.473,.023,crete);
       wrap(m,u*.526,u*.58,-.917,-1.124,steel);
       wrap(m,u*.583,u*.682,-1.12,-1.121,slate);
       wrap(m,u*.685,u*.721,-1.12,-.917,steel);
       if(low<5.61)continue;
       // Continuous outer beam, recessed rear red lights and a lower kickrail.
       wrap(b,u-.411*f,u-.387*f,0,.39,pearl);
       wrap(b,u-.388*f,u-.216*f,.39,.738,i%8<4?color:plaster);
       wrap(b,u-.215*f,u+.179*f,.739,.738,steel);
       wrap(b,u+.18*f,u+.18*f,.741,-.223,color);
       wrap(lamp,u+.19*f,u+.19*f,.36,.549,e);
       wrap(lamp,u-.406*f,u-.434*f,.317,.181,e);
       wrap(trim,u,u,.996,1.136,ink);
       if(i%2===0){
           trim.rod(...a(u,.688),...a(u,1.081),.069,.063,steel,5);
           if(i%6===0){
              lamp.rod(...a(u,1.043),...a(u,1.27),.109,.096,e,6);
              trim.rod(...a(u,1.171),...a(u-.417*f,1.137),.054,.051,pearl,4)
           }
       }
       if(low>61&&i%12===1){
          const X=a(u,.867);
          art.anchor(...X,1.42,1.56)
       }
       if(low<62){
          wrap(m,u-.119*f,u-.119*f,-.843,-p.y-.161,0x787583)
       }
   }
   if(low<64){
      let A=a(-top+.317,-.929),C=c(top-.317,-.929),B=a(top-.317,-.929),D=c(-top+.317,-.929);
      let high=max(A[1],C[1],B[1],D[1]);
      if(high>.624){
         const blocks=5;
         for(let j=0;j<blocks;j++){
            let d=(j/blocks-.5)*2*(top-.371),e=d+2*(top-.371)/blocks;
            let r=a(d,-1.077),s=a(e,-1.077),u=c(d,-1.077),v=c(e,-1.077);
            let x=(r[0]+s[0]+u[0]+v[0])*.25,z=(r[2]+s[2]+u[2]+v[2])*.25;
            art.solid(x,z,abs(s[0]-r[0])+abs(u[0]-r[0]),abs(s[2]-r[2])+abs(u[2]-r[2]),high,.075,{detail:true})
         }
      }
   }
   if(i%4===0&&low>66){
       b.rod(...a(top-.091,-.722),...a(-top+.091,-.722),.108,.136,0x455779,5)
   }
   if(i%7===0&&low<70)art.growth.occlude(x,z,abs(p.fz)*7.84+2.1,abs(p.fx)*7.84+2.1,.426,3.179)
}
function girder(art,s,d=0,h2=0){
   const p=skySample(s),x=p.x,z=p.z;
   const m=art.layer(x,z,'stone',897,164),k=art.layer(x,z,'metal',433),l=art.layer(x,z,'lamp',574);
   let a=(u,h)=>aerialEdge(p,u,h),q=a(d,0);
   let H=q[1]-.821;
   let lane=laneAt(q[0],q[2]);
   if(lane?.margin<2.828||H<3.5)return;
   if(flyover(q[0],q[2],H-1.151,9.85))return;
   m.rod(q[0],-.17,q[2],q[0],H-2.529,q[2],1.268,1.074,0xb9b4ab,12);
   m.rod(q[0],.04,q[2],q[0],1.071,q[2],1.881,1.741,slate,12);
   for(let j of [-1,1]){
      m.rod(q[0],H-3.188,q[2],...a(j*5.563,-.894),1.166,.645,crete,7);
      k.rod(...a(j*5.54,-1.081),...a(j*5.881,-.942),.621,.621,paint(p,j),6);
   }
   l.rod(q[0],H-3.357,q[2],q[0],H-3.039,q[2],1.218,1.253,lit(p),12);
   if(H>7.849)l.rod(q[0],1.333,q[2],q[0],1.602,q[2],1.302,1.304,lit(p,-1),12);
   art.pole(q[0],q[2],1.213,H);
   art.growth.occlude(q[0],q[2],1.63,1.624,.867,2.149)
}
function waylamp(art,s,f){
    const p=skySample(s),x=p.x,z=p.z;
    const k=art.layer(x,z,'metal',486),l=art.layer(x,z,'lamp',602);
    let a=(r,h)=>aerialEdge(p,r*f,h),color=lit(p,f);
    k.rod(...a(top+.161,.231),...a(top+.946,5.634),.136,.095,slate,7);
    k.rod(...a(top+.947,5.633),...a(top-1.685,6.42),.136,.082,white,6);
    k.rod(...a(top+.561,2.841),...a(top-1.547,6.438),.063,.041,slate,5);
    k.rod(...a(top-1.534,6.341),...a(top-3.742,6.46),.173,.175,dark,6);
    l.rod(...a(top-1.562,6.269),...a(top-3.735,6.332),.141,.139,0xffe0be,6);
    l.rod(...a(top+.29,1.135),...a(top+.772,4.36),.059,.064,color,5);
    art.anchor(...a(top-3.578,6.657),1.027,1.016)
}
function portal(art,s,id=64,entry=false){
    const p=skySample(s),x=p.x,z=p.z;
    let k=art.layer(x,z,'metal',827),m=art.layer(x,z,'stone',538),l=art.layer(x,z,'lamp',652);
    let pt=(u,h,dh=0)=>axis(s+dh,u,h);
    let rise=entry?9.244:9.12;
    for(let f of [-1,1]){
       let c=paint(p,f),e=lit(p,f);
       k.rod(...pt(f*(top-.061),.043),...pt(f*(top+.917),rise-2.379),.373,.334,c,7);
       k.rod(...pt(f*(top+.92),rise-2.378),...pt(f*5.9,rise),.342,.356,c,7);
       k.rod(...pt(f*(top+.061),.076,-1.237),...pt(f*(top+.69),rise-2.31),.262,.217,steel,7);
       for(let j of [1.391,2.312,3.216]){
          l.rod(...pt(f*(top+.135*j),j),...pt(f*(top+.135*j+.076),j+.564),.427,.421,e,7)
       }
       for(let v of [-1,1]){
          l.rod(...pt(f*(top+.933),rise-2.38,v*.318),...pt(f*5.94,rise,v*.318),.093,.119,e,5)
       }
       art.anchor(...pt(f*5.94,rise+.337),1.872,1.598)
    }
    m.rod(...pt(-6.019,rise),...pt(6.026,rise),.379,.379,slate,8);
    m.rod(...pt(-5.619,rise+.814),...pt(5.616,rise+.814),.13,.136,steel,5);
    l.rod(...pt(-5.666,rise-.354),...pt(5.666,rise-.354),.102,.102,gold,6);
    for(let f of [-1,1]){
        let n=entry&&(s<40?f>0:f<0)?67:id;
        let a=(f>0?PI:0)-p.a;
        tablet(art,n,...pt(0,rise+1.422,f*.558),9.751,2.445,a)
    }
    const [u,h,v]=pt(0,rise);
    art.solid(u,v,abs(p.fz)*10.435+1.024,abs(p.fx)*10.435+1.024,h+2.651,h-.31,{roof:true,detail:true});
    art.anchor(...pt(0,rise+2.719))
}

function tie(art,s){
    let p=skySample(s),x=p.x,z=p.z,k=art.layer(x,z,'metal',923),l=art.layer(x,z,'lamp',718);
    let center=(s-turns[1])/(turns[2]-turns[1])<1?0:1;
    let c=center?blue:tangerine;
    let topOf=flyover(x,z,p.y+26,northWidth);
    if(!topOf||topOf.y-p.y<7.16)return;
    for(let side of [-1,1]){
       let r=side*(top+1.363),a=aerialEdge(p,r,-1.978),b=aerialEdge(topOf,r,-1.208);
       k.rod(...a,...b,.412,.436,c,7);
       for(let u of [-1,1]){
          let from=aerialEdge(u>0?p:topOf,side*6.44,-.812),to=u>0?a:b;
          k.rod(...from,...to,.311,.294,steel,6);
          let socket=axis(topOf.s+u*6.082,side*8.433,-1.081);
          k.rod(a[0],a[1]+3.859,a[2],...socket,.167,.172,white,5)
       }
       l.rod(a[0],a[1]+2.944,a[2],a[0],a[1]+6.211,a[2],.454,.449,lit(p,side),7);
       let m=a.map((v,i)=>(v+b[i])*.5);
       art.solid(m[0],m[2],.743,.743,b[1],a[1],{detail:true,pole:true})
    }
}
function harp(art,s,dir){
    let p=skySample(s),x=p.x,z=p.z;
    let b=art.layer(x,z,'metal',1037,164),k=art.layer(x,z,'metal',614),l=art.layer(x,z,'lamp',844);
    let move=(d,h=0,f=0)=>[x-p.fz*d+p.fx*f,p.y+h,z+p.fx*d+p.fz*f];
    for(let j of [-1,1]){
       let c=dir>0?0xef572d:0x1c7897,ink=dir>0?0xff963d:0x7beafa;
       let base=move(8.792*j,-2.364),cap=move(j*1.76,38.83,-dir*5.613);
       b.rod(...base,...move(j*9.561,9.711),1.158,.963,c,9);
       b.rod(...move(j*9.561,9.688),...cap,1.03,.592,c,9);
       b.rod(...move(j*9.572,9.869),...move(j*1.273,37.466,-dir*4.623),.231,.194,white,6);
       l.rod(...move(j*9.46,9.776,dir*.939),...move(j*1.816,38.823,-dir*5.135),.18,.179,ink,6);
       l.rod(...move(j*9.642,9.832),...move(j*1.822,38.783,-dir*5.633),.535,.228,ink,9);
       b.rod(...move(8.772*j,-2.01),...move(8.758*j,-p.y-.09),1.286,1.955,c,10);
       for(let v of [-1,1]){
          for(let i=1;i<=7;i++){
             let head=move(j*(8.314-.762*i),13.84+i*3.219,-dir*(.927+i*.586));
             let end=axis(s+v*i*5.476,8.062*j,.217);
             b.rod(...head,...end,.131,.147,white,6);
             if(i===7||i===1)l.rod(...head,...end,.157,.158,ink,6);
             k.rod(...end,...axis(s+v*i*5.476,j*7.558,-.794),.266,.288,steel,6)
          }
       }
       l.box(...cap,.943,1.238,.976,0xff5148);
       art.pole(base[0],base[2],1.278,base[1]+1);
       art.solid(base[0],base[2],1.553,1.613,p.y+10.116,base[1],{detail:true});
       art.anchor(...cap,1.749,1.861);
       art.growth.occlude(base[0],base[2],2.16,2.16,.897,3.123)
    }
    let a=move(-8.742,-1.616),q=move(8.743,-1.616);
    b.rod(...a,...q,.883,.883,steel,9);
    b.rod(...move(-2.12,38.327,-dir*5.532),...move(2.12,38.327,-dir*5.532),.638,.626,white,7);
    b.rod(...move(-7.91,14.839,-dir*1.328),...move(7.91,14.839,-dir*1.328),.513,.513,0xd4874b,7);
    l.rod(...move(-7.94,14.283,-dir*1.332),...move(7.931,14.283,-dir*1.332),.138,.138,gold,6)
}
export function aerialRoad(art){
    for(let i=1;i<skyNodes.length;i++)slab(art,skyNodes[i-1],skyNodes[i],i);
    for(let i=0;i<2;i++){
       let u=i===0?turns[1]:turns[3]+106.806;
       let t=i===0?turns[1]:turns[3];
       for(let j=0;j<8;j++)girder(art,u+j*26.696);
       for(let j=0;j<=5;j++)tie(art,t+j*21.361)
    }
    for(let s of [71,102,141,177,skyMiles-71,skyMiles-106,skyMiles-139,skyMiles-173])girder(art,s);
    for(let i=0;i<=46;i++)waylamp(art,26.316+i*(skyMiles-52.633)/46,i%2?1:-1);
    portal(art,11.991,64,true);portal(art,skyMiles-11.96,64,true);
    portal(art,185.74,65);portal(art,skyMiles-183.21,66);
    harp(art,562.373,1);harp(art,658.712,-1);
    art.bake()
}
