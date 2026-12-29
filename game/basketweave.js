import * as T from 'three';
import {Batch,random} from './scenery';
import {cyl,ellipse} from './atelier';
import {finish,brass,loop,rods,pad,corners} from './dingkit';
import {cloth07} from './baskettales';
import {portion07} from './mornfood';

const {PI,cos,sin,max,min}=Math,TAU=PI*2;
const ink=0x172648,cream=0xffedbc,reed=0xfab35c,honey=0xc56b31,twine=0xbb692f,cane=0xffdb83,root=0x542530;
const brown=[0x804327,0xffdb8d,0xf19e40,0xc26532,0xffba59,0x94422c];
const gold=[0xd67721,cream,0xffca4a,0xed9233,0x85371f,0xffd954];
const seal=0xc52923,teal=0x047e79,jade=0x5ef9d7;

function hoop(b,point,n,r,col,sides=6){
   let last=point(0);
   for(let j=1;j<=n;j++){
      const t=point(j*TAU/n);
      rods(b,last,t,r,col,sides);
      last=t
   }
}
function weave(b,detail){
   const [,blue,ink,glint]=cloth07[detail];
   const count=32,rows=10;
   const at=(u,t,extra=0)=>{
      let angle=TAU*(u/count+.019*sin(t*PI));
      let r=.243+.189*t+.033*sin(t*PI)+extra;
      return [r*cos(angle),-.274+.344*t,.826*r*sin(angle)]
   };
   cyl(b,0,-.276,0,.021,.25,root,24);
   const colors=[0xae622a,0xe19442,0xf1af55,0xf6bd6a,0xea8631,0xb56530];
   for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
      let y=j/rows,h=y+1/rows;
      const cross=(k,t,a=0)=>at(k,t,(k+j)%2?.013+a:-.001+a);
      b.face(at(i,y,-.015),at(i+1,y,-.015),at(i+1,h,-.015),at(i,h,-.015),0x884322);
      b.face(cross(i,y+.004),cross(i+1,y+.004),cross(i+1,h-.003),cross(i,h-.003),colors[(i*3+j*5)%colors.length]);
      b.face(cross(i,y+.064,.002),cross(i+1,y+.064,.002),cross(i+1,y+.072,.002),cross(i,y+.072,.002),j%3?cane:reed);
      b.face(at(i-.18,y,.007),at(i+.18,y,.007),at(i+.18,h,.007),at(i-.18,h,.007),i%3?reed:honey)
   }
   for(let [t,r,col] of [[1,.026,brown],[.884,.012,twine],[.04,.017,brown],[.135,.007,cream]]){
      hoop(b,a=>at(a*count/TAU,t,.013),count,r,col)
   }
   for(let i=0;i<count*2;i++){
      let a=i*.5;
      rods(b,at(a,.956,.038),at(a+.046,1.057,.034),.0059,i%2?reed:cane,4)
   }
   // Dark blue cotton is wrapped over the two sides. Tiny white seams and
   // painted wave marks follow the folds of the bow.
   for(let s of [-1,1]){
      let pts=[[-.332,-.11],[-.241,-.288],[.235,-.277],[.348,-.091],[.379,.096],[.263,.17],[.112,.249],[.033,.307]];
      const knot=(j,u)=>{
         const [x,y]=pts[j];let a=.063*u;
         return [s*(x+.041*a),y-.014*u*u,.134*s+a-.169*(j/7)**2*s+.017*sin(4*j)]
      };
      for(let j=0;j<pts.length-1;j++){
         for(let [a,d,c] of [[-1,0,ink],[0,1,blue],[-.827,-.773,cream],[.74,.83,cream]]){
           const pp=(j,u)=>{const p=knot(j,u);if(c===cream){p[0]*=1.003;p[1]*=1.017}return p};
           b.face(pp(j,a),pp(j,d),pp(j+1,d),pp(j+1,a),c)
         }
         if(detail>0&&j>3){
            const dot=(n,u)=>{
               let prev=knot(j,u),next=knot(j+1,u);
               return prev.map((x,i)=>(i===1?.004:0)+x+(next[i]-x)*n)
            };
            if(detail%3===1){
               for(let u of [.121,.599]){
                  b.face(dot(u,-.575),dot(u+.16,0),dot(u,.592),dot(u+.122,0),cream)
               }
            }else if(detail%3===2){
               b.face(dot(.181,-.74),dot(.768,.68),dot(.844,.68),dot(.247,-.74),glint)
            }else{
               for(let u of [.309,.681])ellipse(b,...dot(u,.32*sin(u*7.4)),.009,.009,.009,cream,6,3)
            }
         }
         if(j>2){
           let a=knot(j,0),d=knot(j+1,0);a[0]*=1.023;d[0]*=1.021;
           for(let i of [-1,1]){
              let p=[a[0],a[1]+.012,a[2]+i*.031];
              rods(b,p,[(a[0]+d[0])*.511,(a[1]+d[1])*.534,(a[2]+d[2])*.5],.004,cane,4)
           }
         }
      }
      let w=[[-.009,.296,0],[.106,.378,.017],[.192,.351,.08],[.131,.286,.041],[0,.321,.024]];
      loop(b,w.map(([x,y,z])=>[x*s,y,z*s]),.032,[ink,blue,glint,cream,glint,blue],6);
      const edge=[[-.041,.302,.012],[.088,.231,.113],[.273,.222,.177],[.382,.097,.221],[.396,-.018,.254],[.413,-.109,.271]];
      for(let j=0;j<5;j++){
         const corner=(j,u)=>{
            let [x,y,z]=edge[j];
            return [s*(x-.025*u),y+.015*sin(3.14*u+j),s*(z+.045*u)]
         };
         b.face(corner(j,-1),corner(j,1),corner(j+1,1),corner(j+1,-1),j%2?glint:blue);
         rods(b,corner(j,.78),corner(j+1,.78),.0041,cream,4)
      }
   }
   ellipse(b,0,.306,.002,.071,.061,.071,ink,9,6);
}
function tab(b){
   // Red enamel delivery tokens are legible from either direction and carry
   // the station's white 07 mark, folded corners and a pair of brass rivets.
   for(let d of [-1,1]){
      const map=(x,y,h)=>[d*x,-.066+y,d*(.322+.394*y+h)];
      pad(b,map,0,0,.289,.185,.024,.014,cream,.004);
      pad(b,(x,y,h)=>map(x,y,h+.014),0,0,.266,.161,.019,.009,seal,.005);
      let ring=corners(-.052,0,.062,.097,.021,3).map(([x,y])=>map(x,y,.028));
      loop(b,ring.concat([ring[0]]),.009,cream,5);
      loop(b,[[.009,.048],[.081,.048],[.038,-.052]].map(([x,y])=>map(x,y,.029)),.01,cream,6);
      for(let s of [-1,1])ellipse(b,...map(.112*s,.001,.029),.008,.008,.008,reed,5,3)
   }
}
function latch(b){
   for(let s of [-1,1]){
      const map=t=>[s*(.424-.392*t),.091+.333*t+.041*sin(t*PI),.026*s];
      let line=Array.from({length:9},(_,j)=>map(j/8));
      loop(b,line,.012,[ink,teal,jade,teal,ink,teal],6);
      for(let i=0;i<3;i++)rods(b,map(i*.073),map(i*.073+.045),.023,gold,6);
      hoop(b,a=>[.434*s,.115+.051*cos(a),.041*sin(a)],14,.012,gold)
   }
   cyl(b,0,.405,0,.118,.039,teal,10,.043);
   for(let y of [.407,.451,.48])cyl(b,0,y,0,.016,.048,gold,8);
   hoop(b,t=>[.052*cos(t),.544+.059*sin(t),0],16,.016,gold)
}
function pack(b,v,answer=v.order.answer){
   const {shop}=v.order;
   const things=[];
   for(let i=0;i<3;i++)for(let j=0;j<answer[i];j++)things.push(i);
   const n=things.length;
   let r=random(4919+v.index);
   for(let i=0;i<n;i++){
      let f=new Batch(),key=shop.id*3+things[i];
      portion07(f,key,r);
      const center=n>5&&i===n-1,theta=i*TAU/(n>5?n-1:n)+.356;
      const dist=center?0:n===2?.163:n<5?.189:.239;
      const x=dist*cos(theta),z=.802*dist*sin(theta);
      let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
      for(let i=0;i<f.p.length;i++)lo[i%3]=min(lo[i%3],f.p[i]),hi[i%3]=max(hi[i%3],f.p[i]);
      const radius=max(hi[0]-lo[0],hi[2]-lo[2]),height=hi[1]-lo[1];
      const scale=min((n<4?.293:n<7?.259:.207)/radius,.448/height);
      const stretch=clampHeight(scale*height,n);
      let y=.061+(center?.116:0)+r()*.037;
      let ox=(lo[0]+hi[0])/2,oz=(lo[2]+hi[2])/2;
      let offset=b.p.length/3;
      for(let j=0;j<f.p.length;j+=3){
         const h=(f.p[j+1]-lo[1])/height;
         const a=(f.p[j]-ox)*scale,c=(f.p[j+2]-oz)*scale;
         b.p.push(x*(1+.242*h)+a*cos(theta)-c*sin(theta),y+(h-.416)*stretch,z*(1+.213*h)+a*sin(theta)+c*cos(theta))
      }
      for(let shade of f.c)b.c.push(shade);for(let j of f.idx)b.idx.push(offset+j)
   }
   cyl(b,0,-.066,0,.088,.329,0x703929,21,.358);
   ellipse(b,0,.019,0,.341,.048,.284,v.shop.trim,16,5)
}
const clampHeight=(u,n)=>max(n>5?.149:.198,u);
export function freshHamper(v,stock,detail=0){
   const root=new T.Group(),b=new Batch(),wire=new Batch(),food=new Batch();
   weave(b,detail);pack(food,v,stock);tab(wire);latch(wire);
   root.name=v.name+' · '+v.order.customer;
   const model=b.mesh(finish,false),lid=wire.mesh(brass,false),cargo=food.mesh(finish,false);
   root.add(model,lid,cargo);
   return {root,cargo,dispose(){
       root.removeFromParent();
       model.geometry.dispose();lid.geometry.dispose();cargo.geometry.dispose()
   }}
}
