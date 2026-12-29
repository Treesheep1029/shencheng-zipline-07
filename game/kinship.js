// Staging a picture only affects the drawable roots. AI state and the saved room stay intact.
import {tap,item,top,neighbors} from './pawbook';
import {v} from './setwork';
import {cap,pad} from './design';
import {bounds,contents,homeLight} from './homedata';
const {PI,sin,cos,max,min,atan,tan}=Math;
const names=['一起看镜头','阿七的朋友','靠近一点','等船靠岸'];
const mood=['打招呼','眯着眼睛','歪头听','一起坐好','伸个懒腰'];
const views=[
  [.094,.617,2.856,0,.584,.081,45],
  [.144,1.154,3.675,-.143,1.095,-.669,54],
  [.281,.693,1.486,0,.507,0,45],
  [1.286,1.486,2.99,.051,1.139,-1.161,56]
];
const first=[
   [[.091,.663,.011],[-.968,-.079,.493],[1.142,-.237,-.483]],
   [[.518,.923,-.472],[-.274,-.24,.451],[1.543,-.513,-.362]],
   [[0,0,.138]],
   [[.545,-.943,3.341],[1.405,-1.148,3.129],[-1.634,-1.454,3.324]]
];
const palPose=[
  [{swat:.818,tilt:.066},{rest:.89,tilt:-.183,look:.085,turn:.134},{rest:.36,lean:.274,tilt:.176}],
  [{rest:.57,lean:.51,tilt:-.163},{rest:1,lean:.419},{lean:.611,tilt:-.18}],
  [{tilt:-.317,rest:.792,look:.012},{tilt:-.247,turn:.27},{tilt:.313,rest:.742,look:.161}],
  [{rest:1,look:.084},{rest:1,look:.167},{rest:1,look:-.1,tilt:-.1}],
  [{stretch:1,tilt:.064,lean:.27},{swat:.794,tilt:-.121,turn:.171},{nap:.323,lean:.296}]
];
export function familyPhoto(art,h,pals){
 const {hero}=art;
 let inShot=false,seat=0,choice=0,pose=0,dx=0,dy=0,scale=1;
 const origin=v(),at=v(),aim=v();
 const index=j=>(seat+j)%pals.length;
 function cut(n){
    choice=(n+names.length)%names.length;dx=dy=0;scale=1;
 }
 function title(){return (choice===2?neighbors[pals[seat].id].name+' · ':'')+names[choice]}
 function status(){
    let aria=pad(choice+1)+'　/　04　'+homeLight[h.hour];
    return '<header class="flTop">'+top(title(),aria)+'<div>'+
      item('shiftLight','sun','换天色 T')+item('clean','eye','净屏 H')+tap('shoot','拍照','camera','flGo')+'</div></header>'+
      '<footer id="flFamily">'+item('take:-1','left','上个机位 A')+
      tap('take:1','换机位','camera')+
      tap('smile',mood[pose],'cat','', 'title="切换表情 B"')+
      (pals.length>1?tap('rotate','换站位','repeat'):'')+
      item('resetPhoto','aim','复原镜头 R')+item('take:1','right','下个机位 D')+'</footer>';
 }
 function update(a,b){
    if(a==='take')cut(choice+Number(b));
    else if(a==='smile')pose=(pose+1)%mood.length;
    else if(a==='rotate')seat=index(1);
    else if(a==='resetPhoto')cut(choice);
    else return false;
    return true
 }
 // Temporarily step obstructions away from the line between the lens and its subjects.
 const hidden=[];
 function enter(){
   if(inShot)return;
   inShot=true;
   for(let {id,k} of art.furniture.values()){
      if(contents[id].mat||!k.scene.visible)continue;
      const b=bounds(id,h.layout[id]);
      if(b.x0<1.991&&b.x1>(b.z1>1.91?-1.146:-1.718)&&b.z1>-2.136){
         if(id===2&&h.layout[id][0]===-7&&h.layout[id][1]===0)continue;
         k.scene.visible=false;hidden.push(k.scene)
      }
   }
 }
 function leave(){
   for(let o of hidden)o.visible=true;
   hidden.length=0;inShot=false
 }
 function frame(t,dt){
    enter();
    const aspect=innerWidth/innerHeight,vertical=aspect<.91,H=choice===1||choice===3;
    const single=choice===2,n=single?1:pals.length;
    let [x,y,z,ax,ay,az,fov]=views[choice];
    const positions=first[choice].map(q=>q.slice());
    if(choice===0){
       if(n===1){positions[0]=[0,.579,.07];z=2.269;y=.566;ax=0;ay=.507;fov=41}
       if(n===2){positions[0]=[-.521,.319,.199];positions[1]=[.559,.213,-.137];z=2.483}
    }else if(choice===1&&n===1){
       x=.138;z=3.47;fov=51;positions[0]=[.377,.734,-.749]
    }
    if(vertical){
       x*=.23;
       if(!H&&!single){
          if(n===3){
            positions[0]=[0,1.211,.051];positions[1]=[-.548,.107,.438];positions[2]=[.549,.136,-.314];z=3.731;y=1.679
          }
          if(n===2){z=3.481;y=1.135}
       }
       if(H){
         z=3.689;y=1.819;ax=.03;ay=.889;
         if(choice===1){
            positions[0]=[.078,1.456,.074];positions[1]=[-.637,.231,.526];positions[2]=[.671,.171,-.314];
         }else{
            positions[0]=[.061,.806,3.13];positions[1]=[.614,-.047,3.012];positions[2]=[-.609,-.154,3.05];
            y=2.029;ay=.532
         }
       }
    }
    const a=dx,off=z-az;
    origin.set(cap(ax+(x-ax)*cos(a)+sin(a)*off,-3.141,3.141),cap(y+dy*off*.698,.19,3.189),min(3.782,az+off*cos(a)-(x-ax)*sin(a)));
    at.set(ax,ay-.201*dy,az);
    let minWide=single?.87:H?1.483:n===1?.927:n===2?1.309:1.55;
    if(vertical)minWide=H?.8:n===1?.79:.785;
    const effective=max(fov,2*atan(tan(fov*PI/360)*minWide/aspect)*180/PI);
    art.point(origin,at,cap(effective*scale,25,107));
    hero.root.visible=H;
    if(H){
       let side=choice===1;
       hero.root.position.set(vertical?-.374:side?-.889:-.526,.009,vertical?-.667:side?1.038:-.912);
       hero.root.rotation.y=side?pose===3?-2.742:-.794:-.283;
       const [cx,cz]=positions[0];
       let look=side?(pose===3?origin:aim.set(cx,.584,cz)):null;
       hero.pose(t,'idle',look,0,dt,pose*.072)
    }
    for(let j=0;j<pals.length;j++){
       const rig=pals[index(j)].rig;
       rig.root.visible=j<n;if(j>=n)continue;
       let [px,pz,angle]=positions[j];
       let mode=palPose[pose][j];
       if(choice===1&&pose===0&&j===1)mode={rest:1,turn:-.753,look:.285,tilt:-.131};
       if(choice===3&&pose===0)mode={rest:1,look:.201,turn:.117*cos(j*1.227)};
       rig.root.position.set(px,.009,pz);rig.root.rotation.y=angle;
       rig.pose(t+.126*j,mode)
    }
 }
 return {status,update,title,frame,leave,
    rotate(x,y){dx=cap(dx-x*.438,-.651,.651);dy=cap(dy-y*.553,-.277,.913)},
    zoom(z){scale=cap(scale+.413*z,.649,1.319)}}
}
