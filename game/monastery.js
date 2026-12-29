import * as T from 'three';
import {pagoda,gardenHall} from './kiln';
import {gardenGate,disk,hoop,post,laneSlabs} from './veranda';
import {random,Batch} from './scenery';
import {basis,festival} from './waterside';
import {mat} from './atelier';
import {tablet} from './waymarks';
import {hillside} from './estuary';
import {chimes} from './peal';
import {beam,tau} from './tillage';
import {U} from './look';
const {PI,sin,cos,hypot,max,min,abs,atan2}=Math;
const ink=0x2a3448,teak=0x7a4034,red=0xc53223,rock=0x96847b,silk=0xf5dfb1,glint=0xffb94a,green=0x216351;
function gong(art,spot){
   let {x,y,z}=spot;
   gardenHall(art,x,z,y-.568);
   const q=new Batch(),k=new Batch(),b=new Batch();
   const patina=0x3f7368,burnished=0xd39144,hidden=0x183d46,brown=0x725440;
   let rows=[[0,.961],[.12,.999],[.255,.941],[.41,.896],[.68,.853],[1.373,.802],[1.873,.779],[2.096,.691],[2.312,.408],[2.407,.141]];
   let hue=[brown,burnished,hidden,patina,0x54806a,patina,hidden,burnished,patina,hidden];
   for(let i=1;i<rows.length;i++){
      let [p,r]=rows[i-1],[f,s]=rows[i];
      q.rod(0,p,0,0,f,0,r,s,hue[i],24);
      if(i%2===0||i===1)q.rod(0,f-.021,0,0,f+.023,0,s+.031,s+.028,burnished,24);
      q.rod(0,p,0,0,f,0,r-.068,s-.068,hidden,18)
   }
   for(let i=0;i<16;i++){
      let a=i*tau/16,s=sin(a),c=cos(a);
      q.rod(.818*c,.623,.818*s,.761*c,2.041,.761*s,.061,.032,i%2?hidden:burnished,6);
      for(let j=0;j<4;j++){
          let u=.806-j*.016;
          q.rod(c*u,.717+.331*j,s*u,c*(u+.091),.717+.331*j,s*(u+.091),.091,.067,burnished,6)
      }
      const dot=(j,r,h)=>[r*cos((i+j)*tau/16),h,r*sin((i+j)*tau/16)];
      q.face(dot(.5,.88,.538),dot(.169,.904,.423),dot(.5,.963,.303),dot(.831,.904,.423),0xc89656)
   }
   q.rod(0,2.251,0,0,2.521,0,.222,.151,burnished,12);
   for(let i=0;i<24;i++){
      let p=j=>[.272*cos(j*tau/24),2.701+.28*sin(j*tau/24),0];
      q.rod(...p(i),...p(i+1),.075,.075,hidden,6)
   }
   q.rod(0,2.884,0,0,3.624,0,.102,.102,burnished,9);
   q.rod(0,2.141,0,0,.012,0,.069,.071,burnished,8);
   q.rod(0,.214,0,0,-.074,0,.118,.322,burnished,10);
   let shell=q.mesh(mat.stone);
   let ball=new T.Group();
   shell.position.y=-3.581;ball.add(shell);
   ball.position.set(x,y+4.311,z-.67);art.install(ball,x,z,312);
   let trim=art.layer(x,z,'stone',285);
   trim.box(x,y+4.257,z-.65,9.631,.345,.496,teak);
   trim.box(x,y+4.203,z+1.263,.172,.173,4.245,teak);
   art.solid(x,z-.67,1.67,1.67,y+3.478,y+.682,{detail:true});
   // Striker suspended on two parallel cords. Its resting position leaves
   // the central entrance clear, with a little room for the player.
   const rope=2.551;
   k.rod(0,-rope,-1.147,0,-rope,1.11,.178,.186,0x8f3f28,12);
   for(let s of [-1,1]){
      k.rod(0,-rope,.68*s,0,0,.68*s,.023,.019,0xbd915f,6);
      k.rod(0,-rope,.685*s-.079,0,-rope,.685*s+.076,.185,.185,burnished,10);
      k.rod(0,-rope,1.072*s,0,-rope,1.148*s,.184,.181,hidden,10);
      for(let i=0;i<10;i++){
         const p=j=>[.181*cos(j*tau/10),-rope+.181*sin(j*tau/10),1.149*s];
         k.face(p(i),p(i+1),[0,-rope,1.149*s],null,hidden)
      }
   }
   let rod=k.mesh(mat.stone);rod.position.set(x,y+4.183,z+1.664);art.install(rod,x,z,257);
   // Three expanding fine gold ripples, fainter above the valley.
   let waves=new T.Group(),wash=[];
   const ring=new T.RingGeometry(.967,1,81);
   for(let i=0;i<3;i++){
      let m=new T.MeshBasicMaterial({color:0xffca71,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
      let f=new T.Mesh(ring,m);wash.push(f);f.rotation.x=-PI/2;waves.add(f)
   }
   art.install(waves,x,z,541);waves.position.set(x,y,z-.67);waves.userData.noMirror=true;
   for(let i=0;i<52;i++){
      let alpha=i*tau/52,px=cos(alpha),pz=sin(alpha),t=.693+(i%7)/14;
      b.face([px*.72,0,pz*.72],[px*.733-pz*.044,.121*t,pz*.733+px*.044],[px*.756,.243*t,pz*.756+px*.061],[px*.72+pz*.034,.119*t,pz*.72-px*.034],glint);
   }
   let rays=b.mesh(mat.lamp,false);art.install(rays,x,z,481);
   art.dynamic((u,v,t)=>{
      let d=t-spot.since,on=d>=0&&d<5.166;
      let swing=on?sin(d*9.74)*Math.exp(-2.22*d):0;
      rod.rotation.x=-.182*swing;
      ball.rotation.x=on&&d>.1?-.093*sin((d-.1)*5.232)*Math.exp(-.801*d):0;
      waves.visible=rays.visible=on;
      if(!on)return;
      for(let [i,w] of wash.entries()){
         let time=d-i*.31,r=1.321+time*(18.24+i*2.151);
         w.visible=time>0;w.position.y=1.671+i*.391+time*(2.17+.677*i);
         w.scale.setScalar(r);w.material.opacity=max(0,.634*(1-time/4.43)**3)
      }
      let w=1.13+min(d,2)*5.991;
      rays.position.set(x,y+1.216+d*6.41,z-.67);rays.rotation.y=d*1.678;
      rays.scale.set(w,max(.001,3.81*sin(d/5.166*PI)),w)
   });
   tablet(art,[44,45,47,60,61][spot.index],x,y+3.773,z+4.422,3.96,1.01,0,0x905735);
   const ground=art.layer(x,z,'pavers',352);
   disk(ground,x,y-.508,z,7.471,0xc5b394,16);
   for(let side of [-1,1])post(art,x+side*4.627,y-.496,z+5.637,.819)
}
function pillar(art,x,y,z,a){
   const q=art.layer(x,z,'stone',489),e=art.layer(x,z,'stone',176),l=art.layer(x,z,'lamp',481);
   q.box(x,y+.191,z,1.052,.564,1.046,ink);
   q.box(x,y+.941,z,.782,.972,.782,teak);
   q.rod(x,y+.771,z,x,y+5.939,z,.346,.261,red,12);
   for(let v of [1.386,3.71,5.45])q.rod(x,y+v,z,x,y+v+.136,z,.36,.364,silk,10);
   q.rod(x,y+5.823,z,x,y+6.211,z,.361,.667,ink,8);
   q.rod(x,y+6.139,z,x,y+6.849,z,.679,.113,ink,8);
   q.rod(x,y+6.851,z,x,y+7.271,z,.148,.044,glint,8);
   l.rod(x,y+6.206,z,x,y+6.273,z,.711,.697,glint,8);
   let o=basis(x,z,a);
   o.cuboid(q,0,y+5.341,0,3.682,.197,.211,teak);
   for(let i of [-1,1])festival(q,l,...o.xyz(1.411*i,y+4.377,0),.584,i===1?0xff4b2a:0xffac44,e);
   art.pole(x,z,.327,y+6.938,y-.373)
}
function teaTable(art,x,y,z,angle=0){
  const k=art.layer(x,z,'stone',188),o=basis(x,z,angle);
  let roof=art.layer(x,z,'silk',251);
  o.cuboid(k,0,y+.794,0,2.488,.134,1.461,teak);
  for(let s of [-1,1]){
     o.cuboid(k,0,y+.414,s*1.342,2.377,.166,.573,teak);
     for(let j of [-1,1]){
         o.cuboid(k,j*.904,y+.417,s*.471,.172,.881,.161,teak);
         o.cuboid(k,j*.899,y+.213,s*1.36,.161,.471,.242,ink);
         let [u,,v]=o.xyz(j*.822,0,s*.264);
         k.rod(u,y+.853,v,u,y+1.017,v,.076,.111,silk,8);
         disk(k,u,y+1.019,v,.094,0x7a3c27,8)
     }
  }
  k.rod(x,y-.132,z,x,y+4.094,z,.052,.051,teak,7);
  for(let i=0;i<24;i++){
     const point=(j,r,h)=>[x+r*cos(tau*j/24),y+h,z+r*sin(tau*j/24)];
     const c=i%3?0xc92e21:0xe45c23;
     roof.face(point(i,.039,3.918),point(i,2.348,3.161),point(i+1,2.348,3.161),point(i+1,.039,3.918),c);
     roof.face(point(i,2.348,3.161),point(i,2.344,3.041),point(i+1,2.344,3.041),point(i+1,2.348,3.161),silk);
     k.rod(...point(i,.042,3.916),...point(i,2.361,3.125),.038,.043,teak,4)
  }
}
export function bambooCourt(art){
   for(let o of chimes)gong(art,o);
   const y=99.47,fy=72.765;
   const tiles=art.layer(724,-901,'pavers',778);
   const l=art.layer(724,-901,'lamp',423);
   // A white watchtower catches the first light just above its circle of cedars.
   disk(tiles,734,y+.119,-888,18.435,0xc5ab90,32);
   hoop(tiles,734,y+.13,-888,17.95,.093,.52,0x726865,32);
   hoop(tiles,734,y+.136,-888,16.739,0,.222,0x907773,32);
   pagoda(art,734,-888,y+.116,9,1.282,true);
   tablet(art,9,734,y+4.242,-881.236,3.967,1.064);
   const ledge=art.layer(734,-888,'stone',563);
   for(let i=0;i<36;i++){
      let a=i*tau/36,top=q=>[734+17.177*cos(q),y+.219,-888+17.177*sin(q)];
      if(i%9<2||i%9>6)continue;
      const [x,,z]=top(a);
      ledge.box(x,y+.736,z,.314,1.316,.314,ink);
      l.box(x,y+1.441,z,.471,.232,.469,glint);
      for(let v of [.221,.884]){
        const prev=top(a),next=top(a+.175);
        prev[1]+=v;next[1]+=v;
        ledge.rod(...prev,...next,.092,.092,rock,5)
      }
   }
   laneSlabs(art,721,-950,721,-891,6.415,0x9c8e88,ink);
   laneSlabs(art,721,-897,734,-895,5.788);
   laneSlabs(art,698,-896,724,-896,5.483);
   laneSlabs(art,712,-899,712,-884);
   laneSlabs(art,704,-912,747,-912,5.233,0x987c68,0x8e725d,.093);
   laneSlabs(art,741,-906,741,-927,5.419);
   laneSlabs(art,721,-926,743,-926,4.662,0xc7a989,ink,.086);
   gardenGate(art,721,y,-921,PI,8,8.7);
   gardenGate(art,721,y,-901,0,9,8.7);
   gardenHall(art,747,-911,y+.12,true,true,-PI*.5,false);
   tablet(art,11,740.874,y+6.177,-911,5.784,1.594,-PI*.5);
   for(let j=0;j<9;j++)for(let s of [-1,1]){
      let x=721+s*4.473,z=-933.77+j*4.471;
      if(j===3||j===7||j===8)continue;
      if(j%3===2)pillar(art,x,y,z,PI*.5);
      else post(art,x,y,z,1)
   }
   for(let j=0;j<7;j++){
      let x=699+j*3.188;
      for(let s of [-1,1])if(j<3||s<0)post(art,x,y,-896+s*3.312,.756)
   }
   let r=random(71408);
   for(let [x,n,v,f] of [[724,876,1.394,0],[710,870,1.454,2],[706,889,1.665,1],[694,882,1.414,0],[688,912,1.616,2],[693,916,1.269,0],[719,887,1.621,0],[702,906,1.301,0],[727,905,1.23,0],[751,895,1.562,0],[736,924,1.382,0],[728,930,1.127,0],[713,932,1.613,2],[745,923,1.688,2],[754,904,1.125,0],[615,953,1.378,0],[593,966,1.618,2],[606,981,1.328,0],[621,969,1.335,2],[596,948,1.254,0]]){
      art.plant(x,-n,v,f,hillside(x,-n)-.073,1.101)
   }
   for(let i=0;i<181;i++){
      let a=tau*i/181,radius=33.1+r()*9,x=721+radius*cos(a),z=-898+radius*sin(a);
      if(x<714&&z< -885||x>716&&x<727&&z< -904||z< -937||abs(x-747)<10&&abs(z+911)<11||x>728&&z> -880)continue;
      if(i%2===0)art.growth.add(x,z,hillside(x,z),.581+r()*.337,0,.716);
      else art.plant(x,z,.551+.313*r(),i%7===0?2:1,hillside(x,z)-.049,.663)
   }
   // Cloud tea terrace between the two lift stations.
   laneSlabs(art,594,-963,616,-963,4.877);
   laneSlabs(art,595,-965,595,-979,4.118);
   laneSlabs(art,609,-971,609,-951,3.623);
   gardenHall(art,606,-948,fy+.064,false,true,PI,false);
   tablet(art,38,606,fy+4.511,-952.242,4.72,1.247,PI);
   for(let j=0;j<3;j++)teaTable(art,613+j*4.861,fy,-958.43,.046*j);
   for(let j=0;j<6;j++)post(art,596+j*3.771,fy,-965.663,.879);
   art.bake()
}
