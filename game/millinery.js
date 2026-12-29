import * as T from 'three';
import {rucksacks} from './packs';
import {tailor,tau} from './tailor';
import {crossBadge,ring} from './coatcraft';
import {actorMaterial,recolor,threads} from './wardrobe';
const {sin,cos,PI,abs,min}=Math;
const main=-1,gold=-2,shade=-3,navy=-7,shadow=-10,glow=-11;
const paper=0xfff4de,petal=0xffb1bc,leather=0x542928,wood=0xba7647,
      pink=0xf47873,turq=0x51f5e9,mint=0xebffff,amber=0xffbd43,lapis=0x175877,leaf=0x248b6a,bronze=0x945529;
const gears=[];
const arc=(n,sample)=>Array.from({length:n+1},(_,i)=>sample(i/n));
function goggles(b){
   const {bar,line,band,form,box,feel}=b;
   feel(0);
   const strap=form(0,leather,[[1704,157,154,-6],[1736,153,155,-6]],.897,34);
   for(let y of [1707,1727])band(strap,wood,y,y+4,3,32);
   feel(4);bar([-32,1727,-168],[32,1728,-168],8,9,gold);
   for(let s of [-1,1]){
      const p=(dx,y,z)=>[s*(67+dx-z*.167),1729+y,-162+z+.17*dx+.121*y];
      for(const [z,d,r,k] of [[16,-1,58,leather],[1,-11,51,gold],[-11,-19,47,bronze],[-19,-23,44,amber],[-24,-27,39,lapis]])
         bar(p(0,0,z),p(0,0,d),r,r,k,26);
      line([p(-26,-11,-30),p(-8,12,-31),p(15,23,-32)],[3,7,3],mint);
      line([p(-8,-21,-31),p(0,-11,-32),p(23,-1,-31)],3,turq);
      box(143*s,1722,-92,13,22,17,shadow);box(154*s,1721,-88,8,17,14,gold);
      for(let i=0;i<4;i++)b.orb(...p(48*cos(i*PI*.5),48*sin(i*PI*.5),-18),4,4,4,paper,8,4)
   }
}
function flowerClip(b){
   const {bar,orb,line,feel}=b;
   feel(4);
   bar([-185,1808,44],[-56,1681,-86],3,4,gold);
   bar([-182,1804,-3],[-94,1747,6],3,3,amber);
   orb(-185,1807,44,10,10,9,glow);
   let o=[-136,1729,-80];
   for(let s of [-1,1]){
      let point=(x,y,d)=>[o[0]-x+3*s,o[1]+y*s,o[2]+d];
      b.quad(point(-7,-3,8),point(47,17,15),point(63,49,23),point(13,36,5),leaf);
      line([point(-3,-4,7),point(31,21,10),point(57,44,20)],[3,4,1],gold)
   }
   feel(0);
   for(const [x,h,z,r] of [[-141,1752,-52,52],[-113,1739,-104,57],[-147,1707,-89,39]]){
      for(let j=0;j<5;j++){
         const a=.65+j*tau/5;
         const pt=(u,v,w)=>[x+r*(u*cos(a)-v*sin(a)),h+r*(u*sin(a)+v*cos(a)),z-r*w];
         const p=pt(.043,0,.032),q=pt(.584,.278,.16),v=pt(.83,.195,.23),t=pt(.974,.017,.32),m=pt(.666,-.265,.179),e=pt(.82,-.19,.216);
         b.quad(p,q,v,t,paper);b.quad(p,m,e,t,0xffdbce);b.tri(p,pt(.67,.036,.238),pt(.57,-.061,.214),petal)
      }
      orb(x,h+1,z-8,.19*r,.21*r,.218*r,amber,10,6);
      orb(x-4,h+4,z-15,.061*r,.078*r,.05*r,paper,7,4)
   }
   feel(4);
   for(let n=0;n<3;n++){
      let x=-164+n*16,y=1584+23*n,z=-52-13*n;
      line([[-137,1721,-60],[x,1669,z],[x-3,y,z-3]],[2.36,1.57,1.36],gold);
      orb(x-3,y,z-3,8,14,7,n%2?glow:amber,10,6);
      for(let j=0;j<4;j++)orb(x-1,1668-j*13,z,3.6,4.7,4,j%2?paper:gold,6,3)
   }
}
function visor(b){
   const {bar,line,feel,orb,lattice}=b;
   let point=(a,y,d=0)=>[(148+d)*sin(a),1656+y,-(155+d)*cos(a)-17];
   for(let s of [-1,1]){
      let p=(a,y,d=0)=>point(a*s,y,d);
      feel(7);
      lattice(21,4,(u,v)=>p(u*1.457,11+29*u+(15-8*u)*v,2),navy);
      lattice(21,3,(u,v)=>p(u*1.5,-19+33*u-17*sin(PI*u)-9*v,3),shadow);
      feel(5);
      line(arc(19,u=>p(u*1.45,10+29*u,8)),3.751,glow,[0,1,0]);
      line(arc(19,u=>p(u*1.5,-21+33*u-17*sin(PI*u),7)),2.8,glow,[0,1,0]);
      for(let i=0;i<4;i++){
         let a=.7+.121*i;
         bar(p(a,-12+2*i,8),p(a+.096,16+2*i,8),2,3,i===2?paper:gold,6)
      }
      feel(4);
      bar([s*105,1658,0],[s*168,1659,0],44,40,navy,9);
      bar([s*167,1661,0],[s*173,1662,0],31,28,main,10);
      feel(5);
      bar([s*173,1661,0],[s*177,1661,0],18,16,glow,10);
      orb(s*139,1657,-84,6,9,7,paper,6,4)
   }
   feel(4);b.box(0,1667,-176,14,7,4,shadow);
}
function sailor(b){
   const {form,band,line,orb,bar}=b;
   const warp=([x,y,z])=>[x-4,y+.105*x-.062*z-3,z+14];
   const rim=form(0,navy,[[1726,159,162,-5],[1748,164,166,-5],[1777,161,162,-4]],.92,32,warp);
   for(let h of [1732,1763])band(rim,gold,h,h+6,4,32);
   const crown=form(0,paper,[[1771,155,157],[1789,174,179],[1816,174,181],[1830,163,168],[1844,131,141],[1854,59,74]],.92,36,warp);
   band(crown,navy,1815,1822,4,34);
   const p=(x,y,d=0)=>warp([x,y,-174-d]);
   b.feel(4);
   ring(b,p(0,1786,7),28,gold,navy,22,4);
   ring(b,p(0,1798,11),6,paper,null,12,2);
   bar(p(0,1795,11),p(0,1767,11),2.5,3,paper);
   bar(p(-8,1788,11),p(8,1788,11),2,2,paper);
   line([p(-15,1780,11),p(-10,1771,11),p(0,1768,11),p(10,1771,11),p(15,1780,11)],3,paper);
   orb(-18,1850,18,17,12,16,gold,12,7);
   for(let s of [-1,1]){
      const q=t=>[s*(23+52*t),1759-164*t,168+53*sin(t*1.73)];
      b.lattice(2,9,(u,v)=>{let [a,y,z]=q(v);return [a+22*(2*u-1),y+21*abs(u-.5),z+u*5]},navy);
      b.lattice(2,2,(u,v)=>{let [a,y,z]=q(.821+v*.056);return [a+22*(2*u-1),y+21*abs(u-.5),z+u*5+3]},gold)
   }
}
function trilby(b){
   const {form,band,lattice}=b;
   const tip=([x,y,z])=>[x+14,y-.093*x+.083*z,z+7];
   b.feel(8);
   const ribbon=form(0,main,[[1738,163,166],[1783,158,165],[1828,139,145],
      [1857,132,137],[1865,113,129],[1869,68,72]],.894,33,tip);
   const brim=(u,v,l=0)=>{
      let a=tau*u;
      const x=(149+v*104)*sin(a),z=-(149+v*111)*cos(a);
      return tip([x,1754+v*v*(8-24*cos(a)+11*sin(a))+l,z])
   };
   lattice(48,5,(u,v)=>brim(u,v),main,null,undefined,true);
   b.feel(0);
   lattice(48,1,(u,v)=>brim(u,1,.7-v*9),navy,null,undefined,true);
   lattice(48,1,(u,v)=>brim(u,.94+v*.06,3),navy,null,undefined,true);
   band(ribbon,navy,1756,1801,6,33);
   band(ribbon,gold,1774,1781,9,33);
   const o=tip([-142,1784,-100]);
   b.orb(...o,16,21,17,gold,11,6);
   b.line([o,[-157,1848,-51],[-179,1902,8]],[7,26,2],paper,[0,0,1],6,[4,7,1])
}


