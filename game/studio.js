import {duoPoses,photoDuet} from './duetposes';
import {portraitLens} from './portraitlens';
import {cast} from './story';
import {layouts} from './panorama';
import * as T from 'three';
import {$,one,all,icon,action,cap,cls} from './design';
import {weather,clockText,seasons,skiesTitles,skiesHours} from './sky';

const looks=[
  ['定格',''],['抱臂','fold'],['回眸','turn'],['联络','call'],['敬礼','salute'],['迎风','wing'],['远望','far']
];
const {sin,cos,atan2,hypot,PI}=Math;
export function studio(g){
 let panel=false,mode=0,pose=0,clock=0,focus=0,blur=0,capture=0,layout=0,angle=0,elev=.12,distance=2.8;
 let y=1.05,baseline,unpose=null,duet=null,subject=0,blink=1;
 const together=()=>duet&&!subject;
 const hero=()=>duet&&subject===2?g.duo.actor:g.p.mesh;
 const key=()=>['自由','全身','半身','特写'][mode];
 const posed=()=>g.onFoot&&!g.p.air&&!g.p.board&&!g.cycle.s&&!g.skyway.s&&!g.birds.s&&!g.storm.s;
 const offset=new T.Vector3(),target=new T.Vector3(),dir=new T.Vector3();
 function start(){
   mode=pose=clock=focus=blur=subject=0;panel=false;duet=null;blink=1;
   baseline={...weather};
   if(g.onFoot&&g.duo.root.visible){duet=photoDuet(g);unpose=duet.undo}
   else if(g.onFoot){
      let mesh=g.ped.children[0],rig=mesh.skeleton.bones;
      const snap=[mesh,...rig].map(b=>[b,b.position.clone(),b.quaternion.clone()]);
      unpose=()=>{for(let [b,p,q] of snap){b.position.copy(p);b.quaternion.copy(q)}}
   }
 }
 function reset(){
    mode=pose=blur=focus=0;
    unpose?.();unpose=duet=null;subject=0;Object.assign(weather,baseline);
    g.visual.focus=0;g.visual.aperture=0;g.U.fBlink.value=-1
 }
 const top=()=>action('orbitCam',icon('camera')+(mode?' '+key():' '+(g.onFoot?'写真':'跟车')),'camBtn'+(mode?' on':''))+action('studio',icon('sun')+' 棚拍','camBtn'+(panel?' on':''));
 const group=(name,choices,i,prefix)=>'<h5>'+name+'</h5><div class="studioChoices">'+choices.map((t,j)=>action(prefix+':'+j,t,+i===j?'active':'')).join('')+'</div>';
 function html(){
   return '<div id="lighting"'+(panel?'':' hidden')+'></div>'
 }
 function refresh(change){
   let e=$('lighting');if(!e)return;
   e.hidden=!panel;
   if(panel){
     let scroll=e.scrollTop;
     e.innerHTML='<header><strong>棚拍设置</strong>'+action('studio',icon('close'))+'</header>'+
         group('镜头 · V',g.onFoot?['自由','全身','半身','特写']:['自由','追踪','侧身','正面'],mode,'camMode')+
         (duet?group('出镜 · J',['搭档',cast[g.ped.userData.role].name,cast[g.duo.actor.userData.role].name],subject,'camHost'):'')+
         (posed()?group('动作 · B',together()?duoPoses:looks.map(v=>v[0]),pose,'camPose'):'')+
         (g.onFoot?group('神态',['原样','睁眼','闭眼','眨左眼','眨右眼'],blink,'camBlink'):'')+
         group('光线 · T',['现场',...skiesTitles.slice(1,6),weather.season===3?'夜雪':'夜雨'],clock,'camLight')+
         group('四季 · Y',seasons,weather.season,'camSeason')+
         '<h5>景深</h5><label>虚化<input id="defocus" type="range" min="0" max="100" value="'+blur+'"></label>'+
         '<label>焦点<input id="focus" type="range" min="0" max="100" value="'+focus+'"><b id="depthTag">'+caption()+'</b></label>'+
         group('相纸 · G',layouts,layout,'camLayout')+
         group('输出长边', ['屏幕','2K','3K'],capture,'camExport')+
         '<small>'+(layout===3?'从清晨到夜雪，四次曝光合成一张。':layout?'同一机位与光线下，拍下四个季节。':'退出相机后恢复现场的光线和季节。')+'</small>';
     e.scrollTop=scroll;
     $('defocus').oninput=()=>{blur=+$('defocus').value;change()};
     $('focus').oninput=()=>{focus=+$('focus').value;$('depthTag').textContent=caption();change()}
   }
 }
 const focalValue=()=>.44*Math.pow(508,focus/100);
 const caption=()=>focus?focalValue().toFixed(1)+'m':'主体';
 function center(){
   target.copy(together()?duet.focus:hero().position);
   target.y+=y;return target
 }
 function orbit(scene,manual=false){
   if(!mode)return;
   const at=center();
   const duo=together()?[g.ped,g.duo.actor].map(actor=>{
      const p=actor.position.clone();p.y+=1.241;return p
   }):null;
   const set=portraitLens(g,at,{angle,elev,distance,f:scene.f},manual,duo);
   const len=set.distance*cos(set.elev);
   scene.position.set(at.x+len*sin(set.angle),at.y+set.distance*sin(set.elev),at.z+len*cos(set.angle));
   scene.yaw=-set.angle;scene.pitch=-set.elev;scene.visible=true;
   if(!manual){
      angle=set.angle;elev=set.elev;distance=set.distance;scene.f=set.f
   }
 }
 function drag(scene,dx,dy,f){
   if(!mode)return false;
   angle-=dx*(.0031+.0042*f/60);
   elev=cap(elev+dy*.0051,-1.18,1.415);
   if(center().y<distance+.45)elev=Math.max(Math.asin(cap((.47-target.y)/distance,-1,1)),elev);
   orbit(scene,true);return true
 }
 function adjust(modeId,scene,autoPose=true){
    mode=modeId;
    if(!mode){if(pose)unpose?.();pose=0;blur=0;return}
    let rider=g.onFoot,fly=rider&&g.p.air,root=hero();
    let a=root.rotation.y;
    if(rider){
       if(!pose&&autoPose&&posed())pose=1;
       if(posed()&&pose){
         if(together())duet.arrange(pose);
         else if(looks[pose][1]==='far')root.userData.walk(0,0,3.1);
         else root.userData.pose(looks[pose][1],4.8)
       }
       angle=a+(fly?[0,.83,1.73,2.47][mode]:[0,2.827,1.073,2.461,3.09,3.34,.333][pose]);
       if(!pose&&!fly)angle=a+2.82;
       elev=[0,.046,.033,.021][mode];
       distance=[0,4.37,2.64,1.48][mode];y=fly?1:[0,1.015,1.291,1.561][mode];
       scene.f=[0,36,31,28][mode];
       if(fly){
          distance*=mode===3?1.34:1.45;
          if(g.p.gliding&&mode===1)distance*=1.62;
          if(g.birds.s){
             if(mode===1){
                let b=g.birds.s.bird;distance=6.52+1.355*b.radius+.891*b.seat;y=-b.seat*.65;elev=.302;
                angle=a+2.473
             }else if(mode===2){distance=5.41;y=.58;elev=.183;angle=a+2.84}
             else{distance=2.6;y=1.154;elev=.13;angle=a+2.76}
          }
       }
       if(g.cycle.s){
          distance=[0,4.64,3.23,1.72][mode];elev=[0,.012,.065,.02][mode];
          angle=a+[0,2.146,2.39,2.75][mode];y=[0,.948,1.27,1.566][mode]
       }
       if(together())({angle,distance,y,elev}=duet.frame(mode,pose,scene.f));
       else if(g.cam.aspect<.86)distance*=mode===1?1.128:1.37
    }else{
       angle=a+[0,.62,1.48,2.57][mode];
       elev=[0,.207,.128,.083][mode];distance=[0,7.2,5.7,6.32][mode];
       if(g.car.style===5)distance*=1.32;
       if(g.car.style===6)distance*=.81;
       y=g.car.style===5?1.26:.946;scene.f=43;
       if(g.cam.aspect<1.05)distance*=cap(1.25/g.cam.aspect,1,2.7)
    }
    blur=[0,26,39,54][mode];focus=0;scene.roll=0;
    orbit(scene)
 }
 function act(id,n,scene){
   switch(id){
      case 'studio':panel=!panel;break;
      case 'orbitCam':adjust((mode+1)%4,scene);break;
      case 'camMode':adjust(+n,scene);break;
      case 'camSeason':weather.season=(Number(n)+4)%4;break;
      case 'camLight':
        clock=(Number(n)+7)%7;
        if(clock)weather.quick(skiesHours[clock],clock===6?1:0);else Object.assign(weather,baseline,{season:weather.season});
        break;
      case 'camHost':
        if(!duet)return false;
        unpose?.();subject=Number(n)%3;pose=0;adjust(mode||1,scene);break;
      case 'camPose':
        if(!posed())return false;
        pose=Number(n)%looks.length;
        if(!pose)unpose?.();
        adjust(mode||2,scene,false);break;
      case 'camBlink':blink=Number(n)%5;break;
      case 'camLayout':layout=Number(n)%4;break;
      case 'camExport':capture=Number(n);break;
      default:return false
   }
   return true
 }
 function apply(){
   let cam=g.cam;
   g.U.fBlink.value=g.onFoot?blink-1:-1;
   g.visual.aperture=blur*.01;
   if(focus)g.visual.focus=focalValue();
   else{
     dir.set(0,0,-1).applyQuaternion(cam.quaternion);
     if(!mode)y=.97;
     let v=offset.copy(center()).sub(cam.position).dot(dir);
     g.visual.focus=Math.max(.56,v-.087)
   }
 }
 function leaveOrbit(){mode=0}
 function normal(){mode=pose=focus=blur=0;unpose?.()}
 return {start,reset,top,html,refresh,drag,act,apply,normal,leaveOrbit,
    get host(){return subject},get mode(){return mode},get pose(){return pose},get panel(){return panel},get clock(){return clock},
    get layout(){return layout},get pixels(){return [0,2048,3072][capture]},get label(){return mode?g.onFoot?key():'座驾':'自由'}}
}
