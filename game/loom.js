import * as T from 'three';
import {Batch,lit} from './scenery';
import {mat} from './atelier';
import {beam,tau} from './tillage';
import {disk,hoop} from './veranda';
import {basis} from './waterside';
import {tablet} from './waymarks';
import {spinning,courtyard,dark,slate,pearl,plaster,teal,gold,tile,azure} from './spinning';
import {localBlock,parkingBay,crosswalk} from './riverward';
import {avenueTrees,flowerbed,nightFair,seating} from './spindle';
import {barrel} from './barrelroof';
import {hopper,catwalk} from './farmhouse';
const {cos,sin,round,min,max,abs,hypot,floor,PI}=Math;
const brass=0xec9965,cobalt=0x467b99,indigo=0x384e75,cable=0x484556,silver=0xafc6d9,marine=0x138f8f,orange=0xe75032,white=0xf7e9d2;
function celestial(art,x,z,h,r,ice){
    const k=new Batch(),l=new Batch(),s=new Batch(),u=ice?0x79f2ff:0xffb141;
    function at(t,e,d=0){
       const a=cos(t)*r,b=sin(t)*r,p=cos(t*.5),q=sin(t*.5);
       return [a*(1+d),e+(ice?1:-1)*sin(t*2)*1.32,b*(1+d)]
    }
    let n=86;
    for(let i=0;i<n;i++){
       let t=i*tau/n,v=(i+1)*tau/n;
       k.rod(...at(t,0),...at(v,0),.164,.162,silver,6);
       l.rod(...at(t,-.297),...at(v,-.297),.106,.111,u,6);
       if(i%3===0){
          s.rod(...at(t,0),...at(t,1.42,.124),.167,.072,brass,6);
          l.box(...at(t,1.42,.124),.302,.371,.291,0xffbe7a)
       }
    }
    for(let i=0;i<6;i++){
        let t=tau*i/6;
        k.rod(...at(t,-.03,-.72),...at(t,0),.092,.108,slate,6)
    }
    let group=new T.Group();group.position.set(x,h,z);
    group.add(k.mesh(mat.stone,false),l.mesh(mat.lamp,false),s.mesh(mat.gold,false));
    art.install(group,x,z,884);
    art.dynamic((a,b,t)=>{group.rotation.y=(ice?.163:-.157)*t})
}
function needle(art,x,z,h,ice){
    const c=ice?cobalt:0xa66455,cap=ice?0x278593:0xc75431;
    const bronze=ice?0xd0eaf3:0xf6bf79,light=ice?0x74fff3:0xff9151;
    const k=art.layer(x,z,'metal',1086,164),g=art.layer(x,z,'glass',1162,164),l=art.layer(x,z,'lamp',812);
    const u=art.layer(x,z,'metal',341),b=art.layer(x,z,'stone',761);
    const n=24;
    // Raised colonnade, turned facade and a crown like the eye of a shuttle.
    const layers=[
      [.214,18.175],[2.074,18.181],[3.332,16.537],[8.724,16.544],[10.832,17.724],
      [13.411,14.861],[h*.358,12.109],[h*.607,11.803],[h*.684,14.436],[h*.775,14.678],
      [h*.82,12.348],[h*.888,9.779],[h*.959,7.551],[h,3.733]
    ];
    let spin=ice?-.513:.542;
    const point=(i,t,r=0)=>[x+cos(t+spin*layers[i][0]/h)*(layers[i][1]+r),layers[i][0],z+sin(t+spin*layers[i][0]/h)*(layers[i][1]+r)];
    for(let j=1;j<layers.length;j++){
       let [lo,w]=layers[j-1],[hi,v]=layers[j];
       let metal=j===1||j===2||j===4||j===5||j===8||j===10||j===13;
       let rim=metal&&j!==1;
       let skin=metal?k:g,ink=metal?(j%2?cap:silver):c;
       for(let i=0;i<n;i++){
          let a=tau*i/n,e=tau*(i+1)/n;
          skin.face(point(j-1,a),point(j,a),point(j,e),point(j-1,e),ink);
          if(i%3===0||j===3){
             let thick=j<5?.313:.231;
             k.rod(...point(j-1,a,.134),...point(j,a,.134),thick,thick,bronze,6);
             if(j>4&&i%6===0)l.rod(...point(j-1,a,.37),...point(j,a,.37),.103,.103,light,6)
          }else if(i%2)u.rod(...point(j-1,a,.037),...point(j,a,.037),.079,.081,slate,4);
          if(rim){
             k.rod(...point(j,a,.112),...point(j,e,.112),.293,.293,slate,6);
             l.rod(...point(j,a,.394),...point(j,e,.394),.136,.136,light,5)
          }
       }
       if(j===6||j===7||j===9){
          for(let a=lo+3.439;a<hi-.926;a+=3.439){
             let r=w+(a-lo)/(hi-lo)*(v-w)+.222;
             u.rod(x,a-.131,z,x,a+.129,z,r,r,ice?cobalt:bronze,n)
          }
       }
       const radius=(w+v)*.5+.245;
       art.solid(x,z,radius*1.741,radius*1.741,hi+.131,j===1?.057:lo,{roof:true,detail:j!==4&&j!==8&&j!==13})
    }
    for(let j of [4,8,9,12]){
       let [y,r]=layers[j],a=r+1.345;
       hoop(k,x,y+.147,z,a,.322,1.658,slate,n);
       hoop(l,x,y+.058,z,a+.021,.107,.197,light,n);
       for(let i=0;i<16;i++){
           const t=i*tau/16,e=t+tau/16;
           let at=(rad,h)=>[x+cos(rad)*(a-.171),y+h,z+sin(rad)*(a-.171)];
           u.rod(...at(t,.147),...at(t,1.148),.066,.066,silver,5);
           u.rod(...at(t,1.149),...at(e,1.149),.071,.079,white,5);
           if(i%2===0){
              art.solid(x+cos(t)*(a-1.051),z+sin(t)*(a-1.051),4.491,4.491,y+.186,y-.243,{detail:true,roof:true});
              art.anchor(...at(t,.361),1.56,1.668)
           }
       }
    }
    for(let j=0;j<4;j++){
       let theta=j*PI*.5;
       let {cuboid:box,xyz:p}=basis(x,z,theta);
       let mat=ice?0x1c5b7a:0x843523;
       box(k,0,3.319,17.061,6.943,6.174,2.299,slate);
       for(let f of [-1,1]){
           box(b,f*3.411,3.29,18.228,.692,6.238,.854,bronze);
           box(u,f*1.635,2.676,18.244,3.139,4.782,.141,mat);
           box(g,f*1.591,2.611,18.387,2.772,4.438,.071,ice?0x427693:0x465277);
           box(k,f*.321,1.791,18.537,.117,1.365,.129,gold)
       }
       box(k,0,6.519,19.681,9.972,.472,4.848,cap);
       box(l,0,6.338,22.124,9.82,.114,.064,light);
       tablet(art,ice?68:69,...p(0,7.741,18.071),8.389,1.979,theta);
       let [u0,,v0]=p(0,0,17.137);
       art.solid(u0,v0,j%2?2.251:6.986,j%2?6.986:2.251,6.431,.27,{detail:true});
    }
    disk(k,x,h+.024,z,3.75,cap,n);
    k.rod(x,h,z,x,h+2.926,z,2.31,1.927,bronze,16);
    k.rod(x,h+2.347,z,x,h+16.102,z,1.132,.133,slate,12);
    k.rod(x,h+15.96,z,x,h+19.883,z,.316,.163,bronze,7);
    l.box(x,h+20.013,z,.647,.693,.669,0xff4633);
    art.solid(x,z,3.724,3.724,h+2.947,h-.21,{roof:true});
    art.anchor(x,h+20.183,z);
    art.growth.mow(x,z,19.539,19.515);
    art.growth.occlude(x,z,15.462,15.469,.863,11.193);
    celestial(art,x,z,h+8.316,9.265,ice)
}