function plumes(b){
   const {form,band,orb,bar,line,feel,quad}=b;
   feel(6);
   const c=form(0,main,[[1713,154,156,-5],[1735,161,167,-6],[1784,146,159,-6],[1818,114,129,1],[1851,76,109,5],[1855,49,62,9]],.902,26);
   feel(4);
   for(let [y,h,k] of [[1719,12,gold],[1735,7,navy],[1762,9,gold],[1782,9,paper],[1821,9,gold]])band(c,k,y,y+h,4,29);
   for(let s of [-1,1]){
      let p=(x,y,z)=>[s*x,y,z];
      for(let j=0;j<3;j++){
         let x=123+16*j,h=1726+49*j,z=-52+j*17;
         bar(p(63,1751,z+21),p(x,h,z),7,8,gold,7);
         orb(...p(x,h,z-1),26,26,28,j%2?glow:main,13,8);
         crossBadge(b,s*x,h,z-32,paper,16)
      }
      for(let j=0;j<6;j++){
         let pt=c(1756,s*(.214+j*.293),9);
         orb(...pt,10,10,9,j%2?paper:gold,10,6)
      }
      for(let j=0;j<3;j++){
         const x=134+16*j,y=1629-j*19;
         line([p(126,1726,-49),p(x,1674,-41),p(x,y,-31)],[3.2,2,3.4],gold);
         orb(...p(x,y,-31),6,10,7,paper,8,4);
         bar(p(x,y-9,-31),p(x+3,y-51,-19),[4,11],[5,10],j%2?gold:main,7)
      }
      const plume=(q,v,d=0)=>{
         let w=(.5+.5*sin(PI*q))*(1-.63*Math.pow(q,4));
         return p(81+188*q+39*sin(q*3.78)+v*29*w,1798+307*sin(PI*.86*q)+q*126+v*sin(q*PI*2)*24,16+q*q*386+v*16*w+d)
      };
      feel(0);
      for(let j=0;j<18;j++){
         const a=j/18,t=(j+1)/18;
         for(let side of [-1,1]){
            quad(plume(a,0),plume(t,0),plume(min(1,t+.031),side),plume(a+.041,side),[navy,glow,navy,main,navy,gold][j%6]);
            if(j>1)bar(plume(a+.019,0),plume(t,side*1.17),1.65,1.652,j%2?gold:paper,4)
         }
      }
      line(arc(20,t=>plume(t,0,-2)),2.27,gold,[1,0,0]);
      orb(...plume(1,0),8,17,13,main,11,6);feel(4)
   }
   for(const [y,z,r] of [[1839,-106,35],[1798,-156,39],[1756,-181,42]]){
      orb(0,y,z,r,r,r,gold,16,10);orb(0,y,z-r*.36,r*.855,r*.842,r*.91,main,14,9)
   }
   crossBadge(b,0,1756,-236,paper,26);
   orb(0,1756,-247,9,9,10,glow,12,6)
}
function ballCap(b){
   const {form,orb,line,lattice,band}=b;
   const tip=([x,y,z])=>[x+7,y-.037*x+.057*z,z-1];
   const hat=form(0,main,[[1718,161,173],[1753,157,169],[1781,146,161],[1818,122,137],[1844,89,104],[1863,35,56],[1866,12,29]],.91,34,tip);
   band(hat,navy,1721,1739,4,34);
   const peak=(u,v,l)=>{
      const a=(u-.5)*2.45,w=cos((u-.5)*PI);
      return tip([(161+32*v)*sin(a),1742-22*v-24*sin(a)**2+l,-162*cos(a)-v*(49+91*w)])
   };
   lattice(31,7,(u,v)=>peak(u,v,0),navy);
   lattice(31,1,(u,v)=>peak(u,1,-8*v),gold);
   lattice(31,1,(u,v)=>peak(u,.926+v*.04,1.782),main);
   for(let j=0;j<6;j++){
      const a=tau*(j+.5)/6;
      line([1734,1753,1781,1818,1844,1863].map(y=>hat(y,a,3)),2.19,shade);
      let p=hat(1813,.5*PI/3+a,3);
      orb(...p,5,5,5,navy,7,4)
   }
   b.patch(hat,[[-42,1838],[42,1838],[44,1754],[-44,1754]],0xffffff,8,false,12,13,[748,523,-229,229]);
   orb(7,1866,0,16,11,17,gold,12,6)
}
function aerial(b){
   const {bar,line,feel}=b;
   for(let s of [-1,1]){
      const p=(x,y,z)=>[x*s,y,z];
      feel(9);
      for(let [a,d,r,k] of [[93,144,57,navy],[141,154,62,main],[154,169,47,shadow],[169,179,37,main],[180,183,25,navy]])
         bar(p(a,1652,0),p(d,1651,0),r,r*.931,k,9);
      line([p(131,1668,3),p(159,1759,51),p(196,1888,127)],[43,31,3],main,[1,0,0],6,[21,12,3]);
      bar(p(164,1688,31),p(202,1804,146),[21,6],[13,4],gold,4);
      bar(p(132,1711,6),p(211,1936,103),[7,1],[8,2],navy,7);
      bar(p(141,1638,18),p(182,1704,173),[22,7],[26,6],main,5);
      feel(5);
      bar(p(184,1652,0),p(188,1651,0),13,14,glow,8);
      line([p(163,1702,18),p(173,1759,49),p(202,1871,115)],[5,6,1],glow,[1,0,0]);
      b.orb(...p(211,1936,103),5,9,6,glow,7,4)
   }
}
function kitty(b){
   const {bar,line,feel,tri,quad}=b;
   feel(4);
   const band=(u,z=0,d=0)=>[(163+d)*sin(u),1651+(191+d)*cos(u),z];
   line(arc(28,u=>band((u-.5)*PI)),11,navy,[0,0,1],10,28);
   line(arc(28,u=>band((u-.5)*PI,-7,9)),6,gold,[0,0,1],8,17);
   for(let s of [-1,1]){
      const p=(x,y,z)=>[s*x,y,z];
      const a=p(39,1826,-30),d=p(149,1764,-33),k=p(155,1936,-15);
      const a1=p(53,1827,52),d1=p(141,1764,46),k1=p(151,1931,18);
      tri(a,d,k,shadow);quad(a,a1,k1,k,main);quad(k,k1,d1,d,main);
      tri(a1,k1,d1,navy);
      line([a,k,d],[12,8,13],main);
      tri(p(59,1832,-38),p(137,1786,-46),p(144,1911,-26),pink);
      tri(p(89,1831,-39),p(129,1812,-51),p(139,1873,-39),paper);
      for(let [x,z,r,c] of [[119,157,65,shadow],[155,169,71,main],[167,182,58,navy],[183,188,49,glow],[189,192,41,navy]]){
         feel(c===glow?5:4);bar(p(x,1651,0),p(z,1651,0),r,r,c,24)
      }
      for(const h of [-1,1])bar(p(192,1652+h*12,-17),p(192,1661+h*12,14),4,3,gold,6);
      bar(p(193,1655,-1),p(193,1659,-1),11,13,main,6);
      feel(5);
      line([a,p(152,1931,-21),d],4,glow)
   }
}
function bamboo(b){
   const {line,lattice,form,band}=b;
   const cap=(u,v,h=0)=>{
      const a=tau*u;
      let r=13+301*v;
      return [r*sin(a),1918-169*v+11*sin(2*a)*v+32*cos(a)*v+h,-r*cos(a)]
   };
   const radius=form(0,bronze,[[1715,159,165],[1763,161,165],[1794,142,156]],.88,30);
   band(radius,navy,1726,1751,4,32);band(radius,main,1749,1758,6,32);
   lattice(56,9,(u,v)=>cap(u,v),wood,null,undefined,true);
   lattice(56,6,(u,v)=>cap(u,v,-11),leather,null,undefined,true);
   for(let i=0;i<30;i++){
      let a=i/30;
      line([cap(a,.017,3),cap(a,.493,3),cap(a,.966,3)],[3,3.481,4.18],i%2?bronze:amber,[0,1,0]);
      line([cap(a,.113,-14),cap(a,.937,-14)],[3,4],bronze,[0,1,0])
   }
   for(let i=0;i<18;i++){
      let t=.12+.0491*i;
      line(arc(55,u=>cap(u,t,4)),1.31,i%3?0xdeb065:0x764335,[0,1,0],4)
   }
   for(let [v,w,k] of [[.195,9,navy],[.251,4,gold],[.827,6,main],[.967,6,gold],[1,9,navy]])
      line(arc(56,u=>cap(u,v)),w,k,[0,1,0],7,w+4);
   b.orb(0,1911,0,27,21,28,navy,14,7);
   for(let s of [-1,1]){
      let x=159*s;
      line([[x,1786,-26],[x*1.119,1653,-71],[x*1.135,1574,-66]],3.346,main);
      b.orb(x*1.135,1573,-66,9,13,9,gold,9,5);
      b.bar([x*1.135,1569,-66],[x*1.16,1528,-62],[4,10],[5,8],main,9)
   }
}
function glasses(b){
   const {bar,line,orb,feel}=b;
   feel(4);
   for(let s of [-1,1]){
      const p=(x,y,z)=>[s*(47+x),1643+y,-151+z+.228*x];
      line(arc(31,u=>p(39*cos(u*tau),32*sin(u*tau),0)),2.962,bronze);
      line(arc(18,u=>p(39*cos(u*PI),32*sin(u*PI),-2)),2.661,navy);
      bar(p(35,7,0),p(53,11,1),3,5,gold);
      line([p(48,9,2),p(65,12,52),p(69,10,96),p(70,-9,139)],2.69,navy,[0,1,0]);
      orb(...p(44,8,-6),3,3,3,paper,8,4);
      line(arc(8,u=>p(34*cos(u*.64+1.83),28*sin(u*.64+1.83),-2)),1.71,paper)
   }
   line([[-11,1646,-159],[-7,1652,-162],[2,1654,-164],[9,1652,-162],[11,1646,-159]],2.4,gold)
}
const headwear=[null,goggles,flowerClip,visor,sailor,trilby,plumes,ballCap,aerial,kitty,bamboo,glasses];


