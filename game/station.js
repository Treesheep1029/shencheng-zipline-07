import * as T from 'three';
import {Batch} from './scenery';
import {mat,halo,panel} from './atelier';
import {spot,lines,platforms} from './coachline';
import {Signboard} from './livery';
import {person} from './people';
import {tone} from './salon';
import {intersect} from './topo';
import {shadows} from './gestures';
const {PI,cos,min,max,hypot}=Math;
const steel=0x27314a,cream=0xffeac3,brass=0xe2a349;
const uv=new T.MeshLambertMaterial({transparent:true,depthWrite:false,color:0x95cde0,opacity:.313,side:T.DoubleSide});
function shelter(o){
 const {body,paint,trim,index}=lines[o.line],old=body===2;
 const b=new Batch(),light=new Batch(),road=new Batch(),ad=new Signboard(),root=new T.Group();
 const col=tone(paint,steel,.32),rim=old?brass:trim,frame=old?0x195047:steel;
 const box=(...v)=>b.box(...v);
 function tube(x,y,z,u,h,v,r,c){b.rod(x,y,z,u,h,v,r,r,c,6)}
 for(let s of [-1,1]){
    let z=s*2.883;
    box(.635,1.64,z,.141,3.102,.158,frame);
    box(.635,.422,z,.22,.71,.231,col);
    box(.635,.793,z,.239,.046,.243,rim);
    box(.635,2.97,z,.216,.213,.205,rim);
    tube(.631,2.37,z,-.479,3.148,z,.058,frame);
    if(old)for(let i=0;i<4;i++)tube(.64,2.63+i*.112,z,.38-i*.157,3.11,z,.019,rim);
    for(let k=0;k<3;k++){
       let x=-.7+k*.62;
       tube(x,3.098,z,x+.593,3.098,z,.061,col)
    }
    box(.414,.329,s*1.134,.511,.45,.101,steel);
    box(.681,.922,s*1.138,.067,.824,.104,col)
 }
 box(.374,.582,0,.582,.103,3.978,frame);
 for(let n=0;n<3;n++){
     box(.159+n*.181,.647,0,.164,.062,3.921,0xc68048);
     box(.641,.834+n*.149,0,.068,.131,3.919,0xc07644)
 }
 for(let i=-1;i<=1;i++)tube(.613,.812,i*.976,.126,.812,i*.976,.032,rim);
 const glass=new Batch();
 for(let z of [-1.61,1.61])glass.box(.704,1.837,z,.034,2.25,2.487,snow);
 function bar(y,size,c){
    box(.701,y,0,.104,size,5.796,c)
 }
 const sky=0xcedcee;
 bar(2.924,.102,frame);bar(.693,.105,steel);bar(1.462,.063,paint);bar(1.526,.031,rim);
 box(.738,2.199,0,.141,1.068,4.809,frame);
 ad.plate(o.key,.658,2.206,0,4.592,1.011,-PI/2);
 ad.plate(o.key,.815,2.206,0,4.597,1.012,PI/2);
 for(let m of [-1,1]){
   box(0,3.08,m*3.011,2.256,.179,.148,col);
   tube(-.971,3.133,m*3.069,-.608,3.252,m*3.069,.071,rim);
   tube(1.022,3.133,m*3.069,.718,3.252,m*3.069,.071,rim);
   box(0,2.812,m*3.044,1.938,.509,.101,frame);
   ad.plate(42+index,0,2.82,m*3.103,1.838,.443,m>0?0:PI)
 }
 box(0,3.128,0,2.246,.196,6.259,col);
 box(.02,3.249,0,1.57,.122,6.157,old?0x557064:sky);
 for(let n=-4;n<=4;n++)box(0,3.31,n*.698,1.481,.054,.088,old?rim:frame);
 box(-1.079,3.008,0,.121,.283,6.291,paint);
 light.box(-1.103,2.869,0,.121,.081,6.289,rim);
 light.box(-.521,3.017,0,.194,.037,5.635,cream);
 box(-1.071,2.733,.624,.138,.665,3.072,frame);
 ad.plate(o.key,-1.145,2.737,.622,2.981,.653,-PI/2);
 // A round illuminated stop marker at the front of every platform.
 const x=-.87,z=-2.736;
 tube(x,.049,z,x,3.16,z,.044,frame);
 box(x,.275,z,.16,.46,.162,col);
 box(x,1.421,z,.122,1.531,.537,cream);
 for(let i=0;i<6;i++){
    let y=1.905-i*.176;
    light.box(x-.069,y,z-.135,.027,i===o.id?.122:.066,i===o.id?.122:.062,i===o.id?trim:col);
    box(x-.069,y,z+.065,.025,.042,i%2?.205:.142,steel)
 }
 box(x,2.192,z,.163,.149,.593,col);
 for(let side of [-1,1]){
   let ax=x+.085*side;
   halo(b,ax,2.517,z,.294,.045,col,16,'x');
   halo(light,ax,2.517,z,.138,.133,cream,16,'x');
   box(ax+side*.02,2.515,z,.046,.217,.303,col);
   light.box(ax+side*.057,2.553,z,.031,.093,.224,cream);
   for(let n of [-1,1])box(ax+side*.021,2.379,z+n*.094,.062,.073,.052,steel)
 }
 if(old){
    for(let m of [1,-1])tube(-.843,3.117,m*3.04,-1.133,3.355,m*3.28,.042,brass)
 }
 // Mark both doors in line with the bus even on the waterfront paving.
 for(let n=-5;n<=5;n++)panel(road,-2.448,n*.976,.246,.541,n%2===0?trim:paint,.134);
 for(let side of [-1,1]){
    panel(road,-4.258,side*5.842,2.342,.179,0xffc153,.044);
    panel(road,-3.138,side*5.018,.158,1.793,0xffc153,.044)
 }
 for(let z of [-3.986,.591]){
    panel(road,-3.369,z,.216,1.224,cream,.04);
    for(let n of [-1,1])panel(road,-3.782,z+n*.587,.917,.137,cream,.042)
 }
 const walk=road.mesh(mat.stripe,false);walk.userData.noMirror=true;
 let shell=new T.Group();shell.add(b.mesh(mat.silk),light.mesh(mat.lamp,false),ad.finish(),glass.mesh(uv,false));
 root.add(shell,walk);root.position.set(o.x,0,o.z);root.rotation.y=-o.a;
 let volume={x:o.x,z:o.z,w:o.side%2?1.97:6.24,d:o.side%2?6.24:1.97,h:3.362};
 return {root,volume,shell,walk}
}
const snow=0xedfbff;
function progress(v){return min(1,max(0,v))}
export function stations(g){
  const staticSet=platforms.map(o=>({o,art:null}));
  const pool=[],shade=shadows(g.scene,22);
  function perform(o,k,x,f,h,a,t,pace,dt,high){
      let v=pool[k];
      if(!v){
         v=person(1+(k*7+5)%18);pool.push(v);g.scene.add(v)
      }
      let p=spot(o.p,x,f);
      v.visible=true;v.position.set(p.x,h,p.z);v.rotation.y=-o.a+a;
      v.userData.level(high);v.userData.walk(dt*pace,pace,t+k*5.28);
      if(h<.18)shade.draw(p.x,.121,p.z,a,.744)
  }
  function animate(fleet,dt,p,t,visible){
     let people=0;
     shade.clear();
     for(let slot of staticSet){
        let {o,art}=slot;
        let near=hypot(o.x-p.x,o.z-p.z),v=fleet[o.line];
        if(near>212){
           if(art)art.root.visible=false;
           continue
        }
        if(!art){art=slot.art=shelter(o);g.scene.add(art.root)}
        art.root.visible=true;
        art.shell.visible=true;
        if(!visible||near>61||g.book.save.settings.crowd<=.015)continue;
        let event=v.dock?.id===o.id?v:null,walk=event?event.walk||0:0;
        let n=1+(o.key*7+2)%3;
        for(let i=0;i<n&&people<20;i++){
           let a=progress((walk-i*.183)*1.62);
           if(a>=1||event?.gone)continue;
           let z=2.414-i*.781;
           let x=(4.559+.089*(i%2))*(1-a)+.682*a;
           let h=.111+.47*progress((a-.785)*6.1);
           let turn=1.18+.145*cos(t*.71+o.key*3)-a*.27;
           perform(o,people++,x,z+(3.942-z)*min(1,a*1.14),h,turn,t,a>0?1.676:0,dt,near<23)
        }
        if(event&&walk>.028&&walk<1.2&&people<21){
           let a=progress(walk*1.343);
           let z=-.593-3.28*max(0,(a-.376)*1.631);
           let x=1.088+3.304*min(1,a*1.611);
           let h=.114+.46*max(0,1-a*4.438);
           perform(o,people++,x,z,h,-PI*.5-max(0,a-.32)*2.07,t,a<1?1.944:0,dt,near<23)
        }
     }
     for(let i=people;i<pool.length;i++)pool[i].visible=false;
     shade.flush()
  }
  function cut(cam,p,y,skip){
     let dx=p.x-cam.position.x,dy=y-cam.position.y,dz=p.z-cam.position.z;
     for(let {art} of staticSet){
        if(!art?.root.visible)continue;
        art.shell.visible=skip||intersect(art.volume,cam.position,dx,dy,dz,.354)>.996
     }
  }
  return {animate,cut,staticSet}
}
