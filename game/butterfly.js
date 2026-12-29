import * as T from 'three';
import {Batch} from './scenery';
import {halo,cyl} from './atelier';
const {sin,cos,PI}=Math;
const night=0x0a1137,edge=0x133d71,gold=0xfdb544,pearl=0xfffaea;
const colors=[0x6045f8,0x2455fb,0x0062ea,0x1781fe,0x1faae5,0x19dbfc,0x0d9fff,0x384afc,0x6937e9];
// Two independently feathering lobes on each of the player's wing hinges.
// Each cell follows a pair of veins over a cambered, scalloped membrane.
function lobe(back,armor,glow){
  const group=new T.Group(),b=new Batch(),a=new Batch();
  const outline=back?[[1.48,.017],[1.89,.46],[1.865,1.031],[1.56,1.424],[1.292,1.598],[.962,1.708],[.632,1.647],[.277,1.443],[.069,1.081],[-.17,.57]]:
    [[.66,-1.04],[1.22,-1.523],[1.816,-1.79],[2.233,-1.728],[2.462,-1.412],[2.64,-.959],[2.53,-.521],[2.272,-.148],[1.844,.193],[1.183,.399]];
  const panel=(x,z,lift=0)=>[x,(back?.159:.189)*x-.237*z+.154*sin(x*1.42+z*.332)+lift,z];
  const at=(i,f,u=.5,lift=0)=>{
     const v=outline[i],w=outline[i+1],flute=sin(PI*u),d=f*(1+flute*.053*f*f);
     return panel((v[0]*(1-u)+w[0]*u)*d,(v[1]*(1-u)+w[1]*u)*d,flute*.016+lift)
  };
  const sectors=outline.length-1;
  for(let i=0;i<sectors;i++){
     // Ribs, navy hem, elongated two-tone blue scales, cream alpine dots.
     const row=back?colors[sectors-1-i]:colors[i],trim=back?0x4bbdfe:0x5ffef9;
     let shade=i<2||i>6?0x1d2b8d:0x0739ce;
     const key=(f,u,l=0)=>at(i,f,u,l);
     for(let half=0;half<2;half++){
        let u=half*.5,v=u+.5;
        for(let [s,t,c] of [[0,.218,night],[.218,.462,edge],[.462,.801,shade],[.801,1,night]]){
           b.face(key(s,u),key(s,v),key(t,v),key(t,u),c)
        }
        b.rod(...key(1,u),...key(1,v),.022,.012,night,5)
     }
     const p=(d,u=.5)=>key(d,u,.032);
     const low=.107+(i%3)*.04,top=.734+.052*sin(i*.81);
     a.face(p(low),p(.473,.069),p(.578,.513),p(.39,.934),shade);
     a.face(p(.414,.08),p(top-.103,.044),p(top+.043,.506),p(.47),row);
     a.face(p(.47),p(top+.043,.506),p(top-.071,.932),p(.39,.934),i%2?0x1473ff:row);
     a.face(p(.314),p(.528,.24),p(top-.017,.47),p(.471,.55),i%3?trim:0xa6eaff);
     a.face(p(top+.053,.09),p(top+.095,.424),p(top+.051,.886),p(top+.118,.431),0x68dbff);
     const dot=(d,rx,ry,c,x=.5,z=.047)=>{
        for(let j=0;j<10;j++){
            const v=k=>key(d+ry*cos(k*PI*.2),x+rx*sin(k*PI*.2),z);
            a.face(key(d,x,z+.005),v(j),v(j+1),null,c)
        }
     };
     if(i===4||i===3&&back){
        dot(.841,.314,.077,0xffb43b);dot(.841,.236,.058,night,.5,.055);dot(.833,.128,.024,pearl,.543,.063)
     }else{
        dot(.89,.17,i%2?.026:.038,i===0||i===8?gold:pearl);
        if(!(i%2))dot(.944,.094,.015,0x6cffff,.287)
     }
     for(let f of [0,.48])b.rod(...key(f,0,.028),...key(f+.494,0,.02),f?.011:.021,.009,night,4);
     if(i===0||i===8)a.rod(...p(.14,i?1:0),...p(.797,i?1:0),.017,.005,gold,5)
  }
  if(back){
    const point=(x,z,y)=>panel(x,z,y||0);
    b.face(point(1.48,1.16),point(1.18,1.62),point(1.27,2.163),point(1.803,2.641),night);
    a.face(point(1.34,1.48,.056),point(1.321,2.088,.054),point(1.735,2.536,.058),point(1.452,1.97,.057),0x35e2fd);
    a.rod(...point(1.809,2.64),...point(1.592,2.386),.022,.046,gold,5)
  }
  group.add(b.mesh(armor),a.mesh(glow,false));return group
}
export function butterfly(outer,armor,glow){
  const center=new Batch(),lit=new Batch(),base=new T.Group();outer.add(base);
  const fore=lobe(false,armor,glow),tail=lobe(true,armor,glow);
  base.add(fore,tail);tail.position.set(-.063,-.091,.039);
  cyl(center,.049,.058,.048,.181,.208,night,16);
  halo(center,.049,.25,.048,.221,.032,gold,22);
  halo(lit,.049,.268,.048,.156,.021,0x8cfeff,20);
  const jewel=(i,r,y)=>[.049+r*cos(i*PI/4),y,.048+r*sin(i*PI/4)];
  for(let i=0;i<8;i++){
      lit.face(jewel(i,.133,.25),jewel(i+1,.133,.25),jewel(i+1,.083,.318),jewel(i,.083,.318),i%2?0x1b95ed:0x064dda);
      lit.face(jewel(i,.083,.318),jewel(i+1,.083,.318),[.049,.357,.048],null,i<3?pearl:0x73ffff)
  }
  base.add(center.mesh(armor),lit.mesh(glow,false));
  base.rotation.order='YXZ';
  return (t,blend,reach,s)=>{
     const air=t*6.3+s*.036,beat=.19*sin(air)-.054*sin(air*2);
     base.rotation.x=.266;
     base.rotation.z=.176+beat*blend+.149*(1-reach);
     fore.rotation.z=.106+.069*sin(air-.284);
     fore.rotation.y=-.052+.053*cos(air)+.64*(1-blend);
     tail.rotation.z=-.172+.123*sin(air-.84);
     tail.rotation.y=.045+.033*cos(air-.47)-.65*(1-blend)
  }
}
