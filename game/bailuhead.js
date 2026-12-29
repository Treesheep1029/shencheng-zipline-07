import {add,cross,unit,vec,mix,tau} from './tailor';
const {sin,cos,PI,max,min,abs}=Math;
const black=0x121329,inc=0x212544,pearl=0xfff1c2,gold=0xffbb24,mango=0xff7b0d,fire=0xc94312,
 ink=0x092033,deep=0x063044,reef=0x06485c,peacock=0x096579,teal=0x0d9aa2,
 light=0x22bfbd,sky=0x69e8ce,shiny=0xc6ffe4;
function curl(b,head,breeze){
  const planes=[[-1,0],[-.836,.31],[-.36,.557],[.06,.588],[.657,.431],[1,0],[.22,-.623],[-.51,-.46]];
  const {tri,lattice}=b;
  return function lock(p0,p1,p2,p3,r,normal,swivel=.1,layer=1,wind=0,lit=true){
     let n=r>18?10:7,rows=[];
     function pos(t){
        return mix(mix(mix(p0,p1,t),mix(p1,p2,t),t),mix(mix(p1,p2,t),mix(p2,p3,t),t),t)
     }
     for(let i=0;i<=n;i++){
        const t=i/n,p=pos(t),dir=unit(vec(pos(t+.017),pos(t-.017))),
         x0=unit(cross(normal,dir)),z0=unit(cross(dir,x0)),
         k=r*(.024+.62*(1-t)+sin(PI*t)*(.591+wind*.126)),twist=swivel*(t-.4);
        const U=cos(twist),V=sin(twist);
        const point=(x,z,d=0)=>add(add(p,x0,k*(x*U-z*V)),z0,.831*k*(z*U+x*V)+d);
        rows.push(point)
     }
     let colors=[
       [ink,deep,reef,reef,deep,ink,ink,deep],
       [ink,reef,peacock,teal,peacock,reef,ink,deep],
       [deep,peacock,teal,light,teal,reef,deep,ink],
       [deep,teal,light,sky,light,peacock,deep,reef]
     ][layer],joints=p=>[head,breeze,1-wind*min(1,max(0,(1688-p[1])/173))];
     for(let i=0;i<planes.length;i++){
       let a=planes[i],d=planes[(i+1)%planes.length];
       lattice(1,n,(_u,_v,j,k)=>rows[k](...(j?d:a)),colors[i],null,wind?joints:head)
     }
     if(lit){
        const which=layer>1?sky:light,start=n===7?1:2;
        const stripe=(a,c,d,k)=>tri(rows[a](-.516,.51,.64),rows[c](-.108,.618,.91),rows[d](-.432,.595,.58),k);
        stripe(start,start+2,n-2,which);
        tri(rows[start+1](.073,.623,.42),rows[start+3](.23,.591,.51),rows[start+2](.457,.533,.62),layer>2?shiny:which)
     }
  }
}
function headset(b){
   const {lattice,line,orb,tri,bar,box,feel}=b;
   const crown=(t,h,d=0)=>[159*sin(t)+h*sin(t),1643+(181+h)*cos(t),-9+d];
   function rim(t0,t1,w,h,n,k){
      lattice(n,1,(a,v)=>crown(t0+a*(t1-t0),h,(v-.5)*w),k)
   }
   feel(4);
   const arc=(a,j)=>Array.from({length:27},(_,i)=>crown(PI*(i/26-.5),a,j));
   line(arc(-4,0),14,black,[0,0,1],10,28);
   line(arc(7,0),7,inc,[0,0,1],8,24);
   for(let s of [-1,1]){
      line(arc(6,s*23),2.5,0x49556b);
      for(let j=0;j<4;j++)rim(s*(.116+j*.254),s*(.312+j*.254),43,14,7,j===3?gold:mango);
      let p=(x,y,z=0)=>[s*x,y,z-18];
      box(s*146,1715,-13,17,19,24,0x353751);
      box(s*161,1719,-12,5,17,19,0x8e90a1);
      for(let z of [-1,1]){
         line([p(156,1743,z*9),p(165,1707,z*21),p(167,1669,z*39),p(165,1634,z*42)],4.7,gold)
      }
      const shell=(a,d,r,rr,color,n=22)=>bar(p(a,1648),p(d,1648),[r,rr],[r*.86,rr*.86],color,n);
      shell(95,125,51,68,black);shell(121,136,69,66,0x2e2840);
      shell(131,140,69,69,black);shell(140,144,69.2,68,0xe69430);
      shell(143,159,67,65,mango);shell(159,172,65,56,fire);
      shell(171,177,56,54,mango);shell(177,180,52,46,gold);
      shell(180,184,43,43,black);shell(184,187,37,37,inc);
      for(let k=0;k<24;k++){
         let a=tau*k/24;
         bar(p(126,1648+68*sin(a),58.5*cos(a)),p(132,1648+66.5*sin(a),57.6*cos(a)),1.2,1.2,0x454450,4)
      }
      for(let z of [-1,1]){
         line([p(143,1603,z*42),p(160,1609,z*45),p(174,1637,z*47)],2.64,mango);
         orb(s*178,1692,-18+14*z,3.4,3.4,3.4,black,6,5)
      }
      feel(5);
      for(let j=-2;j<=2;j++)bar(p(188,1648-(19-5*abs(j)),j*9),p(188,1648+(19-5*abs(j)),j*9),2.2,2.2,j?0x8bfff4:pearl,6);
      feel(4);
      if(s===-1){
         line([p(164,1616,-44),p(171,1595,-67),p(152,1577,-119),p(109,1569,-148),p(89,1571,-153)],[4.38,4.38,3.6,3.6,5],black);
         bar(p(117,1569,-145),p(105,1570,-151),7.2,7.2,0xd89b41,9);
         orb(-83,1572,-173,22.7,11.8,12.7,0x212139,16,9,([x,y,z])=>[x,y+(x+83)*.124,z-.169*(x+83)]);
         line([[-94,1581,-180],[-86,1584,-181],[-77,1584,-183]],1.57,0x595d79)
      }else{
         line([p(97,1596,-3),p(102,1588,-8),p(104,1576,-11)],2.5,gold);
         const q=p(104,1564,-11);
         tri([q[0],q[1]+14,q[2]],[q[0]-9,q[1],q[2]],[q[0],q[1]-16,q[2]],pearl);
         tri([q[0],q[1]+14,q[2]],[q[0]+9,q[1],q[2]],[q[0],q[1]-16,q[2]],gold)
      }
   }
   feel(0)
}