export function skylinePark(art){
    courtyard(art,492.5,-398,302,113,0x948d88);
    courtyard(art,441.529,-537.671,197,111.665,0xb39c85);
    courtyard(art,571,-510,64,59,0x97896e);
    workshops(art);township(art);
    needle(art,551,-399,114.341,false);
    needle(art,414,-542,95.861,true);
    art.bake()
}
function workshops(art){
    // Active workshops close to the street, concrete apron under each deck.
    localBlock(art,374,-413,2,4,779383,0x999592);
    localBlock(art,444,-413,5,4,731783,0x988680);
    barrel(art,620,-408,35,74,0,13.73,7.362,2,71);
    crosswalk(art,620,-398,10.686,112);
    crosswalk(art,409,-415,9.993,77);
    crosswalk(art,345,-538,8.229,115);
    crosswalk(art,500,-418,9.812,68);
    parkingBay(art,485,-404,14,1);
    parkingBay(art,526,-490,8);
    parkingBay(art,446,-351,14,2);
    parkingBay(art,596,-402,10,3);
    spinning(art,410,-491,55,15.44,0,3,0,1,70,4.946);
    spinning(art,358.64,-558,50,14.75,1,4,0,4,71,5.488);
    spinning(art,489,-524,46.81,36.441,0,3,3,0,34,5.463);
    spinning(art,526,-498,24.16,22.41,2,4,0,2,35,5.262);
    spinning(art,604,-501,29,22,3,4,0,4,32,5.327);
    let tanks=[];
    for(let i=0;i<3;i++){
       let q=hopper(art,363.59,-489.683-i*15.832,5.34,32.77+i*5.431,true,i===0?43:null,i%2?0x288687:0xda5633);
       tanks.push(q);if(i)catwalk(art,tanks[i-1],q)
    }
    let bar=art.layer(620,-406,'metal',266),lit=art.layer(620,-406,'lamp',323);
    for(let side of [-1,1]){
       let edge=620+11.774*side;
       for(let j=0;j<5;j++){
          let z=-384-j*11.44;
          bar.box(edge,.612,z,4.676,.84,7.195,side>0?0x416479:0x76392f);
          bar.box(edge,.973,z,4.856,.403,7.459,side>0?0x249695:orange);
          bar.box(edge-.475*side,1.178,z,2.911,.384,5.384,0x313342);
          lit.box(edge-2.497*side,.974,z,.145,.103,7.188,0xffd47a);
          art.solid(edge,z,4.709,7.278,1.341,.061,{detail:true});
          bar.box(edge+3.561*side,1.89,z,.723,3.187,4.26,slate);
          lit.box(edge+3.142*side,1.648,z,.156,1.128,2.611,0x58dec7)
       }
    }
    avenueTrees(art,343,-382,343,-451,6,[1,2],1.219);
    avenueTrees(art,367,-450,633,-450,26,[1,2,1,0,1],1.206);
    avenueTrees(art,344,-348,641,-348,24,[1,1,2,1,0],1.111);
    avenueTrees(art,526,-353,635,-353,8,1,.977);
    avenueTrees(art,482,-377,350,-377,10,1,.932);
    avenueTrees(art,481,-486,487,-486,1,0,1.168);
    avenueTrees(art,398,-591,490,-591,8,[1,2,1],1.048);
    avenueTrees(art,461,-508,461,-544,4,1,1.013);
    avenueTrees(art,368,-530,368,-581,5,2,1.149);
    avenueTrees(art,640,-372,640,-443,8,1,1.019);
    for(let [x,n] of [[551,399],[414,542]]){
       for(let j=0;j<20;j++){
          let t=tau*(j+.5)/20,r=23.21;
          if(j%5===0||j%5===4)continue;
          let u=x+r*sin(t),v=-n+r*cos(t);
          flowerbed(art,u,v,.746,j%2);
          let k=t+.121;
          if(j%5===2)seating(art,x+r*sin(k),-n+r*cos(k),k)
       }
    }
    for(let j=0;j<6;j++){
       let z=-394-j*9.421;
       flowerbed(art,493.822,z,1.020,j%2);
       if(j%2)seating(art,493.824,z+4.357,PI*.5)
    }
    nightFair(art,374,-446,7.431,0,4,0,1);
    nightFair(art,499,-552,6.007,0,4,PI,0)
}
function township(art){
    for(let [x,n,i,j,s] of [
      [701,401,3,3,4452],[773,422,2,3,23351],[867,417,1,2,7627],[696,509,4,2,14419],
      [755,504,2,5,83821]
    ])localBlock(art,x,-n,i,j,s);
    courtyard(art,748,-362,126,34,0x978783);
    courtyard(art,866,-367,72,37,0xa19692);
    courtyard(art,880,-491,55,61,0xb39584);
    crosswalk(art,739,-403,8.949,102);
    crosswalk(art,803,-400,9.482,106);
    spinning(art,773,-363,45.441,25.833,0,4,3,1,78,5.257);
    spinning(art,869,-367,51.832,28.89,2,3,3,0,79,4.766);
    spinning(art,884,-487,41,42,3,4,4,4,77,5.617);
    let a=hopper(art,694,-355,5.556,33.251,true,37,0x18b399),b=hopper(art,711,-355,5.353,36.283,true,37,0xd4492d);
    catwalk(art,a,b);
    nightFair(art,756,-384,7.57,0,5,0,3);
    nightFair(art,864,-516,5.921,0,7,PI,2);
    avenueTrees(art,672,-356,672,-446,9,1,1.219);
    avenueTrees(art,685,-453,797,-453,12,[1,1,2,1,0],1.369);
    avenueTrees(art,727,-347,795,-347,6,2,1.327);
    avenueTrees(art,740,-361,740,-450,9,0,1.063);
    avenueTrees(art,830,-348,904,-348,7,1,1.179);
    avenueTrees(art,835,-452,902,-452,7,1,1.249);
    avenueTrees(art,904,-350,904,-450,9,[1,2],1.254);
    avenueTrees(art,836,-350,836,-442,9,[2,1,1],1.32);
    avenueTrees(art,670,-481,781,-481,9,1,1.169);
    avenueTrees(art,679,-540,735,-540,5,2,1.282);
    avenueTrees(art,724,-484,724,-535,5,[1,0],1.259);
    parkingBay(art,725,-356,5,1);
    parkingBay(art,907,-424,9,1);
    art.bake()
}
