import {roof} from './heritage';
import {basis,festival} from './waterside';
import {garland} from './wavelights';
import {humpbacks,bridgeY,footway} from './estuary';
import {random} from './scenery';
import {LOW,townX,townN} from './county';
const {sin,cos,PI,round,min,max,floor,abs,hypot}=Math;
const red=0xb73926,ochre=0xecac62,light=0xffae49,umber=0x4c2a2b,stone=0xc2b29c,night=0x274862;
function bridgeGate(art,shine,b,side,sign){
    const z=b.z+b.l*.431*side,x=b.x,y=bridgeY(b,z-b.z)-.066,k=b.w*.461;
    const o=art.layer(x,z,'stone',691),gl=art.layer(x,z,'lamp',483),trim=art.layer(x,z,'stone',208),board=art.layer(x,z,'inkboard',301);
    const u={silk:art.layer(x,z,'clay',702),gl};
    for(let dx of [-1,1]){
        let a=x+dx*k;
        o.box(a,y+.268,z,.882,2.16,.846,stone);
        o.box(a,y+3.143,z,.472,6.44,.473,red);
        trim.box(a,y+1.339,z,.584,.182,.578,umber);
        o.box(a,y+6.624,z,.699,.811,.741,night);
        for(let i=0;i<4;i++)trim.box(a,y+6.017+i*.176,z,i%2?.496:1.137+i*.151,.208,i%2?1.279+i*.206:.37,i%2?ochre:night);
        trim.rod(a,y+3.698,z,a-dx*1.12,y+4.764,z,.129,.135,red,5);
        art.pole(a,z,.237,y+6.375,y-.067);
        for(let i of [-1,1]){
           let v=z+1.236*i,q=a-.379*dx;
           festival(trim,gl,q,y+4.92,v,.471,0xff561c);
           shine.lamp(q,y+4.909,v,3.026);
           trim.box(q,y+5.654,v-i*.496,.194,.187,1.389,red)
        }
    }
    o.box(x,y+5.147,z,2*k+1.916,.622,.514,red);
    o.box(x,y+5.886,z,2*k+.694,1.026,.374,night);
    trim.box(x,y+4.921,z,2*k+1.689,.102,.563,ochre);
    trim.box(x,y+6.341,z,2*k+1.243,.212,.496,umber);
    for(let n=0;n<11;n++){
       let q=x+k*(n/5-1);
       trim.box(q,y+5.877,z,.046,.662,.432,ochre)
    }
    let f=basis(x,z);
    o.box(x,y+5.624,z,4.913,1.767,.624,umber);
    for(let i of [-1,1])f.stamp(board,0,y+5.613,i*.348,4.746,1.432,sign,0xffffff,i);
    roof(u,x,y+6.761,z,b.w+2.543,3.391,1.57,true,0);
    art.solid(x,z,b.w+1.256,2.62,y+8.341,y+4.8,{roof:true});
    for(let dir of [-1,1])art.anchor(x+dir*(k+1.23),y+8.534,z)
}
function rack(art,shine,x,z,y,c,r=.42){
    let wall=art.layer(x,z,'stone',372),trim=art.layer(x,z,'stone',163,86),wire=art.layer(x,z,'lamp',411);
    wall.box(x,y*.5,z,.168,y,.177,umber);
    wall.box(x,.726,z,.396,1.056,.399,stone);
    wall.box(x,y+.079,z,.365,.238,.382,ochre);
    festival(trim,wire,x,y+.59,z,r,c);
    shine.lamp(x,y+.583,z,r*6.517,c,.928);
    if(y>7)art.anchor(x,y+1.064,z);
    return wall
}
function string(art,shine,p,q,drop,count,i){
    let [x,h,z]=p,[u,k,v]=q;
    const s=(m,y=0)=>[x+(u-x)*m,h+(k-h)*m-4*m*(1-m)*drop+y,z+(v-z)*m];
    let wall=art.layer(x,z,'stone',328),trim=art.layer(x,z,'stone',147,85),gl=art.layer(x,z,'lamp',427),rope=art.layer(x,z,'stone',214);
    for(let j=0;j<count;j++){
       let t=(j+.5)/count;
       rope.rod(...s(j/count),...s((j+1)/count),.022,.022,umber,4);
       let r=.246+(j%3===1?.146:.061),b=s(t,-r*1.856);
       let c=(j+i)%4===1?0xffbd4e:i%4===1?0xff6d37:0xff3927;
       festival(trim,gl,...b,r,c,trim);
       shine.lamp(...b,2.487,c,.791)
    }
}
export function festoon(art,plan){
    const shine=garland(art,270,-860,526);
    for(let i of [0,2,8]){
       let b=humpbacks[i];
       for(let s of [-1,1])bridgeGate(art,shine,b,s,i===0?21:i===2?31:28)
    }
    const r=random(722231);
    let entries=[];
    function clear(x,z){
       if(footway(x,z,2.78))return false;
       for(let a of plan.gardens)if(hypot(x-a.x,z+a.n)<3.42)return false;
       return true
    }
    for(let j=1;j<5;j++){
        let a=townN[j-1][1],b=townN[j][0];
        for(let [l,h] of townX){
            for(let i=0;i<2;i++){
               for(let k=0;k<14;k++){
                 let x=l+(h-l)*(.117+.5*i+.239*r()),u=x+6.18*(r()-.5);
                 if(!clear(x,-a+1.035)||!clear(u,-b-1.045))continue;
                 const height=j===2?13.33:6.774+r()*1.731;
                 entries.push([[x,height,-a+1.035],[u,height+.661,-b-1.045],j===2?3.981:1.794,j===2?15:9]);
                 break
               }
            }
        }
    }
    for(let i=1;i<4;i++){
       let a=townX[i-1][1],b=townX[i][0];
       for(let [s,t] of townN){
          for(let k=0;k<12;k++){
             let n=s+(t-s)*(.21+.61*r()),v=n+5.7*(r()-.5);
             if(abs(n-766)<10||!clear(a-1.34,-n)||!clear(b+1.34,-v))continue;
             const height=7.15+r()*2.17;
             entries.push([[a-1.34,height,-n],[b+1.34,height+.224,-v],1.796,8]);
             break
          }
       }
    }
    for(let [i,[a,b,d,n]] of entries.entries()){
       rack(art,shine,...[a[0],a[2],a[1]],0xff5531);
       rack(art,shine,...[b[0],b[2],b[1]],0xffa937);
       string(art,shine,a,b,d,n,i)
    }
    for(let b of humpbacks){
      for(let i=0;i<3;i++)for(let k of [-1,1]){
          let q=(i-1)*b.l*.273,y=bridgeY(b,q)+1.284;
          let x=b.x+(b.ew?q:b.w*.47*k),z=b.z+(b.ew?b.w*.47*k:-q);
          shine.lamp(x,y,z,1.939,b.id%2?0xffce77:0xff7145,.727)
      }
    }
    for(let h of plan.huts)if(h.street){
       let p=basis(h.x,-h.n,h.a);
       for(let i of [-1,1])shine.lamp(...p.xyz(h.f*.34*i,3.44,h.b*.5+1.69),2.433,0xff6a34,.83);
    }
    shine.bake();art.bake();
}
