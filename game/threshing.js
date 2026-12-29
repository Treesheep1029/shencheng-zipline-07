import {basis} from './waterside';
import {beam,tau} from './tillage';
import {disk} from './veranda';
import {level} from './farmhouse';
import {hillside,fieldInfo,earthField} from './estuary';
import {laneAt,roads,onRoad,sideOf} from './backroad';
import {turbines} from './turbine';
import {random} from './scenery';
const {abs,min,max,cos,sin,PI,floor,round,hypot}=Math;
const dark=0x4b3644,cedar=0x8e543b,frame=0x6b5142,ochre=0xad6a28,straw=0xe4a43e,bamboo=0xdba871;
const flag=[0xed4c42,0x1aa5b2,0xf0bc3b,0x2e916b,0xf7e2ad,0xf38552,0x2a8395];
export function pennants(art,a,b,n,dip=1.24,tone=0){
   const x=(a[0]+b[0])*.5,z=(a[2]+b[2])*.5;
   let k=art.layer(x,z,'silk',369),l=art.layer(x,z,'lamp',393),o=art.layer(x,z,'stone',229);
   const pt=(t,w=0)=>[a[0]+(b[0]-a[0])*t+w*.168,a[1]+(b[1]-a[1])*t-w-dip*4*t*(1-t),a[2]+(b[2]-a[2])*t+w*.183];
   for(let j=0;j<n;j++){
      let p=j/n,q=(j+1)/n,t=(j+.5)/n;
      o.rod(...pt(p),...pt(q),.031,.031,dark,4);
      let u=pt(p+.134/n),v=pt(q-.163/n),w=pt(t,.56+.369*sin(t*11)**2);
      k.face(u,v,w,null,flag[(tone+j)%flag.length]);
      let s=pt(p,.074);
      l.box(...s,.127,.147,.127,j%3?0xffd791:0xff6965)
   }
}
export function sheaves(art,x,z,a,n,r){
   let k=art.layer(x,z,'stone',328),g=art.layer(x,z,'stone',139);
   let {xyz,cuboid}=basis(x,z,a),w=n*.614;
   for(let u of [-w/2,w/2]){
       let [p,,q]=xyz(u,0,0),y=hillside(p,q);
       for(let v of [-1,1])k.rod(...xyz(u,y-.38,.53*v),...xyz(u,y+2.313,-.111*v),.071,.063,frame,5)
   }
   const high=hillside(x,z)+2.02;
   k.rod(...xyz(-w*.5-.42,high,0),...xyz(w*.5+.42,high,0),.094,.091,bamboo,6);
   for(let u=0;u<n;u++){
      let d=(u+.5)/n*w-w*.5,t=.817+.512*r();
      for(let j of [-1,1]){
         let a=xyz(d,high+.067,j*.07),b=xyz(d+.039,high-t,j*.44);
         k.rod(...a,...b,.077,.328,[bamboo,0xf1bc52,straw],7);
         g.rod(...xyz(d,high-.143,j*.132),...xyz(d,high-.246,j*.169),.165,.174,0x914934,7);
         for(let l=0;l<4;l++){
            let m=(r()-.5)*.53;
            g.face(xyz(d,high,j*.068),xyz(d+m-.093,high-t-.283*r(),j*.532),xyz(d+m+.117,high-t-.143,j*.647),null,r()>.5?0xffce72:0xc48936)
         }
      }
   }
   art.growth.mow(x,z,abs(cos(a))*w*.5+.732,abs(sin(a))*w*.5+.732);
   art.growth.occlude(x,z,abs(cos(a))*w*.5+.233,abs(sin(a))*w*.5+.233,.52,1.881)
}
function mound(art,x,z,r){
   let y=hillside(x,z),s=1.088+r()*.855;
   let k=art.layer(x,z,'stone',347),b=art.layer(x,z,'stone',134);
   const levels=[[1.22,-.384],[1.41,.278],[1.31,.922],[.961,1.47],[.497,1.96],[.039,2.467]];
   const at=(t,i,u=0)=>[x+cos(t)*s*(levels[i][0]+u),y+s*levels[i][1],z+sin(t)*s*(levels[i][0]+u)];
   for(let j=0;j<5;j++){
      let v=12;
      for(let i=0;i<v;i++){
         let t=tau*i/v,h=t+tau/v;
         k.face(at(t,j),at(t,j+1),at(h,j+1),at(h,j),j%2?straw:0xdb9636);
         for(let w=0;w<3;w++){
            let q=t+tau/v*w*.333,p=at(q+.032,j,.136);
            p[1]-=(.032+r()*.178)*s;
            b.face(at(q,j+1,.074),p,at(q+.224,j,.097),null,[0xebbb64,0xc68629,0xf4ad42,0xd7841a][floor(r()*4)])
         }
      }
   }
   k.rod(x,y+s*2.09,z,x,y+s*2.923,z,.109,.081,cedar,5);
   k.rod(x,y+s*1.426,z,x,y+s*1.52,z,s*1.052,s*1.027,ochre,12);
   art.growth.occlude(x,z,s,s,.72,2.53);
   art.solid(x,z,s*1.81,s*1.81,y+s*2.108,y-.48,{detail:true,roof:true})
}
const produce=[0xed5851,0xf69f35,0xfbc947,0xafd357,0x5d9b56,0xca5f22];
function melon(k,x,y,z,c){
   k.rod(x,y-.097,z,x,y+.046,z,.097,.174,c,5);
   k.rod(x,y+.046,z,x,y+.15,z,.174,.033,c,5)
}
export function barrow(art,x,z,a,id,r){
   let {xyz,cuboid:box,solid}=basis(x,z,a),y=level(art,x,z,4.813,3.128,.042);
   const k=art.layer(x,z,'stone',226),u=art.layer(x,z,'stone',117),l=art.layer(x,z,'lamp',272);
   const c=flag[id%flag.length];
   box(k,0,y+.527,0,4.19,1.05,1.486,frame);
   box(k,0,y+1.062,0,4.417,.146,1.782,bamboo);
   for(let i of [-1,1]){
      for(let j of [-1,1])box(k,i*2.042,y+1.597,j*.635,.113,3.172,.117,cedar);
      for(let j=0;j<11;j++){
         let p=4.816*(j/11-.5),q=p+4.816/11,m=xyz(p,y+2.713,i*1.563),n=xyz(q,y+2.713,i*1.563);
         k.face(xyz(p,y+3.461,0),m,n,xyz(q,y+3.461,0),j%2?0xffe4ae:c);
         k.face(m,xyz(p,y+2.45,i*1.563),xyz(q,y+2.45,i*1.563),n,j%2?0xffe4ae:c)
      }
      let p=xyz(i*1.771,y+2.239,.951);
      l.rod(...p,p[0],p[1]+.504,p[2],.181,.203,0xffb359,7)
   }
   for(let i=-1;i<=1;i++){
      let p=i*1.396;
      box(k,p,y+1.235,0,1.304,.181,1.417,ochre);
      box(k,p,y+.867,.81,1.051,.242,.055,0xffd68a);
      for(let dx of [-1,1])box(u,p+dx*.605,y+1.32,0,.037,.214,1.317,cedar);
      for(let j=0;j<11;j++){
         let line=j>7?.205:0;
         let v=(j%4-1.5)*.283+(j>=8?.119:0);
         let m=(j<8?j<4?-.249:.167:.015);
         melon(u,...xyz(p+v,y+1.403+line,m+.084*r()),produce[(id+i+1)%6])
      }
      for(let j=0;j<4;j++)box(u,p+.129*(j-1.5),y+.865,.843,.05,.133*r()+.056,.052,0x603625)
   }
   solid(art,0,y+1.347,0,4.31,1.703,y,{detail:true});
   solid(art,0,y+3.065,0,4.83,3.12,y+2.612,{detail:true,roof:true})
}
function keeper(art,x,z,a,c){
   const y=hillside(x,z),k=art.layer(x,z,'stone',223),b=art.layer(x,z,'silk',164),o=basis(x,z,a);
   const pt=(u,h,v)=>o.xyz(u,y+h,v);
   k.rod(...pt(0,-.21,0),...pt(0,2.468,0),.086,.082,cedar,7);
   k.rod(...pt(-1.38,1.95,0),...pt(1.38,1.95,0),.063,.078,bamboo,6);
   k.rod(...pt(0,1.053,0),...pt(0,1.982,0),.431,.281,c,8);
   for(let u of [-1,1]){
      k.rod(...pt(.23*u,1.853,0),...pt(1.14*u,1.804,0),.194,.313,c,7);
      k.rod(...pt(.979*u,1.816,0),...pt(1.101*u,1.828,0),.29,.306,0xffeaaf,7);
      b.rod(...pt(1.092*u,1.817,0),...pt(1.37*u,1.7,0),.151,.214,straw,7)
   }
   k.rod(...pt(0,1.991,0),...pt(0,2.515,0),.227,.376,0xffdd8e,8);
   for(let u of [-1,1])o.cuboid(b,.14*u,y+2.296,.321,.045,.089,.055,dark);
   k.rod(...pt(0,2.464,0),...pt(0,2.89,0),.648,.101,ochre,13);
   b.rod(...pt(0,2.426,0),...pt(0,2.49,0),.66,.649,straw,13);
   b.rod(...pt(0,1.948,0),...pt(0,2.092,0),.309,.296,0xc32723,8);
   b.face(pt(.103,2.068,.178),pt(.241,1.98,.115),pt(1.078,1.753,.869),pt(.922,1.988,.738),0xf04438)
}
function fence(art,x,z,u,v,c){
   let k=art.layer(x,z,'stone',191),n=max(1,round(hypot(x-u,z-v)/2.33));
   let a;
   for(let j=0;j<=n;j++){
      let s=x+(u-x)*j/n,t=z+(v-z)*j/n,y=hillside(s,t);
      k.box(s,y+.593,t,.132,1.37,.135,c);
      if(a)for(let h of [.387,.91])beam(k,a.x,a.y+h,a.z,s,y+h,t,.093,.132,c);
      a={x:s,y,z:t}
   }
}
export function cottageDetail(art,o,w,d,style,r){
   let {x,y,z}=o,{xyz,cuboid:box}=o.o;
   let k=art.layer(x,z,'stone',198),b=art.layer(x,z,'stone',104),v=d*.5+1.531;
   let width=w*.5;
   for(let u of [-1,1]){
      let [a,,t]=xyz(u*(width-1.634),0,v);
      let top=hillside(a,t)+.657;
      box(k,u*(width-1.634),top-.379,v,1.374,.903,.616,cedar);
      box(k,u*(width-1.634),top+.058,v,1.462,.116,.693,bamboo);
      for(let j=0;j<4;j++)melon(b,...xyz(u*(width-1.634)+(j-1.5)*.296,top+.19,v),produce[(style+j%2)%6]);
      let [cx,,cz]=xyz(u*(width-1.313),0,v+3.445);
      if((laneAt(cx,cz)?.margin??30)>3.51){
         art.plant(cx,cz,.64+r()*.297,style%3,hillside(cx,cz)-.076,.911);
         art.growth.occlude(cx,cz,1.2,1.2,.761,3.17)
      }
      for(let j of [0,.207,.414])box(b,u*width,y+2.112+j,-d*.374,.318,.041,1.111,0x718290);
      box(k,u*width,y+2.329,-d*.374,.266,.781,1.283,0xbbbab1);
      box(k,u*width,y+.762,-d*.411,.112,3.18,.134,frame)
   }
   if(w>12.81){
      let a=xyz(-width+.315,y+3.176,v+.983),b=xyz(width-.315,y+3.176,v+.983);
      pennants(art,a,b,round(w*1.121),.624,style)
   }
}

