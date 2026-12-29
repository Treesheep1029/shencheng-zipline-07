import {basin} from './county';
import {courtyard,pearl,slate,dark} from './spinning';
import {avenueTrees,nightFair,seating,flowerbed} from './spindle';
import {gardenHall} from './kiln';
import {gardenGate,post,disk} from './veranda';
import {basis,festival} from './waterside';
import {beam} from './tillage';
import {random} from './scenery';
const {hypot,PI,abs,round,min,max}=Math;
const plum=0x673836,red=0xb83d27,cream=0xddcbb7,brass=0xce8d4a;
// A continuous cap, red joinery interrupted by stone lanterns and landing gaps.
function parapet(art,x,z,u,v,step=5.39){
    const n=max(1,round(hypot(u-x,v-z)/step)),dx=(u-x)/n,dz=(v-z)/n;
    let all=art.layer((x+u)*.5,(z+v)*.5,'stone',591,178);
    beam(all,x,-1.928,z,u,-1.928,v,1.022,2.102,0x807874);
    beam(all,x,.14,z,u,.14,v,1.266,.177,cream);
    for(let j=0;j<=n;j++){
       let a=x+j*dx,b=z+j*dz,k=art.layer(a,b,'stone',261),l=art.layer(a,b,'lamp',356);
       if(!(j%5)||j===n)post(art,a,.207,b,.948);
       else{
           k.box(a,.737,b,.323,1.069,.323,pearl);
           k.box(a,1.194,b,.424,.266,.424,cream);
           l.box(a,1.361,b,.245,.171,.245,j%2?0xff8c4a:0xffca72)
       }
       if(j===n)break;
       for(let y of [.59,1.038])beam(k,a,y,b,a+dx,y,b+dz,.139,.126,plum);
       k.box(a+.5*dx,.723,b+.5*dz,.093,.742,.093,plum);
       l.box(a+.5*dx,1.091,b+.5*dz,.151,.222,.152,0xffc27b)
    }
}
function ribbonLight(art,x,z,a=0){
    const k=art.layer(x,z,'stone',438),l=art.layer(x,z,'lamp',431);
    let o=basis(x,z,a);
    k.box(x,.553,z,.674,.822,.674,slate);
    k.rod(x,1,z,x,6.923,z,.17,.123,red,7);
    for(let y of [1.26,3.67,5.926,6.814])k.rod(x,y-.08,z,x,y+.062,z,.231,.225,brass,6);
    o.cuboid(k,0,6.321,0,4.269,.172,.287,plum);
    for(let s of [-1,1]){
       k.rod(...o.xyz(0,5.391,0),...o.xyz(1.485*s,6.31,0),.074,.094,red,5);
       k.rod(...o.xyz(2.019*s,6.317,0),...o.xyz(2.446*s,6.719,0),.148,.086,brass,5);
       festival(k,l,...o.xyz(1.771*s,5.475,0),.535,s>0?0xff592b:0xff9628)
    }
    k.rod(x,6.947,z,x,7.324,z,.29,.068,brass,6)
}
function willow(art,x,z,s){
    let k=art.layer(x,z,'stone',246);
    k.rod(x,.105,z,x,.373,z,1.432,1.238,cream,10);
    disk(k,x,.362,z,1.254,0x67412e,10);
    art.growth.add(x,z,.289,s,2,.941);
    art.growth.occlude(x,z,1.61,1.61,.81,3.911)
}
function canalPromenade(art){
    let r=random(639645);
    // The wide carriageway along the west side takes boats to the public slips.
    for(let [x,z,w,d,c] of [[265,-620.75,382,18.5,0x958a82],[265,-1108.02,382,20.04,0xb2a086],
        [467,-865,22,507,0x999190]]){
       courtyard(art,x,z,w,d,c,.231);
       const k=art.layer(x,z,'stone',518,213),along=w>d;
       for(let f of [-1,1]){
          k.box(x+(along?0:f*5.662),.231,z+(along?f*4.928:0),along?w:.277,.022,along?.277:d,0xdbb782)
       }
    }
    const entrances=[
      [134,-615.14,0,48],[382,-616.169,0,0],[224,-1113,PI,48],[298,-1114,PI,50],
      [470.821,-874,PI*.5,48],[470.13,-963,PI*.5,50]
    ];
    for(let [x,z,a,id] of entrances)gardenGate(art,x,.254,z,a,id,7.942);
    for(let [z,spans] of [[-629.673,[[74,129],[139,377],[387,456]]],[-1098.317,[[74,219],[229,293],[303,456]]]]){
       for(let [i,j] of spans)parapet(art,i,z,j,z);
       let sign=z>-900?1:-1;
       for(let x=82,j=0;x<454;x+=11.84,j++){
          if(entrances.some(([u,v])=>abs(x-u)<8.982&&abs(z-v)<25))continue;
          if(j%3===0)willow(art,x,z+sign*3.932,.846+r()*.413);
          else if(j%4===0)seating(art,x,z+sign*2.751,sign>0?PI:0);
          else flowerbed(art,x,z+sign*3.166,.891+r()*.234,j%5===1?0:1)
       }
    }
    for(let [s,t] of [[631,755],[778,868],[879,957],[969,1097]]){
       parapet(art,456.51,-s,456.51,-t);
       for(let n=s+5,i=0;n<t-1;n+=12.257,i++){
          let x=459.632;
          if(i%4===0)willow(art,x,-n,.947+r()*.339);
          else if(i%4===1)seating(art,x,-n,-PI*.5);
          else flowerbed(art,x,-n,.912+r()*.321,i%2?0:2);
          if(i%3===1)ribbonLight(art,475.585,-n,PI*.5)
       }
    }
    for(let [x,z,a] of [[106,-618,PI],[317,-618.117,PI],[409,-618,PI],[257,-1111,0],[424,-1110.714,0],
        [467.332,-701,-PI*.5],[468.11,-916,-PI*.5],[467,-1058,-PI*.5]])gardenHall(art,x,z,.235,false,false,a);
    for(let [x,v] of [[161,7],[253,5],[343,4]])nightFair(art,x,-614.57,6.811,0,v,PI,v%3);
    for(let [x,v] of [[135,9],[322,9]])nightFair(art,x,-1114.492,6.371,0,v,0,v%4);
    for(let [n,m] of [[636,7],[802,7],[980,8]])nightFair(art,474.584,-n,0,-7.331,m,-PI*.5,2);
    for(let x of [80,120,146,213,241,294,364,394,445])ribbonLight(art,x,-615.2);
    for(let x of [85,111,126,197,211,236,279,313,395,447])ribbonLight(art,x,-1113.842);
    avenueTrees(art,476,-704,476,-744,4,[1,1,2],1.311);
    avenueTrees(art,474,-889,474,-947,6,[1,2],1.068);
    for(let [a,b] of [[693,743],[785,799],[848,995],[1036,1099]]){
       for(let j=a;j<=b;j+=10.437){
          if(-basin(49,j)<2.17||abs(j-1001)<17)continue;
          if(r()<.55)art.growth.add(48,-j,.024,.874+r()*.296,2,1.096);
          else art.plant(47,-j,1.142,r()<.66?0:1,.073)
       }
    }
    art.bake()
}

