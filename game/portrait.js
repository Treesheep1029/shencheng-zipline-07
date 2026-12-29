import {add,cross,mix,unit,vec} from './tailor';
const {sin,cos,PI,abs,max,min}=Math;
// Cel-drawn head, tinted ear cuff and bent locks. The outer tufts share a spring joint.
export function portrait(b,head,breeze){
  const {form,tri,bar,orb,line,lattice,cloth,seam,bind,feel}=b;
  const skin=0xffb887,ear=0xd8785a,low=0x16172c,high=0x3e4278,blue=0x202349,shade=0x0d0c23,
    bright=0x595b98,gold=-2,red=-1,mint=-11;
  const rings=[[1537,10,14,-92],[1542,25,35,-73],[1555,48,63,-54],[1571,68,84,-39],[1596,88,101,-27],
     [1615,96,107,-25],[1631,100,110,-22],[1649,103,111,-19],[1668,104,114,-17],[1707,103,110,-13],
     [1747,88,94,-9],[1770,53,67,-7],[1774,12,14,-4]];
  const face=seam(rings,0,.817,([x,y,z],a)=>{
     let f=Math.exp(-Math.pow(x/13,2))*Math.exp(-Math.pow((y-1619)/18,2));
     let nose=Math.exp(-Math.pow(x/7,2))*Math.exp(-Math.pow((y-1617)/6,2));
     return [x,y,z-(14*f+6*nose)*max(0,cos(a))]
  });
  feel(2);
  cloth(face,0xffffff,56,false,([x,y,z])=>[256-2*x,2*(1780-y)]);
  feel(1);
  for(let s of [-1,1]){
     let px=(l,h,d)=>[s*l,h,d];
     orb(s*102,1617,-9,18,31,15,skin,14,10,([x,y,z])=>[x+s*.24*(y-1617),y,z+(y-1617)*.2]);
     orb(s*110,1620,-17,10,17,9,ear);
     line([px(117,1619,-22),px(117,1632,-18),px(109,1633,-18),px(104,1628,-21),px(98,1611,-22)],3.8,skin);
     feel(4);
     orb(s*109,1594,-11,6,6,6,gold,10,6);
     if(s>0){
       bar(px(106,1611,-4),px(122,1611,-4),24,24,low,14);
       bar(px(120,1611,-4),px(125,1611,-4),20,20,red,14);
       bar(px(125,1611,-4),px(128,1611,-4),15,15,blue,14);
       bar(px(128,1611,-4),px(130,1611,-4),6,6,mint,10);
       line([px(120,1611,-8),px(121,1597,-29),px(114,1585,-48),px(76,1570,-96)],3.1,low);
       bar(px(76,1570,-96),px(62,1569,-108),5,5,gold);
     }else{
       bar(px(106,1591,-13),px(106,1574,-12),2,2,low);
       bar(px(106,1573,-12),px(106,1566,-12),4,4,red)
     }
     feel(1)
  }
  // Sculpted hair cap cut away around the eye line.
  feel(3);
  const hair=seam([[1548,21,29,58],[1587,89,60,55],[1622,105,74,39],[1664,112,94,25],
    [1693,117,119,-3],[1738,120,126,-5],[1775,93,104,-4],[1801,52,63,2],[1807,12,18,2]],0,.93);
  cloth(hair,low,28);
  // Ridge strip along a four point cubic guide. A tiny contrasting stroke is painted
  // on one facet, keeping a readable shape even in the shaded half of the head.
  function tuft(p0,p1,p2,p3,width,axis,lit=blue,accent=high,swirl=0,tone=0){
     let rows=[],m=7;
     const path=t=>mix(mix(mix(p0,p1,t),mix(p1,p2,t),t),mix(mix(p1,p2,t),mix(p2,p3,t),t),t);
     for(let i=0;i<=m;i++){
        let t=i/m,mid=path(t),dir=unit(vec(path(t+.02),path(t-.02)));
        let dx=unit(cross(axis,dir)),dz=unit(cross(dir,dx));
        let w=width*(.019+.72*(1-t)+.51*sin(t*PI));
        let angle=swirl*(t-.46);
        let offset=(x,z)=>add(add(mid,dx,w*(x*cos(angle)-z*sin(angle))),dz,w*(z*cos(angle)+x*sin(angle)));
        rows.push(offset)
     }
     const guide=[[-1,0],[-.79,.29],[-.31,.55],[.09,.53],[.86,.21],[1,0],[.13,-.55]];
     const shadeMap=[shade,lit,lit,blue,low,low,shade];
     if(tone===1){shadeMap[1]=blue;shadeMap[2]=high;shadeMap[3]=lit}
     if(tone===-1){shadeMap[1]=low;shadeMap[2]=blue;shadeMap[3]=lit}
     for(let j=0;j<guide.length;j++){
        let next=(j+1)%guide.length;
        lattice(1,m,(u,v,k,i)=>rows[i](...guide[k?next:j]),shadeMap[j],null,
           (a)=>[head,breeze,1-.64*Math.pow(Math.max(0,(a[1]-1706)/174),1.1)])
     }
     if(accent){
       const q=rows;
       tri(q[1](-.3,.563),q[3](.07,.557),q[6](-.34,.559),accent);
       tri(q[2](-.68,.385),q[3](-.45,.502),q[4](-.51,.482),accent);
     }
  }
  let i=0;
  // Nape, fringe behind the ear and fanned outer crown.
  for(let s of [-1,1]){
    const px=(x,y,z)=>[x*s,y,z];
    for(let j=0;j<5;j++){
       let a=.076+j*.326+.071*s,ss=sin(a),c=cos(a);
       let p=(r,y,w)=>px(r*ss+w*c,y,r*c-w*ss+4);
       i++;
       tuft(p(81,1695,-3),p(118,1659,8),p(110,1605,-12),p(103+17*sin(2*i),1551+29*(.5+.5*sin(4*i)),13),34,
             px(ss,0,c),low,null,-s*.6,-1)
    }
    for(let j=0;j<6;j++){
       let a=.047+j*.31+.052*s,ss=sin(a),c=cos(a);
       let p=(r,y,w)=>px(r*ss+w*c,y,r*c-w*ss);
       i++;
       tuft(p(87,1758,-7),p(141,1698,0),p(121,1664,-21),p(136+14*sin(i*3),1601+21*cos(i*4.11)+j*5,20),34,
             px(ss,0,c),blue,high,-s*.64)
    }
    for(let j=0;j<7;j++){
       let a=.081+j*.294,ss=sin(a),c=cos(a);
       let p=(r,y,w)=>px(r*ss+w*c,y,r*c-w*ss);
       i++;
       tuft(p(33,1791,-21),p(144,1780,6),p(100,1689,-4),p(158+12*sin(i*3.1),1664+26*sin(i*6.1)+18*cos(i*4.3),24),
             34,px(ss,.31,c),blue,high,-s*.55,1)
    }
    for(let j=0;j<5;j++){
       let a=.226+j*.396,ss=sin(a),c=cos(a);
       let p=(r,y,w)=>px(r*ss+w*c,y,r*c-w*ss);
       i++;
       tuft(p(0,1795,-21),p(72,1841,11),p(99,1714,-18),p(136+16*sin(i*2.8),1737+43*cos(i*1.41),17),28,
             px(ss,.62,c),blue,bright,-s*.72,1)
    }
    tuft(px(97,1715,-38),px(125,1691,-65),px(109,1633,-60),px(92,1598,-53),22,px(.62,.05,-.66),low,high,s*.27);
    tuft(px(76,1758,-72),px(105,1718,-95),px(128,1654,-86),px(78,1627,-99),25,px(.56,0,-.71),blue,high,s*.43);
    tuft(px(50,1789,-78),px(86,1757,-105),px(130,1703,-96),px(151,1717,-90),26,px(.4,.1,-.7),blue,bright,s*.74,1);
    tuft(px(24,1780,-117),px(101,1750,-138),px(88,1691,-128),px(126,1661,-84),24,px(.24,.05,-1),blue,high,-s*.82);
  }
  tuft([-6,1792,-102],[-68,1787,-133],[-57,1692,-142],[-63,1664,-133],21,[0,0,-1],low,high,.42);
  tuft([-12,1768,-119],[-61,1751,-146],[-18,1696,-153],[-5,1662,-143],19,[0,.1,-1],blue,high,-.62);
  tuft([-26,1771,-106],[32,1777,-143],[25,1674,-156],[68,1647,-131],26,[0,.19,-1],blue,high,.78);
  tuft([-27,1764,-112],[29,1803,-173],[-11,1676,-153],[24,1621,-141],26,[0,.1,-1],blue,bright,-.82,1);
  tuft([-18,1764,-97],[-69,1821,-128],[-83,1672,-144],[-80,1641,-104],23,[0,.14,-1],blue,high,.58,1);
  tuft([-14,1763,-114],[-51,1794,-148],[-2,1822,-144],[59,1801,-122],21,[0,.31,-1],high,high,.36);
  tuft([12,1785,-67],[28,1824,-107],[102,1732,-146],[126,1763,-109],21,[0,.71,-1],blue,high,.84,1);
  tuft([0,1789,-57],[-40,1847,-108],[51,1851,-66],[86,1821,-39],10,[0,.7,-.7],blue,high,-.15);
  tuft([-26,1797,-10],[-61,1822,21],[-62,1828,27],[-91,1792,31],14,[0,.3,1],blue,high,.32);
  feel(0)
}