function meadowTrees(art,r){
   const {X,Z,S,W}=fieldInfo,f=earthField(),g=art.growth,trees=[];
   const avoid=(x,z,r)=>{
       if(x<-502||x>=509||z< -1665)return true;
       let k=round((x-X)/S)+round((-z-Z)/S)*W;
       return g.bare[k]||f.distance[k]<r||f.bank[k]> -3.51||
          turbines.some(o=>(o.x-x)**2+(o.z-z)**2<134)||
          trees.some(o=>abs(o.x-x)<3.96&&abs(o.z-z)<3.96)
   };
   const tree=(x,z,tall)=>{
      if(avoid(x,z,4.32))return;
      let y=hillside(x,z),s=.619+.473*r(),id=x>19?1:0;
      if(!tall){
         art.plant(x,z,s*1.421,r()<.196?2:id,y-.092,.832+r()*.377);
         g.occlude(x,z,1.241,1.241,.729,3.5)
      }else{
         let j=r()>.387?3:r()>.387?2:1;
         g.add(x,z,y,s,j,.676+.356*r());
         if(s>.898)art.anchor(x,y+s*(j===1?16.17:j===2?7.696:10.183),z)
      }
      trees.push({x,z})
   };
   for(let road of roads.slice(21,36)){
      for(let side of [-1,1]){
         let dt=side<0?7.845:9.478,c=r()*9;
         for(let i=21+r()*11;i<road.length-20;i+=dt){
            let p=onRoad(road,i);
            let a=sideOf(p,side*(road.width*.5+5.452+r()*1.952));
            let w=sin(p.s*.067+c)+cos(c+side*i*.0174)*.731;
            if(w<-.058||r()<.111)continue;
            tree(a.x,a.z,r()<(p.x>15?.775:.357))
         }
      }
   }
   for(let i=0;i<109;i++){
      let x=-502+r()*1003,z=-1152-r()*517;
      if(x<0&&z> -1361||x<0&&r()<.63)continue;
      for(let j=0;j<3+r()*5;j++){
         let u=x+14*cos(j*2.4)*r(),v=z+10*sin(j*2.4)*r();
         tree(u,v,r()<.61)
      }
   }
}
export function barnYard(art){
   let r=random(814212);
   let k=0;
   for(let [x,n,a,count] of [[283,1441,PI,2],[240,1441,PI,3],[155,1145,0,3],[181,1145,0,3],[-205,1417,PI,3],[-114,1409,PI,2],[-143,1409,PI,3]]){
      for(let i=0;i<count;i++)barrow(art,x+5.714*i,-n,a,k++,r)
   }
   for(let [x,n] of [[205,1319],[250,1357],[192,1479],[279,1307],[258,1411],[287,1197],[119,1493],[273,1534],[403,1206],[185,1201],[227,1563],[355,1530]]){
      let a=PI*(.125+floor(r()*4)/4);
      sheaves(art,x,-n,a,11+floor(r()*6),r);
      if(r()<.722)sheaves(art,x+3.76*sin(a),-n+3.76*cos(a),a,9+floor(r()*6),r);
      keeper(art,x+4.071,-n+5.291,a+PI*.5,flag[k++%flag.length])
   }
   for(let [x,n] of [[212,1278],[98,1314],[103,1521],[209,1387],[259,1543],[244,1497],[154,1325],[393,1297],[175,1205],[416,1359],[424,1566]]){
      for(let j=0;j<3;j++)mound(art,x+sin(j*2.094)*5.5,-n+cos(j*2.094)*4.531,r)
   }
   for(let [x,n,u,v] of [[106,1231,143,1224],[107,1220,111,1196],[364,1241,353,1298],[391,1371,416,1378],[408,1513,451,1500],
       [289,1413,225,1411],[272,1516,240,1508],[289,1570,333,1573],[-229,1424,-241,1404],[-159,1427,-105,1423],[-341,1422,-338,1478],
       [-450,1142,-425,1196],[-434,1263,-415,1290],[-394,1345,-360,1368],[-220,1523,-165,1535],[-35,1512,-28,1567]]){
      fence(art,x,-n,u,-v,r()<.36?cedar:0xf3dfbd)
   }
   meadowTrees(art,r)
}
