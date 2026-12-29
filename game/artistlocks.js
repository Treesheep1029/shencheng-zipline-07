import {add,unit,vec,cross,mix,tau} from './tailor';
const {sin,cos,max,abs,min,exp,PI}=Math;
const steel=0x53516b,pearl=0xffefda,brass=0xd38632,shine=0xffdf88,dusk=0x161528,plum=0x5e337b;
const palettes=[
 [0x110e1b,0x211a29,0x302535,0x44364a,0x645468,0xa9968f],
 [0x160e26,0x241435,0x392045,0x502b60,0x6e4583,0xa768b7]
];
function hairLocks(b,head,spine,f){
 const {lattice,line}=b,t=palettes[+f];
 const swatch=[[0,1,1,2,1,1,0,0],[0,2,2,3,2,1,1,0],[0,2,3,4,3,2,1,0],[1,3,4,4,3,2,2,0],[1,3,4,5,4,3,1,0]];
 const ax=[[-1,0],[-.878,.34],[-.26,.711],[.18,.726],[.695,.49],[.92,.195],[1,-.06],[0,-.49]];
 function tuft(p0,p1,p2,p3,r,n,tone=1,twist=.36,lit=0,lean=false){
     const len=Math.hypot(...vec(p3,p0)),m=len>320?23:len>158?15:r>21?12:9;
     const point=u=>{
        const a=mix(p0,p1,u),q=mix(p1,p2,u),e=mix(p2,p3,u);
        return mix(mix(a,q,u),mix(q,e,u),u)
     };
     const rows=[];
     const bind=lean?(p=>[head,spine,min(1,max(0,(p[1]-1344)/272))]):head;
     for(let i=0;i<=m;i++){
        const u=i/m,d=unit(vec(point(u+.008),point(u-.008)));
        const x=unit(cross(n,d)),z=unit(cross(d,x)),q=point(u);
        const a=(u-.27)*twist,s=sin(a),c=cos(a);
        let k=r*(.653*(1-u)+.712*sin(PI*u)+.006);
        rows.push(([l,h],depth=0)=>add(add(q,x,(l*c-h*s)*k),z,depth+(h*c+l*s)*k*.68))
     }
     const colors=swatch[tone];
     for(let j=0;j<8;j++){
        lattice(1,m,(_u,_v,col,row)=>rows[row](ax[(j+col)%8]),t[colors[j]],null,bind)
     }
     if(lit){
        const start=Math.round(m*.22),end=Math.round(m*(lit===2?.78:.53)),k=lit===3?t[5]:t[min(5,3+tone)];
        lattice(1,end-start,(_u,u,col,i)=>rows[i+start]([-.26+(.08+.372*col)*sin(PI*u),.74],.253),k,null,bind);
        const index=.53*m|0;
        if(r>=18&&!lean)b.tri(rows[index-1]([.31,.689],.472),rows[index]([.59,.562],.57),rows[index+1]([.41,.695],.53),t[5]);
     }
 }
 const cap=([x,y,z],a)=>{
    const band=1-min(1,max(0,(cos(a)+.192)*1.28));
    const ratio=max(0,(1757-y)/75);
    return [x*(1+.121*ratio*band),y-band*(f?172:130)*ratio,z+band*ratio*18]
 };
 b.form(0,t[1],[[1683,112,128,-12],[1727,113,126,-11],[1774,92,100,-16],[1797,54,73,-8],[1809,6,8,-16]],.89,36,cap,false);
 // Swept side curls and a lower layer partially bound to the shoulders.
 for(let j=0;j<(f?22:15);j++){
    let u=j/(f?21:14),a=(u-.5)*(f?3.53:3.64);
    let dx=sin(a),dz=cos(a),p=(r,y,o=0)=>[dx*r+o*dz,y,dz*r-o*dx];
    const n=[dx,.11,dz],toss=(j%2?1:-1),phase=sin(j*6.94);
    if(f){
       const drop=1071+147*abs(dx)+89*sin(j*4.77);
       tuft(p(67,1768),p(174,1673,28*phase),[dx*121,1382,dz*111+111],[dx*176+22*toss,drop,dz*159+176],36,n,1+j%2,.52*toss,j%3?0:2,true);
       if(j%2===0)tuft(p(56,1791,-24),p(217,1607,28),[dx*141,1337,dz*142+126],[dx*223+15,drop+33,dz*186+168],13,n,2,-.69,j%3?1:2,true)
    }else{
       tuft(p(91,1756),p(128,1692,42),p(135+phase*13,1644,9),p(146+sin(j*3.751)*23,1623+29*phase,29),30,n,j%3,.574*toss,j%2);
       tuft(p(53,1802,-11),p(117,1845,31),p(115,1716,36*phase),p(156+19*phase,1722+17*phase,14),31,n,1+j%3,-.83*toss,2);
       if(j%2)tuft(p(55,1801),p(83,1832,-29),p(107,1761,29),p(153,1796+19*phase,3),18,n,1,.7,1)
    }
    tuft(p(6,1793),p(110,1851,53),p(146,1719,27),p(167+15*phase,1666+sin(j)*43,56),31,n,j%3,.58*toss,1)
 }
 for(let h of [1,-1]){
   const q=(x,y,z)=>[h*x,y,z],n=q(.63,.04,-.827);
   if(f){
      tuft(q(91,1749,-51),q(171,1630,-36),q(70,1558,-172),q(134,1397,-113),18,n,1,h*.651,1,true);
      tuft(q(67,1734,-101),q(81,1683,-147),q(113,1632,-82),q(151,1626,-26),12,n,2,-.157*h,2);
      tuft(q(86,1708,-72),q(126,1641,-141),q(111,1601,-68),q(75,1563,-96),8,n,1,.91*h,2);
      tuft(q(94,1745,-77),q(115,1701,-99),q(183,1653,-91),q(171,1695,-70),7,n,2,-.48,2)
   }else{
      for(let j=0;j<5;j++){
         let z=-61+12*j;
         tuft(q(94,1742,z+12),q(113,1690,z),q(111,1630,z-9),q(96+j*3,1578+12*j,z),12,n,j<3?3:1,.62*h,j%2?3:1)
      }
      tuft(q(59,1748,-94),q(119,1707,-123),q(124,1679,-93),q(141,1686,-83),17,n,1,-.31,2)
   }
 }
 const front=[0,.12,-1];
 if(f){
    for(let j=0;j<7;j++){
       let r=j/6,cut=sin(j*1.527);
       tuft([-13,1721,-128],[-17+43*r,1804+41*r,-178],[59+r*103,1738+76*r,-137],[111+38*r,1642+121*r+21*cut,-61+49*r],27,front,j%3,-.37,j%2?1:2);
       tuft([-27,1720,-129],[-73,1760+89*r,-149],[-140,1727+85*r,-64],[-143,1684+91*r,-21+75*r],23,front,j%3,.81,1)
    }
    tuft([-15,1748,-117],[47,1832,-217],[115,1597,-116],[183,1711,-69],21,front,2,-.32,2);
    tuft([-25,1733,-139],[15,1790,-196],[109,1661,-106],[138,1677,-65],22,front,1,-.49,2);
    tuft([-23,1734,-132],[-4,1777,-184],[57,1687,-176],[86,1656,-111],11,front,1,.611,1);
    tuft([-20,1738,-137],[15,1804,-201],[66,1573,-174],[86,1621,-126],7,front,2,-.39,2);
    tuft([-20,1741,-119],[-56,1780,-166],[-97,1667,-152],[-121,1663,-84],16,front,2,.5,1);
    tuft([-8,1746,-139],[-65,1788,-159],[-79,1635,-147],[-64,1662,-115],6,front,2,.73,2);
    tuft([-9,1740,-139],[-43,1773,-169],[-73,1666,-141],[-153,1663,-101],14,front,1,-.26,2)
 }else{
    for(let h of [1,-1]){
       for(let j=0;j<6;j++){
          let i=j/6;
          tuft([h*14,1757,-119],[h*(38+72*i),1833,-161],[h*(91+38*i),1798-i*64,-112],[h*145,1756+67*i,-39+54*i],28,front,1+j%2,.68*h,1)
       }
       tuft([21*h,1768,-113],[60*h,1842,-162],[94*h,1738,-101],[123*h,1734,-108],18,front,1,h*.65,2)
    }
    tuft([1,1764,-114],[-5,1767,-169],[-66,1697,-128],[-13,1669,-153],11,front,1,.46,2);
    tuft([-2,1760,-135],[-16,1754,-163],[-46,1671,-157],[-23,1684,-141],6,front,0,-.213,2);
    tuft([17,1751,-132],[78,1743,-149],[69,1696,-138],[92,1664,-116],12,front,1,.71,2);
    for(let s of [1,-1])for(let j=0;j<15;j++){
       let x=j*5,y=1538+.0077*x*x,z=-104-10*(1-j/13);
       const a=[s*x,y+11+7*sin(j*4.328),z-5],q=[s*(x+3),y-3+3*sin(j*3.317),z+1];
       if(j<11)line([a,q],[4.14,.24],t[j%3],[0,0,1],5)
    }
 }
}
function goggles(b){
  const {orb,bar,line,feel}=b;
  feel(4);
  for(let sign of [-1,1]){
     const pt=(x,y,z)=>[sign*x,y,z];
     line([pt(84,1764,-134),pt(126,1752,-96),pt(136,1728,-19),pt(136,1702,58),pt(74,1689,116)],12,0x1a1924,[0,1,0],8,22);
     line([pt(89,1778,-128),pt(127,1763,-99),pt(139,1743,-18),pt(138,1716,57)],3,brass,[0,1,0],5);
     for(let i=0;i<2;i++){
        let z=-91+i*14;
        bar(pt(122+i*6,1734,z),pt(122+i*6,1771,z),5,6,brass,4)
     }
     const xy=(u,v,d=0)=>pt(61+u,1768+v-.18*u,-164+.319*u+.152*v-d);
     const frame=(sr,d,c,w,h)=>{
        let list=[];
        for(let j=0;j<=36;j++){
           let a=tau*j/36;
           const squash=u=>sr*Math.sign(u)*abs(u)**.642;
           list.push(xy(squash(.98*cos(a)),squash(.735*sin(a)),d))
        }
        line(list,w,c,[0,0,1],8,h)
     };
     frame(51,-9,dusk,9.7,19);
     frame(51,7,steel,8.281,6);
     frame(45,12,shine,3.8,4.5);
     frame(49,12,brass,2.62,4.59);
     const glass=0xb35919;
     feel(9);
     b.lattice(17,9,(u,v)=>xy((u-.5)*89,(v-.5)*64,7+3.23*sin(PI*u)*sin(PI*v)),(_p,u,v)=>v<.256?0xe57a17:v>.84?0x763025:glass);
     feel(4);
     for(let j=0;j<2;j++){
       let x=j?13:-19,w=j?4:11;
       b.quad(xy(x-w,30,13),xy(x+w,30,13),xy(x+w+18*sign,-28,13),xy(x-w+18*sign,-28,13),j?0xffb234:shine)
     }
     orb(...xy(48,-24,15),3.1,3.1,2,pearl,8,4)
  }
  bar([-14,1777,-173],[14,1777,-173],6,7,brass);
  bar([-15,1769,-171],[15,1769,-171],5,6,steel);
  feel(0)
}
function pin(b){
   const {orb,bar,line,feel,lattice}=b;
   const x=-108,y=1722,z=-119;
   feel(4);
   let stem=(x,y,z,a,r)=>[x+r*cos(a),y+r*sin(a),z];
   for(let s of [-1,1]){
      line([[s*109,1611,-38],[s*115,1586,-42],[s*119,1571,-49]],2.57,shine,[0,0,1],6);
      orb(s*111,1594,-44,6,9,6,pearl);
      orb(s*117,1574,-48,5,6,4,brass);
      bar([s*119,1568,-49],[s*126,1514,-55],7,7,shine,5);
      bar([s*119,1565,-51],[s*125,1519,-57],5,5,plum,5);
      bar([s*119,1560,-55],[s*124,1523,-62],1.32,1.51,pearl,5)
   }
   let curl=[];
   for(let i=0;i<=24;i++)curl.push(stem(x-22,y-12,-107,tau*i/24,28*.83+3*cos(tau*i/12)));
   line(curl,3.41,shine);
   bar([x-41,y-17,-113],[x-56,y-52,-127],2.11,2.61,brass);
   for(let j=0;j<3;j++)orb(x-54-j*.63,y-45-j*9,-127,4,4,4,j%2?pearl:brass,7,4);
   bar([x-56,y-72,-127],[x-61,y-111,-123],[3,7],[3,6],pearl,7);
   let petal=(a,r,j)=>{
      lattice(7,10,(u,v)=>{
         const w=r*v,side=(u-.5)*r*.591*(.11+sin(v*PI)**.74);
         return [x+w*cos(a)-side*sin(a),y+w*sin(a)+side*cos(a),z-11-22*v+abs(side)*.74+4*sin(PI*v)+3*cos(j*4.12)]
      },(_p,u,v)=>u<.42?0xd6abe0:u<.71?0xffd9e9:pearl)
   };
   for(let j=0;j<5;j++)petal(j*tau/5+.314,38+j%2*6,j);
   for(let j=-2;j<3;j++){
      const where=stem(x,y,z-42,.753*j,14);
      bar([x,y,z-13],where,1.51,1.52,brass);orb(...where,3,3,3,shine,8,5)
   }
   feel(0)
}
export function hostHead(b,o,head,spine){
   const {feel,orb,line,seam,cloth}=b,f=o.i===20;
   const rings=[
     [1535,12,18,-87],[1540,26,35,-73],[1547,42,58,-55],[1566,f?62:73,81,-39],[1585,f?78:89,92,-32],
     [1604,f?91:99,103,-26],[1617,f?96:102,109,-21],[1626,f?99:103,109,-21],[1642,103,111,-19],[1664,104,115,-17],
     [1698,106,115,-15],[1736,93,111,-12],[1768,66,75,-3],[1787,16,28,-1]
   ];
   const face=seam(rings,0,f?.854:.755,([x,y,z],a)=>{
      const nose=exp(-(((y-1618)/13)**2+(x/11)**2));
      const tip=exp(-(((y-1616)/5)**2+(x/6)**2));
      return [x,y,z-(nose*15+tip*(f?4:9))*max(0,cos(a))]
   });
   feel(2.04);
   cloth(face,0xffffff,54,false,([x,y,z])=>[(f?768:256)-x*2,(1780-y)*2]);
   feel(1);
   for(let sign of [-1,1]){
      orb(sign*104,1616,-16,18,31,17,o.skin,12,7);
      orb(sign*109,1619,-27,11,20,9,0xbd6c5a,11,6);
      line([[sign*116,1641,-29],[sign*110,1633,-39],[sign*115,1618,-37],[sign*112,1600,-33]],3.89,o.skin,[0,0,1],5)
   }
   feel(3);hairLocks(b,head,spine,f);
   if(f)pin(b);else goggles(b);
   feel(0)
}