function accessory(slot,code){
   let key=slot*16+code;
   if(!gears[key]){
      let b=tailor(threads);
      b.bone(-1,0,0,0);
      (slot?rucksacks:headwear)[code](b);
      const item=b.finish(),g=item.geo;
      g.translate(0,slot?-.975:-1.534,slot?0:.016);
      g.deleteAttribute('skinWeight');g.deleteAttribute('skinIndex');
      gears[key]=item
   }
   return gears[key]
}
export function extras(head,back){
   const parts=[];
   function set(slot,code,lead,palette){
      let item=parts[slot];
      if(item&&item.userData.key!==code){
         item.removeFromParent();item.geometry.dispose();parts[slot]=item=null
      }
      if(!(slot?rucksacks:headwear)[code])return;
      const {geo,tints}=accessory(slot,code);
      if(!item){
         item=parts[slot]=new T.Mesh(geo,actorMaterial(lead));
         item.userData.key=code;item.castShadow=true;
         (slot?back:head).add(item)
      }
      item.material=actorMaterial(lead);
      item.scale.set(slot&&lead?.931:1,1,1);
      recolor(item,geo,tints,palette)
   }
   function sync(look,lead,palette,helmet=false){
       set(0,helmet?0:look.hat,lead,palette);
       set(1,helmet?0:look.bag,lead,palette)
   }
   function tuck(on,seated=false,yaw=0){
      if(parts[0])parts[0].visible=!(seated&&[5,6,7,8,9,10].includes(parts[0].userData.key));
      if(parts[1]){
          let item=parts[1];item.visible=!on;
          if(item.rotation.y!==yaw){
             item.rotation.y=yaw;item.position.set(-sin(yaw)*.279,0,(1-cos(yaw))*.254)
          }
      }
   }
   return {sync,tuck}
}
