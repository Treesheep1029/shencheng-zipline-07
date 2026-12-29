// Marked reaction shots and inserts. Cues are in seconds of the performed
// line, so seeking, automatic advance, and a re-read share one edit.
import * as T from 'three';
import {kitten} from './whiskers';
import {makeCar} from './vehicles';
import {sampleTrack,trackLength} from './raceway';
import {railPeriod,stations,trainAt,onRail} from './rail';
const {PI,sin,cos,min,max}=Math;
const {smoothstep,clamp}=T.MathUtils;
const timings=[
  [0,2.86,'mast'],[2,1.813,'clock'],[3,.786,'chime'],
  [4,0,'archive',1.92],[6,1.276,'prop',3.045],[7,3.206,'picture'],[8,1.707,'auto'],
  [10,2.219,'cinema'],[11,4.768,'cinema'],[13,1.667,'prop'],[14,1.404,'cat'],[15,3.152,'paw'],[16,0,'paw'],[17,1.658,'pagoda'],[18,.71,'prop'],
  [19,1.552,'lights',3.892],[20,1.169,'prop',2.761],[20,3.734,'rail'],[21,2.462,'train'],[23,.984,'prop',2.706],[24,2.624,'rail'],
  [25,1.34,'prop'],[26,2.031,'rally'],[27,1.328,'road',4.561],[28,0,'turbo',2.178],[28,3.717,'rally'],[30,1.786,'prop',3.561],
  [31,2.527,'sky'],[32,.131,'archive',2.629],[33,3.62,'highview'],[34,1.909,'pearl'],[35,2.168,'cloud'],
  [36,3.859,'soft',6.047],[37,0,'prop',1.503],[38,3.696,'bridge'],[39,2.19,'quay'],[41,1.715,'mast'],
  [42,.541,'ferry'],[43,.696,'lights'],[44,.593,'train'],[45,3.626,'duet'],[46,3.432,'duet']
];
const shots=new Map();
for(let [id,start,kind,end=999] of timings){
   if(!shots.has(id))shots.set(id,[]);
   shots.get(id).push({id,start,end,kind})
}
export function insertAt(t,angle){
   if(angle)return null;
   const q=shots.get(t.id)?.find(a=>t.secs>=a.start&&t.secs<a.end);
   if(!q)return null;
   const end=min(t.duration,q.end);
   let frame=t.moving?min(end,t.secs)-q.start:(end-q.start)*.5;
   let u=clamp(frame/max(.03,end-q.start),0,1);
   return {kind:q.kind,u,frame,e:smoothstep(u,-.243,1.179)}
}
export const sceneCuts=timings;
const cars=new WeakMap();
function racers(g){
 if(!cars.has(g)){
    let models=[makeCar(8,0x2878ab),makeCar(1,0xfeb51d),makeCar(0,0xed424c)];
    for(let c of models)c.visible=false
    cars.set(g,models)
 }
 for(let c of cars.get(g))g.scene.add(c);
 return cars.get(g)
}
const point=()=>new T.Vector3();
export function secondUnit(g){
 const {world,cam,scene,visual}=g;
 let cat=null,car=null,shot=null,lastName='';
 const eye=point(),target=point();
 function clear(){
    if(cat)cat.root.visible=false;
    for(let v of car||[])v.visible=false;

    shot=null
 }
 function close(){clear();cat?.dispose();cat=null;for(let c of car||[])c.removeFromParent();car=null}
 function focus(camera,p,q,height,roll=0,blur=0,framing=.409,bias=0,short=.65){
    camera.aspect=innerWidth/innerHeight;
    let z=height*max(1,min(2.8,short/camera.aspect))*.5;
    let range=p.distanceTo(q);
    camera.position.copy(p);camera.lookAt(q);
    camera.rotateX(Math.atan((framing-.5)*z/range*2));
    camera.rotateY(Math.atan(bias*z/range*camera.aspect));
    camera.rotateZ(roll);
    camera.fov=360/PI*Math.atan(min(1.117,z/range));camera.updateProjectionMatrix();camera.updateMatrixWorld();
    return [range,blur]
 }
 function detail(lens,insert,item,take){
    const {id,at}=take;
    const {e}=insert;
    const plate=id===18||id===20,reel=id===6;
    let span=plate?.183:id===13?.395:id===23?.228:reel?.332:id===37?.296:id===30?.292:.363;
    let dist=span*1.643,angle=.146+.238*e;
    target.copy(item.position);if(id===30)target.y+=.108;
    let mast=id===30;
    let a=at[3]+(id===37?.507:angle)*(reel?-1:1);
    eye.set(-dist*sin(a),mast?.064:span*.48,-dist*cos(a)).add(target);
    return focus(lens,eye,target,span*(1.052-.104*e),-.057+.126*e,.759,.398,.096,1.24)
 }
 // All inserts are rendered by the same world renderer, including trains,
 // the ferry, and the boutique racing models. Rebuild no quest collisions.
 function city(insert,take){
    const {id}=take;
    const {kind,e,frame}=insert;
    lastName=kind;
    let time=frame+12.34;
    let look=(from,to,size,roll=0,blur=0,y=.406,bias=0,short=.736)=>{
       shot=focus(cam,eye.fromArray(from),target.fromArray(to),size,roll,blur,y,bias,short)
    };
    const night=take.stage.hour;
    let hour=night,rain=take.stage.rain*.152;
    if(kind==='mast'){
       look([754-7*e,44+28*e,251-11*e],[697,73+2*e,205],76-13*e,-.031+.04*e,0,.434,0,.672)
    }else if(kind==='clock'){
       look([4.83-5*e,28.28+8*e,401-8*e],[24,31.1,384],23.81-3.15*e,.041,.105,.416,-.15)
    }else if(kind==='chime'){
       look([11.1+1.9*e,29.8+1.28*e,380+3*e],[24,30.83,384],10.173,.088,.258,.42)
    }else if(kind==='cinema'||kind==='picture'){
       const tape=kind==='cinema';
       look([-222+18*e,tape?6.82:22-12*e,748-5.68*e],[-205,tape?10.9:16.31,714],26-3*e,tape?-.056:.055,0,.464,-.11,.956)
    }else if(kind==='cat'||kind==='paw'){
       if(!cat){cat=kitten(6,0);scene.add(cat.root)}
       cat.root.visible=true;
       const close=kind==='paw';
       const angle=close?1.46:1.649;
       cat.root.position.set(358.92,1.34,-105.97);cat.root.rotation.y=angle;
       cat.pose(time,{rest:.788+.208*e,look:.111+.31*e,tilt:-.18+.406*e,turn:(e-.65)*.43,swat:close?.266+.264*sin(frame*3.16):0});
       cat.root.updateMatrixWorld(true);
       target.set(0,.027,.06).applyMatrix4(cat.head.matrixWorld);
       const distance=close?.852:1.269;
       eye.set(distance,.173+.111*e,(close?-.25:.335)*(1-.421*e)).add(target);
       shot=focus(cam,eye,target,(close?.733:.983)*(1-.13*e),.059-.117*e,.651,.396,close?.153:-.162,.648)
    }else if(kind==='pagoda'||kind==='lights'){
       let top=kind==='pagoda';
       if(id===19)hour=18.93;
       if(top)look([330-6*e,8+13*e,-95-15*e],[287,22.911+5.11*e,-123],57.29-3.28*e,-.044,0,.458,-.074);
       else look([353-13*e,19.448+6.15*e,-96+7*e],[311-14*e,10+2*e,-118],36.59+2.7*e,.034,0,.458,.117)
    }else if(kind==='rail'||kind==='train'){
       const long=kind==='train';
       const a=stations[0].leave+(long?8.28:6.53)-.071*railPeriod;
       time=world.rail.filmTime(a+frame);
       let q=trainAt(a+frame,0),v=onRail(q.s+16.215,2.18);
       if(long)look([v.x+27-5*e,18.7+6.72*e,v.z+16+8*e],[v.x-3,14.6,v.z],18.45+3.21*e,-.037,.075,.45,.23,.88);
       else look([v.x+12+4.41*e,14.995+2.28*e,v.z+6.416-1.72*e],[v.x+2,14.87,v.z],7.33-.513*e,.055,.26,.432,.14,.871)
    }else if(['rally','road','turbo','auto'].includes(kind)){
       car=car||racers(g);
       const original=kind==='auto',alone=kind==='turbo'||original,high=kind==='road';
       const at=original?trackLength*.452:alone?trackLength*.12:high?trackLength*.397:trackLength*.643;
       for(let [j,model] of car.entries()){
          const m=original?car[2]:model;
          if(alone&&j)continue;
          let v=sampleTrack(at+frame*(32+j*1.4)+[0,-5,-14][j],j===1?2.31:-1.712);
          m.visible=true;m.position.set(v.x,v.y+.016,v.z);
          m.rotation.set(Math.atan(v.slope),-v.a,v.roll,'YXZ');m.userData.update(.51,.072*sin(time),false,time,false);
          if(j===0){
             let offset=high?7+5.214*e:alone?7.268+e:9.214-e*2.48;
             let cross=high?-5.814+3*e:alone?1.437+1.079*e:4.19-2.36*e;
             let lift=high?5.566+2.3*e:alone?1.843+.637*e:2.846;
             target.set(v.x,v.y+(high?.09:.719),v.z);
             eye.set(v.fx*offset-v.fz*cross,lift-.387+v.slope*offset,v.fz*offset+v.fx*cross).add(target);
             shot=focus(cam,eye,target,high?8.346:alone?4.172:5.613,.054-.126*e,.119,.471,alone?.039:-.13,1.06)
          }
       }
    }else if(kind==='sky'||kind==='pearl'||kind==='cloud'||kind==='highview'){
       const close=kind==='cloud'||kind==='highview';
       if(kind==='cloud'||kind==='sky')hour=19.16;
       if(close)look([-115.5-6.31*e,125+31*e,361-14*e],[-202,131+14*e,298],88-5.5*e,-.074,0,.428,.252);
       else look([-29-25*e,27+19*e,423-22*e],[-202,92+16.1*e,298],172-15.39*e,.013,0,.465,-.14)
    }else if(kind==='bridge'||kind==='quay'){
       look([-136+19*e,60+8*e,617-54*e],[-77+21*e,19+3*e,317-53*e],189+13*e,-.044,.017,.516,.035)
    }else if(kind==='ferry'){
       time=62.24+frame;
       world.motion(time,-82,354);
       let p=world.movers.find(o=>o.kind==='ferry'&&o.id===105);
       look([p.x-32+5*e,6.19+5*e,p.z+23],[p.x,2.83,p.z],28+1.63*e,.033,.14,.43,.01,1.48)
    }
    if(!shot)return false;
    g.weather.quick(hour,rain);
    visual.focus=shot[0];visual.aperture=shot[1];
    g.playback(time);
    return true
 }
 return {city,detail,focus,close,clear,get current(){return lastName}}
}
export function exterior(kind){
   return !['prop','soft','archive','duet'].includes(kind)
}