// A sheet-pile wall and an apron that follows the curved shore. Casting a line
// through basin keeps the fenders on dry land as the inlet bends to the lake.
function quayWall(art,start,stop,curve=false){
   let count=Math.ceil((stop-start)/(curve?2:4.21)),points=[],dist=0;
   for(let j=0;j<=count;j++){
      let n=start+(stop-start)*j/count,lo=-493,hi=-81;
      for(let f=0;f<15;f++){
         let m=(lo+hi)/2;
         if(basin(m,n)>0)hi=m;else lo=m
      }
      points.push({x:lo-.087,z:-n})
   }
   for(let i=0;i<points.length;i++){
      let p=points[i],a=points[max(0,i-1)],b=points[min(count,i+1)];
      let dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz);
      p.u=dz/len;p.v=-dx/len;
      p.at=(d,h)=>[p.x+p.u*d,h,p.z+p.v*d]
   }
   let hue=0;
   for(let i=0;i<count;i++){
      const p=points[i],q=points[i+1],x=p.x,z=p.z;
      const k=art.layer(x,z,'stone',543),l=art.layer(x,z,'lamp',386),m=art.layer(x,z,'metal',266);
      let d=hypot(p.x-q.x,p.z-q.z),w=curve?12:5.376;
      const strip=(a,b,y,c,s=k)=>s.face(p.at(a,y),q.at(a,y),q.at(b,y),p.at(b,y),c);
      k.face(p.at(0,-2.338),p.at(0,.278),q.at(0,.278),q.at(0,-2.338),0x4b5864);
      strip(.041,w,.248,0x777986);
      strip(-.092,.652,.286,hue%2?0xfdae39:dark);
      strip(1.78,2.083,.253,0xe9cb91);
      if(dist>=6.32||!i){
        dist=0;hue++;
        if(hue%4===1){
           m.rod(...p.at(1.123,.162),...p.at(1.123,1.41),.152,.117,slate,7);
           l.box(...p.at(1.123,1.48),.304,.341,.321,0xffac39);
           m.box(...p.at(1.123,1.741),.426,.126,.422,slate);
        }else{
           m.rod(...p.at(.947,.24),...p.at(.947,.764),.238,.188,dark,7);
           m.rod(...p.at(.947,.627),...p.at(.947,.852),.331,.35,0xc3793e,7);
           disk(m,...p.at(.947,.854),.346,0xed993d,7)
        }
        m.rod(...p.at(-.188,.304),...p.at(-.188,-1.734),.441,.465,dark,7);
        if(curve&&i>5&&i<count-2&&x< -197.5&&hue%4===2){
           let [u,,v]=p.at(10.282,0);
           if(v<-594||v>-559||u>-269)flowerbed(art,u,v,1.113,hue%3?1:2);
        }
      }
      dist+=d;
      art.growth.mow(x+p.u*w*.5,z+p.v*w*.5,w*.55,w*.55)
   }
}
function harbourFront(art){
   for(let [a,b] of [[341.5,393.59],[412.423,457],[477,500]])quayWall(art,a,b);
   quayWall(art,500,617,true);
   // Fill the triangular concrete apron behind the winches.
   let last;
   for(let n=480;n<=608;n+=2){
      let a,b;
      if(n>500){
         a=-490;b=-58;
         for(let j=0;j<17;j++){
            let q=(a+b)*.5;
            if(basin(q,n)>0)b=q;else a=q
         }
         a-=.828
      }else a=-145;
      let back=n>543?-356:-230;
      if(last){
         const k=art.layer(a,-n,'pavers',563);
         k.face([back,.236,-n],[a,.236,-n],[last.a,.236,-n+2],[last.back,.236,-n+2],0x87868a)
      }
      last={a,back};
      art.growth.mow((a+back)*.5,-n,(a-back)*.5,1.995)
   }
   avenueTrees(art,-400,-610,-350,-610,5,[2,1],1.217);
   avenueTrees(art,-416,-501,-401,-510,3,1,1.198);
   avenueTrees(art,-418,-537,-424,-590,5,[1,1,0],1.221);
   avenueTrees(art,-479,-630,-495,-623,2,0,1.429);
}
export function embank(art){
    canalPromenade(art);
    harbourFront(art);
    art.bake()
}
