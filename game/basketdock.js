import * as T from 'three';
import {Batch} from './scenery';
import {cyl,ellipse,halo} from './atelier';
import {finish,lamps,brass} from './dingkit';
import {person} from './people';
import {wickerBasket} from './mornfood';
import {launch07} from './basketlane';

const {PI,sin,cos,min}=Math,TAU=2*PI;
const trim=0xd77a32,ink=0x19253d,saffron=0xffbe38,reed=0xf0ae59,cream=0xffefc2,red=0xde4028,orange=0xfd7137,teal=0x54fed4;
const gold=[0xc57232,0xffde8b,0x9c4724,0xffdb63],brim=[0x008e83,0x1b3539,0x126369,0x0c464b];
const axes=Array.from({length:8},(_,j)=>j*PI/4);
const orient=(m,p)=>{m.position.set(p.x,p.y,p.z);m.rotation.y=-p.a;return m};
function add(group,b,m=finish){
   if(!b.p.length)return;
   let q=b.mesh(m,false);group.add(q);return q
}
function spoke(r,t,y){return [r*cos(t),y,r*sin(t)]}
function platter(b,m,l,r=3.41,home=false){
   const n=32;
   cyl(b,0,-.606,0,.257,r-.393,brim,n,r-.116);
   cyl(m,0,-.369,0,.131,r-.049,gold,n,r+.042);
   cyl(b,0,-.242,0,.197,r,ink,n,r-.017);
   cyl(m,0,-.106,0,.084,r-.062,trim,n);
   cyl(b,0,-.076,0,.067,r-.12,home?reed:0x16565b,n);
   const q=r*.883;
   halo(m,0,.006,0,r-.231,.079,cream,n);
   halo(m,0,.007,0,r-.368,.034,home?red:saffron,n);
   for(let j=0;j<32;j++){
      const a=j*TAU/32,c=a+TAU/32;
      const color=home?j%2?0xfac56d:0xd5864b:j%2?0x12706c:0x0b625e;
      b.face(spoke(q,a,.009),spoke(q,c,.009),spoke(q*.368,c,.009),spoke(q*.368,a,.009),color);
      if(j%2===0){
          m.face(spoke(q*.984,a-.046,.02),spoke(q*.984,a+.046,.02),spoke(q*.802,a,.02),null,cream);
          l.face(spoke(r+.027,a-.077,-.119),spoke(r+.027,a+.077,-.119),spoke(r+.027,a+.077,-.184),spoke(r+.027,a-.077,-.184),j%4?teal:cream)
      }
   }
   cyl(m,0,-.015,0,.026,q*.404,trim,28);
   cyl(b,0,.006,0,.01,q*.369,home?red:0xe45025,24);
   for(let j=0;j<6;j++){
      let t=j*TAU/6;
      const map=(x,y)=>[q*(x*cos(t)-y*sin(t)),.021,q*(x*sin(t)+y*cos(t))];
      b.face(map(.026,0),map(.134,.069),map(.322,0),map(.134,-.069),cream)
   }
   halo(l,0,.023,0,q*.398,.017,cream,32);
   for(let d of [-1,1])for(let s of [-1,1]){
      const x=d*2.094,z=s*2.146;
      if(home){
         // Legs connect the round launch mat to the actual tiled roof.
         b.box(x,-.83,z,.154,1.045,.152,ink);
         m.box(x,-1.19,z,.412,.168,.431,trim);
         b.rod(x,-1.173,z,x*1.44,-.309,z,.059,.059,reed,6)
      }
   }
}
function floatDeck(b,m,l,r,tier){
   const height=tier?.971:.684;
   for(let j of [1,3,5,7]){
      const angle=axes[j],x=cos(angle)*(r+.596),z=sin(angle)*(r+.596);
      b.rod(0,-.287,0,x,-height,z,.176,.156,ink,9);
      cyl(m,x,-height-.29,z,.46,.435,gold,14,.686);
      cyl(b,x,-height-.24,z,.353,.64,brim,14,.596);
      cyl(l,x,-height-.207,z,.082,.658,teal,14);
      cyl(m,x,-height+.142,z,.184,.574,gold,14,.309);
      cyl(b,x,-height+.311,z,.103,.343,red,11,.194);
      halo(l,x,-height+.234,z,.56,.032,cream,17)
   }
}
function terminal(b,m,l,v){
   // A small bamboo receiving veranda stands behind the catching net.
   const deep=v.shop.color;
   b.box(0,-.213,-3.851,5.837,.318,2.141,ink);
   for(let j=0;j<11;j++)b.box((j-5)*.512,-.043,-3.887,.497,.072,2.091,j%2?0xcb8844:0xf0b26b);
   b.box(0,-.237,-4.881,5.94,.286,.116,deep);
   b.box(0,1.124,-4.83,5.836,.065,.06,cream);
   for(let j=-6;j<=6;j++)b.box(j*.448,.497,-4.825,.034,.967,.029,ink);
   for(let d of [-1,1]){
      const x=d*2.523;
      b.box(x,1.616,-4.596,.108,3.166,.102,ink);
      b.rod(x,2.163,-4.596,x,2.862,-3.584,.047,.047,reed,6);
      for(let h of [.138,.763,1.574,2.759])m.box(x,h,-4.596,.138,.081,.129,saffron);
      b.rod(x,2.964,-3.493,x,2.471,-3.493,.023,.023,ink,6);
      ellipse(l,x,2.365,-3.482,.216,.311,.221,orange,12,6);
      for(let s of [-1,1])cyl(m,x,2.353+.238*s,-3.482,.055,.14,reed,8);
      cyl(b,x,1.946,-3.482,.141,.045,red,6,.019);
      b.rod(x,2.971,-3.427,x,3.28,-4.939,.045,.045,ink,6)
   }
   for(let j=0;j<12;j++){
      let x0=(j-6)*.513,x1=x0+.513,k=j%2?deep:cream;
      b.face([x0,3.213,-4.994],[x1,3.213,-4.994],[x1,2.918,-3.257],[x0,2.918,-3.257],k);
      b.face([x0,2.918,-3.257],[x1,2.918,-3.257],[x1,2.746,-3.257],[x0,2.746,-3.257],k);
      b.face([x0,2.752,-3.257],[x1,2.752,-3.257],[(x0+x1)/2,2.621,-3.257],null,k)
   }
   for(let d of [-1,1]){
      const x=1.916*d;
      b.box(x,.309,-3.931,.728,.573,.746,0xa85628);
      for(let j of [.106,.293,.512])b.box(x,j,-3.548,.745,.133,.056,j===.293?deep:reed);
      if(d>0)wickerBasket(b,x,.617,-3.931,.892);
      else{
         cyl(b,x,.592,-3.917,.331,.183,teal,9,.237);
         for(let i=0;i<7;i++){
            let a=i*TAU/7,X=x+.236*cos(a),Z=-3.917+.232*sin(a),y=1.181+.261*sin(i*3.71);
            b.rod(x,.867,-3.917,X,y,Z,.034,.067,i%2?0x4e9b25:0x1e742e,5);
            ellipse(b,X,y,Z,.075,.102,.075,i%3?v.shop.trim:cream,6,4)
         }
      }
   }
}
const faces=[49,45,60,56,47,51,59,55,49,52,46,50,48,54,44,53,45,60,44,55,46,59,54,57,58,56,43,52,47,55,50,52,57,46,60,49,55,51,58,52,43,60,59,47,49,45,57,56];
const actors=[];
function tenant(i){
   const style=faces[i];
   let actor=actors[style]||=person(style,0,true);
   actor.visible=true;actor.position.set(.233,.023,-3.392);actor.rotation.y=PI;
   return actor
}
function greet(o,t,s){
   o.userData.walk(0,0,t);
   const {bones,arms,head,spine}=o.userData.joints;
   let a=s.mode==='arrive'?min(1,s.arrival*3.71):0;
   bones[head].rotation.set(.082*cos(2.651*t)-a*.171,.149*cos(t*1.386),.083*sin(t*.861));
   bones[spine].rotation.set(-.176*a,.083*sin(t*1.244),0);
   for(let i of [0,1]){
      let d=i?1:-1,w=i?1:a;
      let ua=bones[arms[i][0]],fa=bones[arms[i][1]];
      ua.rotation.set(.298+.836*w,.196*d,(.16+1.103*w)*d);
      fa.rotation.set(.433+1.41*w,.158*d,d*(-.219+.511*cos(7.827*t))*w)
   }
}
export function balcony07(v){
   const root=new T.Group(),house=new T.Group(),deck=new T.Group();
   root.add(house,deck);root.name='晒台和收货人';
   const actor=tenant(v.index);deck.add(actor);
   for(let [group,home] of [[house,true],[deck,false]]){
      let b=new Batch(),l=new Batch(),m=new Batch();
      platter(b,m,l,home?3.946:3.441,home);
      if(home)orient(group,{...launch07,a:v.origin[3]});
      else{
         terminal(b,m,l,v);
         if(v.deck||v.tier)floatDeck(b,m,l,3.441,v.tier);
         else{
            cyl(b,0,-.811,0,.512,2.199,ink,12,2.436);
            for(let x of [-1.92,1.92])b.box(x,-.584,-3.873,.459,1.023,.317,ink)
         }
      }
      add(group,b);add(group,m,brass);add(group,l,lamps)
   }
   function frame(s,t){
      deck.visible=s.goalGap<362;house.visible=s.meters<166||s.mode==='free';
      if(deck.visible){
         orient(deck,s.goal);
         actor.visible=s.goalGap<113;
         if(actor.visible)greet(actor,t,s)
      }
   }
   function dispose(){
      actor.removeFromParent();
      root.traverse(m=>m.geometry?.dispose());root.removeFromParent()
   }
   return {root,frame,dispose,actor,deck,house}
}