function shootingStar(b){
   const {tri,line,feel}=b;
   const o=[-81,1717,-146];
   function p(t,d,h=0){
      let a=t*PI*.2-.193,l=d*1.178*cos(a),m=d*1.178*sin(a);
      return [o[0]+l*.822+.414*h,o[1]+m,o[2]-.541*l+.31*m-h]
   }
   feel(4);
   for(let i=0;i<10;i++){
      const r=i%2?29:13,q=i%2?13:29;
      tri(p(i,r+5),p(i+1,q+5),p(0,0,1),0x6a3930);
      tri(p(i,r,4),p(i+1,q,4),p(0,0,10),i%2?0xffbd29:0xffe789)
   }
   line([[-101,1706,-112],[-94,1706,-124],[-86,1703,-131],[-74,1699,-139]],2.6,gold);
   feel(0)
}
export function bailuHead(b,head,breeze){
   const {cloth,form,seam,bind,feel}=b;bind(head);
   const rings=[[1539,8,13,-93],[1545,24,34,-79],[1557,46,64,-57],[1574,68,85,-41],
     [1597,87,102,-27],[1614,95,109,-23],[1633,101,112,-21],[1654,105,114,-18],
     [1675,107,114,-14],[1707,103,109,-15],[1740,90,95,-10],[1773,57,68,-8],[1782,23,29,-6]];
   const face=seam(rings,0,.853,([x,y,z],a)=>{
      let f=Math.exp(-((x/12)**2+((y-1616)/18)**2))*9.61+Math.exp(-((x/7)**2+((y-1617)/5)**2))*4.21;
      return [x,y,z-f*max(0,cos(a))]
   });
   feel(2.012);cloth(face,0xffffff,60,false,([x,y,z])=>[256-2.016*x,2*(1780-y)]);
   feel(3);
   form(0,deep,[[1530,88,49,87],[1589,112,94,53],[1664,120,122,11],
     [1713,122,120,4],[1750,116,109,4],[1789,92,90,4],[1815,50,62,4],[1825,14,18,4]],.91,32);
   const tuft=curl(b,head,breeze);
   for(let s of [-1,1]){
      const px=(x,y,z)=>[s*x,y,z];
      for(let i=0;i<9;i++){
         let a=i*.206+.048,sn=sin(a),cs=cos(a);
         const q=(r,y,w)=>px(r*sn+w*cs,y,14+r*cs-w*sn);
         const length=1519+19*cos(a*7)+13*sin(2.5*i+1.7*s)+27*max(0,a-.79);
         tuft(q(64,1767,-6),q(153,1709,-27),q(124,1568,23),q(123+24*sin(a*11+31*s),length,-17+21*sin(a*6)),41,
           px(sn,.1,cs),-.34*s,i%2, .893,false);
         tuft(q(16,1804,-3),q(157,1781,24),q(196,1550,-23),q(137+37*sin(i*1.83+11*s),length+22,34),36,
           px(sn,.12,cs),.52*s,1+(i%2),.898,true);
         if(i<=5)tuft(q(29,1807,12),q(158,1759,-7),q(141,1643,26),q(179+24*sin(a*5),1541+32*cos(i*2.1+s),-31),
           18,px(sn,.1,cs),-.46*s,i%3?2:1,.72,true)
      }
      // Loose side locks run in front of the pads, curving away from the jaw.
      tuft(px(62,1764,-72),px(135,1716,-106),px(70,1604,-85),px(129,1543,-61),23,px(.63,0,-.81),s*.45,1,.49);
      tuft(px(94,1724,-62),px(124,1668,-105),px(62,1607,-93),px(119,1578,-79),15,px(.6,0,-1),-.51*s,2,.55)
   }
   // The part is off-centre. The long fringe falls to the right of camera.
   const front=[0,.24,-1];
   tuft([-29,1781,-72],[-128,1763,-85],[-111,1687,-107],[-126,1642,-91],35,[-.52,.36,-.68],-.84,1);
   tuft([-27,1784,-46],[-86,1798,-135],[-80,1711,-128],[-114,1676,-99],35,[-.45,.268,-1],.21,2);
   tuft([-27,1764,-92],[-77,1803,-164],[-89,1693,-105],[-103,1685,-115],23,front,-.18,2);
   tuft([-23,1755,-116],[-29,1768,-138],[-71,1734,-152],[-74,1728,-120],16,front,-.52,1);
   tuft([-23,1781,-71],[18,1829,-105],[131,1774,-118],[122,1653,-92],36,[.274,.41,-.71],-.761,2);
   tuft([-28,1788,-91],[0,1805,-161],[40,1713,-122],[91,1682,-111],29,front,.42,1);
   tuft([-30,1784,-81],[47,1792,-124],[84,1689,-151],[117,1638,-86],26,front,.58,2);
   tuft([-18,1771,-73],[41,1809,-152],[11,1666,-157],[98,1659,-92],21,front,-.738,2);
   tuft([-23,1773,-102],[15,1765,-167],[-34,1693,-145],[25,1642,-136],20,front,-.87,1);
   tuft([-28,1778,-99],[4,1813,-158],[-2,1694,-141],[-8,1642,-134],17,front,.924,2);
   tuft([-24,1769,-79],[23,1832,-143],[5,1675,-169],[58,1668,-126],16,front,.53,2);
   tuft([-22,1773,-102],[-6,1796,-174],[4,1663,-149],[-7,1655,-137],7,front,.41,3);
   tuft([-4,1777,-73],[71,1840,-102],[56,1678,-166],[147,1661,-105],17,front,.41,1);
   tuft([-19,1786,-54],[-6,1845,-89],[51,1838,-26],[65,1804,-34],9,[.11,.73,-.72],.34,2);
   tuft([-9,1783,-56],[-21,1831,-99],[-92,1816,-107],[-112,1751,-83],13,[.22,.61,-.84],.41,2);
   bind(head);
   // Put the studio headset first in the index buffer. The application can
   // exchange it for another headpiece without rebuilding the hair mesh.
   const start=b.indices.length;
   shootingStar(b);headset(b);
   const set=b.indices.splice(start);
   b.indices.unshift(...set);return set.length
}
